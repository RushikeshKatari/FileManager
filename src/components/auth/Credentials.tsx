import sheet from '../../services/interview.json'
import {useState} from 'react'
import {QRScannerModal} from '../scanner/QRScannerModal'

type Input={id?:string,password?:string,badge?:string}
export function Credentials({signIn}:{signIn:(input:Input)=>Promise<void>}){
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 const [scan,setScan]=useState(false)
 async function submit(input:Input){
  if(busy)return
  setScan(false)
  setBusy(true)
  setError('')
  try{await signIn(input)}
  catch(e){setError(e instanceof Error?e.message:'Sign-in failed.')}
  finally{setBusy(false)}
 }
 return <main className="min-h-screen grid place-items-center bg-slate-950 p-5">
  <form className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4" onSubmit={e=>{
   e.preventDefault()
   const data=new FormData(e.currentTarget)
   submit({id:String(data.get('id')),password:String(data.get('password'))})
  }}>
   <h1 className="text-2xl font-bold">FileManager</h1>
   <p className="text-sm text-slate-600">Demo access · Use sample records only. The default passwords are public.</p>
   <label className="block">User ID<input className="border rounded-lg p-3 block w-full" name="id" required autoComplete="username"/></label>
   <label className="block">Password<input className="border rounded-lg p-3 block w-full" name="password" required type="password" autoComplete="current-password"/></label>
   {error&&<p role="alert" className="text-red-700">{error}</p>}
   <button disabled={busy} className="bg-indigo-700 text-white rounded-lg w-full p-3">Sign in</button>
   <button disabled={busy} type="button" onClick={()=>setScan(true)} className="border border-indigo-700 text-indigo-700 rounded-lg w-full p-3">Scan login QR</button>
   <p className="text-sm text-slate-600">Interview sheet? Scan a demo role above. Without a camera, choose the printed DEMO code below.</p>
   <select aria-label="Interview demo role" className="border rounded-lg p-3 w-full" value="" disabled={busy} onChange={e=>submit({badge:e.target.value})}>
    <option disabled value="">Choose an interview role</option>
    {Object.keys(sheet.roles).map(code=><option key={code}>{code}</option>)}
   </select>
  </form>
  {scan&&<QRScannerModal loginMode isOpen onClose={()=>setScan(false)} onScan={badge=>submit({badge})}
   title="Scan login QR" expectedStepDescription="Scan a printed demo role or a login QR issued here."/>}
 </main>
}
