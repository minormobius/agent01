// The road chart is singular on the ring axis, and has two faces anywhere
// else. Never integrate a free vehicle or its attitude in that chart.
import {Vector3 as V,Quaternion,Matrix4} from './three.js'
import {length as L,radius,point,frame,roadFrame,roadAngle,wrap,width} from './ribbon.js'

const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
const origin=new V(),Y=new V(0,1,0),X=new V(1,0,0)
const site=(s,x,h)=>new V(...point(s,x,h+2.07))
const dot=(a,b)=>a.x*b[0]+a.y*b[1]+a.z*b[2]
const axis=(x,y,z,q)=>new V(x,y,z).applyQuaternion(q)
export const nose=q=>axis(0,0,-1,q)
export const vertical=q=>axis(0,1,0,q)
const side=s=>Math.sin(s/(2*radius)-.18)
const inner=s=>side(s)<0?s+L:s
const reach=s=>Math.max(width(s,1),width(s,-1))

// Choose the face looking at p. This is just a surface query: the opposite
// winding has both lateral coordinate and normal reversed.
export function chart(p,previous=0){
 const radial=Math.hypot(p.x,p.z)
 let s=radial<1e-7?previous:Math.atan2(-p.z,p.x)*radius
 const q=s/(2*radius)-.18,dr=radial-radius
 let x=dr*Math.cos(q)+p.y*Math.sin(q),y=p.y*Math.cos(q)-dr*Math.sin(q)
 if(y<0){s+=L;y=-y;x=-x}
 s=previous+wrap(s-previous+L,2*L)-L
 const edge=width(s,Math.sign(x))
 return {s,x,h:y-2.07,edge,radial}
}
function attitude(dir,up){
 const right=dir.clone().cross(up)
 if(right.lengthSq()<1e-10)right.copy(dir).cross(Math.abs(dir.y)<.9?Y:X)
 right.normalize()
 return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(
  right,right.clone().cross(dir),dir.clone().negate()))
}
function roadHeading(s,x,a){
 const f=roadFrame(s,x),r=roadAngle(f,a)
 return attitude(new V(...f.forward).multiplyScalar(Math.cos(r))
  .addScaledVector(new V(...f.right),Math.sin(r)),new V(...f.up))
}
function position(c,z){
 const {p,v}=z,at=chart(p,c.s),f=frame(at.s)
 c.s=at.s;c.x=at.x;c.h=at.h
 c.vs=dot(v,f.forward);c.vx=dot(v,f.right);c.vh=dot(v,f.up)
 const dir=nose(z.q)
 c.a=Math.atan2(dot(dir,f.right),dot(dir,f.forward))
 z.clearance=Math.hypot(Math.max(0,Math.abs(c.x)-at.edge),Math.max(c.h,0))
 z.range=p.length()
 if(c.air){
  v.toArray(c.air.v);p.toArray(c.air.p)
  c.air.peak=Math.max(c.air.peak,c.h)
 }
 return at
}

// Leaving either the runway or a jump preserves the velocity at release.
export function depart(c,aircraft=false,kick=false){
 if(c.space)return c.space
 const f=frame(c.s),air=c.air
 const p=air?new V(...air.p):site(c.s,c.x,c.h)
 const v=air?new V(...air.v):new V(...f.forward).multiplyScalar(c.vs)
  .addScaledVector(new V(...f.right),c.vx).addScaledVector(new V(...f.up),c.vh)
 if(!air&&!c.ramp){
  // Differentiate point(s,x,h) at liftoff. At the outside edge the
  // same number of map metres per second covers much more real ground.
  const t=c.s/(2*radius)-.18,y=c.h+2.07
  v.addScaledVector(new V(...f.forward),c.vs*(c.x*Math.cos(t)-y*Math.sin(t))/radius)
  v.addScaledVector(new V(...f.right),-c.vs*y/(2*radius))
  v.addScaledVector(new V(...f.up),c.vs*c.x/(2*radius))
 }
 const q=air||c.roof||c.ramp||c.h>18?attitude(new V(...f.forward).multiplyScalar(Math.cos(c.a))
  .addScaledVector(new V(...f.right),Math.sin(c.a)),new V(...f.up)):roadHeading(c.s,c.x,c.a)
 q.multiply(new Quaternion().setFromAxisAngle(X,c.pitch||0))
 if(kick)v.addScaledVector(new V(...f.up),Math.max(0,(aircraft?42:49)-dot(v,f.up)))
 const z=c.space={p,v,q,aircraft,lifting:kick&&aircraft,mode:'free',time:0,bank:c.roll||0,turn:0,tilt:0,trail:[],path:[]}
 if(!aircraft&&!air)c.air={p:p.toArray(),v:v.toArray(),peak:c.h,time:0}
 c.tour=c.grounded=c.wait=false
 c.ramp=c.roof=null;c.roll=c.pitch=c.spin=c.steer=0
 position(c,z)
 return z
}

// Waypoints in the radial plane of a station. On the back face, round
// the *wider* of the two rims before heading inward. A near-horizontal
// ribbon needs a high approach until we're clear of its last buildings.
function gate(s){
 const q=s/(2*radius)-.18
 return site(s,-Math.cos(q)*990,Math.max(430,990*Math.sin(q)))
}
function outbound(c){
 const s=c.s,k=Math.cos(s/(2*radius)-.18)>0?-1:1
 const z=c.space,points=[]
 if(z.range<360)return points
 const edge=reach(s)+125
 if(c.h<395&&Math.abs(c.x)<edge)points.push(site(s,c.x,430))
 if(side(s)<0){
  points.push(site(s,k*edge,430),site(s,k*edge,-430))
 }
 points.push(gate(inner(s)))
 return points
}
function inbound(s){
 return [gate(s),site(s,18.65,430),site(s,18.65,-.8)]
}
// A selected landmark is on the surface. Orbit in a plane parallel to
// the local street, raised enough to clear the roofs along the entire arc.
function around(c,target,roofs){
 const z=c.space,at=chart(target,c.s)
 const f=roadFrame(at.s,at.x),up=new V(...f.up)
 const r=clamp(z.p.distanceTo(target)*.24,115,222)
 const radial=z.p.clone().sub(target).projectOnPlane(up)
 if(radial.length()<1)radial.set(...f.right)
 radial.normalize()
 const tangent=up.clone().cross(radial).normalize()
 if(tangent.dot(z.v)<0)tangent.negate()
 const pivot=new V()
 const arm=t=>pivot.clone().addScaledVector(radial,r*Math.cos(t)).addScaledVector(tangent,r*Math.sin(t))
 let height=96
 for(let pass=0;pass<5;pass++){
  pivot.copy(target).addScaledVector(up,height)
  let extra=0
  for(let i=0;i<128;i++){
   const q=chart(arm(i*Math.PI/64),at.s)
   if(Math.abs(q.x)>q.edge)continue
   extra=Math.max(extra,52+(roofs?.sample(q.s,q.x).h||0)-q.h)
  }
  if(extra<1)break
  height+=extra*1.2
 }
 const start=arm(0)
 // Route distant transfers through the hole. Nearby picks can be
 // approached directly after rising above the surrounding skyline.
 const e=chart(start,at.s)
 if(Math.abs(e.s-c.s)<470&&Math.abs(e.x-c.x)<740){
  if(c.h<393)z.path.push(site(c.s,c.x,425))
  z.path.push(site(e.s,e.x,425))
 }else{
  z.path=outbound(c)
  if(z.range>425)z.path.push(new V())
  z.path.push(...outbound({...e,space:{range:start.length()}}).reverse())
 }
 z.path.push(start)
 z.orbit={center:target.clone(),pivot,radial,tangent,r,theta:0,up,picked:true}
}
export function navigate(c,mode,target,roofs){
 const z=c.space
 z.path=[];z.orbit=null;z.destination=null;z.mode=mode
 z.turn=z.tilt=0
 if(mode!=='free')z.lifting=false
 if(mode==='cross'){
  const s=inner(c.s+L/2)
  z.destination=s
  z.path=[...outbound(c),new V(),...inbound(s)]
 }else if(mode==='land'){
  let s=c.s
  // From the eye of the loop, approach the inward-facing road.
  if(z.range<420)s=inner(s)
  z.destination=s
  if(z.range<420)z.path=inbound(s)
  else{
   if(c.h<396&&Math.abs(c.x)>25)z.path.push(site(s,c.x,430))
   if(Math.abs(c.x)>25||c.h>432)z.path.push(site(s,18.65,430))
   z.path.push(site(s,18.65,-.8))
  }
 }else if(mode==='orbit'){
  if(target){around(c,target,roofs);return}
  z.path=outbound(c)
  const center=new V(),r=300
  const radial=(z.path.at(-1)||z.p).clone()
  radial.y=0
  if(radial.lengthSq()<.1)radial.copy(X)
  radial.normalize()
  const tangent=Y.clone().cross(radial).normalize()
  if(tangent.dot(z.v)<0)tangent.negate()
  z.orbit={center,pivot:center,radial,tangent,r,theta:0,up:Y,picked:false}
  if(z.path.length){
   // Continue across the eye before joining the far arc.
   z.path.push(new V())
   radial.negate();tangent.negate()
  }
  z.path.push(radial.clone().multiplyScalar(r))
 }
}
function aim(z,dir,up,dt,rate=3){
 if(dir.lengthSq()<.0001)return
 z.q.slerp(attitude(dir.normalize(),up),1-Math.exp(-dt*rate))
}
function guided(z,dt){
 const {p,v,path,orbit}=z
 const landing=path.length===1&&!orbit
 let goal=path[0],desired=new V()
 if(goal){
  const delta=goal.clone().sub(p),d=delta.length()
  // Braking distance controls all approaches. Acceleration is bounded
  // even when a new course is selected while moving at boost speed.
  const entry=orbit&&path.length===1
  const speed=Math.min(225,Math.sqrt(2*59*d),landing||entry?Math.max(3,1.56*d):Infinity)
  desired.copy(delta).setLength(speed)
  // Arrive at the track before starting its clock. A fast flyby of
  // the entry point is not capture, so brake before turning tangent.
  if(entry?d<10&&v.length()<28:!landing&&d<(goal.lengthSq()===0?3:38))path.shift()
  if(entry&&d<95){
   aim(z,orbit.center.clone().sub(p),orbit.up,dt)
  }else if(landing&&d<155){
   z.q.slerp(roadHeading(z.destination,18.65,0),1-Math.exp(-dt*4.2))
  }else{
   const dir=desired.clone().normalize(),up=vertical(z.q)
   // Parallel transport. No world-up constraint or polar flip over
   // the central axis, even on a perfectly vertical climb.
   const rot=new Quaternion().setFromUnitVectors(nose(z.q),dir)
   if(dir.lengthSq()>.1)aim(z,dir,up.applyQuaternion(rot),dt,3.25)
  }
 }else if(orbit){
  const {center,radial,tangent,r}=orbit
  orbit.elapsed=(orbit.elapsed||0)+dt
  const w=Math.min(.49,149/r,Math.sqrt(72/r))*(1-Math.exp(-orbit.elapsed*.82))
  orbit.theta+=dt*w
  const a=orbit.theta,cs=Math.cos(a),sn=Math.sin(a)
  const arm=radial.clone().multiplyScalar(cs*r).addScaledVector(tangent,sn*r)
  const tangentSpeed=tangent.clone().multiplyScalar(cs*w*r).addScaledVector(radial,-sn*w*r)
  const radiusError=orbit.pivot.clone().add(arm).sub(p)
  desired.copy(tangentSpeed).addScaledVector(radiusError,2.7).addScaledVector(arm,-w*w/5)
  aim(z,center.clone().sub(p),orbit.up,dt)
 }
 const change=desired.sub(v).multiplyScalar(1-Math.exp(-dt*5))
 v.add(change.clampLength(0,dt*138))
 z.bank*=Math.exp(-dt*3)
}
function manual(z,input,dt){
 const {p,v,q}=z
 const {steer=0,pitch=0,gas,brake,boost}=input
 if(gas||brake||pitch||boost)z.lifting=false
 const response=1-Math.exp(-dt*6)
 z.turn+=(steer*1.36-z.turn)*response
 z.tilt+=(pitch*1.13-z.tilt)*response
 z.bank+=(-.31*steer-z.bank)*response
 q.multiply(new Quaternion().setFromAxisAngle(Y,-z.turn*dt))
 q.multiply(new Quaternion().setFromAxisAngle(X,z.tilt*dt)).normalize()
 const dir=nose(q)
 const power=boost?95:48*(gas||0)
 // RCS jets steer thrust, without rotating inertia on a camera drag.
 // Lift support lets the helicopter hover. The car coasts in low gravity.
 const at=chart(p)
 const pull=clamp(1-z.clearance/595,0,1)
 const gravity=new V(...frame(at.s).up).multiplyScalar(-5.3*pull)
 gravity.addScaledVector(p,-(1-pull)*3.35/Math.max(350,p.length()))
 z.gravity=gravity.length()
 if(brake){
  v.multiplyScalar(Math.exp(-dt*2.6*brake))
  if(z.aircraft)v.addScaledVector(dir,-dt*59*brake)
 }else if(power){
  const along=v.dot(dir)
  v.addScaledVector(v.clone().addScaledVector(dir,-along),-dt*1.8)
  v.addScaledVector(dir,dt*power)
  v.multiplyScalar(1-dt*(boost?.00142:.0026)*v.length())
 }else if(z.aircraft){
  v.multiplyScalar(Math.exp(-dt*(z.lifting?.34:1.37)))
 }
 if(!z.aircraft)v.addScaledVector(gravity,dt)
}
export function freeStep(c,input,dt,roofs){
 const z=c.space,{p,v}=z
 const before={h:c.h,s:c.s,x:c.x,p:p.clone()}
 z.time+=dt
 const {steer,pitch,gas,brake,boost}=input
 if(z.mode!=='free'&&(steer||pitch||gas||brake||boost))navigate(c,'free')
 if(z.mode==='free')manual(z,input,dt)
 else guided(z,dt)
 v.clampLength(0,275)
 p.addScaledVector(v,dt)
 const at=position(c,z)
 if(c.air){c.air.time+=dt;c.air.g=z.gravity||0}
 if(!z.trail.length||z.time-z.trail.at(-1).t>.125){
  z.trail.push({t:z.time,p:p.clone()})
  if(z.trail.length>110)z.trail.shift()
 }
 if(Math.abs(at.x)>at.edge||at.h>370)return
 const ground=roofs.sample(at.s,at.x)
 const rim=Math.abs(at.x)>at.edge-6
 const deck=rim?Math.max(ground.h,1.34):ground.h
 if(at.h>deck)return
 if(before.h<deck-1.1||rim){
  // Collide with a wall edge-on. Do not teleport up to an occupied
  // roof or return to the motorway when the pilot misses a landing.
  p.copy(before.p)
  position(c,z)
  const n=new V(...frame(before.s).up),rise=v.dot(n)
  v.multiplyScalar(-.19).addScaledVector(n,Math.max(8,rise)+.19*rise)
  return
 }
 c.h=ground.h
 c.space=null;c.pitch=c.roll=c.turn=c.spin=0
 return ground
}
