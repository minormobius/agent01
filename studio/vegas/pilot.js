import {depart,navigate,freeStep,vertical} from './space.js'
import {length as L,width,wrap} from './ribbon.js'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const ease=(v,to,rate,dt)=>v+(to-v)*(1-Math.exp(-rate*dt))
export function helicopterRun(s,airfield,roofs){
 const pad=airfield.pads.find(([n])=>n===17)
 const c={s}
 function reset(){
  Object.assign(c,{space:null,x:pad[1],s:Math.floor(c.s/L)*L+pad[2],a:-1.12,h:.04,
   vs:0,vx:0,vh:0,turn:0,pitch:0,roll:0,grounded:true,tour:false,climb:0,time:0})
 }
 reset()
 function release(mode='free',target){
  depart(c,true,c.grounded)
  c.climb=0
  navigate(c,mode,target,roofs)
 }
 function step(input,dt){
  c.time+=dt
  if(c.space){
   const z=c.space
   // Holding the collective through the transition should keep lifting,
   // not start a loop. Subsequent presses pitch the nose in open space.
   if(!(input.lift>0))z.rising=false
   if(z.rising)z.v.addScaledVector(z.liftAxis,dt*108*input.lift)
   const ground=freeStep(c,{steer:input.yaw,pitch:z.rising?0:input.lift,boost:input.fast,
    gas:Math.max(0,input.move||0),brake:Math.max(0,-input.move||0)},dt,roofs)
   if(ground){
    c.vx=c.vh=c.vs=0;c.h=ground.h+.04
    c.grounded=true;c.climb=0;c.tour=false
   }
   return
  }
  if(input.move||input.yaw||input.lift||input.fast)c.tour=false
  const tour=c.tour
  let move=tour?1:input.move||0,lift=input.lift||0
  if((move||input.fast)&&c.grounded)c.climb=c.h+108
  if(lift||(!move&&!input.fast))c.climb=0
  if(tour)c.climb=194
  const auto=c.climb?clamp((c.climb-c.h)/22,-.7,1):0
  if(!tour&&c.climb&&Math.abs(c.climb-c.h)<.8)c.climb=0
  if(lift>0||auto>0)c.grounded=false
  const yaw=tour?clamp(wrapAngle(-Math.atan2(c.x,325)-c.a)*2,-1,1):input.yaw||0
  c.turn=ease(c.turn,c.grounded?0:yaw*1.15,4,dt)
  c.a+=c.turn*dt
  const cruise=tour?57:input.fast?92:44
  const throttle=input.fast&&!move?1:move
  const thrust=throttle*cruise*(c.grounded?0:clamp(c.h/44,.14,1))
  c.vs=ease(c.vs,thrust*Math.cos(c.a),1.68,dt)
  c.vx=ease(c.vx,thrust*Math.sin(c.a),1.68,dt)
  c.vh=ease(c.vh,(lift||auto)*27,3.5,dt)
  const pitch=lift*.52-throttle*(input.fast?.245:.14)
  c.pitch=ease(c.pitch,pitch*clamp(c.h/8,0,1),3.1,dt)
  c.roll=ease(c.roll,-c.turn*.32,4,dt)
  const s=c.s+c.vs*dt,edge=width(s,Math.sign(c.x))-11
  const x=c.x+c.vx*dt
  const ceiling=roofs.sample(s,x).h+.04
  const h=c.h+c.vh*dt
  // The collective can clear a wall. Horizontal thrust alone cannot.
  if(ceiling>c.h+.85){
   c.vx=c.vs=0;c.h=Math.max(c.h,h)
   if(!lift&&move)c.climb=Math.max(c.climb,ceiling+22)
   return
  }
  c.s=s;c.x=x;c.h=Math.max(ceiling,h)
  if(Math.abs(c.x)>edge||c.h>=380){
   release()
   if(lift>0){c.space.rising=true;c.space.liftAxis=vertical(c.space.q)}
   return
  }
  if(h<=ceiling&&c.vh<=0){
   c.vs=c.vx=c.vh=0;c.grounded=true;c.climb=0
  }
 }
 return {car:c,reset,depart:release,tick(dt,input){
  const n=Math.ceil(Math.min(dt,.35)*90)
  for(let i=0;i<n;i++){
   const flying=!c.grounded
   step(input,Math.min(dt,.35)/n)
   // Let the controller zero a latched throttle before another takeoff.
   if(flying&&c.grounded)break
  }
 },pad(){
  return airfield.pads.find(([,x,s])=>Math.hypot(c.x-x,wrap(c.s)-s)<5)?.[0]
 }}
}
