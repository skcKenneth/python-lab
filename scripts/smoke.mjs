import {fixture} from './fixture.mjs'
const f=await fixture(true)
try{
 const p=await f.browser.newPage()
 p.on('console',x=>console.log(x.text().slice(0,450)));p.on('pageerror',console.error)
 await p.goto(f.host)
 await p.evaluate(async()=>{const {Engine}=await import('/engine.js');window.engine=new Engine()})
 for(const code of ['print(1+1)','import numpy,pandas,scipy\nprint(scipy.__version__)','import matplotlib.pyplot as plt\nplt.plot([1,2]);plt.xlabel("溫度°C")']){
  const res=await p.evaluate(async code=>{const r=await window.engine.run({code,tests:'assert True'},console.log);return {...r,images:r.images.png?.length}},code)
  console.log(res);if(!res.passed)throw Error('failed')
 }
}finally{await f.close()}
