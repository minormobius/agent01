// The walker's h is the height of their feet, separate from camera height.
// Under canopy integrate in world metres, even between the two charts.
import {Vector3 as V,Matrix4,Quaternion} from './three.js'
import {length as L,wrap,width,point,frame} from './ribbon.js'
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
 }else v.copy(bearing(f,heading)).multiplyScalar(15).addScaledVector(f.up,10)
 c.roof=null;c.eye=1.76;c.yaw=heading;c.pitch=-.15
 c.glide={p,v,f,time:0,opening:0,turn:0,bank:0,look:0,tilt:0,side:0,wraps:0,
  first:false,dive:false,paused:false,clearance:f.alt,speed:v.length()}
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

function step(c,world,dt,steer,trim){
 const g=c.glide,{p,v,f}=g
 g.time+=dt
 const opening=g.opening=smooth((g.time-.32)/.8)
 g.turn=ease(g.turn,steer*1.27,4.1,dt)
 g.bank=ease(g.bank,-g.turn*.38,4.8,dt)
 c.yaw+=g.turn*dt
 const ahead=bearing(f,c.yaw)
 const air=v.dot(f.up),side=v.dot(f.right)
 const dive=Math.max(0,trim),brake=Math.max(0,-trim)
 const speed=18+13*dive-13*brake
 const sink=5.1+8*dive-2.6*brake+Math.abs(g.bank)*2
 const beyond=Math.abs(f.x)-f.edge
 if(!g.side&&beyond>=-6){
  g.side=Math.sign(f.x)
  if(g.side*Math.sin(c.yaw)<0)g.side*=-1
 }
 const returning=g.side&&g.side*f.x<0
 const wind=g.side?smooth((beyond+10)/10):0
 // In thin air above the ring, descend faster. Close to the glow a
 // rising current keeps the lines clear of the rim and carries the wing
 // over the unequal margins of both maps.
 const terminal=sink+Math.max(0,f.alt-280)*.07
 const q=Math.min(45,9.81*(air/terminal)**2)
 let lift=-9.81-(air<0?-q:q)*opening
 if(wind){
  const cushion=clamp((43-f.alt)*1.1,-terminal,22)
  const bend=f.out?side*side/Math.max(12,f.alt+2.07):0
  const normal=(cushion-air)*3-bend
  lift+=(normal-lift)*wind
 }
 const target=ahead.multiplyScalar(speed)
 if(wind){
  // A released canopy weathervanes into the current. This prevents
  // facing backwards and stalling where the flow fades on re-entry.
  const angle=g.side*Math.PI/2-c.yaw
  if(!steer)c.yaw+=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-1,1)*wind*dt
  const flow=g.side*(returning?22:26)
  target.addScaledVector(f.right,wind*(flow-.75*target.dot(f.right)))
 }
 const flat=v.clone().addScaledVector(f.up,-air)
 v.addScaledVector(f.up,lift*dt)
 v.addScaledVector(target.sub(flat),1-Math.exp(-dt*(.5+1.95*opening)))
 const next=p.clone().addScaledVector(v,dt),b=field(next,f.s)
 transport(f,b,dt)
 const over=Math.abs(b.x)<=b.edge
 const ground=over?world.roofs.sample(b.s,b.x):{h:0,id:-1}
 const deck=Math.max(ground.h,over&&Math.abs(b.x)>b.edge-6&&air<=0?1.34:0)
 const wall=over&&b.h<6&&ground.id<0&&obstructed(world,b.s,b.x)
 if(over&&(b.h<=deck||wall)){
  if(f.h<deck-.65||wall){
   // Do not snap up a wall. Stop sideways travel and slide down it.
   const vertical=v.dot(f.up)
   v.copy(f.up).multiplyScalar(vertical)
   const slide=p.clone().addScaledVector(v,dt)
   const below=field(slide,f.s)
   const floor=world.roofs.sample(f.s,f.x)
   if(below.h<=floor.h){touchdown(c,world,f.s,f.x,floor);return}
   p.copy(slide);g.f=below;c.h=below.h
   g.clearance=below.h-floor.h;g.speed=v.length()
   return
  }
  touchdown(c,world,b.s,b.x,ground)
  return
 }
 if(Math.abs(b.s-f.s)>L/2)g.wraps++
 if(g.side&&Math.abs(b.x)<b.edge-10)g.side=0
 g.f=b;p.copy(next)
 Object.assign(c,{s:b.s,x:b.x,h:b.h})
 g.clearance=Math.max(0,b.alt-ground.h)
 g.speed=v.length()
}
export function glide(c,world,dt,steer=0,trim=0){
 if(!c.glide||c.glide.paused)return
 const n=Math.ceil(dt*Math.max(120,c.glide.v.length()*1.5))
 for(let i=0;i<n&&c.glide;i++)step(c,world,dt/n,clamp(steer,-1,1),clamp(trim,-1,1))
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
