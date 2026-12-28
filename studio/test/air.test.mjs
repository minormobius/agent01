import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {length as L,width} from '../vegas/ribbon.js'
import {massing,roofMap} from '../vegas/rooftops.js'
import {helicopterRun} from '../vegas/pilot.js'
import {streetMap} from '../vegas/streets.js'
import {sidewalks} from '../vegas/people.js'
import {jumps} from '../vegas/flight.js'

const read=id=>JSON.parse(readFileSync(new URL('../vegas/assets/'+id+'.json',import.meta.url)))
const field=read('airfield'),city=read('city'),roofs=roofMap()
const data={...city,buildings:city.buildings.concat(field.hangars),names:read('streets'),clearance:read('clearance')}
for(const base of [0,L])data.buildings.forEach(([h,w],i)=>{
 const building=massing(w,h,.5,base)
 if(building)roofs.add(building,base,i)
})
const streets=streetMap(data)
function run(sim,seconds,input={}){
 for(let i=0;i<seconds*30;i++)sim.tick(1/30,input)
}
test('mapped airport pads have ground clearance and fit on either face',()=>{
 assert.equal(field.pads.length,26)
 assert.equal(new Set(field.pads.map(p=>p[0])).size,26)
 for(const [id,x,s,r] of field.pads){
  assert.ok(x>0&&x+r+7<width(s,1))
  assert.equal(streets.solid(s,x),false,'pad '+id)
  for(const lap of [0,L])assert.equal(roofs.sample(s+lap,x).h,0)
 }
 for(const [d,w] of field.lanes){
  assert.ok(d>0&&w.length>=4&&w.length%2===0)
  for(let i=0;i<w.length;i+=2)assert.ok(w[i]<=width(w[i+1]))
 }
})
test('vertical lift, hover, turn, return to a pad and reset on the second lap',()=>{
 const sim=helicopterRun(L,field,roofs),c=sim.car
 const {s,x,a}=c
 assert.equal(sim.pad(),17)
 run(sim,2,{lift:1})
 run(sim,3,{yaw:1})
 assert.ok(!c.grounded&&c.h>52&&c.h<55&&c.a>a+2)
 assert.equal(c.s,s);assert.equal(c.x,x)
 run(sim,4,{lift:-1})
 assert.ok(c.grounded&&c.h<.1)
 run(sim,6,{move:1,fast:true})
 assert.ok(c.h>80&&Math.hypot(c.vs,c.vx)>70)
 sim.reset()
 assert.equal(c.s,s);assert.equal(c.x,x);assert.equal(c.a,a)
 assert.equal(c.vh,0);assert.equal(c.grounded,true)
})
test('sightseeing flight completes the two-lap loop and yields to manual input',()=>{
 const sim=helicopterRun(0,field,roofs),c=sim.car
 c.tour=true
 const start=c.s
 for(let i=0;i<305;i++){
  run(sim,1)
  assert.ok(c.tour&&!c.grounded)
  if(i>39)assert.ok(Math.abs(c.x)<3&&c.h>185)
 }
 assert.ok(c.s>start+2*L)
 run(sim,1,{yaw:-1})
 assert.ok(!c.tour&&c.turn<-.8)
})
test('descent stops on the same roof as a stunt landing',()=>{
 const sim=helicopterRun(0,field,roofs),c=sim.car
 const {x,s}=jumps.find(j=>j.id==='mgm')
 Object.assign(c,{s,x,h:270,grounded:false})
 run(sim,12,{lift:-1})
 assert.ok(c.grounded&&c.h>5)
 assert.ok(Math.abs(c.h-roofs.sample(s,x).h)<.05)
 run(sim,2,{lift:1})
 assert.ok(!c.grounded)
})
test('pedestrian routes use the sidewalks on both sides and on cross streets',()=>{
 const paths=sidewalks(streets)
 assert.ok(paths.some(p=>p.main&&p.x<0)&&paths.some(p=>p.main&&p.x>0))
 assert.ok(paths.filter(p=>!p.main).length>100)
 for(const p of paths){
  for(let i=0;i<=4;i++){
   const s=p.s+p.ds*p.len*i/4,x=p.x+p.dx*p.len*i/4
   assert.ok(!streets.road(s,x)&&!streets.solid(s,x),'clear sidewalk at '+x+', '+s)
  }
 }
})
test('partial throttle, diagonal bank and pitch, then hands-off hover',()=>{
 const sim=helicopterRun(0,field,roofs),c=sim.car
 run(sim,2,{lift:1})
 run(sim,3,{move:.5})
 assert.ok(Math.abs(Math.hypot(c.vx,c.vs)-22)<.3)
 run(sim,1,{move:.5,yaw:.5,lift:.5})
 assert.ok(c.turn>.5&&c.turn<.6&&c.roll<-.12)
 assert.ok(c.vh>12&&c.vh<14&&c.pitch>.16)
 run(sim,5)
 assert.ok(Math.hypot(c.vx,c.vs,c.vh)<.01)
 assert.ok(Math.abs(c.pitch)+Math.abs(c.roll)<.01)
 sim.reset()
 run(sim,.5,{move:.3})
 run(sim,4)
 assert.ok(c.h<20&&c.vh<.01,'cutting power cancels the takeoff climb')
})
