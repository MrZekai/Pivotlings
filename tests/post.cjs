const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../app/src/main/assets')
const src=fs.readFileSync(root+'/game/simulation.js','utf8')
const art=fs.readFileSync(root+'/game/post.js','utf8')
const {Arena,stages,alignment,newTask,clamp,RANGE,job}=Function('planck',src+'\n'+art+`
 let task,mode='playing',phone=true
 return {Arena,stages,alignment,newTask,clamp,RANGE,job:(m,o,t)=>{task=t;return job(m,o)}}
`)(require(root+'/vendor/planck.min.js'))
// Sample only the marker drawn on the pad, with a delayed, imperfect controller.
function guide(m,t,delay=24,off=0){
 const a=m.balls.find(o=>o.uid===t.closest)
 const j=job(m,a,t)
 if(m.tick%delay===0){
   if(j.aim!=null)t.goal=j.aim+Math.cos(m.tick*.086)*off
   else if(j.advice==='İlk pul tamam!'||j.advice==='Bir dost bekle')t.goal=0
 }
 const next=t.goal||0
 m.target=clamp(m.target+clamp(next-m.target,-.254,.254),-RANGE,RANGE)
}
for(const [i,s] of stages.slice(0,3).entries()){
 let wins=0,all=[]
 for(const delay of [12,18,24,30,36,45,54,60])for(const offset of [0,.16,.28,.4]){
  const m=new Arena(()=>{},s.seed,i),t=newTask(i)
  for(let n=0;n<55*60&&!t.finished&&!m.lost;n++){
   guide(m,t,delay,offset)
   if(Math.abs(m.target)>.35)t.manual=true
   m.step();alignment(m,t)
  }
  if(t.finished){
   wins++;all.push(m.tick)
   assert.equal(new Set(t.done).size,s.count)
   if(i===0)assert(m.picked>0)
   if(i===1)assert(m.defences>0)
  }
 }
 const times=all.sort((a,b)=>a-b)
 console.log('Pad tracking',i+1,wins,'of 32. Range in seconds',times[0]/60,times.at(-1)/60)
 assert.equal(wins,32)
}
