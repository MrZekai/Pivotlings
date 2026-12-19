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
        const src=c.createBufferSource();src.buffer=buf;src.loop=true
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
  event(e,z){
    if(!this.enabled||!this.ctx)return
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
    if(e==='warn'){this.note(385+z.n*3,312+z.n*3,.22,.13);this.note(158,82,.2,.13,.06)}
    if(e==='save')[523,659,784,1046].forEach((f,i)=>this.note(f,f*1.013,.25,.32,i*.055))
    if(e==='fall')this.note(521,115,.32,.49)
    if(e==='over')[392,330,294,196].forEach((f,i)=>this.note(f,f*.985,.25,i===3?.65:.32,i*.112,'triangle'))
  }
}
