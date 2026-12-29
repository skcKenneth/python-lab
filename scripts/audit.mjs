import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fixture} from './fixture.mjs'
import {chapters,units,pages,searchRows} from '../src/catalog.mjs'
mkdirSync('reports',{recursive:true})
const pair=p=>assert.ok(Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==='string'&&x.trim()),JSON.stringify(p))
assert.deepEqual(chapters.map(c=>c.n),Array.from({length:14},(_,i)=>i+1))
assert.equal(units.length,58)
const cases=[]
for(const u of units){
 for(const x of [u.title,u.body,u.intro])pair(x)
 assert.equal(u.tasks.length,u.kind==='lesson'?3:1)
 assert.ok(u.example.trim())
 for(const [index,q] of u.tasks.entries()){
  const id=u.id+'.'+(index+1)
  for(const x of [q.title,q.prompt,...q.hints])pair(x)
  if(q.review)pair(q.review)
  assert.ok(q.starter.trim()&&q.solution.trim()&&q.tests.trim()&&q.wrong.trim()&&q.solution!==q.wrong&&q.hints.length>=2,id)
  cases.push({id,...q})
 }
}
assert.equal(new Set(cases.map(q=>q.id)).size,142)
for(const i of [0,1])assert.equal(new Set(searchRows(i).map(r=>r[0])).size,pages.length-1)
const r={chapters:chapters.length,exercises:126,quizzes:14,projects:2,results:[],failures:[]}
const f=await fixture(true)
try{
 const p=await f.browser.newPage();r.browser=f.browser.version()
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(f.host)
 await p.evaluate(async()=>{const {Engine}=await import('/engine.js');window.lab=new Engine()})
 async function check(id,kind,args,expectError=false){
   const t=Date.now()
   const result=await p.evaluate(async args=>{
    const {text,error,passed,images}=await window.lab.run(args)
    return {text:text.slice(-350),error:error.slice(-480),passed,png:images.png?.length}
   },args)
   const ok=expectError?!!result.error:(!result.error&&(!args.tests||result.passed))
   r.results.push({id,kind,lang:args.lang,ms:Date.now()-t,ok,png:result.png})
   if(!ok||/Glyph .* missing/.test(result.text)){const row={id,kind,lang:args.lang,...result};console.log(row);r.failures.push(row)}
 }
 const save=()=>writeFileSync('reports/tasks.json',JSON.stringify(r,null,2))
 for(const lang of ['zh','en']){
  for(const q of cases){
   const a={lang,setup:q.setup,tests:q.tests}
   await check(q.id,'answer',{...a,code:q.solution})
   await check(q.id,'negative',{...a,code:q.wrong},true)
   if(q.id.endsWith('quiz.1')){save();console.log(lang,q.id,r.failures.length)}
  }
  for(const u of units.filter(u=>u.kind==='lesson'))await check(u.id,'example',{code:u.example,lang})
  save()
 }
 console.log(r.results.length,'checks,',r.failures.length,'failures')
 assert.equal(r.failures.length,0)
}finally{await f.close()}
