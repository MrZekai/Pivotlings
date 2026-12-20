/* Lab only. Never substitute live IDs. A local rehearsal and an SDK impression are separate events. */
const BREAK_EVERY=3, BREAK_DELAY=90000
const ads={
 mode:'off',state:'off',reward:false,inter:false,privacy:false,busy:false,active:null,
 serial:0,timeout:0,background:false,skipBanner:false
}
function setAdMode(mode,persist=true){
 if(ads.busy)return
 if(ads.mode==='demo')signalAd('disable')
 ads.reward=ads.inter=ads.privacy=false
 ads.mode=mode==='demo'&&!device?'local':mode
 ads.state=ads.mode==='demo'?'consent':'off'
 if(persist)localPut('admode06',ads.mode)
 lab.event('admode',ads.mode)
 if(ads.mode==='demo'&&!signalAd('enable'))ads.state='error'
}
function startAdTest(){
 const stored=localRead('admode06')
 setAdMode(['off','local','demo'].includes(stored)?stored:device?'demo':'off',false)
}
function adEnabled(){return ads.mode!=='off'}
function cooldown(){
 // A clock change cannot lock a lab device out of a test forever.
 const elapsed=Date.now()-profile.lastAd
 return elapsed<0?0:Math.max(0,BREAK_DELAY-elapsed)
}
function recordDelivery(){
 if(!adEnabled()||assisted)return
 profile.breakWins=Math.min(BREAK_EVERY,profile.breakWins+1)
 lab.event('adCheck',profile.breakWins,Math.ceil(cooldown()/1000))
}
// Lock the placement when drawing the result. The clock or a late load cannot
// surprise a player who is already looking at an unlabelled continue button.
function offerBreak(){
 return adEnabled()&&task.stage>=0&&!assisted&&profile.breakWins>=BREAK_EVERY&&!cooldown()
    ?(ads.mode==='demo'&&ads.inter?'google':'local'):null
}
function canBreak(){
 return !!task.breakOffer&&adEnabled()&&mode==='won'&&task.stage>=0&&!assisted&&
     profile.breakWins>=BREAK_EVERY&&!cooldown()
}
function canRescue(){
 return adEnabled()&&mode==='over'&&entered===false&&!assisted&&!!rescue&&!!run.lost
}
function adStatus(){
 if(ads.mode==='off')return 'Kapalı'
 if(ads.mode==='local')return 'Yerel prova'
 return ({ready:'SDK hazır',consent:'İzin durumu kontrol ediliyor',consent_error:'İzin bilgisi alınamadı',
    error:'SDK açılamadı',off:'Reklam isteği kapalı'})[ads.state]||'Beklemede'
}
function showAdPanel(){
 const progress=profile.breakWins+' / '+BREAK_EVERY
 const delay=Math.ceil(cooldown()/1000)
 const slot=kind=>ads.mode==='demo'&&ads[kind]?'Google':'Yerel prova'
 return '<div class="adpanel"><div class="ribbon">REKLAM TESTİ</div>'+
   '<div class="adchoice">'+[['demo','Google'],['local','Yerel'],['off','Kapalı']].map(([id,label])=>
    btn('ad-'+id,label,id===ads.mode?'chosen':'','',id==='demo'&&!device)).join('')+'</div>'+
   (adEnabled()?'<strong>'+adStatus()+'</strong>'+strip([[slot('reward'),'Kurtarma'],[slot('inter'),'Geçiş'],[progress,'Teslimat']])+
   '<small>'+(delay?delay+' sn · ':'')+'Üç galibiyette bir. Geçişler en az 90 sn arayla.</small>'+
   (ads.mode==='demo'?'<small>Google örnekleri internet kullanır. Hazır olmayan reklamın yerine işaretli yerel prova açılır.</small>':'<small>Çevrimdışı prova. Google reklamı gösterilmez.</small>')+
   (ads.mode==='demo'?btn('adRetry','Yeniden yükle','adRetry','again'):''):'')+'</div>'
}
function adControl(key){
 if(mode!=='lab')return false
 if(key==='adRetry'&&ads.mode==='demo'&&!ads.busy){
   if(ads.state==='ready')signalAd('load')
   else if(ads.state!=='consent')setAdMode('demo')
   refresh(true);return true
 }
 if(!['ad-demo','ad-local','ad-off'].includes(key))return false
 const next=key.slice(3)
 if(next!==ads.mode)setAdMode(next)
 refresh(true)
 return true
}
function markFullScreen(){
 profile.lastAd=Date.now()
 profile.breakWins=0
 commit()
}
function adPause(){
 release();sound.rolling(0);sound.mute(true);recordPlayer.sync()
 lab.stats();lab.flush()
}
function afterAd(flow,earned){
 clearTimeout(ads.timeout)
 ads.active=null;ads.busy=false
 // A late or duplicate callback cannot create another reward or start another round.
 if(flow.kind==='inter'){
   if(flow.next==='album'){ads.skipBanner=true;page('album')}
   else requestStage(+flow.next.slice(5))
 }else if(earned&&!assisted&&rescue&&flow.run===profile.runs)revive()
 else {page('over');toast('Ödül alınmadı. Ücretsiz tekrar açık.')}
 if(!ads.background&&!document.hidden)sound.mute(false)
 recordPlayer.sync()
}
function localCard(flow){
 flow.local=true
 ads.busy=false
 lab.event('adLocal',flow.kind,flow.run,ads.state)
 markFullScreen()
 page(flow.kind==='reward'?'reward':'inter')
}
function finishLocal(accept){
 const flow=ads.active
 if(!flow?.local)return
 lab.event('adResult',flow.kind,flow.kind==='inter'?'closed':accept?'earned':'skipped','local')
 markFullScreen()
 afterAd(flow,accept)
}
function beginAd(kind,next=null){
 if(ads.busy||ads.active||ads.background||document.hidden)return false
 if(kind==='reward'?!canRescue():!canBreak())return false
 const flow=ads.active={kind,next,run:profile.runs,id:++ads.serial,shown:false,local:false}
 const sdk=ads.mode==='demo'&&ads[kind]&&(kind==='reward'||task.breakOffer==='google')
 lab.event('adStart',kind,sdk?'google':'local',flow.run,flow.id)
 ads.busy=true;adPause()
 if(!sdk){localCard(flow);return true}
 // Only a ready object may be shown synchronously at this boundary. Loading never delays play.
 page('adWait')
 ads[kind]=false
 ads.timeout=setTimeout(()=>{
   if(ads.active!==flow||flow.shown||flow.local)return
   lab.event('adSkip',flow.kind,'timeout')
   afterAd(flow,false)
 },5000)
 if(!signalAd(kind+':'+flow.id)){
   lab.event('adSkip',flow.kind,'bridge')
   afterAd(flow,false)
 }
 return true
}
function adCallback(key,value){
 if(key==='background')ads.background=true
 if(key==='foreground')ads.background=false
 if(ads.mode!=='demo')return
 if(key==='privacy')ads.privacy=value==='1'
 if(key==='ads'){ads.state=value;if(value!=='ready')ads.reward=ads.inter=false}
 if(key==='rewardReady')ads.reward=value==='1'&&ads.state==='ready'
 if(key==='interReady')ads.inter=value==='1'&&ads.state==='ready'
 if(key==='adShown'||key==='rewardResult'||key==='interResult'){
    const flow=ads.active
    if(!ads.busy||!flow||flow.local)return
    const [id,result]=String(value).split(':')
    if(+id!==flow.id||flow.run!==profile.runs)return
    if(key==='adShown'){
       if(flow.shown||result!==flow.kind)return
       flow.shown=true;clearTimeout(ads.timeout);markFullScreen()
       lab.event('adShown',result,flow.id)
       lab.flush();return
    }
    if(key!==flow.kind+'Result')return
    lab.event('adResult',flow.kind,result,'google',flow.id)
    if(flow.shown)markFullScreen()
    afterAd(flow,flow.shown&&flow.kind==='reward'&&result==='earned')
    return
 }
 if(['ads','interReady','rewardReady','privacy'].includes(key)&&['lab','settings','over'].includes(mode))refresh(true)
}
