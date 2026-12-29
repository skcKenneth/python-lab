// The host fetches only package names from the build manifest. The Python
// interpreter runs inside an opaque-origin frame with no network connections.
const root='/python-lab/engine/'
const relay = '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\' \'unsafe-eval\' blob:;worker-src blob:;connect-src \'none\'"><script>onmessage=e=>{if(e.source!==parent||!e.ports[0])return;const port=e.ports[0];const url=URL.createObjectURL(new Blob([e.data],{type:"text/javascript"}));const w=new Worker(url,{type:"classic"});w.onmessage=m=>port.postMessage(m.data);w.onerror=m=>port.postMessage({fatal:m.message||"Worker error"});port.onmessage=m=>{if(m.data.stop){w.terminate();URL.revokeObjectURL(url)}else w.postMessage(m.data)}}</script>'
const load=async (path,kind='arrayBuffer')=>{
 const res=await fetch(path,{credentials:'omit',signal:AbortSignal.timeout(90000)})
 if(!res.ok)throw Error(path+' · '+res.status)
 return res[kind]()
}
export class Engine {
 reset(){
   this.port?.postMessage({stop:true});this.port?.close()
   this.frame?.remove()
   this.port=null; this.frame=null;this.files=new Set();this.id=(this.id||0)+1
   this.cancel?.(Error('STOP'));this.cancel=null
 }
 constructor(){this.reset()}
 async run(args,stage=()=>{}){
   this.cancel&&this.reset()
   const id=++this.id
   stage('load')
   const wait=(send,ms)=>new Promise((resolve,reject)=>{
     let timer=setTimeout(()=>{if(id===this.id){reject(Error('TIME'));this.reset()}},ms)
     this.cancel=e=>{clearTimeout(timer);reject(e)}
     this.port.onmessage=({data})=>{
       if(id!==this.id)return
       if(data.starting){clearTimeout(timer);stage('running');timer=setTimeout(()=>{if(id===this.id){reject(Error('TIME'));this.reset()}},20000);return}
       this.cancel=null;clearTimeout(timer)
       if(data.fatal){console.log(data.fatal);reject(Error(data.fatal));this.reset()} else resolve(data)
     }
     send()
   })
   if(!this.port){
     const [worker,lock]=await Promise.all([load('/python-lab/interpreter.js','text'),load(root+'pyodide-lock.json','json')])
     if(this.id!==id)throw Error('STOP')
     this.lock=lock.packages
     const frame=this.frame=document.createElement('iframe'),pair=new MessageChannel()
     frame.hidden=true;frame.sandbox='allow-scripts';frame.title='Python'
     this.port=pair.port1
     await wait(()=>{frame.onload=()=>frame.contentWindow.postMessage(worker,'*',[pair.port2]);frame.srcdoc=relay;document.body.append(frame)},8000)
   }
   const files=['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','pyodide-lock.json','python_stdlib.zip']
   const pkgs=new Set()
   function add(n,dict){if(pkgs.has(n))return;pkgs.add(n);files.push(dict[n].file_name);for(const x of dict[n].depends)add(x,dict)}
   const src=[args.setup,args.code,args.tests,args.style].join('\n')
   for(const name of ['numpy','scipy','pandas','matplotlib'])if(new RegExp('\\b'+name+'\\b').test(src))add(name,this.lock)
   if(pkgs.has('matplotlib'))files.push('NotoSansTC.ttf')
   const assets=Object.fromEntries(await Promise.all(files.filter(f=>!this.files.has(f)).map(async f=>[f,await load(root+f)])))
   if(this.id!==id)throw Error('STOP')
   Object.keys(assets).forEach(f=>this.files.add(f))
   return wait(()=>this.port.postMessage({...args,pkgs:[...pkgs],assets}),90000)
 }
}
