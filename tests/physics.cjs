const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../app/src/main/assets')
const src=fs.readFileSync(root+'/game/simulation.js','utf8')
const {Arena,stages,alignment,newTask,checkpoint,restoreArena,RANGE,clamp}=Function('planck',src+';return {Arena,stages,alignment,newTask,checkpoint,restoreArena,RANGE,clamp}')(require(root+'/vendor/planck.min.js'))
function steer(m,t,delay=24,off=0){
 const a=m.edges.find(e=>e.time>0)
 if(a){if(a.time>=delay)m.target=a.side*3.1;return}
 if(t.stage===0&&!m.picked){m.target=-1.92;return}
 if(t.stage===1&&!m.defences){m.target=.08;return}
 const c=m.balls.find(o=>o.uid===t.closest)
 if(m.tick%12===0){
   if(t.reason==='next'){m.target=0;return}
   if(!c||Math.abs(c.b.getPosition().x-m.load)>1.63) m.target=clamp(m.load,-3,3)
   else m.target=clamp(c.b.getPosition().x+Math.sin(m.tick*.08)*off,-RANGE,RANGE)
   if(t.stage===0&&m.picked&&m.tick-m.picked<88)m.target=1.28
   if(t.stage===1&&m.defences&&m.tick<270)m.target=-.84
   if(m.tick===0)m.target=-.78
 }
}
function play(stage, seed, control, seconds){
 let calls=[],m=new Arena((e,z)=>{if(e==='fall'||e==='balance')calls.push([e,z])},seed,stage)
 let t=newTask(stage),timeline=[],alarmTicks=0,stuck=0
 while(!m.lost&&m.tick<seconds*60&&!t.finished){
  let a=m.edges.find(e=>e.time>0)
  if(a){alarmTicks++;if(a.hold)stuck++}
  let old=m.target
  if(control==='wrong'&&a)m.target=-a.side*RANGE
  if(control==='wave')m.target=3.2*Math.sin(m.tick*.057)
  if(typeof control==='number'&&a&&a.time>=control)m.target=a.side*RANGE
  if(control==='steer')steer(m,t)
  if(m.target!==old){timeline.push([m.tick,m.target]);t.manual=true}
  m.step();alignment(m,t)
  if(m.tick%60===0){
   const b=checkpoint(m)
   if(b){
    const copy=restoreArena(b,()=>{})
    assert.equal(copy.score,m.score);assert.equal(copy.balls.length,m.balls.length);copy.step()
    assert(copy.balls.every(k=>Number.isFinite(k.b.getPosition().x+k.b.getPosition().y)))
   }
  }
 }
 return {seed,control,stage,sec:+(m.tick/60).toFixed(2),alive:!m.lost,score:m.score,done:t.done,won:t.finished,alarmPct:Math.round(100*alarmTicks/m.tick),saves:m.saves,last:calls.at(-1),timeline}
}
const results=stages.slice(0,3).map((s,i)=>play(i,s.seed,'steer',80))
for(const v of results)console.log('STAGE',v.stage,v.won,v.sec,v.done)
for(const [i,s] of stages.entries()){
 for(const idle of ['idle','wrong'])assert.equal(play(i,s.seed,idle,15).won,false)
}
const first=new Arena(()=>{},25313,0)
first.target=-RANGE
for(let n=0;n<45;n++)first.step()
assert(first.picked>0)
let alerts=0,repeat=0,falls=0
const retry=new Arena(e=>{if(e==='practice')repeat++;if(e==='warn')alerts++;if(e==='fall')falls++},stages[1].seed,1)
for(let i=0;i<380;i++)retry.step()
assert.equal(repeat,1);assert.equal(falls,1);assert(alerts>4)
const ring=newTask(2),r=new Arena(()=>{},1,2)
r.merges=1;r.tick=100;r.p=1.55;ring.manual=true
for(let n=0;n<11;n++){r.tick++;alignment(r,ring)}
assert.equal(ring.held,11)
r.pv=3
for(let n=0;n<9;n++){r.tick++;alignment(r,ring)}
assert.equal(ring.held,11)
r.tick++;alignment(r,ring);assert.equal(ring.held,0)
r.pv=0;r.tick++;alignment(r,ring);assert.equal(ring.held,1)
r.edges[0].time=1;r.tick++;alignment(r,ring)
assert.equal(ring.held,0)
console.log('Idle inputs, rehearsal, 9-tick grace and danger reset passed')
let tests=[]
for(const control of ['idle','wrong',30,18,42,'wave']){
 const runs=Array.from({length:50},(_,i)=>play(-1,(i+1)*25313,control,60))
 const stats={control,median:runs.map(e=>e.sec).sort((a,b)=>a-b)[24],survived:runs.filter(e=>e.alive).length,heldLoss:runs.filter(e=>e.last?.[0]==='fall'&&e.last[1].held).length}
 console.log(stats);tests.push(stats)
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({results,tests}))
assert(results.every(r=>r.won));assert.equal(tests[0].survived+tests[1].survived,0);assert.equal(tests[2].heldLoss,0)

