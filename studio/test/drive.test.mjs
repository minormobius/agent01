import {test} from 'node:test'
import assert from 'node:assert/strict'
import {vehicle,contact,resolve,createRun,mph,gear} from '../vegas/motor.js'
import {deform} from '../vegas/coachwork.js'
import {length as L} from '../vegas/ribbon.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const play=(run,frames,input,hz=60)=>{
 for(let i=0;i<frames;i++)run.tick(1/hz,input)
}
test('head-on contact conserves linear momentum and dissipates kinetic energy',()=>{
 const a=vehicle(0,0),b=vehicle(4.5,0,2,Math.PI)
 a.vs=72;b.vs=-24
 const momentum=()=>a.mass*a.vs+b.mass*b.vs
 const energy=()=>[a,b].reduce((x,c)=>x+c.mass*(c.vx**2+c.vs**2)+c.inertia*c.spin**2,0)/2
 const start=momentum(),ke=energy()
 const impact=resolve(a,b,contact(a,b))
 near(impact.v,96);near(momentum(),start)
 assert.ok(energy()<ke)
 assert.ok(b.vs>a.vs)
 for(const c of [a,b]){
  assert.ok(c.front>.6)
  near(c.rear,0);near(c.spin,0)
 }
 assert.equal(contact(a,b),undefined)
})
test('offset impact produces yaw and permanent, local vertex displacement',()=>{
 const a=vehicle(0,0),b=vehicle(4.4,1.33,1)
 a.vs=49;b.vs=14
 resolve(a,b,contact(a,b))
 assert.ok(Math.abs(a.spin)>1)
 assert.ok(b.rear>0&&a.front>0)
 const front=deform(.75,.55,2.26,a.dents)
 const tail=deform(.75,.55,-2.26,a.dents)
 assert.ok(front[2]<2.08)
 assert.ok(front[3]>.25)
 assert.deepEqual(tail,[.75,.55,-2.26,0])
 assert.deepEqual(deform(.75,.55,2.26,a.dents),front)
})
test('overlap while separating applies no second impulse or damage',()=>{
 const a=vehicle(0,0),b=vehicle(4,0)
 a.vs=-5;b.vs=6
 resolve(a,b,contact(a,b))
 assert.equal(a.vs,-5);assert.equal(b.vs,6)
 assert.equal(a.damage,0);assert.equal(b.damage,0)
})
test('boosted approach detects moving traffic even between slow browser frames',()=>{
 for(const rate of [5,30,60,120]){
  const run=createRun()
  play(run,rate*5,{boost:true},rate)
  assert.ok(run.peak>200)
  assert.ok(run.events.some(e=>e.user&&!e.wall&&mph(e.v)>130))
  assert.ok(run.car.damage>0&&run.car.front>0)
  assert.ok(run.cars.some(c=>c!==run.car&&c.rear>0))
  run.repair()
  assert.equal(run.car.vs,0);assert.equal(run.car.damage,0)
  assert.deepEqual(run.car.dents,[])
  assert.equal(run.boost,1)
  assert.ok(run.cars.some(c=>c!==run.car&&c.rear>0))
 }
})
test('open lane exceeds 230 mph and crosses both Möbius joins, with bounded traffic',()=>{
 const run=createRun(L-30)
 run.repair()
 play(run,100*10,{boost:true},10)
 assert.ok(run.car.s>2*L&&run.peak>=230)
 assert.equal(run.hits,0)
 assert.ok(run.cars.length<70)
})
test('steering, roadside impact, braking and reverse',()=>{
 const run=createRun()
 play(run,130,{gas:true,steer:1})
 assert.ok(run.car.x>16&&run.car.x<20.52)
 assert.ok(run.events.some(e=>e.wall&&e.user))
 run.repair()
 play(run,70,{gas:true})
 assert.ok(run.car.vs>10)
 play(run,120,{brake:true})
 assert.ok(run.car.vs<0)
 assert.equal(gear(run.car.vs),'R')
})
