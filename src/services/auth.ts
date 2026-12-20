import type {PortalType} from '../types'
export type AuthUser = {id:string,name:string,role:PortalType,until:number,department?:string,shift?:string}

export async function request(path:string, data:unknown) {
  const response=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(response.status===429) throw Error('Too many attempts. Wait one minute and retry.')
  if(!response.ok) throw Error(response.status===409?'Records changed in another tab. Reload and retry.':response.status===401?'Sign in again with the credentials printed in Terminal.':'The server rejected the operation.')
  return response.json()
}
export function clearSession(){return request('logout',{})}
