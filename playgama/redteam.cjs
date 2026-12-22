/* Run with REDTEAM=1 via test.cjs. All files and ad events are local fixtures. */
const assert=require('node:assert/strict')
module.exports=async function check(scene,errors){
  const results=[]
  if(process.env.OLD_BUILD){
    const old=await scene(392,839,'mobile','tr',true,null,process.env.OLD_BUILD)
    await old.click('stage0')
    await old.p.touchscreen.tap(140,715)
    await old.p.waitForFunction(()=>run.tick>15)
    await old.p.evaluate(()=>{command('pause');command('suspend')})
    await old.p.waitForFunction(()=>!writes.running)
    const v=old.persisted(),b=JSON.parse(v)
    assert.ok(b.suspended.arena.tick>15)
    await old.p.close()
    const now=await scene(392,839,'mobile','tr',true,v)
    await now.click('restore')
    const loaded=await now.p.evaluate(()=>[run.tick,task.stage,profile.runs,mode])
    assert.deepEqual(loaded,[b.suspended.arena.tick,0,b.runs,'ready'])
    await now.p.touchscreen.tap(245,715)
    await now.p.waitForFunction(t=>run.tick>t+3,b.suspended.arena.tick)
    await now.p.close()
    console.log('PASS cross-build restore',b.version,loaded)
  }
  const viewports=[[568,320],[740,360],[600,600],[320,568],[392,839],[480,320],[667,375],[1024,768]]
  for(const [w,h] of viewports)for(const lang of ['tr','en']){
    const tag=lang+'-'+w+'x'+h
    const a=await scene(w,h,w===600||w===1024?'desktop':'mobile',lang,true,JSON.stringify({
      version:'0.7.1-web',best:1795,combo:4,language:lang,variants:{3:[1.2,-2.1]},worldBests:[2200,0,0,0]
    })),{p}=a
    const label=await p.evaluate(()=>{
      const el=document.querySelector('.buildLabel'),b=el.getBoundingClientRect()
      return [el.textContent,b.x>=0&&b.y>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,
        [...document.querySelectorAll('button')].some(btn=>{
          const r=btn.getBoundingClientRect()
          return b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top
        })]
    })
    assert.deepEqual(label,['v0.8.1',true,false],tag)
    if(lang==='tr'&&(w===392||w===740||w===320))await a.shot('home081-'+w)
    const freeze=async()=>{
      await p.evaluate(()=>{window.requestAnimationFrame=()=>1})
      await p.waitForTimeout(70)
    }
    await a.click('stage0')
    await freeze()
    const intro=await p.evaluate(()=>{
      clock=opening.began+.94;render()
      return [run.tick,run.p,run.a,opening.preview(run).p,bridge.gameVersion,profile.best]
    })
    assert.deepEqual(intro.slice(0,3),[0,0,0])
    assert.ok(intro[3]<-1.8)
    assert.deepEqual(intro.slice(4),['0.8.1-web',1795])
    if(lang==='tr'&&w===392)await a.shot('preview-tr')
    const outcomes=[]
    await p.evaluate(()=>{bridge.social.isShareSupported=true;bridge.platform.isExternalLinksAllowed=true})
    for(let i=0;i<5;i++){
      if(i)await p.evaluate(()=>command('again'))
      const state=await p.evaluate(()=>{
        start()
        for(let j=0;j<1750&&mode==='playing';j++){run.target=0;update(DT)}
        render()
        return [mode,run.tick,run.rehearsed,canRescue(),profile.lastLossOffer,!!document.querySelector('[data-cmd=again]')]
      })
      assert.equal(state[0],'over',tag+': '+state)
      assert.equal(state[2],true)
      assert.equal(state[3],state[4])
      assert.equal(state[5],true)
      assert.equal(state[3],!!(await p.locator('[data-cmd=reward]').count()))
      outcomes.push(+state[3])
      if(i===0){
        await p.waitForTimeout(350)
        const bounds=await p.evaluate(()=>{
          const sheet=document.querySelector('.sheet'),box=sheet.getBoundingClientRect()
          return [box.x,box.y,innerWidth-box.right,innerHeight-box.bottom,
            sheet.clientHeight-sheet.scrollHeight,sheet.clientWidth-sheet.scrollWidth].map(Math.round)
        })
        const bad=await a.views()
        if(bad.length||Math.min(...bounds)<-1)results.push([tag,bounds,bad])
        await a.shot('loss-'+tag)
        await p.evaluate(()=>{refresh();render()})
        assert.ok(await p.evaluate(()=>canRescue()))
      }
      if(i===2||i===4){
        await p.evaluate(result=>{window.nextAd=result;command('reward');command('reward')},i===2?'closed':'failed')
        await p.waitForFunction(()=>!ads.busy,null,{polling:25})
        await p.evaluate(()=>fire('reward','rewarded'))
        assert.ok(await p.evaluate(()=>!assisted&&!canRescue()&&mode==='over'&&!!document.querySelector('[data-cmd=again]')))
      }
    }
    assert.equal(outcomes.join(''),'10101')
    assert.equal(await p.evaluate(()=>calls.filter(v=>v[0]==='reward').length),2)
    assert.equal(await p.evaluate(()=>calls.filter(v=>v[0]==='inter').length),0)
    await p.waitForFunction(()=>!writes.running,null,{polling:25})
    const saved=JSON.parse(a.persisted())
    assert.deepEqual([saved.best,saved.worldBests[0],saved.lastLossOffer,saved.version],[1795,2200,true,'0.8.1-web'])
    if(w===392){
      await a.open()
      await a.click('stage0');await freeze()
      const seen=await p.evaluate(()=>{
        const eligible=[]
        for(let i=0;i<2;i++){
          if(i)command('again')
          start()
          for(let j=0;j<1700&&mode==='playing';j++){run.target=0;update(DT)}
          eligible.push(canRescue())
        }
        window.nextAd='rewarded';command('reward');command('reward')
        return eligible
      })
      assert.deepEqual(seen,[false,true])
      await p.waitForFunction(()=>mode==='ready',null,{polling:25})
      const stats=await p.evaluate(()=>{
        fire('reward','rewarded');fire('reward','closed')
        start()
        for(let j=0;j<1750&&mode==='playing';j++){run.target=0;update(DT)}
        return [mode,assisted,canRescue(),calls.filter(v=>v[0]==='rescue_used').length,
          calls.filter(v=>v[0]==='reward').length,!!document.querySelector('[data-cmd=again]')]
      })
      assert.deepEqual(stats,['over',true,false,1,1,true])
    }
    const result=await p.evaluate(()=>{
      bridge.social.isShareSupported=true;bridge.platform.isExternalLinksAllowed=true
      prepare(2);start()
      let n=0
      for(;n<3600&&mode==='playing';n++){
        if(n%36===0){
          const h=job(run,run.balls.find(o=>o.uid===task.closest))
          if(h.aim!=null)task.goal=h.aim
          else if(h.advice==='İlk pul tamam!'||h.advice==='Bir dost bekle')task.goal=0
        }
        run.target=clamp(run.target+clamp((task.goal||0)-run.target,-.254,.254),-RANGE,RANGE)
        update(DT)
      }
      for(let x=0;x<210;x++)update(DT)
      render()
      return [mode,document.querySelector('.duetStart')?.innerText]
    })
    assert.equal(result[0],'won')
    assert.ok(result[1].includes(lang==='tr'?'Düeti başlat':'Start the duet'),result[1])
    await p.waitForTimeout(330)
    const spill=await a.views()
    if(spill.length)results.push([tag,'duet',spill])
    if(w===480||w===568||w===320||w===392||spill.length)await a.shot('duet-'+tag)
    await p.evaluate(()=>{window.nextAd='closed';command('stage3')})
    await p.waitForFunction(()=>!ads.busy,null,{polling:25})
    const funnel=await p.evaluate(()=>{
      start()
      return calls.filter(v=>v[0]==='duet_step').map(v=>[v[1].step,v[1].interrupted])
    })
    assert.deepEqual(funnel,[['first_win',false],['continue',false],['ready',true],['start',true]])
    console.log(tag,outcomes.join(''),results.at(-1)?.[0]===tag?JSON.stringify(results.at(-1)):'OK')
    await p.close()
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(results,[])
  console.log('PASS 16 layouts, alternation, cancelled, failed, stale, repeated rewards, relaunch, saved data')
}
