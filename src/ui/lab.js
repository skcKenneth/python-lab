import {EditorView, keymap, placeholder} from '@codemirror/view'
import {EditorState, Compartment} from '@codemirror/state'
import {indentWithTab} from '@codemirror/commands'
import {basicSetup} from 'codemirror'
import {python} from '@codemirror/lang-python'
import {HighlightStyle,syntaxHighlighting} from '@codemirror/language'
import {tags} from '@lezer/highlight'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import {Engine} from './engine.js'
import {palettePanel,styleBlock} from './plot.js'

const $=id=>document.getElementById(id)
const {u,outline}=JSON.parse($('lesson').textContent)
let i=Number(document.documentElement.lang==='en')
const isChart=u.n===10
const t=(z,e)=>i?e:z
const text=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rich=s=>s.split(/(\$[^$\n]+\$)/g).map(v=>v.startsWith('$')&&v.endsWith('$')&&v.length>1?katex.renderToString(v.slice(1,-1),{throwOnError:false}):text(v).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replaceAll('\n','<br>')).join('')
const link=(slug='')=>'/python-lab/'+(i?'':'zh/')+slug
const to=id=>link('lab/'+id+'/')
const pos=outline.findIndex(a=>a[0]===u.id),modes=['Challenge','Practice','Learn']
let mode=location.hash==='#learn'?2:0,index=0,editor,busy='',token=0,previewTimer,queued=false
const hints=new Compartment(),engine=new Engine(),urls=[]
const style={width:89,font:9,line:1.1,palette:0}
const records=u.tasks.map(q=>({docs:['',q.starter,u.example],results:[null,null,null],level:0,used:false,pass:false,master:false}))
const rec=()=>records[index],task=()=>u.tasks[index],result=()=>rec().results[mode]
const blank=()=>placeholder(t('在這裏寫 Python…','Write Python here…'))
const editorScheme=new Compartment()
const nightEditor=EditorView.theme({}, {dark:true})
const editorTheme=()=>document.documentElement.dataset.editor==='dark'?nightEditor:[]
document.addEventListener('lab:appearance',()=>{
 if(editor&&editor.dom.isConnected)editor.dispatch({effects:editorScheme.reconfigure(editorTheme())})
})
const colours=syntaxHighlighting(HighlightStyle.define([
 {tag:[tags.keyword,tags.controlKeyword,tags.operatorKeyword],color:'var(--keyword)',fontWeight:'600'},
 {tag:[tags.number,tags.bool,tags.null,tags.literal],color:'var(--number)'},
 {tag:[tags.function(tags.variableName),tags.function(tags.propertyName),tags.definition(tags.variableName)],color:'var(--function)'},
 {tag:[tags.className,tags.typeName,tags.standard(tags.variableName)],color:'var(--builtin)'},
 {tag:[tags.operator,tags.punctuation],color:'var(--operator)'},
 {tag:[tags.string,tags.regexp],color:'var(--string)'},
 {tag:tags.comment,color:'var(--comment)',fontStyle:'italic'},
 {tag:tags.invalid,color:'var(--error)',textDecoration:'wavy underline'}
]))
const mark=r=>r.master?t('已掌握','Mastered'):r.pass?t('已完成','Completed'):''
const variant=k=>k===0?t('原題','Original'):t('新題 ','Variant ')+k
function paint(){
 const q=task(),r=rec(),learn=mode===2,guided=mode===1
 document.title=u.title[i]+' · Python Lab'
 const prev=outline[pos-1],next=outline[pos+1]
 const folded=r.folded?.[mode]||false
 const foldLabel=hidden=>learn?(hidden?t('顯示講解','Show notes'):t('收起講解','Hide notes')):(hidden?t('顯示題意','Show prompt'):t('收起題意','Hide prompt'))
 const hasInputs=!learn&&q.setup
 const inputsOpen=r.inputsOpen??(hasInputs&&(!matchMedia('(max-width:775px)').matches||q.setup.split('\n').length<=4))
 const html=[
 '<div class="labtitle"><div class="trail"><a href="'+link()+'#ch'+u.n+'">'+t('目錄','Contents')+'</a><span>/</span><select id="jump" aria-label="'+t('跳至課節','Jump to lesson')+'">'+outline.map(([id,name])=>'<option value="'+id+'" '+(id===u.id?'selected':'')+'>'+text(id+'  '+name[i])+'</option>').join('')+'</select></div>',
 '<div class="tabs">'+modes.map((m,j)=>'<button data-mode="'+j+'" aria-pressed="'+(mode===j)+'">'+m+'</button>').join('')+'</div></div>',
 '<div class="question"><div class="questionbar"><h1>'+text(q.title[i])+'</h1>',
 u.tasks.length>1?'<div class="variants">'+records.map((v,k)=>'<button data-task="'+k+'" aria-pressed="'+(index===k)+'">'+variant(k)+(v.master?' ★':v.pass?' ✓':'')+'</button>').join('')+'</div>':'',
 '</div><div class="compactnav"><button id="fold" aria-controls="details" aria-expanded="'+!folded+'">'+foldLabel(folded)+'</button><button id="toeditor">'+t('寫程式','Editor')+' ↓</button><button id="toresult">'+t('看結果','Results')+' ↓</button></div>',
 '<div id="details" '+(folded?'hidden':'')+' class="'+(hasInputs?'withinput':'')+'">',
 learn?'<div class="teach"><p>'+rich(u.body[i])+'</p><small>'+t('試改下方例子，再切回 Challenge 自己寫一次。','Edit the example, then try the problem in Challenge.')+'</small><details><summary>'+t('查看題目','View the problem')+'</summary><p class="prompt">'+rich(q.prompt[i])+'</p></details></div>':'<p class="prompt">'+rich(q.prompt[i])+'</p>',
 hasInputs?'<details class="input" '+(inputsOpen?'open':'')+'><summary>'+t('已載入的資料','Inputs already loaded')+'</summary><pre>'+text(q.setup)+'</pre></details>':'',
 '</div><div class="helps"><button id="help"></button><button id="show"></button><span class="muted"></span><button id="focus" aria-pressed="false"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18" stroke="currentColor" fill="none" stroke-width="1.5"><path d="M2 7V2H7M11 2H16V7M16 11V16H11M7 16H2V11"/></svg><b></b></button></div>',
 '<div id="clues"></div></div>',
 '<div class="desk"><section class="editorbox"><div class="panelhead"><b><svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 5L1 10l5 5m8-10 5 5-5 5M12 2l-4 16"/></svg>'+(learn?'example.py':guided?'practice.py':'challenge.py')+'</b>',
 '<div class="tools"><button class="primary" id="run" aria-keyshortcuts="Control+Enter Meta+Enter" title="Ctrl / ⌘ + Enter"><svg width="10" height="12" aria-hidden="true" viewBox="0 0 10 12"><path d="M0 0L10 6L0 12Z" fill="currentColor"/></svg>'+t('執行','Run')+'</button>',
 !learn?'<button id="test">'+t('核對答案','Check answer')+'</button>':'','<button id="stop">'+t('停止','Stop')+'</button></div></div><div id="code"></div></section>',
 '<section class="result" tabindex="-1"><div class="panelhead"><b><svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.6" fill="none"><path d="M2 4l6 6-6 6m7-1h9"/></svg>'+t('結果','Results')+'</b><span id="mark"></span></div>',
 isChart&&mode?palettePanel(style,i):'',
 '<div id="feedback" role="status" aria-live="polite"></div></section></div>',
 '<div class="labfoot"><kbd>Ctrl + Enter</kbd><span>'+t('離開或重新整理前，記得複製想保留的程式。','Copy any code you want to keep before leaving or refreshing.')+'</span>',
 u.n>=11?'<a href="'+link('cooling/#notebook')+'">Notebook ↓</a>':'','</div>',
 '<div class="pager">'+(prev?'<a href="'+to(prev[0])+'">← '+text(prev[1][i])+'</a>':'<span></span>'),
 next?'<a href="'+to(next[0])+'">'+text(next[1][i])+' →</a>':'<a href="'+link('frontier/')+'">'+t('研究前沿','Research frontier')+' →</a>','</div>'
 ]
 const top=scrollY
 const oldStyles=document.querySelector('#styles details')?.open
 if(editor)editor.destroy()
 $('workbench').innerHTML=html.join('')
 if(oldStyles&&document.querySelector('#styles details'))document.querySelector('#styles details').open=true
 $('jump').onchange=e=>location.href=to(e.target.value)
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>change(index,+b.dataset.mode))
 document.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>change(+b.dataset.task,0))
 editor=new EditorView({parent:$('code'),state:EditorState.create({doc:r.docs[mode],extensions:[
   keymap.of([{key:'Mod-Enter',run:()=>{if(!busy)execute('run');return true}},indentWithTab]),
   basicSetup,python(),editorScheme.of(editorTheme()),colours,hints.of(blank()),EditorView.lineWrapping,EditorView.contentAttributes.of({'aria-label':t('Python 編輯器','Python editor'),spellcheck:'false',autocapitalize:'off'}),
   EditorView.updateListener.of(e=>{if(e.docChanged){
      r.docs[mode]=e.state.doc.toString()
      if(result()){result().stale=true;feedback()}
      if(isChart&&mode&&r.docs[mode].trim())preview(false,720)
   }})
 ]})})
 const inputs=document.querySelector('.input')
 if(inputs)inputs.ontoggle=()=>{r.inputsOpen=inputs.open}
 $('fold').onclick=()=>{
   const hide=$('details').hidden=!$('details').hidden
   r.folded??=[]
   r.folded[mode]=hide
   $('fold').setAttribute('aria-expanded',String(!hide))
   $('fold').textContent=foldLabel(hide)
 }
 function focusMode(enable){
   $('workbench').classList.toggle('focused',enable)
   $('focus').setAttribute('aria-pressed',String(enable))
   $('focus').querySelector('b').textContent=enable?t('顯示題目','Show problem'):t('專心寫程式','Focus on code')
 }
 focusMode(r.focused??false)
 $('focus').onclick=()=>{
   focusMode(r.focused=!r.focused)
   if(r.focused)editor.focus()
   document.querySelector('.question').scrollIntoView({block:'start'})
 }
 $('toeditor').onclick=()=>{editor.focus();document.querySelector('.editorbox').scrollIntoView()}
 $('toresult').onclick=()=>{const pane=document.querySelector('.result');pane.focus();pane.scrollIntoView()}
 $('help').onclick=()=>{if(r.focused)focusMode(r.focused=false);if(r.level>=2){r.visible=!r.visible}else{r.level++;r.visible=true}r.used=true;showHelp()}
 $('show').onclick=()=>{if(r.focused)focusMode(r.focused=false);r.reveal=!r.reveal;r.used=true;showHelp()}
 $('run').onclick=()=>execute('run')
 if($('test'))$('test').onclick=()=>execute('test')
 $('stop').onclick=()=>stop()
 if($('styles'))$('styles').oninput=e=>{
   const el=e.target
   if(!el.name)return
   style[el.name]=+el.value
   if(el.nextElementSibling?.tagName==='OUTPUT')el.nextElementSibling.textContent=el.value
   $('styletxt').textContent=styleBlock(style)
   preview(true,200)
 }
 showHelp();feedback()
 if(top>0)scrollTo(0,top)
}
function showHelp(){
 const r=rec(),q=task()
 $('help').textContent=r.level===2&&r.visible?t('收起提示','Hide hints'):t('提示 ','Hints ')+r.level+'/2'
 $('show').textContent=r.reveal?t('收起解答','Hide solution'):t('參考解答','Solution')
 document.querySelector('.helps span').textContent=r.used?t('本題已用輔助','Assistance used'):t('未用提示或框架','No hints or scaffold used')
 $('clues').innerHTML=(r.visible?q.hints.slice(0,r.level).map((h,j)=>'<p><b>'+(j+1)+'　</b>'+rich(h[i])+'</p>').join(''):'')+(r.reveal?'<pre>'+text(q.solution)+'</pre>':'')
}
function stop(){
 clearTimeout(previewTimer);queued=false
 if(busy){token++;busy='';engine.reset();rec().results[mode]={stopped:true};feedback()}
}
function change(v,m){
 if(v===index&&mode===m)return
 stop();index=v;mode=m
 if(mode===1)rec().used=true
 history.replaceState(null,'',to(u.id)+(mode===2?'#learn':''))
 paint()
 document.querySelector('[data-mode][aria-pressed="true"]').focus({preventScroll:true})
 if(isChart&&mode===2&&!result())preview(false,100)
}
function preview(controls,delay){
 clearTimeout(previewTimer)
 if(controls)rec().useStyle=true
 previewTimer=setTimeout(()=>{if(busy)queued=true;else execute('preview')},delay)
}
function release(){for(const url of urls)URL.revokeObjectURL(url);urls.length=0}
function feedback(){
 release()
 const out=$('feedback'),d=result(),r=rec(),q=task()
 $('mark').textContent=mark(r)
 document.querySelectorAll('[data-task]').forEach(b=>{const v=records[+b.dataset.task];b.textContent=variant(+b.dataset.task)+(v.master?' ★':v.pass?' ✓':'')})
 $('run').disabled=!!busy;$('stop').disabled=!busy;$('stop').hidden=!busy;$('run').hidden=!!busy
 if($('test'))$('test').disabled=!!busy
 if(busy){out.innerHTML='<div class="loading">'+(busy==='running'?t('程式執行中…','Running…'):t('載入 Python 及所需套件，首次執行需時較長…','Loading Python and packages. The first run takes longer…'))+'</div>';return}
 if(!d||d.stopped){out.innerHTML='<p class="muted">'+(d?t('已停止，草稿仍在。','Stopped. Your draft is unchanged.'):t('執行後，輸出會在這裏顯示。','Your output will appear here.'))+'</p>';return}
 const err=d.error||d.fatal,good=d.passed&&!d.stale
 const message=d.stale?t('程式已修改，以下為上次結果。','Code edited. Previous output below.'):d.fatal?t('載入失敗或執行逾時。請重試。','Load failure or timeout. Try again.'):err?t('請檢查程式','Check your code'):good?t('指定測試通過','Checks passed'):d.sample?t('示範圖 · 非本題答案','Sample plot · not an answer'):t('執行完成','Run finished')
 let h='<strong class="'+(d.stale?'muted':err?'error':'ok')+'">'+message+'</strong>'
 if(err){
   const line=err.match(/exercise\.py["']?, line (\d+)/)?.[1]
   if(line)h+='<p>'+t('檢查第 '+line+' 行。','Check line '+line+'.')+'</p>'
   const tips=[['SyntaxError','檢查冒號、引號和括號。','Check colons, quotes and brackets.'],['IndentationError','檢查程式縮排。','Check indentation.'],['NameError','檢查變量名稱與定義次序。','Check spellings and definition order.'],['TypeError','檢查輸入型別和參數數量。','Check input types and argument count.'],['AssertionError','有測試未通過，請對照要求和實際輸出。','A check failed. Compare the requirement with the output.']].find(a=>err.includes(a[0]))
   if(tips)h+='<p>'+tips[i+1]+'</p>'
   h+='<pre class="error">'+text(err.split('File "exercise.py"').at(-1).replace(/^, line/,'line').slice(-1200))+'</pre>'
 }
 for(const [ext,bytes] of Object.entries(d.images||{})){
   const url=URL.createObjectURL(new Blob([bytes],{type:{png:'image/png',svg:'image/svg+xml',pdf:'application/pdf'}[ext]}));urls.push(url)
   if(ext==='png')h+='<img class="plot" alt="'+t('Python 繪圖預覽','Python plot preview')+'" src="'+url+'"/>'
   h+='<a class="save" download="figure.'+ext+'" href="'+url+'">'+ext.toUpperCase()+(d.verifiedFile===ext?t(' · 已核對原檔',' · checked file'):ext==='png'?' · 145 dpi':'')+' ↓</a>'
 }
 if(d.text)h+='<pre>'+text(d.text)+'</pre>'
 if(d.cut)h+='<small>'+t('輸出過長，只顯示開頭。','Output truncated.')+'</small>'
 if(!d.text&&!err&&!d.images?.png&&!good)h+='<p>'+t('沒有文字輸出。試用 print() 或核對答案。','No printed output. Try print() or check your answer.')+'</p>'
 if(good&&q.review)h+='<div class="note"><b>'+t('還需自查','Self-check')+'</b><p>'+rich(q.review[i])+'</p></div>'
 if(good&&records.length===3&&!records.some(a=>a.master)){
   const fresh=records.findIndex((a,k)=>k>0&&!a.used&&!a.pass)
   h+=fresh<0?'<p>'+t('兩道新題都用過輔助，本次未能判定掌握。','Both variants used assistance. Mastery is unconfirmed.')+'</p>':'<p>'+t('獨立完成同類新題，檢驗自己能否掌握。','Solve a fresh variant without help to demonstrate mastery.')+'</p><button id="transfer">'+variant(fresh)+' →</button>'
 }
 out.innerHTML=h
 if($('transfer'))$('transfer').onclick=()=>change(records.findIndex((a,k)=>k>0&&!a.used&&!a.pass),0)
}
async function execute(action){
 if(busy)return
 clearTimeout(previewTimer)
 const r=rec(),q=task(),id=++token,src=r.docs[mode],check=action==='test',sample=action==='preview'&&mode===1&&src===q.starter
 const setup=mode===2||sample?'':q.setup
 const styleCode=r.useStyle&&isChart&&mode&&!check?styleBlock(style):''
 const code=sample?u.example:src
 if(!code.trim()){r.results[mode]={error:t('先寫幾行程式再試。','Write some code first.')};feedback();return}
 try{
   const d=await engine.run({code,setup,lang:i?'en':'zh',tests:check?q.tests:'',exportFormat:check&&u.id==='10-3'?['png','svg','pdf'][index]:'',post:styleCode,formats:action==='preview'?[]:['pdf','svg']},s=>{if(token===id){busy=s;feedback()}})
   if(id!==token)return
   d.stale=src!==r.docs[mode];d.sample=sample
   if(d.passed&&!d.stale){r.pass=true;if(index>0&&!r.used&&!mode)r.master=true}
   r.results[mode]=d
 }catch(e){if(token===id){r.results[mode]={fatal:e.message};engine.reset()}}
 finally{if(id===token){busy='';feedback();if(queued){queued=false;preview(false,100)}}}
}
$('language').onclick=e=>{
 e.preventDefault();i=1-i
 const lang=i?'en':'zh'
 document.documentElement.lang=i?'en':'zh-Hant'
 document.querySelectorAll('[data-zh]').forEach(el=>el.textContent=el.dataset[lang])
 document.querySelectorAll('[data-route]').forEach(a=>a.href=link(a.dataset.route?a.dataset.route+'/':''))
 $('back').href=i?'/':'/zh/'
 const a=$('language'),before=location.pathname
 history.replaceState(null,'',to(u.id)+location.hash)
 a.href=before;a.lang=i?'zh-Hant':'en';a.textContent=i?'繁中':'English'
 paint()
}
addEventListener('pagehide',()=>{stop();engine.reset();release();editor.destroy();$('workbench').replaceChildren()})
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if(mode===1)rec().used=true
paint()
if(mode===2&&isChart)preview(false,150)
