/* A single illustrated gesture before takeoff. The simulation always starts
   under the player's control, with its own clock and original input mapping. */
const opening={
  reset(){
    this.began=clock;this.side=0;this.lastNote=-100;this.noteSide=0
    this.previous=0;this.glow=-10;this.at=-10
  },
  preview(m){
    if(reduceMotion||entered||mode!=='ready'||m.tick||task.stage!==0||profile.delivered[0])return m
    const u=(clock-this.began)/1.92
    if(!(u>0&&u<1))return m
    const pose=Object.create(m),f=Math.sin(Math.PI*u)**2
    pose.p=pose.target=pickupX*f
    pose.a=.109*f
    pose.cy=-pose.p*Math.tan(pose.a)
    return pose
  },
  save(){this.glow=clock},
  tilt(m){
    if(Math.abs(this.previous-m.p)>.013)this.glow=clock
    this.previous=m.p
    if(task.stage<1)return
    if(Math.abs(m.a)<.017)this.side=0
    const side=Math.sign(m.a)
    if(Math.abs(m.a)<.049||this.side===side)return
    this.side=side
    if(m.tick-this.lastNote<28||m.edges.some(e=>e.time>0))return
    this.lastNote=m.tick;this.at=clock;this.noteSide=side
    if(profile.music&&!sound.silent&&!sound.paused)sound.clip('bell',.14,side<0?.89:1.335)
  }
}
opening.reset()
function paintFulcrum(m){
  const pose=opening.preview(m)
  stand(pose);beam(pose)
  if(pose!==m){
    g.save()
    g.translate(W/2,Y+pose.cy*S);g.rotate(pose.a);g.translate(-W/2,-Y)
    actors(m);g.restore()
  }else actors(m)
  const power=pose!==m?Math.abs(pose.p/pickupX):clamp(1-(clock-opening.glow)*2.5,0,1)
  at(W/2+pose.p*S,Y,S/100)
  if(power>0&&!reduceMotion){
    g.save();g.globalAlpha=power*.84
    dot(0,51,76,orb(0,51,76,'#fff37c','#ffde6200'))
    dot(0,99,39,null,'#fffeb6',4)
    g.restore()
  }
  line(0,24,0,64,'#894724',16)
  line(0,24,0,64,power>.2?'#fffbd1':'#ffd655',8)
  dot(0,23,14,'#975123',ink,3)
  dot(0,23,9,power>.2?'#ffffdd':'#ffce58')
  end()
  const u=(clock-opening.at)/.54
  if(mode==='playing'&&opening.noteSide&&!reduceMotion&&u>=0&&u<1){
    const k=opening.noteSide
    g.save();g.globalAlpha=Math.min(1,(1-u)*3)
    musicNote(W/2+(m.p+.94*k)*S,Y+(1.04-u*1.78)*S,S/36,k===1?'#8bffe6':'#ffef7a',k*(.28+u*.16))
    g.restore()
  }
}
function duetButton(){
  return btn('stage3','<span class="duetStar">'+pic('star')+'</span><span><strong>'+
    say('Düeti başlat','Start the duet')+'</strong><small>'+
    say('İlk notanı solda veya sağda çal','Play your first note on either side')+'</small></span>','wide go duetStart')
}
function missedNote(){
  if(!profile.music||sound.silent||sound.paused)return
  sound.clip('bell',.21,.89);sound.clip('bell',.23,1.12,.15)
  sound.clip('bell',.25,1.058,.32)
}
function duetWobble(i,t){
  const u=t-1.67
  return i===2&&!reduceMotion&&u>0&&u<1?.22*Math.sin(20*u)*Math.exp(-3.2*u):0
}
function duetPunchline(t){
  if(t<1.36)return
  const u=clamp((t-1.67)/.66,0,1)
  musicNote(-108,-62,1.15,'#68f3cf',-.18)
  if(t>1.5)musicNote(-86,-85,.87,'#ffec85',.24)
  if(t>1.67){
    musicNote(108+u*12,-87+u*61-26*Math.sin(Math.PI*u),1.27,'#ff8864',.16+u*2.83)
    if(u>.35)text('?',96,-71,25,ink)
  }
}
