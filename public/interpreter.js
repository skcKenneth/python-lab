// Loaded as a Worker inside a sandbox. No student state goes to the host filesystem.
const vfs=new Map(),decode=new TextDecoder(),base='https://python.invalid/'
self.fetch=async input=>{
 const url=new URL(input.url||input,base)
 const file=url.pathname.slice(1)
 if(url.origin!==new URL(base).origin||!vfs.has(file))throw Error('Offline resource: '+file)
 return new Response(vfs.get(file),{headers:{'Content-Type':file.endsWith('.wasm')?'application/wasm':'application/octet-stream'}})
}
async function mod(f){
 const url=URL.createObjectURL(new Blob([vfs.get(f)],{type:'text/javascript'}))
 try{return await import(url)}finally{URL.revokeObjectURL(url)}
}
let py,plots=false
async function init(){
 const [{loadPyodide},{default:createPyodideModule}]=await Promise.all([mod('pyodide.mjs'),mod('pyodide.asm.mjs')])
 py=await loadPyodide({indexURL:base,createPyodideModule,packageBaseUrl:base,lockFileContents:JSON.parse(decode.decode(vfs.get('pyodide-lock.json'))),env:{MPLBACKEND:'Agg',OPENBLAS_NUM_THREADS:'1'}})
 for(const f of ['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','python_stdlib.zip'])vfs.delete(f)
}
async function execute({assets,pkgs,setup='',lang='en',post='',code,style='',tests='',formats=[],exportFormat=''}){
 for(const [f,bytes] of Object.entries(assets))vfs.set(f,bytes)
 if(!py)await init()
 const missing=pkgs.filter(p=>!py.loadedPackages[p])
 if(missing.length)await py.loadPackage(missing,{messageCallback:()=>{}})
 if(!plots&&pkgs.includes('matplotlib')){
  py.FS.writeFile('/tmp/NotoSansTC.ttf',new Uint8Array(vfs.get('NotoSansTC.ttf')))
  py.runPython('import warnings as _warnings, matplotlib as _m\n_warnings.filterwarnings("ignore",message="The [xy] parameter as float was deprecated.*",category=_m.MatplotlibDeprecationWarning)\n_m.use("Agg")\nimport matplotlib.pyplot as _p\nfrom matplotlib import font_manager as _fm\n_fm.fontManager.addfont("/tmp/NotoSansTC.ttf")\n_tc=_fm.FontProperties(fname="/tmp/NotoSansTC.ttf").get_name()')
  plots=true;vfs.delete('NotoSansTC.ttf')
 }
 if(plots)py.runPython('_p.close("all")\n_m.rcdefaults()\n_m.rcParams["font.family"]=["DejaVu Sans", _tc]\n_m.rcParams["svg.fonttype"]="none"\n_m.rcParams["pdf.fonttype"]=42')
 postMessage({starting:true})
 const ns=py.toPy({__name__:'__main__',LAB_LANG:lang})
 const res={text:'',error:'',images:{},passed:false}
 const output=s=>{if(res.text.length<24000)res.text+=(String(s)+'\n').slice(0,24000-res.text.length);else res.cut=true}
 py.setStdout({batched:output});py.setStderr({batched:output})
 const run=(src,filename)=>{if(src?.trim()){const x=py.runPython(src,{globals:ns,filename});x?.destroy?.()}}
 try{
   run(setup,'inputs.py');run(style,'style.py');run(code,'exercise.py')
   if(plots&&py.runPython('bool(_p.get_fignums())')){
    run(post,'controls.py')
    for(const type of ['png',...formats.filter(f=>f==='svg'||f==='pdf')]){
     const buf=py.runPython('import io as _io\n_b=_io.BytesIO()\n_p.gcf().savefig(_b,format="'+type+'",dpi=145)\n_b.getvalue()')
     res.images[type]=buf.toJs().slice();buf.destroy()
    }
   }
   run(tests,'checks.py');res.passed=!!tests
   if(res.passed&&['png','svg','pdf'].includes(exportFormat)){
    const buf=py.runPython('_bytes',{globals:ns})
    res.images[exportFormat]=buf.toJs().slice();buf.destroy()
    res.verifiedFile=exportFormat
   }
 }catch(e){res.error=String(e.message||e).slice(-3000)}
 finally{ns.destroy();if(plots)py.runPython('_p.close("all")')}
 postMessage(res)
}
self.onmessage=e=>execute(e.data).catch(e=>postMessage({fatal:String(e.stack||e)}))

postMessage({ready:true})
