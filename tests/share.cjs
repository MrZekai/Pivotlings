// Same-origin mobile renderer + controlled Android callback doubles. The real codec requires a phone.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const base=path.join(__dirname,'../app/src/main/assets')
const out=path.join(__dirname,'artifacts','share')
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined})
 try{
 const page=await browser.newPage({locale:'tr-TR',isMobile:true,hasTouch:true,viewport:{width:392,height:839},deviceScaleFactor:2.75})
 const issues=[],frames=[]
 page.on('pageerror',e=>{issues.push(e.message);console.log(e)})
 await page.route('https://appassets.androidplatform.net/**',route=>{
   const name=new URL(route.request().url()).pathname.slice(1)
   if(!/^[\w./-]+$/.test(name)||name.includes('..')||!fs.existsSync(path.join(base,name)))return route.abort()
   return route.fulfill({path:path.join(base,name)})
 })
 await page.exposeFunction('storeFrame',(index,data,movie)=>{
   const bytes=Buffer.from(data,'base64')
   assert(bytes[0]===255&&bytes[1]===216)
   if(movie)frames.push(index)
   fs.writeFileSync(path.join(out,movie?'frame-'+String(index).padStart(3,'0')+'.jpg':'postcard.jpg'),bytes)
 })
 await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>1
   window.Device={info:()=>'{}',buzz(){},showAd(){},track(n){window.music=n},save(){},load:()=>null,
    beginShare(id,video,audio,save,caption){
      window.packet={id,video,audio,save,caption}
      setTimeout(()=>pivotNative('shareNext',id+':0'),1)
    },
    async shareFrame(id,i,bytes){
     const v=window.packet.video
     if(window.slowTest)return
     await window.storeFrame(i,bytes,v)
     if(i===(v?139:0))pivotNative('shareEnd',id+(window.packet.save?':picker':':chooser'))
     else pivotNative('shareNext',id+':'+(i+1))
    },
    cancelShare(id){window.cancelled=id}
   }
 })
 const val=s=>page.evaluate(s)
 const shot=async name=>{await page.waitForTimeout(350);await page.screenshot({path:path.join(out,name+'.png'),scale:'css'})}
 const press=k=>page.locator('[data-cmd="'+k+'"]').click({timeout:4200})
 const wait=async()=>{
   for(let n=0;n<650;n++){
     if(await val('studio.job===null'))return
     await page.waitForTimeout(70)
   }
   throw Error('Export did not complete')
 }
 await page.goto('https://appassets.androidplatform.net/index.html')
 await page.evaluate(async()=>{await document.fonts.ready;await plate.decode();clock=1.5;render()})
 await val('(()=>{const prev=sky;sky=undefined;render();sky=document.createElement("canvas");sky.width=0;render();sky=prev;render()})()')
 await page.evaluate(()=>{
   setAdMode('off')
   prepare(6);start()
   // Programmed inputs follow the cue with a 400 ms delay.
   for(let n=0;n<2800&&mode==='playing';n++){
    if(run.tick===6){
      const backup=[run.tick,run.p,run.target,run.a]
      drag={id:9,x:100,p:0,rate:1}
      for(let k=0;k<72;k++)trackCost(81)
      if(!drag||quality!==2||dpr!==1||JSON.stringify(backup)!==JSON.stringify([run.tick,run.p,run.target,run.a]))throw Error('adaptive density')
      release()
    }
    const a=run.edges.find(e=>e.time),v=verse(run,task)
    if(a&&a.time>=24)run.target=a.side*3.1
    if(!a&&n%24===0)run.target=v.x
    update(DT)
   }
   for(let i=0;i<185;i++)update(DT)
   render()
 })
 assert.equal(await val('mode'),'won')
 const initial=await val('[run.score,run.tick,task.done.length,profile.runs,profile.unlocked]')
 assert.equal(await val('reel.latest.frames.length'),100)
 assert.equal(await val('reel.latest.finish.tick'),initial[1])
 await shot('result')
 await press('shareFlight')
 assert.equal(await val('studio.video'),true)
 assert.equal(await val('window.music'),13)
 await shot('studio')
 await press('sendMedia');await wait()
 assert.equal(await val('window.music'),0)
 assert.equal(await val('window.packet.video&&window.packet.audio&&!window.packet.save'),true)
 assert.deepEqual(frames,Array.from({length:140},(_,i)=>i))
 const text=await val('window.packet.caption')
 console.log(text)
 assert(!/http|TestLab|device|webview|android/i.test(text))
 assert.match(text,/#Pivotlings/)
 await press('asPhoto');await shot('photo')
 await press('storeMedia');await wait()
 assert.equal(await val('!window.packet.video&&window.packet.save'),true)
 await val("pivotNative('shareSaved','ok')")
 await press('asVideo');await press('clipMusic')
 assert.equal(await val('window.music'),0)
 await val('window.slowTest=true')
 await press('sendMedia')
 assert.equal(await val('window.packet.audio'),false)
 assert.equal(await val("$('clipPreview').getContext('2d').getImageData(40,30,1,1).data[3]"),255)
 await press('cancelMedia')
 assert.equal(await val('!studio.job&&cancelled===packet.id'),true)
 await val("pivotNative('shareNext',cancelled+':1');pivotNative('shareEnd',cancelled+':failed')")
 await press('closeShare')
 assert.equal(await val('mode'),'won')
 assert.deepEqual(await val('[run.score,run.tick,task.done.length,profile.runs,profile.unlocked]'),initial)
 await press('album');await press('photo6');await press('shareFlight')
 assert.equal(await val('studio.video'),false)
 assert.equal(await page.locator('[data-cmd=asVideo]').count(),0)
 await shot('card')
 await val('back()')
 assert.equal(await val('mode'),'photo')
 await page.setViewportSize({width:320,height:568})
 await val("profile.language='en';prepare(-1);start();for(let i=0;i<2000&&mode==='playing';i++)update(DT);render()")
 assert.equal(await val('mode'),'over')
 await shot('lost')
 await press('shareFlight')
 await shot('compact')
 await page.setViewportSize({width:873,height:393})
 await shot('landscape')
 assert.equal(await val('document.querySelector(".screen").scrollWidth<=innerWidth'),true)
 await val('back()')
 assert.equal(await val('mode'),'over')
 const report=await val("JSON.parse(lab.report().split('\\n')[2])")
 assert.equal(report.current.share.some(e=>e[3]==='shareResult'&&e[5]==='chooser'),true)
 assert.equal(report.current.errors,0)
 assert.deepEqual(issues,[])
 console.log('140 frames, still, album, cancellation, no state mutation, zero-size launch, adaptive quality, TR and EN layouts passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
