import {depart,freeStep} from './space.js'
import {length as L,radius,frame,point,wrap,width} from './ribbon.js'

export const lane=3.85,halfDeck=2.22,runUp=117,span=62,arc=68
const rad=Math.PI/180
// Place the launchers in the inside lane. The two faces share a location
// but need separate lip angles because a real tangent leaves the ring.
// [inclination, heading, drive force per kg] describes the shape and motor
// of each fixed launcher. No target coordinates are read by the flight solver.
export const jumps=[
 ['mandalay','Mandalay Bay',510,1192,-171,143,1091,[55.694603,-27.316826,-19.623792],[37.09238,-14.633754,2.843529]],
 ['mgm','MGM Grand',1840,2365,329,90,1069,[36.666638,24.652778,-1.3839],[37.755269,33.226657,-9.785882]],
 ['bellagio','Bellagio',2950,3552,-342,129,1103,[50.169854,-43.37538,-30.897652],[29.808674,-27.442625,-18.086981]],
 ['caesars','Caesars Palace',3300,3955,-299,126,1104,[43.328043,-36.384396,-27.96671],[28.15464,-24.063916,-15.727267]],
 ['venetian','The Venetian',4080,4607,235,125,1108,[43.816904,22.827037,-12.752204],[36.753821,16.925868,-9.520381]],
 ['encore','Encore',4995,5565,174,192,1145,[60.486775,14.68694,-14.274617],[47.428079,6.575331,-4.848048]],
 ['resorts','Resorts World',5480,6036,-184,205,1146,[52.411682,-26.534725,-16.518902],[46.019182,-23.78754,-14.338055]],
 ['fontaine','Fontainebleau',6040,6619,117,224,1148,[60.56587,6.896935,-11.086247],[55.024255,-0.05109,-7.166124]],
 ['orbit','Twist jump',7610,0,0,0,-1,[47,-0.523375,21],[47,-14.318593,21]]
].map(([id,name,lip,s,x,h,roof,one,two])=>({id,name,lip,s,x,h,roof,angles:[one,two]}))
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
export function nextJump(s){
 const z=wrap(s),base=Math.round((s-z)/L)*L
 const next=jumps.find(j=>j.lip>=z)
 return {jump:next||jumps[0],base:next?base:base+L}
}
const curves=new Map()
const smooth=u=>u*u*(3-2*u)
function angles(r,u){
 const t=smooth(limit((u-.21)/.79,0,1))
 return {yaw:r.yaw*t,pitch:r.pitch*smooth(u),bank:-r.yaw*.55*4*t*(1-t)}
}
// Convert a displacement in the local orthonormal frame into map units.
// The outside stretches, and both local axes rotate as the sheet twists.
function move(p,forward,right,up){
 const q=p.s/(2*radius)-.18
 const ds=forward/(1+(p.x*Math.cos(q)-(2.07+p.h)*Math.sin(q))/radius)
 return {s:p.s+ds,x:p.x+right+(2.07+p.h)*ds/(2*radius),h:p.h+up-p.x*ds/(2*radius)}
}
export function kicker(jump,base){
 const lap=Math.abs(Math.round(base/L))%2
 const [pitch,yaw,motor]=jump.angles[lap]
 const r={jump,lip:base+jump.lip,base,pitch:pitch*rad,yaw:yaw*rad,motor}
 const key=[jump.lip,lap,pitch,yaw].join(',')
 if(!curves.has(key)){
  // Integrate a unit tangent by arc length, with zero curvature at
  // either end. The car and the draw mesh share these half-metre samples.
  let p={s:lap*L+jump.lip-span,x:lane,h:0}
  const path=[p]
  for(let i=0;i<arc*2;i++){
   const a=angles(r,(i+.5)/(arc*2))
   const step=.5*Math.cos(a.pitch)
   p=move(p,step*Math.cos(a.yaw),step*Math.sin(a.yaw),.5*Math.sin(a.pitch))
   path.push(p)
  }
  curves.set(key,path)
 }
 r.path=curves.get(key)
 r.offset=base-lap*L
 return r
}
export function deck(r,d,side=0){
 if(d<0)return {s:r.lip-span+d,x:lane+side,h:0,pitch:0,yaw:0,bank:0}
 const u=Math.min(d/arc,1),i=Math.min(Math.floor(d*2),r.path.length-2)
 const a=r.path[i],b=r.path[i+1],t=limit(2*d-i,0,1)
 const p={s:a.s+r.offset+(b.s-a.s)*t,x:a.x+(b.x-a.x)*t,h:a.h+(b.h-a.h)*t}
 const {yaw,pitch,bank}=angles(r,u)
 const x=side*Math.cos(bank),y=side*Math.sin(bank)
 return {...move(p,-x*Math.sin(yaw)-y*Math.sin(pitch)*Math.cos(yaw),
  x*Math.cos(yaw)-y*Math.sin(pitch)*Math.sin(yaw),y*Math.cos(pitch)),yaw,pitch,bank}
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
 const push=c.boosting?6.2:input.boost?0:2.5*(input.gas||0)
 const side=input.steer||0
 // A weak attraction to the twisted sheet, plus centreline attraction
 // and a radial pull. Tangential thrust and banking still change the arc.
 const r=Math.max(300,Math.hypot(p[0],p[2]))
 const inward=.78*dot(v,f.forward)**2/r
 const turn=side*11.6
 const drag=.0012*speed+.26*(input.brake||0)
 add(v,v,-dt*drag)
 add(v,f.origin,-dt*inward/radius)
 add(v,f.up,dt*(-g+push*.12-5.5*(input.brake||0)))
 add(v,f.right,dt*(Math.cos(c.a)*turn+Math.sin(c.a)*push-.0028*c.x))
 add(v,f.forward,dt*(Math.cos(c.a)*push-Math.sin(c.a)*turn))
 add(p,v,dt)
 const old=c.h
 project(c,p)
 c.vs=dot(v,f.forward);c.vx=dot(v,f.right);c.vh=(c.h-old)/dt
 const yaw=Math.atan2(c.vx,c.vs)
 c.a+=Math.atan2(Math.sin(yaw-c.a),Math.cos(yaw-c.a))
 c.pitch+=(Math.atan2(c.vh,Math.hypot(c.vs,c.vx))*.72-c.pitch)*dt*4
 c.roll+=(-side*.51-c.roll)*dt*4
 c.brake=!!input.brake
 air.peak=Math.max(air.peak,c.h);air.time+=dt;air.g=g
}

// Capture the motion as the front crosses the foot of a ramp. Never
// snap a car sideways to the centreline or turn it at takeoff.
export function onRamp(sim,before){
 const c=sim.car
 if(sim.route&&(c.s>sim.route.lip-span+1||c.s<sim.route.lip-runUp-5||Math.abs(c.x-lane)>halfDeck))sim.route=null
 if(Math.abs(c.x-lane)>halfDeck||c.skid||c.vs<=0||Math.cos(c.a)<.5)return
 const {jump,base}=nextJump(before),foot=base+jump.lip-span
 if(before>foot||c.s<foot)return
 const r=kicker(jump,base)
 c.ramp=sim.route=Object.assign(r,{d:c.s-foot,side:c.x-lane,speed:c.vs,slip:c.vx,squat:c.pitch,heading:Math.atan2(Math.sin(c.a),Math.cos(c.a)),roll:c.roll})
 sim.lastJump=null
}
export function climb(sim,input,dt){
 const c=sim.car,r=c.ramp,u=r.d/arc
 const powered=c.boosting&&!input.brake
 const throttle=input.brake?(r.speed>0?-24:-6)*input.brake:powered?26:13.3*(input.gas||0)
 // Motor strips act over the length of the deck. Gravity, rolling drag,
 // driver input and initial momentum all contribute to the launch speed.
 const gravity=4.65*Math.sin(c.pitch)
 const force=powered?r.motor*6*u*(1-u)*smooth(limit(r.speed/28,0,1)):0
 const accel=throttle*(1-.3*c.damage)+force-.00163*r.speed*Math.abs(r.speed)-gravity
 r.speed=limit(r.speed+accel*dt,-14,133)
 r.slip+=limit((input.steer||0)*11-r.slip,-23*dt,23*dt)
 const travel=Math.min(dt,r.speed>0?(arc-r.d)/r.speed:dt)
 r.d+=r.speed*travel;r.side+=r.slip*travel
 const p=deck(r,r.d,r.side)
 c.s=p.s;c.x=p.x;c.h=p.h
 const capture=smooth(limit(u*4,0,1))
 const drift=Math.atan2(r.slip,Math.max(1,r.speed*Math.cos(p.pitch)))
 c.a=p.yaw+r.heading*(1-capture)+drift*capture
 c.pitch=p.pitch+r.squat*(1-capture)
 c.roll=p.bank+r.roll*(1-capture);c.brake=!!input.brake
 const horizontal=r.speed*Math.cos(p.pitch)
 c.vs=horizontal*Math.cos(p.yaw)-r.slip*Math.sin(p.yaw)
 c.vx=horizontal*Math.sin(p.yaw)+r.slip*Math.cos(p.yaw)
 c.vh=r.speed*Math.sin(p.pitch);c.spin=0
 if(r.d<=0){
  c.h=c.pitch=c.vh=c.roll=0;c.ramp=sim.route=null
 }else if(r.d>=arc-1e-8||Math.abs(r.side)>halfDeck){
  const end=r.d>=arc-1e-8
  const speed=Math.hypot(c.vs,c.vx,c.vh)
  launch(c,speed,Math.atan2(c.vh,Math.hypot(c.vs,c.vx)),Math.atan2(c.vx,c.vs))
  if(end){sim.boost=1;sim.lock=false}
  if(dt>travel)fly(c,input,dt-travel)
  sim.events.push({type:'launch',speed})
 }
}
function settle(sim,ground,input,free=false){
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
 }else if(free||Math.abs(c.x)<=19.4||sim.streets?.road(c.s,c.x)){
  const v=Math.min(Math.hypot(c.vx,c.vs),115)
  c.vx=v*Math.sin(c.a);c.vs=v*Math.cos(c.a)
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
 const accel=input.brake?(speed>0?-26:-6)*input.brake:c.boosting?26:input.gas?11*input.gas:-Math.sign(speed)*Math.min(10,Math.abs(speed)/dt)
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
 if(c.space){
  const ground=freeStep(c,input,dt,roofs)
  if(ground)settle(sim,ground,input,true)
  return
 }
 const old=c.h
 fly(c,input,dt)
 if(Math.abs(c.x)>width(c.s,Math.sign(c.x))-7||c.h>460||input.pitch){
  depart(c)
  sim.route=null
  return
 }
 const ground=roofs.sample(c.s,c.x)
 if(c.h<=ground.h){
  // A side impact cannot promote the car to a roof above it.
  if(old<ground.h-1.05||c.vh>0){recover(sim);return}
  settle(sim,ground,input)
 }
}
