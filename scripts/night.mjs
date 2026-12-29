import {fixture} from './fixture.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const f=await fixture()
const live=process.argv.includes('--live')
const prefix=(live?'https://skckenneth.github.io':f.host)+'/python-lab/'
const dir='reports/'+(live?'live':'local')+'/night/'
mkdirSync(dir,{recursive:true})
const p=await f.browser.newPage({viewport:{width:1366,height:900},colorScheme:'dark',hasTouch:true})
const report={prefix,browser:f.browser.version(),checks:[],errors:[]}
const ok=name=>{report.checks.push(name);console.log('OK',name)}
p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message.slice(0,200))})
p.setDefaultTimeout(24000)
const root=p.locator('html'),input=p.locator('.cm-content')
const state=async(site,editor=site)=>{
 assert.equal(await root.getAttribute('data-theme'),site)
 assert.equal(await root.getAttribute('data-editor'),editor)
}
const go=async route=>{
 await p.goto(prefix+route)
 if(route.includes('lab/'))await input.waitFor()
}
async function snapshot(name){
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,name+' overflow')
 await p.screenshot({path:dir+name+'.png'})
}
const open=async()=>{if(!(await p.locator('.picker').isVisible()))await p.click('#appearance summary')}
async function choose(value){
 await open()
 await p.check('.picker input[value="'+value+'"]')
 await p.keyboard.press('Escape')
 assert.ok(await p.locator('.picker').isHidden())
}
async function pin(){
 await open()
 await p.click('#pin-editor')
 await p.keyboard.press('Escape')
}
const styles=async(sel,prop='backgroundColor')=>p.locator(sel).first().evaluate((e,prop)=>getComputedStyle(e)[prop],prop)
const write=async text=>{await input.click();await p.keyboard.press('Control+a');await p.keyboard.insertText(text)}
const code=`from math import exp

# 牛頓冷卻定律，時間以分鐘計
def exact(t, T0, A, k):
    return A + (T0 - A) * exp(-k * t)

for minute in range(0, 11, 2):
    temp = exact(minute, 77, 25, 0.065)
    print(f"{minute:2d} min   {temp:.1f} °C")`
try{
 await go('zh/');await state('dark')
 await snapshot('home')
 await open();await snapshot('menu')
 await p.keyboard.press('Escape')
 await p.emulateMedia({colorScheme:'light'});await p.waitForSelector('html[data-theme=light]')
 await state('light')
 await choose('dark')
 await go('zh/lab/11-3/');await state('dark')
 await write(code)
 await p.keyboard.press('Control+Home')
 await snapshot('code')
 report.syntax=await p.locator('.cm-line span').evaluateAll(els=>[...new Set(els.map(el=>getComputedStyle(el).color))])
 assert.ok(report.syntax.length>=5,report.syntax.join(', '))
 assert.equal(await styles('.cm-editor'),'rgb(9, 22, 36)')
 await p.keyboard.press('Control+a')
 await p.waitForSelector('.cm-selectionBackground')
 assert.equal(await styles('.cm-selectionBackground'),'rgb(52, 43, 88)')
 assert.ok((await styles('.cm-activeLine')).startsWith('rgba('))
 await snapshot('selected')
 await p.keyboard.press('ArrowLeft')
 await p.keyboard.press('Control+f')
 await p.waitForSelector('.cm-search')
 await snapshot('find')
 await p.keyboard.press('Escape')
 await choose('light')
 assert.match(await input.innerText(),/exp\(-k/)
 assert.notEqual(await styles('.cm-editor'),'rgb(9, 22, 36)')
 await pin();await state('light','dark')
 assert.equal(await styles('.cm-editor'),'rgb(9, 22, 36)')
 await snapshot('mixed')
 await p.click('#language')
 await state('light','dark')
 await open()
 assert.ok(await p.getByText('Always use a dark editor',{exact:true}).isVisible())
 await p.keyboard.press('Escape')
 await p.click('#language')
 ok('System, manual override, mixed editor, syntax, selection, search, language and draft')
 await p.click('#test')
 await choose('dark');await state('dark')
 await p.waitForSelector('#feedback strong',{timeout:130000})
 assert.match(await p.innerText('#feedback'),/77.0 °C/)
 assert.ok(await p.locator('#feedback strong.ok').isVisible())
 await p.click('#code .cm-content')
 await p.keyboard.press('Control+Home')
 await snapshot('answer')
 await pin();await state('dark')
 assert.match(await p.innerText('#feedback'),/77.0 °C/)
 await write('print(1 / 0)')
 await p.click('#run')
 await p.waitForSelector('#feedback pre.error')
 await snapshot('error')
 await p.reload();await input.waitFor()
 await state('dark')
 assert.ok(await p.locator('.cm-placeholder').isVisible())
 assert.deepEqual(await p.evaluate(()=>[Object.keys(localStorage),sessionStorage.length]),[['python-lab:appearance'],0])
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('python-lab:appearance'))),{mode:'dark',pin:false})
 await choose('system');await state('light')
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 ok('Executing while switching, results, error output, appearance-only persistence and reset')
 await p.emulateMedia({colorScheme:'dark'})
 for(const width of [320,390,776,820,1366]){
  await p.setViewportSize({width,height:width<776?844:900})
  for(const [name,path] of Object.entries({home:'zh/',editor:'lab/04-1/#learn',lesson:'zh/lab/10-2/',plot:'studio/',cool:'zh/cooling/',front:'frontier/',search:'zh/search/?q=Euler'})){
   await go(path);await state('dark')
   await snapshot(name+'-'+width)
   if(name==='editor'){
    await p.tap('#appearance summary')
    const box=await p.locator('.picker').boundingBox()
    assert.ok(box&&box.x>=0&&box.x+box.width<=width+1)
    await snapshot('picker-'+width)
    await p.touchscreen.tap(5,Math.round(box.y+box.height+30))
    assert.ok(await p.locator('.picker').isHidden())
   }
  }
 }
 ok('35 responsive pages and 5 touch popovers')
 await go('zh/lab/10-1/#learn')
 await p.waitForSelector('#feedback img',{timeout:140000})
 await p.locator('.desk').scrollIntoViewIfNeeded()
 await snapshot('studio')
 const before=await p.getAttribute('#feedback img','src')
 await choose('light')
 assert.equal(await p.getAttribute('#feedback img','src'),before)
 ok('Matplotlib plot is unchanged across themes')
 assert.deepEqual(report.errors,[])
 report.ok=true
}finally{
 writeFileSync(dir+'checks.json',JSON.stringify(report,null,2))
 await f.close()
}
