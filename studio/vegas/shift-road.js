import {wingHeading,races,face,separation,arrived,target,stages,position} from './shift-engine.js'
import {openShift,card,close,line,number,title} from './shift-ui.js'
import {length as L,wrap,point} from './ribbon.js'
import {vehicle,createRun} from './motor.js'
import {fleet} from './coachwork.js'
import * as T from './three.js'

function beacon(scene,t){
 const group=new T.Group()
 const paint=new T.MeshBasicMaterial({color:0x62fff1,transparent:true,opacity:.77,depthWrite:false,side:T.DoubleSide})
 const rim=new T.Mesh(new T.TorusGeometry(Math.min(28,t.r*.48),.53,6,48),paint)
 rim.rotation.x=Math.PI/2
 const pole=new T.Mesh(new T.CylinderGeometry(1.35,.45,110,10),paint)
 pole.position.y=55
 const logo=new T.Mesh(new T.OctahedronGeometry(5),paint)
 logo.position.y=29
 const base=new T.Vector3(...point(t.s,t.x,2.8)),up=new T.Vector3(...point(t.s,t.x,3.8)).sub(base).normalize()
 group.position.copy(base);group.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),up)
 group.add(rim,pole,logo);scene.add(group)
 return {draw(time){logo.rotation.y=time*1.7;logo.position.y=29+Math.sin(time*3)*2},
  dispose(){scene.remove(group);group.children.forEach(m=>m.geometry.dispose());paint.dispose()}}
}

// A marked pursuit vehicle follows the last visible road position. It never
// teleports through the twist or participates in race standings.
function pursuit(scene,start,world){
 const draw=fleet(scene),c=vehicle(start.s-95,14.9)
 c.livery=[1,.03,.20]
 let speed=0,lost=0,clock=0,goal=start.s,phase='Watching'
 return {car:c,get lastSeen(){return {s:goal,x:c.x}},get phase(){return phase},
  update(dt,p){
   if(phase==='Clear')return
   clock+=dt
   const gap=separation(p.s,c.s)
   if(face(p.s)!==face(goal)){phase='Clear';draw(null);return}
   const seen=Math.abs(gap)<160&&!p.space&&!p.air&&!p.roof&&Math.abs(p.x)<30&&!(p.h>9)&&!world.glide
   if(seen){goal=c.s+gap;lost=0;phase=clock<2?'Watching':'Following'}
   else{lost+=dt;phase=lost>5?'Clear':'Searching'}
   const dest=Math.max(-21,Math.min(46,(goal-c.s-10)*1.2))
   speed+=(dest-speed)*Math.min(1,dt*1.4)
   c.s+=speed*dt;c.vs=speed;c.brake=speed>dest+3
   c.x+=(Math.max(8,Math.min(17,p.x))-c.x)*dt
   c.travel=(c.travel||0)+Math.abs(speed)*dt
   draw(phase==='Clear'?null:{cars:[c],car:{s:c.s+gap},time:clock})
  },
  dispose(){draw(null)}
 }
}
export async function onRoad(view,world,api){
 const c=await openShift('road')
 if(!c)return
 view.shift=c
 let goal,marker,tail,ride,flown=false,wasAirborne=false
 const current=()=>world.driver?.car||world
 const map=()=>{
  close()
  const p=current()
  view.atlas({car:{s:wrap(p.s,2*L),x:p.x,a:p.a??p.yaw},goal,tail:tail?.phase==='Clear'?null:tail?.car,lastSeen:tail?.phase==='Searching'?tail.lastSeen:null})
 }
 function passenger(){
  close()
  if(world.driver)api.walk()
  wasAirborne=false;flown=false
  const dz=separation(goal.s,world.s)
  ride={start:world.s,x:world.x,dz,elapsed:0,duration:Math.max(5,Math.min(42,Math.abs(dz)/175))}
  api.street(world.s,world.x)
  document.body.classList.add('shuttle')
  api.refresh()
 }
 function book(){
  const choices=[]
  if(goal&&!ride){
   choices.push(['Open both-face map',map])
   if(!world.glide&&c.state.step!=='booth'&&!arrived(goal,current()))choices.push(['Take the express · Ride along',passenger])
   if(c.state.rewards.includes('Spare car')&&!world.glide&&!world.roof)choices.push(['Take Nova’s spare car',()=>{close();api.spare()}])
   if(world.roof)choices.push(['Lift to boulevard',()=>{close();api.street(world.s,22.7)}])
   if(world.driver||world.glide||c.state.step==='booth')choices.push(['Restart from checkpoint',()=>location.reload()])
  }
  c.book(choices,c.state.heat?'<p>One diamond marks a watched entrance. Two bring a red tail. Leave its sight for five seconds to shake it.</p>':'')
 }
 c.chip.onclick=book
 function setup(){
  goal=target(c.state)
  marker?.dispose();tail?.dispose();tail=null
  c.course=null
  marker=beacon(view.scene,goal)
  if(c.state.heat===2)tail=pursuit(view.scene,current(),world)
  api.refresh()
 }
 function intro(){
  const s=c.state,[i,,name,who,msg]=stages[s.step]
  const options=[['On my own',close],['Strip map',map]]
  if(s.rewards.includes('Spare car')&&!world.roof)options.unshift(['Take Nova’s spare car',()=>{close();api.spare()}])
  if(s.step!=='booth')options.push(['Ride the express',passenger])
  if(world.roof)options.unshift(['Take the helicopter',()=>{close();api.fly()}])
  if(s.step==='beacon'&&world.roof&&!s.landing){
   options.unshift(['Wing jump · Hold straight',()=>{close();api.jump()}])
  }
  if(world.roof)options.push(['Take the lift · Drive',()=>{close();api.street(world.s,22.7);api.spare()}])
  const notes=s.log.at(-1)?.entry||''
  card('Job '+number(i)+'  /  '+title(s),name,line(who,msg)+
   '<p>'+notes+'</p><small>Tap the objective for your map and casebook.</small>',options)
 }
 function atGoal(){
  if(world.driver){if(!world.driver.car.air&&!world.driver.car.space)api.walk();return}
  if(!arrived(goal,world))return
  const s=c.state,parked=api.parked()
  const deliver=()=>c.finish({pose:position(world),item:s.cargo,onFoot:true,parked:parked&&!parked.aircraft?position(parked.car):null,
   airlift:flown,pursued:!!tail&&tail.phase!=='Clear',escaped:tail?.phase==='Clear'})
  if(s.step==='booth')card('Delivery 02 A · High Roller','Two receipts?',line('Nova','That printer only takes one roll. Why are there two copies of your signature?')+
   '<div class="slip">02 A &nbsp; ♦ &nbsp; 02 B</div>',[['Sign and head backstage',deliver],['Look around',close]])
  else if(s.step==='return')card('Grid B · Transfer terminal','Insert master spool',line('June',tail&&tail.phase!=='Clear'?'A tail means a five-second hold at green. Hide off the boulevard to lose it, or take the penalty.':'The clock starts at green. The only gate you need is the booth.')+
   '<div class="slip">Original &nbsp; '+s.record.time.toFixed(2)+' s</div>',[['Load the tape',deliver],['Back',close]])
  else deliver()
 }
 function afterRace(step){
  if(step==='sky'){
   api.walk()
   api.roof('mgm',L,wingHeading);world.suitReady=true
  }
  setup();intro()
 }
 c.raced=async(result,detach)=>{
  if(c.saving)return
  c.saving=true
  const step=c.state.step
  try{
   await c.write(result)
   if(c.state.step===step)return
   if(step==='echo')return c.next()
   detach()
   // Park at the finish so a fast run cannot overshoot a handoff while reading.
   Object.assign(current(),{vs:0,vx:0,vh:0,spin:0,boosting:false})
   afterRace(step)
  }finally{c.saving=false}
 }
 c.tick=dt=>{
  if(!goal||c.busy)return false
  if(ride){
   ride.elapsed+=dt
   const q=Math.min(1,ride.elapsed/ride.duration),ease=q*q*(3-2*q),height=Math.sin(q*Math.PI)
   world.s=wrap(ride.start+ride.dz*ease,2*L)
   world.x=ride.x*(1-ease)+goal.x*ease
   world.yaw=ride.dz<0?Math.PI:0
   world.pitch=-.35;world.eye=2+height*55
   c.objective('Express · '+goal.name,'Lap '+face(world.s)+'  /  '+Math.round(q*100)+'%')
   c.action(null)
   tail?.update(dt,{s:world.s,x:world.x,h:world.eye})
   if(q===1){
    ride=null;document.body.classList.remove('shuttle')
    api.street(goal.s,22.7)
   }
   api.refresh()
   return true
  }
  const p=current(),s=c.state
  if(world.glide||world.driver?.aircraft)flown=true
  if(world.glide||world.driver?.car.air||world.driver?.aircraft&&!world.driver.car.grounded)wasAirborne=true
  // Wait for a stable on-foot reattachment. Camera roll never changes a save.
  if(wasAirborne&&!world.driver&&!world.glide&&!world.run){
   wasAirborne=false
   c.write({landing:{s:p.s,x:p.x,h:p.h,yaw:p.yaw,roof:p.roof},escaped:tail?.phase==='Clear'}).catch(()=>{})
  }
  marker.draw(world.time)
  if(tail&&!world.driver?.paused){tail.update(dt,p);api.refresh()}
  const dz=separation(goal.s,p.s),dx=goal.x-p.x,d=Math.hypot(dx,dz)
  const a=Math.atan2(dx,dz)-(p.a??p.yaw)
  const dir='↑↗→↘↓↙←↖'[wrap(Math.round(a*4/Math.PI),8)]
  const hotDrop=s.step==='courier'&&tail&&tail.phase!=='Clear'
  const near=arrived(goal,p)&&!world.glide&&!hotDrop
  const here=face(p.s)
  const distance=d>999?(d/1000).toFixed(2)+' km':Math.round(d)+' m'
  const status=hotDrop?' · Lose tail':tail?' · '+tail.phase:s.heat?' · Watched':''
  const wrong=here!==goal.face&&Math.hypot(Math.abs(dz)-L,dx)<goal.r
  const side=wrong?' · Wrong door, cross to '+goal.face:here!==goal.face?' · Cross to '+goal.face:''
  const g=world.glide
  if(s.step==='beacon'&&g&&!g.impact&&g.pullTime===null){
   const ready=g.wraps&&!g.side
   c.objective(ready?'Pull your chute now':'Hold straight · Rim crossing',ready?'Lap A · Land inside the beacon':'Lap '+here+' · Wait for the roll')
   c.action(null);return false
  }
  c.objective((near?'◆ ':dir+' ')+goal.name+' · '+goal.face,'Lap '+here+side+' · '+distance+status+' · Map')
  c.action(near?(world.driver?'Exit here':goal.verb+' →'):null,atGoal)
  return false
 }
 const s=c.state,code=races[s.step]
 if(code){
  c.course=code
  const [i,,,who,msg]=stages[s.step]
  c.intro=number(i)+'  /  '+title(s)
  c.prompt=who+' · '+(s.step==='echo'&&s.record?.fallback?'House tape · Your original was unreadable. ':'')+msg
  api.street(3280+(s.lap==='B'?L:0),11)
  api.race(code)
 }else{
  const sites=view.shiftSites
  if(s.landing)api.land(s.landing)
  else if(s.step==='beacon'){api.roof('mgm',L,wingHeading);world.suitReady=true}
  else if(s.step==='return'&&s.terrace)api.terrace('bellagio')
  else{
   const at=s.step==='courier'?sites.find(v=>v.key===s.contract[0]):null
   const start=s.step==='return'?3542:s.step==='window'?1566:s.step==='booth'?3980:s.step==='hand'?3990:at?.s||3861
   api.street(start+(s.lap==='B'?L:0),s.step==='booth'?390:22.7)
   if(s.parked&&Math.abs(separation(s.parked.s,world.s))<420){
    const run=createRun(s.parked.s,702,view.roofs,view.streets)
    run.explore(s.parked,0);api.restore(run)
   }
  }
  setup();intro()
 }
 return c
}
