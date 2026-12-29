import {lane as rampLane,halfDeck,span,nextJump,deck,jumps,runUp,kicker,onRamp,climb,skyStep} from './flight.js'
import {depart,navigate} from './space.js'
import {length as L,width} from './ribbon.js'
// Road-space dynamics in metres, seconds, kilograms. s is continuous across
// the join. Fold into the two-lap frame only when drawing or leaving the car.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const sq=x=>x*x
const dot=(x,s,n)=>x*n.x+s*n.s
const arm=(r,n)=>r.s*n.x-r.x*n.s
const at=(x,s,n,d)=>({x:x+n.x*d,s:s+n.s*d})
const neg=n=>({x:-n.x,s:-n.s})
const along=(v,n)=>dot(v.x,v.s,n)
export const mph=v=>Math.round(Math.abs(v)*2.236936)
export const gear=v=>v<-.6?'R':1+[14,25,38,52,68,86,105].filter(a=>a<v).length

export function vehicle(s,x,type=0,angle=0){
 const mass=[1490,1570,2230,1280][type]
 const w=[1.02,.95,1,.88][type],l=[2.29,2.36,2.56,2.06][type]
 return {s,x,type,mass,w,l,h:0,vh:0,space:null,air:null,roof:null,ramp:null,wait:false,inertia:mass*(w*w+l*l)/3,a:angle,vx:0,vs:0,spin:0,
  dents:[],damage:0,front:0,rear:0,left:0,right:0,skid:0,steer:0,roll:0,pitch:0,brake:false}
}
function box(c){
 const u=Math.cos(c.a),v=Math.sin(c.a)
 const r={x:u,s:-v},f={x:v,s:u}
 const x=(c.right-c.left)*.5,s=(c.front-c.rear)*.5
 return {x:c.x-r.x*x-f.x*s,s:c.s-r.s*x-f.s*s,r,f,
  w:c.w-(c.left+c.right)*.5,l:c.l-(c.front+c.rear)*.5}
}
function radius(b,n){return b.w*Math.abs(along(n,b.r))+b.l*Math.abs(along(n,b.f))}
// Find a contact on the incident face. Clamp its tangent coordinate to
// the overlap so glancing contacts apply torque about the centre of mass.
function support(b,n,t,lo,hi){
 const x=along(n,b.r),s=along(n,b.f)
 const u=Math.abs(x)<.001?0:Math.sign(x)*b.w
 const v=Math.abs(s)<.001?0:Math.sign(s)*b.l
 const k=along(b,t)+u*along(b.r,t)+v*along(b.f,t)
 return clamp(k,lo,hi)
}
export function contact(a,b){
 if(Math.abs(a.s-b.s)>6||Math.abs(a.x-b.x)>6)return
 const A=box(a),B=box(b),dx=B.x-A.x,ds=B.s-A.s
 let depth=Infinity,n
 for(const axis of [A.r,A.f,B.r,B.f]){
  const d=dot(dx,ds,axis),gap=radius(A,axis)+radius(B,axis)-Math.abs(d)
  if(gap<=0)return
  if(gap<depth){depth=gap;n=d<0?neg(axis):axis}
 }
 const t={x:n.s,s:-n.x}
 const x=along(A,t),y=along(B,t),u=radius(A,t),v=radius(B,t)
 const lo=Math.max(x-u,y-v),hi=Math.min(x+u,y+v)
 const edge=Math.abs(along(n,A.r)*along(n,A.f))>.001?A:B
 const k=Math.abs(along(n,edge.r)*along(n,edge.f))<.001?(lo+hi)/2:
  support(edge,edge===A?n:neg(n),t,lo,hi)
 const d=along(A,n)+radius(A,n)-depth*.5
 return {n,depth,p:at(n.x*d,n.s*d,t,k)}
}
function speed(c,r,n){return dot(c.vx,c.vs,n)+arm(r,n)*c.spin}
function inv(c,r,n){return 1/c.mass+sq(arm(r,n))/c.inertia}
function kick(c,r,n,j){
 c.vx+=j*n.x/c.mass;c.vs+=j*n.s/c.mass
 c.spin=clamp(c.spin+j*arm(r,n)/c.inertia,-5.5,5.5)
}
function crush(c,r,n,delta){
 if(delta<1.6)return
 const {f,r:side}=box(c)
 const dx=along(n,side),ds=along(n,f)
 const x=clamp(along(r,side),-c.w,c.w),s=clamp(along(r,f),-c.l,c.l)
 // Plastic work increases with energy lost. Limit crush before the cabin.
 const depth=Math.min(1.05,.042*(delta-1.6))
 if(Math.abs(ds)>.71){
  const k=ds>0?'front':'rear'
  c[k]=Math.min(.85,c[k]+depth*(1-.64*Math.abs(x)/c.w))
 }else{
  const k=dx>0?'right':'left'
  c[k]=Math.min(.34,c[k]+.36*depth)
 }
 c.damage=Math.min(1,c.damage+.69*depth)
 c.dents.push({x,s,dx,ds,depth})
 if(c.dents.length>16)c.dents.splice(c.dents.findIndex(d=>d.depth===Math.min(...c.dents.map(h=>h.depth))),1)
 c.skid=Math.max(c.skid,clamp(delta*.052,.14,1.5))
}
export function resolve(a,b,{p,n,depth}){
 const ra={x:p.x-a.x,s:p.s-a.s},rb=b&&{x:p.x-b.x,s:p.s-b.s}
 const closing=d=>speed(a,ra,d)-(b?speed(b,rb,d):0)
 const inverse=d=>inv(a,ra,d)+(b?inv(b,rb,d):0)
 const impulse=(d,j)=>{kick(a,ra,d,-j);if(b)kick(b,rb,d,j)}
 const v=closing(n)
 let delta=0
 if(v>0){
  const j=v*(v>2?1.17:1)/inverse(n)
  impulse(n,j)
  const t={x:n.s,s:-n.x},friction=j*(b?.38:.19)
  impulse(t,clamp(closing(t)/inverse(t),-friction,friction))
  delta=j/a.mass
  crush(a,ra,n,delta)
  if(b)crush(b,rb,neg(n),j/b.mass)
 }
 const split=b?b.mass/(a.mass+b.mass):1
 const d=depth+.001
 a.x-=n.x*d*split;a.s-=n.s*d*split
 if(b){b.x+=n.x*d*(1-split);b.s+=n.s*d*(1-split)}
 return {p,n,v,delta}
}
export const STEP=1/120
const approach=(a,b,rate)=>a+(b-a)*(1-Math.exp(-rate*STEP))
const toward=(x,d)=>Math.sign(x)*Math.max(0,Math.abs(x)-d)
function advance(c){
 c.s+=c.vs*STEP;c.x+=c.vx*STEP;c.a+=c.spin*STEP
 if(c.skid>0){
  c.skid=Math.max(0,c.skid-STEP)
  c.spin*=.994
  c.vx=toward(c.vx,4.8*STEP);c.vs=toward(c.vs,4.8*STEP)
 }
}
export function longitudinal(c){
 return c.vs*Math.cos(c.a)+c.vx*Math.sin(c.a)
}
// Bicycle steering in the local road plane. Releasing the wheel straightens
// the tyres but preserves the direction of travel, even across the median.
function steerCar(c,input,streets){
 const {gas,brake,steer=0,boost}=input
 const v=longitudinal(c),abs=Math.abs(v)
 const slip=c.vx*Math.cos(c.a)-c.vs*Math.sin(c.a)
 const asphalt=Math.abs(c.x)<24||streets?.road(c.s,c.x,1)
 const grip=asphalt?24:10
 c.brake=!!brake
 c.steer=approach(c.steer,steer,steer?13:21)
 const yaw=Math.min(abs*.167,1.94,grip/Math.max(1,abs))
 c.spin=approach(c.spin,c.steer*Math.sign(v)*yaw,16)
 // Give the pedal more travel in narrow streets. Boost always has full power.
 const boulevard=clamp((25-Math.abs(c.x))/4,0,1)*Math.cos(c.a)**2
 const power=c.boosting?26:boost?13.3:7.6+5.7*boulevard
 const accel=brake?(v>0?-24:-6)*brake:power*(boost?1:gas||0)*(1-.3*c.damage)
 let speed=clamp(v+(accel-.00163*v*abs)*STEP,-14,122)
 if(!gas&&!boost&&!brake)speed=toward(speed,2.7*STEP)
 if(!asphalt)speed=toward(speed,STEP*(1+abs*.4))
 const a=c.a+c.spin*STEP,lateral=toward(slip,grip*STEP)
 c.vx=speed*Math.sin(a)+lateral*Math.cos(a)
 c.vs=speed*Math.cos(a)-lateral*Math.sin(a)
 c.roll=approach(c.roll,-v*c.spin*.0034,6)
 c.pitch=approach(c.pitch,accel*.0018,7)
}
function streetWall(c,streets){
 if(Math.abs(c.x)<20)return
 const b=box(c)
 let hit
 for(const d of [b.l-b.w,b.w-b.l,0]){
  const q=at(b.x,b.s,b.f,d),h=streets.obstacle(q.s,q.x,b.w,true)
  if(h&&(!hit||h.depth>hit.depth))hit={...h,p:at(q.x,q.s,h.n,b.w)}
 }
 if(hit)return resolve(c,null,hit)
}
function traffic(c,leader){
 if(c.dents.length){
  c.vx=toward(c.vx,7*STEP);c.vs=toward(c.vs,7*STEP)
  c.spin*=.975
  c.brake=true
  return
 }
 const v=c.vs*c.dir
 const gap=leader?Math.abs(leader.s-c.s)-leader.l-c.l:Infinity
 const target=leader?Math.min(c.cruise,Math.max(0,leader.vs*c.dir+(gap-8-.6*v)*.8)):c.cruise
 c.brake=target<v-2
 c.vs+=c.dir*clamp(target-v,-10*STEP,3*STEP)
 const line=c.lane+.28*Math.sin(c.id*4.27+c.s*.022)
 c.vx=approach(c.vx,(line-c.x)*2,5)
 c.spin*=.94
}
function wall(c){
 if(Math.abs(c.x)<17.5)return
 const b=box(c),n={x:Math.sign(c.x),s:0}
 const depth=b.x*n.x+radius(b,n)-20.52
 if(depth<=0)return
 const p={x:20.52*n.x,s:support(b,n,{x:0,s:1},-Infinity,Infinity)}
 return resolve(c,null,{p,n,depth})
}
// The raised sides and the back of a ramp are solid even if approached
// by reversing or sliding sideways. Use the road collision damage model.
function rampWall(c){
 if(Math.abs(c.x-rampLane)>halfDeck+3)return
 const {jump,base}=nextJump(c.s)
 const start=base+jump.lip-span
 // The rising approach is solid. The curved bridge is open underneath.
 const lip=start+22
 if(c.s<start||c.s>lip+3)return
 const b=box(c),dx=b.x-rampLane
 const side={x:dx>0?-1:1,s:0},back={x:0,s:-1}
 const edge=halfDeck+radius(b,side)-Math.abs(dx),end=lip+radius(b,back)-b.s
 if(edge<=0||end<=0)return
 if(deck(kicker(jump,base),c.s-start).h<.18)return
 const n=edge<end?side:back
 const t={x:n.s,s:-n.x}
 const k=support(b,n,t,-Infinity,Infinity)
 const d=along(b,n)+radius(b,n)
 return resolve(c,null,{n,depth:Math.min(edge,end),p:at(n.x*d,n.s*d,t,k)})
}
export function createRun(start=3280,seed=702,roofs=null,streets=null){
 const car=vehicle(start,11.25)
 const sim={car,streets,cars:[car],boost:1,peak:0,hits:0,time:0,events:[],moving:false,lock:false}
 let id=1,lag=0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function spawn(s,lane){
  const dir=Math.sign(lane),type=1+Math.floor(rand()*3)
  const c=vehicle(s,lane,type,dir===1?0:Math.PI)
  c.id=id++;c.paint=Math.floor(rand()*7)
  c.dir=dir;c.cruise=13+(20-Math.abs(lane))*.46+rand()*6
  c.lane=lane;c.vs=dir*c.cruise
  if(!roofs||lane!==rampLane)sim.cars.push(c)
 }
 const lanes=[-18.65,-14.95,-11.25,-7.55,-3.85,3.85,7.55,11.25,14.95]
 for(const x of lanes){
  for(let s=start+(x===11.25?154:14+rand()*91);s<start+470;s+=105+rand()*114)spawn(s,x)
  for(let s=start-56-rand()*76;s>start-175;s-=110+rand()*75)spawn(s,x)
 }
 // Stream overlapping windows around the field so even a breakaway
 // leader must contend with traffic beyond the player's draw distance.
 function raceTraffic(){
  const zones=[]
  for(const r of sim.contest.pack.filter(r=>r.finish===null).sort((a,b)=>a.car.s-b.car.s)){
   const s=r.car.s,last=zones.at(-1)
   if(last&&s-180<last.end)last.end=s+540
   else zones.push({start:s-180,end:s+540})
  }
  sim.cars=sim.cars.filter(c=>c===car||c.driver||
   !(c.clearAt<sim.time)&&zones.some(z=>c.s>z.start&&c.s<z.end))
  for(const {start,end} of zones)for(const lane of lanes){
   if(lane===rampLane)continue
   let first=Infinity,last=-Infinity
   for(const c of sim.cars)if(c.lane===lane&&c.s>start&&c.s<end){
    first=Math.min(first,c.s);last=Math.max(last,c.s)
   }
   if(last<end-200)spawn(end-100+rand()*84,lane)
   if(first>start+110)spawn(start+7+rand()*30,lane)
  }
 }
 function stream(){
  sim.cars=sim.cars.filter(c=>c===car||c.s>car.s-180&&c.s<car.s+540)
  for(const lane of lanes){
   if(roofs&&lane===rampLane)continue
   let first=Infinity,last=-Infinity
   for(const c of sim.cars)if(c.lane===lane){
    first=Math.min(first,c.s);last=Math.max(last,c.s)
   }
   if(last<car.s+295)spawn(car.s+390+rand()*98,lane)
   if(first>car.s-70)spawn(car.s-146-rand()*28,lane)
  }
 }
 function record(e,a,b){
  if(!e||e.delta<1.6)return
  const user=a===car||b===car
  if(user)sim.hits++
  if(sim.contest)for(const v of [a,b])if(v?.lane&&!v.clearAt)v.clearAt=sim.time+7
  if(user||Math.abs(car.s-e.p.s)<75)sim.events.push({...e,user,wall:!b,time:sim.time})
 }
 function step(input){
  if(sim.contest?.navigator)input=sim.contest.navigator()
  sim.time+=STEP
  const {cars}=sim
  if(sim.boost>.28)sim.lock=false
  const elevated=!!(car.air||car.roof||car.ramp)
  const before=car.s
  car.boosting=!car.wait&&!!input.boost&&!input.brake&&(!sim.lock||!!car.space)&&!car.skid
  sim.boost=car.space?1:clamp(sim.boost+STEP*(car.boosting?(car.air?-.1:-.19):.088),0,1)
  if(!sim.boost)sim.lock=true
  // Guided transfers use the same visible exhaust as manual thrust.
  if(car.space&&car.space.mode!=='free'&&!input.brake)car.boosting=true
  if(car.ramp)climb(sim,input,STEP)
  else if(elevated)skyStep(sim,input,STEP,roofs)
  else if(sim.contest&&sim.contest.you.held>sim.contest.time){car.boosting=false;car.vs=car.vx=car.spin=0}
  else if(!car.skid){
   // A light return to straight ahead makes small lane corrections
   // practical at race speed. Deliberate turns retain a free heading.
   if(sim.contest&&!input.steer&&Math.abs(car.x)<22&&car.vs>27){
    const angle=Math.atan2(Math.sin(car.a),Math.cos(car.a))
    if(Math.abs(angle)<.19)input={...input,steer:clamp(-angle*car.vs*.22,-1,1)}
   }
   steerCar(car,input,streets)
  }
  cars.sort((a,b)=>a.s-b.s)
  for(let i=0;i<cars.length;i++){
   const c=cars[i]
   if(c===car&&elevated)continue
   if(c.finished)continue
   if(c.driver)sim.contest.drive(c,cars)
   else if(c!==car&&!c.skid){
    let leader
    for(let k=i+c.dir;cars[k]&&Math.abs(cars[k].s-c.s)<70;k+=c.dir){
     const v=cars[k]
     if(!v.finished&&!v.air&&!v.roof&&v.h<1.6&&Math.abs(v.x-c.x)<2.05){leader=v;break}
    }
    traffic(c,leader)
   }
   advance(c)
   if(c===car&&roofs){
    onRamp(sim,before)
    // The luminous rim is a launch lip. Keep the walking boundary.
    if(!c.ramp&&Math.abs(c.x)>=width(c.s,Math.sign(c.x))-10)sim.depart()
   }
   if(!c.air&&!c.ramp){
    if(roofs)record(rampWall(c),c)
    record(streets&&(c===car||c.driver)?streetWall(c,streets):wall(c),c)
   }
  }
  for(let i=0;i<cars.length;i++){
   const a=cars[i]
   for(let k=i+1;k<cars.length;k++){
    const b=cars[k]
    if(b.s-a.s>10)break
    if(a.finished||b.finished||a.air||b.air||a.roof||b.roof||Math.abs(a.h-b.h)>1.6)continue
    const hit=contact(a,b)
    if(hit)record(resolve(a,b,hit),a,b)
   }
  }
  if(!car.air)car.travel=(car.travel||0)+STEP*longitudinal(car)
  if(sim.contest){
   sim.contest.step()
   // Traffic generation must not depend on display refresh rate.
   if(sim.moving&&sim.contest.ticks%12===0)raceTraffic()
  }
  sim.peak=Math.max(sim.peak,mph(Math.hypot(car.vs,car.vx,car.vh)))
 }
 sim.tick=(dt,input)=>{
  if(input.gas||input.brake||input.boost)sim.moving=true
  if(!sim.moving)return
  lag+=Math.min(.35,dt)
  while(lag>=STEP&&sim.moving){step(input);lag-=STEP}
  if(!sim.moving)lag=0
  if(!sim.contest)stream()
 }
 sim.depart=(mode='free',target)=>{
  const kick=!car.air&&!car.ramp
  depart(car,false,kick)
  navigate(car,mode,target,roofs)
  sim.boost=1;sim.lock=false;sim.moving=true
  sim.lastJump=sim.route=null
 }
 sim.repair=()=>{
  if(sim.contest)return sim.contest.recover()
  // Keep wrecks in the world and find space in the empty outer lane.
  let s=car.s
  while(sim.cars.some(c=>c!==car&&Math.abs(c.s-s)<10&&c.x>15.2))s+=10
  Object.assign(car,vehicle(s,18.65),{boosting:false})
  sim.boost=1;sim.moving=false;sim.lock=false;sim.events.length=0
  sim.route=sim.lastJump=null
 }
 sim.explore=(spot,lap=Math.floor(car.s/L))=>{
  sim.repair()
  Object.assign(car,spot,{s:spot.s+lap*L})
  sim.cars=[car]
  for(const x of lanes)if(x!==rampLane)spawn(car.s+90+rand()*148,x)
  stream();lag=0
 }
 sim.lineUp=(id,lap=Math.floor(car.s/L))=>{
  const jump=jumps.find(j=>j.id===id)||jumps[1]
  const base=lap*L
  sim.repair()
  sim.route=kicker(jump,base)
  car.s=sim.route.lip-runUp;car.x=rampLane
  sim.cars=[car]
  for(const x of lanes)if(x!==rampLane){
   spawn(car.s+28+rand()*52,x)
   spawn(car.s+143+rand()*93,x)
  }
  stream();lag=0
 }
 return sim
}
