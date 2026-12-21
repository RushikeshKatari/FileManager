import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseQRString} from './src/utils/qrUtils.ts'
import {interview,inInterview} from './src/services/interview.ts'
import {storage as desktop} from './src/services/storage.ts'
const sheet=JSON.parse(readFileSync('src/services/interview.json'))
globalThis.OfficeDB={read(){throw Error('Read regular DB')},save(){throw Error('Modified regular DB')}}
const mobile=await import('./android/store.ts')
for(const [badge,id] of Object.entries(sheet.roles)){
 assert.equal((await mobile.login({badge})).id,id)
 interview.lock()
}
await assert.rejects(mobile.login({badge:'DEMO-INVALID'}))
assert.equal(inInterview(),false)
await interview.login({badge:'DEMO-ATTENDER'})
function move(a,b){
 const place=parseQRString(sheet[a]), file=parseQRString(sheet[b])
 return mobile.storage.executeScanTransaction({targetType:place.subType||place.type,targetId:place.entityId,fileId:file.fileId,fileAction:file.action})
}
for(const [a,b,status] of [['rack','take','IN_TRANSIT'],['desk','keep','WITH_OFFICER'],['desk','take','IN_TRANSIT'],['rack','keep','IN_SHELF']]){
 const result=move(a,b)
 assert.ok(result.success,result.message)
 assert.equal(desktop.getFileById('FILE-1024').status,status)
 if(status==='WITH_OFFICER'){
  interview.lock()
  assert.equal(desktop.getFileById('FILE-1024').status,'IN_SHELF')
  await interview.login({badge:'DEMO-OFFICER'})
  assert.equal(desktop.getFileById('FILE-1024').currentOfficerId,'OFF-001')
  interview.lock()
  await interview.login({badge:'DEMO-ATTENDER'})
 }
}
interview.lock()
console.log('PASS printed roles, isolated data, delivery, officer check and return')
