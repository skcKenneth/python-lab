import {mkdirSync,copyFileSync,readFileSync,existsSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root='node_modules/pyodide/', dest='public/engine/'
mkdirSync(dest,{recursive:true})
for(const [module,name] of [['@fontsource/ibm-plex-mono','PlexMono'],['@fontsource-variable/ibm-plex-sans','PlexSans'],['katex','KaTeX'],['codemirror','CodeMirror']])
 copyFileSync('node_modules/'+module+'/LICENSE',dest+name+'-LICENSE.txt')
for(const item of ['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'])copyFileSync(root+item,dest+item)
const {packages}=JSON.parse(readFileSync(root+'pyodide-lock.json'))
const {version}=JSON.parse(readFileSync(root+'package.json'))
const names=new Set()
function dep(name){if(!names.has(name)){names.add(name);packages[name].depends.forEach(dep)}}
;['matplotlib','pandas','scipy'].forEach(dep)
const hash=data=>createHash('sha256').update(data).digest('hex')
async function get(url,file,digest){
 if(existsSync(dest+file)&&(!digest||hash(readFileSync(dest+file))===digest))return
 for(let i=0;i<3;i++){
  try{
   const r=await fetch(url,{signal:AbortSignal.timeout(90000)})
   if(!r.ok)throw Error(r.status+' '+url)
   const data=Buffer.from(await r.arrayBuffer())
   if(digest&&digest!==hash(data))throw Error('Checksum '+file)
   console.log(file,data.length,hash(data))
   writeFileSync(dest+file,data);return
  }catch(e){if(i===2)throw e;console.warn(e.message)}
 }
}
const jobs=Array.from(names,n=>{const {file_name:f,sha256}=packages[n];return ()=>get('https://cdn.jsdelivr.net/pyodide/v'+version+'/full/'+f,f,sha256)})
const fonts='https://raw.githubusercontent.com/google/fonts/main/ofl/notosanstc/'
jobs.push(()=>get(fonts+'NotoSansTC%5Bwght%5D.ttf','NotoSansTC.ttf','864727d210d54f2537bbe23b3a839436c3992af72de9322af5270897246bd44f'),()=>get(fonts+'OFL.txt','NotoSansTC-OFL.txt','1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9'))
await Promise.all(Array.from({length:4},async()=>{while(jobs.length)await jobs.shift()()}))
console.log(version,names.size,'locked packages ready')
