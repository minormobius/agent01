import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from '../vegas/three.js'
import {path,acts,tau,aisle,center} from '../vegas/knot.js'
import {routine,pairs,swimmers} from '../vegas/chorus.js'
import {showgirl,ensemble} from '../vegas/showgirl.js'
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

const world=(body,local)=>local.clone().applyQuaternion(body.orientation).add(body.position)
test('ten swimmers close each loop at the wrists and ankles as well as the hips',()=>{
 for(const act of acts.keys()){
  const first=routine(path(act,0)),last=routine(path(act,1))
  assert.equal(first.length,10)
  assert.equal(first.filter(d=>d.cool).length,5)
  for(const [i,a] of first.entries()){
   const b=last[i]
   for(const key of ['position','X','Y','Z'])same(a[key],b[key])
   for(const key of ['arms','feet'])for(const side of [0,1])same(world(a,a[key][side]),world(b,b[key][side]))
  }
 }
})
test('the opening locks five distinct palms to the high crossings, then opens to a ten-spoke wheel',()=>{
 const curve=path(0,0),cast=routine(curve)
 const grips=cast.filter(d=>d.grip).map(d=>world(d,d.arms[0]))
 assert.equal(grips.length,pairs)
 for(let i=0;i<pairs;i++){
  const rail=curve.frame((.05+i/pairs)*tau).rail
  assert.ok(grips.some(p=>p.distanceTo(rail)<1e-6))
 }
 const wheel=path(0,.23),inv=wheel.turn.clone().invert()
 const spokes=routine(wheel).map(d=>{
  assert.equal(d.grip,null)
  const v=d.position.clone().sub(center).applyQuaternion(inv)
  return Math.atan2(v.x,v.z)
 }).sort((a,b)=>a-b)
 for(let i=1;i<swimmers;i++)assert.ok(Math.abs(spokes[i]-spokes[i-1]-tau/swimmers)<1e-6)
})
test('the teams take turns diving through the torus and trade faces after one Möbius lap',()=>{
 for(const phase of [.15,.62]){
  const curve=path(1,phase),inv=curve.turn.clone().invert()
  for(const d of routine(curve)){
   const v=d.position.clone().sub(center).applyQuaternion(inv)
   if(d.cool===(phase>.5))assert.ok(v.y<0&&Math.hypot(v.x,v.z)<1.2)
   else assert.ok(v.y>2&&Math.hypot(v.x,v.z)>3)
  }
 }
 for(const phase of [0,.07,.21,.32,.49]){
  const before=routine(path(2,phase)),after=routine(path(2,phase+.5))
  for(let i=0;i<swimmers;i++)same(before[i].position,after[(i+pairs)%swimmers].position)
 }
})
test('heads, hands, ankles and bodies clear the other swimmers throughout each figure',()=>{
 for(const act of acts.keys())for(let k=0;k<120;k++){
  const bodies=routine(path(act,k/120)).map(d=>{
   const local=[new Vector3(),new Vector3(0,.57,.03),...d.arms,...d.feet]
   const radius=[.20,.25,.08,.08,.112,.112]
   return local.map((v,i)=>({p:world(d,v),r:radius[i]}))
  })
  for(let i=0;i<swimmers;i++)for(let j=0;j<i;j++){
   for(const a of bodies[i])for(const b of bodies[j])
    assert.ok(a.p.distanceTo(b.p)>a.r+b.r)
  }
 }
})
test('the ensemble reuses the same instance buffers across acts and reverse seeks',()=>{
 const team=ensemble(new Group())
 const draw=curve=>team.update(curve,routine(curve))
 draw(path(0,0))
 const meshes=team.rig.children,buffers=meshes.map(m=>m.instanceMatrix)
 assert.ok(meshes.length>0&&meshes.length<20)
 const snapshot=()=>buffers.map(b=>b.array.slice())
 const start=snapshot()
 for(const curve of [path(1,.6),path(2,.36),path(0,.25),path(0,0)]){
  draw(curve)
  assert.equal(meshes.length,buffers.length)
  meshes.forEach((mesh,i)=>{
   assert.equal(mesh.instanceMatrix,buffers[i])
   assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  })
 }
 assert.deepEqual(snapshot(),start)
})
