import {login} from './store'
import type {AuthUser} from './session'
import {Credentials} from '../src/components/auth/Credentials'

export function LoginPage({onLogin}:{onLogin:(user:AuthUser)=>void}){
 return <Credentials signIn={async input=>onLogin(await login(input))}/>
}
