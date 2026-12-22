/* Build the portal target from the same artwork, simulation, missions and renderer
   as the Android game. Keep platform entry points and emitted files separate. */
import * as fs from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Script} from 'node:vm'
import './soundpack.mjs'

const src=fileURLToPath(new URL('.',import.meta.url))
const assets=join(src,'../app/src/main/assets')
const out=join(src,'../build/playgama')
const read=(dir,file)=>fs.readFileSync(join(dir,file),'utf8').replace(/\r\n/g,'\n')
const web=file=>read(src,file+'.js')
const game=file=>read(join(assets,'game'),file+'.js')
function edit(source,start,end,replacement=''){
  const i=source.indexOf(start),j=end===null?source.length:source.indexOf(end,i+start.length)
  if(i<0||j<0)throw Error('Shared source has changed at '+start+' ... '+end)
  return source.slice(0,i)+replacement+source.slice(j)
}
function change(source,find,value){
  if(!source.includes(find))throw Error('Shared source has changed at '+find)
  return source.replace(find,()=>value)
}
function menus(){
  let s=game('screens')
  s=edit(s,'function homeScreen()', 'function screenHTML()',web('web-ui')+'\n')
  s=edit(s," case 'share':"," case 'map':")
  s=edit(s,"+(profile.stages[lastCard].postcard?",'+(profile.variants[lastCard]')
  s=edit(s," case 'lab':"," case 'licenses':",
    " case 'settings':return optionsWeb()\n case 'about':return aboutWeb()\n")
  s=change(s,"duo(btn('again','Baştan','clean','again'),btn('lab','TestLab','clean','flask'))","wide('again','Baştan','clean','again')")
  s=edit(s," case 'over':","\n }\n return ''",
    " case 'over':return defeatWeb()\n case 'adWait':return title(say('Hazırlanıyor…','Preparing…'),'PIVOTLINGS')")
  s=edit(s,'  (canBreak()?', '  (replay?wide(')
  s=change(s,"wide('stage'+next,'Sıradaki uçuş','go','arrow')",
    "i===2?duetButton():wide('stage'+next,'Sıradaki uçuş','go','arrow')")
  s=change(s,' translateMenu(deck);paintAvatars()',` if(mode==='over')deck.querySelector('.sheet').classList.add('landing')
 translateMenu(deck);paintAvatars()`)
  s=change(s,'...(replay?[]:', '...(replay||!shareAllowed()?[]:')
  s=edit(s," if(mode==='share')previewShare"," if(mode==='licenses')")
  s=edit(s," if(mode==='album'&&next!=='album')signalAd"," mode=next;")
  s=edit(s," if(next==='album'){"," refresh();render()",
    " if(next==='album'&&profile.newPhoto){profile.newPhoto=false;commit()}\n if(next!=='playing'){sound.rolling(0);lab.stats()}\n")
  s=edit(s," if(ads.busy)return\n lab.event('action'",' // Only the main continue',
    " if(ads.busy||flightWeb.blocked)return\n focusButton=''\n if(mode==='won'&&task.stage===2&&key==='stage3')duet.mark('continue')\n if(key==='shareFlight'){sendChallenge();return}\n if(key==='again'&&beginAd('inter','again'))return\n")
  s=edit(s," if(key==='lab'){"," if(key.startsWith('stage'))")
  s=edit(s," if(key==='record')"," if(['about','licenses'")
  s=edit(s,'function back()', "$('deck').addEventListener('click'")
  s=change(s," if(ads.busy)return\n if(profile.sound)", " if(ads.busy||flightWeb.blocked)return\n recordPlayer.enable()\n if(profile.sound)")
  return s
}
function runtime(){
  let s=game('runtime')
  s=change(s,'reel.reset();','')
  s=change(s,';lab.lastP=null','')
  s=change(s,'reportAttempt(\'abandon\');','')
  s=change(s,"   if(ads.mode==='demo')signalAd('load')",'')
  s=edit(s,'function reportAttempt','function finishRun')
  s=change(s,'   recordDelivery()','')
  s=edit(s,' reel.done(win)'," lab.event('finish'"," if(!win)settleLoss()\n")
  s=change(s,'clearEffects();camera();page(\'ready\')',`clearEffects();camera();opening.reset();page('ready')
 if(stage===3)duet.mark('ready')`)
  s=change(s,' hud(run)',' hud(opening.preview(run))')
  s=change(s,"clearEffects();camera();lab.event('restore'", "clearEffects();camera();opening.reset();lab.event('restore'")
  s=change(s,' clearEffects();camera();saveSession()', ' clearEffects();camera();opening.reset();saveSession()')
  s=change(s," mode='playing';prev=performance.now()", " $('toast').classList.remove('show')\n mode='playing';prev=performance.now()")
  s=change(s,' lab.trace(run)\n','')
  s=s.split('\n').filter(line=>!line.includes('lab.point(')).join('\n')
  s=change(s,' reel.sample(run)\n','')
  s=edit(s,' const held=task.held,uid=task.uid',' if(got){\n  lab.event',' const got=alignment(run,task)\n')
  s=change(s,'if(run.tick%120===0||got)saveSession()','if(got)saveSession()')
  s=change(s,"canvas.addEventListener('pointerdown',e=>{","canvas.addEventListener('pointerdown',e=>{\n if(flightWeb.blocked||ads.busy)return\n recordPlayer.enable()")
  s=change(s," const pad=phone&&"," const pad=flightWeb.touch&&phone&&")
  s=change(s," if(e.code==='Escape'){e.preventDefault();back();return}"," if(flightWeb.blocked||ads.busy)return")
  s=change(s," e.preventDefault();if(mode==='ready')start()"," e.preventDefault();recordPlayer.enable();if(mode==='ready')start()")
  s=edit(s,'function background(){','function update(dt)')
  s=edit(s," if(mode==='playing'&&!run.lost&&recordPlayer.bad"," if(mode!=='playing')return")
  s=edit(s," if(document.hidden)return\n if(mode==='share')"," if(!sceneMode()", " if(flightWeb.blocked||ads.busy){prev=t;return}\n")
  s=change(s,'stand(run);beam(run);actors(run);hint(run);burst()','paintFulcrum(run);hint(run);guideStar(run);burst()')
  s=change(s,' run.step()', ' run.step()\n if(mode===\'playing\'&&!run.lost)opening.tilt(run)')
  s=change(s," if(e==='save'){lab.event"," if(e==='save'){opening.save();lab.event")
  s=edit(s,'startAdTest()', ' document.fonts.ready.', 'bindAds()\n')
  s=edit(s,'\ninit()',null)
  s=change(s,'function frame(t){','function frame(t){\n if(!flightWeb.started)return')
  s=change(s,'document.fonts.ready.then(()=>{if(run)render()})','document.fonts.ready.then(()=>{if(flightWeb.started&&run)render()})')
  s=change(s,'if(!W||!H||!canvas.width','if(!run||!W||!H||!canvas.width')
  return s
}
let screens=change(menus(),"reportAttempt('suspended');",'')
const tour=edit(edit(game('tour'),'const recordPlayer=','let zonePage='),'const plate=new Image()', 'function panorama(', 'const plate=flightWeb.art\n')
let post=change(game('post'),' if(wide){\n  if(j.dual)'," if(wide||!flightWeb.touch){\n  if(j.dual)")
post=change(post,'if(i===2)for(let j=0;j<3;j++)sound.note(330+j*151,700+j*220,.21,.14,j*.15)',"if(i===2)missedNote()")
post=change(post,'if(n===4){for','if(n===4&&i!==2){for')
post=change(post,'if(i>=3)comicProps(i,t)',"if(i===2)duetPunchline(t);else if(i>=3)comicProps(i,t)")
post=change(post,'story.tag:story.note','story.tag:i===2? say(\'İlk nota sende!\',\'You play the first note!\'):story.note')
post=change(post,'plane(12,fp,1.24,story.who,exp,roll+', 'plane(12,fp,1.24,story.who,exp,roll+duetWobble(i,t)+')
// The first passenger lands at the left rim, beside the letter. Keep one practice window.
let sim=change(game('simulation'),'const o=this.add(k,x,-R[k]-.015,0,0)\n      o.grounded=true;o.born=-60',
 `const arrival=route===0&&this.balls.length===0
      const o=arrival?this.add(k,-4.98,-2.62,-1.52,0):this.add(k,x,-R[k]-.015,0,0)
      o.grounded=!arrival;o.born=-60`)
sim=change(sim,'if(this.route===1&&!this.defences&&!this.rehearsed)', 'if((this.route===1||this.route===0)&&!this.defences&&!this.rehearsed)')
const board=change(game('board'),"star(0,97,15.3,'#fff9cc','#c36f27',2.8)","star(0,97,23.5,'#fffadb','#ab4813',3)")
const locale=game('locale').split('\n').filter(line=>!line.includes('`')&&line.includes('|')?
  !/TestLab|Google|test ad|SDK|Android|CSV|JSON|ad testing|test reward|local reward|local simulation|ad result|technical data|log storage|test build|test dosyası|report copied/i.test(line):true).join('\n')
const files=[sim,game('paint'),game('characters'),web('audio'),board,
  web('platform'),game('ui'),game('credits'),web('duet'),screens,post,locale,tour,runtime()]
const bundle=files.join('\n;\n')
new Script(bundle)
for(const name of ['boot.js','index.html','playgama-bridge-config.json'])fs.copyFileSync(join(src,name),join(out,name))
for(const name of ['vendor','islands.webp','style.css'])fs.cpSync(join(assets,name),join(out,name),{recursive:true})
fs.appendFileSync(join(out,'style.css'),'\n'+read(src,'web.css'))
fs.writeFileSync(join(out,'pivotlings.js'),bundle)
console.log(out)
