const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict')
const out=path.join(__dirname,'artifacts');fs.mkdirSync(out,{recursive:true});process.chdir(out)
const browserPath=process.env.CHROMIUM || undefined
const app=path.resolve(__dirname,'../app/src/main/assets')
;(async()=>{
 const b=await chromium.launch({executablePath:browserPath,headless:true,timeout:30000})
 try{
 const errors=[]
 const p=await b.newPage({locale:'tr-TR',viewport:{width:393,height:873},deviceScaleFactor:1.6,hasTouch:true,isMobile:true})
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
 for(const i of [0,1,2,3]){
  const [x,y]=await p.evaluate(k=>{const h=hits.find(e=>e.id==='hello'+k);return [h.l+h.w/2,h.t+h.h/2]},i)
  await touch(x,y);assert.equal(await val('helloKind'),i)
 }
 await cmd('map');await grab('road');await cmd('stage0');await assertMode('ready')
 await grab('first')
 await touch(196,750);await assertMode('playing')
 await sim(80);assert.equal(await val('run.picked'),0);await assertMode('playing')
 for(let i=0;i<3;i++){
   if(i){await cmd('stage'+i);await assertMode('ready');await touch(196,750)}
   let snaps=false
   for(let j=0;j<90&&await val('mode')==='playing';j++){
    const [x,y,a,count]=await p.evaluate(()=>{
      const ui=job(run,run.balls.find(o=>o.uid===task.closest))
      const x=ui.aim===null?null:W/2+ui.aim/RANGE*Math.min(W*.81,480)*.318
      return [x,H*.858,!!ui.a,task.done.length]
    })
    if((i===2&&count===1||i===1&&a||i===0&&j===3)&&!snaps){await grab('target'+i);snaps=true}
    if(x!==null)await touch(x,y)
    await sim(24)
   }
   const result=await val('[mode,task.done,run.tick,profile.unlocked,profile.delivered,task.test]')
   console.log('stage '+i,result);assert.equal(result[0],'won');assert.equal(result[3],i+1)
   await sim(196);await grab('card'+i)
 }
 assert.deepEqual(await val('profile.delivered.slice(0,3)'),[true,true,true]);assert(await val('profile.goldBest>0'))
 await cmd('album');await grab('album');await cmd('photo2');await grab('memory');await cmd('showGag');await assertMode('encore');await sim(165);await cmd('reGag');await sim(175);await p.evaluate(()=>back());await assertMode('photo');await cmd('album')
 assert.equal(await val('profile.stages[2].postcard.balls.length>0'),true)
 await cmd('home');await cmd('lab');assert.equal(await val('ads.mode'),'demo');await cmd('ad-local');assert.equal(await val('ads.mode'),'local');await cmd('labBack');await cmd('endless');await touch(196,747)
 await sim(311);await grab('alert');await act(-3.3);await sim(36);await grab('save')
 await p.evaluate(()=>pivotNative('background',''));await assertMode('paused');await grab('pause');await cmd('suspend')
 await assertMode('home');await grab('continue')
 const saved=await val('[run.tick,run.score,run.p,run.balls.length]');await p.reload();await cmd('restore')
 assert.deepEqual(await val('[run.tick,run.score,run.p,run.balls.length]'),saved)
 assert.equal(await val('profile.unlocked'),3)
 await touch(90,746);await sim(1500);await assertMode('over')
 assert.equal(await val('ads.mode'),'local')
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
 assert(labData.post.length>=5);assert(labData.post.some(r=>r.route===3&&r.stamps===2))
 let kinds=new Set(labData.pages.flatMap(c=>c.events.map(e=>e[2])))
 console.log('Lab',labData.rows,'scores',source,'events',[...kinds].join(' '))
 for(const k of ['start','move','warn','balance','drop','down','up','merge','align','restore','rescue','finish','fall','note','gag','pickup','runReport'])assert(kinds.has(k),k)
 assert(!kinds.has('error'))
 await grab('report')
 await cmd('ad-demo');assert.equal(await val('ads.mode'),'demo')
 await p.evaluate(()=>{pivotNative('ads','ready');pivotNative('rewardReady','1');pivotNative('interReady','1')})
 await cmd('labBack');await cmd('finishHome');await p.evaluate(()=>profile.lastAd=Date.now()-91000);await cmd('album');assert.equal(await val('demo.at(-1)'),'album');await cmd('home')
 assert.equal(await val('demo.at(-1)'),'hide')
 await cmd('endless');await touch(195,745);await sim(900)
 await cmd('reward');assert.match(await val('demo.at(-1)'),/^reward:/)
 await p.evaluate(()=>{window.firstAd=ads.active.id;pivotNative('adShown',firstAd+':reward');pivotNative('rewardResult',firstAd+':skipped');pivotNative('rewardReady','1')})
 await assertMode('over');assert.equal(await val('assisted'),false)
 await cmd('reward');await p.evaluate(()=>{const id=ads.active.id;pivotNative('adShown',id+':reward');pivotNative('rewardResult',firstAd+':earned');pivotNative('rewardResult',id+':earned');pivotNative('rewardResult',id+':earned')})
 await assertMode('ready');assert.equal(await val('assisted'),true)
 await touch(196,748);await sim(1050);await cmd('again');await touch(196,746);await sim(1050)
 await cmd('finishHome');assert.equal(await val("demo.filter(x=>x.startsWith('inter:')).length"),0)
 await cmd('lab');await cmd('record');assert.equal(await val('lab.active'),false);await cmd('record')
 await cmd('clear');await cmd('clear');assert.equal(await val('lab.pages.length'),0);assert.equal(await val('profile.unlocked'),3)
 await cmd('labBack')
 await cmd('settings');await cmd('voices');await cmd('music');await cmd('sound');assert.equal(await val('profile.sound'),false);await cmd('about');await cmd('licenses');assert.match(await p.locator('#credits').textContent(),/Fredoka/)
 await p.reload();assert.deepEqual(await val('[profile.sound,profile.music,profile.voices]'),[false,false,false])
 await p.setViewportSize({width:873,height:393});await grab('wide')
 await cmd('map');await cmd('world0');await cmd('stage0');await grab('landscape')
 await p.evaluate(()=>{start();run.target=-1.92})
 await sim(30);await act(1.28);await sim(165)
 await assertMode('won');await sim(168);await grab('wide-result')
 await cmd('home');await cmd('map');await cmd('world0');await cmd('stage2')
 await p.setViewportSize({width:320,height:568})
 await p.evaluate(()=>resize());await grab('compact')
 await p.evaluate(()=>{start();let m=run
   for(let n=0;n<2000&&mode==='playing'&&!task.done.length;n++){
     function steer(m,t,delay=24,off=0){
 const a=m.edges.find(e=>e.time>0)
 if(a){if(a.time>=delay)m.target=a.side*3.1;return}
 if(t.stage===0&&!m.picked){m.target=-1.92;return}
 if(t.stage===1&&!m.defences){m.target=.08;return}
 const c=m.balls.find(o=>o.uid===t.closest)
 if(m.tick%12===0){
   if(t.reason==='next'){m.target=0;return}
   if(!c||Math.abs(c.b.getPosition().x-m.load)>1.63) m.target=clamp(m.load,-3,3)
   else m.target=clamp(c.b.getPosition().x+Math.sin(m.tick*.08)*off,-RANGE,RANGE)
   if(t.stage===0&&m.picked&&m.tick-m.picked<88)m.target=1.28
   if(t.stage===1&&m.defences&&m.tick<270)m.target=-.84
   if(m.tick===0)m.target=-.78
 }
}
     steer(m,task);update(DT)
   }
 })
 const earned=await val('task.done[0]')
 assert.equal(typeof earned,'number')
 await act(-3.56);await sim(3000);await assertMode('over')
 await p.reload();await cmd('map');await cmd('world0');await cmd('stage2')
 assert.deepEqual(await val('task.done'),[earned])
 assert.equal(await val('task.carry'),1)
 // Older installations retain their cards and best endless score.
 await p.evaluate(()=>{
   const legacy={version:'0.3.0',time:Date.now(),unlocked:2,stages:profile.stages.slice(0,2),
     attempts:[1,1,2],best:205,combo:3,runs:6,sound:true,haptic:false}
   localStorage.setItem('pv3.career',JSON.stringify(legacy));localStorage.removeItem('mockBackup')
 })
 await p.reload()
 assert.deepEqual(await val('[profile.unlocked,profile.best,profile.combo,profile.haptic,pending(),profile.archive.length]'),[2,205,3,false,0,2])
 await cmd('album');await cmd('photo0');await assertMode('photo')
 await cmd('album');await cmd('map');await cmd('stage0');await assertMode('ready')
 console.log("All mobile UI, progression, persistence, sound, test log and ad bridge checks passed")
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
