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

 await p.addInitScript(()=>{
   window.requestAnimationFrame=()=>1
   window.demo=[]
   window.Device={info:()=>JSON.stringify({model:'Automated browser test'}),showAd:v=>window.demo.push(v),load:()=>localStorage.getItem('mockBackup'),save:s=>localStorage.setItem('mockBackup',s),buzz:()=>{},copy:v=>window.copied=v,exportLog:v=>window.file=v}
 })
 await p.reload()
 await p.evaluate(async()=>{await document.fonts.ready;clock=1.5;render()})
 const val=async exp=>p.evaluate(exp)
 const assertMode=async v=>assert.equal(await val('mode'),v)
 const sim=async(n)=>p.evaluate(n=>{for(let i=0;i<n;++i)update(DT);render()},n)
 const act=async target=>p.evaluate(x=>{run.target=x},target)
 const touch=async(x,y)=>p.touchscreen.tap(x,y)
 await assertMode('home');await grab('intro')
 await cmd('map');await grab('road');await cmd('stage0');await assertMode('ready')
 await grab('first')
 await touch(177,750);await assertMode('playing')
 await sim(84);await grab('target');await sim(115)
 console.log(await val('[mode,run.tick,task.done,task.reason,run.p]'))
 await assertMode('won');await grab('card');assert.equal(await val('profile.unlocked'),1)
 for(const i of [1,2]){
   await cmd('stage'+i);await assertMode('ready')
   await touch(168,740)
   const result=await p.evaluate(()=>{
    let trail=[]
    for(let n=0;n<60*75&&mode==='playing';n++){
     if(run.tick%15===0){
      const a=run.edges.find(e=>e.time>0)
      if(a&&a.time>14)run.target=a.side*3
      else if(!a){
       const c=run.balls.find(o=>o.uid===task.closest)
       if(!c||Math.abs(c.b.getPosition().x-run.load)>1.65)run.target=clamp(run.load,-3,3)
       else run.target=clamp(c.b.getPosition().x,-RANGE,RANGE)
       if(run.tick===0)run.target=-.78
      }
      trail.push([run.tick,run.target])
     }
     update(DT)
    }
    render();return [mode,task.done,run.tick,profile.unlocked]
   })
   console.log('stage '+i,result);assert.equal(result[0],'won');assert.equal(result[3],i+1)
 }
 await cmd('album');await grab('album');await cmd('photo2');await grab('memory');await cmd('album')
 assert.equal(await val('profile.stages[2].postcard.balls.length>0'),true)
 await cmd('home');await cmd('lab');await cmd('admode');assert.equal(await val('ads.mode'),'local');await cmd('labBack');await cmd('endless');await touch(196,747)
 await sim(311);await grab('alert');await act(-3.3);await sim(36);await grab('save')
 await p.evaluate(()=>pivotNative('background',''));await assertMode('paused');await grab('pause');await cmd('suspend')
 await assertMode('home');await grab('continue')
 const saved=await val('[run.tick,run.score,run.p,run.balls.length]');await p.reload();await cmd('restore')
 assert.deepEqual(await val('[run.tick,run.score,run.p,run.balls.length]'),saved)
 assert.equal(await val('profile.unlocked'),3)
 await touch(90,746);await sim(1500);await assertMode('over')
 assert.equal(await val('ads.mode'),'off')
 await cmd('lab');await cmd('admode');await cmd('labBack')
 await grab('loss');await cmd('reward');await cmd('skip');await assertMode('over')
 await cmd('reward');await cmd('simulate');await assertMode('ready')
 assert.equal(await val('assisted'),true);await touch(196,746);await sim(1200);await assertMode('over')
 assert.equal(await p.locator('[data-cmd=reward]').count(),0)
 const source=await val('[profile.best,profile.helped,profile.runs]')
 await cmd('lab');await cmd('mark');await cmd('copy');await cmd('export')
 assert.match(await val("window.copied"),/PIVOTLINGS/);let labData=await val('JSON.parse(window.file)')
 assert(labData.observations.firstRunInLog)
 assert(labData.observations.secondStartSameLaunch)
 assert.equal(labData.observations.firstRunResult,'won')
 console.log(labData.observations)
 let kinds=new Set(labData.pages.flatMap(c=>c.events.map(e=>e[2])))
 console.log('Lab',labData.rows,'scores',source,'events',[...kinds].join(' '))
 for(const k of ['start','move','warn','balance','drop','down','up','merge','align','restore','rescue','finish','fall','note'])assert(kinds.has(k),k)
 assert(!kinds.has('error'))
 await grab('report')
 await cmd('admode');assert.equal(await val('ads.mode'),'demo')
 await p.evaluate(()=>{pivotNative('ads','ready');pivotNative('rewardReady','1');pivotNative('interReady','1')})
 await cmd('labBack');await cmd('finishHome');await cmd('album');assert.equal(await val('demo.at(-1)'),'album');await cmd('home')
 assert.equal(await val('demo.at(-1)'),'hide')
 await cmd('endless');await touch(195,745);await sim(900)
 await cmd('reward');assert.equal(await val('demo.at(-1)'),'reward')
 await p.evaluate(()=>pivotNative('rewardResult','skipped'));await assertMode('over');assert.equal(await val('assisted'),false)
 await cmd('reward');await p.evaluate(()=>{pivotNative('rewardResult','earned');pivotNative('rewardResult','earned')})
 await assertMode('ready');assert.equal(await val('assisted'),true)
 await touch(196,748);await sim(1050);await cmd('again');await touch(196,746);await sim(1050)
 await p.evaluate(()=>{ads.last=Date.now()-190000;profile.lastAd=0})
 await cmd('finishHome');assert.equal(await val('demo.at(-1)'),'inter')
 await p.evaluate(()=>pivotNative('interResult','closed'))
 await cmd('lab');await cmd('record');assert.equal(await val('lab.active'),false);await cmd('record')
 await cmd('clear');await cmd('clear');assert.equal(await val('lab.pages.length'),0);assert.equal(await val('profile.unlocked'),3)
 await cmd('labBack')
 await cmd('settings');await cmd('sound');assert.equal(await val('profile.sound'),false);await cmd('about');await cmd('licenses');assert.match(await p.locator('#credits').textContent(),/Fredoka/)
 await p.reload();assert.equal(await val('profile.sound'),false)
 await p.setViewportSize({width:873,height:393});await grab('wide')
 console.log("All mobile UI, progression, persistence, sound, test log and ad bridge checks passed")
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
