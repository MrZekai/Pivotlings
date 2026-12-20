// Exercise the shipping JS screens using a deterministic clock and explicit native callback doubles.
// Never fetches an ad and never uses a real user's save.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const out=path.join(__dirname,'artifacts');fs.mkdirSync(out,{recursive:true})
const index=pathToFileURL(path.resolve(__dirname,'../app/src/main/assets/index.html')).href
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined})
 try{
 const page=await browser.newPage({viewport:{width:392,height:839},locale:'tr-TR',isMobile:true,hasTouch:true,deviceScaleFactor:1.5})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0
   window.nativeCalls=[]
   window.Device={track(){},buzz(){},load:()=>null,save(){},info:()=>'{}',showAd:a=>nativeCalls.push(a)}
 })
 await page.goto(index)
 await page.evaluate(()=>document.fonts.ready)
 const runJS=code=>page.evaluate(code)
 const press=k=>page.locator('[data-cmd="'+k+'"]').click({timeout:4500})
 const state=async wanted=>assert.equal(await runJS('mode'),wanted)
 const shot=async n=>{await page.waitForTimeout(320);await page.screenshot({path:path.join(out,'ads-'+n+'.png')})}
 const fly=()=>page.evaluate(()=>{
    start()
    for(let n=0;n<3050&&mode==='playing';n++){
      if(task.stage>=3){
        const a=run.edges.find(e=>e.time>0),v=verse(run,task)
        if(a&&a.time>=24)run.target=a.side*3.1
        if(!a&&run.tick%24===0)run.target=v.code==='W'||v.waiting?0:v.code==='D'?2.08:v.x
      }else if(run.tick%24===0){
        const j=job(run,run.balls.find(o=>o.uid===task.closest))
        if(j.aim!==null)run.target=j.aim
        else if(j.advice==='İlk pul tamam!'||j.advice==='Bir dost bekle')run.target=0
      }
      update(DT)
    }
    if(mode!=='won')throw Error('did not finish '+task.stage+': '+mode)
    for(let n=0;n<190;n++)update(DT)
    render()
 })
 assert.deepEqual(await runJS('[ads.mode,nativeCalls]'),['demo',['enable']])
 await runJS("pivotNative('ads','ready');pivotNative('interReady','1');pivotNative('rewardReady','1')")
 await press('map')
 for(let i=0;i<3;i++){
   await press('stage'+i);await state('ready');await fly()
   assert.equal(await runJS('profile.breakWins'),i+1)
   assert.equal(await runJS('canBreak()'),i===2)
   assert.equal(await runJS('nativeCalls.some(x=>x.startsWith("inter:"))'),false)
 }
 await press('reGag')
 assert.equal(await runJS('profile.breakWins'),3)
 await press('stage3');await state('adWait')
 assert.equal(await runJS('nativeCalls.at(-1)'),'inter:1')
 assert.equal(await runJS('recordPlayer.n'),0)
 await runJS("pivotNative('adShown','1:inter');pivotNative('background','');pivotNative('rewardResult','1:earned');back()")
 await state('adWait')
 await runJS("pivotNative('foreground','');pivotNative('interResult','1:closed');pivotNative('interResult','1:closed')")
 await state('ready')
 assert.deepEqual(await runJS('[task.stage,profile.breakWins,ads.busy,run.tick]'),[3,0,false,0])
 await fly()
 assert.equal(await runJS('profile.breakWins'),1)
 await press('stage4')
 await page.evaluate(()=>{
   start()
   run.target=2.08
   for(let n=0;n<320&&task.done.length===0;n++)update(DT)
   for(let n=0;n<160&&task.held<18&&mode==='playing';n++){
     run.target=verse(run,task).x
     update(DT)
   }
   render()
 })
 assert.equal(await runJS('task.done.length'),1)
 assert.equal(await runJS('task.held'),18)
 await shot('balance')
 await page.evaluate(()=>{
   for(let n=0;n<1500&&mode==='playing';n++){
     const a=run.edges.find(e=>e.time)
     run.target=a?-a.side*3.5:3.5
     update(DT)
   }
   render()
 })
 await state('over')
 assert.equal(await runJS('profile.breakWins'),1)
 assert.equal(await runJS('rescue.task.done.length'),1)
 await press('lab');await press('ad-local');await press('labBack')
 await shot('loss')
 await press('reward');await state('reward');await shot('reward')
 await press('skip');await state('over')
 assert.equal(await runJS('assisted'),false)
 await press('lab');await press('ad-demo');await press('labBack')
 await runJS("pivotNative('ads','ready');pivotNative('rewardReady','1')")
 await press('reward')
 await runJS("pivotNative('rewardResult',ads.active.id+':failed')")
 await state('over')
 assert.equal(await runJS('assisted'),false)
 await runJS("pivotNative('rewardReady','1')")
 await press('reward')
 await page.evaluate(()=>{
   const id=ads.active.id
   pivotNative('adShown',id+':reward')
   pivotNative('rewardResult',id+':earned')
   pivotNative('rewardResult',id+':earned')
 })
 await state('ready')
 assert.deepEqual(await runJS('[assisted,!!rescue,task.stage,task.done.length,task.notes.length,task.express]'),[true,false,4,1,1,null])
 await page.reload()
 await press('restore')
 assert.deepEqual(await runJS('[assisted,!!rescue,task.stage,task.done.length]'),[true,false,4,1])
 await fly()
 assert.deepEqual(await runJS('[profile.stages[4].assistedOnly,profile.stages[4].best,profile.unlocked,profile.breakWins,profile.express]'),[true,0,5,0,null])
 await press('home')
 await press('lab');await press('ad-local')
 await runJS('document.querySelector(".adpanel").scrollIntoView({block:"center"})')
 await shot('lab')
 await press('labBack')
 await press('map');await press('world0')
 for(let i=0;i<3;i++){await press('stage'+i);await fly()}
 assert.equal(await runJS('canBreak()'),false,'90s limit after a reward')
 await runJS('profile.lastAd=Date.now()-90010;refresh()')
 assert.equal(await runJS('canBreak()'),false,'no late break after rendering the receipt')
 await press('home');await press('map');await press('world0');await press('stage2');await fly()
 await press('stage3')
 await state('inter');await shot('break')
 await press('closeInter')
 await state('ready')
 assert.deepEqual(await runJS('[task.stage,profile.breakWins,run.tick]'),[3,0,0])
 await fly()
 await press('home');await press('lab');await press('ad-demo')
 await runJS("pivotNative('ads','consent_error')")
 await press('labBack')
 await press('map');await press('world0');await press('stage0');await fly()
 await runJS("profile.lastAd=Date.now()-90010")
 await press('stage1');await fly()
 await press('stage2');await state('inter')
 await runJS("pivotNative('interReady','1');back()")
 await state('ready')
 assert.equal(await runJS('task.stage'),2)
 assert.equal(await runJS('nativeCalls.filter(c=>c.startsWith("inter:")).length'),0)
 await fly()
 await press('home');await press('lab');await press('ad-off')
 await page.reload()
 assert.deepEqual(await runJS('[ads.mode,nativeCalls.length]'),['off',0])
 await runJS("profile.breakWins=3;profile.lastAd=0")
 await press('map');await press('world0');await press('stage0');await fly();await press('stage1')
 await state('ready')
 assert.equal(await runJS('nativeCalls.length'),0)
 const d=await runJS("JSON.parse(lab.report().split('\\n')[2])")
 assert.equal(d.stats.errors,0);assert.equal(d.stats.adShows,2)
 assert.ok(d.current);assert.ok(d.recentErrors);assert.deepEqual(errors,[])
 console.log('3 wins, 90s spacing, consent failure, offline preview, dismissal, reward, assisted save, replay and disabled mode passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
