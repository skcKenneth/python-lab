import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile,stat} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import {existsSync} from 'node:fs'
export async function fixture(raw=false){
 const server=createServer(async(req,res)=>{
  try{
   const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
   if(raw&&path==='/'){res.setHeader('Content-Type','text/html');res.end('<body></body>');return}
   const lab=path.startsWith('/python-lab/')
   const root=resolve(lab?(raw?'public':'dist'):'../python-lab-hub/dist')
   let file=resolve(root,'.'+(lab?path.slice(11):path))
   if(raw&&path==='/engine.js')file=resolve('src/ui/engine.js')
   else if(!file.startsWith(root+sep)&&file!==root)throw Error('path')
   if((await stat(file)).isDirectory())file+='/index.html'
   const types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.png':'image/png','.wasm':'application/wasm'}
   res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream')
   res.end(await readFile(file))
  }catch{res.writeHead(404);res.end()}
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const host='http://127.0.0.1:'+server.address().port
 const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
 try{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||(existsSync(edge)?edge:undefined),headless:true})
 return {host,browser,close:async()=>{await browser.close();server.close()}}
 }catch(e){server.close();throw e}
}
