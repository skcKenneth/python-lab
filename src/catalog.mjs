import basics from './course/fundamentals.mjs'
import science from './course/science.mjs'
import cooling from './course/cooling.mjs'
export const chapters=[...basics,...science,...cooling]
export {cupData as cup} from './course/cooling.mjs'
export const pad=n=>String(n).padStart(2,'0')
export const units=chapters.flatMap(({n,title,intro,lessons,quiz,capstone})=>{
 const make=(id,kind,lesson)=>({n,chapter:title,intro,id:pad(n)+'-'+id,kind,...lesson})
 const assess=(q,id,kind)=>make(id,kind,{title:q.title,body:lessons.map(l=>l.body).reduce((a,v)=>a.map((s,i)=>s+'\n\n'+v[i])),example:lessons[0].example,tasks:[q]})
 return [...lessons.map((l,i)=>make(i+1,'lesson',l)),assess(quiz,'quiz','quiz'),...(capstone?[assess(capstone,'project','project')]:[])]
})
export const pages=[
 {slug:'',title:['Python 互動練習室','Python Lab'],desc:['由第一行 Python 到獨立建立數學模型。','From your first line of Python to a tested mathematical model.']},
 {slug:'studio',title:['科研繪圖室','Plot studio'],desc:['親手設定 Matplotlib 圖幅、字型、配色及線型。','Control Matplotlib dimensions, typography, colours and line styles.']},
 {slug:'cooling',title:['熱飲降溫','Cooling lab'],desc:['用兩種杯的實驗讀數，估計冷卻速率並檢驗預測。','Estimate cooling rates and test predictions against measurements for two cups.']},
 {slug:'frontier',title:['研究前沿','Research frontier'],desc:['閱讀近期研究，分辨論文結果與可重現的教學實驗。','Explore the evidence behind recent methods and their limitations.']},
 {slug:'search',title:['搜尋','Search'],desc:['按章節、題目或方法尋找練習。','Find a chapter, exercise or method.']},
 ...units.map(u=>({slug:'lab/'+u.id,title:u.title,desc:u.intro,u}))
]
export const base='/python-lab/'
export const loc=(lang,slug='')=>base+(lang?'':'zh/')+(slug?slug+'/':'')
export const searchRows=i=>pages.filter(p=>p.slug!=='search').map(({u,slug,title,desc})=>[loc(i,slug),(u?u.id+' · ':'')+title[i],u?[u.chapter[i],...u.tasks.map(q=>q.title[i])].join(' · '):desc[i],slug])
