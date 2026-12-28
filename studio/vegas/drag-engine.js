import {STEP,vehicle,clamp} from './motor.js'
import {length as L,wrap} from './ribbon.js'

export const events=[
 {id:'quarter',title:'¼ mile',distance:402.336,detail:'402 m · Standing start'},
 {id:'lap',title:'One lap',distance:L,detail:'7.89 km · Finish on the opposite face'},
 {id:'loop',title:'Full loop',distance:2*L,detail:'15.78 km · Both faces, back to the start'}
]
export const course=id=>events.find(r=>r.id===id)||events[1]
export const grid=3510
export const mint=[.035,1.05,1.23]
export const stripe=(ai,lane)=>ai?7.55-lane*3.7:11.25+lane*3.7
export const formatTime=t=>{
 if(t===null)return '—'
 const ms=Math.round(t*1000)
 return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')
}
// Each side of the divider has its own pair of lanes. The two drivers use
// the same powertrain, mass, gear limits, boost duration and charge marks.
const limits=[0,16,30,44,57,70,122]
export const sweet=.73
export function tach(c){
 return clamp((c.vs-limits[c.gear-1])/(limits[c.gear]-limits[c.gear-1]),0,1)
}
function entrant(start,ai){
 const car=vehicle(start,stripe(ai,0))
 if(ai)car.livery=mint
 return Object.assign(car,{ai,lane:0,travel:0,gear:1,launch:null,falseStart:false,cut:0,kick:0,limiter:0,
  perfect:0,early:0,late:0,charged:true,burn:0,pads:0,next:0,peak:0,finish:null,split:null})
}
function upshift(c,result){
 c[result]++
 c.gear++;c.limiter=0
 c.cut=result==='perfect'?.055:result==='late'?.2:.29
 c.kick=result==='perfect'?.37:0
}
function boost(c){
 if(!c.charged||c.burn>0)return false
 c.burn=2.85;c.charged=false
 return true
}
// A lane command requests a new centre. Acceleration and damping limit the
// lateral transfer. Both cars stay on their own side of the drag course.
function integrate(c){
 const dt=STEP
 const error=stripe(c.ai,c.lane)-c.x
 const lateral=clamp(54*error-13*c.vx,-19,19)
 c.vx+=dt*lateral;c.x+=dt*c.vx
 c.a=Math.atan2(c.vx,Math.max(24,c.vs))
 c.roll=-lateral*.004
 c.steer=lateral*.018
 c.boosting=c.burn>0
 const pull=[0,15.8,15.4,14.8,14.3,13.9,13.65][c.gear]
 const thrust=c.cut>0?0:pull+(c.kick>0?5:0)+(c.boosting?15:0)
 const acc=thrust-.00155*c.vs*c.vs-.25
 c.pitch+=(clamp(acc*.002,-.032,.047)-c.pitch)*dt*13
 c.vs=clamp(c.vs+acc*dt,0,limits[c.gear])
 c.peak=Math.max(c.peak,c.vs)
 c.s+=c.vs*dt;c.travel+=c.vs*dt
 c.cut=Math.max(0,c.cut-dt);c.kick=Math.max(0,c.kick-dt);c.burn=Math.max(0,c.burn-dt)
}
export function dragRace(id='lap',base=0){
 const event=course(id),start=grid+(wrap(base,2*L)>=L?L:0),finish=start+event.distance
 const car=entrant(start,false),rival=entrant(start,true)
 const pads=[]
 for(let d=960,i=0;d<event.distance-180;d+=465,i++){
  pads.push({s:start+d,lane:[1,0,0,1,0,1,1,0,1,0,1,0,0][i%13]})
 }
 const sim={event,start,finish,car,rival,cars:[car,rival],pads,phase:'invite',time:-3,feedback:'',until:0,won:null}
 let lag=0,ticks=Math.round(sim.time/STEP)
 function say(message,duration=.82){
  sim.feedback=message;sim.until=sim.time+duration
 }
 function accept(){
  if(sim.phase==='invite')sim.phase='lights'
 }
 function press(){
  if(sim.phase==='lights'&&!car.falseStart){
   car.falseStart=true;car.launch=.82
   say('Jump start  ·  0.82 s delay',1.4-sim.time)
   return
  }
  if(sim.phase!=='running'||car.finish!==null)return
  if(car.launch===null){
   car.launch=sim.time
   say((sim.time<.22?'Quick launch':'Reaction')+'  ·  '+sim.time.toFixed(3)+' s')
  }else if((car.gear===6||car.cut<=0)&&car.launch<=sim.time){
   if(car.gear===6){
    if(boost(car))say('Boost',.5)
   }else if(tach(car)>=.18){
    const good=tach(car)>=sweet
    upshift(car,good?'perfect':'early')
    say(good?'Perfect shift':'Early shift',.64)
   }
  }
 }
 function change(lane){
  if(sim.phase==='running'&&car.finish===null&&pads.length)car.lane=lane>0?1:0
 }
 // Nova drives from her own tach and the upcoming pad. She never reads
 // the player's speed, clock, inputs or lead.
 function computer(c){
  if(c.gear<6){
   // One missed change into fourth gives a clean driver an opening.
   const shiftAt=[0,.91,.85,Infinity,.81,.87][c.gear]
   if(tach(c)>=shiftAt)upshift(c,'perfect')
  }else if(c.charged)boost(c)
  const pad=pads[c.next]
  if(pad&&pad.s-c.s<188)c.lane=c.next%5===3?1-pad.lane:pad.lane
 }
 function progress(c){
  if(c.finish!==null)return
  if(c.launch===null||sim.time<=c.launch)return
  if(c.ai)computer(c)
  if(c.gear<6&&tach(c)>=1){
   c.limiter+=STEP
   if(c.limiter>=.32){
    upshift(c,'late')
    if(!c.ai)say('Auto shift',.45)
   }
  }
  const before=c.s
  integrate(c)
  const pad=pads[c.next]
  if(pad&&c.s>=pad.s){
   c.next++
   if(Math.abs(c.x-stripe(c.ai,pad.lane))<=1.38){
    c.charged=true;c.pads++
    if(!c.ai)say('Boost charged')
   }else if(!c.ai)say('Missed strip')
  }
  // The race clock counts from green, including reaction time. Interpolate
  // within the crossing tick. The driver station never wraps mid-race.
  const stamp=at=>sim.time-STEP*(c.s-at)/(c.s-before)
  if(event.distance>L&&c.split===null&&c.s>=start+L){
   c.split=stamp(start+L)
   if(!c.ai)say('Other face  ·  '+formatTime(c.split),2.1)
  }
  if(c.s>=finish){
   c.finish=stamp(finish);c.s=finish
  }
 }
 function tick(dt){
  if(sim.phase==='invite'||sim.phase==='result')return
  lag+=Math.max(0,dt)
  while(lag+1e-10>=STEP){
   lag-=STEP
   sim.time=++ticks*STEP
   if(ticks===0){
    sim.phase='running'
    rival.launch=.275
   }
   if(ticks<=0)continue
   for(const c of sim.cars)progress(c)
   if(car.finish!==null||rival.finish!==null&&sim.time-rival.finish>12){
    sim.won=car.finish!==null&&(rival.finish===null||car.finish<rival.finish)
    sim.phase='result';break
   }
  }
 }
 return Object.assign(sim,{accept,press,change,tick})
}
