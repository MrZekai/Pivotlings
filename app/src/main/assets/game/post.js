/* Bulut Postası. Original, resolution-independent artwork in plane-local coordinates. */
const stories=[
 {place:'Papatya İskelesi',who:3,title:'İlk mektup',note:'Kime gelmiş? Göremiyorum!',line:'Gözüm yollarda kaldı…',tag:'Gözümün önündeymiş!'},
 {place:'Rüzgâr Burnu',who:1,title:'Kaçak kargo',note:'Bıyığım geldi. Tam beden!',line:'Biraz burnum kaşınıyor…',tag:'Hapşu! Bıyık mı bu?'},
 {place:'Ayışığı Adası',who:2,title:'İki pul',note:'Bir kişilik uçak demiştim!',line:'Küçücük bir zarf, ne çıkabilir?',tag:'Bavul da getirseydiniz!'}
]
const toneColors=['#067f79','#ae432d','#5445aa']
function letter(x,y,s,r=0){
 at(x,y,s,r)
 rect(-26,-16,52,36,6,'#cf874c',ink,3)
 rect(-26,-19,52,36,6,grad(-19,18,'#fffefd','#ffe6ab'),ink,3)
 for(let i=0;i<6;i++)line(-22+i*8,13,-19+i*8,13,i%2?'#ee5346':'#259ab4',2.9)
 path('M-25 12L-4 -5Q0 -9 4 -5L25 12',null,'#ce8e60',1.8)
 path('M-25 -14L-5 2Q0 6 5 2L25 -14',white,ink,2.4)
 dot(0,2,7,'#f2614c','#a6413c',1.6);star(0,2,4.2,'#ffec89')
 end()
}
function goggles(x,y,s,r){
 at(x,y,s,r)
 rect(-41,-3,82,9,4,'#a04d49',ink,2)
 for(const i of [-1,1]){
  at(i*16,0,1,-i*.17)
  e(0,1,16,13,'#e38836',ink,2.4)
  e(0,-1,15,12,'#ffc450',ink,2)
  e(0,-1,11,8.5,grad(-8,8,'#264e7b','#0d9fb6','#98f1fd'),ink,1.8)
  path('M-8 -1Q-7 -6 0 -6',null,'#eefffc',2.2);dot(6,0,1.4,white)
  end()
 }
 end()
}
function scarf(x,y,s,phase){
 at(x,y,s)
 const a=6*Math.sin(phase),b=8*Math.cos(phase*.89)
 path('M3 -3 Q-19 '+(-21+a)+' -40 '+(-13+b)+' T-72 '+(-13+a)+' L-66 '+(-5+a)+' L-72 '+(1+a)+' Q-53 '+(4+b)+' -38 '+(1+b)+' T-1 8Z','#ff564a',ink,2.3)
 line(-59,-11+a,-56,-3+a,'#ffe461',3)
 line(-52,-11+a*.5,-50,-2+a*.7,'#ffe461',3)
 dot(0,0,9,'#fe7c53',ink,2.5)
 end()
}
function pilot(k,x,y,r,exp,rot,sq,look,time=-1){
 const flick=reduceMotion?0:clock*10
 at(x,y,r/100,rot)
 scarf(-68,54,1.54,flick)
 creature(k,0,0,100,exp,47,0,sq,look)
 goggles(0,-75+sq*60,1.59,-.075)
 const a=sound.speaking(k)
 if(a>.04&&exp!=='panic'){
   e(0,23,11+a*10,8+a*13,'#402640')
   e(0,27+a*8,8+a*5,4+a*2,'#ff9193')
 }
 if(time>=0&&k===1&&time>1.09){
  const u=time-1.09
  at(0,18,Math.min(1.13,.3+u*7),Math.sin(u*48)*.35*Math.exp(-u*3)+.04*Math.sin(flick))
  for(let i of [-1,1]){
    at(0,0,i,0,1)
    path('M0 5C14 -16 28 -1 40 6Q60 18 69 -6C78 24 33 37 0 15Z','#493040','#321f3c',3)
    path('M9 5Q19 -4 33 6',null,'#825548',3.3);end()
  }end()
 }
 if(time>=0&&k===3&&time>=1.07){
   const u=time-1.07
   letter(0,2+Math.min(57,Math.max(0,u-1.25)*135),2.68,.145*Math.cos(u*22)*Math.exp(-u*1.6)-.09)
 }
 end()
}
function plane(x,y,s,k,exp,rot,look,delivery=-1){
 const t=reduceMotion?0:clock
 const phase=delivery-1.07,jolt=phase>=0&&!reduceMotion?Math.sin(phase*24)*Math.exp(-phase*4):0
 const c=k===3?['#ffad65','#ff514d','#b93040']:k===1?['#65ffff','#17bdc4','#1569a0']:['#ffc59f','#fa6e88','#a13275']
 at(x,y+5*s*jolt,s,rot+.092*jolt)
 // Far wing, tail, undercarriage and a trailing scarf.
 path('M-79 10Q-92 -28 -115 -27Q-130 -29 -123 -6L-111 17Z',grad(-27,13,...c),ink,3.8)
 line(-115,-16,-104,-5,white,5.5)
 path('M28 0L58 -17Q75 -20 80 -8L74 17Z','#ffbd4e',ink,3)
 path('M14 30L23 65L56 35',null,ink,5)
 dot(23,61,13,'#425074',ink,3)
 dot(23,61,6.6,'#f4af53',ink,2.5);dot(21,59,2.5,white)
 rect(-53,-8,104,28,12,'#704336',ink,4)
 path('M30 -8C35 -40 54 -38 55 -4L47 10Z','#aff8ff',ink,3)
 path('M38 -21Q45 -33 48 -15',null,'white',3)
 const leap=delivery>0&&k===1?Math.max(0,Math.sin((delivery-.86)*8))*Math.max(0,1-Math.abs(delivery-1.08)*4):0
 const bounce=k===2&&phase>0&&phase<1?Math.sin(phase*15)*.084:0
 pilot(k,-9-16*jolt,-45+9*jolt-23*leap,48,exp,-.065+.06*Math.sin(t*2.7)-.28*jolt+.33*leap,.02*Math.sin(t*5)+.1*jolt+bounce,look,delivery)
 if(k===2&&delivery>1){
  for(let n=0;n<3;n++){
   const ag=delivery-1.08-n*.18
   if(ag<0)continue
   const x=[-69,50,-56][n],y=[-22,-18,-77][n],r=[22,25,17][n]
   const u=clamp(ag/.35,0,1),height=Math.sin(u*Math.PI)*(n===2?40:67)
   creature([0,4,1][n],mix(39,x,ease(u)),mix(-54,y,u)-height+Math.sin(t*4+n*2)*2,r*(.2+.8*u),u>=1?'joy':'drop',200+n,n*.12-.15+.12*Math.sin(t*5+n))
  }
 }
 for(const i of [-1,1])e(-9+i*31,0,11,9,skins[k][0],skins[k][4],2)
 path('M-118 6Q-116 -1 -92 1L-56 -2Q-8 12 28 -3Q63 -15 76 8L75 37Q64 56 24 54Q-45 54 -111 19Q-119 15 -118 6Z',grad(0,49,...c),ink,4)
 path('M-104 9Q-41 24 68 13L69 25Q-34 34 -104 9Z','#fff2c3')
 path('M-97 5L-63 4',null,'#fff4d9',3.5)
 for(let n=0;n<4;n++)dot(15+n*11,37,2.6,c[2])
 rect(56,-4,24,49,11,grad(-4,45,'#fffcad','#ffce46','#e58522'),ink,4)
 rect(69,0,16,42,8,grad(0,41,'#edffff','#89c3d6','#417897'),ink,3)
 e(87,20,11,43,'#fffafa5e','#ffffffad',1.4)
 for(let i of [-1,1]){
  at(86,20,i,.16,i*(.1+.89*Math.cos(t*33)))
  e(0,21,5.5,19,'#40527a',ink,2);e(0,36,4,5,'#ffde69')
  end()
 }
 e(89,20,11,8,'#fc5c54',ink,2.6);dot(90,17,2,white)
 path('M-30 20L17 23Q19 27 9 37L-33 59Q-55 67 -85 53Q-91 46 -74 40Z',grad(16,54,'#fff896','#ffcb50','#f79533'),ink,3.5)
 line(-69,44,-33,29,'#fff5b4',4)
 star(-26,38,10,'#fff5c3','#cb643b',2,-.18)
 letter(34,20,.62,-.09)
 end()
}

let showAt=-50,showStep=-1,replayScene=-1
let actorCue={at:-5,type:''},lastCue=-10,stampBurst=null,rollAt=-10,helloKind=-1,helloAt=-10
const sceneMode=()=>mode==='won'||mode==='encore'
function currentIsland(){
 if(mode==='encore')return replayScene
 if(mode==='won'||mode==='over'||mode==='paused'||mode==='playing'||mode==='ready')return task.stage
 return -1
}
function callPilot(type,voice,force=false){
 const k=stories[task.stage]?.who??3
 if(!force&&clock-lastCue<.78)return
 lastCue=clock;actorCue={type,at:clock}
 if(voice)sound.say(k,voice,force)
}
function worldDetails(i){
 if(i<0)return
 const tt=reduceMotion?0:clock
 if(i===2){
  const u=Math.min(W/390,H/770)
  const x=W*.862,y=H*(phone?.278:.18)
  at(x,y,u)
  dot(0,0,66,orb(0,0,66,'#fffada89','#fef7ce00'))
  path('M17 23C-10 42 -44 9 -23 -17Q-13 -29 1 -29C-19 -9 -6 22 17 23Z','#fff2a1','#fffbd6',2)
  shine(11,-9,7,'#fffbd5');end()
  for(let n=0;n<16;n++)shine(W*((n*.647+.1)%1),H*(.24+.20*((n*.762)%1)),2+1.65*Math.sin(n+tt*2.7),white,n)
 }else if(i===1){
  const s=Math.min(H/850,W/470)
  const x=W*.887,y=H*.294
  dot(x,y,82*s,orb(x,y,84*s,'#fff4c9','#fff1ad01'))
  dot(x,y,35*s,'#fff2bb')
  for(let n=0;n<4;n++){
    const u=W*(.63+.055*n)+Math.sin(n+tt)*5,v=H*(.256+.018*(n%2))+(n===0?13:0)
    at(u,v,.8*s);path('M-10 0Q-5 -3 0 3Q4 -4 10 -3',null,'#ad647b',2.4);end()
  }
 }
 if(!sceneMode()&&run?.wind){
  for(let j=0;j<12;j++){
   const k=run.wind<0?1-(tt*.48+j*.217)%1:(tt*.48+j*.217)%1,cy=H*(.35+.016*j)
   at((k*1.35-.26)*W,cy)
   g.globalAlpha=.6
   if(j%3===0)path('M-48 0L6 0C27 -1 20 -21 8 -13Q1 -7 8 -6',null,'#fffdf9',2.6)
   else line(0,0,32+7*(j%3),0,'#fffafe',2.1)
   end()
  }
 }
}
let lane=null,courierCache=null
function flyCourier(sc,k,exp,rotation,kick,look){
 if(!quality||!phone){plane(0,-14*kick,sc,k,exp,rotation,look);return}
 const key=k+'-'+exp
 if(!courierCache||courierCache.key!==key||clock-courierCache.time>.10){
   const layer=makeLayer(280,218,1,()=>plane(142,125,1,k,exp,0,look))
   courierCache={key,time:clock,layer}
 }
 at(0,-14*kick,sc,rotation);g.drawImage(courierCache.layer,-142,-125);end()
}
function courier(m){
 const i=task.stage<0?0:task.stage,k=stories[i].who
 const tt=reduceMotion?0:clock,d=clock-actorCue.at
 const danger=m.edges.some(e=>e.time>0)
 const exp=danger?'panic':d<.82?actorCue.type:''
 const side=m.next.x<-1.42?1:m.next.x>1.42?-1:0
 if(!lane||mode==='ready'||m.tick<2)lane={side:side||-1,x:side===1?.815:.185,t:clock}
 // The pilot crosses high above the tray while the next parcel is still being packed.
 if(side&&side!==lane.side&&m.tick>5){
   lane={side,x:lane.x,t:clock}
 }
 const fly=reduceMotion?1:clamp((clock-lane.t)/.54,0,1)
 const goal=lane.side===1?.815:.185
 const px=mix(lane.x,goal,fly*fly*(3-2*fly))
 if(fly===1)lane.x=goal
 const x=phone?W*px:Math.max(W*.115,W/2-7.95*S)
 const y=H*(phone?.300:W/H<1.5?.22:.29)
 const sc=phone?Math.min(W/772,H/1400):Math.min(W/1270,H/804)
 const kick=d<.7&&!reduceMotion?Math.max(0,Math.sin(d*9))*sc:0
 at(x,y+5*Math.sin(tt*2.5)-14*kick,phone&&lane.side===1?-1:1,0,1)
 const u=reduceMotion||danger?0:clamp((clock-rollAt)/.81,0,1)
 if(u>0&&u<1)for(let n=0;n<6;n++){
   const a=(u+.13*n)*T
   star(Math.cos(a)*90*sc,Math.sin(a)*67*sc,sc*(6+n),'#ffed50','#b97634',1.2,a)
 }
 flyCourier(sc,k,exp,(danger?-.14:0)+.07*Math.sin(tt*1.74)+kick*.16+T*u*u*(3-2*u),0,clamp(m.p*2,-6,6))
 if(mode==='ready'||d<1.1||danger){
  const t=danger?'!':d<.9&&actorCue.type==='joy'?'♥':''
  at(117*sc,-45*sc,sc,.08)
  path('M-19 9L-35 22L-29 3C-53 -49 22 -61 37 -23C50 7 11 30 -19 9Z',white,ink,3.8)
  if(t==='!')text(t,0,-12,40,'#ed4a41')
  else if(t)path('M0 5C-52 -30 -5 -36 0 -19C13 -40 52 -22 0 5Z','#f95b66')
  else letter(1,-11,.82,-.1)
  end()
 }
 end()
 target('pilot',x,y,Math.max(64,sc*176),Math.max(46,sc*147))
}
function runTheatre(){
 const i=currentIsland(),t=clock-showAt
 if(!sceneMode()||i<0)return
 const beats=[0,.43,1.07,1.36,1.74,2.38]
 while(showStep+1<beats.length&&t>=beats[showStep+1]){
  const n=++showStep
  if(t-beats[n]>.22)continue
  if(n===0){sound.rustle(3800,.32,.24);sound.note(150,620,.21,.45)}
  if(n===1){sound.say(stories[i].who,i===1?'sneeze':'hey',true);sound.note(550,1210,.12,.43)}
  if(n===2){sound.stamp();sound.rustle(3900,.22,.59);buzz(27)}
  if(n===3){sound.say(stories[i].who,['bruh','purr','gasp','laugh','hey','bruh','whistle','gasp','purr','yes','oh','laugh'][i],true);if(i===2)for(let j=0;j<3;j++)sound.note(330+j*151,700+j*220,.21,.14,j*.15)}
  if(n===4){for(const [j,f] of (task.gold&&mode==='won'?[392,494,587,784,987,1175,1319,1568]:[392,494,587,784,987,1175]).entries())sound.note(f,f*1.008,.176,.52,j*.071,'triangle')}
  if(n===5){sound.say(stories[i].who,i===2?'oh':'laugh',true);lab.event('gag',i+1,mode==='encore'?'replay':'first')}
 }
}
function theatre(){
 const i=currentIsland(),story=stories[i],t=reduceMotion?3.5:Math.max(0,clock-showAt)
 const wide=W/H>1.16,cx=W*(wide?.266:.5),cy=H*(wide?.52:.358)
 const s=wide?Math.min(W/736,H/393):Math.min(W/368,H/652)
 const enter=ease(clamp(t/.63,0,1))
 const dx=-(1-enter)*(W*.5+172*s)
 at(cx+dx,cy,s)
 g.save();g.globalAlpha=.42
 for(let j=0;j<16;j++){
  g.rotate(T/16);path('M-6 7L-29 335L31 335Z',grad(0,322,'#fffdd1b5','#ffeeb100'))
 }
 end()
 const j=t-1.07,stun=j>=0?Math.exp(-j*2.25):0,roll=(1-enter)*.21+stun*.27*Math.sin(j*12)
 const exp=t<1.07?'drop':t<1.8?'panic':i===2&&t<2.74?'drop':'joy'
 const phi=reduceMotion?0:t
 const fp=5*Math.sin(phi*2.65)
 for(let n=0;n<8;n++){
  const drift=((n*.271+phi*.62)%1)
  const x=-55-drift*133,y=4+((n*.427)%1-.5)*85
  line(x,y,x+12+8*Math.sin(n),y,'#ffffecc2',2.6)
 }
 plane(12,fp,1.24,story.who,exp,roll+.04*Math.sin(phi*2.17),t<1?7:0,i<3?t:-1)
 if(i>=3)comicProps(i,t)
 if(t<1.07){
  const u=clamp((t-.18)/.89,0,1)
  const fly=1-u
  const x=-210*fly+127*Math.sin(T*u),y=-55+fly*232-178*Math.sin(u*Math.PI)
  letter(x,y,.62+u*.98,u*T)
 }else{
   for(let n=0;n<37;n++){
    const a=6.28*n*.618, speed=85+((n*91)%133)
    const v=j*(.88+(n%5)*.09)
    if(v>2.65)continue
    at(Math.cos(a)*speed*v,-54+Math.sin(a)*speed*v+92*v*v,1,phi*(n%6+2))
    g.globalAlpha=clamp(2.4-v,0,1)
    if(n%4===0)star(0,0,6,'#ffe450','#a35a2a',1)
    else rect(-3,-5,6,10,1,['#fa8052','#fa6687','#34c8ce','#ffbc3b','#fffcec'][n%5])
    end()
   }
 }
 const tail=t<1.07?0:Math.min(1,(t-1.07)*6)
 at(0,117,1)
 rect(-164,-24,328,52,21,'#1b5779',ink,3)
 rect(-164,-28,328,51,21,white,ink,3)
 path('M-89 -27L-71 -43L-67 -27',white,ink,3)
 text(tail<1?story.line:t<2.27?story.tag:story.note,0,-3,17.1,ink)
 end()
 at(0,-169,1,-.04)
 rect(-112,-16,224,34,15,'#ffdc62',ink,2.5)
 text(task.gold&&mode==='won'?'ALTIN PUL':'TESLİM EDİLDİ',0,1,17,ink)
 for(let d of [-1,1])star(91*d,0,10,white,'#bf7729',1.8,.22*d)
 end()
 end()
}

function stampIcon(x,y,k,on,progress,scale=1){
 at(x,y,scale,on?-.075:.05)
 rect(-30,-32,60,65,10,on?'#d7f7df':'#def4ff',on?'#05937a':'#3784a8',2.2)
 for(let i=-21;i<=22;i+=14){dot(i,-32,2.1,white);dot(i,33,2.1,white)}
 if(k!=null)creature(k,0,-1,18.5,on?'joy':'',21,.01)
 if(on){
  dot(20,19,11,'#087e71',white,2);path('M15 19L19 23L25 15',null,white,3)
 }else if(k==null)text('?',0,-1,32,'#347e98')
 else {
  rect(-19,22,38,4,2,'#b8dddb')
  if(progress)rect(-19,22,38*progress,4,2,'#008d85')
 }
 end()
}
function job(m,c){
 if(task.stage>=3)return musicJob(m)
 const i=task.stage,a=m.edges.find(e=>e.time>0)
 const open=i===0&&!m.picked,wind=i===1&&!m.defences
 const u=c?c.b.getPosition().x:null
 const f=task.held/36
 let title='',advice='',aim=null
 if(i===-1){
  advice=mode==='ready'?'Yıldızı kaydır':'Dengeyi koru'
 }else if(open){
  title='Zarfı al';advice=phone?'Yıldızı zarfa kaydır':'Soldaki zarfı al';aim=pickupX
 }else if(wind){
  title=m.rehearsed?'Tekrar dene':'Kargoyu kurtar'
  advice=mode==='ready'?'Başlamak için kaydır':'Rüzgâr geliyor!'
 }else{
  title=i===2?(task.done.length?'Son pul kaldı':'İki farklı pul'):'Bir pul bas'
  advice=({hold:'Burada sabit tut',stop:'Şimdi dur',next:'İlk pul tamam!',wait:'Bir dost bekle',move:'Yıldızı kaydır',flat:'Biraz ortaya gel',side:'Çizginin dışına çık',near:'Halkanın altına gel'})[task.reason]||'Halkayı yakala'
  if(c)aim=clamp(u,-RANGE,RANGE)
  if(i===2&&aim!==null&&Math.abs(aim)<1.07)aim=Math.sign(aim)*1.07
  if(i===0&&m.picked&&!m.merges){advice='Şimdi sağa kaydır';aim=1.18}
  if(i===0&&m.tick-m.picked<250&&m.p<.25&&aim===null){advice='Sağa kaydır';aim=1.18}
  if(i===1&&m.defences&&m.tick<380&&m.p>-.15){advice='Sola, halkaya kaydır';if(aim===null)aim=-1.05}
  if(task.reason==='flat'&&aim!==null)aim=clamp(aim+clamp(m.load-aim,-.51,.51),-RANGE,RANGE)
  if(mode==='ready'&&i===2)advice='Yıldızı kaydır'
  if(task.at&&m.tick-task.at<49){advice='İlk pul tamam!';aim=null}
 }
 if(a){
  advice=a.hold?'Sabit tut':a.side<0?'Sola kaydır':'Sağa kaydır'
  aim=a.side*3.1
 }
 return {i,a,open,wind,f,title,advice,aim,c}
}
function mailScale(){
 const s=Math.min(W/386,H/668,1.49)
 const card=Math.min(s,(W-5.3*clamp(s*22,19,30)-18)/221)
 return phone?Math.min(W/392,H/814,1.35):Math.min((W-2*card*237-12)/345,H/520,.87)
}
function mailTop(m,j){
 const {i,c,wind,open,f,title,a}=j,def=stages[i]
 const s=Math.min(W/386,H/668,1.49)
 const y=Math.max(31,H*.055)
 const r=clamp(s*22,19,30)
 if(['ready','playing'].includes(mode)){
  badgeButton('sound',W-r*3.94,y,r);badgeButton('pause',W-r*1.52,y,r)
 }
 const card=Math.min(s,(W-5.3*r-18)/221)
 at(15*card,y,card)
 rect(0,-20,217,46,22,'#27799a',ink,2.5)
 rect(0,-24,217,46,22,'#fff9e2',ink,2.6)
 if(def){
  letter(27,0,.63,-.12)
  text((i+1)+' · '+def.name,52,0,18,ink,'left')
 }else{
  star(23,-2,13,'#ffc946','#b66a31',2)
  text(String(m.score),44,-2,m.score>99999?18:24,ink,'left')
  symbol('trophy',131,-2,.69)
  text(String(assisted?Math.max(m.score,profile.helped):Math.max(profile.best,m.score)),205,-2,14,'#975633','right')
 }
 end()
 if(!def){
  if(phone){
   text(assisted?'Yardımlı tur':'Sonsuz uçuş',W/2,H*.14,20*s,ink)
   text(m.merges+' birleşme    ·    '+m.saves+' kurtarış',W/2,H*.14+21*s,15*s,'#29506b')
  }
  return
 }
 const sc=mailScale()
 if(sc<.43&&!phone){text(title,W*.5,H*.157,14,ink);return}
 at(W/2,phone?H*.158:H*.112,sc)
 rect(-172,-40,344,86,24,'#5ca3ac',ink,2.5)
 rect(-172,-44,344,86,24,'#fffdf2',ink,2.4)
 if(i>=3){playCue(m,j);end();return}
 text(stories[i].place,-151,-24,14,toneColors[i],'left')
 text(title,-151,1,20,ink,'left')
 text(task.done.length+' / '+def.count+' pul',-151,24,14,'#397183','left')
 line(-2,-30,-2,29,'#c8dedd',2)
 const xp=[43,118]
 if(i<2){
  if(wind||open)letter(44,0,.9,-.08)
  else{
   dot(43,0,21,'#109285','#06675a',2)
   path('M33 0L42 8L55 -8',null,white,5)
  }
  stampIcon(118,0,task.done[0]??(c&&!wind&&!open&&!a?c.k:null),!!task.done.length,f)
 }else for(let n=0;n<2;n++){
  const on=n<task.done.length,k=on?task.done[n]:n===task.done.length&&c&&!a?c.k:null
  stampIcon(xp[n],0,k,on,f)
 }
 end()
}
function guidance(m,j){
 const {i,a,c,aim,open,advice,f}=j
 const flash=a?Math.max(.055,.097+.097*Math.sin(16*clock)):0
 if(a){
   const x=a.side<0?0:W,z=g.createLinearGradient(x,0,x-a.side*W*.158,0)
   z.addColorStop(0,'rgba(249,55,61,'+(flash+.086)+')');z.addColorStop(1,'#ff452100')
   rect(0,0,W,H,0,z)
 }
 if(m.lost)return
 const wide=!phone
 const band=!a&&aim!=null&&j.v?.band
 const sc=wide?Math.min(H/460,W/840,1.15):Math.min(W/386,H/735,1.36)
 let y=wide?H*.893:Math.max(Y+S*2.7,H*.742)
 const since=banner?clock-banner.time:100
 const celebrate=!a&&since<.82&&i<3
 const title=celebrate&&i!==1?'Son anda!   +25':i<0&&!a&&m.chain>1?'Kombo   ×'+m.chain:advice
 const progress=a?clamp(1-a.time/WARNING,0,1):i<0&&m.chain>1?clamp(1-(m.tick-m.lastMerge)/159,0,1):f
 if(i>=0||a||celebrate||mode==='ready'||m.chain>1){
  at(W/2,y,sc)
  const col=a?'#aa303a':'#046e67'
  rect(-149,-26,298,55,24,a?'#b53c45':'#2f818e',ink,2.5)
  rect(-149,-31,298,55,24,a?'#fff0d4':celebrate?'#ffea8c':'#eafff6',ink,2.7)
  const ty=progress?-7:-2
  if(a){
   text(title,-55,ty,21,col)
   if(a.hold){for(let n of [0,1])line(27+10*n,ty-8,27+10*n,ty+7,col,4)}
   else chevron(36,ty,.91,a.side,'#ff6657',ink)
   text((Math.ceil((WARNING+1-a.time)/6)/10).toFixed(1).replace('.',',')+' sn',91,ty,19,ink)
  }else{
   if(celebrate)star(-114,-3,14,'#ffad38','#994218',2)
   else if(open)letter(-114,-3,.68,-.08)
   else if(c)creature(c.k,-114,-1,15,f?'joy':'',32)
   else star(-114,-3,12,'#ffc537','#ad6016',2)
   text(title,15,ty,title.length>21?17:20,col)
  }
  if(progress){rect(-99,9,198,5,3,a?'#ffc894':'#acdcd7');rect(-99,9,198*progress,5,3,a?'#ee5144':'#03a790')}
  end()
 }
 if(wide){
  if(j.dual){for(const k of [-1,1])musicNote(W/2+k*2.08*S,Y+1.09*S,S/31,'#fee66a')}
  else if(aim!=null){
    const x=W/2+aim*S,y=Y+1.12*S,d=(aim-m.p)*S
    if(Math.abs(d)>.83*S){
      if(open)letter(x,y,Math.min(.78,S/59),-.12)
      else dot(x,y,.37*S,a?'#ff785d':'#55e4ba',a?'#ab2a36':'#077977',2.4)
    }
    const cx=W/2+aim*S
    const hw=(band?.radius??.36)*S
    line(cx-hw,Y+1.91*S,cx+hw,Y+1.91*S,a?'#ff664a':'#008964',4)
  }
  return
 }
 const w=Math.min(W*.81,480),b=Math.min(68,H*.093),padY=H*.858
 at(W/2,padY)
 rect(-w/2,-b/2+4,w,b,b*.44,'#4d8993',ink,2.5)
 rect(-w/2,-b/2-2,w,b,b*.44,'#fff9e7',ink,2.5)
 rect(-w*.335,-6,w*.67,9,4,'#a5cfcd')
 if(i===2&&!a)for(let k=-22;k<=22;k+=6)line(k,-5,k+3,1,'#638091',2)
 const x=(band?m.p:m.target)/RANGE*w*.318
 if(j.dual){
  for(const k of [-1,1]){
    const center=k*2.08/RANGE*w*.318
    dot(center,-2,b*.33,k<0?'#ffd976':'#85edc9',ink,2)
    musicNote(center,-2,b/68,'#fffdf1',.23*k)
  }
 }else if(aim!=null){
  const dst=aim/RANGE*w*.318,dir=Math.sign(dst-x),pulse=reduceMotion?0:Math.sin(clock*6)*1.25
  const rad=band?band.radius/RANGE*w*.318:b*.33+pulse
  if(band){
    const ok=Math.abs(dst-x)<=rad
    rect(dst-rad,-b*.438,2*rad,b*.817,8,ok?'#64edbb':'#abf3cd','#107467',2.3)
    for(const side of [-1,1]){
      const edge=dst+side*rad
      line(edge,-b*.35,edge,b*.29,'#096854',3)
    }
    path('M'+(dst-6)+' '+(-b*.438)+'l6 7 6 -7Z',ink)
  }else rect(dst-rad,-b*.41,2*rad,b*.78,rad*.86,a?'#ff9174':open?'#ffdc62':'#6addac',a?'#c2393a':'#197f76',2.6)
  if(i>=3&&!a&&Math.abs(x-dst)>(band?rad+11:23))musicNote(dst,-2,b/68,white)
  if(open&&Math.abs(x-dst)>18)letter(dst,-4,b*.0098,-.08)
  const width=Math.abs(dst-x)-b*.82
  const count=Math.floor(width/17)
  for(let n=1;n<=count;n++)chevron(x+dir*(b*.41+n*width/(count+1)),-2,.62,dir,a?'#ee5549':'#16b8a4',a?'#af3941':'#136872')
 }else for(const d of [-1,1])chevron(w*.408*d,-2,.62,d,'#21bda9','#22667b')
 const rr=b*(band?.27:.35)
 dot(x,2,rr,'#337289',ink,2);dot(x,-2,rr,grad(-rr,rr,'#8effeb','#0dcbb4','#089fa9'),ink,2.4)
 star(x,-2,rr*.62,'#ffdf67','#98522a',1.8,-m.p*.04)
 end()
 if(i>=3&&!a){songFeedback(m,j);return}
 const sub=a?(i===2&&task.done.length?'İlk pulun güvende':m.rehearsed?'Bir şans daha! Hedefte dur.':'Kırmızı bölgede dur'):i===0?(open?'Zarf solda seni bekliyor':'Halka dolunca mektup yola çıkar'):i===1&&!m.defences?'Rüzgârda oku izle':i===2&&m.tick<m.quietUntil?'Tepsi sakinleşti. Şimdi pul bas!':i===2&&task.done.length?'Farklı bir dost seç':''
 if(sub)text(sub,W/2,H*.945,Math.min(W*.039,15.5),'#174960')
}
function hud(m){
 if(!['playing','ready','paused','won','over','reward'].includes(mode))return
 const c=m.balls.find(o=>o.uid===task.closest),j=job(m,c)
 mailTop(m,j)
 if(mode==='playing'||mode==='ready')guidance(m,j)
 const fly=stampBurst
 if(fly&&!reduceMotion&&clock-fly.at<.62&&!j.a){
   const u=clamp((clock-fly.at)/.62,0,1)
   const target=fly.dest, destY=phone?H*.158:H*.112
   const uiScale=mailScale()
   const x=mix(W/2+S*fly.x,W/2+target*uiScale,ease(u))+Math.sin(u*Math.PI)*W*.12
   const y=mix(Y+34,destY,ease(u))
   if(fly.k===-1)letter(x,y,.8+Math.sin(u*Math.PI)*.28,u*T)
   else if(task.stage>=3)musicNote(x,y,1.6-.61*u,'#ffe971',u*T)
   else stampIcon(x,y,fly.k,true,1,.6+.5*u)
 }
}
