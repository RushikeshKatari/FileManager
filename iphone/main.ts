import {browserStore} from './db.mjs'
const statusLine = document.querySelector('#offline')!
async function boot(){
  try {
    const db=browserStore(localStorage)
    db.read()
    Object.assign(window,{OfficeDB:db})
    await import('../src/main')
  } catch {
    document.querySelector('#root')!.textContent='Cannot open this workspace. Check Safari storage and reconnect to load the app.'
    return
  }
  try {
    const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
    if(!reg.active) await new Promise<void>((resolve,reject)=>{
      const worker=reg.installing||reg.waiting
      if(!worker) return reject()
      worker.addEventListener('statechange',()=>{
        if(worker.state==='activated') resolve()
        if(worker.state==='redundant') reject()
      })
    })
    statusLine.textContent='Offline ready · Records stay on this device'
  } catch { statusLine.textContent='Offline setup unavailable. Reopen online in Safari.' }
}
boot()
