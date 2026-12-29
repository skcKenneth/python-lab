import {statSync,readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pages,chapters,units,loc,base,searchRows} from '../src/catalog.mjs'
const read=path=>readFileSync('dist/'+path,'utf8')
const file=url=>url.slice(base.length)+(url.endsWith('/')?'index.html':'')
assert.equal(chapters.length,14)
for(const [kind,n] of [['lesson',126],['quiz',14],['project',2]]){
 const rows=units.filter(u=>u.kind===kind)
 assert.equal(rows.flatMap(u=>u.tasks).length,n)
 for(const u of rows)assert.equal(u.tasks.length,kind==='lesson'?3:1)
}
assert.equal(new Set(pages.map(p=>p.slug)).size,63)
const origin='https://skckenneth.github.io'
const sitemap=read('sitemap.xml')
let links=0
for(const i of [0,1]){
 const lang=i?'en':'zh'
 const index=JSON.parse(read(file(loc(i,'search')) .replace('index.html','preview.json')))
 assert.equal(index.lang,lang)
 assert.deepEqual(index.rows,searchRows(i))
 const book=JSON.parse(read('notebooks/cooling-'+lang+'.ipynb'))
 assert.ok(book.nbformat===4&&book.cells.filter(c=>c.cell_type==='code').length>1)
 for(const c of book.cells)if(c.cell_type==='code')assert.ok(!c.outputs.length&&c.execution_count===null)
 for(const {slug,u} of pages){
  const url=loc(i,slug),html=read(file(url))
  assert.ok(sitemap.includes('<loc>'+origin+url+'</loc>'),url)
  if(u)assert.ok(html.includes('id="lesson"'),url)
  for(const [,raw] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)){
   const target=new URL(raw,origin+url)
   if(target.origin!==origin||!target.pathname.startsWith(base))continue
   assert.ok(statSync('dist/'+file(target.pathname)).isFile(),target.href)
   links++
  }
 }
}
for(const name of readdirSync('dist',{recursive:true}))assert.ok(!/(^|[\\/])(\.git|\.env|node_modules|reports)([\\/]|$)/.test(name))
console.log('Verified 126 pages, '+links+' local links, 142 tasks per language, two search indexes and two notebooks.')
