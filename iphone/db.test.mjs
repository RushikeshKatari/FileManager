import {test} from 'node:test'
import assert from 'node:assert/strict'
import {browserStore} from './db.mjs'

test('offline role workflow persists across a new app session',async()=>{
  const data=new Map()
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  globalThis.OfficeDB=browserStore(storage)
  const app=await import('../android/store.ts')
  const phrase='test only example'
  await app.login('ATT-001',phrase)
  const take={fileId:'FILE-1024',targetId:'SHELF-04-02',targetType:'SHELF',fileAction:'TAKE'}
  assert.ok(app.storage.executeScanTransaction(take).success)
  assert.equal(OfficeDB.save('{}',0),false)
  globalThis.OfficeDB=browserStore(storage)
  const reopened=await import('../android/store.ts?iphone')
  assert.equal(reopened.setup,false)
  await assert.rejects(reopened.login('ATT-001','wrong test phrase'))
  await reopened.login('ATT-001',phrase)
  assert.equal(reopened.storage.getFileById(take.fileId).status,'IN_TRANSIT')
  assert.ok(reopened.storage.executeScanTransaction({...take,targetType:'OFFICER',targetId:'OFF-001',fileAction:'KEEP'}).success)
  await reopened.login('OFF-001',phrase)
  assert.ok(reopened.storage.placeFileIntoShelf(take.fileId,take.targetId,'OFF-001').success)
  assert.equal(JSON.parse(OfficeDB.read()).state.files.find(f=>f.id===take.fileId).status,'IN_SHELF')
})
