import {useState} from 'react'
import {request,type AuthUser} from '../../services/auth'
import {connect} from '../../services/storage'
export function LoginPage({onLogin}:{onLogin:(user:AuthUser)=>void}){
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 return <main className="min-h-screen grid place-items-center bg-slate-950 p-6">
 <form className="bg-white rounded-2xl p-8 w-full max-w-md space-y-5" onSubmit={async e=>{
 e.preventDefault()
 const fields=new FormData(e.currentTarget)
 setBusy(true)
 try{
 const session=await request('login',Object.fromEntries(fields))
 connect(session)
 onLogin({...session.user,until:session.until})
 }catch(e){setError(String(e))}finally{setBusy(false)}
 }}>
 <h1 className="text-2xl font-bold">File Manager</h1>
 <p>Local edition · Use a demo account printed by the server. QR labels identify records only.</p>
 <label className="block">User ID<input className="border rounded-lg p-3 block w-full" name="id" required autoComplete="username"/></label>
 <label className="block">Password<input className="border rounded-lg p-3 block w-full" name="password" required type="password" autoComplete="current-password"/></label>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 <button disabled={busy} className="bg-indigo-700 text-white rounded-lg w-full p-3">Sign in</button>
 </form></main>
}
