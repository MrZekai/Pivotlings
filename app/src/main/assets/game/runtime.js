const sound=new Sound(),keys=new Set()
let touch=matchMedia('(pointer:coarse)').matches,mode='home',run,record=profile.best
let task=newTask(-1),firstPhoto=false,assisted=false,rescue=null,lossHint='',entered=false
sound.enabled=profile.sound
let particles=[],pops=[],shake=0,spike=0,prev=0,lag=0,mouseArmed=false,drag=null,anchor=null
let resumeMode='playing',entryBest=record,mouseX=null,baseS=1,zoom=1
function armMouse(){
 mouseArmed=true
 anchor=mouseX===null?null:{x:mouseX,p:run.target}
}
function camera(dt=0){
 if(!run||run.lost)return
 let top=0
 const next=run.spawnPoint(true)
 for(const o of run.balls){
   const p=o.b.getPosition()
   top=Math.max(top,-p.y+o.r*1.38)
 }
 top=Math.max(top,-next.y+R[next.k]*1.3+.045)
 const safe=H*(phone?.564:.60)+1.93*baseS
 const clearance=H*(phone?.226:task.stage<0?.145:.216)
 const fit=clamp((safe-clearance)/((top+1.93)*baseS),.22,1)
 if(mode==='ready'||dt===0)zoom=fit
 else zoom=mix(zoom,fit,1-Math.exp(-dt*(fit<zoom?11:.36)))
 S=baseS*zoom;Y=safe-1.93*S
}
function notify(e,z){
 sound.event(e,z)
 if(e==='pickup'){
  stampBurst={at:clock,x:z.x,dest:43,k:-1};sound.rustle(2500,.27,.39)
  callPilot('joy','hey',true);lab.event('pickup',z.x);buzz(14)
 }
 if(e==='practice'){lab.event('practice',z.side);callPilot('panic','oh',true)}
 if(e==='merge'&&z.chain>1){
  callPilot('joy',z.chain>2?'laugh':'yes')
  if(z.chain>=3&&clock-rollAt>1.3)rollAt=clock
 }
 if(e==='merge'){lab.event('merge',z.k,z.chain,z.pts,z.x,z.y);if(z.chain>1)buzz(14)}
 if(e==='drop')lab.event('drop',z.k,z.x,z.y)
 if(e==='warn'&&z.n===1){lab.event('warn',z.side,z.start,z.needed);buzz(22);callPilot('panic','gasp')}
 if(e==='balance')lab.event('balance',z.side,z.step,z.response,z.steady,z.needed)
 if(e==='save'){lab.event('save',z.side,z.pts);buzz(25);profile.saves++;callPilot('joy','laugh',true)}
 if(e==='fall'){
   lab.event('fall',z.side,z.p,z.target,z.response,z.steady,z.needed,z.held)
   const side=z.side<0?'sola':'sağa'
   lossHint=z.held?'Doğru yöndeydin! Biraz daha erken dur.':z.target*z.side<.3?'Uç kızarınca '+side+' kaydır ve dur.':z.target*z.side<2.59?'Biraz daha '+side+' git. Kırmızı hedefte dur.':'Kırmızı hedefte parmağını sabit tut.'
   profile.suspended=null;commit();buzz(48)
 }
 if(e==='merge'||e==='save'){
   lastMark=clock
   if(run.score>record)record=run.score
 }
 if(e==='merge'){
   const k=Math.min(z.k,skins.length-1)
   // Sum rapid local cascades so the large floating numbers never hide the next score.
   let pts=z.pts
   const radius=clamp(72/S,1.8,3.8)
   for(let j=pops.length-1;j>=0;j--){
     const prev=pops[j]
     if(clock-prev.t<.34&&Math.abs(z.x-prev.x)<radius&&Math.abs(z.y-.55-prev.y)<radius*.82){
       pts+=prev.pts
       pops.splice(j,1)
     }
   }
   pops.push({x:z.x,y:z.y-.55,t:clock,pts,txt:'+'+pts,n:z.chain})
   shake=.024+z.chain*.009
   for(let j=0;j<([22,13,7][quality]+z.chain*2);j++){
     const a=T*(j+Math.random()*.7)/25,v=1.6+Math.random()*4.6
     particles.push({x:z.x,y:z.y,dx:Math.sin(a)*v,dy:Math.cos(a)*v-1.6,
       t:clock,life:.46+.46*Math.random(),r:.038+Math.random()*.097,
       color:[white,'#ffec80',skins[k][1],skins[k][0]][j%4],type:j%3})
   }
 }
 if(e==='save'){
   banner={time:clock,side:z.side};spike=reduceMotion?0:.08
   for(let j=0;j<10;j++){
     const a=T*(j+.5)/10
     particles.push({x:run.p,y:.97,dx:Math.sin(a)*2.65,dy:Math.cos(a)*1.32-1.6,
       t:clock,life:.44,r:j%2?.091:.132,color:j%2?white:'#ffdf52',type:j%2?0:2})
   }
 }
 if(e==='warn')shake=z.n>70?.044:.025
 if(e==='fall'){shake=.105;sound.rolling(0);callPilot('panic','bruh',true)}
 if(e==='over')finishRun(false)
}
const safeRegion=document.getElementById('safe')
let insetX=0,insetY=0,cachedIsland=-5
// Only drawing density and cosmetic detail change. Simulation, touch coordinates and replay sampling stay fixed.
let quality=0,frameBudget=[]
function trackCost(ms){
 if(mode!=='playing'||!phone||ms<1||ms>=500||ads.background)return
 frameBudget.push(ms)
 if(frameBudget.length<36)return
 const elapsed=frameBudget.reduce((a,b)=>a+b,0)
 const slow=frameBudget.filter(v=>v>35).length
 const rate=36000/elapsed
 frameBudget=[]
 if(quality<2&&(slow>=10||rate<29)){
   quality++
   lab.event('quality',quality,rate,slow)
   resize(true)
 }
}
function resize(force=false){
 const box=safeRegion.getBoundingClientRect()
 if(box.width<1||box.height<1||innerWidth<1||innerHeight<1)return
 if(force!==true&&sky?.width&&sky?.height&&W===box.width&&H===box.height&&insetX===box.left&&insetY===box.top&&
    canvas.width===Math.round(innerWidth*dpr)&&canvas.height===Math.round(innerHeight*dpr))return
 insetX=box.left;insetY=box.top
 W=box.width;H=box.height;phone=W/H<.93
 if(force!==true&&(drag||anchor))release()
 dpr=Math.min(devicePixelRatio||1,phone?[1.75,1.35,1][quality]:2,Math.sqrt(1800000/(innerWidth*innerHeight)))
 canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr)
 baseS=S=Math.min(W/(phone?13.30:13.97),H/10.25)
 Y=H*(phone?.564:.60)
 U=Math.min(W/1350,H/790)
 g=screen;g.setTransform(dpr,0,0,dpr,dpr*insetX,dpr*insetY)
 g.lineCap=g.lineJoin='round'
 cachedIsland=currentIsland();sky=makeLayer(W,H,dpr,backdrop)
 if(run){if(force!==true)camera();else{S=baseS*zoom;Y=H*(phone?.564:.60)+1.93*(baseS-S)}render();lab.event('viewport',W,H,dpr)}
}
function burst(){
 for(const p of particles){
   const t=clock-p.t,frac=t/p.life
   if(frac>1)continue
   const x=W/2+(p.x+p.dx*t)*S,y=Y+(p.y+p.dy*t+3.1*t*t)*S
   const r=p.r*S*(1-frac*.7)
   g.globalAlpha=clamp(2-2*frac,0,1)
   if(p.type===0)shine(x,y,r*1.6,p.color,t*4)
   if(p.type===1)dot(x,y,r*.79,p.color,white,r*.23)
   if(p.type===2)star(x,y,r,p.color,white,r*.23,t*5)
 }
 if(!run.edges.some(e=>e.time>0))for(const p of pops){
   const dt=clock-p.t,f=clamp(dt/.87,0,1)
   const size=Math.max(21,Math.min(49,S*.55))*(.91+.2*Math.sin(f*3))*(1+.1*Math.sin(f*11))
   g.globalAlpha=clamp((1-f)*3,0,1)
   const x=clamp(W/2+p.x*S,62,W-62),y=Math.max(H*.195,Y+(p.y-1.25*ease(f))*S)
   label(p.txt,x,y,size,p.n>1?'#ffe564':white,ink,size*.135)
 }
 g.globalAlpha=1
 if(spike>0)rect(0,0,W,H,0,'rgba(255,255,190,'+spike+')')
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
function render(){
 if(!W||!H||!canvas.width||!canvas.height||!sky?.width||!sky?.height)return
 hits=[]
 const island=currentIsland()
 if(cachedIsland!==island){cachedIsland=island;sky=makeLayer(W,H,dpr,backdrop)}
 g.drawImage(sky,-insetX,-insetY,innerWidth,innerHeight)
 worldDetails(island)
 if(sceneMode()&&(mode==='encore'||clock>=showAt)){theatre();return}
 if(['playing','ready','paused','over','won'].includes(mode))courier(run)
 for(let i=0;i<(quality===2?0:8);i++){
   const x=(.065+((i*.382+.18)%1)*.86)*W,y=(.243+.273*((i*.621)%1))*H
   shine(x,y,(Math.sin(i+clock*2.7)*3.1+4)*Math.max(.7,U),'#fffdf4dc')
 }
 g.save()
 if(shake>0&&!reduceMotion)g.translate(Math.sin(clock*158)*shake*S,Math.cos(clock*130)*shake*S*.58)
 if(!['playing','ready','paused','won','over','reward'].includes(mode)){
   if(mode==='home')homeArt()
   g.restore();return
 }
 launcher(run)
 stand(run);beam(run);actors(run);hint(run);burst()
 g.restore()
 hud(run)
}
function release(){
 keys.clear();drag=null;anchor=null;mouseArmed=false
}


function clearEffects(){
 reel.reset();frameBudget=[]
 rollAt=-10;stampBurst=null;actorCue={at:-5,type:''};lastCue=-10
 banner=null;shake=0;spike=0;particles=[];pops=[];lastMark=-3;high=false;prev=performance.now();lag=0;lab.lastP=null
}
function prepare(stage){
 if(stage<-1||stage>=stages.length)return
 if(entered&&!run.lost&&!task.finished){reportAttempt('abandon');lab.event('abandon',task.stage,run.score)}
 const def=stages[stage]
 task=newTask(stage);assisted=false;entered=false;rescue=null;lossHint=''
 run=new Arena(notify,def?.seed,stage)
 if(stage===2&&profile.partial.length===1){task.done=[...profile.partial];task.carry=1}
 record=entryBest=def?profile.stages[stage]?.best||0:profile.best
 firstPhoto=false;resumeMode='ready'
 clearEffects();camera();page('ready')
 profile.suspended=null;commit()
}
function start(){
 if(mode!=='ready')return
 if(!entered){
   profile.runs++;entered=true
   if(task.stage>=0){
    const chain=profile.express
    task.express=task.stage%3===0?0:chain?.next===task.stage&&!task.carry?chain.ticks:null
    profile.express=null
    profile.attempts[task.stage]++;profile.postalAttempts[task.stage]++
   }
   lab.event('start',profile.runs,task.stage+1,run.seed,task.stage<0?profile.trials+1:profile.attempts[task.stage])
   rememberSafe()
   if(ads.mode==='demo')signalAd('load')
 }
 mode='playing';prev=performance.now();lag=0
 sound.unlock();sound.mute(false);sound.rolling(0);sound.event('start')
 if(run.tick===0&&task.stage!==0)callPilot('joy','hey')
 saveSession()
}
function reportAttempt(outcome){
 if(!lab.active||!run)return
 lab.event('runReport',{run:profile.runs,route:task.stage+1,outcome,sec:number(run.tick/60),score:run.score,
   stamps:task.done.length,carry:task.carry??0,practice:!!run.rehearsed,defences:run.defences,
   assisted,held:task.held,reason:task.reason,...task.test})
}
function finishRun(win){
 if(!entered)return
 const i=task.stage,seconds=number(run.tick/60)
 entered=false;profile.suspended=null
 high=i<0&&run.score>entryBest
 if(i<0){
   if(assisted)profile.helped=Math.max(run.score,profile.helped)
   else {profile.best=Math.max(run.score,profile.best);profile.combo=Math.max(run.bestChain,profile.combo);profile.trials++}
 }else if(win){
   const b=profile.stages[i];firstPhoto=!profile.delivered[i]
   profile.delivered[i]=true;profile.recentDisc=i;zonePage=chapter(i)
   if(task.notes?.length){profile.variants[i]=task.notes;lab.event('melody',i+1,task.notes)}
   if(i===2)profile.partial=[]
   if(assisted)profile.practiceBests[i]=Math.max(profile.practiceBests[i]||0,run.score)
   const assistedOnly=assisted&&(!b||!!b.assistedOnly)
   const clean=!assisted&&b&&!b.assistedOnly
   profile.stages[i]={assistedOnly,best:assisted?(b?.best||0):Math.max(clean?b.best:0,run.score),
      time:assisted?(b?.time||seconds):Math.min(clean?b.time:1e9,seconds),
      colors:[...task.done],postcard:firstPhoto?captureCard(run):b?.postcard||captureCard(run)}
   profile.unlocked=Math.max(profile.unlocked,i+1)
   if(firstPhoto)profile.newPhoto=true
   buzz(42)
   recordDelivery()
   task.breakOffer=offerBreak()
   if(!assisted&&Number.isFinite(task.express)&&!run.rehearsed&&!task.carry){
     const ticks=task.express+run.tick
     if(i%3===2){
       const w=chapter(i)
       task.gold=ticks;task.goldRecord=!profile.worldBests[w]||ticks<profile.worldBests[w]
       if(task.goldRecord)profile.worldBests[w]=ticks
       if(w===0)profile.goldBest=profile.worldBests[0]
       lab.event('gold',ticks,task.goldRecord)
     }else profile.express={next:i+1,ticks}
   }
   showAt=clock+(reduceMotion?0:.57);showStep=-1
 }
 reel.done(win)
 reportAttempt(win?'won':'fell')
 lab.event('finish',win?'won':'fell',run.score,run.merges,run.saves,run.bestChain,+assisted,seconds)
 commit();page(win?'won':'over');if(win)runTheatre()
}
// Store the task and its matching physical frame as a pair, including notes and the chosen hand.
function rememberSafe(){
 if(assisted||run.lost||task.finished||run.edges.some(e=>e.time>0))return
 const snap=checkpoint(run)
 if(!snap)return
 const {test,closest,...mission}=task
 rescue={arena:snap,task:JSON.parse(JSON.stringify({...mission,closest:null,express:null}))}
}
function saveSession(){
 if(!entered||!run||run.lost||task.finished)return
 const savedTask=JSON.parse(JSON.stringify(task));delete savedTask.test
 profile.suspended={arena:checkpoint(run),task:savedTask,assisted,rescue:assisted?null:rescue,entryBest}
 if(task.stage<0){
  if(assisted)profile.helped=Math.max(profile.helped,run.score)
  else {profile.best=Math.max(profile.best,run.score);profile.combo=Math.max(profile.combo,run.bestChain)}
 }
 commit()
}
function restore(){
 const v=profile.suspended
 if(!v)return
 try{
  run=restoreArena(v.arena,notify);task=JSON.parse(JSON.stringify(v.task))
  assisted=v.assisted
  rescue=v.rescue?.arena?v.rescue:v.rescue&&task.stage<0?{arena:v.rescue,task:newTask(-1)}:null
  entryBest=v.entryBest;entered=true
  if(!assisted&&!rescue&&!run.edges.some(e=>e.time))rememberSafe()
  clearEffects();camera();lab.event('restore',run.tick,task.stage,run.score)
  page('ready')
 }catch{
  profile.suspended=null;commit();entered=false;run=new Arena(notify);task=newTask(-1)
  lab.event('error','restore');page('home');toast('Tur okunamadı. Etapların duruyor.')
 }
}
function revive(){
 if(assisted||!rescue||rescue.task.stage!==task.stage){page('over');return}
 const v=rescue
 try{run=restoreArena(v.arena,notify)}catch{rescue=null;toast('Bu tur geri yüklenemedi');page('over');return}
 rescue=null;assisted=true;entered=true;lossHint=''
 task=v.task;task.express=null
 if(task.stage<0)entryBest=profile.helped
 run.quietUntil=Math.max(run.quietUntil||0,run.tick+105)
 clearEffects();camera();saveSession()
 page('ready');lab.event('rescue',run.score,task.stage+1,task.done.length,run.tick);toast('Tek kurtarma kullanıldı · Kaydırarak başla')
}
function pause(automatic=false){
 if((mode!=='playing'&&mode!=='ready')||run.lost)return
 resumeMode=mode;saveSession()
 lab.event('pause',automatic?'auto':'button')
 frameBudget=[];sound.mute(true);page('paused')
}
function resume(){
 if(mode!=='paused')return
 lab.event('resume');page(resumeMode);prev=performance.now();lag=0
 sound.unlock();sound.mute(false);sound.event('start')
}
function stepOnce(){
 const dir=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'))
 if(dir)run.target=clamp(run.target+dir*9.1*DT,-RANGE,RANGE)
 if(!task.manual&&Math.abs(run.target)>.35){
  task.manual=true;lab.event('move',run.target)
 }
 lab.trace(run)
 run.step()
 if(mode!=='playing')return
 reel.sample(run)
 if(run.lost)return
 const held=task.held,uid=task.uid
 const got=alignment(run,task)
 if(lab.active){
   const t=task.test??={peak:0,breaks:{},alarmTicks:0,steadyTicks:0,entries:0,exits:0}
   const edge=run.edges.find(e=>e.time>0)
   if(edge){
    t.alarmTicks++;if(edge.hold)t.steadyTicks++
    const zone=run.target*edge.side>2.59
    if(zone!==!!t.inside){t[zone?'entries':'exits']++;lab.event('zone',edge.side,+zone,edge.time,run.p)}
    t.inside=zone
   }else t.inside=false
   if(task.stage>=3&&stages[task.stage].sequence[task.done.length]==='B'&&!got){
     const v=verse(run,task)
     let b=t.balance
     if(!b||b.ix!==task.done.length)b=t.balance={ix:task.done.length,peak:0,need:v.hold,paused:0,outside:0,tilted:0,fast:0,valid:0}
     b.peak=Math.max(b.peak,task.held)
     const field={alarm:'paused',near:'outside',flat:'tilted',stop:'fast',hold:'valid'}[task.reason]
     if(field)b[field]++
   }
   if(got?.code==='B'){
     lab.event('balanceNote',task.stage+1,got.done,t.balance?.need,run.tick,t.balance)
     t.balance=null
   }
   if(!got&&held&&(!task.held||uid!==task.uid)){
    const why=task.held?'switch':task.reason
    t.breaks[why]=(t.breaks[why]||0)+1
    lab.event('ringLost',why,held,uid,run.p)
   }
   t.peak=Math.max(t.peak,got?held+1:task.held)
   if(got&&!got.win){t.firstAt=run.tick;t.peak=0}
 }
 if(got){
  lab.event('align',got.k,got.done,got.x);buzz(28)
  if(got.code)strike(got);else sound.stamp()
  stampBurst={at:clock,x:got.x,dest:task.stage===2&&got.done===1?43:118,k:got.k}
  if(!got.win&&task.stage===2){profile.partial=[...task.done];callPilot('joy','yes',true)}
  if(got.win){lab.event('goal',task.stage+1);finishRun(true);return}
 }
 if(!assisted&&(got||run.tick%45===0&&!run.edges.some(e=>e.time||e.spring)&&Math.abs(run.a)<.12)){
   rememberSafe()
 }
 if(run.tick%120===0||got)saveSession()
}

function pointer(e){
 return {x:e.clientX-insetX,y:e.clientY-insetY}
}
canvas.addEventListener('pointerdown',e=>{
 if(mode==='home'&&e.isPrimary&&e.button===0){
   const {x,y}=pointer(e)
   const key=cursorHit(x,y)
   if(key.startsWith('hello'))command(key)
   return
 }
 if(!['ready','playing'].includes(mode)||ads.busy)return
 if(e.isPrimary===false||e.button!==0)return
 e.preventDefault()
 const {x,y}=pointer(e),hit=cursorHit(x,y)
 touch=e.pointerType!=='mouse';focusButton=''
 if(!touch)mouseX=x
 if(hit){command(hit);return}
 lab.point('down',e)
 if(mode==='paused'||mode==='over'||run.lost)return
 if(mode==='ready')start()
 else sound.unlock()
 try{canvas.setPointerCapture(e.pointerId)}catch{}
 const grab=Math.abs(x-W/2-S*run.p)<1.23*S&&Math.abs(y-Y-1.14*S)<.96*S
 const rail=Math.abs(y-Y-1.53*S)<.78*S&&Math.abs(x-W/2)<4.8*S
 if(rail&&!grab)run.target=clamp((x-W/2)/S,-RANGE,RANGE)
 const pad=phone&&Math.abs(y-H*.858)<H*.07
 if(pad)run.target=clamp((x-W/2)*RANGE/(Math.min(W*.81,480)*.318),-RANGE,RANGE)
 drag={id:e.pointerId,x,p:run.target,rate:pad?RANGE*S/(Math.min(W*.81,480)*.318):grab?1:touch?1.53:.93}
 mouseArmed=!touch
 anchor=null
})
canvas.addEventListener('pointermove',e=>{
 if(!e.isPrimary||!['ready','playing'].includes(mode))return
 if(drag&&drag.id===e.pointerId)lab.point('drag',e)
 const {x,y}=pointer(e)
 if(e.pointerType==='mouse')mouseX=x
 overButton=cursorHit(x,y)
 canvas.style.cursor=overButton?'pointer':drag?'grabbing':mode==='playing'?'ew-resize':'grab'
 if(mode!=='playing'||run.lost)return
 if(drag&&drag.id===e.pointerId){
   const desired=drag.p+(x-drag.x)*drag.rate/S;run.target=clamp(desired,-RANGE,RANGE)
   if(desired!==run.target){drag.x=x;drag.p=run.target}
   return
 }
 if(mouseArmed&&e.pointerType==='mouse'&&!keys.size){
   if(overButton||y<.14*H){anchor=null;return}
   if(!anchor)anchor={x,p:run.target}
   const target=anchor.p+(x-anchor.x)/S
   run.target=clamp(target,-RANGE,RANGE)
   if(target!==run.target)anchor={x,p:run.target}
 }
})
function lift(e){
 if(!drag||drag.id!==e.pointerId)return
 lab.point(e.type==='pointercancel'?'cancel':'up',e)
 if(e.pointerType==='mouse')anchor={x:e.clientX-insetX,p:run.target}
 drag=null
}
canvas.addEventListener('pointerup',lift)
canvas.addEventListener('pointercancel',lift)
canvas.addEventListener('lostpointercapture',lift)
canvas.addEventListener('pointerleave',()=>{overButton='';anchor=null;mouseX=null})


window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 if(e.code==='Escape'){e.preventDefault();back();return}
 if(!['playing','ready'].includes(mode))return
 if(e.code==='KeyP'){pause();return}
 if(!['KeyA','KeyD','ArrowLeft','ArrowRight','Space'].includes(e.code))return
 e.preventDefault();if(mode==='ready')start()
 keys.add(e.code);lab.event('key',e.code,1)
})
window.addEventListener('keyup',e=>{if(keys.delete(e.code))lab.event('key',e.code,0)})
function background(){
 recordPlayer.suspended=true;recordPlayer.sync()
 if(mode==='playing')pause(true)
 release();lab.flush();sound.mute(true)
}
window.addEventListener('blur',background)
window.addEventListener('focus',()=>{recordPlayer.suspended=false;recordPlayer.sync()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)background();else {recordPlayer.suspended=false;recordPlayer.sync()}
 prev=performance.now();lag=0
})
window.addEventListener('pagehide',background)
window.addEventListener('resize',resize)
if('ResizeObserver'in window)new ResizeObserver(resize).observe(safeRegion)
canvas.addEventListener('contextmenu',e=>e.preventDefault())
function update(dt){
 if(ads.busy)return
 if(mode!=='paused')clock+=dt
 if(sceneMode())runTheatre()
 recordPlayer.sync()
 if(mode==='playing'&&!run.lost&&recordPlayer.bad===recordPlayer.n)sound.score(task.stage,run.edges.some(e=>e.time>0))
 if(mode!=='playing')return
 lag+=dt
 while(lag+1e-10>=DT&&mode==='playing'){
   lag-=DT;stepOnce()
 }
 shake*=Math.exp(-13*dt);spike*=Math.exp(-8*dt)
 particles=particles.filter(p=>clock-p.t<p.life)
 pops=pops.filter(p=>clock-p.t<.87)
 camera(dt)
 if(!run.lost)sound.rolling(run.roll||0)
}
let drawn=0
function frame(t){
 requestAnimationFrame(frame)
 if(document.hidden)return
 if(mode==='share'){previewShare(t);prev=t;return}
 if(!sceneMode()&&!['playing','ready','home'].includes(mode)&&t-drawn<100)return
 if(mode==='home'&&t-drawn<31)return
 drawn=t
 const ms=Math.max(0,t-prev);prev=t
 lab.frame(ms);trackCost(ms)
 update(Math.min(ms*.001,.1));render()
}
function init(){
 run=new Arena(notify)
 lab.event('open',version,profile.runs,profile.unlocked,!!profile.suspended)
 resize();page('home');prev=performance.now();startAdTest()
 if(labInfo.error)lab.event('error',labInfo.error)
 document.fonts.ready.then(()=>{if(run)render()})
 requestAnimationFrame(frame)
}
init()
