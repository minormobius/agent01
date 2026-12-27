import {length as L,radius,frame,point,wrap,width} from './ribbon.js'

export const lane=3.85,halfDeck=2.22,runUp=91,span=36,rise=16
const rad=Math.PI/180
// Place the launchers in the inside lane. The two faces share a location
// but need separate lip angles because a real tangent leaves the ring.
// [inclination, heading, speed multiplier] describes the shape and kick
// of each fixed launcher. No target coordinates are read by the flight solver.
export const jumps=[
 ['mandalay','Mandalay Bay',510,1192,-171,143,1091,[56.859,-28.036,.814066],[37.381,-14.972,1.161600]],
 ['mgm','MGM Grand',1840,2365,329,90,1069,[43.338,25.498,.966191],[37.645,34.329,.997489]],
 ['bellagio','Bellagio',3200,3552,-342,129,1103,[70.52,-56.827,.462163],[52.194,-41.319,.546433]],
 ['caesars','Caesars Palace',3425,3955,-299,126,1104,[48.252,-41.437,.580611],[45.648,-29.207,.635806]],
 ['venetian','The Venetian',4080,4607,235,125,1108,[44.426,23.791,.940525],[37.074,17.387,.987399]],
 ['encore','Encore',4995,5565,174,192,1145,[57.888,15.468,.961677],[48.385,6.721,1.046597]],
 ['resorts','Resorts World',5480,6036,-184,205,1146,[57.358,-27.951,.835132],[50.092,-24.532,.875287]],
 ['fontaine','Fontainebleau',6040,6619,117,224,1148,[61.967,7.245,.959654],[56.361,-.049,1.010647]],
 ['orbit','Twist jump',7610,0,0,0,-1,[49,-.801,1.351493],[49,-14.5937,1.351493]]
].map(([id,name,lip,s,x,h,roof,one,two])=>({id,name,lip,s,x,h,roof,angles:[one,two]}))
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
export function nextJump(s){
 const z=wrap(s),base=Math.round((s-z)/L)*L
 const next=jumps.find(j=>j.lip>=z)
 return {jump:next||jumps[0],base:next?base:base+L}
}
export function kicker(jump,base){
 const [pitch,yaw,gain]=jump.angles[Math.abs(Math.round(base/L))%2]
 return {jump,lip:base+jump.lip,base,pitch:pitch*rad,yaw:yaw*rad,gain}
}
export function deck(u,pitch){
 const exponent=span*Math.tan(pitch)/rise
 return {h:rise*u**exponent,pitch:Math.atan(exponent*rise/span*u**(exponent-1))}
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const add=(a,b,k)=>{for(let i=0;i<3;i++)a[i]+=k*b[i]}
export function launch(c,speed,pitch,yaw){
 const f=frame(c.s),v=[0,0,0]
 add(v,f.forward,speed*Math.cos(pitch)*Math.cos(yaw))
 add(v,f.right,speed*Math.cos(pitch)*Math.sin(yaw))
 add(v,f.up,speed*Math.sin(pitch))
 c.air={v,p:point(c.s,c.x,c.h+2.07),peak:c.h,time:0}
 c.a=yaw;c.pitch=pitch;c.vh=speed*Math.sin(pitch)
 c.vs=dot(v,f.forward);c.vx=dot(v,f.right)
 c.spin=0;c.roll=0;c.brake=false;c.roof=null;c.ramp=null
}
// Position and momentum are integrated in Cartesian world space. Recover
// continuous s using the closest winding, even on a 2π crossing.
function project(c,p){
 const a=Math.atan2(-p[2],p[0])
 c.s+=wrap(a*radius-c.s+L/2)-L/2
 const q=c.s/(2*radius)-.18,dr=Math.hypot(p[0],p[2])-radius
 c.x=dr*Math.cos(q)+p[1]*Math.sin(q)
 c.h=p[1]*Math.cos(q)-dr*Math.sin(q)-2.07
}
export function fly(c,input,dt){
 const {air}=c,{v,p}=air
 const f=frame(c.s),angle=c.s/radius
 const g=4.65+.62*Math.cos(angle)+.36*Math.sin(2*angle)
 const speed=Math.hypot(...v)
 const push=c.boosting?6.2:0
 const side=input.steer||0
 // A weak attraction to the twisted sheet, plus centreline attraction
 // and a radial pull. Tangential thrust and banking still change the arc.
 const r=Math.max(300,Math.hypot(p[0],p[2]))
 const inward=.78*dot(v,f.forward)**2/r
 const turn=side*11.6
 const drag=.0012*speed+(input.brake?.26:0)
 add(v,v,-dt*drag)
 add(v,f.origin,-dt*inward/radius)
 add(v,f.up,dt*(-g+push*.12-(input.brake?5.5:0)))
 add(v,f.right,dt*(Math.cos(c.a)*turn+Math.sin(c.a)*push-.0028*c.x))
 add(v,f.forward,dt*(Math.cos(c.a)*push-Math.sin(c.a)*turn))
 add(p,v,dt)
 const old=c.h
 project(c,p)
 c.vs=dot(v,f.forward);c.vx=dot(v,f.right);c.vh=(c.h-old)/dt
 c.a=Math.atan2(c.vx,c.vs)
 c.pitch+=(Math.atan2(c.vh,Math.hypot(c.vs,c.vx))*.72-c.pitch)*dt*4
 c.roll+=(-side*.51-c.roll)*dt*4
 c.brake=!!input.brake
 air.peak=Math.max(air.peak,c.h);air.time+=dt;air.g=g
}

// The powered deck trades road speed for climbing speed and directs the
// car off the lip. Crossing the launch lane halfway up cannot lift a car.
export function onRamp(sim,before,dt){
 const c=sim.car
 if(!c.ramp){
  if(sim.route&&(c.s>sim.route.lip-span+1||c.s<sim.route.lip-runUp-5||Math.abs(c.x-lane)>halfDeck))sim.route=null
  if(Math.abs(c.x-lane)>halfDeck||c.skid||c.vs<=0)return
  const {jump,base}=nextJump(before)
  if(before>base+jump.lip-span||c.s<base+jump.lip-span)return
  c.ramp=kicker(jump,base)
  sim.route=c.ramp;sim.lastJump=null
 }
 const r=c.ramp
 const u=limit((c.s-r.lip+span)/span,0,1)
 const d=deck(u,r.pitch)
 if(c.s<r.lip-span){
  c.h=c.pitch=0;c.ramp=sim.route=null
  return
 }
 c.h=d.h;c.pitch=d.pitch
 if(Math.abs(c.x-lane)>halfDeck){
  launch(c,c.vs,c.pitch,c.a)
  return
 }
 if(c.s>=r.lip){
  const angle=r.yaw+limit(c.a,-.36,.36)
  const speed=c.vs
  const strong=speed>=29
  c.s=r.lip
  launch(c,speed*(strong?r.gain:1),r.pitch,strong?angle:c.a)
  sim.boost=1;sim.lock=false
  sim.events.push({type:'launch',speed})
 }else{
  c.s-=c.vs*dt*(1-Math.cos(c.pitch))
  c.vs-=Math.sin(c.pitch)*4.65*dt
 }
}
function settle(sim,ground,input){
 const c=sim.car,{air}=c
 const target=sim.route?.jump
 sim.lastJump={at:sim.time,time:air.time,peak:air.peak,impact:Math.abs(c.vh),id:ground.id,
  success:ground.id>=0&&target?.roof===ground.id}
 c.air=null;c.vh=0;c.h=ground.h;c.roll=0;c.pitch=0;c.spin=0
 c.boosting=false
 if(ground.id>=0){
  c.roof=ground
  c.wait=!!(input.gas||input.brake||input.boost)
  c.vs=c.vx=c.roofSpeed=0
  c.brake=true
  sim.events.push({type:'land',...sim.lastJump})
 }else if(Math.abs(c.x)<=19.4){
  c.vx=limit(c.vx,-8,8);c.vs=limit(c.vs,-14,115)
  c.skid=.26;c.h=0;sim.route=null
  sim.events.push({type:'road',...sim.lastJump})
 }else recover(sim)
}
function recover(sim){
 sim.repair()
 sim.events.push({type:'recover'})
}
function rooftop(sim,input,dt,roofs){
 const c=sim.car
 if(c.wait){
  if(!input.gas&&!input.brake&&!input.boost)c.wait=false
  return
 }
 c.a+=(input.steer||0)*1.97*dt
 c.brake=!!input.brake
 const speed=c.roofSpeed
 const accel=input.brake?(speed>0?-26:-6):c.boosting?26:input.gas?11:-Math.sign(speed)*Math.min(10,Math.abs(speed)/dt)
 c.roofSpeed=limit(speed+dt*accel,-7,50)
 if(!c.roofSpeed)return
 c.vs=c.roofSpeed*Math.cos(c.a);c.vx=c.roofSpeed*Math.sin(c.a)
 const s=c.s+dt*c.vs,x=c.x+dt*c.vx
 const next=roofs.sample(s,x)
 if(next.h>c.h+1.1){c.vs=c.vx=c.roofSpeed=0;return}
 c.s=s;c.x=x
 if(next.h<c.h-1.1){
  const back=c.roofSpeed<0?Math.PI:0
  launch(c,Math.abs(c.roofSpeed),c.boosting?.36:0,c.a+back)
 }else{c.h=next.h;c.roof=next}
}
export function skyStep(sim,input,dt,roofs){
 const c=sim.car
 if(c.roof){rooftop(sim,input,dt,roofs);return}
 const old=c.h
 fly(c,input,dt)
 if(Math.abs(c.x)>width(c.s,Math.sign(c.x))-3||c.h>780||c.air.time>43){recover(sim);return}
 const ground=roofs.sample(c.s,c.x)
 if(c.h<=ground.h){
  // A side impact cannot promote the car to a roof above it.
  if(old<ground.h-1.05||c.vh>0){recover(sim);return}
  settle(sim,ground,input)
 }
}
