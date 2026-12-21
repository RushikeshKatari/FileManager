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
  const phrase='temporary test phrase'
  const {login,storage}=await import('./store.ts')
  await login('ATT-001',phrase)
  assert.ok(!OfficeDB.read().includes(phrase))
  await assert.rejects(login('ADMIN','incorrect phrase'))
  assert.throws(()=>storage.resetToDefaults())
  const scan={fileId:'FILE-1024',targetId:'SHELF-04-02',targetType:'SHELF',fileAction:'TAKE'}
  assert.ok(storage.executeScanTransaction(scan).success)
  assert.equal(storage.executeScanTransaction(scan).success,false)
  const reopened=await import('./store.ts?reopened')
  await reopened.login('ATT-001',phrase)
  assert.equal(reopened.storage.getFileById(scan.fileId).status,'IN_TRANSIT')
  assert.ok(reopened.storage.executeScanTransaction({...scan,targetId:'OFF-001',targetType:'OFFICER',fileAction:'KEEP'}).success)
  await reopened.login('OFF-001',phrase)
  assert.ok(reopened.storage.placeFileIntoShelf(scan.fileId,scan.targetId,'OFF-001').success)
  assert.equal(reopened.storage.getFileById(scan.fileId).status,'IN_SHELF')
  await reopened.login('ADMIN',phrase)
  reopened.storage.resetToDefaults()
})
