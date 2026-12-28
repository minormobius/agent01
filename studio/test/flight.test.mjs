import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {length as L,point} from '../vegas/ribbon.js'
import {massing,roofMap} from '../vegas/rooftops.js'
import {jumps,lane,runUp,span} from '../vegas/flight.js'
import {createRun,STEP} from '../vegas/motor.js'

const map=JSON.parse(readFileSync(new URL('../vegas/assets/city.json',import.meta.url)))
const roofs=roofMap()
for(const base of [0,L])map.buildings.forEach(([h,w],i)=>{
 const building=massing(w,h,.5,base)
 if(building)roofs.add(building,base,i)
})
const boost={boost:true}
function approach(id='mgm',lap=0){
 const run=createRun(3280,702,roofs)
 run.lineUp(id,lap)
 return run
}
function travel(run,seconds,input=boost){
 for(let i=0;i<Math.round(seconds*30);i++)run.tick(1/30,input)
}
test('each marked route reaches its rendered roof under constant thrust on either face',()=>{
 const routes=jumps.filter(j=>j.roof>=0)
 assert.equal(routes.length,8)
 for(const j of routes)for(const lap of [0,1]){
  const run=approach(j.id,lap),c=run.car
  const desc=j.name+' lap '+(lap+1)
  assert.ok(run.cars.length>12,desc)
  assert.ok(run.cars.every(v=>v===c||v.x!==lane))
  for(let i=0;i<100&&!run.lastJump;i++)run.tick(.25,boost)
  assert.equal(c.roof?.id,j.roof,desc)
  assert.ok(Math.hypot(c.s-lap*L-j.s,c.x-j.x)<1,desc)
  assert.equal(c.h,roofs.sample(c.s,c.x).h)
  assert.ok(Math.abs(c.h-j.h)<2,desc)
  assert.ok(run.lastJump.success&&run.lastJump.peak>c.h&&run.lastJump.time>8)
  assert.equal(run.hits,0)
  const s=c.s
  travel(run,1)
  assert.equal(c.s,s,'holding boost should not eject the car')
 }
})
test('the free drive lane triggers the same ramp, then driving off the roof restores flight',()=>{
 const j=jumps.find(j=>j.id==='mgm')
 const run=createRun(j.lip-runUp,411,roofs),c=run.car
 c.x=lane
 travel(run,15)
 assert.equal(c.roof?.id,j.roof)
 travel(run,.1,{})
 assert.equal(c.wait,false)
 for(let i=0;i<240&&!c.air;i++)run.tick(1/30,{gas:true})
 assert.ok(c.air)
 assert.ok(c.h>85&&c.vs>0&&!c.roof)
 run.repair()
 assert.ok(!c.air&&!c.roof&&!c.ramp)
 assert.equal(c.h,0)
 assert.equal(c.x,18.65)
})
test('boost propels the car in flight, steering banks it and braking shortens the arc',()=>{
 const fly=input=>{
  const run=approach()
  travel(run,3.4)
  assert.ok(run.car.air)
  travel(run,2.4,input)
  assert.ok(run.car.air)
  return run.car
 }
 const idle=fly({}),powered=fly(boost),left=fly({steer:-1}),right=fly({steer:1}),brake=fly({brake:true})
 assert.ok(powered.s>idle.s+10&&powered.vs>idle.vs+8)
 assert.ok(right.x>idle.x+15&&left.x<idle.x-15)
 assert.ok(right.roll<0&&left.roll>0)
 assert.ok(brake.h<idle.h-20)
})
test('a missed landing returns to a standstill even within a long frame',()=>{
 const run=approach()
 travel(run,3.4)
 for(let i=0;i<70&&run.moving;i++)run.tick(.32,{brake:true})
 assert.equal(run.events.at(-1).type,'recover')
 assert.equal(run.car.vs,0)
 assert.equal(run.car.h,0)
 assert.equal(run.route,null)
 assert.equal(run.car.x,18.65)
 assert.equal(run.moving,false)
})
test('the long jump crosses either join continuously and lands on the other stretch of road',()=>{
 for(const lap of [0,1]){
  const run=approach('orbit',lap),c=run.car
  let crossed=false
  const join=(lap+1)*L
  for(let i=0;i<3600&&!run.lastJump;i++){
   const before=c.s
   run.tick(STEP,boost)
   if(c.air){
    assert.ok(Math.abs(c.s-before)<2)
    const p=point(c.s,c.x,c.h+2.07)
    assert.ok(Math.hypot(...p.map((v,k)=>v-c.air.p[k]))<1e-7)
    assert.ok(c.air.g===undefined||c.air.g>3&&c.air.g<6)
    if(before<join&&c.s>=join)crossed=true
   }
  }
  assert.ok(crossed&&c.s>join+950)
  assert.equal(run.lastJump.id,-1)
  assert.ok(run.lastJump.peak>250&&run.lastJump.time>20)
  assert.equal(run.route,null)
  assert.ok(c.vs>45&&!c.air&&!c.roof)
 }
})
test('the original traffic and crash route still work with ramp physics active',()=>{
 const run=createRun(3280,702,roofs)
 travel(run,5)
 assert.ok(run.peak>200&&run.car.damage>0)
 assert.ok(run.events.some(e=>e.user&&!e.wall))
})
test('entering a ramp from behind produces a collision, never a launch',()=>{
 const j=jumps.find(j=>j.id==='mgm')
 const run=createRun(j.lip-span+31,702,roofs)
 run.car.x=lane
 travel(run,2,{brake:true})
 assert.ok(run.events.some(e=>e.wall&&e.user))
 assert.ok(run.car.s>j.lip-span+22&&!run.car.air&&!run.car.ramp)
})
test('banked ramps turn continuously and carry their world tangent through the lip',()=>{
 for(const j of jumps)for(const lap of [0,1]){
  const run=approach(j.id,lap),c=run.car
  let steps=0,lastVelocity,bank=0
  for(let i=0;i<600&&!c.air;i++){
   const before=point(c.s,c.x,2.07+c.h),yaw=c.a,pitch=c.pitch
   const speed=Math.hypot(c.vx,c.vs,c.vh)
   run.tick(STEP,boost)
   if(!c.ramp&&!c.air)continue
   steps++
   bank=Math.max(bank,Math.abs(c.roll))
   const velocity=point(c.s,c.x,2.07+c.h).map((v,k)=>(v-before[k])/STEP)
   assert.ok(Math.abs(c.a-yaw)<.012,j.name+' abrupt steering')
   assert.ok(Math.abs(c.pitch-pitch)<.015,j.name+' abrupt pitch')
   assert.ok(Math.abs(Math.hypot(...velocity)-speed)<.52,j.name+' launch speed')
   if(lastVelocity)assert.ok(Math.hypot(...velocity.map((v,k)=>v-lastVelocity[k]))<1.2)
   lastVelocity=velocity
  }
  assert.ok(steps>90&&c.air)
  assert.ok(bank>0)
  assert.ok(Math.abs(c.a-j.angles[lap][1]*Math.PI/180)<.002)
  assert.ok(Math.hypot(...c.air.v.map((v,k)=>v-lastVelocity[k]))<.4)
 }
})
test('slider power scales acceleration, braking and reverse on the road and roof',()=>{
 for(const roof of [false,true]){
  const speed=(value,initial=0)=>{
   const run=approach(),c=run.car
   if(roof){
    travel(run,16)
    assert.ok(c.roof)
    travel(run,.1,{})
    c.roofSpeed=initial
   }else c.vs=initial
   run.tick(STEP,{gas:Math.max(value,0),brake:Math.max(-value,0)})
   return roof?c.roofSpeed:c.vs
  }
  for(const sign of [-1,1]){
   assert.ok(speed(sign)*sign>0)
   assert.ok(Math.abs(speed(.5*sign)-speed(sign)*.5)<.00001)
  }
  assert.ok(speed(-1,12)<speed(-.5,12))
 }
})
