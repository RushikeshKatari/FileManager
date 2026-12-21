import {useState} from 'react'
import {accounts,login} from './store'
import type {AuthUser} from './session'

export function LoginPage({onLogin}:{onLogin:(user:AuthUser)=>void}){
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function open(id:string){
    setBusy(true)
    try { onLogin(await login(id)) }
    catch(err){setError(String(err));setBusy(false)}
  }
  return <main className="min-h-screen grid place-items-center bg-slate-950 p-5">
    <section className="w-full max-w-md rounded-2xl bg-white p-6 space-y-5">
      <p className="text-indigo-700 font-bold text-xs tracking-widest">OFFLINE DEMO</p>
      <h1 className="text-3xl font-bold">FileManager</h1>
      <p className="text-slate-600">Choose a role to open the workspace.</p>
      {accounts.map(a=><button key={a.id} disabled={busy} onClick={()=>open(a.id)}
        className="flex items-center justify-between bg-indigo-700 rounded-lg p-4 text-white font-bold w-full">
        <span>{a.role[0]+a.role.slice(1).toLowerCase()}</span><span aria-hidden="true">→</span>
      </button>)}
      {error&&<p role="alert" className="text-red-700">{error}</p>}
      <p className="text-sm text-slate-600">Anyone using this device can open all three roles. Use sample records only.</p>
    </section>
  </main>
}
