// Isolate the same band used by the renderer, help text and the 60 Hz contact loop.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../app/src/main/assets')
const source=fs.readFileSync(root+'/game/simulation.js','utf8')
const {newTask,verse,alignment}=Function('planck',source+';return {newTask,verse,alignment}')(require(root+'/vendor/planck.min.js'))
const m={tick:100,p:.89,target:.89,load:0,pv:0,a:.01,edges:[{time:0}],score:0}
const t={...newTask(4),done:[1],manual:true,hand:1,at:50}
const step=(n=1)=>{let stamp;while(n--){m.tick++;stamp=alignment(m,t)}return stamp}
const cue=verse(m,t)
assert.equal(cue.code,'B')
assert.equal(cue.hold,42)
assert.equal(cue.band.radius,.9)
m.p=.91;step(60);assert.equal(t.held,0);assert.equal(t.reason,'near')
m.p=.89;m.a=.09;step(5);assert.equal(t.reason,'flat');assert.equal(t.held,0)
m.a=.05;m.pv=4.5;step(5);assert.equal(t.reason,'stop');assert.equal(t.held,0)
m.pv=0;step(30);assert.equal(t.held,30)
m.edges[0].time=1;step(65);assert.equal(t.held,30);assert.equal(t.reason,'alarm')
m.p=3;m.edges[0].time=0;step(50);assert.equal(t.held,30)
step(15);assert.ok(t.held<30&&t.held>23)
m.p=0
step(41-t.held);assert.equal(t.done.length,1)
assert.equal(step().code,'B');assert.equal(t.done.length,2)
assert.equal(t.held,0)
const tour={...newTask(5),done:[1,2],manual:true}
assert.ok(verse(m,tour).band.radius<cue.band.radius)
console.log('Stage 5: radius, tilt, velocity, partial save, drift decay, 42-step goal and next island passed.')
