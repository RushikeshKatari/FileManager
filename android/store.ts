import {offlineStore} from '../src/services/offline'
import {interview,isInterviewCode,inInterview,selectWorkspace} from '../src/services/interview'

declare const OfficeDB:Parameters<typeof offlineStore>[0]
const regular=offlineStore(OfficeDB)
export const storage=selectWorkspace(regular.storage)
export async function flushChanges(){}
export async function login(input:Parameters<typeof regular.login>[0]){
  if(isInterviewCode(input.badge))return interview.login(input)
  return regular.login(input)
}
export function changeBadge(id:string,revoke:boolean){
  return (inInterview()?interview:regular).changeBadge(id,revoke)
}
