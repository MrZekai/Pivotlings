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
function hint(m){
 if(task.stage<0||task.stage>=3||m.lost||m.edges.some(e=>e.time>0)||task.reason==='merges')return
 const def=stages[task.stage],xx=W/2+m.p*S
 const c=m.balls.find(o=>o.uid===task.closest)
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
 const age=clock-helloAt
 const hop=k=>k===helloKind&&age<.8&&!reduceMotion?Math.max(0,Math.sin(age*9))*Math.exp(-age*1.8):0
 const jump=reduceMotion?0:Math.max(0,Math.sin(clock*2.15))**5
 const active=k=>k===helloKind&&age<.8
 const hello=(k,dx,dy,w,h)=>target('hello'+k,x+dx*b/390,y+dy*b/390,w*b/390,h*b/390)
 pilot(3,-18,-63-10*jump-35*hop(3),58,active(3)?'joy':'',.07+.08*bob,.025*bob,bob*6)
 creature(1,-112,-44-49*hop(1),37,active(1)?'joy':'',6,-.19+.11*bob+.6*hop(1),0,3)
 letter(13,-28-64*hop(3),1.04,-.29+.065*bob+.65*hop(3))
 hello(3,-18,33,117,131);hello(1,-112,49,82,95)
 creature(0,76,-40-39*hop(0),35,active(0)?'joy':'panic',3,.27+bob*.12-.76*hop(0))
 creature(2,118,-118-6*bob-25*hop(2),24,active(2)?'joy':'drop',7,.16*bob+.7*hop(2))
 hello(0,76,56,75,82);hello(2,118,-22,64,69)
 for(let j=0;j<3;j++)line(131+j*6,-57-j*8,144+j*7,-62-j*10,'#fa9a2c',3)
 end()
 end()
}
