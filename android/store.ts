import {StorageService} from '../src/services/engine'
import type {AuthUser} from '../src/services/auth'

declare const OfficeDB: {
  read():string
  save(data:string, expected:number):boolean
}
const engine = new StorageService()
export const accounts = [
  {id:'ADMIN',name:'Administrator',role:'ADMIN'},
  {id:'ATT-001',name:'Attender Ramesh Kumar',role:'ATTENDER'},
  {id:'OFF-001',name:'Officer Vikramaditya Roy',role:'OFFICER'}
] as const
let user: AuthUser | undefined
const raw = OfficeDB.read()
let record = raw ? JSON.parse(raw) : null
export const setup = !record
async function derive(password:string,salt:number[]) {
  const key = await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits'])
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:new Uint8Array(salt)},key,256)
  return Array.from(new Uint8Array(bits)).join('.')
}
export async function login(id:string, password:string) {
  const account=accounts.find(a=>a.id===id)
  if(!account || password.length<12) throw Error('Use at least 12 characters.')
  if (!record) {
    const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)))
    const initial={salt,hash:await derive(password,salt),version:0,state:engine.snapshot()}
    if(!OfficeDB.save(JSON.stringify(initial),-1)) throw Error('Setup failed. Reopen the app.')
    record=initial
  } else if (record.hash!==await derive(password,record.salt)) throw Error('Incorrect device passphrase.')
  engine.hydrate(record.state)
  user={...account,until:Date.now()+1800000}
  return user
}
export async function flushChanges() {} // SQLite writes are synchronous.
export const storage=new Proxy(engine,{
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
        const next={...record,state:target.snapshot(),version:record.version+1}
        if(!OfficeDB.save(JSON.stringify(next),record.version)) throw Error('Save failed. Reopen the app.')
        record=next
        return result
      } catch(e){target.hydrate(before);throw e}
    }
  }
})
