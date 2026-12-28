import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRun,STEP,clamp} from '../vegas/motor.js'
import {streetRace,crossing,coursePlan,crew} from '../vegas/street-race.js'
import {streetMap} from '../vegas/streets.js'
import {massing,roofMap} from '../vegas/rooftops.js'
import {length as L} from '../vegas/ribbon.js'

const read=name=>JSON.parse(readFileSync(new URL('../vegas/assets/'+name+'.json',import.meta.url)))
const city=read('city'),streets=streetMap({...city,names:read('streets'),clearance:read('clearance')}),roofs=roofMap()
for(const base of [0,L])city.buildings.forEach(([h,w],i)=>{
 const r=massing(w,h,.5,base)
 if(r)roofs.add(r,base,i)
})
function grid(id='street',offset=0){
 const sim=createRun(3280,732,roofs,streets)
 return {sim,r:streetRace(sim,id,offset)}
}
function go(r){
 r.accept()
 for(let i=0;i<12;i++)r.tick(.25,{boost:true})
 assert.equal(r.phase,'running')
}
test('six cars share a standing start with normal traffic and independent controls',()=>{
 const {r,sim}=grid()
 assert.equal(r.pack.length,6)
 assert.equal(new Set(crew.map(([_,color])=>color)).size,6)
 assert.ok(sim.cars.some(v=>v.dir===-1)&&sim.cars.some(v=>v.dir===1))
 r.tick(.2,{boost:true})
 const start=sim.cars.map(v=>v.s)
 go(r)
 assert.deepEqual(sim.cars.map(v=>v.s),start)
 for(let i=0;i<15;i++)r.tick(.2,{})
 assert.equal(sim.car.s,r.plan.start)
 assert.ok(r.pack.slice(1).every(p=>p.car.s>r.plan.start+18))
 r.detach()
 assert.equal(sim.contest,null)
 assert.ok(sim.cars.every(c=>!c.driver))
})
test('gates count only in order on their own face, including a swept or airborne crossing',()=>{
 const g={x:0,s:80,r:10}
 assert.equal(crossing({x:0,s:60},{x:0,s:100},g),.25)
 assert.equal(crossing({x:11,s:60},{x:11,s:100},g),null)
 const {sim,r}=grid('both',L)
 assert.equal(r.plan.gates.at(-1).s-r.plan.start,2*L)
 assert.equal(r.plan.gates.length,28)
 go(r)
 const [a,b]=r.plan.gates
 for(const [gate,offset] of [[b,0],[a,L]]){
  Object.assign(sim.car,{x:gate.x,s:gate.s-offset})
  r.tick(.1,{})
  assert.equal(r.you.next,0)
 }
 Object.assign(sim.car,{x:a.x,s:a.s})
 r.tick(.1,{})
 assert.equal(r.you.next,1)
})
test('five rivals finish through traffic on both faces even when the player stays at the start',()=>{
 const {r,sim}=grid('both')
 go(r)
 for(let i=0;i<1300&&r.pack.some(q=>q.index&&!q.finish);i++){
  r.tick(.25,{})
  if(i===200){
   const lead=Math.max(...r.pack.map(q=>q.car.s))
   assert.ok(lead>r.plan.start+1800)
   assert.ok(sim.cars.some(v=>v.dir&&Math.abs(v.s-lead)<300))
  }
 }
 assert.ok(r.pack.slice(1).every(q=>q.next===28&&q.finish>0))
 assert.equal(r.place,6)
 assert.equal(r.you.next,0)
})
test('live traffic and race times agree at different display rates',()=>{
 const play=hz=>{
  const {r}=grid()
  go(r)
  for(let i=0;i<hz*80;i++)r.tick(1/hz,{})
  return r.pack.slice(1).map(q=>q.finish)
 }
 const results=play(5)
 assert.ok(results.every(t=>t>20&&t<80))
 assert.deepEqual(results,play(60))
})
test('Air Mail can be won entirely by boosting over MGM on either face',()=>{
 for(const base of [0,L]){
  const {r,sim}=grid('sky',base)
  go(r)
  for(let i=0;i<90&&r.phase==='running';i++)r.tick(.2,{boost:true})
  assert.equal(r.place,1)
  assert.equal(r.you.next,4)
  assert.ok((sim.car.air||sim.car.roof?.id===1069)&&sim.car.h>85)
  assert.equal(sim.hits,0)
  assert.equal(r.phase,'result')
  const t=r.time
  r.tick(.2,{})
  assert.equal(t,r.time)
 }
})
test('recovery costs time and cannot skip the next gate',()=>{
 const {r,sim}=grid('sky')
 go(r)
 for(let i=0;i<24;i++)r.tick(.2,{boost:true})
 assert.ok(sim.car.air)
 assert.equal(r.you.next,1)
 const gate=r.plan.gates[0]
 r.recover()
 assert.equal(sim.car.air,null)
 assert.ok(Math.abs(sim.car.s-gate.s)<9)
 const s=sim.car.s
 for(let i=0;i<8;i++)r.tick(.2,{boost:true})
 assert.equal(sim.car.s,s)
 assert.equal(r.you.next,1)
 r.tick(.3,{boost:true})
 assert.ok(sim.car.s>s)
})
test('street routes and the alley shortcut have room for the car',()=>{
 for(const id of ['alley','sky']){
  const plan=coursePlan(id)
  for(const path of [plan.route,id==='alley'?plan.cut:[]])for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(a.x-b.x,a.s-b.s))
   for(let j=0;j<n;j++){
    const x=a.x+(b.x-a.x)*j/n,s=a.s+(b.s-a.s)*j/n
    assert.ok(!streets.solid(s,x)&&!streets.obstacle(s,x,1.4))
   }
  }
 }
})
// Drive with ordinary inputs only. Use the same look-ahead and braking
// distances for both runs. Only the route after East Flamingo changes.
test('the alley beats the long way without bypassing any gates',()=>{
 function play(shortcut){
  const {r,sim}=grid('alley'),c=sim.car
  const {route,cut}=r.plan
  const path=shortcut?[...route.slice(0,11),...cut,route.at(-1)]:route
  let i=1
  go(r)
  for(let t=0;t<70/STEP&&r.phase==='running';t++){
   const a=path[i-1],b=path[i],x=b.x-a.x,z=b.s-a.s,len=Math.hypot(x,z)
   const left=((b.x-c.x)*x+(b.s-c.s)*z)/len,v=Math.hypot(c.vx,c.vs)
   if(i+1<path.length&&left<clamp(v*.33,3,6)){i++;continue}
   const d=clamp(left-v*.4-2,0,len)
   const delta=Math.atan2(b.x-d*x/len-c.x,b.s-d*z/len-c.s)-c.a
   const yaw=Math.atan2(Math.sin(delta),Math.cos(delta))
   const target=Math.min(i===1?46:30,Math.sqrt(81+Math.max(0,(left-2)*33)))
   r.tick(STEP,{steer:clamp((yaw-.11*c.spin)*3.1,-1,1),gas:+(v<target),brake:+(v>target+1)})
  }
  assert.equal(r.you.next,5)
  assert.equal(r.phase,'result')
  return r.time
 }
 assert.ok(play(true)<play(false)-3)
})

test('a driver can weave into the passing lane and win Strip Rush across the twist',()=>{
 const {r,sim}=grid()
 go(r)
 for(let i=0;i<30*60&&r.phase==='running';i++){
  r.tick(1/30,{boost:true,steer:+(i>=61&&i<76)})
 }
 assert.equal(r.phase,'result')
 assert.equal(r.you.next,7)
 assert.equal(r.place,1)
 assert.ok(sim.car.s>L)
 assert.equal(sim.hits,0)
})
