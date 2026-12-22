/* This web edition plays only compressed, sampled audio. The effects and
   the radio follow one master mute, including host and ad transitions. */
const sfxNames='tap bump drop bell merge safe alarm fall stamp rustle roll win hey oh purr laugh whistle gasp sneeze bruh yes'.split(' ')
const samples=new Map()
function loadSounds(){
  // Effects are independent. A late file may arrive after the first gesture.
  for(const key of sfxNames)loadEffect(key)
}
async function loadEffect(key){
  for(let attempt=0;attempt<2&&flightWeb.started;attempt++){
    try{
      const f=await fetch('audio/'+key+'.mp3')
      if(!f.ok){
        if(f.status===404)return
        throw Error('audio')
      }
      const bytes=await f.arrayBuffer()
      if(!flightWeb.started)return
      if(sound.ctx)sound.decode(key,bytes)
      else samples.set(key,bytes)
      return
    }catch{
      if(!attempt)await new Promise(resolve=>setTimeout(resolve,750))
    }
  }
}
class Sound {
  enabled=true
  paused=false
  bank=new Map()
  lastTap=-1
  get silent(){return !this.enabled||flightWeb.blocked||flightWeb.muted||ads.busy}
  async decode(name,bytes){
    try{
      const clip=await this.ctx.decodeAudioData(bytes)
      if(flightWeb.started)this.bank.set(name,clip)
    }catch{} // A corrupt clip must not mute the others.
  }
  unlock(){
    if(!this.enabled||flightWeb.blocked)return
    if(!this.ctx){
      const Engine=window.AudioContext||window.webkitAudioContext
      if(!Engine)return
      try{
        const c=this.ctx=new Engine()
        this.bus=c.createGain()
        this.bus.connect(c.destination)
        this.sync()
        for(const [name,bytes] of samples)this.decode(name,bytes)
        samples.clear()
      }catch{return}
    }
    if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{})
  }
  sync(){
    if(this.bus)this.bus.gain.value=(this.silent||this.paused)?0:0.64
    recordPlayer.sync()
  }
  mute(value){this.paused=value;this.sync()}
  clip(name,level=0.28,rate=1,delay=0){
    const c=this.ctx,buffer=this.bank.get(name)
    if(!buffer||!c||this.silent||this.paused)return
    const src=c.createBufferSource(),gain=c.createGain()
    src.buffer=buffer
    src.playbackRate.value=clamp(rate,.45,3)
    gain.gain.value=level
    src.connect(gain);gain.connect(this.bus)
    src.start(c.currentTime+delay)
  }
  rolling(speed){
    if(speed>.92&&clock-(this.rolled??-1)>.38){
      this.clip('roll',.05,1+Math.min(speed,.8)*.16)
      this.rolled=clock
    }
  }
  rustle(freq,dur,vol){this.clip('rustle',vol*.58,Math.max(.7,freq/3200))}
  note(freq,to,vol,duration,delay=0){
    this.clip(duration<.1?'tap':'bell',Math.min(vol*1.52,.47),freq/490,delay)
  }
  say(k,id,force=false){
    if(!profile.voices||this.silent||this.paused||!force&&clock<(this.lastVoice??-1)+.46)return
    this.lastVoice=clock;this.who=k
    this.clip(id,.24,1+k*.035)
    if(id==='laugh')this.clip(id,.19,.93,.165)
  }
  speaking(k){return this.who===k&&clock-this.lastVoice<.37?.46+.42*Math.sin(clock*31):0}
  stamp(){this.clip('stamp',.36);this.clip('safe',.3,1.3,.09)}
  event(e,z){
    if(e==='tap'&&clock-this.lastTap>.09){
      this.lastTap=clock;this.clip('bump',clamp(z.speed*.055,.04,.3),1.25-z.k*.06)
    }
    if(e==='drop')this.clip('drop',.13)
    if(e==='start')this.clip('bell',.26)
    if(e==='merge'){
      const rate=Math.pow(2,(z.k+z.chain*2-3)/12)
      this.clip('merge',.43,rate)
      this.clip('bell',.32,rate*1.25,.04)
      if(z.chain>=3)this.clip('safe',.28,rate,.145)
    }
    if(e==='save')this.clip('safe',.58,1.05)
    if(e==='warn'&&z.n!==53)this.clip('alarm',.31,.86+z.n*.004)
    if(e==='fall')this.clip('fall',.43,.78)
    if(e==='over')this.clip('bruh',.44,.69)
  }
}
const recordPlayer={
  n:0,volume:0,playing:-1,audio:null,unlocked:false,
  enable(){this.unlocked=true;this.sync()},
  set(n,volume){
    if(!this.unlocked||!profile.music||sound.silent||sound.paused||!n){
      this.n=0;this.audio?.pause();return
    }
    if(this.n===n&&volume===this.volume&&this.audio&&!this.audio.paused)return
    if(!this.audio||this.audio.id!=='cue'+n){
      this.audio?.pause()
      const a=this.audio=new Audio('audio/song'+n+'.mp3')
      a.id='cue'+n;a.loop=true;a.preload='auto'
      a.onerror=()=>{if(a===this.audio&&mode==='radio')toast('Parça açılamadı')}
    }
    const a=this.audio
    a.volume=volume/100
    this.n=n;this.volume=volume
    if(a.paused&&!a.pending){
      a.pending=true
      a.play().catch(e=>{if(e.name==='NotAllowedError')this.unlocked=false}).finally(()=>{a.pending=false})
    }
  },
  sync(){
    if(mode==='radio'&&this.playing>=0){this.set(this.playing+1,71);return}
    const i=task.stage<0?profile.recentDisc:task.stage
    if(mode==='ready'||mode==='playing'){
      this.set(i+1,run?.edges.some(e=>e.time>0)?9:mode==='ready'?17:28);return
    }
    if(sceneMode()){this.set(currentIsland()+1,16);return}
    if(['home','map','album','photo','settings'].includes(mode)){this.set(1,15);return}
    this.set(0,0)
  }
}
