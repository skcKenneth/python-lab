// Installed in the head before first paint. Store appearance only.
;(() => {
 const root=document.documentElement
 const key='python-lab:appearance'
 const system=matchMedia('(prefers-color-scheme: dark)')
 let mode='system',pin=false
 function read(){
  try{
   const s=JSON.parse(localStorage.getItem(key)||'{}')
   mode=['light','dark'].includes(s?.mode)?s.mode:'system'
   pin=s?.pin===true
  }catch{}
 }
 function apply(){
  const dark=mode==='system'?system.matches:mode==='dark'
  root.dataset.theme=dark?'dark':'light'
  root.dataset.editor=dark||pin?'dark':'light'
  document.querySelector('meta[name="theme-color"]').content=dark?'#121e32':'#152f50'
  const panel=document.getElementById('appearance')
  if(panel){
   panel.querySelector('input[value="'+mode+'"]').checked=true
   panel.querySelector('#pin-editor').checked=pin
  }
  document.dispatchEvent(new Event('lab:appearance'))
 }
 read()
 apply()
 system.addEventListener('change',()=>{if(mode==='system')apply()})
 addEventListener('storage',e=>{if(e.key===key||e.key===null){read();apply()}})
 addEventListener('pageshow',e=>{if(e.persisted){read();apply()}})
 document.addEventListener('DOMContentLoaded',()=>{
  const panel=document.getElementById('appearance')
  const trigger=panel.querySelector('summary')
  apply()
  panel.addEventListener('change',e=>{
   if(e.target.name==='theme')mode=e.target.value
   else if(e.target.id==='pin-editor')pin=e.target.checked
   else return
   apply()
   try{
    if(mode==='system'&&!pin)localStorage.removeItem(key)
    else localStorage.setItem(key,JSON.stringify({mode,pin}))
   }catch{}
  })
  const close=e=>{if(!panel.contains(e.target))panel.open=false}
  document.addEventListener('pointerdown',close)
  document.addEventListener('focusin',close)
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&panel.open){
    e.preventDefault()
    panel.open=false
    trigger.focus()
   }
  })
 })
})()
