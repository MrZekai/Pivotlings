const assert=require('node:assert/strict')
const fs=require('node:fs')
module.exports=async function testBoot(scene,errors,root){
  function open(fault,folder=root){
    return scene(392,839,'mobile','tr',true,null,folder,fault)
  }
  async function refocus(p){
    await p.evaluate(()=>{
      for(const type of ['blur','pagehide','pageshow','focus'])dispatchEvent(new Event(type))
      document.dispatchEvent(new Event('visibilitychange'))
      fire('pause',true);fire('audio',false);fire('pause',false);fire('audio',true)
    })
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  }
  function absent(name,route,path){
    if(name==='audio/tap.mp3')return route.abort('failed')
    return route.fulfill({path})
  }
  if(process.env.OLD_BUILD){
    const capture=[]
    const old=await open({intercept:absent,retry:true,capture},process.env.OLD_BUILD)
    await refocus(old.p)
    assert.ok(capture.some(line=>line.includes('inert')&&line.includes('syncPlatform')),capture.join(' | '))
    console.log('Reproduced 0.8.0 with a missing tap sound and tab changes',capture[0].split('\n').slice(0,3))
    await old.p.close()
    if(process.env.BOOTCHECK==='baseline')return
  }
  async function checkControls(a){
    const {p}=a
    await refocus(p)
    assert.deepEqual(await p.evaluate(()=>[bridge.gameVersion,flightWeb.started,document.querySelector('#deck').inert,
      plate===flightWeb.art,plate.naturalWidth>0]),['0.8.1-web',true,false,true,true])
    await a.click('stage0')
    await p.touchscreen.tap(155,717)
    await p.waitForFunction(()=>mode==='playing'&&run.tick>2&&sound.ctx)
    assert.deepEqual(await p.evaluate(()=>calls.filter(v=>v[0]==='entry_step').map(v=>[v[1].step,v[1].game_version])),
      [['home','0.8.1-web'],['controls','0.8.1-web']])
  }
  const missing=await open({intercept:absent})
  await checkControls(missing)
  await missing.p.waitForFunction(()=>sound.bank.size===20)
  assert.equal(await missing.p.evaluate(()=>sound.bank.has('tap')),false)
  await missing.p.close()
  console.log('PASS missing effect does not block the flight, 20 other effects decoded')
  let release,late=false
  const wait=new Promise(resolve=>{release=resolve})
  const delay=await open({async intercept(name,route,path){
    if(name==='audio/tap.mp3'){late=true;await wait}
    return route.fulfill({path})
  }})
  try{
    await checkControls(delay)
    assert.ok(late)
    assert.equal(await delay.p.evaluate(()=>sound.bank.has('tap')),false)
    await delay.p.evaluate(()=>fire('audio',false))
  }finally{release()}
  await delay.p.waitForFunction(()=>sound.bank.size===21)
  assert.equal(await delay.p.evaluate(()=>sound.bus.gain.value),0)
  await delay.p.evaluate(()=>{fire('audio',true);fire('pause',true)})
  assert.deepEqual(await delay.p.evaluate(()=>[mode,$('deck').inert]),['paused',true])
  await delay.p.evaluate(()=>fire('pause',false))
  assert.equal(await delay.p.evaluate(()=>$('deck').inert),false)
  await delay.p.close()
  console.log('PASS delayed sound after gesture, mute and host pause')
  let ticks=0
  const temp=await open({intercept(name,route,path){
    if(name==='audio/tap.mp3'&&++ticks===1)return route.fulfill({status:503})
    if(name.endsWith('.ttf'))return route.abort('failed')
    return route.fulfill({path})
  }})
  await checkControls(temp)
  await temp.p.waitForFunction(()=>sound.bank.size===21)
  assert.equal(ticks,2)
  await temp.p.close()
  console.log('PASS lost font and transient audio error, exactly one retry')
  for(const phase of ['assets','script','screen']){
    const fault={retry:true,intercept(name,route,path){
      if(fault.retry){
        if(phase==='assets'&&name==='islands.webp'||phase==='script'&&name==='pivotlings.js')return route.abort('failed')
        if(phase==='screen'&&name==='pivotlings.js')
          return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(path,'utf8')+"\ninit=()=>{throw Error('test failure')}"})
      }
      return route.fulfill({path})
    }}
    const a=await open(fault)
    await refocus(a.p)
    assert.deepEqual(await a.p.evaluate(()=>[flightWeb.started,!!document.querySelector('#retry'),
      calls.filter(v=>v[0]==='boot_issue').map(v=>v[1].phase),calls.some(v=>v[0]==='write')]),[false,true,[phase],false])
    fault.retry=false
    await a.p.locator('#retry').click()
    await a.p.waitForFunction(()=>window.calls?.some(c=>c[0]==='game_ready'))
    assert.equal(await a.p.evaluate(()=>calls.filter(c=>c[0]==='game_ready').length),1)
    await checkControls(a)
    await a.p.close()
    console.log('PASS protected retry + successful reload after fault:',phase)
  }
  assert.deepEqual(errors,[])
}
