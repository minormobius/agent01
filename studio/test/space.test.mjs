import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from '../vegas/three.js'
import {length as L,frame,width,point,wrap} from '../vegas/ribbon.js'
import {massing,roofMap} from '../vegas/rooftops.js'
import {streetMap} from '../vegas/streets.js'
import {createRun,STEP} from '../vegas/motor.js'
import {helicopterRun} from '../vegas/pilot.js'
import {chart,depart,freeStep,navigate,nose} from '../vegas/space.js'

const read=id=>JSON.parse(readFileSync(new URL('../vegas/assets/'+id+'.json',import.meta.url)))
const city=read('city'),airfield=read('airfield'),roofs=roofMap()
const data={...city,buildings:city.buildings.concat(airfield.hangars),names:read('streets'),clearance:read('clearance')}
const streets=streetMap(data)
for(const base of [0,L])data.buildings.forEach(([h,w],id)=>{
 const shape=massing(w,h,.5,base)
 if(shape)roofs.add(shape,base,id)
})
function run(sim,seconds,input={}){
 for(let i=0;i<Math.round(seconds*30);i++)sim.tick(1/30,input)
}
const vehicle=(s,x=11.25,h=0)=>({s,x,h,a:0,vs:0,vx:0,vh:0})
const car=s=>createRun(s,702,roofs,streets)
const heli=s=>helicopterRun(s,airfield,roofs)
const xyz=(s,x,h)=>new Vector3(...point(s,x,h+2.07))
test('world positions map to either face, even across the join and below the rim',()=>{
 for(let s=-200;s<=2*L;s+=79)for(const x of [-853,-25,410])for(const h of [-85,0,710]){
  const p=xyz(s,x,h),q=chart(p,s)
  assert.ok(p.distanceTo(xyz(q.s,q.x,q.h))<1e-7)
  assert.ok(q.h>=-.000001)
  assert.ok(Math.abs(q.s-s)<.001||h<0)
 }
})
test('a powered free car can cross the exact axis with continuous attitude and momentum',()=>{
 const c=vehicle(0),z=depart(c)
 z.p.set(0,0,-.8);z.v.set(0,0,96)
 z.q.identity()
 const q=z.q.clone()
 for(let i=0;i<45;i++){
  const old=z.p.clone()
  freeStep(c,{boost:true},STEP,roofs)
  assert.ok(c.space&&z.p.distanceTo(old)<1)
  assert.ok(z.q.angleTo(q)<1e-8)
  assert.ok(z.p.distanceTo(xyz(c.s,c.x,c.h))<.00001)
 }
 assert.ok(z.p.z>10)
})
test('both controllers leave the physical rim without a reset or a transfer button',()=>{
 const s=796,x=width(s,1)
 const drive=car(s)
 drive.explore({s,x:x-15,a:Math.PI/2},0)
 run(drive,2,{boost:true})
 assert.ok(drive.car.space&&drive.car.x>x&&drive.car.h>0)
 assert.ok(!drive.events.some(e=>e.type==='recover'))
 const fly=heli(0)
 Object.assign(fly.car,{s,x:x-25,a:Math.PI/2,h:245,grounded:false})
 run(fly,3,{move:1})
 assert.ok(fly.car.space&&fly.car.x>x)
 fly.reset()
 run(fly,38,{lift:1})
 assert.ok(fly.car.space&&fly.car.h>1000)
 fly.reset()
 assert.ok(!fly.car.space&&fly.car.grounded)
})
test('a normal ramp can transition into unlimited free flight without losing its launch',()=>{
 const sim=car(3280),c=sim.car
 sim.lineUp('mgm')
 run(sim,3.4,{boost:true})
 assert.ok(c.air&&!c.space)
 const {p,v}=c.air
 sim.depart()
 assert.deepEqual(c.space.p.toArray(),p)
 assert.deepEqual(c.space.v.toArray(),v)
 assert.equal(sim.route,null)
 run(sim,1,{boost:true,pitch:1})
 assert.ok(c.space&&c.space.v.length()>100)
 sim.repair()
 assert.ok(!c.air&&!c.space&&!sim.moving)
})
test('Cross through the middle, arrive on the opposite boulevard and hand control back',()=>{
 for(const make of [car,heli])for(const lap of [0,L]){
  const sim=make(3280+lap),c=sim.car,start=c.s
  sim.depart('cross')
  let nearest=Infinity
  for(let i=0;i<1300&&c.space;i++){
   const {q,p}=c.space,position=p.clone(),rotation=q.clone()
   sim.tick(1/30,{})
   assert.ok(p.distanceTo(position)<9.3)
   assert.ok(q.angleTo(rotation)<.51)
   nearest=Math.min(nearest,p.length())
  }
  assert.ok(nearest<2&&!c.space)
  assert.ok(Math.abs(wrap(c.s-start)-L/2)<.2)
  assert.ok(Math.abs(c.x-18.65)<.4&&c.h<.1)
  if(make===car){
   assert.ok(!c.air&&sim.lastJump.time>10)
   run(sim,1,{gas:true})
   assert.ok(c.vs>2)
  }else assert.ok(c.grounded)
 }
})
test('launch from both sides across the district and clear both edges of the twisted sheet',()=>{
 for(let i=0;i<48;i++){
  const c=vehicle(i*L/24),z=depart(c,false,true)
  navigate(c,'cross')
  for(let j=0;j<42*60&&c.space;j++)freeStep(c,{},1/60,roofs)
  assert.equal(c.space,null,'station '+i)
  assert.ok(Math.abs(wrap(c.s-i*L/24)-L/2)<.1)
  assert.ok(z.path.length===1)
 }
})
test('center orbit holds a full circle past the old timeout and responds to pitch, thrust and yaw',()=>{
 for(const make of [car,heli]){
  const sim=make(3280),c=sim.car
  sim.depart('orbit')
  run(sim,58)
  const z=c.space
  assert.ok(z.orbit.theta>Math.PI*2)
  assert.ok(Math.abs(z.p.length()-300)<3)
  assert.ok(nose(z.q).dot(z.p.clone().normalize())<-.95)
  const q=z.q.clone()
  run(sim,.6,make===car?{steer:1,boost:true,pitch:1}:{yaw:1,lift:1,fast:true})
  assert.equal(z.mode,'free')
  assert.ok(q.angleTo(z.q)>.5)
  sim.depart('land')
  run(sim,32)
  assert.ok(!c.space&&c.h<.1)
 }
})
test('a point orbit stays clear of roofs and an interrupted crossing can capture a new orbit',()=>{
 const sim=car(3280),c=sim.car
 sim.depart('cross')
 run(sim,11)
 sim.depart('orbit')
 run(sim,29)
 assert.ok(Math.abs(c.space.range-300)<4)
 const [x,s,h]=city.landmarks.bellagio,target=xyz(s,x,h)
 sim.depart('orbit',target)
 run(sim,42)
 const {orbit,p}=c.space
 assert.ok(orbit.picked&&orbit.theta>2*Math.PI)
 assert.ok(orbit.center.equals(target))
 assert.ok(Math.abs(p.distanceTo(orbit.pivot)-orbit.r)<3)
 assert.ok(c.h>roofs.sample(c.s,c.x).h)
})
test('round the rim in world space, then land on the reverse face without following the road',()=>{
 const s=3970,edge=Math.max(width(s,1),width(s,-1))
 const c=vehicle(s,edge+110,50),z=depart(c)
 const q=z.q.clone()
 z.v.set(...frame(s).up).multiplyScalar(-57)
 for(let i=0;i<240;i++)freeStep(c,{},STEP,roofs)
 assert.equal(c.space,z)
 assert.ok(Math.abs(c.s-s)>L-.1&&c.x<0)
 assert.ok(q.angleTo(z.q)<1e-6)
 assert.ok(z.p.distanceTo(xyz(c.s,c.x,c.h))<1e-6)
 navigate(c,'land')
 for(let i=0;i<3000&&c.space;i++)freeStep(c,{},STEP,roofs)
 assert.ok(!c.space&&Math.abs(Math.abs(c.s-s)-L)<.1)
 assert.ok(Math.abs(c.x-18.65)<.3)
})
test('open space preserves fractional thrust and brake input in both vehicles',()=>{
 for(const make of [car,heli]){
  function forward(move){
   const sim=make(0)
   sim.car.h=180
   sim.depart()
   const z=sim.car.space,dir=nose(z.q)
   z.v.copy(dir).multiplyScalar(move<0?32:0)
   sim.tick(.1,make===car?{gas:Math.max(0,move),brake:Math.max(0,-move)}:{move})
   return z.v.dot(dir)
  }
  const half=forward(.5),full=forward(1)
  assert.ok(half>2&&Math.abs(half/full-.5)<.02)
  assert.ok(forward(-1)<forward(-.5))
 }
})
