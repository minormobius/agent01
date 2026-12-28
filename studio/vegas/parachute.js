// The walker's h is the height of their feet, separate from camera height.
// Integrate all three flight modes in world metres, even between charts.
import {Vector3 as V,Matrix4,Quaternion} from './three.js'
import {length as L,wrap,width,point,frame,roadFrame} from './ribbon.js'
import {chart,nose} from './space.js'

const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
const ease=(x,y,k,dt)=>x+(y-x)*(1-Math.exp(-k*dt))
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const xyz=c=>new V(...point(c.s,c.x,c.h+2.07))
const bearing=(f,a)=>f.forward.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.right,Math.sin(a))
export const toRim=c=>width(c.s,Math.sign(c.x))-Math.abs(c.x)
export function stand(c,ground={id:-1,h:0}){
 c.h=ground.h;c.roof=ground.id>=0?ground:null;c.glide=null
}

// Use the rounded distance field of a finite cross-section. The wider
// apron can be on either face. Around the lip both chart axes change
// sign together, so the transported up and right vectors remain continuous.
export function field(p,s){
 const at=chart(p,s)
 const f=frame(at.s),forward=new V(...f.forward)
 const x=Math.abs(at.x),y=Math.max(0,at.h+2.07)
 const out=Math.max(0,x-Math.max(at.edge,width(at.s,-Math.sign(at.x))))
 const roll=Math.atan2(out*Math.sign(at.x),y)
 const up=new V(...f.up).applyAxisAngle(forward,roll)
 const right=new V(...f.right).applyAxisAngle(forward,roll)
 return {...at,forward,up,right,out,alt:Math.hypot(out,y)-2.07}
}
// At the axis of the loop many ribbon stations are equally near. Carry the
// last basis across it, limiting the rotation of gravity as the new face
// comes into view. A position or velocity is never remapped at the axis.
function transport(f,b,dt){
 if(!f.turning&&f.radial>190&&b.radial>190)return
 const basis=a=>new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(a.right,a.up,a.forward.clone().negate()))
 const q=basis(f),to=basis(b)
 if(q.angleTo(to)<=2.1*dt)return
 q.rotateTowards(to,2.1*dt)
 b.turning=true
 b.right.set(1,0,0).applyQuaternion(q)
 b.up.set(0,1,0).applyQuaternion(q)
 b.forward.set(0,0,-1).applyQuaternion(q)
}

export function jump(c,heading=c.yaw,vehicle){
 const p=vehicle?.space?.p.clone()||xyz(c),f=field(p,c.s)
 const v=vehicle?.space?.v.clone()||new V()
 if(vehicle){
  if(vehicle.space){
   const dir=nose(vehicle.space.q)
   heading=Math.atan2(dir.dot(f.right),dir.dot(f.forward))
  }else if(vehicle.air)v.fromArray(vehicle.air.v)
  else v.addScaledVector(f.forward,vehicle.vs).addScaledVector(f.right,vehicle.vx).addScaledVector(f.up,vehicle.vh)
  // A short impulse clears the chassis. Drag takes out airspeed after opening.
  v.addScaledVector(f.up,5)
 }else{
  v.copy(bearing(f,heading)).multiplyScalar(15)
  // On the inner airport apron an oblique jump can face a steep grade.
  // Give feet the same clearance above that slope as on a flat takeoff.
  const up=new V(...roadFrame(c.s,c.x).up)
  v.addScaledVector(f.up,10+Math.max(0,-v.dot(up))/up.dot(f.up))
 }
 launch(c,{s:c.s,x:c.x,h:c.h,heading,p,v,ready:!!c.suitReady,floor:c.roof?.h||0})
}

function launch(c,start){
 const {s,x,h,heading,ready}=start,p=start.p.clone(),v=start.v.clone()
 const f=field(p,s)
 Object.assign(c,{s,x,h,roof:null,eye:1.76,yaw:heading,pitch:-.15,run:0,suitReady:false})
 c.glide={start,p,v,f,time:0,pullTime:null,opening:0,suit:ready,spread:0,impact:null,
  turn:0,bank:0,look:0,tilt:0,side:0,wraps:0,first:false,dive:false,paused:false,
  clearance:Math.max(0,f.alt-start.floor),speed:v.length(),peak:v.length(),pitch:0}
}

export function retry(c){
 if(c.glide?.impact)launch(c,c.glide.start)
}
export function toggleSuit(g){
 if(!g||g.paused||g.impact||g.pullTime!==null)return
 g.suit=!g.suit
}
export function pull(g){
 if(!g||g.paused||g.impact||g.pullTime!==null)return
 g.pullTime=g.time
 g.dive=false;g.suit=false
}

export const towardStrip=c=>Math.atan2(-Math.sign(c.x),wrap(c.s)>3600?-1.1:1.1)
export function edgeDistance(c,roofs){
 let d=0
 for(;d<240;d+=.5){
  const floor=roofs.sample(c.s+d*Math.cos(c.yaw),c.x+d*Math.sin(c.yaw))
  if(floor.id!==c.roof.id)break
 }
 return d
}

export function exitVehicle(c,car,pilot,world){
 Object.assign(c,{x:car.x,s:car.s,h:car.h||0,yaw:car.a,eye:1.76,pitch:-.095})
 if(car.space||car.air||car.ramp||pilot&&!car.grounded){
  jump(c,car.a,car)
  return
 }
 const top=world.roofs.sample(c.s,c.x)
 if(car.roof||pilot&&top.id>=0&&Math.abs(top.h-c.h)<1){
  // Probe several directions so a landing at a parapet doesn't put the
  // passenger outside the footprint or on a neighbouring tower.
  const aim=towardStrip(c)
  for(const r of [pilot?10:6,5,3,1.5,0]){
   for(const angle of [.56,-.56,1.1,-1.1,1.7,-1.7,2.6,-2.6,0]){
    const yaw=aim+angle,s=car.s-r*Math.cos(yaw),x=car.x-r*Math.sin(yaw)
    const g=world.roofs.sample(s,x)
    if(g.id!==top.id||Math.abs(top.h-g.h)>1.4)continue
    Object.assign(c,{s,x,yaw:aim,pitch:-.14})
    stand(c,g)
    return
   }
  }
 }
 stand(c)
 const dir=pilot?car.a+Math.PI/2:car.a
 const d=pilot?6.5:4.9
 world.streets.walk(c,-d*Math.cos(dir),-d*Math.sin(dir))
 c.yaw=Math.atan2(car.x-c.x,car.s-c.s)
}

// Keep feet on the actual roof triangles. Distinguish a ledge from a
// facade, and subdivide so running cannot skip a thin gap.
export function walk(c,world,ds,dx){
 const heading=Math.atan2(dx,ds)
 if(!c.roof){
  world.streets.walk(c,ds,dx)
  if(toRim(c)<7.6&&Math.sign(c.x)*dx>0)jump(c,heading)
  return
 }
 const n=Math.max(1,Math.ceil(Math.hypot(ds,dx)/.28))
 for(let i=0;i<n;i++){
  const s=c.s+ds/n,x=c.x+dx/n,g=world.roofs.sample(s,x)
  if(g.h>c.h+.48)break
  if(g.id<0||g.h<c.h-.75){
   jump(c,heading)
   return
  }
  c.s=s;c.x=x;stand(c,g)
 }
}

// A roof is inset from its facade. At street level use the walker's
// clearance as well, especially after sliding down a tall wall.
function obstructed(world,s,x){
 return world.streets.solid(s,x)||world.streets.obstacle(s,x,.48,true)
}
function touchdown(c,world,s,x,floor){
 if(floor.id<0&&obstructed(world,s,x)){
  // Find the closest free stance, preferring the approach side. Never
  // move through another tower or across the rim to resolve a contact.
  search:for(let r=.28;r<=6;r+=.28)for(let k=0;k<16;k++){
   const a=c.yaw+k*Math.PI/8
   const z=s-r*Math.cos(a),u=x-r*Math.sin(a)
   if(Math.abs(u)>width(z,Math.sign(u))-7||obstructed(world,z,u)||world.roofs.sample(z,u).id>=0)continue
   s=z;x=u;break search
  }
 }
 Object.assign(c,{s,x,pitch:-.12})
 stand(c,floor)
}

// Resolve forces in the vertical plane of the flight path. Lift rotates
// velocity from descent into forward travel (or into a flare). It cannot
// add energy. Low airspeed limits lift, so holding back eventually stalls.
function suitForces(horizontal,air,trim,bank){
 const speed=Math.max(.01,Math.hypot(horizontal,air))
 const angle=Math.atan2(air,horizontal),cos=horizontal/speed,sin=air/speed
 const target=-.265-.79*Math.max(trim,0)-.68*Math.min(trim,0)
 const lift=clamp(9.81*cos+1.75*speed*(target-angle),0,Math.min(45,.016*speed*speed))
 const drag=speed*speed*(.00086-.00039*trim+.00048*bank*bank)+.003*lift*lift
 return {forward:-lift*sin-drag*cos,vertical:lift*cos-drag*sin}
}

function step(c,world,dt,steer,trim){
 const g=c.glide,{p,v,f}=g
 g.time+=dt
 // The clock starts on the pull, never on departure. Lines stretch first.
 const opening=g.opening=g.pullTime===null?0:smooth((g.time-g.pullTime-.08)/.78)
 const suit=g.spread=clamp(g.spread+(g.suit?2.9:-4.1)*dt,0,1)
 g.turn=ease(g.turn,steer*(1.27-.2*suit),4.1+2*suit,dt)
 g.bank=ease(g.bank,-g.turn*(.38+.56*suit),4.8,dt)
 c.yaw+=g.turn*dt
 const air=v.dot(f.up),side=v.dot(f.right)
 const flat=v.clone().addScaledVector(f.up,-air)
 const horizontal=flat.length()
 const dive=Math.max(0,trim),brake=Math.max(0,-trim)
 const speed=18+13*dive-13*brake
 const sink=5.1+8*dive-2.6*brake+Math.abs(g.bank)*2
 const beyond=Math.abs(f.x)-f.edge
 if(!g.side&&beyond>=-12){
  g.side=Math.sign(f.x)
  if(g.side*Math.sin(c.yaw)<0)g.side*=-1
 }
 const returning=g.side&&g.side*f.x<0
 const wind=g.side?smooth((beyond+13)/13):0
 const terminal=sink+Math.max(0,f.alt-280)*.07
 const ahead=bearing(f,c.yaw)
 // Body drag, with a steeper and faster head-down tuck on forward input.
 const fall=55+24*dive-10*brake
 let normal=-9.81*(1+air*Math.abs(air)/(fall*fall))
 const free=flat.clone().lerp(ahead.clone().multiplyScalar(7+5*brake),1-Math.exp(-dt*.28))
 if(suit){
  const forces=suitForces(horizontal,air,trim,g.bank)
  normal+=(-9.81+forces.vertical-normal)*suit
  const yaw=Math.atan2(side,flat.dot(f.forward))
  const error=c.yaw-yaw
  const course=yaw+Math.atan2(Math.sin(error),Math.cos(error))*(1-Math.exp(-dt*6))
  const forward=Math.max(0,horizontal+forces.forward*dt)
  free.lerp(bearing(f,course).multiplyScalar(forward),suit)
 }
 const drag=clamp(9.81*air*Math.abs(air)/(terminal*terminal),-72,72)
 normal+=(-9.81-drag-normal)*opening
 const target=flat.lerp(free,1-opening)
 target.lerp(ahead.multiplyScalar(speed),1-Math.exp(-dt*opening*2.95))
 if(wind){
  // A rising current keeps the pilot clear of the wider of the two
  // margins. Preserve more tangential speed with the suit spread.
  const cushion=clamp((43+30*suit-f.alt)*1.1,-terminal,22+10*suit)
  const bend=f.out?side*side/Math.max(12,f.alt+2.07):0
  normal+=((cushion-air)*3-bend-normal)*wind
  const angle=g.side*Math.PI/2-c.yaw
  if(!steer)c.yaw+=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-1,1)*wind*dt
  const flow=g.side*((returning?22:26)+suit*24)
  target.addScaledVector(f.right,wind*(flow-.84*target.dot(f.right))*(1-Math.exp(-dt*2.95)))
 }
 v.copy(target).addScaledVector(f.up,air+normal*dt)
 g.peak=Math.max(g.peak,v.length())
 g.pitch=ease(g.pitch,Math.atan2(-air,Math.max(4,horizontal)),4.6,dt)
 const next=p.clone().addScaledVector(v,dt),b=field(next,f.s)
 transport(f,b,dt)
 const over=Math.abs(b.x)<=b.edge
 const ground=over?world.roofs.sample(b.s,b.x):{h:0,id:-1}
 const deck=Math.max(ground.h,over&&Math.abs(b.x)>b.edge-6&&air<=0?1.34:0)
 const wall=over&&b.h<6&&ground.id<0&&obstructed(world,b.s,b.x)
 if(over&&(b.h<=deck||wall)){
  const facade=f.h<deck-.65||wall
  // A fast strike is a failed jump. Freeze just before contact so the
  // exact launch can be retried without replaying the drive or flight.
  const sideHit=facade&&horizontal>32
  const floorHit=(!facade||b.h<=0)&&(air < -13.8||horizontal>35)
  if(sideHit||floorHit){
   g.impact=sideHit?'Wall strike':g.pullTime===null?'No chute':'Hard landing'
   g.speed=v.length();g.dive=false
   return
  }
  if(facade){
   // Do not snap up a wall. Stop sideways travel and slide down it.
   const vertical=v.dot(f.up)
   v.copy(f.up).multiplyScalar(vertical)
   const slide=p.clone().addScaledVector(v,dt)
   const below=field(slide,f.s)
   const floor=world.roofs.sample(f.s,f.x)
   if(below.h<=floor.h){
    if(vertical < -13.8)g.impact=g.pullTime===null?'No chute':'Hard landing'
    else touchdown(c,world,f.s,f.x,floor)
    return
   }
   p.copy(slide);g.f=below;c.h=below.h
   g.clearance=below.h-floor.h;g.speed=v.length()
   return
  }
  touchdown(c,world,b.s,b.x,ground)
  return
 }
 if(Math.abs(b.s-f.s)>L/2)g.wraps++
 if(g.side&&Math.abs(b.x)<b.edge-13)g.side=0
 g.f=b;p.copy(next)
 Object.assign(c,{s:b.s,x:b.x,h:b.h})
 g.clearance=Math.max(0,b.alt-ground.h)
 g.speed=v.length()
}
export function glide(c,world,dt,steer=0,trim=0){
 if(!c.glide||c.glide.paused||c.glide.impact)return
 const n=Math.ceil(dt*Math.max(120,c.glide.v.length()*1.5))
 for(let i=0;i<n&&c.glide&&!c.glide.impact;i++)step(c,world,dt/n,clamp(steer,-1,1),clamp(trim,-1,1))
}

// A leap from deep inside a hotel needs a run-up. Scan along the chosen
// bearing, then leave the last few metres to the ballistic part of the jump.
export function leap(c,world){
 if(c.run){c.run=0;return}
 if(c.roof){
  const d=edgeDistance(c,world.roofs)
  if(d>10){c.run=d-9;return}
 }
 jump(c)
}
export function runUp(c,world,dt){
 const d=Math.min(c.run,dt*15),{s,x}=c
 walk(c,world,d*Math.cos(c.yaw),d*Math.sin(c.yaw))
 c.run=Math.max(0,c.run-d)
 if(c.glide||Math.hypot(s-c.s,x-c.x)<d*.5)c.run=0
 else if(!c.run)jump(c)
}
