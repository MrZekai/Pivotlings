const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../app/src/main/assets')
const src=fs.readFileSync(root+'/game/simulation.js','utf8')
const {Arena,stages,alignment,newTask,checkpoint,restoreArena,RANGE,clamp,verse}=Function('planck',src+';return {Arena,stages,alignment,newTask,checkpoint,restoreArena,RANGE,clamp,verse}')(require(root+'/vendor/planck.min.js'))
function pilotInput(m,t,delay=24,hand=1){
 const a=m.edges.find(e=>e.time)
 const v=verse(m,t)
 if(a){if(a.time>=delay)m.target=a.side*3.1;return}
 if(m.tick%delay!==0)return
 m.target=v.code==='W'||v.waiting?0:v.code==='D'?hand*2.08:v.x
}
function test(i,delay,hand,idle=false){
 const t=newTask(i)
 let m=new Arena(()=>{},stages[i].seed,i)
 for(let tick=0;tick<3400&&!t.finished&&!m.lost;tick++){
   if(!idle)pilotInput(m,t,delay,hand)
   if(Math.abs(m.target)>.35)t.manual=true
   m.step();alignment(m,t)
   if(tick===155&&delay===18&&!m.lost)m=restoreArena(checkpoint(m),()=>{})
 }
 return [t.finished?'win':m.lost?'loss':'stall',t.done.length,Math.round(m.tick/6)/10,t.reason,m.merges,m.defences]
}
assert.equal(stages.length,12)
let passed=0
for(let i=3;i<stages.length;i++){
 const r=[]
 for(const d of [12,18,24,30,36,45])for(const side of [-1,1]){
  const trial=test(i,d,side)
  if(trial[0]==='win')passed++
  r.push(trial)
 }
 console.log(i+1,r.filter(v=>v[0]==='win').length,'/12',r.map(v=>v[0]==='win'?v[2]:v[0]+'#'+v[1]+' '+v[3]).join(' '))
 assert.notEqual(test(i,24,1,true)[0],'win')
}
console.log(passed,'/108 follow checks')
assert.equal(passed,108)
