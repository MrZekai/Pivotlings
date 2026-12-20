/* Menus are accessible DOM controls. Avatars are painted by the game renderer. */
const icons={
 map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2z M9 3v16 M15 5v16',
 loop:'M12 12C9 6 7 6 5 6C0 6 0 18 5 18C10 18 14 6 19 6C24 6 24 18 19 18C16 18 15 16 12 12Z',
 album:'M5 4h16v16H5Q2 20 2 17V6Q2 4 5 4 M7 4v16 M11 14l3-3 3 3 1-1 M12 8h.1',
 flask:'M8 3h8 M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3 M8 14h8 M13 17h.1',
 set:'M3 6h4m4 0h10 M3 12h10m4 0h4 M3 18h4m4 0h10 M7 4h4v4H7z M13 10h4v4h-4z M7 16h4v4H7z',
 back:'M20 12H4 M11 4l-8 8 8 8', arrow:'M9 5l7 7-7 7',play:'M6 4l13 8-13 8z',
 home:'M2 11l10-9 10 9 M5 10v11h5v-6h4v6h5V10',again:'M5 4v6h6 M5 10A8 8 0 1 1 5 16',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 lock:'M6 10h12v10H6z M8 10V7a4 4 0 118 0v3 M12 14v2',
 copy:'M8 8h12v13H8z M5 16H3V3h12v2',down:'M12 2v13 M6 10l6 6 6-6 M4 17v4h16v-4',
 check:'M3 13l6 6L21 5',flag:'M5 21V4Q11 0 19 5V15Q11 10 5 14'
}
const pic=k=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const btn=(key,label,klass='',k='',off=false)=>'<button data-cmd="'+key+'" class="'+klass+'" '+(off?' disabled':'')+'>'+(k?pic(k):'')+label+'</button>'
const wide=(key,label,cls='go',ico='play',off=false)=>btn(key,label,'wide '+cls,ico,off)
const btnArrow='<span class="arrow">'+pic('arrow')+'</span>'
const head=(tag,title,back='home')=>'<div class="head">'+btn(back,'<span aria-label="Geri">'+pic('back')+'</span>','roundbtn')+'<div><div class="ribbon">'+tag+'</div><h1>'+title+'</h1></div></div>'
const ava=(k,cl='',exp='joy')=>'<canvas class="avatar '+cl+'" data-face="'+k+'" data-exp="'+exp+'" width="228" height="274"></canvas>'
const row=(title,desc,action)=>'<div class="listrow"><div>'+title+'<small>'+desc+'</small></div>'+action+'</div>'
const toggle=(key,val)=>btn(key,val?'Açık':'Kapalı',val?'chosen':'')
const strip=items=>'<div class="perf">'+items.map(([v,k])=>'<div><strong>'+v+'</strong><small>'+k+'</small></div>').join('')+'</div>'
const duo=(...items)=>'<div class="shelf">'+items.join('')+'</div>'
const title=(title,top)=>'<div class="ribbon">'+top+'</div><h1>'+title+'</h1>'
const sname=['Çıtır','Misket','Pof','Morbi','Fıstık','Pembe','Maviş','Kıvılcım','Taç']
const pending=()=>profile.delivered.findIndex(v=>!v)
const lettersSent=()=>profile.delivered.filter(Boolean).length
const progressText=i=>i===2&&profile.partial.length?'1 pul saklandı · 1 kaldı':stages[i].desc
let toastTimer,labBack='home',lastCard=0,nextStage=null,armedClear=false,mark=false
const ads={mode:'off',state:'off',reward:false,inter:false,privacy:false,busy:false,last:Date.now(),after:null}
const modeLabel=()=>task.stage>=0?'Etap '+(task.stage+1)+' · '+stages[task.stage].name:'Sonsuz uçuş'
function toast(msg){
 const el=$('toast');el.textContent=msg;el.classList.add('show')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2350)
}
const raceTime=t=>(t/60).toFixed(2).replace('.',',')+' sn'
function goldCaption(){
 if(profile.goldBest)return 'Altın Pul · '+raceTime(profile.goldBest)+' · Daha hızlı uçabilir misin?'
 if(profile.express)return 'Altın Pul için '+(profile.express.next+1)+'. uçuşa geç. Tekrar hakkını kullanmadan üç mektubu da ulaştır.'
 if(lettersSent()===3)return 'Altın Pul için 1. uçuştan başla. Üçünü sırayla, tek denemede bitir.'
 return 'Yıldızı kaydır, mektupları ulaştır. Her pilotun bir sürprizi var.'
}
function homeScreen(){
 const save=profile.suspended
 const cta=(cmd,title,sub,ico,cls)=>btn(cmd,'<span class="round">'+pic(ico)+'</span><span class="words">'+title+'<small>'+sub+'</small></span>'+btnArrow,'cta '+cls)
 return '<div class="home'+(save?' saved':'')+'">'+
 (save?cta('restore','Devam et',save.task.stage<0?'Sonsuz · '+save.arena.score+' puan':'Macera · '+stages[save.task.stage].name,'play','go'):'')+
 cta('map','Macera',pending()>=0?'Etap '+(pending()+1)+' · '+stages[pending()].name:profile.goldBest?'Altın Pul · '+raceTime(profile.goldBest):'Altın Pul’u kazan','map',save?'':'go')+
 cta('endless','Sonsuz','Rekor '+profile.best+'   ·   Kombo ×'+profile.combo,'loop','aqua')+
 '<div class="bottom">'+btn('album','Albüm'+(profile.newPhoto?'<i class="indicator"></i>':''),'','album')+btn('lab','TestLab','','flask')+btn('settings','Ayarlar','','set')+'</div>'+
 (save?'':'<div class="testtag">TEST SÜRÜMÜ &nbsp; '+version+'</div>')+'</div>'
}
function labUI(){
 const d=lab.data(),events=d.pages.filter(c=>c.session===lab.session).flatMap(c=>c.events),fps=events.filter(e=>e[2]==='perf')
 const n=type=>events.filter(e=>e[2]===type).length
 const hz=fps.length?Math.round(fps.reduce((a,e)=>a+e[3],0)/fps.reduce((a,e)=>a+e[3]/e[4],0)):'–'
 const last=fps[fps.length-1],telemetry=last?'Son örnek · '+Math.round(last[5])+' ms p95 · '+last[7]+' uzun kare':'Oyun başladığında kare süreleri ölçülür.'
 return head('PIVOTLINGS  /  '+version,'TestLab','labBack')+
 '<div class="ribbon">BU AÇILIŞ</div>'+strip([[n('start'),'Tur'],[n('merge'),'Birleşme'],[n('balance')+'/'+n('warn'),'Kurtarma'],[hz,'Ort. FPS'],[n('fall'),'Düşüş'],[events.length,'Kayıt']])+
 '<p>'+telemetry+'</p>'+strip([[lettersSent()+'/3','Teslimat'],[n('ringLost'),'Halka kaybı'],[n('gag'),'İzlenen final']])+
 wide('copy','Raporu kopyala','go','copy')+wide('export','Tüm kaydı dosyaya al','aqua','down')+
 '<div class="soft">Kopya, özeti ve son hareketleri içerir. JSON dosyası saklanan tüm olayları içerir. Kayıtlar telefonda kalır. Yer dolunca en eski bölüm silinir.</div>'+
 row('Oyun kaydı','Oyun içi girişler, zamanlama, cihaz modeli, sürüm ve performans.',toggle('record',lab.active))+
 row('Test reklamı','Sırayla dokun. Yerel deneme çevrimdışı çalışır. Google testi internet kullanır.',btn('admode',ads.mode==='off'?'Kapalı':ads.mode==='demo'?'Google':'Yerel',ads.mode==='off'?'':'chosen'))+
 (ads.mode==='demo'?'<p>Google denemesi · '+({off:'Beklemede',ready:'SDK hazır',consent:'İzin durumu kontrol ediliyor',consent_error:'İzin bilgisi alınamadı'}[ads.state]||'Beklemede')+'<br>Ödül '+(ads.reward?'hazır':'bekliyor')+' · Geçiş '+(ads.inter?'hazır':'bekliyor')+'</p>':'')+
 (ads.privacy?wide('privacy','Gizlilik seçenekleri','','set'):'')+
 row('Tanı işareti','Son hareketlere bir inceleme noktası ekle.',btn('mark','İşaretle','','flag'))+
 row('Kayıt alanı','En fazla 40 kayıt bölümü. İlerleme korunur.',btn('clear',armedClear?'Silinsin mi?':'Temizle'))+
 '<textarea id="manual" hidden readonly></textarea>'
}
function screenHTML(){
 const st=task?.stage??-1,d=stages[st]
 switch(mode){
 case 'map':
   return head('BULUT POSTASI','Macera')+'<p>'+goldCaption()+'</p><div class="stops">'+stages.map((s,i)=>{
    const lock=i>profile.unlocked,b=profile.delivered[i]?profile.stages[i]:null
    return btn('stage'+i,'<span class="stamp">'+ava(s.kind,lock?'silhouette':'')+'</span><span><strong>'+(i+1)+' · '+s.name+'</strong><small>'+(b?'Teslim edildi · '+b.best+' puan':progressText(i))+'</small></span><span class="arrow">'+pic(lock?'lock':b?'check':'arrow')+'</span>','stop '+(lock||i>pending()&&!b?'':b?'aqua':'go'),'',lock)
   }).join('')+'</div>'+wide('album','Teslimatlar · '+lettersSent()+'/3','','album')
 case 'album':
   return head('BULUT POSTASI','Kart albümü')+strip([[profile.unlocked+'/3','Kart'],[profile.best,'Sonsuz rekor'],['×'+profile.combo,'Kombo']])+
   '<p>'+lettersSent()+'/3 teslimat · Bir karta dokun.</p><div class="photos">'+stages.map((s,i)=>btn('photo'+i,ava(s.kind,profile.stages[i]?'':'silhouette')+(profile.stages[i]?sname[s.kind]:pic('lock')),'','',!profile.stages[i])).join('')+'</div>'+
   '<p style="margin-top:22px">'+(lettersSent()===3?goldCaption():'Yardımlı rekor '+profile.helped+' · Toplam kurtarış '+profile.saves)+'</p>'+
    (lettersSent()===3?wide('stage0',profile.goldBest?'Süreni geliştir':'Altın Pul için uç','go','star'):'')+wide('map','Maceraya dön',lettersSent()===3?'aqua':'go','map')
 case 'photo':
   return head('ANI KARTI 0'+(lastCard+1),sname[stages[lastCard].kind]+'’'+['nin','in','un'][lastCard]+' kartı','album')+'<div class="postcard">'+cardArt(lastCard)+'<b>'+stages[lastCard].name+'</b></div><p>'+(profile.delivered[lastCard]?stories[lastCard].note:'İlk uçuşun hatırası')+'</p>'+strip([[profile.stages[lastCard].best,'Rekor'],[String(profile.stages[lastCard].time).replace('.',',')+' sn','En hızlı'],[profile.attempts[lastCard],'Deneme']])+(profile.delivered[lastCard]?wide('showGag','Teslimatı izle','go','play'):'')+wide('stage'+lastCard,'Tekrar oyna','aqua','again')+
    (profile.delivered[lastCard]&&profile.archive[lastCard]?'<div class="postcard"><canvas class="memory" data-card="'+lastCard+'" data-old="1" width="540" height="280"></canvas><b>İlk uçuşun · 0.3.0</b></div>':'')
 case 'lab':return labUI()
 case 'settings':
   return head('PIVOTLINGS','Ayarlar')+
    row('Sesler','Tüm sesler için ana düğme',toggle('sound',profile.sound))+
    row('Pilot sesleri','Naralar, şaşkınlık ve kahkahalar',toggle('voices',profile.voices))+
    row('Müzik','Uçuş sırasında çalar',toggle('music',profile.music))+
    row('Titreşim','Kurtarma ve birleşmede kısa tepki',toggle('vibrate',profile.haptic))+
    row('İlerleme','Cihazına kaydedilir. Uygulama verilerini silersen kayıtlar gider.',pic('star'))+
    (ads.privacy?wide('privacy','Gizlilik seçenekleri','','set'):'')+
    wide('lab','TestLab','aqua','flask')+btn('about','Oynanış ve lisanslar','wide clean')
 case 'about':
   return head('SÜRÜM '+version,'Nasıl oynanır?','settings')+
    '<p>Alttaki yıldızı parmağınla sürükle. Düşen eşler birleşir. Tepsi yatınca yıldızı ağır tarafa götür. Alarm başlarsa oku izle ve dur.</p><p>İlk uçuşta soldan zarfı al. Halkalı dostun altında yıldızı 0,6 saniye sabit tutup pulu bas. İkinci uçuşta kargoyu rüzgârdan kurtar. Üçüncüde iki farklı dost bul. İlk pulun tekrar denediğinde de kalır.</p><p> Sonsuzda arka arkaya birleşerek ×5 komboya ulaş.</p>'+
    '<div class="soft">Oyun ilerlemesi cihazındadır. TestLab yalnız oyun içi hareketlerle teknik verileri tutar. Dışa aktarım senin seçiminle başlar. Google denemesi açılana kadar oyun reklamsızdır.</div>'+wide('licenses','Kullanılan yazılımlar','','album')
 case 'licenses':
   return head('AÇIK KAYNAK','Lisanslar','about')+'<pre id="credits" style="text-align:left;font:12px/1.5 monospace;white-space:pre-wrap;overflow-wrap:anywhere"></pre>'
 case 'confirmStart':
   return title('Yeni tur başlatılsın mı?','YARIM KALAN TUR')+'<p>Kaydedilen tur yeni turla değişir. Kazandığın kartlar ve rekorlar korunur.</p>'+wide('replace','Yeni tur başlat','go','play')+wide('restore','Kayıtlı turu aç','aqua','again')+wide('home','Vazgeç','clean','back')
 case 'paused':
   return ava(st>=0?d.kind:2,'medallion','')+title('Mola',modeLabel())+'<p>'+mStat()+'</p>'+
      wide('resume','Devam et','go','play')+wide('suspend','Kaydet ve çık','aqua','home')+
      duo(btn('again','Baştan','clean','again'),btn('lab','TestLab','clean','flask'))
 case 'over': {
   const can=st<0&&!assisted&&!!rescue&&ads.mode!=='off'
   return ava(run.lost?.k||0,'medallion','panic')+title(st===2&&profile.partial.length?'İlk pulun güvende!':high?'Yeni rekor!':'Uçtan kaçtı!',modeLabel())+
     (st<0?'<div class="score">'+run.score+'</div>':'<p>'+(st===2&&profile.partial.length?'Kalan pul için farklı bir dost bul.':d.desc)+'</p>')+strip([[run.merges,'Birleşme'],['×'+run.bestChain,'Kombo'],[run.saves,'Kurtarış']])+
     '<p>'+lossHint+'</p>'+wide('again',st<0?'Tekrar oyna':st===2&&profile.partial.length?'Son puldan devam et':'Aynı etabı dene','go','again')+
     (can?wide('reward',ads.mode==='local'?'Yerel deneme · Bir kez kurtar':ads.reward?'Reklam izle · Bir kez kurtar':'Ödül reklamı hazır değil','aqua','play',ads.mode==='demo'&&!ads.reward):'')+
     (can?'<p style="font-size:13px">Son güvenli ana dön. Yardımlı rekor ayrı tutulur.</p>':'')+
     duo(btn('finishHome','Ana sayfa','clean','home'),btn('lab','TestLab','clean','flask'))
 }
 case 'reward':
   return title('Kurtarma denemesi','YEREL TEST · REKLAMSIZ')+'<p>Bu ekran reklam sonucunu taklit eder. Ödülü seçersen son güvenli dizilime dönersin. Bir turda yalnızca bir kez kullanılabilir.</p>'+wide('simulate','Ödülü ver ve dön','go','check')+wide('skip','Vazgeç','clean','back')
 }
 return ''
}
function mStat(){return run.score+' puan · '+run.merges+' birleşme · '+run.saves+' kurtarış'}
function captureCard(m){
 return {a:m.a,cy:m.cy,p:m.p,score:m.score,balls:m.balls.map(o=>{
   const p=o.b.getPosition()
   return [o.k,p.x,p.y,o.uid,o.grounded]
 })}
}
const cardArt=i=>'<canvas class="memory" data-card="'+i+'" width="540" height="280"></canvas>'
function drawCard(el){
 const i=+el.dataset.card,v=el.dataset.old?profile.archive[i]:profile.stages[i].postcard;if(!v)return
 const old={g,W,H,S,Y,clock}
 g=el.getContext('2d');W=540;H=280;Y=192;clock=1.6
 S=Math.min(39,155/Math.max(3,...v.balls.map(([k,x,y])=>-y+R[k])))
 g.lineCap='round';g.lineJoin='round'
 rect(0,0,W,H,0,grad(0,H,['#85dfe9','#ffaf92','#a9bbff'][i],'#fff4c2','#77c999'))
 cloud(62,95,.56,.8);cloud(484,115,.51,.7)
 balloon(452,49,.62)
 const m={...v,edges:[{side:-1,time:0},{side:1,time:0}],balls:[],local:Arena.prototype.local}
 stand(m);beam(m)
 for(const [k,x,y,id,landed] of v.balls)creature(k,W/2+x*S,Y+y*S,R[k]*S,landed?'joy':'drop',id,v.a)
 rect(16,12,123,36,16,'#fff9e8',ink,2.7);star(39,29,12,'#ffc946','#b66a31',2)
 text(v.score+'',87,30,22,ink)
 ;({g,W,H,S,Y,clock}=old)
}
function paintAvatars(){
 for(const el of document.querySelectorAll('canvas[data-card]'))drawCard(el)
 for(const el of document.querySelectorAll('canvas[data-face]')){
  const old=g;g=el.getContext('2d');g.clearRect(0,0,228,274);g.lineJoin=g.lineCap='round'
  creature(+el.dataset.face,114,163,99,el.dataset.exp,3,-.08);g=old
 }
}
function receipt(){
 const i=currentIsland(),story=stories[i]
 const replay=mode==='encore',name=sname[story.who]
 const head=replay?'ALBÜMDEN  ·  0'+(i+1):task.gold?(task.goldRecord?'ALTIN PUL  ·  REKOR':'ALTIN PUL')+'  ·  '+raceTime(task.gold):firstPhoto?'YENİ KART  ·  '+lettersSent()+' / 3':'UÇUŞ 0'+(i+1)+'  ·  TAMAM'
 const next=i<2?i+1:pending()
 return '<section class="receipt"><div class="ribbon">'+head+'</div>'+
  '<h1>'+name+' · '+story.place+'</h1>'+
  '<div class="results">'+(replay?stages[i].name:run.score+' puan &nbsp; · &nbsp; '+run.merges+' birleşme &nbsp; · &nbsp; ×'+run.bestChain+' kombo')+'</div>'+
  (replay?wide('photo'+i,'Kartıma dön','aqua','album'):next>=0?wide('stage'+next,'Sıradaki uçuş','go','arrow'):wide('album','Albümü gör','go','album'))+
  duo(btn('reGag','İzle','','again'),btn('home','Ana sayfa','','home'),btn('lab','TestLab','','flask'))+'</section>'
}
function refresh(keep=false){
 const deck=$('deck'),scroll=keep?deck.querySelector('.screen')?.scrollTop||0:0
 if(sceneMode()){deck.innerHTML=receipt();return}
 const modal=['paused','over','reward'].includes(mode)
 if(mode==='playing'||mode==='ready'){deck.replaceChildren();return}
 deck.innerHTML=mode==='home'?homeScreen():'<div class="screen '+(modal?'shade':'')+'"><div class="sheet '+(['paused','over'].includes(mode)?'topspace':'')+(mode==='lab'?' lab':'')+'">'+screenHTML()+'</div></div>'
 paintAvatars()
 if(mode==='licenses')$('credits').textContent=credits
 if(scroll)deck.querySelector('.screen').scrollTop=scroll
}
function page(next){
 if(mode!==next)lab.event('page',mode,next)
 if(mode==='album'&&next!=='album')signalAd('hide')
 mode=next;armedClear=false;release()
 if(next==='album'){profile.newPhoto=false;commit();if(ads.mode==='demo')signalAd('album')}
 if(next!=='playing'){sound.rolling(0);lab.stats();lab.flush()}
 refresh();render()
}

function requestStage(i){
 if(i>=0&&i>profile.unlocked)return
 if(profile.suspended&& !['over','won','paused'].includes(mode)){
   if(profile.suspended.task.stage===i)restore()
   else {nextStage=i;page('confirmStart')}
 }else prepare(i)
}
function endToHome(){
 if(ads.mode==='demo'&&task.stage===-1&&!assisted&&ads.inter&&!ads.busy&&profile.trials>=3&&Date.now()-Math.max(ads.last,profile.lastAd)>=180000){
   ads.busy=true;profile.trials=0;commit();page('home');signalAd('inter')
 }else page('home')
}
function command(key){
 if(ads.busy)return
 lab.event('action',key);focusButton=''
 if(key!=='clear')armedClear=false
 if(key.startsWith('hello')||key==='pilot'){
  sound.unlock();sound.mute(false)
  if(key.startsWith('hello')){
    helloKind=+key.slice(-1);helloAt=clock
    sound.say(helloKind,['whistle','purr','oh','laugh'][helloKind],true)
  }
  else {callPilot('joy',['whistle','purr','oh'][Math.max(0,task.stage)],true);rollAt=clock}
  return
 }
 if(key==='showGag'||key==='reGag'){
  if(key==='showGag'){if(!profile.delivered[lastCard])return;replayScene=lastCard;page('encore')}
  showAt=clock;showStep=-1;runTheatre();render();return
 }
 if(key==='music'||key==='voices'){
  profile[key]=!profile[key];commit()
  if(profile[key]&&key==='voices')sound.say(1,'laugh',true)
  refresh(true);return
 }
 if(key==='sound'){
  profile.sound=sound.enabled=!sound.enabled
  if(sound.enabled)sound.unlock()
  sound.mute(false);sound.event('start');commit();refresh(true);return
 }
 if(key==='pause'){pause();return}
 if(key==='resume'){resume();return}
 if(key==='again'){prepare(task.stage);return}
 if(key==='restore'){restore();return}
 if(key==='endless'){requestStage(-1);return}
 if(key==='replace'){prepare(nextStage);return}
 if(key==='finishHome'){endToHome();return}
 if(key==='suspend'){reportAttempt('suspended');saveSession();entered=false;page('home');return}
 if(key==='lab'){labBack=mode;page('lab');return}
 if(key==='labBack'){page(labBack);return}
 if(key==='vibrate'){profile.haptic=!profile.haptic;buzz(28);commit();refresh();return}
 if(key.startsWith('stage')){requestStage(+key.slice(-1));return}
 if(key.startsWith('photo')){lastCard=+key.slice(-1);page('photo');return}
 if(key==='record'){lab.record();delete task.test;refresh(true);return}
 if(key==='copy'){lab.copy();return}
 if(key==='export'){lab.file();return}
 if(key==='mark'){lab.event('note','user_mark');lab.flush();toast(lab.active?'İşaret eklendi':'Kayıt kapalı');refresh(true);return}
 if(key==='clear'){
  if(armedClear){lab.clear();delete task.test;armedClear=false;toast('TestLab temizlendi')}
  else {armedClear=true;toast('Silmek için tekrar dokun')}
  refresh(true);return
 }
 if(key==='privacy'){signalAd('privacy');return}
 if(key==='admode'){
   if(ads.mode==='off'){ads.mode='local';toast('Yerel ödül testi · İnternetsiz')}
   else if(ads.mode==='local'&&device){ads.mode='demo';signalAd('enable');toast('Google test reklamları açık')}
   else {ads.mode='off';ads.reward=ads.inter=false;signalAd('disable');toast('Reklamlar kapalı')}
   lab.event('admode',ads.mode);refresh(true);return
 }
 if(key==='reward'&&mode==='over'&&task.stage===-1&&rescue&&!assisted){
  if(ads.mode==='local')page('reward')
  else if(ads.mode==='demo'&&ads.reward){ads.busy=true;signalAd('reward')}
  return
 }
 if(key==='simulate'&&mode==='reward'&&ads.mode==='local'){lab.event('rewardResult','simulated');revive();return}
 if(key==='skip'){page('over');return}
 if(['about','licenses','home','album','map','settings'].includes(key))page(key)
}
function back(){
 if(ads.busy)return
 if(mode==='lab')page(labBack)
 else if(mode==='home')device?.exit()
 else if(mode==='playing'||mode==='ready')pause()
 else if(mode==='paused')resume()
 else if(mode==='reward')page('over')
 else if(mode==='encore')page('photo')
 else if(mode==='photo')page('album')
 else if(mode==='about')page('settings')
 else if(mode==='licenses')page('about')
 else if(mode==='over')endToHome()
 else page('home')
}
window.pivotNative=(key,value)=>{
 lab.event(key,value)
 if(key==='back')back()
 if(key==='background'){pause(true);lab.flush()}
 if(key==='foreground'){prev=performance.now();lag=0}
 if(key==='copied')toast(value==='ok'?'Rapor kopyalandı':'Raporu dosya olarak al')
 if(key==='export')toast(value==='ok'?'Test dosyası kaydedildi':value==='cancel'?'İptal edildi':'Kayıt başarısız')
 if(key==='privacy')ads.privacy=value==='1'
 if(key==='ads')ads.state=value
 if(key==='rewardReady')ads.reward=value==='1'
 if(key==='interReady')ads.inter=value==='1'
 if(key==='adShown'){profile.lastAd=Date.now();commit()}
 if(key==='interResult'){ads.busy=false}
 if(key==='rewardResult'&&ads.busy){
  ads.busy=false
  if(value==='earned'&&mode==='over'&&rescue&&!assisted&&task.stage===-1)revive()
  else toast('Ödül alınmadı. Ücretsiz tekrar açık.')
 }
 if(['ads','interReady','rewardReady','privacy'].includes(key)&&['lab','settings','over'].includes(mode))refresh(true)
}
$('deck').addEventListener('click',e=>{
 const b=e.target.closest('button[data-cmd]');if(!b||b.disabled)return
 if(profile.sound){sound.unlock();sound.mute(false);sound.note(510,760,.075,.075)}
 command(b.dataset.cmd)
})
