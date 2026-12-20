/* Pivotlings. Coordinates in metres, +y points down. Physics always advances at 60 Hz. */
const DT=1/60, HALF=6, TILT=.224, RANGE=3.56, GUARD=5.98, WARNING=90
const R=[.505,.618,.752,.901,1.048,1.185,1.326,1.464,1.61]
const MASS=[1,1.64,2.69,4.41,7.23,11.86,19.45,31.9,52.3]
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>1-(1-t)*(1-t)
const V=(x,y)=>new planck.Vec2(x,y)
const T=Math.PI*2
class Arena{
  constructor(onEvent=()=>{},seed=(Math.random()*4294967296)>>>0,route=-1){
    this.gust=0;this.route=route;this.picked=0;this.defences=0;this.rehearsed=false;this.quietUntil=0;this.wind=0
    this.emit=onEvent
    this.seed=this.rng=seed||13
    this.world=new planck.World({gravity:V(0,16.3),allowSleep:true})
    this.board=this.world.createKinematicBody()
    this.board.createFixture(new planck.Box(HALF,.216,V(0,.216),0),{friction:.59,restitution:.028})
    // Raised soft stops give the player a real interval in which the ball is still recoverable.
    for(const side of [-1,1])
      this.board.createFixture(new planck.Box(.12,15,V(side*(GUARD+.12),-14.85),0),
        {friction:.025,restitution:0})
    this.balls=[]; this.tick=0; this.drops=0; this.serial=0
    this.score=0; this.merges=0; this.chain=0; this.bestChain=0; this.lastMerge=-1e5
    this.a=0; this.av=0; this.p=0; this.target=0; this.pv=0; this.load=0; this.cy=0
    this.edges=[{side:-1,time:0},{side:1,time:0}]
    this.lastSave=-1e4; this.saves=0
    this.kick=0;this.pairs=[];this.lost=null;this.dead=false
    this.world.on('begin-contact',c=>this.touch(c))
    const cast=route===0?[[-2.98,1],[-.96,3],[1.12,0],[3.17,2]]:
               route===1?[[-3.1,0],[-1.4,2],[.43,1],[2.62,3],[4.32,0]]:
               [[-3.92,1],[-2.27,0],[-.50,3],[1.55,2],[3.57,0]]
    for(const [x,k] of cast){
      const o=this.add(k,x,-R[k]-.015,0,0)
      o.grounded=true;o.born=-60
    }
    this.wait=14; this.duration=14; this.next={x:3.40,k:0}
    if(route===0){this.next={x:1.12,k:0};this.wait=this.duration=32}
    if(route>=3){
      const offset=route%4
      for(const o of this.balls)this.world.destroyBody(o.b)
      this.balls=[];this.serial=0
      for(const [x,k] of [[-3.98,offset],[-2.08,(offset+2)%4],[-.20,(offset+3)%4],[1.84,(offset+1)%4],[3.77,offset]]){
       const o=this.add(k,x,-R[k]-.015,0,0);o.grounded=true;o.born=-60
      }
      this.next={x:route%2?-3.85:3.85,k:offset}
      this.wait=this.duration=49
    }
    if(route===1){this.next={x:-3.1,k:0};this.wait=this.duration=22}
    this.plan=[];this.previous=0
  }
  random(){
    let n=this.rng; n^=n<<13; n^=n>>>17; n^=n<<5
    return (this.rng=n>>>0)/4294967296
  }
  queue(){
    if(this.drops===1) return {x:-1.44,k:1}
    if(this.drops===2) return {x:1.98,k:2}
    if(!this.plan.length){
      // A bag controls droughts. A drop often has a twin on the tray.
      this.plan=this.drops<12?[0,0,1,1,2]:[0,0,1,1,2,2,3]
      for(let i=this.plan.length-1;i>0;i--){
        const j=(this.random()*(i+1))|0
        ;[this.plan[i],this.plan[j]]=[this.plan[j],this.plan[i]]
      }
    }
    let k=this.plan.pop()
    const matches=this.balls.filter(o=>o.k===k)
    const col=(this.drops%5===0?this.previous:0)
    let x=(this.random()*.87+.13)*(col||((this.random()>.5)?1:-1))*4.1
    if(matches.length&&this.random()<.54){
      const mx=matches[(this.random()*matches.length)|0].b.getPosition().x
      x=clamp(mx+(this.random()-.5)*2.65,-4.05,4.05)
    }
    this.previous=Math.sign(x)
    return {k,x}
  }
  spawnPoint(preview=false){
    // Use the rotated tray's own coordinates even when a tall stack changes the drop height.
    const k=this.next.k, r=R[k], c=Math.cos(this.a),s=Math.sin(this.a)
    let x=this.next.x,y=-3.75
    for(let i=0;i<5;i++){
      const before=y
      for(const o of this.balls){
        if(preview&&!o.grounded)continue
        const p=o.b.getPosition()
        if(Math.abs(p.x-x)<o.r+r+.005)y=Math.min(y,p.y-o.r-r-.035)
      }
      const dx=(y-this.cy)*s
      x=clamp(x,(-GUARD+r+.075-dx)/c,(GUARD-r-.075-dx)/c)
      if(i&&Math.abs(y-before)<.001)break
    }
    return {x,y,k}
  }
  add(k,x,y,vx,vy){
    const r=R[k], b=this.world.createDynamicBody({position:V(x,y),linearDamping:.13,angularDamping:1.04,bullet:true})
    b.createFixture(new planck.Circle(r),{density:MASS[k]/(Math.PI*r*r),friction:.42,restitution:.085})
    b.setLinearVelocity(V(vx,vy))
    const o={uid:++this.serial,k,r,b,grounded:false,born:this.tick,hit:-500,flash:-500,removed:false}
    b.setUserData(o);this.balls.push(o)
    return o
  }
  touch(c){
    let u=c.getFixtureA().getBody(),v=c.getFixtureB().getBody()
    let a=u.getUserData(),b=v.getUserData()
    if(!a&&!b)return
    if(!a){[a,b]=[b,a];[u,v]=[v,u]}
    if(b&&a.k===b.k)this.pairs.push([a,b])
    for(const o of b?[a,b]:[a]){
      if(!o.grounded){
        o.grounded=true
        const lever=o.b.getPosition().x-this.p
        this.kick+=clamp(o.b.getLinearVelocity().y*.0020*lever*Math.sqrt(MASS[o.k]),-.105,.105)
      }
    }
    const l=u.getLinearVelocity(),m=v.getLinearVelocity()
    const speed=Math.hypot(l.x-m.x,l.y-m.y)
    if(speed>1.75&&this.tick-a.hit>8){
      a.hit=this.tick;if(b)b.hit=this.tick
      if(!b||a.k!==b.k)this.emit('tap',{speed,k:a.k,x:u.getPosition().x,y:u.getPosition().y})
    }
  }
  merge(a,b){
    if(a.removed||b.removed)return
    const k=a.k+1, p=a.b.getPosition(),q=b.b.getPosition()
    const v=a.b.getLinearVelocity(),w=b.b.getLinearVelocity()
    let x=(p.x+q.x)/2, y=(p.y+q.y)/2
    const vx=(v.x+w.x)*.46, vy=(v.y+w.y)*.32
    a.removed=b.removed=true
    this.world.destroyBody(a.b);this.world.destroyBody(b.b)
    if(k<R.length){
      // Replace the pair only outside the locked Box2D step. Fit in local tray coordinates.
      const z=this.local(x,y)
      z.x=clamp(z.x,-GUARD+R[k]+.025,GUARD-R[k]-.025);z.y=Math.min(z.y,-R[k]-.015)
      const xy=this.global(z.x,z.y); x=xy.x;y=xy.y
      const child=this.add(k,x,y,clamp(vx,-3.3,3.3),clamp(vy,-1,.12))
      child.grounded=true;child.flash=this.tick;child.hit=this.tick
    }
    this.chain=this.tick-this.lastMerge<=159?Math.min(this.chain+1,5):1
    this.bestChain=Math.max(this.chain,this.bestChain)
    this.lastMerge=this.tick;this.merges++
    const pts=10*(2**(k-1))*this.chain
    this.score+=pts
    this.emit('merge',{x,y,k,pts,chain:this.chain})
  }
  local(x,y){
    const c=Math.cos(this.a),s=Math.sin(this.a)
    return {x:c*x+s*(y-this.cy),y:c*(y-this.cy)-s*x}
  }
  global(x,y){
    const c=Math.cos(this.a),s=Math.sin(this.a)
    return {x:c*x-s*y,y:s*x+c*y+this.cy}
  }
  tilt(){
    // The fulcrum moves relative to the plank. A fixed local hinge would tow the plank sideways.
    const d=clamp(this.target,-RANGE,RANGE)-this.p
    this.pv=mix(this.pv,clamp(d*16,-10.65,10.65),.43)
    this.p=clamp(this.p+DT*this.pv,-RANGE,RANGE)
    let torque=0, mass=0
    for(const o of this.balls)if(o.grounded){
      const m=MASS[o.k]
      mass+=m;torque+=m*o.b.getPosition().x
    }
    // A weighted beam and rotary damper moderate fast landings and avoid launching the opposite side.
    this.load=torque/(mass+4.4)
    const error=this.load-this.p
    const soft=this.route>=3?.166+.008*(this.route-3):this.route===0?(!this.picked?.038:this.tick-this.picked<300?.148:.24):this.route===1?.23:.30
    // A successful rescue buys a short, visibly calmer surface for the next stamp.
    const calm=this.route>=2&&this.tick<this.quietUntil
    const target=TILT*Math.tanh(error*(calm?.085:soft+.24*Math.min(1,this.tick/4500)))
    this.av+=((target-this.a)*68-this.av*12)*DT+clamp(this.kick,-.11,.11)
    this.kick=0;this.av=clamp(this.av,-.59,.59)
    const angle=clamp(this.a+this.av*DT,-TILT,TILT)
    const y=-this.p*Math.tan(angle)
    this.board.setAngularVelocity((angle-this.board.getAngle())/DT)
    this.board.setLinearVelocity(V(0,(y-this.board.getPosition().y)/DT))
    this.a=angle;this.cy=y
  }
  guard(){
    const contacts=[0,0], maxes=[-99,-99]
    let rumble=0
    for(const o of this.balls){
      const p=o.b.getPosition(),z=this.local(p.x,p.y)
      // Numerical backstop for rare overlap corrections after a multi-merge at the very rim.
      if(Math.abs(z.x)+o.r>GUARD+.07||z.y>.12){
        const side=Math.sign(z.x)||1
        z.x=side*(GUARD-o.r-.03);z.y=Math.min(z.y,-o.r-.012)
        const inside=this.global(z.x,z.y)
        o.b.setTransform(V(inside.x,inside.y),o.b.getAngle())
        o.b.setLinearVelocity(V(0,0));o.grounded=true
      }
      const i=+(z.x>=0), gap=Math.abs(z.x)+o.r
      o.edge=0
      if(o.grounded && z.y<.14 && gap>maxes[i]){
        contacts[i]=o;maxes[i]=gap
      }
      const v=o.b.getLinearVelocity()
      if(o.grounded){
        rumble=Math.max(rumble,Math.abs(v.x))
        if(Math.abs(v.x)>4.95||v.y< -4.8)o.b.setLinearVelocity(V(clamp(v.x,-4.95,4.95),Math.max(v.y,-4.8)))
      }
    }
    this.roll=rumble
    // If both ends fill up, resolve the first alarm before starting the other timer.
    const active=this.edges.find(e=>e.time>0)
    for(let i=0;i<2;i++){
      const e=this.edges[i],o=contacts[i],d=maxes[i],side=e.side
      if(active&&e!==active)continue
      if(!o||d<5.81){
        e.time=0;e.spring=0;e.used=false;continue
      }
      if(!e.time&&!e.spring&&d<5.94)continue
      if(!e.time&&!e.spring&&this.tick<this.quietUntil)continue
      const aligned=(this.p-this.load)*side
      if(!e.time&&!e.spring){
        // A held correction already protects this side. Never ask for an impossible
        // move beyond the rail. The other end remains live when the pile is packed.
        if(e.used&&(this.p*side>2.53||(aligned>.26&&this.p*side>.54)))continue
        e.limit=WARNING
        e.distance=.62+.52*clamp((this.drops-17)/34,0,1)
        e.settle=Math.round(4+7*clamp((this.drops-6)/18,0,1))
        e.started=this.tick;e.reaction=-1;e.prevTarget=this.target;e.stopped=0
        e.start=this.p;e.bump=-100;e.used=false;e.steady=0;e.hold=false
      }
      if(!e.spring){o.edge=side;e.time++}
      // The soft end cap flexes inward on a correct shift. Give the nearby pile the same
      // small inward velocity so the outside sphere doesn't have to accelerate the full mass alone.
      const effort=(this.p-e.start)*side
      const needed=e.distance
      const correct=(effort>needed&&aligned>.11&&this.p*side>.38)||(aligned>1.29&&this.p*side>.66)||this.p*side>2.59
      // A loaded plank needs a moment of stable counterweight. A continuous sweep
      // through the right point should not play long rounds on its own.
      // Commit against a fixed requirement. A stationary finger counts while
      // the spring finishes easing. Never show "hold" while asking for movement.
      if(e.reaction===-1&&(this.target-e.start)*side>.15)e.reaction=this.tick-e.started
      e.stopped=Math.abs(e.prevTarget-this.target)<.055?e.stopped+1:0
      e.prevTarget=this.target
      const holding=correct&&e.stopped>0&&this.target*side>.34
      e.hold=!e.spring&&holding
      e.steady=holding?e.steady+1:0
      const timely=e.steady>=e.settle||(e.time>WARNING&&e.steady>=3)
      if(!e.used&&correct&&timely&&e.time<=WARNING+1){
        this.defences++
        this.quietUntil=this.tick+(this.route>=2?140:this.route>=0?97:Math.round(82-42*clamp(this.drops/42,0,1)))
        this.emit('balance',{side,step:e.time,steady:e.steady,needed:e.settle,response:e.reaction})
        // Commit the save on the input tick. The visual rebound may take longer in a crowd.
        if(e.time>=7&&this.tick-this.lastSave>80&&this.saveDrop!==this.drops){
          this.saveDrop=this.drops
          this.lastSave=this.tick;this.saves++
          const pts=25;this.score+=pts
          this.emit('save',{side,pts})
        }
        e.used=true;e.spring=43;e.time=0;o.edge=0
      }
      if([1,29,53,71,82].includes(e.time))this.emit('warn',{side,n:e.time,start:e.start,needed:e.settle})
      if(e.spring){
        if(this.tick-e.bump>23){
          e.bump=this.tick
          for(const ball of this.balls){
            const b=ball.b,v=b.getLinearVelocity(),p=b.getPosition()
            if(!ball.grounded||p.x*side<.15)continue
            const speed=ball===o?2.46:Math.min(1.78,p.x*side*.78)
            if(v.x*side> -speed){
              b.setLinearVelocity(V(-speed*side,Math.min(v.y,ball===o?-.65:0)))
              b.setAngularVelocity(-side*speed/ball.r)
            }
          }
        }
        o.b.applyForceToCenter(V(-side*8.6*MASS[o.k],-2.8*MASS[o.k]),true)
        if(e.spring)e.spring--
      }
      if(e.time>WARNING){
        if(this.route===1&&!this.defences&&!this.rehearsed){
          this.rehearsed=true;e.time=0;e.steady=0;e.used=false
          this.emit('practice',{side})
          return
        }
        if(this.lost)return
        this.lost=o;this.lossTick=this.tick
        const p=o.b.getPosition()
        o.b.getFixtureList().setSensor(true)
        o.b.setLinearVelocity(V(side*4.25,-2.05))
        o.b.setAngularVelocity(side*3.1)
        this.emit('fall',{x:p.x,y:p.y,side,steady:e.steady,needed:e.settle,response:e.reaction,held:!!e.hold,p:this.p,target:this.target});return
      }
      if(e.time)break
    }
  }
  step(){
    if(this.dead)return
    this.tick++
    if(this.lost){
      this.pairs.length=0
      this.world.step(DT,9,5)
      if(this.tick-this.lossTick>=38){
        this.dead=true;this.emit('over',{})
      }
      return
    }
    if(this.tick-this.lastMerge>159)this.chain=0
    this.tilt()
    if(this.route===0&&!this.picked&&this.p<=pickupX+.53&&this.target<=pickupX+.68){
      this.picked=this.tick
      this.emit('pickup',{x:this.p})
    }
    // A crosswind is a real force on the outside parcel. It ends on the first defence.
    if(this.route===1&&!this.defences&&this.tick>58){
      this.wind=1
      const far=this.balls.filter(o=>o.grounded).reduce((a,b)=>a&&a.b.getPosition().x>b.b.getPosition().x?a:b,null)
      if(far)far.b.applyForceToCenter(V(10*MASS[far.k],0),true)
    }else this.wind=0
    if(this.route>=3&&this.gust&&this.tick>=this.quietUntil){
      const side=this.gust
      this.wind=side
      const far=this.balls.filter(o=>o.grounded).reduce((a,b)=>a&&a.b.getPosition().x*side>b.b.getPosition().x*side?a:b,null)
      if(far)far.b.applyForceToCenter(V(side*11*MASS[far.k],0),true)
    }
    if((this.route!==0||this.picked)&&--this.wait<=0){
      const {x,y,k}=this.spawnPoint()
      this.add(k,x,y,0,.25)
      this.emit('drop',{x,y,k})
      this.drops++
      const pace=this.route>=3?153-(this.route-3)*3:this.route===0?173:this.route===1?150:123
      this.duration=this.wait=Math.round(Math.max(51,pace-this.drops*1.72))
      this.next=this.queue()
      if(this.route>=3&&this.drops%2===0){
       const ball=this.balls.filter(o=>o.grounded&&o.k<5).sort((a,b)=>a.k-b.k)[0]
       if(ball)this.next={k:ball.k,x:clamp(ball.b.getPosition().x,-4.16,4.16)}
      }
    }
    this.pairs.length=0
    this.world.step(DT,10,6)
    if(this.pairs.length){
      for(const [a,b] of this.pairs)this.merge(a,b)
      this.balls=this.balls.filter(o=>!o.removed)
    }
    this.guard()
    if(this.lost){
      this.board.setAngularVelocity(0);this.board.setLinearVelocity(V(0,0))
    }
  }
}


/* Mutate no live Box2D references when taking a checkpoint. */
const savedFields='tick rng seed drops serial score merges chain bestChain lastMerge a av p target pv load cy lastSave saves kick wait duration next plan previous saveDrop edges route picked defences rehearsed quietUntil wind gust'.split(' ')
function checkpoint(m){
  if(!m||m.lost)return null
  const values={}
  for(const key of savedFields)values[key]=m[key]
  values.balls=m.balls.map(o=>{
    const p=o.b.getPosition(),v=o.b.getLinearVelocity()
    return [o.k,p.x,p.y,v.x,v.y,o.uid,o.grounded,o.born,o.hit,o.flash,o.b.getAngle(),o.b.getAngularVelocity()]
  })
  return JSON.parse(JSON.stringify(values))
}
function restoreArena(v,emit){
 if(!v||!Array.isArray(v.balls)||v.balls.length<1||v.balls.length>200||!v.balls.every(b=>b.length===12&&R[b[0]]&&b.every((n,i)=>i===6||Number.isFinite(n)))||!v.next||!R[v.next.k]||!Number.isFinite(v.tick)||v.edges?.length!==2)throw Error('invalid arena')
 const m=new Arena(emit,v.seed)
 for(const o of m.balls)m.world.destroyBody(o.b)
 m.balls=[];m.serial=0
 for(const [k,x,y,vx,vy,uid,grounded,born,hit,flash,rot,omega] of v.balls){
   const b=m.add(k,x,y,vx,vy)
   Object.assign(b,{uid,grounded,born,hit,flash})
   b.b.setTransform(V(x,y),rot);b.b.setAngularVelocity(omega)
 }
 const copy=JSON.parse(JSON.stringify(v))
 for(const key of savedFields)if(copy[key]!==undefined)m[key]=copy[key]
 m.board.setTransform(V(0,m.cy),m.a)
 return m
}
const stages=[
 {name:'İlk mektup',desc:'Zarfı al, bir pul bas',kind:3,seed:25313,count:1,limit:0,tilt:.16,hold:36},
 {name:'Kaçak kargo',desc:'Kurtar, sonra pul bas',kind:1,seed:151878,count:1,limit:0,tilt:.14,hold:36},
 {name:'İki pul',desc:'İki farklı dosttan pul al',kind:2,seed:227817,count:2,limit:.96,tilt:.105,hold:36}
]
// The new tours combine notes with real balance, moving targets, echo and wind.
// D opens a duet. The player's first choice transposes the rest of the verse.
// B tracks the centre of mass, K needs a merge, W calls a gust, E is a remembered note.
const routes=[
 ['İkili vals','İlk sesi seç, karşılık ver',0,'DADAD',1],
 ['Arı vızıltısı','Yükü takip et, tepsiyi düz tut',4,'DBAB',-1],
 ['Fener nöbeti','İki fırtınayı atlat',5,'LWBRW',1],
 ['Kayan yıldız','Hareketli ışığın peşine düş',6,'OMOMO',1],
 ['Kaybolan yankı','Üç sesi hatırla ve çal',3,'EEE',-1],
 ['Gece treni','Eşleri birleştir, zili çal',1,'DKABK',1],
 ['Karnaval','Melodinin yönünü sen seç',4,'DAOABAM',-1],
 ['Tersine marş','Rüzgârda melodiyi tamamla',7,'WROBWLM',1],
 ['Büyük konser','Dört adayı birlikte çaldır',8,'DABMWKOLBR',-1]
]
for(const [n,[name,desc,kind,sequence,wind]] of routes.entries()){
 stages.push({name,desc,kind,sequence,wind,count:sequence.length,seed:552089+n*182417,hold:24,limit:0})
}
// The first balance lesson has a larger hit area. The renderer reads these same limits.
const balanceLesson=Object.freeze({radius:.90,hold:42,tilt:.079,speed:4.4,grace:18})
const balanceTour=Object.freeze({radius:.70,hold:54,tilt:.061,speed:3.6,grace:12})
function verse(m,t){
 const def=stages[t.stage],ix=t.done.length,code=def.sequence[ix]||''
 const age=m.tick-t.at
 const u=t.hand||1
 const echo=[-1,1,0],side=echo[ix]||0
 const reveal=code==='E'&&(m.tick<145||age>225)
 const center=clamp(m.load,-2.8,2.8)
 const x=code==='D'?2.08*(m.target<0?-1:1):
    code==='A'?-2.08*u:code==='L'?-2.29:code==='R'?2.29:
    code==='E'?2*side:code==='B'||code==='K'?center:
    code==='O'?2.05*Math.cos((age-5)*.021+ix*1.72):
    code==='M'?1.95*Math.sin(age*.028-ix*1.62):0
 const band=code==='B'?(t.stage===4?balanceLesson:balanceTour):null
 const hold=band?band.hold:code==='K'?24:code==='W'?1:code==='O'||code==='M'?28:code==='E'?21:26
 return {code,x,hold,band,reveal,age,ix,side,preview:code==='E'&&m.tick<145,
   waiting:code==='K'&&m.merges<=(t.mergedAt||0),gust:def.wind*(ix%2?-1:1)}
}
function concert(m,t){
 if(m.lost||t.finished)return null
 const v=verse(m,t),{code,x,hold,age,ix}=v
 const danger=m.edges.some(e=>e.time>0)
 const wait=why=>{t.reason=why;return null}
 if(code==='W'&&v.age>38&&m.defences===(t.protectedAt||0))m.gust=v.gust
 else m.gust=0
 if(danger){
   if(v.band&&t.held)t.protectUntil=m.tick+54
   else t.held=0
   return wait('alarm')
 }
 if(v.preview)return wait('listen')
 if(age<(ix?28:25))return wait('next')
 if(!t.manual)return wait('move')
 if(code==='W'){
   if(m.defences<=(t.protectedAt||0))return wait('gust')
 }else{
   if(v.waiting)return wait('pair')
   const moving=code==='O'||code==='M',gap=Math.abs(x-m.p)
   const correct=gap<=(v.band?.radius??(moving?.85:.69))
   const calm=!v.band||Math.abs(m.a)<=v.band.tilt
   const stable=!!moving||Math.abs(m.pv)<(v.band?.speed??2.5)
   if(!correct||!calm||!stable){
     if(v.band){
       // No gain outside the band. A successful save gives time to get back under the load.
       if(m.tick>(t.protectUntil||0)&&m.tick-t.lastGood>v.band.grace&&m.tick%3===0)
         t.held=Math.max(0,t.held-1)
     }else if(m.tick-t.lastGood>9)t.held=moving?Math.max(0,t.held-1):0
     return wait(!correct?'near':!calm?'flat':'stop')
   }
   t.lastGood=m.tick;t.held++
   if(t.held<hold)return wait('hold')
 }
 t.hand=code==='D'||code==='A'?Math.sign(m.p)||1:t.hand
 t.protectedAt=m.defences;t.mergedAt=m.merges;t.at=m.tick;t.held=0;t.lastGood=-1
 t.reason='next';t.protectUntil=0;m.gust=0
 const k=(stages[t.stage].kind+ix*2+(t.hand<0?3:0))%9
 t.done.push(k);t.notes=t.notes||[];t.notes.push(Math.round(m.p*10)/10)
 t.finished=t.done.length===stages[t.stage].count
 const pts=code==='W'?40:code==='B'||code==='K'?30:15
 m.score+=pts
 return {k,done:t.done.length,win:t.finished,x:m.p,code,pts}
}
const pickupX=-1.92
function newTask(stage){
 return {stage,done:[],held:0,uid:0,at:0,manual:false,closest:null,finished:false,reason:'',lastGood:-1,carry:0}
}
// The nine-tick buffer only freezes existing progress on the same actor.
// Changing actor, entering danger, or leaving the board always clears the ring.
function alignment(m,t){
 if(t.stage>=3)return concert(m,t)
 const def=stages[t.stage]
 if(!def||t.finished)return null
 t.closest=null
 const reset=why=>{t.reason=why;t.held=t.uid=0;return null}
 if(m.lost||m.edges.some(e=>e.time>0))return reset('alarm')
 if(t.stage===0&&!m.picked)return reset('letter')
 if(t.stage===1&&!m.defences)return reset('gust')
 if(t.at&&m.tick-t.at<48)return reset('next')
 let best=99,found=null
 for(const o of m.balls){
  if(!o.grounded||t.done.includes(o.k))continue
  const p=o.b.getPosition(),z=m.local(p.x,p.y)
  if(-z.y-o.r>.19||Math.abs(p.x)>RANGE+.57||Math.abs(p.x)<def.limit-.27)continue
  if(t.stage===0&&p.x<.34&&m.tick-m.picked<250)continue
  if(t.stage===1&&p.x>.05&&m.tick<380)continue
  const distance=Math.abs(p.x-m.p)
  if(distance<best){best=distance;found=o}
 }
 if(!found)return reset('wait')
 t.closest=found.uid
 if(!t.manual||m.tick<65||(!m.merges&&t.stage!==1))return reset('move')
 const gap=why=>{
   if(t.held&&t.uid===found.uid&&m.tick-t.lastGood<=9){t.reason=why;return null}
   return reset(why)
 }
 if(t.stage===0&&m.tick-m.picked<250&&m.p<.25)return gap('near')
 if(t.stage===1&&m.tick<380&&m.p>-.15)return gap('near')
 if(Math.abs(m.p)<def.limit)return gap('side')
 if(best>(t.stage===0?.85:.72))return gap('near')
 if(Math.abs(m.a)>def.tilt)return gap('flat')
 if(Math.abs(m.pv)>2.0)return gap('stop')
 if(t.uid!==found.uid){t.held=0;t.uid=found.uid}
 t.lastGood=m.tick;t.held++;t.reason='hold'
 if(t.held>=def.hold){
   t.done.push(found.k); t.held=0;t.at=m.tick;t.uid=0
   t.finished=t.done.length===def.count
   return {k:found.k,done:t.done.length,win:t.finished,x:found.b.getPosition().x}
 }
 return null
}
