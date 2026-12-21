import sheet from './interview.json'
import {StorageService,profile,demoId} from './engine'
import type {AuthUser} from './auth'

type Database = {
  read():string
  save(data:string, expected:number):boolean
}
export function offlineStore(OfficeDB:Database, interview=false){
const engine = new StorageService()
let user: AuthUser | undefined
let record: any
async function digest(value:string){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes)).join('.')
}
async function changeBadge(id:string,revoke:boolean){
  if(user?.role!=='ADMIN'||Date.now()>=user.until) throw Error('Administrator role required.')
  if(!profile(record.state,id)) throw Error('Unknown account.')
  const badge=revoke?'':(interview?'DEMO-BADGE:':'FMLOGIN:')+crypto.randomUUID()
  const badges=(record.badges??[]).filter((b:{id:string})=>b.id!==id)
  if(badge) badges.push({id,hash:await digest(badge)})
  const next={...record,badges,version:record.version+1}
  if(!OfficeDB.save(JSON.stringify(next),record.version)) throw Error('Reopen the app and retry.')
  record=next
  return {badge}
}
async function login(input:{id?:string,password?:string,badge?:string}) {
  const hash=input.badge!==undefined?await digest(input.badge):null
  const raw=OfficeDB.read()
  record=raw?JSON.parse(raw):null
  const printed=interview && input.badge && Object.hasOwn(sheet.roles,input.badge)
    ? sheet.roles[input.badge as keyof typeof sheet.roles] : undefined
  const id=printed??(hash?record?.badges?.find((b:{hash:string})=>b.hash===hash)?.id:demoId(input))
  const account=profile(record?.state??engine.snapshot(),id)
  if(!account) throw Error('Invalid ID, password or login QR.')
  if (!record || 'hash' in record || 'salt' in record) {
    const version=record?.version ?? -1
    const next={version:version+1,state:record?.state ?? engine.snapshot()}
    if(!OfficeDB.save(JSON.stringify(next),version)) throw Error('Cannot open records. Reopen the app.')
    record=next
  }
  engine.hydrate(record.state)
  user={...account,until:Date.now()+1800000}
  return user
}

const storage=new Proxy(engine,{
  get(target,key:string) {
    const fn=Reflect.get(target,key)
    if(typeof fn!=='function') return fn
    if(!/^(add|update|delete|execute|place|reset)/.test(key)) return fn.bind(target)
    return (...args:any[])=>{
      if (!user || Date.now()>=user.until) throw Error('Sign in again.')
      const file=target.getFileById
      if(key==='executeScanTransaction'){
        const p=args[0], current=file.call(target,p.fileId)
        if(!current || (user.role==='OFFICER'
          ? p.targetType!=='OFFICER'||p.targetId!==user.id||current.currentOfficerId!==user.id||p.fileAction!=='TAKE'
          : user.role!=='ATTENDER'||(current.currentAttenderId&&current.currentAttenderId!==user.id)))
          return {success:false,message:'Check custody and role.'}
        args[0]={...p,actorId:user.id,actorName:user.name,actorRole:user.role}
      } else if(key==='placeFileIntoShelf'){
        if(user.role!=='OFFICER'||target.getFileById(args[0])?.currentOfficerId!==user.id)
          return {success:false,message:'Only the current officer can place this folder.'}
        args[2]=user.id
      } else if(user.role!=='ADMIN') throw Error('Administrator role required.')
      const before=structuredClone(target.snapshot())
      try{
        const result=fn.apply(target,args)
        if(result?.success===false){target.hydrate(before);return result}
        const next={...record,badges:key==='resetToDefaults'?[]:record.badges,state:target.snapshot(),version:record.version+1}
        if(!OfficeDB.save(JSON.stringify(next),record.version)) throw Error('Save failed. Reopen the app.')
        record=next
        return result
      } catch(e){target.hydrate(before);throw e}
    }
  }
})

return {login,storage,changeBadge,lock(){user=undefined}}
}
