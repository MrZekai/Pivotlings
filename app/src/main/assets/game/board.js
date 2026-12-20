/* The beam, its sliding support, and the matching tray are all painted in game space. */
function bolt(x,y,r,style='#ac6240'){
 dot(x,y+1.5,r+1,style)
 dot(x,y,r,grad(y-r,y+r,'#fff6bc','#ffcf69','#e9a14d'),style,r*.21)
 line(x-r*.28,y-r*.27,x+r*.28,y+r*.27,style,r*.22)
}
function chevron(x,y,s,dir,col,edge){
 at(x,y,s*dir,0,s)
 path('M-8 -14L6 0L-8 14',null,edge,11)
 path('M-8 -14L6 0L-8 14',null,col,6.6);end()
}
function stand(m){
 at(W/2,Y,S/100)
 const x=m.p*100
 e(0,193,453,19,'#398b9726')
 rect(-455,155,910,37,18,grad(155,191,'#437e8e','#215373'),ink,5)
 rect(-450,155,900,23,11,grad(155,178,'#fcfff0','#afe5df','#7ccad0'),null)
 rect(-408,163,816,12,6,'#27536a')
 for(let j=-13;j<=13;j++){
  const h=j%3===0?8:4
  line(j*28,169-h/2,j*28,169+h/2,'#83bec4',3)
 }
 for(const i of [-1,1])bolt(i*432,167,8,'#3b5978')
 at(x,0)
 const body='M-93 150L-32 48Q0 3 32 48L93 150Q103 168 84 171L-84 171Q-102 168 -93 150Z'
 e(0,182,117,13,'#264e6939')
 path(body,'#12668b',ink,6)
 path('M-88 144L-30 47Q0 7 30 47L88 144Q96 156 78 157H-78Q-96 156 -88 144Z',grad(34,158,'#6ffff1','#2cddca','#0eb3b7'),'#126187',3.3)
 path('M-78 142L-27 56Q-4 18 18 49',null,'#acfbe1',5)
 path('M-67 147L-15 58Q0 37 15 58L68 147Z','#168d9e','#54ebd3',3)
 rect(-108,150,216,34,14,grad(150,185,'#a4fff3','#3fd6cc','#159aa8'),ink,5)
 line(-84,156,84,156,'#d7ffec',4)
 for(let i of [-1,0,1])line(9*i,163,9*i,174,'#12849b',4)
 dot(0,101,36,'#226182',ink,4)
 dot(0,98,33,grad(63,132,'#fff1a8','#ffcb50','#ec8b30'),'#8f4e3a',3.6)
 dot(0,98,23,grad(76,120,'#f5a733','#ffe380'),'#ffe081',2.2)
 star(0,97,15.3,'#fff9cc','#c36f27',2.8)
 end()
 const ready=mode==='ready'
 const alarm=!m.lost&&m.edges.find(e=>e.time>0)
 const t=(ready||alarm)&&!reduceMotion?8*Math.sin(clock*(alarm?9:4.4)):0
 if(alarm){
   const f=.5+.5*Math.sin(clock*12)
   dot(x,98,40+f*3,null,alarm.hold?'#fffdab':'#fffef3',6)
 }
 for(const i of [-1,1]){
  const n=x+i*(151+t)
  if(Math.abs(n)<445){
   if(alarm&&(alarm.hold||i!==alarm.side))continue
   const color=alarm?'#ffdf67':'#fffdee',rim=alarm?'#a93649':'#207084'
   chevron(n,117,alarm?1.32:1.08,i,color,rim)
   if(ready||alarm)chevron(n+i*27,117,1.08,i,color,rim)
  }
 }
 end()
}
function beam(m){
 at(W/2,Y+S*m.cy,S/100,m.a)
 rect(-602,6,1204,45,21,'#442d46','#392b48',4)
 rect(-602,0,1204,44,19,grad(0,44,'#ffec93','#ffb954','#ea873e','#ce6336'),'#683747',5)
 rect(-591,2,1182,10,5,'#fff2ad')
 line(-577,15,577,15,'#ed903a',2)
 for(let i=0;i<11;i++){
   const x=-524+i*96
   const y=22+Math.cos(i*21)*2
   line(x+8,y,x+44,y,'#ffcd70',3.9)
   line(x+28,y+9,x+67,y+9,'#d97741',2.3)
   line(x+47,y,x+53,y,'#ffdc7f',3)
 }
 for(let x of [-372,-188,0,188,372]){
   line(x,3,x,39,'#9b4a3848',2.8)
   line(x+3,4,x+3,39,'#ffdb78',1.8)
 }
 for(const ed of m.edges){
   at(0,0,ed.side,0,1)
   const on=ed.time&&!m.lost
   if(on){
     g.globalAlpha=.73+.22*Math.sin(16*clock)
     dot(553,-18,154,orb(555,-18,151,'#ff343bc8','#ff454300'));g.globalAlpha=1
   }
   rect(525,-4,81,52,15,on?'#fb354a':grad(-3,47,'#ffa275','#ff7354','#eb4948','#be4443'),'#773842',4.6)
   line(541,3,595,3,'#ffd3a0',4)
   for(let x of [541,557,573])line(x,30,x+9,13,'#ffe0a2',6.5)
   rect(514,-4,16,52,6,grad(-4,48,'#fff7c0','#ffd680','#eb9344'),'#8b4c37',3)
   bolt(496,24,7.3)
   if(!m.lost||m.lost.edge!==ed.side){
     rect(592,-16,16,49,7,on?'#ff3657':'#ffc662','#793745',4)
     dot(600,-12,7,'#fff3af')
   }
   if(on)line(540,-7,587,-7,'#fff3bb',5)
   end()
 }
 for(const o of m.balls){
   if(o===m.lost)continue
   const p=o.b.getPosition(),z=m.local(p.x,p.y),d=-z.y-o.r
   if(d<.75){
    g.globalAlpha=clamp(1-d/.75,0,1)
    e(z.x*100,3,o.r*74,5.2,'#66223e63');g.globalAlpha=1
   }
 }
 end()
}
function launcher(m){
 if(m.lost)return
 const {x,y,k}=m.spawnPoint(true),r=R[k],ready=mode==='ready',pct=(1-m.wait/m.duration)
 const prevY=Y+S*y
 const cy=Math.max(prevY-(phone?Math.min(H*.105,S*2.7):0),H*(phone?.216:task.stage<0?.131:.221)+r*S*1.26)
 const cx=W/2+x*S
 const size=S*r*(ready?1:mix(.55,1,pct))
 let base=Y+S*(m.cy+x*Math.tan(m.a))
 for(const o of m.balls){
   const p=o.b.getPosition()
   if(Math.abs(p.x-x)<o.r*.95)base=Math.min(base,Y+S*(p.y-o.r))
 }
 g.save()
 g.globalAlpha=ready?.93:clamp(pct*3,0,.79)
 for(let y=base-S*.29-(1-(clock*2%1))*.243*S;y>cy+size+S*.24;y-=S*.245){
   dot(cx,y,.044*S,'#fffef3','#53aeba',.014*S)
 }
 if(base-cy>size+.69*S){
   at(cx,base-S*.24,S/100)
   path('M-11 -7L0 3L11 -7',null,'#388496',8)
   path('M-11 -7L0 3L11 -7',null,white,5);end()
 }
 const yy=cy+Math.sin(clock*3.1)*.056*S
 if(ready||pct>.08){
   const rad=size+S*.152
   dot(cx,yy,rad,'#ffffff3d','#fffff2ae',.039*S)
   g.beginPath();g.arc(cx,yy,rad,-Math.PI/2,-Math.PI/2+T*(ready?1:pct))
   g.strokeStyle=ready?'#ffffff':'#ffffca';g.lineWidth=.055*S;g.stroke()
   shine(cx+rad*.82,yy-rad*.86,S*.115,'#fffdef')
   shine(cx-rad*.96,yy+rad*.32,S*.075,'#fffdef')
   creature(k,cx,yy,size,'',71,.055*Math.sin(clock*3.1))
 }
 g.restore()
}
function actors(m){
 const alarm=m.edges.find(e=>e.time>0)
 const cheer=banner&&!alarm&&!m.lost?clock-banner.time:2
 for(const o of m.balls){
   const p=o.b.getPosition(),v=o.b.getLinearVelocity()
   const birth=m.tick-o.born,age=m.tick-o.hit
   const drop=!o.grounded
   const jump=age<22?Math.sin(age*.44)*.17*Math.exp(-age*.15):0
   const grow=m.tick-o.flash<16?1-.33*Math.cos((m.tick-o.flash)*.36)*Math.exp(-(m.tick-o.flash)*.19):1
   const tilt=.087*Math.sin(clock*1.6+o.uid*6.86)+clamp(v.x*.061,-.27,.27)+m.a*.7
   // A saved creature starts a ripple of grins along the tray.
   const wave=cheer<1?cheer-(6-banner.side*p.x)*.038:2
   const relieved=wave>=0&&wave<.49
   const exp=o===m.lost||o.edge?'panic':drop?'drop':relieved||m.tick-o.flash<35?'joy':''
   const idle=Math.sin(clock*2.23+o.uid*2.1)*.019
   const squash=jump+idle-clamp(v.y*.011,0,.107)+(relieved&&!reduceMotion?.083*Math.sin(wave*13):0)
   let cy=Y+p.y*S
   if(drop&&phone&&birth<20)cy-=Math.max(0,Math.min(H*.105,S*2.7,cy-(H*.213+o.r*S*1.26)))*(1-ease(birth/20))
   const look=alarm&&!o.edge&&!drop?alarm.side*7:clamp((m.next.x-p.x)*1.5,-4,4)
   creature(o.k,W/2+p.x*S,cy+(o.grounded?squash*o.r*S:0),S*o.r*grow,exp,o.uid,o===m.lost?o.b.getAngle():tilt,squash,look)
 }
}

