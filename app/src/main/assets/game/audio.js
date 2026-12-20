/* Short synthesized mallet tones and a filtered rolling texture. Nothing is downloaded. */
class Sound{
  constructor(){this.enabled=true;this.ctx=null;this.lastTap=-1;this.paused=false}
  unlock(){
    try{
      if(!this.enabled)return
      if(!this.ctx){
        const A=window.AudioContext||window.webkitAudioContext
        if(!A)return
        const c=this.ctx=new A()
        this.bus=c.createGain();this.bus.gain.value=.52
        const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5
        this.bus.connect(comp).connect(c.destination)
        const buf=c.createBuffer(1,c.sampleRate,c.sampleRate),data=buf.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
        const src=c.createBufferSource();this.noise=buf;src.buffer=buf;src.loop=true
        this.roll=c.createGain();this.roll.gain.value=0
        this.tone=c.createBiquadFilter();this.tone.type='bandpass';this.tone.Q.value=.75
        src.connect(this.tone).connect(this.roll).connect(this.bus);src.start()
      }
      if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
    }catch{this.enabled=false}
  }
  mute(pause){
    this.paused=pause
    if(this.bus)this.bus.gain.setTargetAtTime(this.enabled&&!pause?.52:0,this.ctx.currentTime,.012)
  }
  rolling(speed){
    if(!this.roll)return
    const t=this.ctx.currentTime, a=clamp(speed/4,0,1)
    this.tone.frequency.setTargetAtTime(120+460*a,t,.06)
    this.roll.gain.setTargetAtTime(.11*a*a,t,.055)
  }
  note(f,end,vol,d,start=0,type='sine'){
    const c=this.ctx
    if(!this.enabled||!c||this.paused)return
    const t=c.currentTime+start,o=c.createOscillator(),a=c.createGain()
    o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d*.72)
    a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.008)
    a.gain.exponentialRampToValueAtTime(.0001,t+d)
    o.connect(a).connect(this.bus);o.start(t);o.stop(t+d+.03)
  }
  // Voiced syllables. A harmonic source moves between two vowel formants.
  say(k,phrase,force=false){
    const c=this.ctx
    if(!this.enabled||!c||this.paused||!profile.voices)return
    const now=c.currentTime
    if(!force&&now<(this.freeAt||0))return
    const pitch=[370,282,392,198,229,351,231,275,166][k]||280
    const score={
      hey:[[0,.11,.82,1.14,0],[.128,.21,1.28,1.02,2]],
      bruh:[[0,.32,1.04,.63,1],[.365,.17,.71,.86,0]],
      gasp:[[0,.11,.82,1.35,1],[.13,.14,1.42,1.58,0]],
      laugh:[[0,.085,1.46,1.18,2],[.105,.13,1.41,.94,2],[.265,.19,1.27,.91,0]],
      whistle:[[0,.14,.95,.8,1],[.16,.22,1.3,1.62,1]],
      sneeze:[[0,.15,.75,1.4,2],[.30,.07,1.64,.89,0],[.37,.30,1.18,.43,1]],
      purr:[[0,.13,.78,.96,1],[.14,.36,1.35,.8,0]],
      yes:[[0,.085,.84,1.31,0],[.10,.19,1.56,1.17,2]],
      oh:[[0,.25,1.29,.87,1]]
    }[phrase]
    if(!score)return
    const last=score[score.length-1]
    this.freeAt=now+last[0]+last[1]+.14
    if(phrase==='sneeze'){
      this.rustle(5700,.23,.21,.03)
      this.rustle(7800,.37,.69,.32)
      this.rustle(2600,.17,.48,.41)
    }else if(phrase==='gasp')this.rustle(5000,.26,.23)
    else if(phrase==='purr'){
      this.note(162,91,.16,.38,.16,'triangle')
      for(let j=0;j<7;j++)this.rustle(520,.08,.105,.17+j*.044)
    }else if(phrase==='laugh')for(const [off] of score)this.rustle(2700,.086,.16,off)
    this.mouth={k,score,start:now}
    for(const [off,d,a,b,v] of score){
      const o=c.createOscillator(),breath=c.createGain(),t=now+.004+off
      if(!this.wave){
        const real=new Float32Array(24),im=new Float32Array(24)
        for(let i=1;i<im.length;i++)im[i]=(i%2?.97:.74)/i**1.14
        this.wave=c.createPeriodicWave(real,im)
      }
      if(phrase==='whistle')o.type='sine';else o.setPeriodicWave(this.wave)
      o.frequency.setValueAtTime(pitch*a,t)
      o.frequency.exponentialRampToValueAtTime(pitch*(a+b)*.565,t+d*.31)
      o.frequency.exponentialRampToValueAtTime(pitch*b,t+d*.92)
      if(phrase==='purr')for(let j=1;j<=6;j++)o.detune.setValueAtTime(j%2?-58:34,t+d*j/7)
      const gl=breath.gain
      gl.setValueAtTime(.0001,t);gl.linearRampToValueAtTime(phrase==='whistle'?.115:.32,t+.014)
      gl.linearRampToValueAtTime(phrase==='whistle'?.074:.275,t+d*.61);gl.exponentialRampToValueAtTime(.0001,t+d)
      const band=[[830,1360],[470,915],[610,2130]][v]
      const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=3100
      o.connect(filter).connect(breath)
      for(let j=0;j<2;j++){
        const form=c.createBiquadFilter(),amp=c.createGain()
        form.type='bandpass';form.Q.value=j?3:1.55
        form.frequency.setValueAtTime(band[j]*(k===3?.89:1.12),t)
        form.frequency.exponentialRampToValueAtTime(band[j]*(j?.96:.92),t+d)
        amp.gain.value=j?.75:1.28
        o.connect(form).connect(amp).connect(breath)
      }
      breath.connect(this.bus);o.start(t);o.stop(t+d+.005)
    }
  }
  speaking(k){
    if(!this.enabled||!profile.voices||this.mouth?.k!==k||this.paused)return 0
    const passed=this.ctx.currentTime-this.mouth.start
    for(const [off,d] of this.mouth.score)if(passed>=off&&passed<off+d)return Math.sin((passed-off)*Math.PI/d)
    return 0
  }
  rustle(tone=1900,d=.16,vol=.14,start=0){
    if(!this.enabled||!this.noise||this.paused)return
    const c=this.ctx,t=c.currentTime+start,src=c.createBufferSource(),bp=c.createBiquadFilter(),a=c.createGain()
    src.buffer=this.noise;bp.type='bandpass';bp.Q.value=1.3
    bp.frequency.setValueAtTime(tone,t);bp.frequency.exponentialRampToValueAtTime(tone*.38,t+d)
    a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(vol,t+.021)
    a.gain.exponentialRampToValueAtTime(.0001,t+d)
    src.connect(bp).connect(a).connect(this.bus);src.start(t,Math.random()*.37);src.stop(t+d+.01)
  }
  stamp(){
    this.rustle(1080,.15,.41)
    this.note(196,67,.48,.19,0,'triangle');this.note(543,203,.13,.06)
    ;[659,880,1318].forEach((f,i)=>this.note(f,f*1.004,.21,.38,.07+i*.068))
  }
  // An original syncopated 8-bar score. Entirely generated, no network or samples.
  score(route,alarm){
    if(!this.ctx||!this.enabled||this.paused||!profile.music)return
    const now=this.ctx.currentTime
    if(!this.beatAt||this.beatAt<now-.2){this.beatAt=now+.008;this.barStep=0}
    const melody=[4,-1,7,9,-1,7,4,-1, 2,-1,-1,4,0,-1,-1,-1, 5,-1,9,12,-1,9,5,4, 2,-1,7,-1,-1,-1,0,2,
      4,-1,7,9,-1,12,-1,9, 7,-1,-1,4,0,2,-1,-1, 2,-1,5,7,9,7,5,-1, 4,-1,2,-1,0,-1,-1,-1]
    while(this.beatAt<=now+.042){
      const i=this.barStep++%64,slot=i%8,r=[0,-3,5,-5,0,-3,-5,0][i>>3],offset=Math.max(0,this.beatAt-now)
      const root=route===1?293.66:route===2?246.94:261.63
      const hz=n=>root*2**(n/12),v=alarm?.29:now<(this.freeAt||0)?.67:1.29
      if(slot%4===0){
        const f=hz(r-12+(slot===4?7:0))
        this.note(f*1.1,f,.118*v,.38,offset,'triangle')
        this.note(f*2,f*1.99,.052*v,.23,offset)
      }
      if(slot===2||slot===6){
        for(const shift of [r,r+(r===-3?3:4),r+7])this.note(hz(shift),hz(shift),.043*v,.149,offset,'triangle')
        this.rustle(3550,.09,.045*v,offset)
      }
      const n=melody[(i+(route===2?32:0))%64]
      if(n>=0&&!alarm){
        const f=hz(n+12)
        this.note(f*1.018,f,.067*v,.31,offset)
        this.note(f*2.99,f*3,.009*v,.099,offset)
        this.note(f*.5,f*.499,.042*v,.208,offset+.009,'triangle')
      }
      this.beatAt+=(route===1?.231:route===2?.272:.255)*(i%2?.88:1.12)
    }
  }
  event(e,z){
    if(!this.enabled||!this.ctx||this.paused)return
    const t=this.ctx.currentTime
    if(e==='tap'&&t-this.lastTap>.074){
      this.lastTap=t
      const f=252-14*z.k
      this.note(f,f*.34,Math.min(.36,z.speed*.041),.145);this.note(f*1.63,f,.075,.085)
    }
    if(e==='drop')this.note(450,336,.068,.11)
    if(e==='start'){this.note(435,586,.21,.21);this.note(737,880,.16,.22,.07)}
    if(e==='merge'){
      const f=329.63*2**((Math.min(9,z.k)*1.5+(z.chain-1)*2)/12)
      this.note(f*.48,f*1.14,.36,.15)
      this.note(f,f*1.01,.31,.38,.036,'triangle')
      this.note(f*1.5,f*1.5,.18,.49,.108)
      if(z.chain>1)this.note(f*2,f*2.005,.093,.37,.164)
    }
    if(e==='warn'&&z.n!==53){this.note(385+z.n*3,312+z.n*3,.17,.115);this.note(158,82,.15,.13,.06)}
    if(e==='save')[523,659,784,1046].forEach((f,i)=>this.note(f,f*1.013,.25,.32,i*.055))
    if(e==='fall')this.note(521,115,.32,.49)
    if(e==='over')[392,330,294,196].forEach((f,i)=>this.note(f,f*.985,.25,i===3?.65:.32,i*.112,'triangle'))
  }
}
