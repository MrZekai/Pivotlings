/* The five-second ring contains game-space transforms, never screen pixels or device data.
   The Android side requests one frame at a time only after a deliberate export. */
const STORE_URL='' // Fill only after the public Play listing exists.
const SHARE_FPS=20, SHARE_FRAMES=140, MOTION_FRAMES=100
const reel={
  frames:new Array(MOTION_FRAMES),total:0,latest:null,
  reset(){this.total=0;this.frames.fill(null);this.latest=null},
  sample(m,final=false){
    if(!final&&m.tick%3)return
    const danger=m.edges.find(e=>e.time>0)
    const f={tick:m.tick,p:m.p,a:m.a,cy:m.cy,score:m.score,saves:m.saves,
      combo:m.bestChain,merges:m.merges,notes:task.done.length,danger:danger?.side||0,
      balls:m.balls.map(o=>{
        const pos=o.b.getPosition()
        return [o.k,pos.x,pos.y,o.uid,o.grounded,o===m.lost||o.edge?'panic':o.flash>m.tick-24?'joy':o.grounded?'':'drop',m.tick-o.flash,o===m.lost]
      })}
    const previous=(this.total+MOTION_FRAMES-1)%MOTION_FRAMES
    if(this.frames[previous]?.tick===m.tick)this.frames[previous]=f
    else this.frames[this.total++%MOTION_FRAMES]=f
  },
  done(win){
    this.sample(run,true)
    const frames=[]
    for(let n=Math.max(this.total-MOTION_FRAMES,0);n<this.total;n++)frames.push(this.frames[n%MOTION_FRAMES])
    this.latest={stage:task.stage,win,frames,assisted,finish:frames[frames.length-1],gold:!!task.gold}
  }
}
const words=(tr,en)=>profile.language==='tr'?tr:en
function filmTitle(c){
 return c.stage<0?words('Sonsuz uçuş','Endless flight'):(c.stage+1)+'  ·  '+localized(stages[c.stage].name)
}
function challenge(c){
 if(c.assisted)return words('Bir şans daha, bir tur daha!','One more chance, one more run!')
 if(c.album)return words('Bu uçuşu sen de tamamla!','Your turn to fly!')
 if(!c.win)return words('Daha uzun dayanır mısın?','Can you last longer?')
 return words('Süremi geçebilir misin?','Can you beat my time?')
}
function filmMetric(c,f){
 if(c.album)return words('Anı kartı','Postcard')
 const seconds=(f.tick/60).toFixed(2)
 return c.assisted?localized('Yardımlı tur'):words(seconds.replace('.',',')+' sn',seconds+' s')
}
function shareText(c){
 const f=c.finish
 return 'Pivotlings • '+filmTitle(c)+' • '+f.score+words(' puan',' pts')+' • '+filmMetric(c,f)+
   '\n'+challenge(c)+' #Pivotlings'+(STORE_URL?'\n'+STORE_URL:'')
}
function albumFlight(i){
 const v=profile.stages[i]?.postcard
 if(!v)return null
 return {album:true,win:true,stage:i,frames:[],finish:{...v,tick:0,notes:stages[i].count,balls:v.balls.map(b=>[...b,'joy',90,false])}}
}
function movieBackdrop(c){
 const layer=document.createElement('canvas')
 layer.width=1080;layer.height=1920
 const old=g
 try{
   g=layer.getContext('2d',{alpha:false});g.scale(3,3);g.lineCap=g.lineJoin='round'
   const w=chapter(Math.max(0,c.stage)),pal=[
    ['#52cbef','#a1f3f6','#fff4c3','#4cbcac'],['#ff8b75','#ffdec0','#fff1b2','#ff9581'],
    ['#524394','#9a98f2','#f6d2ff','#8a8ade'],['#ec7c9b','#ffd5ce','#fff2bb','#dc72a3']
   ][w]
   rect(0,0,360,640,0,grad(0,640,...pal))
   if(plate.naturalWidth>0){
    panorama(w,-272,84,730,272)
    rect(0,83,360,112,0,grad(83,195,pal[0],pal[0]+'00'))
    rect(0,220,360,139,0,grad(220,359,pal[2]+'00',pal[2]))
   }
   cloud(-8,285,.62,.81);cloud(355,256,.46,.76,-1)
   cloud(25,477,.89,.87);cloud(324,460,.82,.83,-1)
   hill(115,562,174,174,'#94e6ba','#3192a3');hill(330,550,142,151,'#7ee0c0','#3191ab')
   for(let i=0;i<13;i++){
     const x=i*31+4
     dot(x,633+13*Math.cos(i*26),32,i%2?'#16868b':'#36b597')
     if(i%3===0)bloom(x,606+Math.sin(i)*12,.72,i%2?'#fc755c':'#ffd353')
   }
   logo(180,60,.71)
   at(180,116,1,-.018)
   rect(-103,-15,206,34,16,'#20577b',ink,2)
   rect(-103,-18,206,34,16,'#fffbdf',ink,2)
   letter(-82,-1,.49,-.14)
   text(filmTitle(c),9,-1,16,ink)
   end()
 }finally{g=old}
 return layer
}
function drawReplay(c,f,t,close){
 const level=c.stage,ref=level<0?0:level,hero=stories[ref].who
 const alarm=f.danger&&!close
 const boardTop=Math.max(3,...f.balls.map(o=>-o[2]+1.42*R[o[0]]))
 S=Math.min(26.25,162/boardTop);Y=332
 const finish=t>=5?Math.min(1,(t-5)*3):0
 const pct=(t*2.85)%1,phase=reduceMotion?0:t
 const dx=close?0:Math.sin(phase*1.85)*54
 for(let n=0;n<10;n++){
   const a=n*1.79+phase*.72
   shine(180+163*Math.sin(a),202+57*Math.cos(a*2.5),3.5+Math.sin(a),white,a)
 }
 const y=boardTop*S>101?163:194
 plane(180+dx,y+5*Math.sin(phase*5),boardTop*S>101?.38:.60,hero,alarm||close&&!c.win?'panic':close?'joy':'',
   .09*Math.sin(phase*4)+(!reduceMotion&&close&&c.win&&t<5.48?T*ease(finish):0),f.p*1.4)
 if(close&&c.win){
  for(let n=0;n<27;n++){
    const a=(n*71)%347+7,b=142+(n*123+t*(48+n%5*25))%268
    at(a,b,1,n+t*5)
    rect(-1.7,-4,3.4,8,1,['#ff655c','#fff4be','#ffc132','#08a7a1','#7c77d5'][n%5]);end()
  }
 }
 const balls=f.balls.map(z=>({r:R[z[0]],lost:z[7],b:{getPosition:()=>({x:z[1],y:z[2]})}}))
 const m={...f,balls,local:Arena.prototype.local,lost:balls.find(b=>b.lost),
   edges:[-1,1].map(side=>({side,time:alarm===side?1:0}))}
 stand(m);beam(m)
 for(const [k,x,yy,uid,grounded,expression,age,lost] of f.balls){
   if(lost&&yy>3)continue
   const r=R[k]*S
   const squish=grounded?.025*Math.sin(uid+phase*7):0
   const burst=age>=0&&age<18
   if(burst){
     for(let n=0;n<8;n++){
       const a=n*T/8
       shine(180+x*S+(r+age)*Math.cos(a),Y+yy*S+(r+age)*Math.sin(a),5*(1-age/18),'#fff49d',a)
     }
   }
   creature(k,180+x*S,Y+yy*S+squish*r,r,close&&c.win?'joy':expression,uid,
     m.a+.115*Math.sin(uid+phase*3),squish,-x*.85)
 }
 if(!close){
   const count=level<0?f.merges:f.notes,limit=stages[level]?.count
   const on=alarm?'#fa6b57':'#23cbad'
   rect(68,390,224,8,4,'#2b4d70')
   rect(70,392,220*(alarm?1:limit?count/limit:Math.min(1,pct)),4,2,on)
   if(alarm)chevron(180+alarm*122,394,.66,alarm,'#ff624f',ink)
 }
}
function drawTicket(c,f,close,t,prior){
 const tone=close?'#ffe188':'#fff9e6'
 const x=176,y=460
 at(x,y,.96,close?-.024:0)
 rect(-141,-51,282,111,24,'#205c7c',ink,2.4)
 rect(-141,-56,282,110,24,tone,ink,2.6)
 rect(-133,-48,266,94,18,null,'#c28f4a',1.25)
 const pop=f.saves>prior.saves?words('SON ANDA!','CLUTCH SAVE!'):
    f.combo>1&&f.combo>prior.combo?'×'+f.combo+words(' KOMBO!',' COMBO!'):
    f.danger?words('UCA DİKKAT!','WATCH THE EDGE!'):words('DENGE SENDE','HOLD STEADY')
 const labelTop=c.album?words('ANI KARTI','POSTCARD'):close?
   (c.win?c.gold?words('ALTIN PUL','GOLD STAMP'):words('TESLİMAT TAMAM','DELIVERED'):
   words('UÇTAN KAÇTI!','OVERBOARD!')):pop
 text(labelTop,0,-34,12.5,'#09675e')
 for(let k of [-1,1])star(k*107,-4,13.8,'#ffbb37','#8f4b31',1.7,k*.17+t*.07)
 label(String(f.score),0,-5,40,ink,white,3)
 const stat=c.album?localized(stages[c.stage].name):filmMetric(c,f)+'    ·    ×'+f.combo+words(' kombo',' combo')+'    ·    '+f.saves+words(' kurtarış',' saves')
 text(stat,0,30,13.3,ink)
 end()
 const caption=close?challenge(c):words('Yıldızı kaydır, dengeyi koru!','Slide the star, keep it level!')
 label(caption,176,538,16.3,white,ink,4,'center','Fredoka',700)
}
function drawFlight(target,c,index,photo=false){
 const t=photo?6.66:index/SHARE_FPS,close=t>=5
 const n=Math.min(c.frames.length-1,Math.floor(index*c.frames.length/MOTION_FRAMES))
 const f=close||!c.frames.length?c.finish:c.frames[n]
 const old={g,W,H,S,Y,clock,phone}
 try{
   W=360;H=640;phone=true;clock=t
   g=target.getContext('2d',{alpha:false});g.setTransform(target.width/W,0,0,target.height/H,0,0)
   g.lineJoin=g.lineCap='round'
   if(!c.back)c.back=movieBackdrop(c)
   g.drawImage(c.back,0,0,360,640)
   drawReplay(c,f,t,close);drawTicket(c,f,close,t,c.frames[Math.max(0,n-12)]||f)
 }finally{({g,W,H,S,Y,clock,phone}=old)}
}

const studio={back:'home',clip:null,job:null,serial:0,video:false,music:true,lastPreview:0,timer:0}
const videoAvailable=()=>studio.clip?.frames.length>=10
function openStudio(){
 const fromAlbum=mode==='photo'
 const c=fromAlbum?albumFlight(lastCard):reel.latest
 if(!c)return
 studio.clip=c;studio.back=mode;studio.music=profile.music&&profile.sound;studio.audition=true
 studio.video=videoAvailable()
 studio.lastPreview=0;studio.started=performance.now()
 lab.event('shareOpen',c.stage+1,studio.video?'video':'photo')
 page('share')
}
function exitStudio(){
 if(studio.job){cancelMedia();return}
 const backPage=studio.back
 if(studio.clip)studio.clip.back=null
 studio.clip=null
 page(backPage)
}
function sharePanel(){
 const v=studio.video,busy=!!studio.job
 return head('PIVOTLINGS  /  9:16','Uçuşunu paylaş','closeShare')+
 '<div class="studioGrid"><div class="clipArea"><canvas width="360" height="640" id="clipPreview" aria-label="Uçuş önizlemesi"></canvas></div><div class="clipTools">'+
 (busy?'<p class="clipTitle">'+(v?'Video hazırlanıyor':'Fotoğraf hazırlanıyor')+'</p><progress id="clipProgress" max="100" value="0"></progress><p id="clipPct">0%</p>'+
    wide('cancelMedia','İptal','aqua','back'):
 '<div class="clipChoice">'+btn('asPhoto','Fotoğraf',v?'':'selected','photo')+
 (videoAvailable()?btn('asVideo','Video · 7 sn',v?'selected':'','video'):'')+'</div>'+
 (v?row('Klip müziği','Encore Postcard',toggle('clipMusic',studio.music)):'<p class="dims">1080 × 1920 · JPG</p>')+
 wide('sendMedia',v?'Videoyu paylaş':'Fotoğrafı paylaş','go','share')+
 wide('storeMedia','Telefona kaydet','aqua','down')+
 '<p class="clipNote">Paylaşacağın uygulamayı sen seçersin.</p>')+
 '</div></div>'
}
function previewShare(now,force=false){
 if(mode!=='share'||!studio.clip||(studio.job&&!force))return
 if(!force&&(!studio.video||reduceMotion||now-studio.lastPreview<60))return
 const preview=$('clipPreview')
 if(!preview)return
 studio.lastPreview=now
 const i=Math.floor(((now-studio.started)%7000)/50)
 drawFlight(preview,studio.clip,clamp(i,0,139),!studio.video||reduceMotion)
}
function studioCommand(key){
 if(key==='shareFlight'&&['won','over','photo'].includes(mode)){openStudio();return true}
 if(mode!=='share')return false
 if(key==='closeShare'){exitStudio();return true}
 if(key==='cancelMedia'){cancelMedia();return true}
 if(studio.job)return true
 if(key==='asPhoto'||key==='asVideo'){
    studio.video=key==='asVideo'&&videoAvailable()
    studio.audition=true;studio.started=performance.now()
    if(studio.video&&recordPlayer.n===13)recordPlayer.set(0,0)
    recordPlayer.sync();refresh()
 }else if(key==='clipMusic'){
   studio.music=!studio.music;studio.audition=true;studio.started=performance.now()
   recordPlayer.sync();refresh()
 }
 else if(key==='sendMedia'||key==='storeMedia')exportFlight(key==='storeMedia')
 return true
}
function endMedia(result){
 const job=studio.job
 if(!job)return
 clearTimeout(studio.timer)
 lab.event('shareResult',job.video?'video':'photo',result,Math.round(performance.now()-job.since))
 lab.flush()
 studio.job=null
 if(job.output)job.output.width=job.output.height=1
 if(mode==='share'){studio.started=performance.now();refresh()}
 if(result==='failed')toast(job.video?'Video oluşturulamadı. Fotoğrafı dene.':'Fotoğraf oluşturulamadı')
}
function cancelMedia(result='cancel'){
 const job=studio.job
 if(!job)return
 try{device?.cancelShare(job.id)}catch{}
 endMedia(result)
}
function shareTimeout(job){
 clearTimeout(studio.timer)
 studio.timer=setTimeout(()=>{if(job===studio.job)cancelMedia('failed')},16000)
}
function exportFlight(save){
 if(!studio.clip||studio.job||!device?.beginShare){toast('Android uygulamasında paylaşabilirsin');return}
 const video=studio.video
 const output=document.createElement('canvas')
 output.width=video?720:1080;output.height=video?1280:1920
 const job=studio.job={id:++studio.serial,next:0,since:performance.now(),output,video}
 studio.audition=false;recordPlayer.sync();sound.mute(true)
 lab.event('shareStart',video?'video':'photo',save?'save':'send',video&&studio.music)
 refresh();shareTimeout(job)
 try{device.beginShare(job.id,video,!!(video&&studio.music),save,shareText(studio.clip))}
 catch{cancelMedia('failed')}
}
function shareEvent(key,value){
 if(key==='shareSaved'){
   lab.event('shareSaved',value)
   toast(value==='ok'?'Dosya kaydedildi':value==='cancel'?'İptal edildi':'Kayıt başarısız')
   return
 }
 const [token,data]=String(value).split(':'),job=studio.job
 if(!job||job.id!==+token||mode!=='share')return
 if(key==='shareEnd'){endMedia(data);return}
 const i=+data,limit=job.video?SHARE_FRAMES:1
 if(i!==job.next||i>=limit)return
 job.next++
 shareTimeout(job)
 const pct=Math.floor(i*100/limit)
 $('clipProgress').value=pct;$('clipPct').textContent=pct+'%'
 // No queue of bitmaps in WebView. The next frame only starts after the native encoder releases this one.
 setTimeout(()=>{
   if(job!==studio.job)return
   try{
     drawFlight(job.output,studio.clip,i,!job.video)
     if(i%5===0){
       const canvas=$('clipPreview')
       if(canvas)canvas.getContext('2d').drawImage(job.output,0,0,canvas.width,canvas.height)
     }
     const bytes=job.output.toDataURL('image/jpeg',job.video?.92:.965).split(',')[1]
     if(!bytes)throw Error('encode')
     device.shareFrame(job.id,i,bytes)
   }catch{cancelMedia('failed')}
 },0)
}
