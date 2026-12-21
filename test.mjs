
import assert from 'node:assert/strict'

import {mkdtempSync,cpSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const tmp=mkdtempSync(join(tmpdir(),'filemanager-'))
for(const file of ['dist','src/services/engine.ts','server.mjs'])cpSync(file,join(tmp,file),{recursive:true})
import {Server} from 'node:http'
import {pathToFileURL} from 'node:url'
const now=Date.now
const old=process.cwd()
const listen=Server.prototype.listen
const log=console.log
let handler,logs=''
try{
 process.chdir(tmp)
 Server.prototype.listen=function(port,host,ready){handler=this.listeners('request')[0];ready();return this}
 console.log=(...args)=>{logs+=args.join(' ')+'\n'}
 await import(pathToFileURL(join(tmp,'server.mjs')))
 console.log=log
 Server.prototype.listen=listen
 const host='127.0.0.1:'+(process.env.PORT||4173)
 async function dispatch(url,body,cookie){
 const req={method:body?'POST':'GET',url,headers:{host,origin:'http://'+host,cookie,'content-type':'application/json'},setEncoding(){},async *[Symbol.asyncIterator](){yield JSON.stringify(body)}}
 const headers=new Headers()
 let response
 await handler(req,{setHeader:(k,v)=>headers.set(k,v),writeHead(status){this.status=status},end(data){response=new Response(data,{status:this.status,headers})}})
 return response
 }
 const post=(op,body,cookie='')=>dispatch('/api/'+op,body,cookie)
 async function login(id){
 const password=logs.split(id+' ')[1].split('\n')[0]
 const r=await post('login',{id,password})
 assert.equal(r.status,200)
 return r.headers.get('set-cookie').split(';')[0]
 }
 assert.equal((await dispatch("/")).status,200)
 assert.equal((await post('login',{id:'ADMIN',password:'wrong'})).status,401)
 const admin=await login('ADMIN'),att=await login('ATT-001')
 const body={op:'executeScanTransaction',version:0,args:[{targetType:'SHELF',targetId:'SHELF-04-02',fileId:'FILE-1024',fileAction:'TAKE',actorRole:'ADMIN',actorId:'ADMIN'}]}
 assert.equal((await post('change',body)).status,401)
 assert.equal((await post('change',{op:'resetToDefaults',args:[],version:0},att)).status,403)
 const results=await Promise.all([post('change',body,att),post('change',body,att)])
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
 const state=await (await post('login',{id:'ADMIN',password:logs.split('ADMIN ')[1].split('\n')[0]})).json()
 assert.equal(state.state.movements[0].personId,'ATT-001')
 assert.equal(state.state.files.find(f=>f.id==='FILE-1024').status,'IN_TRANSIT')
 for(const id of ['admin','officer','attender'])assert.equal((await post('login',{id,password:id})).status,200)
 assert.equal((await post('badge',{id:'ADMIN'},att)).status,403)
 assert.equal((await post('badge',{id:'ADMIN'},await login('OFF-001'))).status,403)
 assert.equal((await post('login',{badge:'OFFICER:OFF-001'})).status,401)
 for(const id of ['ADMIN','OFF-002','ATT-001']){
  const old=await (await post('badge',{id},admin)).json()
  const fresh=await (await post('badge',{id},admin)).json()
  assert.equal((await post('login',old)).status,401)
  assert.equal((await (await post('login',fresh)).json()).user.id,id)
  assert.equal((await post('badge',{id,revoke:true},admin)).status,200)
  assert.equal((await post('login',fresh)).status,401)
 }
 console.log('PASS role passwords, admin-only badge issue, rotation and revocation')
 await post('logout',{},admin)
 assert.equal((await post('change',body,admin)).status,401)
 const officer=await login('OFF-001')
 assert.equal((await post('change',{op:'placeFileIntoShelf',args:['FILE-1024','SHELF-04-02','OFF-001'],version:1},officer)).status,403)
 Date.now=()=>now()+1800001
 assert.equal((await post('change',body,att)).status,401)
 for(let i=0;i<10;i++)assert.equal((await post('login',{id:'ADMIN',password:'bad'})).status,401)
 assert.equal((await post('login',{id:'ADMIN',password:'bad'})).status,429)
 Date.now=()=>now()+1861000
 await login('ADMIN')
 console.log('PASS expiry, rate limit, cooldown, officer ownership')
 console.log('PASS login, authorization, concurrent scan, actor, file state, logout')
}finally{Date.now=now;console.log=log;Server.prototype.listen=listen;process.chdir(old);rmSync(tmp,{recursive:true,force:true})}
