import {test} from 'node:test'
import assert from 'node:assert/strict'
import {browserStore} from './db.mjs'

test('offline role workflow persists across a new app session',async()=>{
  const data=new Map()
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  globalThis.OfficeDB=browserStore(storage)
  const app=await import('../android/store.ts')
  await app.login({id:'attender',password:'attender'})
  const take={fileId:'FILE-1024',targetId:'SHELF-04-02',targetType:'SHELF',fileAction:'TAKE'}
  assert.ok(app.storage.executeScanTransaction(take).success)
  assert.equal(OfficeDB.save('{}',0),false)
  globalThis.OfficeDB=browserStore(storage)
  const prior=JSON.parse(OfficeDB.read())
  assert.ok(OfficeDB.save(JSON.stringify({...prior,version:prior.version+1,hash:'legacy',salt:[2]}),prior.version))
  const reopened=await import('../android/store.ts?iphone')
  await assert.rejects(reopened.login('invalid'))
  await reopened.login({id:'attender',password:'attender'})
  assert.equal('hash' in JSON.parse(OfficeDB.read()),false)
  assert.equal('salt' in JSON.parse(OfficeDB.read()),false)
  assert.equal(reopened.storage.getFileById(take.fileId).status,'IN_TRANSIT')
  assert.ok(reopened.storage.executeScanTransaction({...take,targetType:'OFFICER',targetId:'OFF-001',fileAction:'KEEP'}).success)
  await reopened.login({id:'officer',password:'officer'})
  await assert.rejects(reopened.changeBadge('ADMIN',false))
  await assert.rejects(reopened.login({id:'admin',password:'wrong'}))
  await assert.rejects(reopened.login({badge:'OFFICER:OFF-001'}))
  const admin={id:'admin',password:'admin'}
  for(const id of ['ADMIN','ATT-001','OFF-002']){
    await reopened.login(admin)
    const old=await reopened.changeBadge(id,false)
    const fresh=await reopened.changeBadge(id,false)
    await assert.rejects(reopened.login(old))
    assert.equal((await reopened.login(fresh)).id,id)
    if(id!=='ADMIN')await assert.rejects(reopened.changeBadge(id,false))
    await reopened.login(admin)
    await reopened.changeBadge(id,true)
    await assert.rejects(reopened.login(fresh))
  }
  await reopened.login({id:'officer',password:'officer'})
  assert.ok(reopened.storage.placeFileIntoShelf(take.fileId,take.targetId,'OFF-001').success)
  assert.equal(JSON.parse(OfficeDB.read()).state.files.find(f=>f.id===take.fileId).status,'IN_SHELF')
})
