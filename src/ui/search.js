const input=document.querySelector('#find'),results=document.querySelector('#matches'),en=document.documentElement.lang==='en'
input.value=new URL(location.href).searchParams.get('q')||''
fetch('./preview.json').then(r=>r.json()).then(({rows})=>{
 function refresh(){
  const words=input.value.toLowerCase().trim().split(/\s+/)
  const lang=new URL(document.getElementById('language').href)
  lang.search=input.value?'?q='+encodeURIComponent(input.value):''
  document.getElementById('language').href=lang
  const list=rows.filter(r=>words.every(w=>r.slice(1,3).join(' ').toLowerCase().includes(w)))
  results.textContent=list.length?'':en?'No matches. Try another term.':'找不到結果，請試其他關鍵字。'
  for(const [url,title,desc] of list){
   const a=document.createElement('a'),div=document.createElement('div'),small=document.createElement('small')
   a.href=url;div.textContent=title;small.textContent=desc;div.append(small);a.append(div,'↗');results.append(a)
  }
 }
 input.oninput=refresh;refresh()
}).catch(()=>results.textContent=en?'Could not load the catalogue. Reload to retry.':'未能載入目錄，請重新整理。')
