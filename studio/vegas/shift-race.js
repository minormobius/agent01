import {clamp} from './motor.js'
import {length as L} from './ribbon.js'

// Sample at exact physics ticks, plus gate crossings, repairs and the finish.
// Keep the actual time axis even when thinning a very long run.
export function recorder(event){
 const {you}=event,points=[],splits=[]
 let stride=12,reset=0
 function sample(){
  const c=you.car,gate=you.next>splits.length
  if(gate)splits.push(you.at)
  if(!gate&&event.ticks%stride&&reset===you.reset)return
  const jump=reset!==you.reset
  points.push([you.finish??Math.max(0,event.time),c.s,c.x,c.h,c.a,c.damage,+(jump||gate),c.pitch,c.roll])
  reset=you.reset
  if(points.length>3000){
   stride*=2
   const kept=points.filter((p,i)=>i%2===0||p[6])
   points.splice(0,points.length,...kept)
  }
 }
 sample()
 return {sample,points,splits}
}
export function echoAt(points,time){
 let lo=0,hi=points.length-1
 while(lo+1<hi){
  const mid=(lo+hi)>>1
  if(points[mid][0]<=time)lo=mid
  else hi=mid
 }
 const a=points[lo],b=points[hi]
 let q=clamp((time-a[0])/Math.max(.00001,b[0]-a[0]),0,1)
 if(q<1&&b[6]&&Math.hypot(a[1]-b[1],a[2]-b[2])>30)q=0
 const get=i=>a[i]+(b[i]-a[i])*q
 const da=b[4]-a[4]
 return {s:get(1)+L,x:get(2),h:get(3),a:a[4]+Math.atan2(Math.sin(da),Math.cos(da))*q,damage:get(5),pitch:get(7),roll:get(8)}
}
// Optional navigator controls the same steering, pedals and boost as the player.
export function copilot(event,cut=false){
 const {plan,you}=event,car=you.car
 const path=cut?[...plan.route.slice(0,11),...plan.cut,plan.route.at(-1)]:plan.route
 let i=1,last=0
 return ()=>{
  if(plan.id==='street'){
   const ticks=event.ticks
   return {boost:true,steer:+(ticks>=244&&ticks<304)}
  }
  if(plan.id==='sky')return {boost:true}
  if(last!==you.reset){
   last=you.reset;i=1
   let best=Infinity
   for(let j=1;j<path.length;j++){
    const d=Math.hypot(path[j].s-car.s,path[j].x-car.x)
    if(d<best){i=j;best=d}
   }
  }
  const v=Math.hypot(car.vx,car.vs)
  while(true){
   const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.s-a.s,len=Math.hypot(dx,dz)
   const left=((b.x-car.x)*dx+(b.s-car.s)*dz)/len
   if(i+1<path.length&&left<clamp(v*.33,3,6)){i++;continue}
   const d=clamp(left-v*.4-2,0,len)
   const delta=Math.atan2(b.x-d*dx/len-car.x,b.s-d*dz/len-car.s)-car.a
   const angle=Math.atan2(Math.sin(delta),Math.cos(delta))
   const target=Math.min(i===1?46:30,Math.sqrt(81+Math.max(0,(left-2)*33)))
   return {steer:clamp((angle-.11*car.spin)*3.1,-1,1),gas:+(v<target),brake:+(v>target+1)}
  }
 }
}
