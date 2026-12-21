/* Nothing in the game starts until the host is ready. */
const flightWeb = {
  key:'pivotlings_v1', version:'0.8.0-web', saved:{}, paused:false, muted:false, touch:false, lang:'en',
  started:false, storageRead:false, background:document.hidden,
  sync(){ if(this.started) syncPlatform() },
  get blocked(){return this.paused||this.background||document.hidden},
  async load(){
    const values=await bridge.storage.get([this.key])
    const v=values[0]
    const profile=v==null?{}:typeof v==='string'?JSON.parse(v):v
    if(!profile||typeof profile!=='object'||Array.isArray(profile))throw Error('save')
    this.saved=profile
    this.storageRead=true
  }
}
function attach(tag,props){
  return new Promise((ok,fail)=>{
    const el=Object.assign(document.createElement(tag),props,{onload:ok,onerror:fail})
    document.head.append(el)
  })
}
async function bootPivotlings(){
  bridge.gameVersion=flightWeb.version
  await bridge.initialize()
  const pg=flightWeb
  const report=n=>bridge.setGameLoadingProgress(n)
  report(0)
  pg.lang=String(bridge.platform.language).split(/[-_]/)[0].toLowerCase()==='tr'?'tr':'en'
  document.documentElement.lang=pg.lang
  pg.touch=['mobile','tablet'].includes(bridge.device.type)
  pg.muted=bridge.platform.isAudioEnabled===false
  bridge.platform.on(bridge.EVENT_NAME.AUDIO_STATE_CHANGED,enabled=>{pg.muted=!enabled;pg.sync()})
  bridge.platform.on(bridge.EVENT_NAME.PAUSE_STATE_CHANGED,paused=>{pg.paused=paused;pg.sync()})
  const save=pg.load().catch(()=>{pg.storageRead=false})
  document.body.innerHTML='<div id="safe"></div><canvas id="stage" tabindex="0" role="application"></canvas><main id="deck"></main><output id="toast" aria-live="polite"></output>'
  document.getElementById('deck').inert=true
  const screenReady=attach('link',{rel:'stylesheet',href:'style.css'}).then(()=>Promise.all([document.fonts.load('600 18px Fredoka'),document.fonts.load('24px Lilita')]))
  const art=new Image()
  art.src='islands.webp'
  await Promise.all([attach('script',{src:'vendor/planck.min.js'}),save,screenReady,art.decode()])
  report(62)
  await attach('script',{src:'pivotlings.js'})
  report(93)
  await Promise.all([plate.decode(),loadSounds()])
  pg.started=true
  init()
  syncPlatform()
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  document.getElementById('deck').inert=pg.paused||document.hidden
  report(100)
  bridge.platform.sendMessage('game_ready')
  if(!pg.storageRead)toast(profile.language==='tr'?'Kayıt okunamadı. Eski kayıt korunuyor.':'Save unavailable. Previous progress is protected.')
}
bootPivotlings().catch(()=>{
  const retry=document.createElement('button')
  retry.id='retry'
  retry.textContent=flightWeb.lang==='tr'?'Bağlantıyı kontrol et ve tekrar dene':'Check your connection and try again'
  retry.onclick=()=>location.reload()
  document.body.replaceChildren(retry)
})
