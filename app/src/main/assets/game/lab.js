/* Offline TestLab v1. Chronological game actions only, no external analytics transport. */
const version='0.7.0', $=id=>document.getElementById(id)
const device=window.Device
function readJSON(data,fallback){try{return JSON.parse(data)??fallback}catch{return fallback}}
function localRead(k){try{return localStorage.getItem('pv3.'+k)}catch{return null}}
function localPut(k,v){try{localStorage.setItem('pv3.'+k,v);return true}catch{return false}}
function signalAd(command){
 if(!device?.showAd)return false
 try{device.showAd(command);return true}catch{return false}
}
function number(v){return Math.round(v*100)/100}
function tidy(v){return typeof v==='number'?number(v):v}
function buzz(t){if(profile.haptic)try{device?.buzz(t)}catch{}}
let warningSave=false
let rawSave=readJSON(localRead('career'),{})
try{
 const nativeSave=readJSON(device?.load(),{})
 if((nativeSave.time||0)>(rawSave.time||0))rawSave=nativeSave
}catch{}
const profile=Object.assign({version,stages:[],best:0,combo:0,helped:0,saves:0,attempts:[0,0,0],
  runs:0,sound:true,haptic:true,suspended:null,trials:0,lastAd:0,stageSelect:0,unlocked:0,voices:true,music:true,
  delivered:[false,false,false],postalAttempts:[0,0,0],partial:[],archive:[],express:null,goldBest:0},rawSave)
for(const key of ['attempts','delivered','postalAttempts']){
 while(profile[key].length<stages.length)profile[key].push(key==='delivered'?false:0)
}
profile.worldBests??=[profile.goldBest||0,0,0,0]
profile.recentDisc??=0
profile.breakWins??=0
profile.practiceBests??={}
profile.variants??={}
profile.favorites??=[]
profile.language??=rawSave.version||navigator.language.toLowerCase().startsWith('tr')?'tr':'en'
// Keep the original three postcards and unlocked stops when upgrading.
if(rawSave.version==='0.3.0'){
 profile.archive=profile.stages.map(p=>p?.postcard||null)
 if(profile.suspended?.task?.stage>=0){
  const v=profile.suspended
  v.arena.route=v.task.stage
  v.arena.defences=v.arena.saves||0
  v.arena.picked=v.task.stage===0?Math.max(1,v.arena.tick):0
  v.task.lastGood=-1;v.task.held=0;v.task.uid=0;v.task.carry=0
 }
}
function commit(){
 profile.time=Date.now();profile.version=version
 const value=JSON.stringify(profile)
 let ok=localPut('career',value)
 try{if(device){device.save(value);ok=true}}catch{}
 warningSave=!ok
}
let labInfo={}
try{labInfo=readJSON(device?.info(),{})}catch{}
// Report observable events only. A second start is not a D1 retention measurement.
function milestones(rows){
 const ix=rows.findIndex(e=>e[3]==='start'&&e[4]===1)
 const first=ix<0?null:rows[ix], same=first?rows.slice(ix+1).filter(e=>e[0]===first[0]):[]
 const second=same.findIndex(e=>e[3]==='start'&&e[4]===2)
 const firstPart=second<0?same:same.slice(0,second)
 const ended=firstPart.find(e=>e[3]==='finish'),move=firstPart.find(e=>e[3]==='move'),merge=firstPart.find(e=>e[3]==='merge')
 const w=rows.findIndex(e=>e[3]==='warn')
 const end=w<0?null:rows.slice(w+1).find(e=>e[0]===rows[w][0]&&['finish','fall','abandon','balance','start','warn'].includes(e[3]))
 const solved=end&&['balance','fall'].includes(end[3])&&end[4]===rows[w][4]
 const response=solved?(end[3]==='balance'?end[6]:end[7]):-1
 return {firstRunInLog:!!first,firstStartMs:first?.[1]??null,moveAfterStartMs:move?move[1]-first[1]:null,
  firstMergeTick:merge?.[2]??null,firstRunResult:ended?.[4]??null,secondStartSameLaunch:first?second>=0:null,
  delayAfterFinishMs:ended&&second>=0?same[second][1]-ended[1]:null,
  firstAlarmInLog:w<0?null:{side:rows[w][4],tick:rows[w][2],result:solved?end[3]:'unknown',
   responseGameMs:response<0?null:Math.round(response*1000/60)}}
}
const lab={
 active:localRead('record')!=='0',session:Date.now(),anchor:performance.now(),
 pages:readJSON(localRead('pages'),[]),list:[],bytes:0,frames:[],start:0,lastFlush:0,overflow:0,
 seq:0,lastP:null,drop:0,max:0,jank:0,opened:0,dirty:false,
 event(type,...args){
   if(!this.active)return
   const tick=typeof run!=='undefined'&&run?run.tick:0
   const row=[Math.round(performance.now()-this.anchor),tick,type,...args.map(tidy)]
   this.list.push(row);this.bytes+=JSON.stringify(row).length+1;this.dirty=true
   if(this.bytes>=38000)this.flush(true)
 },
 flush(seal=false){
   if(!this.active||!this.list.length||!this.dirty&&!seal)return
   const id=this.session+'-'+this.seq, key='log.'+id
   const payload=JSON.stringify({id,session:this.session,events:this.list})
   if(!this.pages.includes(id))this.pages.push(id)
   while(this.pages.length>40){
     try{localStorage.removeItem('pv3.log.'+this.pages.shift());this.overflow++}catch{break}
   }
   if(!localPut(key,payload)){
     if(this.pages.length>1){
       try{localStorage.removeItem('pv3.log.'+this.pages.shift());this.overflow++}catch{}
     }
     if(!localPut(key,payload)){this.drop++;return}
   }
   localPut('pages',JSON.stringify(this.pages));this.dirty=false
   if(seal){this.list=[];this.seq++;this.bytes=0}
 },
 frame(ms){
  if(!this.active||mode!=='playing'||ms<1)return
  this.frames.push(ms);if(ms>50)this.jank++
  if(ms>this.max)this.max=ms
  if(this.frames.length>=120)this.stats()
 },
 stats(){
  const v=this.frames
  if(!v.length)return
  const sum=v.reduce((x,y)=>x+y,0);v.sort((a,b)=>a-b)
  this.event('perf',v.length,1000*v.length/sum,v[Math.ceil(v.length*.95)-1],this.max,this.jank)
  this.frames=[];this.jank=0;this.max=0
 },
 trace(m){
   if(!this.active)return
   const p=Math.round(m.target*1000)
   if(this.lastP!==p){this.event('p',p);this.lastP=p}
   if(m.tick%60===0){
    const ed=m.edges.find(e=>e.time>0)
    this.event('state',m.score,m.p,m.load,m.a*180/Math.PI,m.balls.length,m.merges,m.saves,m.bestChain,
     ed?ed.side:0,ed?.time||0,task.held,task.reason)
   }
   if(m.tick%180===0)this.flush()
 },
 point(kind,e){
  if(!this.active)return
  const r=canvas.getBoundingClientRect()
  this.event(kind,Math.round((e.clientX-r.left)/r.width*1000),Math.round((e.clientY-r.top)/r.height*1000),e.pointerType)
 },
 data(){
  this.stats();this.flush()
  const pages=this.pages.map(id=>readJSON(localRead('log.'+id),null)).filter(Boolean)
  const total=pages.reduce((n,p)=>n+p.events.length,0)
  const observations=milestones(pages.flatMap(p=>p.events.map(e=>[p.session,...e])))
  const post=pages.flatMap(p=>p.events.filter(e=>e[2]==='runReport').map(e=>e[3])).slice(-12)
  const songs=pages.flatMap(p=>p.events.filter(e=>['listen','myTune','melody','musicError','musicFallback'].includes(e[2])).map(e=>e.slice(2))).slice(-15)
  return {post,songs,observations,format:'Pivotlings TestLab 1',version,generated:new Date().toISOString(),device:labInfo,
    viewport:[innerWidth,innerHeight,number(devicePixelRatio)],pages,rows:total,
    storage:{oldPagesDiscardedThisSession:this.overflow,persistFailures:this.drop,recording:this.active},
    career:{goldTicks:profile.goldBest,delivered:profile.delivered,partial:profile.partial,postalAttempts:profile.postalAttempts,cleared:profile.unlocked,attempts:profile.attempts,runs:profile.runs,best:profile.best,combo:profile.combo,assisted:profile.helped},
    schema:{row:'ms since app launch, tick at 60Hz, event, values...',p:'target x * 1000, recorded when changed each physics tick',
      down:'x and y in thousandths of screen, pointer type',up:'x and y in thousandths of screen, pointer type',
      perf:'frames, fps, p95 ms, max ms, frames >50ms',state:'score, pivot, load, angle°, balls, merges, saves, max combo, alarm side and ticks, alignment ticks and reason',
      start:'run number, stage (0 endless), seed, attempt',finish:'result, score, merges, saves, top combo, assisted, duration seconds',warn:'side, pivot, settle ticks',balance:'side, alarm ticks, first input tick, steady, needed',
      fall:'side, pivot, target, response, steady, needed, hold',merge:'result tier, combo, points, x, y',drop:'kind, x, y'}}
 },
 report(full=false){
  const d=this.data();if(full)return JSON.stringify(d)
  const events=d.pages.flatMap(p=>p.events.map(e=>[p.session,...e]))
  const count=type=>events.filter(e=>e[3]===type).length
  const perfs=events.filter(e=>e[3]==='perf')
  const sessionRows=events.filter(e=>e[0]===this.session)
  const losses=events.filter(e=>e[3]==='fall').slice(-5)
  const max=3450
  const last=events.slice(-5000);let n=0,i=last.length
  while(i>0&&n+JSON.stringify(last[i-1]).length+1<=max)n+=JSON.stringify(last[--i]).length+1
  const recent=last.slice(i)
  const stats={total:events.length,thisLaunch:sessionRows.length,starts:count('start'),finishes:count('finish'),
    achievements:count('align'),losses:count('fall'),merges:count('merge'),alarms:count('warn'),solved:count('balance'),rebounds:count('save'),
    adShows:count('adShown'),jank:perfs.reduce((a,e)=>a+e[8],0),errors:count('error'),lastLosses:losses}
  const recentEnds=events.filter(e=>['start','finish','error','rewardResult','resume','restore','goal','note','pickup','practice','gag'].includes(e[3])).slice(-18)
  const only=type=>sessionRows.filter(row=>row[3]===type)
  const recentErrors=events.filter(row=>row[3]==='error').slice(-5)
  const adEvents=sessionRows.filter(e=>['ads','admode','adCheck','adSkip','adLocal','adStart','adShown','adResult','rewardReady','interReady','banner','rescue','adError'].includes(e[3])).slice(-20)
  const perf=only('perf')
  const frames=perf.reduce((s,r)=>s+r[4],0)
  const time=perf.reduce((s,r)=>s+(r[5]?r[4]/r[5]:0),0)
  const speed={frames,fps:time?number(frames/time):null,slow:perf.reduce((s,r)=>s+r[8],0),
    recent:perf.slice(-4).map(r=>r.slice(4)),density:number(dpr),tiers:only('quality').map(r=>r.slice(4))}
  const share=sessionRows.filter(e=>['shareOpen','shareStart','shareResult','shareSaved'].includes(e[3])).slice(-12)
  const current={speed,share,errors:only('error').length,shown:only('adShown').length,local:only('adLocal').length,
    rescues:only('rescue').length,ads:ads.mode,adState:ads.state,completed:profile.breakWins,
    starts:only('start').length,goals:only('goal').length,falls:only('fall').length,
    balance:only('balanceNote').slice(-8),fails:only('fall').slice(-3)}
  const meta={...d,current,recentErrors,adEvents,stats,recentEnds,rowsIncluded:recent.length,pages:undefined,schema:{...d.schema,row:'launchEpochMs, '+d.schema.row}}
  const now=type=>sessionRows.filter(e=>e[3]===type).length
  const head='Bu açılış · '+now('start')+' başlangıç · '+now('goal')+' teslimat · '+now('fall')+' düşüş · '+now('ringLost')+' halka kaybı · '+now('gag')+' final izlendi'
  return 'PIVOTLINGS / TESTLAB '+version+'\n'+head+'\n'+JSON.stringify(meta)+'\n'+recent.map(e=>JSON.stringify(e)).join('\n')
 },
 async copy(){
  this.event('copy');const v=this.report()
  if(device){try{device.copy(v);return}catch{}}
  try{await navigator.clipboard.writeText(v);toast('Rapor kopyalandı')}catch{const t=$('manual');t.hidden=false;t.value=v;t.focus();t.select();toast('Metni seçip kopyala')}
 },
 file(){
  this.event('export');const v=this.report(true)
  if(device){device.exportLog(v);return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([v],{type:'application/json'}));a.download='Pivotlings-Lab.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 },
 record(){
  if(this.active){this.stats();this.event('record',false);this.flush(true);this.active=false}
  else {this.active=true;this.lastP=null;this.event('record',true);this.flush()}
  localPut('record',this.active?'1':'0')
 },
 clear(){
  try{for(const id of this.pages)localStorage.removeItem('pv3.log.'+id);localPut('pages','[]')}catch{}
  this.seq++;this.pages=[];this.list=[];this.frames=[];this.lastP=null;this.dirty=false;this.bytes=this.max=this.jank=this.overflow=this.drop=0
 }
}
window.addEventListener('error',e=>{lab.event('error',String(e.message).slice(0,200),e.lineno,e.colno,(e.filename||'').split('/').pop().slice(0,40));lab.flush()})
window.addEventListener('unhandledrejection',e=>{lab.event('error',String(e.reason).slice(0,200));lab.flush()})
