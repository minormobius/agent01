import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dragRace,events,tach,formatTime,grid,stripe} from '../vegas/drag-engine.js'
import {length as L,frame} from '../vegas/ribbon.js'
import {STEP} from '../vegas/motor.js'

function run(id,{base=0,reaction=.3,manual=true,lanes=true,nitro=true,hz=60}={}){
 const r=dragRace(id,base),c=r.car
 r.accept()
 r.tick(3+reaction)
 r.press()
 for(let i=0;i<200*hz&&r.phase!=='result';i++){
  if(c.gear<6?manual&&tach(c)>.84:nitro&&c.charged)r.press()
  if(lanes&&r.pads[c.next])r.change(r.pads[c.next].lane)
  r.tick(1/hz)
 }
 assert.equal(r.phase,'result')
 return r
}

test('the invitation waits indefinitely, then lights count down from three and reaction counts from green',()=>{
 const r=dragRace()
 r.tick(100);r.press()
 assert.equal(r.phase,'invite')
 assert.equal(r.time,-3)
 r.accept();r.tick(3-STEP)
 assert.equal(r.phase,'lights')
 r.tick(STEP);r.tick(.3)
 assert.equal(r.phase,'running')
 assert.equal(r.car.s,grid)
 assert.ok(r.rival.s>grid)
 r.press();r.tick(STEP)
 assert.equal(r.car.launch,.3)
 assert.ok(r.car.s>grid)
})
test('jumping the lights locks out a second launch and costs the sprint',()=>{
 const r=dragRace('quarter')
 r.accept();r.tick(2.98);r.press();r.tick(.7);r.press()
 assert.equal(r.car.falseStart,true)
 assert.equal(r.car.s,grid)
 r.tick(.2);assert.ok(r.car.s>grid)
 assert.equal(run('quarter',{reaction:-.05}).won,false)
})
test('a clean quarter mile beats Nova, an auto-shift run loses. The finish is interpolated',()=>{
 const r=run('quarter'),slow=run('quarter',{manual:false})
 assert.ok(r.won&&!slow.won)
 assert.equal(r.car.perfect,5)
 assert.ok(slow.car.late>0)
 assert.equal(r.car.s,r.finish)
 assert.ok(r.time-r.car.finish>=0&&r.time-r.car.finish<STEP)
 assert.ok(r.car.finish<run('quarter',{nitro:false}).car.finish)
 assert.equal(formatTime(59.9999),'1:00.000')
 assert.equal(formatTime(null),'—')
})
test('same input timing yields the same race at 20, 60 and 120 fps',()=>{
 const race=hz=>run('quarter',{hz,manual:false,nitro:false})
 for(const hz of [20,60]){
  const a=race(hz),b=race(120)
  assert.equal(a.car.finish,b.car.finish)
  assert.equal(a.rival.finish,b.rival.finish)
 }
})
test('Nova runs independently of the player, and an idle starter times out',()=>{
 const r=dragRace('quarter')
 r.accept();r.tick(99)
 assert.equal(r.car.finish,null)
 assert.equal(r.won,false)
 assert.equal(r.rival.finish,run('quarter',{reaction:2}).rival.finish)
 const t=r.time
 r.tick(2);r.press();r.change(1)
 assert.equal(r.time,t)
 assert.equal(r.car.launch,null)
})
test('lane changes take time and missing gold strips has a cost on longer courses',()=>{
 const r=dragRace()
 r.accept();r.tick(3);r.press()
 r.change(1);r.tick(.22)
 assert.ok(r.car.x>stripe(false,0)&&r.car.x<stripe(false,1))
 r.tick(1)
 assert.ok(Math.abs(r.car.x-stripe(false,1))<.1)
 const good=run('lap'),miss=run('lap',{lanes:false})
 assert.equal(good.car.pads,good.pads.length)
 assert.ok(miss.car.pads<good.car.pads)
 assert.ok(good.won&&!miss.won)
})
test('every course on either starting face has the correct finish and lap split',()=>{
 for(const base of [0,L+25]){
  for(const e of events){
   const r=run(e.id,{base,hz:30})
   assert.ok(r.won)
   assert.equal(r.start,grid+(base>=L?L:0))
   assert.ok(Math.abs(r.car.travel-e.distance)<122*STEP)
   assert.equal(r.car.split!==null,e.id==='loop')
   if(r.car.split)assert.ok(r.car.split<r.car.finish)
   if(e.distance>=L){
    const a=frame(r.start),b=frame(r.finish),sign=e.id==='loop'?1:-1
    assert.ok(a.up.every((v,i)=>Math.abs(v-sign*b.up[i])<1e-9))
   }
  }
 }
})
