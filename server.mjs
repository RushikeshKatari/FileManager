import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {StorageService} from './src/services/engine.ts'

const db=new DatabaseSync('records.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS records(id INTEGER PRIMARY KEY, version INTEGER, data TEXT)')
db.prepare('INSERT OR IGNORE INTO records VALUES(1,0,?)').run(JSON.stringify(new StorageService().snapshot()))
const read=()=>db.prepare('SELECT version,data FROM records WHERE id=1').get()
const sessions=new Map()
const sessionMs=30*60*1000
const failures=[]
const secret=()=>randomBytes(24).toString('base64url')
const accounts=[
 {id:'ADMIN',name:'Administrator',role:'ADMIN'},
 {id:'OFF-001',name:'Officer Vikramaditya Roy',role:'OFFICER'},
 {id:'ATT-001',name:'Attender Ramesh Kumar',role:'ATTENDER'}
].map(user=>({user,password:secret().slice(0,16)}))
const adminOps=new Set(['resetToDefaults','addFile','addRoom','addCupboard','addShelf','addOfficer','addAttender','updateRoom','updateCupboard','updateShelf','deleteRoom','deleteShelf','deleteCupboard'])
export function change(user,{op,args,version}){
 const row=read()
 if(version!==row.version)return 409
 if(!Array.isArray(args))return 400
 const engine=new StorageService()
 engine.hydrate(JSON.parse(row.data))
 if(op==='executeScanTransaction'){
  const p=args[0]
  if(!['SHELF','OFFICER'].includes(p.targetType)||!['TAKE','KEEP'].includes(p.fileAction))return 400
  const file=engine.getFileById(p.fileId)
  if(!file)return 400
  if(user.role==='OFFICER'){
   if(p.targetType!=='OFFICER'||p.targetId!==user.id||file.currentOfficerId!==user.id||p.fileAction!=='TAKE')return 403
  }else if(user.role!=='ATTENDER'||(file.currentAttenderId&&file.currentAttenderId!==user.id))return 403
  args=[{...p,actorId:user.id,actorName:user.name,actorRole:user.role}]
 }else if(op==='placeFileIntoShelf'){
  if(user.role!=='OFFICER'||engine.getFileById(args[0])?.currentOfficerId!==user.id)return 403
  args=[args[0],args[1],user.id]
 }else if(user.role!=='ADMIN'||!adminOps.has(op))return 403
 const outcome=engine[op](...args)
 if(outcome?.success===false)return 422
 const state=engine.snapshot()
 for(const list of Object.values(state)){
  if(new Set(list.map(x=>x.id)).size!==list.length)return 422
 }
 return db.prepare('UPDATE records SET data=?,version=version+1 WHERE id=1 AND version=?').run(JSON.stringify(state),version).changes?200:409
}
const port=Number(process.env.PORT||4173)
const host='127.0.0.1:'+port
const cookie='fm_local_'+port
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
 function send(status,value={}){
  res.writeHead(status,{'Content-Type':'application/json'})
  res.end(JSON.stringify(value))
 }
 try{
  if(req.headers.host!==host)return send(403)
  if(req.method==='GET'){
   const path=req.url==='/'?'/index.html':req.url
   if(!/^\/(index\.html|assets\/[\w.-]+\.(js|css))$/.test(path))return send(404)
   const bytes=readFileSync('dist'+path)
   res.writeHead(200,{'Content-Type':path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html'})
   return res.end(bytes)
  }
  if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403)
  let body=''
  req.setEncoding('utf8')
  for await(const part of req){body+=part;if(body.length>65536)return send(413)}
  const input=JSON.parse(body)
  const key=req.headers.cookie?.split('; ').find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)
  const setCookie=(value,ttl)=>res.setHeader('Set-Cookie',cookie+'='+value+'; HttpOnly; SameSite=Strict; Path=/api; Max-Age='+ttl)
  for(const [id,s] of sessions)if(s.until<=Date.now())sessions.delete(id)
  if(req.url==='/api/logout'){sessions.delete(key);setCookie('',0);return send(200)}
  if(req.url==='/api/login'){
   while(failures.length && failures[0]<=Date.now()-60000) failures.shift()
   if(failures.length>=10)return send(429)
   const account=accounts.find(a=>a.user.id===input.id?.trim().toUpperCase()&&a.password===input.password)
   if(!account){failures.push(Date.now());return send(401)}
   const token=secret(),row=read()
   sessions.delete(key)
   const until=Date.now()+sessionMs
   sessions.set(token,{user:account.user,until})
   setCookie(token,sessionMs/1000)
   return send(200,{until,user:account.user,state:JSON.parse(row.data),version:row.version})
  }
  const session=sessions.get(key)
  if(!session)return send(401)
  if(req.url==='/api/change')return send(change(session.user,input))
  return send(404)
 }catch{return send(400)}
})
server.listen(port,'127.0.0.1',()=>{
 console.log('Open http://'+host)
 for(const a of accounts)console.log(a.user.id,a.password)
})
