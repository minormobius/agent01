import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from '../vegas/three.js'
import {massing,roofMap} from '../vegas/rooftops.js'
import {width,length as L,point,wrap} from '../vegas/ribbon.js'
import {streetMap} from '../vegas/streets.js'
import {jumps} from '../vegas/flight.js'
import {createRun} from '../vegas/motor.js'
import {helicopterRun} from '../vegas/pilot.js'
import {jump,glide,walk,stand,exitVehicle,leap,runUp,edgeDistance,towardStrip} from '../vegas/parachute.js'

const read=id=>JSON.parse(readFileSync(new URL('../vegas/assets/'+id+'.json',import.meta.url)))
const city=read('city'),airfield=read('airfield'),roofs=roofMap()
const data={...city,buildings:city.buildings.concat(airfield.hangars),names:read('streets'),clearance:read('clearance')}
const streets=streetMap(data),world={streets,roofs}
for(const base of [0,L])data.buildings.forEach(([h,w],id)=>{
 const shape=massing(w,h,.5,base)
 if(shape)roofs.add(shape,base,id)
})
const xyz=c=>new Vector3(...point(c.s,c.x,c.h+2.07))
function land(c,seconds=80){
 const wing=c.glide
 for(let n=0;c.glide&&n<seconds*10;n++){
  const {up}=wing.f,before=wing.p.clone()
  glide(c,world,.1)
  assert.ok(wing.f.up.dot(up)>.95,'continuous gravity')
  assert.ok(wing.p.distanceTo(before)<30,'no position jump')
 }
 assert.ok(!c.glide,'expected touchdown')
 if(!c.roof){
  assert.ok(!streets.solid(c.s,c.x))
  assert.ok(!streets.obstacle(c.s,c.x,.44,true))
 }
 assert.ok(xyz(c).distanceTo(wing.p)<1.7,'feet at touchdown')
 assert.ok(Math.abs(c.h-(c.roof?roofs.sample(c.s,c.x).h:0))<1e-6)
}
test('both vehicles dismount on the rendered surface at every marked resort, on both laps',()=>{
 for(const base of [0,L])for(const j of jumps.filter(j=>j.roof>=0)){
  for(const pilot of [false,true]){
   const c={},s=j.s+base,ground=roofs.sample(s,j.x)
   const car={x:j.x,s,a:0,h:ground.h+(pilot?.04:0),grounded:pilot,roof:!pilot&&ground}
   exitVehicle(c,car,pilot,world)
   assert.equal(c.roof.id,j.roof)
   assert.ok(Math.hypot(c.s-car.s,c.x-car.x)<11)
   walk(c,world,.4,0)
   assert.equal(c.h,roofs.sample(c.s,c.x).h)
   if(pilot)continue
   leap(c,world)
   for(let i=0;i<200&&c.run;i++)runUp(c,world,.1)
   assert.ok(c.glide)
   land(c)
   assert.notEqual(c.roof?.id,j.roof,j.name)
  }
 }
})
test('walking off the actual ledge opens a steerable wing, with braking and pause',()=>{
 const j=jumps.find(j=>j.id==='encore'),c={s:j.s,x:j.x}
 stand(c,roofs.sample(c.s,c.x))
 c.yaw=towardStrip(c)
 const d=edgeDistance(c,roofs)
 walk(c,world,(d+2)*Math.cos(c.yaw),(d+2)*Math.sin(c.yaw))
 assert.ok(c.glide)
 glide(c,world,2)
 const g=c.glide,before=g.p.clone(),angle=c.yaw
 assert.equal(g.opening,1)
 g.paused=true;glide(c,world,1,1)
 assert.ok(before.equals(g.p))
 g.paused=false;glide(c,world,1,1)
 assert.ok(c.yaw>angle+.7&&g.bank<-.3)
 glide(c,world,2,0,-1)
 const slow=g.speed
 glide(c,world,2,0,1)
 assert.ok(g.speed>slow*2)
 land(c)
})
test('the glowing rim rolls gravity onto the other lap, including the unequal airport margins',()=>{
 for(const base of [0,L])for(const [z,side] of [[3350,-1],[3400,-1],[3400,1],[800,1],[4800,-1],[4800,1],[790,1],[6600,-1]]){
  const s=z+base,c={s,x:side*(width(s,side)-12),h:0,yaw:side*Math.PI/2}
  walk(c,world,0,side*6)
  assert.ok(c.glide)
  const g=c.glide
  land(c)
  assert.equal(g.wraps,1,s+' / '+side)
  assert.ok(Math.abs(wrap(c.s-s,2*L)-L)<1)
  assert.ok(c.x*side<0)
 }
})
test('airborne exits retain world coordinates, even when crossing the axis',()=>{
 for(const pilot of [true,false])for(const route of ['free','cross']){
  const sim=pilot?helicopterRun(0,airfield,roofs):createRun(3200,702,roofs,streets)
  sim.depart(route)
  for(let i=0;i<80;i++)sim.tick(.1,{})
  const c={},z=sim.car.space
  exitVehicle(c,sim.car,pilot,world)
  assert.ok(c.glide.p.equals(z.p))
  assert.ok(Math.abs(c.glide.v.distanceTo(z.v)-5)<1e-6)
  land(c,155)
 }
})
test('descending beside a taller facade cannot promote feet to its roof',()=>{
 const c={s:3200,x:0,h:35,yaw:Math.PI/2}
 const tall={streets:{solid:()=>false,obstacle:()=>null},roofs:{sample:(s,x)=>x>5?{h:200,id:1}:{h:0,id:-1}}}
 jump(c)
 for(let i=0;c.glide&&i<240;i++)glide(c,tall,.1)
 assert.ok(!c.glide&&c.h===0&&c.x<=5)
})
