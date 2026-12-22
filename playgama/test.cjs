/* Deterministic contract tests, separate from the release. They never call a live ad network. */
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../build/playgama'),out=path.resolve(__dirname,'../build/pg-check')
fs.mkdirSync(out,{recursive:true})
const origin='http://127.0.0.1:8080/'
function contract(){
  const hooks={},on=(key,fn)=>hooks[key]=fn
  window.fire=(key,value)=>hooks[key](value)
  window.calls=[]
  window.nextAd='closed'
  let active=false
  window.bridge={
    async initialize(){
      if(document.getElementById('stage')||window.planck)throw Error('Bridge must be first')
      active=true;calls.push(['init'])
    },
    setGameLoadingProgress:n=>calls.push(['progress',n]),
    EVENT_NAME:{AUDIO_STATE_CHANGED:'audio',PAUSE_STATE_CHANGED:'pause',INTERSTITIAL_STATE_CHANGED:'inter',REWARDED_STATE_CHANGED:'reward'},
    platform:{language:fixture.language,isAudioEnabled:fixture.sound,on,
      sendMessage:(e,d)=>{if(!active)throw Error('early Bridge access');calls.push([e,d])}},
    storage:{async get(ks){calls.push(['read',ks]);return [fixture.saved]},async set(ks,vs){calls.push(['write',ks]);await window.persist(vs[0])}},
    device:{type:fixture.device},
    analytics:{send:(key,fields)=>calls.push([key,fields])},
    social:{isShareSupported:false},
    advertisement:{on,isInterstitialSupported:true,isRewardedSupported:true,
      showRewarded:id=>ad('reward',id),showInterstitial:id=>ad('inter',id)}
  }
  function ad(kind,id){
    calls.push([kind,id])
    fire(kind,'loading')
    if(nextAd!=='failed'){
      fire(kind,'opened')
      fire('pause',true)
      fire('audio',false)
    }
    const result=nextAd
    setTimeout(()=>{
      fire(kind,result)
      fire('pause',false);fire('audio',true)
    },60)
  }
}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true})
 const errors=[]
 try{
  if(process.env.PREVIEW){
    const page=await browser.newPage({viewport:{width:392,height:839},hasTouch:true,isMobile:true,offline:true})
    page.setDefaultTimeout(5000)
    page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
    page.on('request',req=>assert.ok(!/^https?:/.test(req.url())))
    const file=require('node:url').pathToFileURL(path.resolve(process.env.PREVIEW)).href
    await page.goto(file)
    await page.waitForFunction(()=>window.previewReady,{},{timeout:5500})
    await page.locator('[data-cmd=stage0]').click()
    await page.touchscreen.tap(155,717)
    await page.waitForFunction(()=>mode==='playing'&&run.tick>10&&recordPlayer.audio?.readyState>=2&&sound.bank.size===21)
    await page.keyboard.press('p')
    await page.locator('[data-cmd=suspend]').click()
    await page.reload()
    await page.waitForFunction(()=>window.previewReady)
    await page.locator('[data-cmd=restore]').click()
    assert.ok(await page.evaluate(()=>run.tick>10&&!bridge.advertisement.isRewardedSupported))
    assert.deepEqual(errors,[])
    console.log('PASS offline HTML with no HTTP requests, input, audio, restore')
    return
  }
  async function scene(width,height,device,language,sound=true,saved=null,folder=root,fault={}){
    let store=saved
    const p=await browser.newPage({viewport:{width,height},hasTouch:device!=='desktop',isMobile:device!=='desktop'})
    p.setDefaultTimeout(4500)
    p.on('pageerror',err=>{
      if(fault.capture){fault.capture.push(err.stack||err.message);return}
      errors.push(err.message);console.error(err.stack?.slice(0,480))
    })
    await p.exposeFunction('persist',v=>{store=v})
    await p.route('**/*',route=>{
      const url=route.request().url()
      if(url==='https://bridge.playgama.com/v2/stable/playgama-bridge.js')
       return route.fulfill({contentType:'text/javascript',body:'window.fixture='+JSON.stringify({language,device,sound,saved:store})+';('+contract.toString()+')()'})
      assert.ok(url.startsWith(origin))
      const name=url.slice(origin.length)||'index.html'
      assert.ok(!name.includes('..'))
      if(fault.intercept)return fault.intercept(name,route,path.join(folder,name))
      return route.fulfill({path:path.join(folder,name)})
    })
    async function open(){
      await p.goto(origin)
      await p.waitForFunction(()=>window.calls?.some(c=>c[0]==='game_ready')||document.getElementById('retry'))
      if(fault.retry){
        assert.equal(await p.locator('#retry').count(),1)
        assert.equal(await p.evaluate(()=>calls.some(c=>c[0]==='game_ready')),false)
        return
      }
      assert.equal(await p.locator('#retry').count(),0)
      const calls=await p.evaluate(()=>window.calls)
      assert.equal(calls[0][0],'init')
      assert.equal(calls.filter(c=>c[0]==='read').length,1)
      assert.equal(calls.filter(c=>c[0]==='game_ready').length,1)
      assert.equal(calls.findLast(c=>c[0]==='progress')[1],100)
    }
    await open()
    const click=key=>p.locator('[data-cmd="'+key+'"]').click({timeout:2600})
    const shot=async n=>p.screenshot({path:path.join(out,n+'.png')})
    const state=()=>p.evaluate(()=>mode)
    const views=()=>p.evaluate(()=>[...document.querySelectorAll('button:not([disabled])')].filter(el=>{
      const b=el.getBoundingClientRect()
      return b.left<-.8||b.right>innerWidth+1||b.top<-.8||b.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+3
    }).map(x=>x.dataset.cmd))
    return {p,open,click,shot,state,views,persisted:()=>store}
  }
  if(process.env.BOOTCHECK){
    await require('./boot-test.cjs')(scene,errors,root)
    return
  }
  if(process.env.REDTEAM){
    await require('./redteam.cjs')(scene,errors)
    return
  }
  if(process.env.COVERS){
    for(const [name,w,h] of [['square',800,800],['landscape',1920,1080],['portrait',1080,1920]]){
      const {p,shot}=await scene(w,h,w<h?'mobile':'desktop','en')
      await p.evaluate(()=>{window.requestAnimationFrame=()=>1})
      await p.waitForTimeout(80)
      await p.evaluate(()=>{
        prepare(6)
        start()
        for(let i=0;i<(W>H?172:W===H?181:194);i++){
          run.target=i<82?-.92:i<123?.41:-2.1
          update(DT)
        }
        render()
      })
      await shot('play-'+name)
      await p.evaluate(()=>{
        // Hide the interface for cover photography. Use the actual game logo.
        document.getElementById('deck').style.display='none'
        hud=()=>{}
        hint=()=>{}
        render()
        if(W===H)logo(W*.58,H*.122,W*.00187)
        else logo(W/2,H*(phone?.147:.145),Math.min(W*.00219,H*.00194))
      })
      await shot('art-'+name)
      await p.close()
    }
    assert.deepEqual(errors,[])
    return
  }
  const {p,open,click,shot,state,views,persisted}=await scene(392,839,'mobile','tr')
  await shot('home-tr')
  assert.equal(await p.evaluate(()=>profile.language),'tr')
  assert.equal(await p.locator('[data-cmd=lab]').count(),0)
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await click('stage0')
  await shot('first')
  await p.touchscreen.tap(155,717)
  await p.waitForFunction(()=>mode==='playing'&&run.tick>=8)
  await p.evaluate(()=>fire('pause',true))
  assert.equal(await state(),'paused')
  const tick=await p.evaluate(()=>run.tick)
  await p.waitForTimeout(140)
  assert.equal(await p.evaluate(()=>run.tick),tick)
  await p.evaluate(()=>fire('pause',false))
  await click('suspend')
  await p.waitForFunction(()=>!writes.running)
  assert.equal(JSON.parse(persisted()).suspended.arena.tick,tick)
  await open()
  await click('restore')
  assert.equal(await p.evaluate(()=>run.tick),tick)
  await p.evaluate(()=>{command('pause');command('again')})
  await p.evaluate(()=>{window.requestAnimationFrame=()=>1})
  await p.waitForTimeout(60)
  for(let i=0;i<12;i++){
    if(i>0)await click('stage'+i)
    await p.waitForFunction(()=>mode==='ready')
    await p.touchscreen.tap(196,723)
    const result=await p.evaluate(()=>{
      for(let j=0;j<3900&&mode==='playing';j++){
        const m=run,t=task
        if(t.stage<3){
          const a=m.balls.find(o=>o.uid===t.closest),h=job(m,a)
          if(m.tick%36===0){
            if(h.aim!=null)t.goal=h.aim
            else if(h.advice==='İlk pul tamam!'||h.advice==='Bir dost bekle')t.goal=0
          }
          m.target=clamp(m.target+clamp((t.goal||0)-m.target,-.254,.254),-RANGE,RANGE)
        }else{
          const edge=m.edges.find(e=>e.time),v=verse(m,t)
          if(edge){if(edge.time>=24)m.target=edge.side*3.1}
          else if(m.tick%24===0)m.target=v.code==='W'||v.waiting?0:v.code==='D'?2.08:v.x
        }
        update(DT)
      }
      for(let x=0;x<165;x++)update(DT)
      render()
      return [mode,run.tick,profile.unlocked]
    })
    console.log('flight',i+1,...result)
    assert.equal(result[0],'won')
    assert.equal(result[2],i+1)
    if(i===2||i===11)await shot('win-'+(i+1))
    if(i===2)await p.evaluate(()=>window.nextAd='failed')
    if(i===3)await p.evaluate(()=>window.nextAd='closed')
  }
  await click('album')
  assert.deepEqual(await p.evaluate(()=>calls.filter(v=>v[0]==='duet_step').map(v=>v[1].step)),
    ['first_win','continue','ready','start','complete'])
  assert.equal(await p.evaluate(()=>calls.filter(v=>v[0]==='duet_step'&&v[1].interrupted).length),0)
  assert.equal(await p.evaluate(()=>calls.filter(v=>v[0]==='letter_picked').length),1)
  await p.waitForFunction(()=>mode==='album'&&!writes.running)
  assert.equal(JSON.parse(persisted()).worldBests.filter(Boolean).length,4)
  assert.equal(await p.evaluate(()=>calls.filter(x=>x[0]==='inter').length),10)
  await shot('album')
  await click('radio')
  for(let i=0;i<12;i++){
    if(i%3===0)await click('world'+i/3)
    await click('track'+i)
    await p.waitForFunction(n=>recordPlayer.n===n&&recordPlayer.audio?.readyState>=2&&recordPlayer.audio.currentTime>0,i+1)
  }
  await p.evaluate(()=>fire('audio',false))
  assert.ok(await p.evaluate(()=>recordPlayer.audio.paused&&sound.bus.gain.value===0))
  await p.evaluate(()=>fire('audio',true))
  await p.waitForFunction(()=>!recordPlayer.audio.paused)
  await p.waitForFunction(()=>sound.bank.size===21)
  await shot('radio')
  await open()
  assert.equal(await p.evaluate(()=>profile.unlocked),12)
  await click('endless')
  await p.evaluate(()=>window.requestAnimationFrame=()=>1)
  await p.waitForTimeout(90)
  const lose=async()=>{
    await p.waitForFunction(()=>mode==='ready',{},{polling:25})
    await p.touchscreen.tap(196,723)
    await p.evaluate(()=>{
      for(let j=0;j<1600&&mode==='playing';j++){run.target=-3;update(DT)}
      render()
    })
    assert.equal(await state(),'over')
  }
  await lose()
  await shot('over')
  await p.evaluate(()=>window.nextAd='closed')
  await click('reward')
  await p.waitForFunction(()=>mode==='over')
  assert.ok(await p.evaluate(()=>!assisted&&!canRescue()))
  await click('again')
  await lose()
  assert.equal(await p.locator('[data-cmd=reward]').count(),0)
  await click('again')
  await lose()
  await p.evaluate(()=>window.nextAd='rewarded')
  await click('reward')
  await p.waitForFunction(()=>mode==='ready')
  await p.evaluate(()=>fire('reward','rewarded'))
  assert.ok(await p.evaluate(()=>assisted&&rescue===null))
  await lose()
  assert.equal(await p.locator('[data-cmd=reward]').count(),0)
  console.log('PASS save, resume, 4 gold stamps, 12 tracks, 21 effects, ad failure and opt-in rescue')
  await p.close()
  for(const [w,h,type] of [[1280,720,'desktop'],[600,600,'desktop'],[320,568,'mobile'],[740,360,'mobile'],[480,830,'desktop'],[1024,768,'tablet']]){
    const a=await scene(w,h,type,'fr',false),page=a.p
    assert.equal(await page.evaluate(()=>profile.language),'en')
    console.log('layout',w,h,await a.views())
    await a.shot('home-'+w)
    await a.click('stage0')
    await a.shot('ready-'+w)
    if(type==='desktop'){await page.keyboard.down('ArrowLeft');await page.waitForTimeout(240);await page.keyboard.up('ArrowLeft')}
    else await page.touchscreen.tap(w*.38,h*.85)
    await page.waitForFunction(()=>run.tick>=10)
    assert.ok(await page.evaluate(()=>recordPlayer.audio==null&&sound.bus.gain.value===0))
    await page.evaluate(()=>fire('pause',true))
    await page.setViewportSize({width:h,height:w})
    await page.evaluate(()=>fire('pause',false))
    await a.click('resume')
    await page.waitForFunction(()=>mode==='playing')
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('PASS portrait / square / landscape / keyboard / touch / rotation')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
