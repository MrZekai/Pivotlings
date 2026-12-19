const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict')
const out=path.join(__dirname,'artifacts');fs.mkdirSync(out,{recursive:true});process.chdir(out)
const browserPath=process.env.CHROMIUM || undefined
const app=path.resolve(__dirname,'../app/src/main/assets')
;(async()=>{
 const b=await chromium.launch({executablePath:browserPath,headless:true,timeout:30000})
 try{
 const errors=[]
 const p=await b.newPage({viewport:{width:393,height:873},deviceScaleFactor:1.6,hasTouch:true,isMobile:true})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 p.on('pageerror',m=>{console.log('JS error',m.message,m.stack.slice(0,320));errors.push(m.message)})
 p.setDefaultTimeout(3000)
 const cmd=async key=>p.locator('[data-cmd="'+key+'"]').click({timeout:2600})
 const grab=async (name)=>{await p.waitForTimeout(300);await p.screenshot({path:'and-'+name+'.png'})}
 await p.goto(url.pathToFileURL(app+'/index.html').href)
 await p.evaluate(()=>document.fonts.ready)
 await p.evaluate(()=>document.fonts.ready)
 await cmd("endless")
 const touch=await p.context().newCDPSession(p)
 const send=(type,x=0)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:749,radiusX:2,radiusY:2,force:1,id:0}]})
 await send('touchStart',195)
 for(let x=195;x>=151;x-=4){await send('touchMove',x);await p.waitForTimeout(20)}
 await send('touchEnd')
 for(let n=0;n<120&&await p.evaluate(()=>run.tick<120&&mode!=='over');n++)await p.waitForTimeout(100)
 await p.evaluate(()=>{pivotNative('background','')})
 assert.equal(await p.evaluate(()=>mode),'paused')
 await cmd('lab')
 await p.waitForTimeout(350)
 await grab('live')
 const e=await p.evaluate(()=>lab.data().pages.flatMap(x=>x.events))
 for(const i of ['start','move','down','drag','up','pause','perf','state','merge'])assert(e.some(r=>r[2]===i),i)
 console.log('touch samples',e.filter(r=>r[2]==='drag').length,'frames',e.filter(r=>r[2]==='perf').map(r=>r[3]))
 const test=await p.evaluate(()=>{
  const before=localStorage.getItem('pv3.career')
  lab.clear();for(let i=0;i<50000;i++)lab.event('drag',i%1000,832,'touch')
  lab.flush()
  const r=JSON.parse(lab.report(true))
  const length=lab.report().length
  const dropped=r.storage.oldPagesDiscardedThisSession
  const last=r.pages.at(-1).events.at(-1)
  command('record');lab.event('note','hidden');command('record')
  const muted=lab.report(true).includes('hidden')
  lab.clear()
  return {dropped,pages:r.pages.length,count:r.rows,length,last,muted,unchanged:localStorage.getItem('pv3.career')===before}
 })
 console.log('rotation',test)
 assert(test.dropped>0&&test.pages===40&&test.length<40000&&test.last[3]===999&&test.unchanged&&!test.muted)
 console.log('Real-time input, pause, frame counters and rotating storage OK')

 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
