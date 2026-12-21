import {useState} from 'react'
import {accounts,login,setup} from './store'
import type {AuthUser} from './session'

export function LoginPage({onLogin}:{onLogin:(user:AuthUser)=>void}){
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  return <main className="min-h-screen grid place-items-center bg-slate-950 p-5">
    <form className="w-full max-w-md rounded-2xl bg-white p-6 space-y-5" onSubmit={async e=>{
      e.preventDefault()
      const fields=new FormData(e.currentTarget)
      const password=String(fields.get('password'))
      setBusy(true)
      try{
        if(setup && password!==fields.get('confirm')) throw Error('Passphrases do not match.')
        onLogin(await login(String(fields.get('role')),password))
      }catch(err){setError(String(err))}finally{setBusy(false)}
    }}>
      <p className="text-indigo-700 font-bold text-xs tracking-widest">OFFLINE DEMO</p>
      <h1 className="text-3xl font-bold">FileManager</h1>
      <p className="text-sm text-slate-600">{setup?'Create a device passphrase for all three demo roles. Keep it safe. There is no password reset.':'Enter this installation’s passphrase.'} Records stay on this phone.</p>
      <label className="block">Demo role<select name="role" className="border rounded-lg p-3 block w-full" defaultValue="ATT-001">
        {accounts.map(a=><option key={a.id} value={a.id}>{a.role} · {a.id}</option>)}
      </select></label>
      <label className="block">Device passphrase<input name="password" type="password" required minLength={12} placeholder="12 characters or more" className="border rounded-lg p-3 block w-full"/></label>
      {setup&&<label className="block">Confirm passphrase<input type="password" name="confirm" required className="border rounded-lg p-3 block w-full"/></label>}
      {error&&<p role="alert" className="text-red-700">{error}</p>}
      <button className="bg-indigo-700 rounded-lg p-3 text-white font-bold w-full" disabled={busy}>{busy?'Opening…':setup?'Set up and open':'Open workspace'}</button>
    </form>
  </main>
}
