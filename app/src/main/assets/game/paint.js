/* Canvas drawing tools. Static layers are cached at the current pixel density. */
const canvas=document.getElementById('stage'), screen=canvas.getContext('2d',{alpha:false})
let g=screen,W=0,H=0,dpr=1,S=1,Y=0,U=1,phone=false,sky,clock=0
const ink='#243657',white='#fffef1',dark='#293358'
function at(x,y,s=1,rot=0,sy=s){
 g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(s,sy)
}
function end(){g.restore()}
function finish(p,f,l,w){
 if(f){g.fillStyle=f;g.fill(p)}
 if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(p)}
}
const paths=new Map()
function path(d,f,l,w=1){
 let p=paths.get(d)
 if(!p){p=new Path2D(d);if(paths.size<320&&d.length<270&&!d.includes('.0000'))paths.set(d,p)}
 finish(p,f,l,w)
}
function e(x,y,a,b,f,l,w=1,rot=0){
 const p=new Path2D();p.ellipse(x,y,a,b,rot,0,T);finish(p,f,l,w)
}
function dot(x,y,a,f,l,w=1){e(x,y,a,a,f,l,w)}
function rect(x,y,w,h,r,f,l,b=1){
 const p=new Path2D();p.roundRect(x,y,w,h,r);finish(p,f,l,b)
}
function line(x,y,a,b,f,w){
 g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=f;g.lineWidth=w;g.stroke()
}
function stops(z,C){
 C.forEach((v,i)=>Array.isArray(v)?z.addColorStop(v[0],v[1]):z.addColorStop(i/(C.length-1),v))
 return z
}
function grad(a,b,...C){return stops(g.createLinearGradient(0,a,0,b),C)}
function orb(x,y,r,...C){return stops(g.createRadialGradient(x,y,0,x,y,r),C)}
function label(str,x,y,size,fill,stroke,width=1,align='center',family='Lilita',weight=400){
 str=localized(str)
 g.textAlign=align;g.textBaseline='middle'
 g.font=weight+' '+size+'px '+family+', "Arial Rounded MT Bold", "Trebuchet MS", sans-serif'
 if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.strokeText(str,x,y)}
 g.fillStyle=fill;g.fillText(str,x,y)
}
function text(str,x,y,size,fill=ink,align='center',weight=650){
 label(str,x,y,size,fill,null,0,align,'Fredoka',weight)
}
function shine(x,y,r,f,rot=0){
 at(x,y,r,rot);path('M0 -1Q.12 -.13 .82 0Q.12 .14 0 1Q-.14 .13 -.82 0Q-.12 -.13 0 -1',f);end()
}
function star(x,y,r,f,l,w=1,rot=0){
 at(x,y,r/25,rot)
 path('M-4 -21Q0 -29 4 -21L10 -11L21 -9Q30 -8 24 -1L15 8L17 19Q18 27 10 23L0 18L-11 23Q-19 27 -17 18L-15 8L-24 -1Q-30 -8 -21 -9L-10 -11Z',f,l,w*25/r)
 end()
}
function makeLayer(w,h,d,fn){
 const off=document.createElement('canvas'), old=g
 off.width=Math.max(1,Math.ceil(w*d));off.height=Math.max(1,Math.ceil(h*d))
 try{
   g=off.getContext('2d');g.scale(d,d);g.lineJoin=g.lineCap='round';fn()
   return off
 }finally{g=old}
}
function cloud(x,y,s,opacity,flip=1){
 at(x,y,s*flip,0,s);g.globalAlpha*=opacity
 const q='M-179 32C-188 8 -160 -20 -121 -10C-127 -46 -84 -68 -53 -52C-19 -121 84 -95 81 -30C104 -48 152 -31 143 1C194 -7 219 41 181 43C116 47 -106 46 -156 45Q-174 43 -179 32'
 path(q,grad(-74,47,'#fffefe','#fff9ec','#fff1d8'),'#fffffa',5)
 path('M-162 25Q-135 4 -105 20C-98 2 -71 -9 -43 3C-36 -39 31 -41 37 -9Q80 -18 88 16Q138 3 163 30Q-23 45 -162 25','#fffaed')
 e(18,49,121,6,'#fff8df');e(-169,59,39,4,'#fff7dd')
 end()
}
function sprig(x,y,s,a,col,vein){
 at(x,y,s,a);path('M0 0Q-25 -20 -13 -50Q9 -44 10 -24Q10 -7 0 0Z',col)
 path('M0 -3Q0 -26 -10 -40',null,vein,2.1);end()
}
function bloom(x,y,s,color='#ff7e8d'){
 at(x,y,s,.18)
 for(let i=0;i<5;i++){g.rotate(T/5);e(0,-8,6.6,8.8,'#41847836')}
 for(let i=0;i<5;i++){g.rotate(T/5);e(0,-10,6.2,8.2,color)}
 dot(0,0,6.7,'#ffb35a');dot(-.5,-1,5.3,'#ffdf67');dot(-1.6,-2.5,2,'#fff9c1');end()
}
function balloon(x,y,s,col='#ff9975',alt='#f48473'){
 at(x,y,s)
 for(let a of [-1,1])line(a*20,24,a*8,62,'#ae8076',2)
 rect(-10,59,20,13,4,'#c88a5b');rect(-12,57,24,5,2,'#f1b56c')
 path('M0 -55C-48 -56 -64 -10 -33 23Q-15 43 -11 49H11Q15 43 33 23C64 -10 48 -56 0 -55',grad(-53,46,'#ffdf92',col,alt))
 path('M0 -55C-35 -50 -43 -16 -18 24L-7 48H7L18 24C43 -16 35 -50 0 -55','#fff6cb')
 path('M0 -55Q-16 -40 -8 9L-4 48H4L8 9Q16 -40 0 -55',grad(-45,46,'#ffd57f',col,alt))
 e(-22,-29,6,12,'#ffffff70',null,1,.62)
 rect(-11,46,22,6,2,'#d58a70')
 end()
}
function hill(x,y,w,h,c1,c2){
 at(x,y,w/100,0,h/160)
 path('M-130 205 Q-94 136 -72 48C-54 -18 22 -21 52 54Q76 157 137 206Z',grad(0,175,c1,c2))
 path('M-60 53Q-48 18 -22 13M-65 71L-64 67',null,'#ffffff46',6)
 end()
}
function tree(x,y,s,c1,c2){
 at(x,y,s)
 rect(-3,-34,6,35,3,'#907865')
 path('M0 -85C22 -82 45 -18 0 -18C-45 -18 -21 -84 0 -85',grad(-84,-18,c1,c2))
 path('M-13 -50Q-14 -59 -7 -69',null,'#fffec75c',5)
 end()
}
function island(x,y,s,side,wind){
 at(x,y,s*side,0,s)
 path('M-177 4Q-118 119 -96 104L-65 142Q-51 152 -37 115Q-14 186 7 122Q42 81 63 108Q82 109 93 86Q138 80 159 0Z',grad(7,143,'#b4847a','#d99d7d','#ffa881'))
 path('M-170 14L-126 31L-99 81L-80 49L-49 57L-37 108L-9 49Q8 38 36 42L49 74L72 40L93 62L134 41L155 12Z','#976d79')
 path('M117 36L89 68L75 86L51 71L31 101L10 125L-4 120L-18 83L8 51L32 62L67 41L107 16Z','#ffc085')
 path('M-169 3Q-171 23 -136 23Q-107 53 -67 34Q-51 55 -5 33Q26 58 47 28Q63 43 82 22Q95 36 131 25Q154 25 163 7',grad(-6,44,'#66c895','#259d91'))
 e(-2,1,168,26,'#7bd286')
 e(-4,-9,162,20,'#b9ed87')
 tree(-91,-11,1.14,'#53d69b','#38afa0');tree(-55,-9,.82,'#a8e477','#58bf85')
 tree(101,-8,.77,'#54d4a9','#3aafa1');tree(130,-1,.58,'#bce775','#77c47c')
 if(wind){
  at(27,-13,.97)
  path('M-28 0L-18 -81L18 -81L31 0Z',grad(-72,0,'#ffe7b5','#fff5cd'))
  path('M13 -78L18 -80L31 0L15 0Z','#f1be87')
  path('M-26 -80Q-15 -104 1 -115Q17 -104 27 -80Z','#fb8070')
  rect(-26,-83,53,6,3,'#df7267');rect(-7,-22,14,24,[6,6,0,0],'#aa7564')
  dot(0,-42,6,'#65949c','#ffbe76',3)
  at(0,-73,1,-.46)
  for(let i=0;i<4;i++){g.rotate(T/4);line(0,0,0,-55,'#ab7c67',3);path('M1 -20L2 -56L12 -53L8 -21Z','#fff8e4','#ce966d',1.5)}
  dot(0,0,7,'#ffd377','#b47460',2);end();end()
 }else{
  tree(18,-7,1.45,'#ffd769','#ff9175');tree(65,-7,.88,'#bde879','#65be77')
 }
 for(let i=0;i<10;i++)e(-128+i*30,-3,14,8+i%4*3,i%2?'#8dd777':'#89de8a')
 path('M-46 6C-30 4 -21 11 -23 30Q-20 142 -14 232H-60L-56 26Q-54 9 -67 7Z',grad(7,232,'#9bfff2','#85dfef','#c6f4f515'))
 path('M-44 19L-42 91M-33 47L-32 64M-48 119L-48 151',null,'#eeffff91',4)
 dot(133,77,6,'#e1ac88');dot(119,96,3,'#d99582');end()
}
function backdrop(){
 const region=currentIsland()
 const locationId=region<3?region:chapter(region)
 const u=Math.min(W/860,H/775)*(phone?1.32:1)
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 let seed=594
 if(locationId===3)rect(0,0,W,H,0,grad(0,H,'#ffb9cf','#b0e8fc','#fffac2','#ffcfea','#97ece0'))
 else if(locationId===1)rect(0,0,W,H,0,grad(0,H,'#fa92a4','#ffcb92','#fff2c8','#a6e2ec','#88bee8'))
 else if(locationId===2)rect(0,0,W,H,0,grad(0,H,'#6655ad','#9989e0','#aec7f7','#ffe4f9','#be9ede'))
 else rect(0,0,W,H,0,grad(0,H,[0,'#65cee9'],[.24,'#96e5ef'],[.48,'#d0f4e3'],[.71,'#fff1c1'],[1,'#ffcc9b']))
 at(W*.47,H*.52)
 dot(0,0,H*.94,orb(0,0,H*.94,'#fffcd962','#feffe200'))
 for(let i=0;i<24;i++){g.rotate(.261799);path('M0 0L-50 -1400L105 -1400Z','#fffdeb11')}end()
 for(let n=0;n<(locationId===2?120:54);n++){
   const x=r()*W,y=r()*H*.77
   if(n%4===0)shine(x,y,u*(4+r()*6),'#ffffefbf',.04)
   else dot(x,y,u*(.8+2*r()),'#fffde7a6')
 }
 cloud(W*.12,H*.19,u*.55,.36)
 cloud(W*.83,H*.13,u*.43,.49,-1)
 cloud(W*.07,H*.365,u*1.25,.95)
 cloud(W*.955,H*.345,u*1.24,.94,-1)
 cloud(W*.31,H*.435,u*.57,.37,-1);cloud(W*.69,H*.495,u*.68,.48)
 cloud(W*.02,H*.63,u*1.8,.87,-1)
 cloud(W*.945,H*.645,u*1.63,.88)
 cloud(W*.475,H*.71,u*1.46,.57)
 if(locationId===2)rect(0,0,W,H,0,grad(0,H,'#5031ab31','#ac8ace44','#ffe8d105'))
 for(let i=0;i<7;i++){
   const x=W*(.02+i*.16),y=H*(.63+r()*.115)
   hill(x,y,W*.143,H-y,'#c2e9cf','#ffecbd')
 }
 for(let i=0;i<7;i++){
   const x=W*(-.04+i*.185),y=H*(.69+r()*.125)
   hill(x,y,W*.134,H-y,'#96dcd0','#d3f0c6')
 }
 if(!phone){
   g.save();g.globalAlpha=.88
   island(W*.031,H*.526,Math.min(u*.88,W/1215*.84),1,true)
   island(W*.977,H*.553,Math.min(u*.84,W/1215*.82),-1,false)
   g.restore()
 }else{
   g.save();g.globalAlpha=.61
   island(W*.9,H*.395,u*.48,-1,true);end()
 }
 cloud(W*.025,H*.788,u*1.55,.91)
 cloud(W*.98,H*.778,u*1.73,.92,-1)
 g.save();g.translate(0,H);g.scale(W/1400,H/800)
 path('M0 -154Q200 -163 416 -66Q646 6 950 -76Q1250 -217 1400 -162V40H0Z',grad(-145,0,'#8edbaf','#c4f1b8'))
 path('M0 -121Q158 -144 342 -64Q642 36 950 -26Q1046 -85 1400 -138V20H0Z',grad(-146,0,'#67caae','#a1e5ab'))
 path('M0 -86Q235 -106 525 -18Q1012 38 1400 -120V20H0Z',grad(-130,0,'#4fc3ac','#9cdf9e'))
 g.restore()
 for(const dir of [1,-1]){
   const us=Math.min(H/790,W/1160)*(phone?1.25:1)
   at(dir===1?0:W,H,us*dir,0,us)
   for(let j=0;j<12;j++){
     let x=j*29-22,y=-94+j*7+Math.sin(j)*18
     dot(x,y,40+r()*36,grad(y-54,y+39,'#c0ef80','#6fce7b','#4db68c'))
   }
   for(let j=0;j<13;j++){
     const x=j*24-23,y=-55+j*6+Math.cos(j*2.7)*12
     dot(x,y,44+r()*28,grad(y-49,y+39,'#61d88b','#21af88','#13918a'))
   }
   for(let i=0;i<17;i++){
     let x=r()*287,y=-66+x*.25+r()*27
     sprig(x,y,.5+r()*.91,r()*2.2-1,i%2?'#93eb76':'#6add9b','#d5f688')
     if(i%3===0)bloom(x,y-.8,r()*.51+.55,i%2?'#ff8b89':'#fffad9')
   }
   for(let j=0;j<10;j++)dot(j*36-22,8+4*j,42+r()*19,grad(-48,37,'#38bd90','#119286','#0e777a'))
   for(let x of [25,118,193,248])bloom(x,-35+(x-40)*.103,r()*.55+.68,r()<.5?'#ff8792':'#ffedbc')
   end()
 }
 paintedSky(region)
}
