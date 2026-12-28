import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from '../vegas/three.js'
import {path,acts,tau,aisle} from '../vegas/knot.js'
import {showgirl} from '../vegas/showgirl.js'
import {crossedDoor} from '../vegas/hotel.js'

const same=(a,b)=>assert.ok(a.distanceTo(b)<1e-7)
test('the cinquefoil has five alternating over/under crossings, including while tilted',()=>{
 for(const phase of [0,.12,.63,.92]){
  const {frame}=path(0,phase)
  let previous=null
  for(let i=0;i<5;i++){
   const u=tau*(2*i+1)/20
   const delta=frame(u).c.sub(frame(u+Math.PI).c)
   assert.ok(delta.length()>1.91)
   if(previous)assert.ok(previous.dot(delta)<-3.6)
   previous=delta
  }
  assert.ok(frame(0).c.distanceTo(frame(Math.PI).c)>2)
 }
})
test('the half-twist swaps sides after one circuit and closes the pole after two',()=>{
 for(const t of [0,.13,.28,.45]){
  const first=path(2,t),a=first.pose,b=first.frame(first.u+tau),back=first.frame(first.u+tau*2)
  same(a.c,b.c);same(a.T,b.T)
  same(a.X,b.X.clone().negate());same(a.N,b.N.clone().negate())
  assert.ok(a.rail.distanceTo(b.rail)>1)
  same(back.rail,a.rail)
  same(path(2,t+.5).pose.rail,b.rail)
 }
})
test('all stage frames close, with no local foldover at the rail or across the deck',()=>{
 for(const [i,act] of acts.entries()){
  for(let tick=0;tick<32;tick++){
   const {frame}=path(i,tick/32)
   const start=frame(0)
   let a=start
   for(let j=1;j<=act.segments*act.turns;j++){
    const b=frame(tau*j/act.segments)
    same(b.X.clone().cross(b.T),b.N)
    assert.ok(b.c.y-Math.abs(b.N.y)*b.h-Math.abs(b.X.y)*b.w>.54)
    // Minimum longitudinal derivative across the section, using a
    // bounding rectangle for the ribbons and an ellipse for the torus.
    const length=b.c.clone().sub(a.c).dot(b.T)
    const dx=b.X.clone().sub(a.X).dot(b.T)*b.w
    const dy=b.N.clone().sub(a.N).dot(b.T)*b.h
    assert.ok(length>(i===1?Math.hypot(dx,dy):Math.abs(dx)+Math.abs(dy)))
    assert.ok(b.rail.clone().sub(a.rail).dot(b.T)>0)
    a=b
   }
   same(start.c,a.c);same(start.rail,a.rail)
  }
 }
})
test('hand stays on the pole at every sampled pose, including reverse seeks and the loop seam',()=>{
 const doll=showgirl(new Group()),grip=new Vector3(-.59,.31,0)
 for(const act of acts.keys()){
  const initial=doll.update(path(act,0)).position.clone()
  for(let i=120;i>=0;i--){
   const curve=path(act,i/120)
   const star=doll.update(curve)
   same(grip.clone().applyQuaternion(doll.rig.quaternion).add(star.position),curve.pose.rail)
   assert.ok(star.position.y>2)
   if(i===120)same(star.position,initial)
  }
 }
})
test('the aisle clears the footlights and booths, and the Flamingo accepts a sprint through the door',()=>{
 const p={x:0,z:6.4}
 aisle(p,0,-2);assert.equal(p.z,6.35)
 aisle(p,0,8);assert.equal(p.z,10.95)
 assert.ok(crossedDoor(3861,19.1,3861,28.2))
 assert.ok(crossedDoor(3861,22,3861,22.2))
 assert.ok(!crossedDoor(3866,19,3866,29))
 assert.ok(!crossedDoor(3861,10,3861,19))
})
