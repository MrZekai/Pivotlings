const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict')
const out=path.join(__dirname,'artifacts');fs.mkdirSync(out,{recursive:true});process.chdir(out)
const browserPath=process.env.CHROMIUM || undefined
const app=path.resolve(__dirname,'../app/src/main/assets')
;(async()=>{
 const b=await chromium.launch({executablePath:browserPath,headless:true,timeout:30000})
 try{
 const errors=[]
 const p=await b.newPage({locale:'en-US',viewport:{width:392,height:839},deviceScaleFactor:1,hasTouch:true,isMobile:true})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 p.on('pageerror',m=>{console.log('JS error',m.message,m.stack.slice(0,320));errors.push(m.message)})
 p.setDefaultTimeout(3000)
 const cmd=async key=>p.locator('[data-cmd="'+key+'"]').click({timeout:2600})
 const grab=async (name)=>{await p.waitForTimeout(300);await p.screenshot({path:'and-'+name+'.png'})}
 await p.goto(url.pathToFileURL(app+'/index.html').href)
 await p.evaluate(()=>document.fonts.ready)
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>1})
 await p.reload()
 await p.evaluate(async()=>{await document.fonts.ready;clock=1.5;render()})
 const snap=async n=>p.screenshot({path:'test-en'+n+'.png'})
 await snap('start05');assert.equal(await p.evaluate(()=>profile.language),'en')
 await cmd('map');await p.waitForTimeout(300);await snap('map05')
 for(let i=0;i<12;i++){
  await cmd('stage'+i);await snap('l'+i)
  await p.touchscreen.tap(196,723)
  for(const n of [i===1?116:89,2900]){
   let r=await p.evaluate(n=>{
    function guide(m,t,delay=24,off=0){
 const a=m.balls.find(o=>o.uid===t.closest)
 const j=job(m,a)
 if(m.tick%delay===0){
   if(j.aim!=null)t.goal=j.aim+Math.cos(m.tick*.086)*off
   else if(j.advice==='İlk pul tamam!'||j.advice==='Bir dost bekle')t.goal=0
 }
 const next=t.goal||0
 m.target=clamp(m.target+clamp(next-m.target,-.254,.254),-RANGE,RANGE)
}
    function pilotInput(m,t,delay=24,hand=1){
 const a=m.edges.find(e=>e.time)
 const v=verse(m,t)
 if(a){if(a.time>=delay)m.target=a.side*3.1;return}
 if(m.tick%delay!==0)return
 m.target=v.code==='W'||v.waiting?0:v.code==='D'?hand*2.08:v.x
}
    for(let i=0;i<n&&mode==='playing';i++){if(task.stage<3)guide(run,task,36);else pilotInput(run,task,24);update(DT)}
    render()
    return [mode,run.tick,task.done.length,task.reason,recordPlayer.bad]
   },n)
   if(n<1000)await snap('u'+i);else console.log('stage',i,...r)
  }
  await p.evaluate(()=>{for(let i=0;i<151;i++)update(DT);render()})
  await snap('win'+i)
  assert.equal(await p.evaluate(()=>mode),'won')
 }
 await cmd('album');await p.waitForTimeout(300);await snap('coll')
 await cmd('radio');await cmd('track11');await p.waitForTimeout(300);await snap('listen')
 assert.deepEqual(await p.evaluate(()=>[profile.unlocked,profile.delivered.filter(Boolean).length,profile.worldBests.filter(Boolean).length]),[12,12,4])
 for(let q=0;q<12;q++){
    if(q%3===0)await cmd('world'+q/3)
    await cmd('track'+q)
    let playing=false
    for(let trial=0;trial<80&&!playing;trial++){
      await p.waitForTimeout(48)
      playing=await p.evaluate(n=>recordPlayer.n===n&&recordPlayer.audio?.readyState>=2&&recordPlayer.audio.currentTime>0,q+1)
    }
    assert(playing,'decode track '+(q+1))
    assert.equal(await p.evaluate(()=>recordPlayer.bad),0)
 }

 await p.evaluate(()=>pivotNative('background',''))
 assert.equal(await p.evaluate(()=>recordPlayer.audio.paused),true)
 await p.evaluate(()=>pivotNative('foreground',''))
 await p.waitForTimeout(160);assert.equal(await p.evaluate(()=>recordPlayer.audio.paused),false)
 console.log('12 stages, 4 Gold Stamps, 12 records and background pause passed')
 await cmd('radioBack');await cmd('photo11');await cmd('myTune');await p.waitForTimeout(300);await snap('photo')
 await cmd('album');await cmd('map');await p.waitForTimeout(300);await snap('route')
 await cmd('home');await cmd('settings');await p.waitForTimeout(300);await snap('settings')
 await cmd('language');await p.reload();assert.deepEqual(await p.evaluate(()=>[profile.language,profile.unlocked,profile.variants[11].length]),['tr',12,10])
 if(errors.length)throw Error(errors)
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
