// The night is a chain of signed handoffs. The address and item live here,
// never in an arbitrary deep link. Campaign side effects stay out of free roam.
import {coursePlan} from './street-race.js'
import {length as L,wrap} from './ribbon.js'
export const chapters=['The carbon copy','The missing beat','West bank','The long way round','The wager','Dead air','The original','Double entry','Second shift']
const casino='casino',road='road',hall='hall'
export const stages={
 clock:[1,casino,'Collect the envelope','June','Every night I deal two shifts. Every morning I get paid for one. Get me a time stamp from a table. I can print one if you’re broke.'],
 alley:[1,road,'Make the delivery','Nova','Keep the red envelope in the car. Five gates through live traffic. We get paid for arriving, even in last place. Watch the alley after gate three.'],
 booth:[1,road,'Sign at High Roller','Nova','Get out by the wheel. Sign once, then count the receipts.'],
 dance:[2,'club','Match the punch marks','June','My pay slip says you collected in person. Bring the carbon copy to the Knot Room. The company stitched a message into their Möbius number.'],
 canal:[3,road,'Find the Venetian','June','West bank. There’s a locker by the canal. Find the numbered slips and bring them out. Follow the mint diamond on lap A.'],
 blue:[3,hall,'The canceled slips','June','Use the clue and tap a case on the plan. Wait until a beam goes dark to cross. Return the packet to OUT. A clean run gets us a staff pass.'],
 rush:[4,road,'Cross the twist','Nova','Same skyline, different payroll. Cross the twist with the field or take the freight road alone. Get the slips to the other Flamingo.'],
 window:[4,road,'Find the B window','June','Meet me at the other collection window. Look for the B on the sign. That letter is the only thing Vale didn’t copy.'],
 register:[5,casino,'Compare the register','Vale','One signature. Two payments. The first goes to the crew. I keep the second. Let’s make your courier number disappear.'],
 forum:[5,hall,'Lift the roster','June','Find our names in the Forum. Match the marked neighbors on the pass to the next room. The guard won’t follow through the lift.'],
 sky:[6,road,'Reach MGM Grand','Nova','We need a landing stamp on A. Hold boost from green to fly over MGM or follow Tropicana around. I’ve put a helicopter up top.'],
 beacon:[6,road,'Land on A','Nova','I’ve lined up a wing jump. Hold straight until the city rolls over. Pull your chute when you see lap A. You can also fly, or take the lift to the road.'],
 vault:[7,hall,'Steal the original','June','Three floors, two passes, one master spool. My pulse pistol can jam one scanner. A shot brings a tail. You can also wait it out.'],
 return:[8,road,'Reach the B grid','June','That yellow car on the recording. Recognize the way it takes the corner? Vale replays your drive on B every night. Get to the other grid and cut it off.'],
 echo:[8,road,'Beat your recording','Nova','One gate. No required route. Your first drive is playing in gold. Take the service cut or make your own line. If it wins, follow the case.'],
 locker:[8,hall,'Recover the transfer','Nova','The payout cleared before you got there. I tracked the case to a loading room. No countdown this time.'],
 hand:[8,road,'Bring June the spool','June','Come to the Flamingo on B. I’ll be at the cage. This time I’ll sign for myself.'],
 sign:[8,casino,'Settle the account','June','The money goes back either way. Go public and Vale locks Nova out of dispatch. Reverse it quietly and she keeps the keys.'],
 show:[8,'club','The curtain call','June','Watch the names above the stage. Both shifts. Every last one of us.'],
 done:[8,'end','Paid in full','June','I kept one of the slips. It has your name and mine on the same line.'],
 extra:[9,hall,'After hours','Nova','A fresh job. Find the packet and take it through OUT. The receiver works the opposite shift.'],
 courier:[9,road,'Cross for the drop','Nova','Make the handoff on the opposite winding. Get clear of any tail before you deliver.']
}
// Launch outwards from the actual MGM roof on lap B. This bearing clears
// the neighbouring towers and aims at the A beacon after the rim roll.
export const wingHeading=1.24
export const races={alley:'alley',rush:'street',sky:'sky',echo:'alley'}
export const heists={blue:['venetian',17669,0],forum:['forum',9037,1],vault:['bellagio',28143,2],locker:['flamingo',8381,0]}
// A small dispatch board, checked after fitting the actual floor furniture
// by shift.test.mjs. Each row offers a short, medium and three-floor run.
export const dispatch=[
 [['venetian',27601,0],['forum',78022,1],['bellagio',72811,2]],
 [['flamingo',21365,0],['bellagio',35160,1],['venetian',17734,2]],
 [['bellagio',54103,0],['venetian',21813,1],['flamingo',63173,2]],
 [['flamingo',19437,0],['forum',62271,1],['bellagio',12390,2]],
 [['venetian',39451,0],['flamingo',38940,1],['venetian',19288,2]]
]
export function assignment(s){return s.step==='extra'?s.contract:heists[s.step]}
export const face=s=>wrap(s,2*L)<L?'A':'B'
export const separation=(a,b)=>wrap(a-b+L,2*L)-L
export function target(s){
 const d={
  booth:[3990,390,55,'High Roller','Sign receipt'],
  canal:[4550,21,58,'Venetian','Enter Grand Canal'],
  window:[L+3861,21,70,'Flamingo','Show the slips'],
  beacon:[2410,12,310,'MGM · landing zone','Stamp the roster'],
  return:[L+3100,11,105,'Paris · grid','Load the spool'],
  hand:[L+3861,21,72,'Flamingo','Find June'],
  courier:[(s.origin==='B'?0:L)+3861,21,72,'Flamingo','Deliver packet']
 }[s.step]
 if(!d)return null
 const [z,x,r,name,verb]=d
 return {s:z,x,r,name,verb,face:face(z)}
}
export function arrived(t,p){
 return !!t&&p&&face(p.s)===t.face&&Math.hypot(separation(p.s,t.s),p.x-t.x)<=t.r&&
  !p.air&&!p.space&&!p.roof&&!p.glide&&!p.ramp&&Math.abs(p.h||0)<4
}
export const fresh=()=>({v:1,revision:0,step:'clock',heat:0,lap:'A',cargo:null,log:[],receipts:[],evidence:[],rewards:[],paid:0,deliveries:0})
export function scene(s){
 const what=stages[s.step][1],suffix=s.lap==='B'?'&lap=2':''
 if(what===road)return './?shift=play'+suffix
 if(what===casino)return 'casino.html?shift=play'+suffix
 if(what==='club')return 'club.html?shift=play&act=mobius'+suffix
 if(what==='end')return './?shift=ending'
 const [hotel,seed,risk]=assignment(s)
 return 'inside.html?shift=play&heist='+seed+'&hotel='+hotel+'&risk='+risk+suffix
}
export function position(c){
 if(!c)return null
 const {s,x,a=0,damage=0,front=0,rear=0,left=0,right=0,dents=[]}=c
 return {s:wrap(s,2*L),x,a,damage,front,rear,left,right,dents:dents.slice(-16)}
}
export function transition(state,event){
 const {step}=state
 if(step!==event.step||!event.id||state.receipts.includes(event.id))return state
 const next={...state}
 const log=(entry)=>{next.log=[...next.log,{job:stages[step][0],entry}].slice(-40)}
 const grant=item=>{if(!next.rewards.includes(item))next.rewards=[...next.rewards,item]}
 const evidence=item=>{if(!next.evidence.includes(item))next.evidence=[...next.evidence,item]}
 const go=(to,item=state.cargo)=>{
  next.step=to;next.cargo=item;delete next.floor
 }
 const add=n=>next.heat=Math.max(0,Math.min(2,next.heat+n))
 const t=target(state),job=assignment(state)
 if(t&&event.landing){
  const p=event.landing
  if(![p.s,p.x,p.h,p.yaw].every(Number.isFinite)||p.air||p.space||p.glide||p.ramp)return state
  next.landing={s:wrap(p.s,2*L),x:p.x,h:p.h,yaw:p.yaw,roof:p.roof?.id??-1}
  next.lap=face(p.s)
  next.parked=null
  if(event.escaped)add(-1)
 }else if(t){
  delete next.landing
  if(!state.cargo||!arrived(t,event.pose)||state.cargo!==event.item||!event.onFoot)return state
  if(step==='courier'&&event.pursued)return state
  next.lap=t.face
  next.parked=event.parked||null
  if(event.pursued)add(1)
  else if(event.escaped)add(-1)
  if(step==='booth'){
   evidence('Carbon copy · 02 B');go('dance','Carbon copy')
   log('You signed once. Two receipts came out. June’s hours have already been claimed.')
  }else if(step==='canal')go('blue')
  else if(step==='window'){go('register');log('The B window was empty. Your signature was already there.')}
  else if(step==='beacon'){
   if(event.airlift&&!event.pursued){grant('Quiet approach');add(-1)}
   evidence('Landing stamp · A');go('vault','Stamped roster')
  }else if(step==='return'){
   next.delay=event.pursued?5:0
   if(next.delay)log('The tail called in your plate. Five seconds held at the grid.')
   go('echo')
  }
  else if(step==='hand')go('sign')
  else if(step==='courier'){next.heat=0;next.deliveries++;go('done',null);log('After hours · packet '+next.deliveries+' delivered.')}
 }else if(job){
  if(event.seed!==job[1]||event.hotel!==job[0]||event.lap!==state.lap)return state
  if(event.floor){
   if(!Number.isInteger(event.floor.index)||event.floor.index<0||event.floor.index>job[2])return state
   next.floor=event.floor
  }else{
   if(!event.won||event.alarms>=3||event.leg!==job[2])return state
   if(event.alarms)add(1)
   if(event.favor)next.favorUsed=true
   if(event.pulse){next.pulse=true;add(2)}
   if(step==='blue'){
    if(!event.alarms)grant('Staff pass')
    evidence('Canceled slips');go('rush','Pay slips')
    log('All the canceled slips carry your number.'+(event.alarms?' Security noticed.':' Staff pass earned.'))
   }else if(step==='forum'){
    evidence('Crew roster');go('sky','Crew roster')
    log('June and her crew worked both shifts. Only one shows in their bank accounts.')
   }else if(step==='vault'){
    next.terrace=!!event.terrace
    evidence('Master spool');go('return','Master spool')
    log('The master spool contains your first drive, stamped as a second payout.')
   }else if(step==='extra'){
    next.origin=state.lap;go('courier','Night packet')
   }else{go('hand','Recovered transfer');log('You recovered the transfer at the loading bay.')}
  }
 }else if(races[step]){
  if(event.course!==races[step]||!event.pose||!(event.time>0))return state
  const lap=face(event.pose.s)
  if(lap!==({alley:'A',rush:'B',sky:'B',echo:'B'})[step])return state
  next.lap=lap;next.parked=position(event.pose)
  if(step==='alley'){
   if(!event.trace?.length||event.splits?.length!==5)return state
   next.record={time:event.time,points:event.trace,splits:event.splits}
   log('Alley Cat · '+event.time.toFixed(2)+' s. The yellow line is on file.')
   go('booth')
  }else if(step==='rush'){
   if(event.place<=3&&!event.freight)grant('Spare car')
   go('window')
  }else if(step==='sky')go('beacon')
  else{
   const margin=state.record.time-event.time
   next.margin=margin;next.finalTime=event.time;next.finalTrace=event.trace
   if(margin>=0){grant('Gold livery');go('hand','Frozen transfer');log('Intercepted. You beat the recording by '+margin.toFixed(2)+' s.')}
   else{go('locker');log('Missed by '+(-margin).toFixed(2)+' s. Nova located the case.')}
  }
 }else if(step==='clock'){
  if(!['roulette','blackjack','reprint'].includes(event.stamp))return state
  next.stamp=event.stamp;evidence('Stamp · '+event.stamp)
  log('June handed you a red envelope. Table stamp · '+event.stamp+'.')
  go('alley','Red envelope')
 }else if(step==='dance'){
  if(event.act!==2||!Number.isFinite(event.phase)||Math.abs(event.phase-.5)>.062)return state
  go('canal','Punched receipt');evidence('West bank · Venetian')
  log('Halfway around the figure the punched edges line up. West bank at the Venetian.')
 }else if(step==='register'){
  if(!['quiet','public'].includes(event.choice)||event.match!==state.stamp)return state
  next.witness=event.choice==='public'
  if(next.witness){add(1);grant('Witness')}
  else{grant('Nova’s favor');add(-1)}
  log(next.witness?'The manager agreed to testify. Vale sent another patrol.':'Nova kept her access and owes you a favor.')
  go('forum','Duplicate register')
 }else if(step==='sign'){
  if(event.testimony&&!state.witness)return {...state,witness:true,rewards:[...state.rewards,'Witness'],receipts:[...state.receipts,event.id]}
  if(state.paid||!['broadcast','private'].includes(event.choice)||event.choice==='broadcast'&&!state.witness)return state
  next.paid=1;next.ending=event.choice;next.heat=0
  grant(next.ending==='private'?'Dispatch garage':'Knot Room marquee')
  log(next.ending==='private'?'June reversed both entries. Nova kept the keys.':'The crew went public. Vale revoked Nova’s garage access.')
  go(next.ending==='private'?'done':'show',null)
 }else if(step==='show')go('done')
 else if(step==='done'&&event.contract){
  if(!dispatch.flat().some(j=>j.every((v,i)=>event.contract[i]===v)))return state
  if(event.favor){grant('Nova’s favor');next.favorUsed=false}
  next.contract=event.contract;go('extra',null)
 }else return state
 next.receipts=[...state.receipts,event.id].slice(-64)
 return next
}

// Save upgrades and interrupted imports must not strand an otherwise valid
// shift. The house reference follows the published line and is labeled as such.
export function restoreTape(s){
 if(['clock','alley'].includes(s.step))return s
 const t=s.record
 if(t&&Number.isFinite(t.time)&&t.time>0&&t.splits?.length===5&&t.splits.every(Number.isFinite)&&
   t.points?.length>1&&t.points.every((p,i)=>Array.isArray(p)&&p.length>=9&&p.every(Number.isFinite)&&(!i||p[0]>=t.points[i-1][0])))return s
 const route=coursePlan('alley').route
 const seconds=[0,11.1,13.6,14.5,15.2,21.4,22.6,24.1,24.7,28,29.4,30.3,39.9,41.1,42.2,47.2,48,48.9,51.4,52,60]
 const points=route.map(({s,x},i)=>{
  const b=route[i+1]||route[i]
  return [seconds[i],s,x,0,Math.atan2(b.x-x,b.s-s),0,0,0,0]
 })
 return {...s,record:{fallback:true,time:60,points,splits:[8,26,34,51,60]},
  log:[...s.log,{job:8,entry:'Original tape unavailable. A 60-second house recording is standing in.'}]}
}
