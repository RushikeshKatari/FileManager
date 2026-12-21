import {offlineStore} from './offline'
import type {StorageService} from './engine'

// Printed roles share disposable sample data only for the life of this page.
let snapshot=''
let active=false
const sample=offlineStore({
  read:()=>snapshot,
  save:data=>{snapshot=data;return true}
},true)

export const inInterview=()=>active
export const isInterviewCode=(badge?:string)=>badge?.startsWith('DEMO-')
export const interview={
  ...sample,
  async login(input:{badge?:string}){
    if(!isInterviewCode(input.badge))throw Error('Choose a printed role.')
    const user=await sample.login(input)
    active=true
    return user
  },
  lock(){sample.lock();active=false}
}

export function selectWorkspace(regular:StorageService){
  return new Proxy(regular,{
    get(target,key){
      return Reflect.get(active?sample.storage:target,key)
    }
  })
}
