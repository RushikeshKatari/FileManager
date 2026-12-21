import {useState} from 'react'
import {storage,changeBadge} from '../../services/storage'
import {QRCodeView} from '../common/QRCodeView'
import {encodeOfficerQR,encodeLocationQR,encodeFileKeepQR,encodeFileTakeQR} from '../../utils/qrUtils'

export function BadgePanel(){
 const [kind,setKind]=useState('Login')
 const [id,select]=useState('')
 const [badge,setBadge]=useState('')
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 const officers=storage.getOfficers()
 const items=kind==='Login'?[{id:'ADMIN',name:'Administrator'},...officers,...storage.getAttenders()]
  :kind==='Officer desk'?officers
  :kind==='Rack'?storage.getShelves().map(s=>({id:s.id,name:storage.getLocationBreadcrumb(s.id)}))
  :storage.getFiles().map(f=>({id:f.id,name:f.name}))
 const current=items.find(x=>x.id===id)??items[0]
 function reset(value:string){select(value);setBadge('');setMessage('')}
 async function issue(revoke:boolean){
  if(!current||busy)return
  if(revoke&&!confirm('Disable the login QR for '+current.name+'?'))return
  setBusy(true)
  reset(current.id)
  try{
   const result=await changeBadge(current.id,revoke)
   setBadge(result.badge)
   setMessage(revoke?'Login QR revoked.':'Save this QR now. Anyone with a copy can sign in to this workspace.')
  }catch(e){setMessage(String(e))}
  finally{setBusy(false)}
 }
 return <details className="rounded-2xl bg-white border border-slate-200 mb-4 p-4">
  <summary className="cursor-pointer font-bold text-indigo-700">Manage QR codes · Login, file, officer desk and rack</summary>
  <div className="mt-4 space-y-3">
   <div className="flex flex-wrap gap-3">
    <select aria-label="QR type" className="border rounded-lg p-2" disabled={busy} value={kind} onChange={e=>{setKind(e.target.value);reset('')}}>
     {['Login','File','Officer desk','Rack'].map(k=><option key={k}>{k}</option>)}
    </select>
    <select aria-label="QR recipient or record" className="border rounded-lg p-2 max-w-full" disabled={busy} value={current?.id??''} onChange={e=>reset(e.target.value)}>
     {items.map(item=><option key={item.id} value={item.id}>{item.id} · {item.name}</option>)}
    </select>
   </div>
   {!current?<p>No records available.</p>:kind==='Login'?<>
    <p className="text-sm">Creating a login QR replaces the previous issued badge. Public DEMO codes always open sample records. Desk and rack labels cannot sign anyone in.</p>
    <div className="flex gap-2 flex-wrap">
     <button className="rounded-lg bg-indigo-700 text-white px-4 py-2" disabled={busy} onClick={()=>issue(false)}>Create login QR</button>
     <button className="rounded-lg border text-red-700 px-4 py-2" disabled={busy} onClick={()=>issue(true)}>Revoke login QR</button>
    </div>
    <p role="status">{message}</p>
    {badge&&id===current.id&&<QRCodeView key={badge} size={200} subLabel="Private login QR" value={badge} label={'Login · '+current.id}/>}
   </>:<div className="flex flex-wrap gap-4" key={kind+current.id}>
    {kind==='File'?<>
     <QRCodeView value={encodeFileKeepQR(current.id)} label={'Front / KEEP · '+current.id}/>
     <QRCodeView value={encodeFileTakeQR(current.id)} label={'Back / TAKE · '+current.id}/>
    </>:<QRCodeView value={kind==='Rack'?encodeLocationQR(current.id):encodeOfficerQR(current.id)} label={kind+' · '+current.id}/>}
   </div>}
  </div>
 </details>
}
