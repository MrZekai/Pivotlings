let hits=[],overButton='',focusButton='',banner=null,lastMark=-3,high=false
const actions={sound:'Sound',pause:'Pause',resume:'Resume',again:'Restart',play:'Play again'}
function target(id,x,y,w,h){
 hits.push({id,l:x-w/2,t:y-h/2,w,h})
}
function cursorHit(x,y){
 return hits.find(h=>x>=h.l&&x<=h.l+h.w&&y>=h.t&&y<=h.t+h.h)?.id||''
}
function symbol(id,x,y,s,col=ink){
 at(x,y,s)
 if(id==='sound'){
  path('M-16 -6L-10 -6L-2 -13Q2 -16 2 -11V11Q2 16 -2 13L-10 6H-16Q-18 6 -18 3V-3Q-18 -6 -16 -6',col)
  if(sound.enabled)path('M7 -6Q13 0 7 6M12 -11Q23 0 12 11',null,col,3.8)
  else path('M8 -6L18 6M8 6L18 -6',null,'#d95157',4.2)
 }else if(id==='pause'){
  rect(-11,-13,8,26,3,col);rect(3,-13,8,26,3,col)
 }else if(id==='resume'){
  path('M-9 -12Q-9 -16 -5 -14L13 -3Q17 0 13 3L-5 14Q-9 16 -9 12Z',col)
 }else if(id==='again'||id==='play'){
  path('M-11 -5A13 13 0 1 1 -11 7',null,col,5)
  path('M-17 -13L-18 0L-5 -2Z',col,col,2)
 }else if(id==='trophy'){
  path('M-11 -8H-18Q-18 3 -8 3M11 -8H18Q18 3 8 3M0 3V11M-8 13H8',null,'#b46725',4)
  path('M-12 -12H12Q12 6 0 7Q-12 6 -12 -12Z','#ffc338','#ae5d28',2)
  path('M-7 -8Q-6 -2 -5 -2',null,'#fffaba',2.4)
  rect(-10,11,20,5,2,'#ee9230','#a5622a',1.8)
 }
 end()
}
function badgeButton(id,cx,cy,r){
 target(id,cx,cy,r*2.15,r*2.15)
 const sel=overButton===id||focusButton===id
 at(cx,cy,r/30*(sel?1.06:1))
 dot(0,4,30,'#40778e',ink,3.8)
 dot(0,0,30,grad(-30,30,'#fffefa',sel?'#fff5b3':'#fff4d6'),ink,3.8)
 path('M-24 8Q0 41 24 8Q20 26 0 27Q-20 26 -24 8','#f2cea1')
 symbol(id,0,-1,.91)
 end()
}
function logo(x,y,s){
 at(x,y,s,-.035)
 const word='Pivotlings'
 const pieces=[]
 g.font='400 78px Lilita, sans-serif'
 let w=0
 for(let i=0;i<word.length;i++){
   const wid=g.measureText(word[i]).width-1.6
   pieces.push([w+wid/2,wid]); w+=wid
 }
 const factor=329/w
 g.scale(factor,1)
 for(let n=0;n<4;n++){
  for(let i=0;i<word.length;i++){
   const [u]=pieces[i]
   const dx=u-w/2,dy=11*(dx*dx/(w*w*.25)),a=dx/w*.27
   const first=i<5
   at(dx,dy,1,a)
   const f=n===0?'#fffef1':n===1?'#13527b':n===2?'#283459':first?grad(-32,26,'#fffaa5','#ffdf4e','#ffab27'):grad(-32,26,'#ffffff','#fffef1','#b7f4f6')
   label(word[i],0,n===0?2:n===1?6:n===2?1:-1,78,f,n===3?null:f,[19,12,11,0][n])
   end()
  }
 }
 end()
 at(x-4*s,y-27*s,s*.78,-.2)
 path('M0 8Q-5 -29 34 -30Q32 0 0 8M0 8Q-26 8 -34 -13Q-7 -18 0 8Z','#97ee65','#26385d',5.5)
 path('M4 3L19 -15M-6 2L-18 -4',null,'#55bc61',4)
 end()
 star(x-194*s,y+1*s,13*s,'#ffe45d','#273754',3*s,-.22)
 shine(x+190*s,y-18*s,16*s,'#ffffca',.1)
 shine(x+203*s,y-1*s,8*s,'#fff9c9')
}
function status(m){
 let danger=m.edges.filter(e=>e.time>0).sort((a,b)=>b.time-a.time)[0]
 if(m.lost)return
 const bottom=phone?Math.max(H*.741,Y+2.72*S):H*.862
 if(danger){
   const f=danger.time/WARNING
   const side=danger.side
   const n=.5+.5*Math.sin(20*clock)
   g.save()
   const x=side<0?0:W
   const z=g.createLinearGradient(x,0,x-side*W*.145,0);z.addColorStop(0,'rgba(249,55,61,'+(.105+.2*n)+')');z.addColorStop(1,'#ff452100')
   rect(0,0,W,H,0,z);g.restore()
   const u=Math.min(W/375,H/(phone?730:490))
   at(W/2,bottom,u)
   rect(-143,-25,286,54,23,'#bd3d54','#fff4d5',4)
   rect(-140,-23,280,44,21,grad(-20,25,'#ff7162','#ee4458'))
   const message=danger.hold?'SABİT TUT':side<0?'SOLA KAYDIR':'SAĞA KAYDIR'
   label(message,-23,0,23,white,'#ab3249',2)
   label((Math.max(1,Math.ceil((WARNING+1-danger.time)/6))/10).toFixed(1)+'s',86,0,24,white)
   if(danger.hold){for(let j of [-1,1])line(-108+j*5,-8,-108+j*5,8,white,5)}
   else for(let j=0;j<2;j++)chevron(-114+j*14,0,.60,side,white,'#c1344c')
   rect(-117,19,234,5,2,'#b53648')
   if(f<1)rect(-117,19,234*(1-f),5,2,'#ffed7d')
   end()
 }else if(task.at&&m.tick-task.at<54&&task.stage>=0){label('BİR RENK DAHA!',W/2,bottom,Math.min(W*.067,H*.045),'#ffe464',ink,5)}else if(banner&&clock-banner.time<1.17){
   const d=clock-banner.time,u=Math.min(W/390,H/720)*(1+.16*Math.exp(-d*5)*Math.sin(d*18))
   at(W/2,bottom,u);g.globalAlpha=clamp(5*(1.17-d),0,1)
   label('SON ANDA!  +25',0,2,30,white,ink,8)
   label('SON ANDA!  +25',0,0,30,grad(-14,12,'#fff5a9','#ffca45'),ink,5)
   end()
 }else if(m.chain>1&&task.stage<0){
   const u=Math.min(W/402,H/793)
   at(W/2,bottom,u)
   rect(-88,-19,176,39,20,ink,'#ffffff',3)
   label('KOMBO',-22,0,21,white)
   label('×'+m.chain,48,1,29,'#ffde55')
   const ratio=1-(m.tick-m.lastMerge)/159
   if(ratio>0)rect(-64,14,128*ratio,4,2,'#ffbf35')
   end()
 }else if(phone){
   text(task.stage<0?'Yıldızı kaydır, dengede kal':helpText(),W/2,bottom,Math.min(W*.043,H*.025),'#25546c')
 }
}

function helpText(){
 if(task.stage<0)return 'Aynı dostları birleştir'
 const def=stages[task.stage]
 if(!task.manual)return 'Yıldızı sağa sola kaydır'
 return ({merges:'Önce iki birleşme · '+Math.min(2,run.merges)+'/2',wait:'Yeni bir arkadaş bekle',move:'Yıldızı bir dostun altına kaydır',hold:'Harika! Sabit tut',side:'Ortadaki taralı alandan çık',near:'Halkalı dostun altına gel',flat:'Tepsiyi biraz düzelt',stop:'Şimdi sabit tut',next:'Başka bir renk seç'})[task.reason]||def.hint
}
function hint(m){
 if(task.stage<0||m.lost||m.edges.some(e=>e.time>0)||task.reason==='merges')return
 const def=stages[task.stage],xx=W/2+m.p*S
 const c=m.balls.find(o=>o.uid===task.closest)||(mode==='ready'&&task.stage===0?m.balls.find(o=>o.k===3):null)
 if(def.limit){
   const a=def.limit*S
   for(let j=-a;j<a;j+=6)line(W/2+j,Y+1.86*S,W/2+j+3,Y+1.96*S,'#aa634f',2)
 }
 if(c){
   const p=c.b.getPosition(),x=W/2+p.x*S,y=Y+p.y*S,r=(c.r+.2)*S
   g.save()
   g.setLineDash([5,4]);line(x,y+r,x,Y+1.83*S,'#ffffe8',3)
   g.setLineDash([]);dot(x,Y+1.79*S,Math.max(4,S*.17),'#ffed68','#9b572a',1.8)
   dot(x,y,r,null,'#fffef7',6);dot(x,y,r,null,'#ffb432',2.8)
   star(x,y-r-6,7,'#fff06a','#9f4f29',1.4,.15)
   if(task.held){
     g.beginPath();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+T*task.held/def.hold)
     g.strokeStyle='#13c6a9';g.lineWidth=5;g.stroke()
   }
   g.restore()
 }
 if(task.held)dot(xx,Y+.98*S,.44*S,null,'#fff270',3)
}
function homeArt(){
 const wide=W/H>=1.2
 const b=Math.min(wide?W*.515:W*.97,H*(wide?.83:.507))
 const x=wide?W*.302:W/2,y=wide?H*.515:H*.27
 const bob=reduceMotion?0:Math.sin(clock*1.65)
 at(x,y,b/390)
 for(let i=0;i<13;i++){
   const a=i/13*T;shine(Math.cos(a)*162,Math.sin(a)*114+28,4+i%4+(reduceMotion?0:Math.sin(clock*3+i)),i%2?'#fffbd9':'#fff',a*.7)
 }
 balloon(-161,-49,.52, '#ff9975')
 balloon(156,-28,.43,'#ff9b63')
 logo(0,-111,.93)
 at(0,-54,.95)
 rect(-104,-11,208,23,11,'#ffffffaa')
 text('B U L U T   P O S T A S I',0,1,13,'#246076');end()
 at(0,116,.88)
 e(0,46,129,10,'#33647928')
 rect(-132,31,264,16,8,'#1f7892',ink,3)
 rect(-126,32,252,6,3,'#9bfff2')
 for(let j=-7;j<=7;j++)line(16*j,38,16*j,42,'#e1fff7',1.5)
 at(-18*bob,-2)
 path('M-42 33L-10 -20Q0 -32 10 -20L42 33Q46 40 36 40H-36Q-46 40 -42 33Z',grad(-10,43,'#73ffe9','#13c7b2','#13a59e'),ink,3.8)
 dot(0,12,17,'#ffb345',ink,3);star(0,12,11,'#fff581','#bc652c',1.7,-.14);end();end()
 at(0,96,1,.028+bob*.068)
 rect(-165,-5,330,21,9,grad(-4,15,'#ffed99','#ffaf46','#d47038'),ink,4)
 line(-149,-1,149,-1,'#fffbdd',2.5)
 for(let i of [-1,1]){
  at(149*i,5,i,0,1)
  rect(-16,-13,32,25,7,'#ff7450',ink,3);bolt(-3,0,5)
  line(7,-7,9,5,'#fff399',2.7);end()
 }
 const jump=reduceMotion?0:Math.max(0,Math.sin(clock*2.15))**5
 creature(1,-100,-42,37,'',6,-.19+.11*bob,0,3)
 creature(3,-18,-63-10*jump,58,'',2,.07+.08*bob,.025*bob)
 creature(0,76,-40,35,'panic',3,.27+bob*.12)
 creature(2,118,-118-6*bob,24,'drop',7,.16*bob)
 for(let j=0;j<3;j++)line(131+j*6,-57-j*8,144+j*7,-62-j*10,'#fa9a2c',3)
 end()
 end()
}
function dragZone(m){
 if(!phone)return
 const y=H*.858,w=Math.min(W*.81,480),b=Math.min(68,H*.099)
 at(W/2,y)
 rect(-w/2,-b/2+3,w,b,b*.4,'#23678155')
 rect(-w/2,-b/2,w,b,b*.4,'#fff9eaea','#3a617a',2.5)
 rect(-w*.343,-3,w*.686,6,3,'#84bcc0')
 const x=m.target/RANGE*w*.318
 for(let d of [-1,1])chevron(w*.408*d,0,.62,d,'#21bda9','#22667b')
 at(x,0,b/60)
 rect(-32,-19,64,40,17,grad(-20,21,'#73ffe4','#2adbc0','#21b0a7'),ink,2.7)
 for(let j of [-1,1])line(j*21,-5,j*21,5,'#257886',2.7)
 star(0,-1,11,'#fff4a8','#895233',2.2,-.08);end();end()
}
function hud(m){
 if(!['playing','ready','paused','over','won','reward'].includes(mode))return
 const u=Math.min(W/392,H/(phone?690:513),1.44),y0=phone?H*.057:Math.max(27,H*.078)
 const r=Math.max(19,22*u),pad=Math.max(13,16*u)
 if(mode==='playing'||mode==='ready'){
  badgeButton('sound',W-pad-r*3.47,y0,r);badgeButton('pause',W-pad-r,y0,r)
 }
 const ad=task.stage>=0,d=stages[task.stage]
 at(pad,y0,Math.min(1.25,W/392,H/570))
 rect(0,-21,ad?194:186,47,19,'#39809b',ink,2.6)
 rect(0,-24,ad?194:186,46,19,'#fff8df',ink,2.6)
 if(ad){
  star(23,-2,13,'#ffc946','#b66a31',2)
  text(String(task.stage+1)+' · '+d.name,44,-4,18,ink,'left',700)
  text(''+task.done.length+'/'+d.count,169,-3,15,'#007d80')
 }else{
  star(22,-2,13,'#ffc946','#b66a31',2)
  label(String(m.score),43,-1,m.score>99999?20:26,ink,null,0,'left')
  symbol('trophy',111,-2,.67);text(String(assisted?profile.helped:Math.max(profile.best,m.score)),174,-2,14,'#975633','right')
 }
 end()
 if(m.lost)return
 if(phone){
   const yy=H*.144,size=Math.min(W*.047,H*.029)
   if(ad){
    text(d.desc,W/2,yy-3,size,ink)
    const f=task.held/d.hold,w=W*.37
    rect(W/2-w/2,yy+size*.87,w,8,4,'#edfdfa','#4192a2',1.5)
    if(f>0)rect(W/2-w/2+1,yy+size*.87+1,(w-2)*f,6,3,'#11bda3')
   }else{
    text(assisted?'Yardımlı tur':'Sonsuz uçuş',W/2,yy-2,size,ink)
    text('Birleşme  '+m.merges+'     ·     Kurtarış  '+m.saves,W/2,yy+size,size*.72,'#285578')
   }
 }else{
   text(ad?d.desc:assisted?'Yardımlı tur':'Sonsuz uçuş',W*.5,y0,Math.min(W*.022,17),ink)
 }
 if(mode==='playing'||mode==='ready'){
  dragZone(m)
  if(mode==='ready'){
   const sy=phone?H*.742:H*.863
   label('Yıldızı kaydır',W/2,sy,Math.min(W*.074,H*.052,36),ink,white,6,'center','Fredoka',700)
   if(phone)text(ad?'Halkayı doldurmak için sabit tut':'Sağa veya sola sürükle',W/2,H*.945,Math.min(15,W*.039),'#18516a')
  }else{
   status(m)
   if(phone&&ad){
    const txt=task.done.length?'Bir renk kaldı':m.merges+' birleşme    ·    '+m.saves+' kurtarış'
    text(txt,W/2,H*.943,Math.min(15,W*.04),'#1c5168')
   }else if(!phone&&ad&&!m.edges.some(e=>e.time))text(helpText(),W/2,H*.93,Math.min(W*.019,16),ink)
  }
 }
}

