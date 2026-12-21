import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
const db = new DatabaseSync(':memory:')
db.exec('CREATE TABLE state(id INTEGER PRIMARY KEY,version INTEGER,data TEXT)')
globalThis.OfficeDB = {
  read:()=>db.prepare('SELECT data FROM state WHERE id=1').get()?.data || '',
  save:(data,rev)=>(rev===-1
    ? db.prepare('INSERT OR IGNORE INTO state VALUES(1,0,?)').run(data)
    : db.prepare('UPDATE state SET data=?,version=version+1 WHERE id=1 AND version=?').run(data,rev)
  ).changes===1
}
test('offline setup, roles, restart and persisted custody', async()=>{
  const {login,storage}=await import('./store.ts')
  await login({id:'attender',password:'attender'})
  assert.throws(()=>storage.resetToDefaults())
  const scan={fileId:'FILE-1024',targetId:'SHELF-04-02',targetType:'SHELF',fileAction:'TAKE'}
  assert.ok(storage.executeScanTransaction(scan).success)
  assert.equal(storage.executeScanTransaction(scan).success,false)
  const prior=JSON.parse(OfficeDB.read())
  assert.ok(OfficeDB.save(JSON.stringify({...prior,version:prior.version+1,hash:'legacy',salt:[2]}),prior.version))
  const reopened=await import('./store.ts?reopened')
  await assert.rejects(reopened.login('invalid'))
  await reopened.login({id:'attender',password:'attender'})
  assert.equal('hash' in JSON.parse(OfficeDB.read()),false)
  assert.equal('salt' in JSON.parse(OfficeDB.read()),false)
  assert.equal(reopened.storage.getFileById(scan.fileId).status,'IN_TRANSIT')
  assert.ok(reopened.storage.executeScanTransaction({...scan,targetId:'OFF-001',targetType:'OFFICER',fileAction:'KEEP'}).success)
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
  assert.ok(reopened.storage.placeFileIntoShelf(scan.fileId,scan.targetId,'OFF-001').success)
  assert.equal(reopened.storage.getFileById(scan.fileId).status,'IN_SHELF')
  await reopened.login({id:'admin',password:'admin'})
  reopened.storage.resetToDefaults()
})
