/* Bridge-only persistence and host lifecycle. The laboratory's raw input recorder
   and Android backup are intentionally outside the web bundle. */
const version=flightWeb.version,$=id=>document.getElementById(id)
const profile=Object.assign({
  version, stages:[], best:0,combo:0,helped:0,saves:0,attempts:[],runs:0,sound:true,
  suspended:null,trials:0,unlocked:0,voices:true,music:true,delivered:[],postalAttempts:[],
  partial:[],archive:[],express:null,goldBest:0,worldBests:[0,0,0,0],recentDisc:0,lastLossOffer:false,
  practiceBests:{},variants:{},favorites:[],language:flightWeb.lang
},flightWeb.saved)
for(const key of ['attempts','delivered','postalAttempts']){
  while(profile[key].length<stages.length)profile[key].push(key==='delivered'?false:0)
}
if(!['en','tr'].includes(profile.language))profile.language='en'
function buzz(){} // native haptics belong to the Android edition
function number(n){return Math.round(n*100)/100}
const writes={last:JSON.stringify(profile),pending:null,running:false}
async function sendSave(){
  if(writes.running||!flightWeb.storageRead)return
  writes.running=true
  try{
    while(writes.pending!=null){
      const value=writes.pending
      writes.pending=null
      if(value===writes.last)continue
      try{
        await bridge.storage.set([flightWeb.key],[value])
        writes.last=value
      }catch{
        writes.pending??=value
        toast(profile.language==='tr'?'Kayıt bekliyor.':'Save pending.')
        break
      }
    }
  }finally{writes.running=false}
}
function commit(){
  if(!flightWeb.storageRead)return
  profile.version=version
  writes.pending=JSON.stringify(profile)
  sendSave()
}
function syncPlatform(){
  const deck=$('deck')
  if(!flightWeb.started||!deck)return
  if(flightWeb.blocked){
    release()
    if(mode==='playing')pause(true)
    lab.stats()
  }
  prev=performance.now()
  lag=0
  // An unfocused but visible iframe must be able to receive the next tap.
  deck.inert=flightWeb.paused||document.hidden
  sound.sync()
  recordPlayer.sync()
}
function wakeFrame(){
  if(!flightWeb.started||!flightWeb.background||document.hidden||flightWeb.paused)return
  flightWeb.background=false
  syncPlatform()
}
window.addEventListener('pointerdown',wakeFrame,true)
window.addEventListener('keydown',wakeFrame,true)
document.addEventListener('contextmenu',e=>e.preventDefault())
for(const type of ['pagehide','pageshow','visibilitychange','blur','focus']){
  const target=type==='visibilitychange'?document:window
  target.addEventListener(type,()=>{
    flightWeb.background=type==='pagehide'||type==='blur'||document.hidden
    if(!flightWeb.started)return
    syncPlatform()
    if(flightWeb.background)sendSave()
  })
}
function shareAllowed(){
  return !!bridge.social?.isShareSupported && bridge.platform.isExternalLinksAllowed===true
}
function sendChallenge(){
  if(!shareAllowed())return
  const fail=()=>toast(profile.language==='tr'?'Paylaşım açılamadı.':'Sharing unavailable.')
  try{
    lab.event('share')
    Promise.resolve(bridge.social.share(profile.language==='tr'?'skor':'score')).catch(fail)
  }catch{fail()}
}
const ads={busy:false,active:null}
// Decide once per result. Repainting, declining, or retrying never creates a new offer.
function settleLoss(){
  task.rescueOffer=!!(run.lost&&rescue&&!assisted&&!task.offered&&
    !profile.lastLossOffer&&bridge.advertisement.isRewardedSupported)
  profile.lastLossOffer=task.rescueOffer
}
function canRescue(){
  return !!(mode==='over'&&task.rescueOffer&&run.lost&&rescue&&!assisted&&!task.offered&&bridge.advertisement.isRewardedSupported)
}
function offerBreak(){
  return !assisted&&task.stage>=2&&bridge.advertisement.isInterstitialSupported
}
function finishAd(flow,state){
  if(!flow||flow!==ads.active)return
  clearTimeout(flow.timer)
  ads.active=null
  ads.busy=false
  if(flow.kind==='reward'){
    if(state==='rewarded'&&!assisted&&rescue&&profile.runs===flow.run)revive()
    else{task.rescueMissed=true;page('over')}
  }else if(flow.next==='again')prepare(-1)
  else if(flow.next==='album')page('album')
  else requestStage(Number(flow.next.slice(5)))
  sound.mute(false)
  syncPlatform()
}
function adEvent(kind,state){
  const flow=ads.active
  if(!flow||flow.kind!==kind)return
  if(state==='opened'){clearTimeout(flow.timer);flow.opened=true
    if(flow.next==='stage3'&&kind==='inter'&&task.stage===2&&duet.active())duet.interrupted=true
  }
  else if(state==='closed'||state==='failed'||state==='rewarded')finishAd(flow,state)
}
function bindAds(){
  bridge.advertisement.on(bridge.EVENT_NAME.REWARDED_STATE_CHANGED,s=>adEvent('reward',s))
  bridge.advertisement.on(bridge.EVENT_NAME.INTERSTITIAL_STATE_CHANGED,s=>adEvent('inter',s))
}
function beginAd(kind,next){
  if(ads.busy||flightWeb.blocked)return false
  if(kind==='reward'){
    if(!canRescue())return false
    task.offered=true
  }else if(next==='again'){
    if(mode!=='over'||assisted||task.offered||task.stage!==-1||!bridge.advertisement.isInterstitialSupported)return false
  }else if(mode!=='won'||!task.breakOffer)return false
  const flow=ads.active={kind,next,run:profile.runs}
  ads.busy=true
  release()
  sound.sync()
  page('adWait')
  // Only an unanswered request is timed out. The host owns the frequency cap.
  const failed=()=>{if(!flow.opened)finishAd(flow,'failed')}
  flow.timer=setTimeout(failed,9000)
  try{
    const show=kind==='reward'?bridge.advertisement.showRewarded('rescue'):
      bridge.advertisement.showInterstitial(next==='again'?'endless_retry':'next_flight')
    Promise.resolve(show).then(ok=>{if(ok===false)failed()},failed)
  }catch{failed()}
  return true
}
function sendMetric(name,values){
  try{bridge.analytics?.send(name,{...values,game_version:version})}catch{}
}
// Ephemeral, per Bridge session. A result click is separate from the first input in flight four.
const duet={
  since:null, sent:new Set(), interrupted:false,
  active(){return this.since!==null && performance.now()-this.since<=600000},
  firstWin(){
    this.since=performance.now()
    this.mark('first_win')
  },
  mark(step){
    if(!this.active()||this.sent.has(step))return
    this.sent.add(step)
    sendMetric('duet_step',{step,interrupted:this.interrupted,within_10s:performance.now()-this.since<=10000})
  }
}
const lab={
  window:[],activeMs:0,first:0,previous:false,
  event(name,value,next){
    const level=task.stage+1,info={level:String(level||'endless'),world:level?String(1+Math.floor((level-1)/3)):'endless'}
    const stage={level_id:level||'endless'}
    if(name==='page'&&next==='ready'&&!this.seenReady){
      this.seenReady=true
      sendMetric('entry_step',{step:'controls',...stage})
    }else if(name==='start'){
      bridge.platform.sendMessage('level_started',info)
      this.progress={move:false,merge:false,save:false}
      if(this.lastEnd){
        const dt=performance.now()-this.lastEnd
        sendMetric('next_flight',{...stage,within_10s:dt<=10000,within_15s:dt<=15000,
          previous:this.lastLevel,previous_result:this.lastOutcome,same_level:this.lastLevel===stage.level_id})
      }
      if(level===4)duet.mark('start')
      this.lastEnd=0
    }else if(name==='finish'){
      bridge.platform.sendMessage(value==='won'?'level_completed':'level_failed',info)
      this.lastEnd=performance.now()
      this.lastLevel=stage.level_id
      this.lastOutcome=value
      if(level===3&&value==='won'&&firstPhoto)duet.firstWin()
      if(level===4&&value==='won'&&duet.sent.has('start'))duet.mark('complete')
      sendMetric('flight_summary',{...stage,outcome:value,assisted:!!assisted,
        first_clear:level>0&&value==='won'&&firstPhoto,offer:value==='fell'&&!!task.rescueOffer,
        duration_sec:Math.round(run.tick/60),merges:run.merges,saves:run.saves,max_combo:run.bestChain})
    }else if(name==='pickup'){
      sendMetric('letter_picked',{...stage,within_10s:run.tick<=600,attempt:Math.min(profile.attempts[0],3)})
    }else if(name==='pause'||name==='resume'){
      if(entered)bridge.platform.sendMessage(name==='pause'?'level_paused':'level_resumed',info)
    }else if(['move','merge','save'].includes(name)&&this.progress&&!this.progress[name]){
      this.progress[name]=true
      sendMetric('first_'+name,{...stage,at_ms:Math.round(run.tick*1000/60)})
    }else if(name==='gold')sendMetric('gold_stamp',{island:info.world,seconds:number(value/60)})
    else if(name==='rescue'||name==='share')sendMetric(name==='rescue'?'rescue_used':'share_requested',stage)
  },
  stats(){this.previous=false},
  frame(ms){
    if(mode!=='playing'||flightWeb.blocked||ads.busy){this.stats();return}
    if(!this.previous){this.previous=true;return}
    if(ms<=0)return
    if(!this.window.length)this.first=performance.now()-ms
    this.window.push(ms)
    this.activeMs+=ms
    if(this.activeMs<30000)return
    const frames=this.window.sort((a,b)=>a-b),n=frames.length
    const pct=p=>number(frames[Math.ceil(n*p)-1])
    const data={game_version:version,target_fps:60,window_ms:Math.round(performance.now()-this.first),
      active_ms:Math.round(this.activeMs),frame_count:n,fps_avg:number(1000*n/this.activeMs),
      fps_p10:number(1000/frames[n-Math.ceil(n*.1)]),frame_time_p50_ms:pct(.50),
      frame_time_p95_ms:pct(.95),frame_time_p99_ms:pct(.99),frame_time_max_ms:pct(1)}
    for(const n of [50,100,250,500,1000])data['frames_over_'+n+'ms']=frames.filter(f=>f>n).length
    sendMetric('performance_sample',data)
    this.window=[]
    this.activeMs=0
  }
}
