/* Four air routes, one streaming player, and the nine music challenges. */
const districts=['Papatya İskelesi','Bakır Fener','Yıldız Rasathanesi','Bulut Sahnesi']
const discs=['Stampede in Slippers','Whisker Gust','Paper Moon','Left Sock Waltz','Clockwork Bees','Brass Breakfast','Comet Tail','The Lost Echo','Night Train to Vega','Cloud Carnival','Wrong Way March','Twelve Letters Home']
const minuteMarks=['1:26','1:29','1:30','1:11','1:29','1:23','1:42','1:13','1:31','1:30','1:23','1:17']
const colors=['#067f79','#ae432d','#5445aa','#b52f65']
const chapter=i=>Math.max(0,Math.floor(i/3))
const stampTotal=w=>profile.delivered.slice(w*3,w*3+3).filter(Boolean).length
const captions=[
 ['Vals Sokağı','Biri çorap mı söyledi?','İki sol ayak!','Sağa dönmek iptal.'],
 ['Bal Kulesi','Bir çiçek, bir de ben…','Bu ne vızıltı?','Arılar da bilet alsın!'],
 ['Sis Düdüğü','Ben çok sessiz çalarım.','PAAARP!','Fener bile uyandı!'],
 ['Kuyruklu Yıldız','Bir dilek tutuyorum.','Yıldız bana takıldı!','Dilek beni tuttu.'],
 ['Yankı Mağarası','Burada kimse var mı?','Var mı? Var mı?','Üç kişilik bilet kesmişler!'],
 ['Gök Rayları','Tren kaçta?','Düt düt!','Ben trenmişim!'],
 ['Uçan Panayır','Sadece bir balon istedim.','Uçak hafifledi!','İnişi kim düşünmüştü?'],
 ['Ters Bando','Bir, iki, sol!','Öbür sol!','Geri geri de alkışlanıyorum.'],
 ['Büyük Konser','Herkes hazır mı?','Sahne bizim!','Bir daha mı? Ben varım!']
]
for(const [n,[place,line,tag,note]] of captions.entries()){
 stories.push({place,line,tag,note,who:stages[n+3].kind,title:stages[n+3].name})
 toneColors.push(colors[chapter(n+3)])
}
const plate=new Image()
plate.onload=()=>{
 if(typeof render==='function'&&W>=1&&H>=1&&sky){cachedIsland=-8;render()}
}
plate.src='islands.webp'
function panorama(w,x,y,width,height,opacity=1){
 if(!plate.naturalWidth)return
 g.save();g.globalAlpha=opacity
 const cut=plate.height/4,trim=4
 g.drawImage(plate,0,w*cut+trim,plate.width,cut-trim*2,x,y,width,height);g.restore()
}
function paintedSky(i){
 if(!plate.naturalWidth||i<0||W<1||H<1)return
 const w=chapter(i),y=phone?H*.191:0
 const height=phone?Math.min(H*.31,W*.53):H*.575
 const width=Math.max(W,height*2.7)
 const x=-(width-W)*.74
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d')
 layer.width=Math.max(1,Math.round(W*dpr));layer.height=Math.max(1,Math.round(height*dpr))
 ctx.setTransform(dpr,0,0,dpr,0,0)
 ctx.drawImage(plate,0,w*384+4,1024,376,x,0,width,height)
 const mask=ctx.createLinearGradient(0,0,0,height)
 mask.addColorStop(0,phone?'#0000':'#000');mask.addColorStop(.21,'#000')
 mask.addColorStop(.58,'#000');mask.addColorStop(1,'#0000')
 ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,W,height)
 g.save();g.globalAlpha=phone?.65:.44
 g.drawImage(layer,0,y,W,height);g.restore()
}
const recordPlayer={
 n:0,volume:0,playing:-1,bad:0,audio:null,suspended:false,
 set(n,volume){
   if((n!==13&&(!profile.sound||!profile.music))||this.suspended||document.hidden||ads.busy){n=volume=0}
   if(this.n===n&&volume===this.volume)return
   this.n=n;this.volume=volume
   if(device?.track){device.track(n,volume);return}
   if(!n){this.audio?.pause();return}
   if(!this.audio||this.audio.id!=='cue'+n){
    this.audio?.pause()
    const a=this.audio=new Audio(n===13?'encore.m4a':'radio/'+String(n).padStart(2,'0')+'.ogg')
    a.id='cue'+n;a.loop=n!==13;a.preload='auto'
    a.onerror=()=>{if(a===this.audio)this.failure(n)}
   }
   if(n===13)this.audio.currentTime=0
   this.audio.volume=volume/100
   if(this.audio.paused)this.audio.play().catch(e=>{if(e.name!=='AbortError'&&n===this.n)this.failure(n)})
 },
 failure(n){this.bad=n;lab.event('musicFallback',n);if(mode==='radio')toast('Parça açılamadı')},
 sync(){
   const i=task.stage<0?profile.recentDisc:task.stage
   if(mode==='share'&&studio.audition&&studio.music&&studio.video&&!studio.job){this.set(13,46);return}
   if(mode==='radio'&&this.playing>=0){this.set(this.playing+1,77);return}
   if(mode==='ready'||mode==='playing'){
     this.set(i+1,run?.edges.some(e=>e.time>0)?10:mode==='ready'?21:32)
     return
   }
   if(sceneMode()){this.set(currentIsland()+1,16);return}
   this.set(0,0)
 }
}
let zonePage=0,radioReturn='home',returnShelf=0
function tourStart(){
 const first=pending()
 return first<0?3:chapter(first)
}
function worldNav(w){
 return '<div class="world-nav">'+districts.map((name,i)=>btn('world'+i,'<b>'+(i+1)+'</b><small>'+stampTotal(i)+'/3</small>','tab '+(i===w?'on':''),i*3>profile.unlocked?'lock':'')).join('')+'</div>'
}
function bannerArt(w,caption){
 return '<div class="chapter ch'+w+'"><div><small>'+caption+'</small><strong>'+districts[w]+'</strong></div></div>'
}
function routeMenu(){
 const w=zonePage,base=3*w
 const next=profile.express?.next
 const done=stampTotal(w)
 const time=profile.worldBests[w]
 const tip=base>profile.unlocked?'Önce '+base+'. uçuşu tamamla.':time?'Altın Pul · '+raceTime(time):done===3?'Altın Pul için üç uçuşu sırayla tek denemede bitir.':
   w===0?'Yıldızı kaydır. Her teslimatta yeni bir şarkı aç.':w===1?'İki ses arasından seç. Sonraki notayı seçimin belirler.':w===2?'Işığı yakala, yankıyı hatırla ve treni çalıştır.':'Topladığın notaları konserde buluştur.'
 return head('BULUT POSTASI    ·    '+lettersSent()+' / 12','Macera')+bannerArt(w,'ADA 0'+(w+1))+
  worldNav(w)+'<div class="stops">'+stages.slice(base,base+3).map((s,k)=>{
    const i=base+k,lock=i>profile.unlocked,got=profile.delivered[i],b=profile.stages[i]
    return btn('stage'+i,'<span class="stamp">'+ava(s.kind,lock?'silhouette':'')+'</span><span><strong>'+(i+1)+' · '+s.name+'</strong><small>'+(got?b.assistedOnly?'✓  '+localized('Yardımlı tur'):'✓  '+raceTime(b.time*60)+' · '+b.best+' puan':progressText(i))+'</small></span><span class="arrow">'+pic(lock?'lock':got?'check':'arrow')+'</span>','stop '+(lock?'':got?'aqua':'go'),'',lock)
   }).join('')+'</div><p class="route-tip">'+tip+'</p>'+duo(btn('album','Albüm','','album'),btn('radio','Radyo','','music'))
}
function albumMenu(){
 const w=zonePage
 return head('KOLEKSİYON  ·  '+lettersSent()+' / 12','Anı albümü')+bannerArt(w,profile.worldBests[w]?'ALTIN PUL  ·  '+raceTime(profile.worldBests[w]):'ADA 0'+(w+1))+
 worldNav(w)+'<div class="photos">'+stages.slice(3*w,3*w+3).map((s,k)=>{
    const i=w*3+k,b=profile.stages[i]
    return btn('photo'+i,ava(s.kind,b?'':'silhouette')+(b?sname[s.kind]:pic('lock')),'','',!b)
 }).join('')+'</div><p>Bir karta dokun. Teslimatı tekrar izle.</p>'+
 strip([[profile.best,'Sonsuz rekor'],['×'+profile.combo,'Kombo'],[profile.saves,'Kurtarış']])+
 wide('radio','Plaklarımı dinle','go','music')+wide('map','Maceraya dön','aqua','map')
}
function radioMenu(){
 const w=zonePage,active=recordPlayer.playing
 const current=active<0?profile.recentDisc:active
 return head('UÇUŞ RADYOSU    ·    '+lettersSent()+' / 12','Plaklarım','radioBack')+
  '<div class="turntable ch'+chapter(current)+'">'+
  '<div class="disc '+(active>=0?'spin':'')+'">'+ava(stages[current].kind)+'</div><strong>'+discs[current]+'</strong></div>'+
  worldNav(w)+'<div class="tracks">'+discs.slice(w*3,w*3+3).map((title,k)=>{
    const i=w*3+k,lock=i>0&&!profile.delivered[i]
    return btn('track'+i,'<span>'+title+'<small>'+minuteMarks[i]+' · '+(lock?(i+1)+'. uçuşta açılır':stages[i].name)+'</small>',i===active?'aqua':'',lock?'lock':i===active?'pause':'play',lock)
  }).join('')+'</div><p>İlk plak hediye. Her teslimatta bir plak kazan.</p>'+
  (!profile.music||!profile.sound?wide('enableSongs','Müziği aç','go','music'):wide('map','Maceraya dön','go','map'))
}
function playPart(i,n,x,delay=0){
 const offsets=[0,2,4,7,9,12,14,16,19,21]
 const sign=x<-.7?-1:x>.7?1:0
 const f=(i%2?261.63:293.66)*2**(offsets[(n*2+5+sign*2)%8]/12)
 sound.note(f*.996,f,.29,.48,delay,'triangle')
 sound.note(f*1.98,f*2,.128,.31,delay+.043)
 sound.note(f/2,sign<0?f*.75:f*1.26,.14,.32,delay+.115)
}
function musicCommand(key){
 if(key==='myTune'){
   const v=profile.variants[lastCard];if(!v)return true
   if(!profile.sound){toast('Önce sesleri aç');return true}
   sound.unlock();sound.mute(false)
   v.forEach((x,n)=>playPart(lastCard,n,x,.235*n))
   lab.event('myTune',lastCard+1,v.length)
   return true
 }
 if(key.startsWith('world')){
   zonePage=+key.slice(5);refresh();return true
 }
 if(key==='radio'){
   radioReturn=mode;returnShelf=zonePage;zonePage=chapter(profile.recentDisc);page('radio');return true
 }
 if(key==='radioBack'){zonePage=returnShelf;page(radioReturn);return true}
 if(key==='enableSongs'){
  profile.music=profile.sound=sound.enabled=true;sound.unlock();sound.mute(false);commit();refresh();return true
 }
 if(key.startsWith('track')){
   const n=+key.slice(5)
   if(n<0||n>=12||n>0&&!profile.delivered[n])return true
   if(!profile.music||!profile.sound){toast('Önce müziği aç');return true}
   recordPlayer.playing=recordPlayer.playing===n?-1:n
   profile.recentDisc=n;commit();recordPlayer.sync();lab.event('listen',n+1,recordPlayer.playing>=0);refresh(true);return true
 }
 return false
}
function musicJob(m){
 const i=task.stage,a=m.edges.find(e=>e.time>0)
 const v=verse(m,task),{code,x,hold,age,preview,reveal,waiting}=v
 const title=({D:'İlk sesi seç',A:'Karşı ses',B:'Düz uçuş',E:'Yankı',M:'Gezgin nota',O:'Kayan yıldız',L:'Sol zil',R:'Sağ zil',W:'Fırtına',K:'Tren zili'})[code]||'Teslim edildi'
 let advice='Işığı yakala',aim=x,dual=false
 if(code==='D'){advice='Bir taraf seç';dual=true}
 if(code==='A')advice=aim<0?'Şimdi sola':'Şimdi sağa'
 if(code==='B'){
   const dx=x-m.p
   advice=Math.abs(dx)>v.band.radius?(dx<0?'Biraz sola':'Biraz sağa'):
      task.reason==='hold'?'Dengedesin!':task.reason==='flat'?'Tepsi düzelsin':'Burada dur'
 }
 if(code==='W'){advice='Kırmızıyı bekle';aim=null}
 if(code==='E'){
   advice=preview?'Sırayı hatırla':reveal?['Sola git','Sağa git','Ortaya gel'][v.ix]:'Sıra sende'
   if(!reveal||preview)aim=null
 }
 if(code==='K'){advice=waiting?'Eşler birleşsin':'Şimdi dengele';if(waiting)aim=0}
 if(code==='M'||code==='O')advice='Işığı takip et'
 if(task.reason==='hold'&&code!=='M'&&code!=='O'&&code!=='B')advice='Burada sabit tut'
 if(task.at&&age<28){advice='Nota sende!';aim=null;dual=false}
 if(a){advice=a.hold?'Sabit tut':a.side<0?'Sola kaydır':'Sağa kaydır';aim=a.side*3.1;dual=false}
 return {i,a,c:null,open:false,wind:false,title,advice,aim,f:task.held/hold,dual,v}
}
function playCue(m,j){
 const {v,i,a}=j,def=stages[i],n=def.count
 text(stories[i].place,-151,-25,14,colors[chapter(i)],'left')
 text(j.title,-151,-1,20,ink,'left')
 text(task.done.length+' / '+n+' nota',-151,23,14,'#397183','left')
 line(-5,-28,-5,28,'#b4d7e1',2)
 if(v.code==='E'){
    for(let k=0;k<3;k++){
      const ok=k<task.done.length,x=27+k*49
      dot(x,-2,20,ok?'#68edbd':'#ffe995',ink,2)
      if(!ok&&!v.reveal)text('?',x,-2,22,ink)
      else if(k===2)star(x,-2,12,'#ffb44c',ink,1.8)
      else chevron(x,-2,.69,k?1:-1,'#18cabd',ink)
    }
 }else{
   const gap=Math.min(28,128/Math.max(1,n-1)),x0=78-gap*(n-1)/2
   for(let k=0;k<n;k++){
     const x=x0+k*gap,on=k<task.done.length,live=k===task.done.length
     const u=Math.min(11,gap*.42)
     dot(x,16,u,on?'#11bc94':live?'#ffcd49':'#e2eef2',on?'#147a68':'#41687f',1.8)
     if(on)dot(x,16,u*.46,white)
   }
   text(a?'Kurtar!':j.dual?'Sol veya sağ':v.code==='W'?'Rüzgâr':v.code==='K'&&v.waiting?'Birleşme':v.code==='B'?'Denge':v.code==='O'||v.code==='M'?'Takip':j.aim!=null?(j.aim<0?'Sol':'Sağ'):'Bravo!',78,-14,18,ink)
 }
}
function songFeedback(m,j){
 if(!phone||j.a||m.lost)return
 const v=j.v
 const sub=v.code==='E'?(v.preview?'Sol   ·   Sağ   ·   Orta':'Yıldız ortayı gösterir'):v.code==='D'?'Seçtiğin ses melodiyi değiştirir':v.code==='B'?'Yıldızın ortasını yeşil alanda tut':v.code==='W'?'Uç kızarınca oku izle':v.code==='K'?'Birleşince zili dengele':v.code==='O'||v.code==='M'?'Hareket eden bölgenin içinde kal':'Hedefin üzerinde kısa bir an dur'
 text(sub,W/2,H*.945,Math.min(W*.038,15),'#174960')
}
function musicNote(x,y,s,c,rot=0){
 at(x,y,s,rot)
 e(-6,6,6.6,4.7,c,ink,1.7,-.26)
 line(0,6,0,-12,ink,3);path('M0 -12Q6 -8 10 -11L10 -4Q5 -2 0 -6Z',c,ink,1.5)
 end()
}
function strike(z){
 playPart(task.stage,z.done-1,z.x)
 if(z.done%2===0)rollAt=clock
 callPilot('joy',z.done%3===0?'yes':null)
 lab.event('tone',task.stage+1,z.done,z.code,z.x,z.pts)
}
function comicProps(i,t){
 if(i<3||t<1.04)return
 const d=t-1.04
 const b=reduceMotion?0:Math.sin(d*5)
 const pop=reduceMotion?1:Math.min(1,d*4.4)*(1+.23*Math.sin(d*18)*Math.exp(-2.2*d))
 at(0,0,pop)
 if(i===3){
   for(const k of [-1,1]){
    at(-38+k*39,29,1,.28*k*b)
    path('M-8 0L10 0L7 25Q-1 48 -28 42Q-45 38 -34 26L-8 19Z',k>0?'#66e9e9':'#ef6292',ink,3)
    line(-5,8,7,8,white,4);line(-5,14,7,14,'#ffc946',4);end()
   }
 }else if(i===4){
    for(let n=0;n<4;n++){
     const a=t*3+1.57*n
     at(97*Math.sin(a),-63+39*Math.cos(a),.92,.17*Math.cos(a))
     e(-5,-10,5,10,'#edffff',ink,1.4,-.54)
     e(5,-9,5,10,'#edffff',ink,1.4,.42)
     e(0,0,13,9,'#ffdb3a',ink,2.4)
     line(-5,-6,-5,6,ink,3.8);line(0,-6,0,6,ink,3.8);dot(7,-2,1.7,ink);end()
    }
 }else if(i===5||i===8){
   at(4,-39,1,-.12+.05*b)
   path('M0 -6L31 -9L64 -31L64 25L31 7L0 5Z','#ffc840',ink,3)
   e(64,-3,10,28,'#ad4e2f',ink,3);line(31,-7,31,5,white,3)
   for(let n=0;n<3;n++)musicNote(93+n*13,-11-22*n+5*b,.68,'#ffea60')
   end()
   if(i===8)for(let k=0;k<3;k++){dot(-60+k*49,43,15,ink);dot(-60+k*49,43,9,'#ee6b46',white,2)}
 }else if(i===6){
   for(let n=0;n<7;n++)star(103*Math.sin(t*.9+n*T/7),-60+40*Math.cos(t*.9+n*T/7),n===1?20:9,'#ffec60','#9c492c',2,t*.5+n)
 }else if(i===7){
   for(let k of [-1,1])creature(3,78*k,-54+11*k*b,26,'drop',k+7,.15*k)
 }else if(i===9){
  for(let n=0;n<4;n++){
   const k=n<2?-1:1,x=k*(72+n%2*34),y=-68-19*(n%2)+8*Math.sin(t*3+n)
   line(49*k,8,x,y,ink,1.1);e(x,y,18,23,['#ff6661','#13dcc2','#ffc644','#c58aff'][n],ink,2.2)
   e(x-7,y-9,3,6,white)
  }
 }else if(i===10){
   at(0,-88-4*b,1,.1*b)
   path('M-30 13L-31 -26L32 -26L29 13Z','#ed514f',ink,3)
   rect(-35,3,70,10,5,'#184f85',ink,2)
   line(-29,-18,30,-18,'#ffda44',4)
   star(0,-5,9,'#ffe04b',ink,1.7);end()
   for(let k of [-1,1]){at(k*58,-26,1,k*(.5+.55*b));line(0,0,0,-38,ink,4);dot(0,-38,6,'#ffe049',ink,2);end()}
 }else{
   for(let k=0;k<4;k++){
    const a=3.14*k/3
    creature([3,1,2,4][k],108*Math.cos(a),-40-58*Math.sin(a)+8*Math.sin(k+t*5),23,'joy',k+42,Math.sin(k+t)*.14)
    musicNote(-103+k*66,35+9*Math.sin(k+t*4),1.1,'#ffc041')
   }
 }
 end()
}
