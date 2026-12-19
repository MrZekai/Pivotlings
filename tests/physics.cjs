const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../app/src/main/assets')
const src=fs.readFileSync(root+'/game/simulation.js','utf8')
const {Arena,stages,alignment,newTask,checkpoint,restoreArena,RANGE,clamp}=Function('planck',src+';return {Arena,stages,alignment,newTask,checkpoint,restoreArena,RANGE,clamp}')(require(root+'/vendor/planck.min.js'))
function play(stage, seed, control, seconds){
 let calls=[],m=new Arena((e,z)=>{if(e==='fall'||e==='balance')calls.push([e,z])},seed)
 let t=newTask(stage),timeline=[],alarmTicks=0,stuck=0
 while(!m.lost&&m.tick<seconds*60&&!t.finished){
  let a=m.edges.find(e=>e.time>0)
  if(a){alarmTicks++;if(a.hold)stuck++}
  let old=m.target
  if(control==='wrong'&&a)m.target=-a.side*RANGE
  if(control==='wave')m.target=3.2*Math.sin(m.tick*.057)
  if(typeof control==='number'&&a&&a.time>=control)m.target=a.side*RANGE
  if(control==='human'&&m.tick%15===0){
   if(a&&a.time>14)m.target=a.side*3
   else if(!a){
    const c=m.balls.find(o=>o.uid===t.closest)
    if(!c||Math.abs(c.b.getPosition().x-m.load)>1.65)m.target=clamp(m.load,-3,3)
    else m.target=clamp(c.b.getPosition().x,-RANGE,RANGE)
    if(m.tick===0)m.target=-.78
   }
  }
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
const results=stages.map((s,i)=>play(i,s.seed,'human',80))
for(const v of results)console.log('STAGE',v.stage,v.won,v.sec,v.done)
let tests=[]
for(const control of ['idle','wrong',30,18,42,'wave']){
 const runs=Array.from({length:50},(_,i)=>play(-1,(i+1)*25313,control,60))
 const stats={control,median:runs.map(e=>e.sec).sort((a,b)=>a-b)[24],survived:runs.filter(e=>e.alive).length,heldLoss:runs.filter(e=>e.last?.[0]==='fall'&&e.last[1].held).length}
 console.log(stats);tests.push(stats)
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({results,tests}))
assert(results.every(r=>r.won));assert.equal(tests[0].survived+tests[1].survived,0);assert.equal(tests[2].heldLoss,0)

