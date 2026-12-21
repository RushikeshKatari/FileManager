import {interview,inInterview,selectWorkspace} from './interview'
import {StorageService} from './engine'
import {request} from './auth'
const engine=new StorageService()
let version=-1
let pending=Promise.resolve()
let failed=false
export async function flushChanges(){await pending}
export function connect(session:any){
 version=session.version
 engine.hydrate(session.state)
}
const regular=new Proxy(engine,{
 get(target,key:string){
 const method=Reflect.get(target,key)
 if(typeof method!=='function')return method
 if(!/^(add|update|delete|execute|place|reset)/.test(key))return method.bind(target)
 return (...args:any[])=>{
 if(failed||version<0)throw Error('Sign in again')
 const payload=structuredClone(args)
 const result=method.apply(target,args)
 if(result?.success===false)return result
 const expected=version++
 pending=pending.then(async()=>{
 if(failed)return
 await request('change',{version:expected,op:key,args:payload})
 }).catch(error=>{
 failed=true
 alert('Change could not be confirmed. '+error)
 location.reload()
 })
 return result
 }
 }
})

export async function changeBadge(id:string,revoke:boolean){
 if(inInterview())return interview.changeBadge(id,revoke)
 await flushChanges()
 if(failed)throw Error('Reload and retry.')
 return request('badge',{id,revoke})
}

export const storage=selectWorkspace(regular)
