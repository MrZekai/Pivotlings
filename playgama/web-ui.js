/* Every new player reaches the first flight directly from the first button.
   The route map and the record shelf stay accessible on every visit. */
const say=(tr,en)=>profile.language==='tr'?tr:en
function homeScreen(){
  const save=profile.suspended, n=pending()
  const main=save?'restore':n<0?'map':'stage'+n
  const label=save?say('Devam et','Resume'):n<0?say('Altın Pul avı','Chase gold'):n===0?say('İlk uçuş','First flight'):say('Sıradaki uçuş','Next flight')
  const sub=save?(save.task.stage<0?say('Sonsuz','Endless'):stages[save.task.stage].name):
    n<0?say('Dört adada rekor kır','Race across four islands'):
    n===0?say('Yıldızı kaydır, mektubu ulaştır','Slide the star, deliver the mail'):say('Etap ','Flight ')+(n+1)+' · '+localized(stages[n].name)
  const cta=(cmd,title,sub,ico,cls)=>btn(cmd,'<span class="round">'+pic(ico)+'</span><span class="words">'+title+'<small>'+sub+'</small></span>'+btnArrow,'cta '+cls)
  return btn('language',say('English','Türkçe'),'lang')+
    '<span class="buildLabel">v'+version.split('-')[0]+'</span>'+
    '<div class="home">'+cta(main,label,sub,'play','go')+
    cta('endless','Sonsuz','Rekor '+profile.best+' · Kombo ×'+profile.combo,'loop','aqua')+
    '<div class="bottom">'+btn('map',say('Rotalar','Routes'),'','map')+
    btn('album','Albüm'+(profile.newPhoto?'<i class="indicator"></i>':''),'','album')+
    btn('radio','Radyo','','music')+btn('settings','Ayarlar','','set')+'</div></div>'
}
function optionsWeb(){
  const controls=flightWeb.touch?say('Tek parmakla sürükle','Drag with one finger'):say('Fare, A / D veya ok tuşları','Mouse, A / D or arrow keys')
  return head('PIVOTLINGS  v'+version.split('-')[0],'Ayarlar')+
    row('Language / Dil','Türkçe · English',btn('language',say('English','Türkçe')))+
    row('Sesler','Tüm sesler için ana düğme',toggle('sound',profile.sound))+
    row(say('Pilot efektleri','Pilot effects'),say('Pilotun müzikli tepkileri','Musical reactions'),toggle('voices',profile.voices))+
    row('Müzik','Uçuş sırasında çalar',toggle('music',profile.music))+
    row(say('Kontrol','Controls'),controls,pic('star'))+
    btn('about','Oynanış ve lisanslar','wide clean')
}
function aboutWeb(){
  return head('PIVOTLINGS','Nasıl oynanır?','settings')+
    '<p>'+say('Tepsinin altındaki yıldızı ağır uca doğru kaydır. Eşleşen dostlar birleşir. Alarmda oku izle ve yıldızı kısa süre sabit tut.',
      'Slide the star toward the heavy end of the tray. Matching friends merge. When an edge flashes, follow the arrow and hold still.')+'</p>'+
    '<p>'+say('İlk uçuşta soldan zarfı al. Halkalı dostun altına gel ve 0,6 saniye bekle. Bir adanın üç teslimatını arka arkaya bitirerek Altın Pul kazan.',
      'Collect the letter on the left. Hold under the circled friend for 0.6 seconds. Clear three flights on one island in a row to earn its gold stamp.')+'</p>'+
    '<p>'+say('Macerada notaları topla, radyoda açtığın şarkıları dinle. Sonsuzda rekorunu geçmeye çalış.',
      'Collect notes on your route and listen to unlocked tracks on the radio. In Endless, chase your best score.')+'</p>'+
    wide('licenses','Kullanılan yazılımlar','','album')
}
function defeatWeb(){
  const st=task.stage
  const help=st<0?'Son güvenli ana dön. Yardımlı rekor ayrı tutulur.':'Son güvenli ana dön. Bu turda Altın Pul ve rekor yok.'
  return '<div class="landingReport">'+ava(run.lost?.k||0,'medallion','panic')+title(st===2&&profile.partial.length?'İlk pulun güvende!':high?'Yeni rekor!':'Uçtan kaçtı!',modeLabel())+
    (st<0?'<div class="score">'+run.score+'</div>':'<p>'+(st===2&&profile.partial.length?'Kalan pul için farklı bir dost bul.':stages[st].desc)+'</p>')+
    strip([[run.merges,'Birleşme'],['×'+run.bestChain,'Kombo'],[run.saves,'Kurtarış']])+
    '<p class="flightTip">'+lossHint+'</p></div><div class="landingActions">'+wide('again',st<0?'Tekrar oyna':st===2&&profile.partial.length?'Son puldan devam et':'Aynı etabı dene','go','again')+
    (canRescue()?wide('reward',say('Reklam izle · Bir kez kurtar','Watch ad · Revive once'),'aqua saveOffer','play')+'<p class="saveHelp">'+help+'</p>':
      task.rescueMissed?'<p role="status" class="saveHelp">'+say('Ödül alınmadı. Ücretsiz tekrar açık.','No reward. Free retry available.')+'</p>':'')+
    duo(btn('finishHome','Ana sayfa','clean','home'),shareAllowed()?btn('shareFlight','Paylaş','shareLink','share'):'')+'</div>'
}
function guideStar(m){
  if(mode!=='ready'||m.lost)return
  if(!phone||!flightWeb.touch){
    const msg=flightWeb.touch?say('Yıldızı sürükle','Drag the star'):say('Fareyle sürükle  ·  A / D  ·  ← →','Drag the star  ·  A / D  ·  ← →')
    const unit=Math.min(W/320,H/560,1.25)
    const gap=H*.893-32*Math.min(H/460,W/840,1.15)-(Y+S*2.07)
    const beside=!phone&&gap<unit*38
    const yy=phone?H*.858:beside?H*.893:Y+S*2.07+gap*.5
    if(beside&&W*.5<unit*284+154*Math.min(H/460,W/840,1.15))return
    at(beside?W-150*unit:W/2,yy,unit)
    rect(-134,-16,268,32,16,'#fff7d9',ink,2)
    text(msg,0,0,15,ink)
    end()
  }
}
