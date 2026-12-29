import {fixture} from './fixture.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const f=await fixture()
const live=process.argv.includes('--live')
const prefix=(live?'https://skckenneth.github.io':f.host)+'/python-lab/'
const dir='reports/'+(live?'live':'local')+'/layout/'
mkdirSync(dir,{recursive:true})
const p=await f.browser.newPage({hasTouch:true})
const report={prefix,browser:f.browser.version(),pages:[],errors:[]}
p.on('pageerror',e=>report.errors.push(e.message))
p.setDefaultTimeout(18000)
async function page(width,path,name){
 await p.setViewportSize({width,height:width>=1000?900:820})
 await p.goto(prefix+path)
 if(path.includes('lab/'))await p.waitForSelector('#code .cm-content')
 await p.evaluate(()=>document.fonts.ready)
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 report.pages.push({width,path,overflow})
 await p.screenshot({path:dir+name+'-'+width+'.png'})
 if(overflow>1)report.errors.push(name+' '+width+' overflow '+overflow)
}
try{
 for(const width of [1366,390,768,320,820]){
  await page(width,'zh/','home')
  assert.ok(await p.locator('.sketch').isVisible())
  assert.ok((await p.locator('#ch1 summary').boundingBox()).y<820)
  await p.locator('#chart').scrollIntoViewIfNeeded()
  const rect=await p.locator('#chart').boundingBox()
  await p.touchscreen.tap(rect.x+rect.width*.514,rect.y+rect.height*.45)
  await p.waitForFunction(()=>document.querySelector('#minute').value==='5')
  assert.equal(await p.innerText('#diff'),'2.7 °C')
  await page(width,'zh/lab/10-2/','task')
  assert.ok(await p.locator('#run').isVisible())
  assert.ok(await p.locator('#stop').isHidden())
  if(width<776){
   assert.ok((await p.locator('#toeditor').boundingBox()).y<480)
   await p.tap('#fold')
   await p.tap('#language')
   assert.ok(await p.locator('#details').isHidden())
   await p.tap('#fold')
   await p.tap('#toeditor')
   await p.keyboard.insertText('print(11)')
   await p.tap('#language')
   assert.match(await p.innerText('.cm-content'),/11/)
   await p.tap('#toresult')
   assert.ok(await p.locator('.result').evaluate(el=>el.getBoundingClientRect().top<innerHeight))
  }
  await page(width,'lab/01-1/','editor')
  if(width>775){
   await p.click('.cm-content')
   await p.keyboard.insertText('print(23)')
   await p.click('#focus')
   assert.ok(await p.locator('#details').isHidden())
   await p.click('#language')
   assert.equal(await p.getAttribute('#focus','aria-pressed'),'true')
   await p.click('#focus')
   assert.ok(await p.locator('#details').isVisible())
   assert.match(await p.innerText('.cm-content'),/23/)
  }
  await page(width,'','english')
  await page(width,'zh/studio/','palette')
 }
 await page(1280,'zh/#ch12','chapter')
 assert.ok(await p.locator('#ch12').evaluate(el=>el.open))
 await page(390,'zh/lab/11-1/#learn','learn')
 assert.deepEqual(report.errors,[])
 report.ok=true
 console.log(report.pages.length,'layouts passed, tap, fold, switch, jumps and draft checked')
}finally{
 writeFileSync(dir+'checks.json',JSON.stringify(report,null,2))
 await f.close()
}
