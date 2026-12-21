import {interview,isInterviewCode} from '../../services/interview'
import {request,type AuthUser} from '../../services/auth'
import {connect} from '../../services/storage'
import {Credentials} from './Credentials'
export function LoginPage({onLogin}:{onLogin:(user:AuthUser)=>void}){
 return <Credentials signIn={async input=>{
  if(isInterviewCode(input.badge))return onLogin(await interview.login(input))
  const session=await request('login',input)
  connect(session)
  onLogin({...session.user,until:session.until})
 }}/>
}
