import {fixture} from './fixture.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {units} from '../src/catalog.mjs'
const f=await fixture()
const live=process.argv.includes('--live'),mode=live?'live':'local'
const host=live?'https://skckenneth.github.io':f.host
const prefix=host+'/python-lab/'
const dir='reports/'+mode+'/'
mkdirSync(dir,{recursive:true})
const report={browser:f.browser.version(),host,checks:[],errors:[]}
function done(name){report.checks.push(name);console.log('OK',name)}
const p=await f.browser.newPage({viewport:{width:1440,height:980}})
p.setDefaultTimeout(18000)
p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message.slice(0,200))})
p.on('response',r=>{if(r.status()>=400&&r.url().includes('/python-lab/'))report.errors.push(r.url())})
async function go(path){await p.goto(prefix+path);if(path.includes('lab/'))await p.waitForSelector('.cm-content')}
async function snap(name){
 await p.evaluate(()=>document.fonts.ready)
 const dims=await p.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth])
 await p.screenshot({path:dir+name+'.png'})
 assert.ok(dims[1]<=dims[0]+1,name+': '+dims)
}
const code=p.locator('.cm-content')
async function type(s){await code.click();await p.keyboard.press('Control+a');await p.keyboard.insertText(s)}
async function settle(){await p.waitForSelector('#feedback strong',{timeout:130000});return p.locator('#feedback').innerText()}
const click=id=>p.locator(id).click()
const task=(id,n=0)=>units.find(v=>v.id===id).tasks[n]
async function verify(id,k=0){
 await type(task(id,k).solution)
 const t=Date.now();await click('#test')
 const msg=await settle()
 assert.ok(await p.locator('#feedback strong.ok').count(),msg)
 done(id+' variant '+k+' in '+(Date.now()-t)+' ms')
}
try{
 await go('zh/');await snap('zh-home')
 await p.locator('#minute').press('ArrowLeft');assert.equal(await p.locator('#p').textContent(),'54.0°')
 await click('#language');await snap('en-home')
 await click('.calls .primary');await p.waitForSelector('.cm-content');await snap('editor')
 await type('count = 0');await click('#test')
 assert.match(await settle(),/AssertionError/)
 await click('#help');await click('[data-mode="1"]')
 await click('[data-mode="2"]');await click('[data-mode="0"]');await click('#language')
 assert.match(await code.innerText(),/count = 0/)
 await verify('01-1')
 await click('#transfer');await verify('01-1',1)
 assert.match(await p.locator('#mark').innerText(),/已掌握/)
 await click('#language');assert.match(await p.locator('#mark').innerText(),/Mastered/)
 await snap('master');await p.reload();await p.waitForSelector('.cm-content')
 assert.equal(await p.locator('#mark').innerText(),'')
 assert.ok(!((await code.innerText()).includes('count =')))
 assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0])
 done('Modes, hints, language, variant, mastery, refresh')
 await type('while True:\n    pass')
 await click('#run');await p.getByText('Running…',{exact:true}).waitFor({timeout:60000});await click('#stop')
 await type('print(7*6)');await p.keyboard.press('Control+Enter')
 assert.match(await settle(),/42/)
 done('Interrupt, restart, keyboard')
 await go('zh/lab/10-1/#learn');await p.waitForSelector('#feedback img',{timeout:140000})
 await p.locator('#styles input[name=font]').press('ArrowRight')
 await p.waitForFunction(()=>document.querySelector('#styletxt').textContent.includes('labelsize=10'))
 await p.waitForSelector('#feedback img',{timeout:60000});await p.locator('#code').scrollIntoViewIfNeeded();await snap('studio')
 await click('[data-mode="0"]');assert.equal(await p.locator('#styles').count(),0)
 await verify('10-1');await p.waitForSelector('#feedback img')
 assert.equal(await p.locator('#feedback .save').count(),3)
 await snap('graph')
 done('Plot controls, preview, export')
 await go('lab/10-3/')
 await verify('10-3')
 const download=p.waitForEvent('download')
 await click('a[download="figure.png"]')
 const file=await download
 const bytes=readFileSync(await file.path())
 assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1575,900])
 done('Checked 450 dpi PNG download at 1575 × 900')
 await go('lab/14-project/');await verify('14-project')
 await snap('project')
 await go('zh/search/?q=Euler');await p.waitForSelector('#matches a')
 await click('#language');await p.waitForSelector('#matches a')
 assert.equal(await p.inputValue('#find'),'Euler')
 for(const file of ['zh','en']){
 const r=await p.request.get(prefix+'notebooks/cooling-'+file+'.ipynb')
 assert.ok(r.ok()&&(await r.json()).cells.length>2)
 }
 done('Search, language and notebook downloads')
 for(const width of [390,768]){
   await p.setViewportSize({width,height:860})
   for(const [name,path] of Object.entries({home:'zh/',en:'',plot:'studio/',lesson:'zh/lab/10-2/',learn:'lab/11-1/#learn',news:'zh/frontier/',cool:'cooling/'})){
    await go(path);await snap(name+'-'+width)
   }
 }
 done('Mobile + tablet widths')
 if(process.argv.includes('--hub')){
  for(const lang of ['zh/','']){
   await p.goto(host+'/'+lang)
   await click('#modelling a[href="/python-lab/'+lang+'"]')
   assert.equal(p.url(),prefix+lang)
   await p.goto(host+'/'+lang+'search/?q=Euler&site=python-lab')
   await p.waitForSelector('#group-python-lab a[href*="/lab/"]')
  }
  done('Both hub directory links + live-format search results')
 }
 assert.deepEqual(report.errors,[])
 report.ok=true
}finally{writeFileSync(dir+'browser.json',JSON.stringify(report,null,2));await f.close()}
