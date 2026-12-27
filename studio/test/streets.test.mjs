import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {streetMap,starts} from '../vegas/streets.js'
import {massing,roofMap} from '../vegas/rooftops.js'
import {length as L,point,roadFrame,width} from '../vegas/ribbon.js'
import {createRun} from '../vegas/motor.js'
import {jumps} from '../vegas/flight.js'
const read=file=>JSON.parse(readFileSync(new URL('../vegas/assets/'+file+'.json',import.meta.url)))
const data={...read('city'),names:read('streets'),clearance:read('clearance')}
const streets=streetMap(data),roofs=roofMap()
for(const base of [0,L])data.buildings.forEach(([h,w],i)=>{
 const body=massing(w,h,.5,base)
 if(body)roofs.add(body,base,i)
})
const run=()=>createRun(3280,702,roofs,streets)
function play(r,frames,input){
 for(let i=0;i<frames;i++)r.tick(1/24,input)
}

test('mapped street and alley centre lines clear the ground floors and water',()=>{
 assert.equal(streets.paths.length,2852)
 let probes=0
 for(const {w,name,id} of streets.paths){
  for(let i=2;i<w.length;i+=2){
   const x=w[i-2],s=w[i-1],dx=w[i]-x,ds=w[i+1]-s
   const len=Math.hypot(dx,ds)
   for(let j=0;j<len;j+=3){
    const a=x+dx*j/len,b=s+ds*j/len
    // The finite ribbon ends in a raised, solid rim.
    if(Math.abs(a)+9>=width(b,Math.sign(a)))continue
    assert.ok(!streets.solid(b,a)&&!streets.obstacle(b,a,1.02),name+' segment '+id)
    probes++
   }
  }
 }
 assert.ok(probes>73000)
})
test('side starts, walking, and ground frame match both faces',()=>{
 for(const id of Object.keys(starts))for(const lap of [0,1]){
  const p=streets.start(id)
  p.s+=lap*L
  assert.ok(streets.road(p.s,p.x))
  assert.ok(!streets.solid(p.s,p.x))
  const {up}=roadFrame(p.s,p.x),a=point(p.s,p.x,2.07),b=point(p.s+.01,p.x,2.07)
  assert.ok(Math.abs(up.reduce((n,v,k)=>n+v*(b[k]-a[k]),0))<1e-6)
  const d=25
  const q={...p}
  streets.walk(q,d*Math.cos(p.a),d*Math.sin(p.a))
  assert.ok(Math.hypot(q.s-p.s,q.x-p.x)>24.9)
  const r=run()
  r.explore(p,0)
  play(r,64,{gas:true})
  assert.equal(r.hits,0,id)
  assert.ok(Math.hypot(r.car.x-p.x,r.car.s-p.s)>25,id)
  r.repair()
  assert.equal(r.car.x,18.65)
  assert.equal(r.car.a,0)
 }
})
test('brake and turn out of an alley onto Flamingo and drive back onto the Strip',()=>{
 for(const lap of [0,1]){
  const r=run(),c=r.car
  r.explore(streets.start('linq'),lap)
  assert.equal(streets.road(c.s,c.x).name,'Alley')
  play(r,110,{gas:true})
  play(r,18,{brake:true})
  play(r,2,{})
  play(r,21,{steer:1})
  play(r,34,{gas:true})
  assert.equal(streets.road(c.s,c.x).name,'East Flamingo Road')
  const heading=c.a
  play(r,119,{boost:true})
  assert.ok(Math.abs(c.a-heading)<.01)
  assert.ok(Math.abs(c.x)<20&&c.vx<0)
  assert.equal(r.hits,0)
 }
})
test('facades stop walking and dent a car, without letting it tunnel through',()=>{
 const r=run(),p=streets.start('linq')
 const walker={...p}
 streets.walk(walker,0,18)
 assert.ok(walker.x-p.x<6&&!streets.solid(walker.s,walker.x))
 r.explore({...p,a:Math.PI/2})
 for(let i=0;i<40&&!r.hits;i++)r.tick(.1,{boost:true})
 assert.ok(r.hits>0&&r.car.dents.length>0)
 assert.ok(!streets.solid(r.car.s,r.car.x))
})
test('free steering preserves every boosted ramp lineup and the clear passing lane',()=>{
 for(const j of jumps)for(const lap of [0,1]){
  const r=run()
  r.lineUp(j.id,lap)
  for(let i=0;i<120&&!r.lastJump;i++)r.tick(.25,{boost:true})
  assert.equal(r.lastJump?.id,j.roof,j.id)
 }
 const r=run()
 r.repair()
 for(let i=0;i<500;i++)r.tick(.2,{boost:true})
 assert.ok(r.peak>=230&&r.car.s>L)
 assert.equal(r.hits,0)
})
