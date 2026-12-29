// Course coordinates are unfolded metres. A gate is a vertical cylinder
// on one winding of the ribbon. The guide line only steers computer cars.
import {length as L,wrap} from './ribbon.js'
import {vehicle,clamp,STEP} from './motor.js'

export const crew=[
 ['You','#ffca57'],['Nova','#56ecff'],['Vega','#ff4976'],['Delta','#71ff93'],['Lucid','#cd84ff'],['Ace','#f4f8ff']
]
const laps=[
 [108,'Welcome sign'],[735,'Dewey'],[1300,'Mandalay Bay'],[1990,'Excalibur'],[2515,'MGM Road'],
 [3150,'Harmon'],[3718,'Flamingo'],[4320,'The Venetian'],[4985,'Sands'],[5630,'Encore'],
 [6270,'Circus Circus'],[6760,'Fontainebleau'],[7170,'North Strip'],[7530,'Twist ramp']
]
function strip(end){
 return Array.from({length:3},(_,i)=>laps.map(([s,name])=>[7,s+i*L,35,name])).flat()
  .filter(([,s])=>s>6380&&s<end-210).concat([[7,end,31,'Finish']])
}
const alley=[[11,3100],[11,3560],[13,3599],[19,3608],[29,3609],[148,3611],[168,3616],[188,3634],[190,3640],[192,3705],[200,3719],[212,3722],[426,3720],[445,3726],[450,3739],[449,3846],[443,3857],[433,3859],[393,3858],[391,3860],[390,3998]]
const skyline=[[4,1723],[12,2160],[14,2194],[22,2205],[35,2207],[471,2207],[485,2214],[484,2230],[485,2400]]
export const courses=[
 {id:'street',name:'Strip Rush',detail:'3.1 km · Across the twist',tip:'Dodge traffic through the twist. Stay right to pass the ramps.',route:[[11,6356],[11,9506]],gates:strip(9456)},
 {id:'alley',name:'Alley Cat',detail:'Mid Strip · Tight turns',tip:'Brake for Center Strip Drive. Cut through the alley off Flamingo to beat the pack.',route:alley,
  cut:[[288,3721],[377,3721],[392,3733],[391,3858]],
  gates:[[8,3420,34,'Paris'],[171,3666,29,'Horseshoe'],[294,3725,30,'East Flamingo'],[406,3858,21,'Service road'],[390,3990,16,'High Roller']]},
 {id:'sky',name:'Air Mail',detail:'MGM Grand · Ramp or road',tip:'Hold boost from green to fly over MGM. Or dodge the ramp, then turn right on Tropicana.',route:skyline,
  cut:[[3.85,1723],[3.85,1778],[21,1855],[90,1988],[185,2145],[266,2270],[329,2365]],
  gates:[[16,1870,36,'Takeoff'],[190,2192,49,'Tropicana'],[301,2238,53,'MGM Grand'],[407,2420,96,'Sky finish']]},
 {id:'both',name:'Infinity',detail:'15.78 km · Both faces',tip:'One continuous run. Pass the Welcome sign twice and finish back on the starting grid.',route:[[11,6356],[11,6356+2*L+55]],gates:strip(6356+2*L)}
]
export const isStreet=id=>courses.some(q=>q.id===id)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s)
export function coursePlan(id,base=0){
 const course=courses.find(q=>q.id===id)||courses[0]
 const offset=wrap(base,2*L)>=L?L:0
 const path=points=>points.map(([x,s])=>({x,s:s+offset}))
 const route=path(course.route),cut=path(course.cut||[])
 const gates=course.gates.map(([x,s,r,name],i)=>({x,s:s+offset,r,name,i}))
 return {...course,route,cut,gates,start:route[0].s,offset}
}
// Find the first point of entry in this physics step. A fast airborne
// crossing and a shallow graze on the ground use the same test.
export function crossing(from,to,g){
 const x=from.x-g.x,s=from.s-g.s,dx=to.x-from.x,ds=to.s-from.s
 const c=x*x+s*s-g.r*g.r
 if(c<=0)return 0
 const a=dx*dx+ds*ds,b=x*dx+s*ds,h=b*b-a*c
 if(!a||h<0||b>=0)return null
 const t=(-b-Math.sqrt(h))/a
 return t<=1?t:null
}
function pathAt(path,p,low=0,high=path.length-1){
 let d=Infinity,near
 for(let i=low;i<high;i++){
  const a=path[i],b=path[i+1],x=b.x-a.x,s=b.s-a.s
  const len=Math.hypot(x,s)
  const u=clamp(((p.x-a.x)*x+(p.s-a.s)*s)/(len*len),0,1)
  const point={x:a.x+x*u,s:a.s+s*u}
  const gap=dist(point,p)
  if(gap<d){d=gap;near={...point,gap,i,left:len*(1-u),a:Math.atan2(x,s)}}
 }
 return near
}
export function direction(plan,c,index){
 const gate=plan.gates[index]
 if(!gate)return null
 const useCut=plan.id==='alley'&&index===3&&c.x>295&&c.x<414
 const route=useCut?plan.cut:plan.route,near=pathAt(route,c)
 const goal=pathAt(route,gate)
 let turn=null,range=near.left
 if(near.gap<27&&near.i<=goal.i){
  for(let i=near.i+1;i<=goal.i;i++){
   const a=route[i],b=route[i+1]
   const delta=Math.atan2(b.x-a.x,b.s-a.s)-near.a
   if(Math.abs(Math.sin(delta))>.56){
    turn=Math.sin(delta)>0?'Right':'Left'
    break
   }
   range+=dist(a,b)
  }
 }
 const angle=Math.atan2(gate.x-c.x,gate.s-c.s)-c.a
 return {gate,angle,distance:dist(c,gate),turn,range,useCut}
}

function shift(p,a,d){return {x:p.x+d*Math.sin(a),s:p.s+d*Math.cos(a)}}
const lanes=[11.25,14.95,7.55,18.65,11.25,14.95]
function racer(plan,car,index){
 const front=plan.id==='sky' ? .42 : 1
 const x=index===0&&plan.id==='sky'?3.85:lanes[index]
 const s=plan.start+(index===0?0:index<=3?(12-index*2)*front:-(index-3)*7)
 Object.assign(car,vehicle(s,x),{travel:0,boosting:false})
 if(index){
  const hex=crew[index][1]
  car.livery=[1,3,5].map(i=>(parseInt(hex.slice(i,i+2),16)/255)**2.2*1.25)
 }
 const path=plan.route.map((p,i)=>i===0?{x,s}:p)
 return {car,index,path,goal:1,lane:x,speed:[0,78,67,73,61,70][index],next:0,at:0,finish:null,
  previous:{x,s},safe:{x,s,a:0},held:0,jam:0,last:Infinity,think:0,reset:0}
}
function chooseLane(driver,cars){
 const c=driver.car
 let best=-Infinity
 for(const x of [7.55,11.25,14.95,18.65]){
  let score=124-5*Math.abs(c.x-x)
  for(const v of cars){
   if(v.finished||v===c||Math.abs(v.x-x)>2.6||v.air||v.roof)continue
   const gap=v.s-c.s
   if(gap< -12||gap>155)continue
   const catchUp=Math.max(0,c.vs-v.vs)
   score=Math.min(score,gap-catchUp*.6-(gap<6?120:0))
  }
  if(score>best){best=score;driver.lane=x}
 }
}
// Computer drivers look ahead, change lanes and brake into bends. Feed
// accelerations into the ordinary integrator so impacts can turn or stop
// them. The lane target never changes the car's position directly.
function steer(driver,cars,time){
 const c=driver.car,path=driver.path
 if(c.skid||driver.finish!==null)return
 if(time<driver.index*.097||time<driver.held){c.vx=c.vs=c.spin=0;return}
 const end=path.length-1
 let near=pathAt(path,c,driver.goal-1,driver.goal)
 while(driver.goal<end&&near.left<Math.max(2,Math.min(7,c.vs*.2))){
  driver.goal++
  near=pathAt(path,c,driver.goal-1,driver.goal)
  driver.last=Infinity;driver.jam=0
 }
 if(near.left<driver.last-.6){driver.last=near.left;driver.jam=0}
 else driver.jam+=STEP
 const open=driver.goal===1&&(end===1||near.left>74)
 const v=Math.hypot(c.vx,c.vs)
 let target=driver.speed
 if(end>1){
  const city=driver.goal===1?14:9
  target=Math.min(driver.goal===1?driver.speed:25+driver.index,Math.sqrt(city*city+31*near.left))
 }
 if(open&&time>=driver.think){
  driver.think=time+.32
  chooseLane(driver,cars)
 }
 let dest=shift(near,near.a,clamp(v*.35+2,3,near.left+1))
 if(open)dest.x=driver.lane
 else if(driver.goal===1)dest.x=path[1].x
 const angle=Math.atan2(dest.x-c.x,dest.s-c.s)
 const heading=Math.atan2(Math.sin(angle-c.a),Math.cos(angle-c.a))
 const forward=Math.cos(c.a),side=Math.sin(c.a)
 for(const other of cars){
  if(other.finished||other===c||other.air||other.roof||Math.abs(other.s-c.s)>120)continue
  const dx=other.x-c.x,ds=other.s-c.s,gap=side*dx+forward*ds
  if(gap<=0||gap>105||Math.abs(forward*dx-side*ds)>2.22)continue
  const ahead=other.vx*side+other.vs*forward
  target=Math.min(target,Math.max(0,ahead+(gap-7-v*.18)*1.35))
 }
 c.boosting=target-v>14&&time%12<3.8
 const dv=clamp(target-v,-24*STEP,(c.boosting?18:11)*STEP*(1-c.damage*.32))
 const yaw=clamp(heading*6,-2.3,2.3)
 const rate=clamp(yaw,-36/Math.max(1,v),36/Math.max(1,v))
 c.spin=rate;c.steer=clamp(rate,-1,1)
 const a=c.a+rate*STEP
 c.vs=Math.cos(a)*(v+dv);c.vx=Math.sin(a)*(v+dv);c.travel+=v*STEP
 c.brake=dv<-.05;c.roll=-rate*v*.0026
}

export function streetRace(sim,id,base=sim.car.s,story=null){
 const plan=coursePlan(id,base),{gates}=plan
 if(story==='echo'){
  plan.gates.splice(0,plan.gates.length-1)
  gates[0].i=0;gates[0].name='Payout booth'
  plan.name='Double Entry'
 }
 sim.explore({s:plan.start,x:11.25,a:0},0)
 for(const c of sim.cars)if(c.s>plan.start)c.s+=97
 const pack=(story==='freight'?[crew[0]]:crew).map((_,i)=>racer(plan,i?vehicle(0,0):sim.car,i)),you=pack[0]
 for(const r of pack.slice(1)){
  r.car.driver=r.index;sim.cars.push(r.car)
 }
 const race={plan,pack,you,phase:'invite',time:-3,ticks:0,notice:'',until:0,place:1}
 function say(message,t=1.5){race.notice=message;race.until=race.time+t}
 function rank(){
  const metric=r=>r.finish===null?dist(r.car,gates[r.next]):r.finish
  return pack.slice().sort((a,b)=>b.next-a.next||metric(a)-metric(b)||a.index-b.index)
 }
 function reset(r,p){
  const c=r.car
  const ok=q=>!sim.streets?.obstacle(q.s,q.x,1.4)&&!sim.streets?.solid(q.s,q.x)&&
   !sim.cars.some(v=>!v.finished&&v!==c&&Math.abs(v.s-q.s)<5.5&&Math.abs(v.x-q.x)<2.5)
  let spot=p
  for(let k=0;k<12&&!ok(spot);k++)spot=shift(p,p.a,-6*(k+1))
  if(!ok(spot))return false
  Object.assign(c,vehicle(spot.s,spot.x,0,p.a),{boosting:false})
  r.previous={...spot};r.held=race.time+1.8;r.reset++;r.jam=0;r.last=Infinity
  if(r===you){
   sim.route=sim.lastJump=null;sim.lock=false;sim.boost=1
   say('Recovered  ·  1.8 s delay',1.8)
  }
  return true
 }
 function recover(){
  if(race.phase!=='running'||race.time<you.held)return
  reset(you,you.safe)
 }
 function checkpoint(r){
  const c=r.car,g=gates[r.next]
  if(!g)return
  const t=!c.space&&c.h>=-1&&c.h<340&&dist(r.previous,c)<6?crossing(r.previous,c,g):null
  if(t!==null){
   r.next++;r.at=race.time-(1-t)*STEP
   if(r.next===gates.length){
    r.finish=r.at
    if(r!==you){c.finished=true;c.vs=c.vx=c.spin=0}
   }else if(r===you){
    say((c.air?'Air gate':'Gate')+' '+r.next+' / '+gates.length+'  ·  '+g.name)
    const q=pathAt(plan.route,g)
    r.safe={x:q.x,s:q.s,a:q.a}
   }
  }
  r.previous.x=c.x;r.previous.s=c.s
 }
 function step(){
  race.time=++race.ticks*STEP
  for(const r of pack){
   if(r.finish!==null)continue
   checkpoint(r)
   if(r!==you&&r.jam>3.2){
    const near=pathAt(r.path,r.car,r.goal-1,r.goal)
    reset(r,near)
   }
  }
  race.recording?.sample()
  race.place=rank().indexOf(you)+1
  if(sim.car.space&&(Math.abs(sim.car.h)>450||Math.abs(sim.car.x)>900))recover()
  if(you.finish!==null){race.phase='result';sim.moving=false}
 }
 function tick(dt,input){
  if(race.phase==='lights'){
   race.time+=dt
   if(race.time< -1e-8)return
   dt=Math.max(0,race.time);race.time=0
   race.phase='running';sim.moving=true
  }
  if(race.phase==='running')sim.tick(dt,input)
 }
 function detach(){
  sim.cars=sim.cars.filter(c=>!c.driver)
  sim.contest=null
 }
 Object.assign(race,{rank,recover,step,tick,detach,accept(){if(race.phase==='invite')race.phase='lights'},drive(c,cars){steer(pack[c.driver],cars,race.time)}})
 sim.contest=race
 return race
}
