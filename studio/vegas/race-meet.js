import {recorder,copilot} from './shift-race.js'
import {projection} from './shift-ghost.js'
import {$,icon} from './controls.js'
import {courses,crew,streetRace,direction} from './street-race.js'
import {gates,gridView} from './street-gates.js'
import {formatTime} from './drag-engine.js'
import {radarMap} from './strip-map.js'
import {length as L,wrap} from './ribbon.js'

const set=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text}
const dist=m=>m>=1000?(m/1000).toFixed(2)+' km':Math.round(m)+' m'
const ordinal=place=>place+(['','st','nd','rd'][place]||'th')
const score=id=>'vegas.street.v1.'+id
function best(id){
 try{
  const value=Number(localStorage.getItem(score(id)))
  if(Number.isFinite(value)&&value>0)return value
 }catch{}
 return null
}
export function raceMeet({shift,hud,sim,scene,id,base,audio,reduce,advance,releaseAll,close,atlas}){
 const story=shift?.state.step
 const record=story==='echo'?shift.state.record:null
 const ghost=record?projection(scene,record):null
 let assisted=false,cut=false,freight=false
 let event,road,paused=false,clock=0,lastMap=-1,camera
 const box=document.createElement('section')
 box.id='meet';box.setAttribute('aria-label','Street race')
 box.innerHTML=`
 <div class="meetTop">
  <button id="backDrive" class="glass">${icon('right')} Drive</button>
  <button id="meetPause" class="glass circle" aria-label="Pause race">${icon('pause')}</button>
  <button id="meetMap" class="glass" title="Strip map (M)">${icon('pin')}Map</button>
 </div>
 <div class="raceCard" id="roadInvite">
  <div class="versus">6 drivers <i>·</i> <b>Live traffic</b></div>
  <h2>Street race</h2>
  <div id="roadChoices">${courses.map(q=>'<button data-road="'+q.id+'">'+q.name+'</button>').join('')}</div>
  <div id="roadDetail"></div><p id="roadTip"></p>
  <button id="startRoad" class="raceMain">Start race ${icon('right')}</button>
  <button id="toDrag">Midnight Drag ${icon('right')}</button>
 </div>
 <div id="roadLive">
  <div id="checkpointInfo">
   <div><strong id="placeNow"></strong><span id="gateNow"></span><b id="roadClock"></b></div>
   <div id="roadPips"></div>
   <div id="driveTo"><i>${icon('right')}</i><b id="gateName"></b><span id="gateMeters"></span></div>
  </div>
  <div id="roadSignal"></div>
  <div id="roadNote" role="status"></div>
  <button id="raceRadar" aria-label="Open Strip map"><canvas width="292" height="292"></canvas><b></b></button>
 </div>
 <div class="raceCard" id="roadFinish">
  <div class="versus" id="roadFinishLabel"></div>
  <h2 id="roadVerdict"></h2>
  <div id="roadBoard"></div>
  <div id="roadScore"></div>
  <button id="replayRoad" class="raceMain"></button>
  <div class="ticketFoot"><button id="roadRestart">Restart</button><button id="switchRoad">Courses</button><button id="roadQuit">Free drive</button></div>
 </div>`
 hud.append(box)
 const choices=box.querySelectorAll('[data-road]')
 const needle=$('driveTo').firstElementChild,radar=$('raceRadar').firstElementChild
 function panel(){
  const invite=event.phase==='invite',ticket=paused||event.phase==='result'
  $('roadInvite').hidden=!invite
  $('roadFinish').hidden=!ticket
  $('meetPause').hidden=$('roadLive').hidden=invite||ticket
  $('backDrive').hidden=!invite
  hud.classList.toggle('atMeet',invite||ticket)
  box.classList.toggle('halted',paused)
 }
 function select(code){
  releaseAll();audio.mute()
  road?.dispose();event?.detach()
  paused=false;lastMap=-1
  sim.time=0;sim.hits=sim.peak=0
  event=streetRace(sim,code,base,freight?'freight':story);road=gates(scene,event.plan)
  if(story==='echo')event.you.held=shift.state.delay||0
  if(story==='alley'||story==='echo')event.recording=recorder(event)
  for(const b of choices)b.setAttribute('aria-pressed',b.dataset.road===code)
  const plan=event.plan,record=best(code)
  set('roadDetail',plan.gates.length+(plan.gates.length===1?' gate · ':' gates · ')+plan.detail)
  set('roadTip',plan.tip)
  set('startRoad','Start race'+(record?'  ·  Best '+formatTime(record):''))
  $('roadPips').innerHTML='<i></i>'.repeat(plan.gates.length)
  if(shift){
   $('roadChoices').hidden=$('toDrag').hidden=$('switchRoad').hidden=true
   $('roadInvite').querySelector('h2').textContent=ghost?'Double Entry':plan.name
   $('roadInvite').querySelector('.versus').textContent=shift.intro
   set('roadTip',ghost&&event.you.held?'Tail reported · 5 s hold at green. Beat the gold car to the booth.':shift.prompt)
   set('backDrive','Casebook')
   set('startRoad',ghost?'Chase the tape · '+formatTime(shift.state.record.time):'Take the wheel')
   set('roadQuit','Casebook')
  }
  panel();road.draw(event);$('scene').focus()
 }
 function accept(){
  advance(performance.now());releaseAll();audio.unlock()
  if(assisted)event.navigator=copilot(event,cut)
  event.accept()
  audio.signal(false);panel();dashboard();$('scene').focus()
 }
 function map(){
  releaseAll();audio.mute();atlas(sim)
 }
 function ticket(){
  releaseAll();audio.mute()
  const {plan,you,place}=event,t=you.finish
  let pb=best(plan.id)
  const fresh=!assisted&&!ghost&&t!==null&&(!pb||t<pb)
  if(fresh){
   pb=t
   try{localStorage.setItem(score(plan.id),String(pb))}catch{}
  }
  set('roadFinishLabel',plan.name+(fresh?'  ·  New best':''))
  set('roadVerdict',paused?'Paused':place===1?'You win':ordinal(place)+' place')
  $('roadBoard').innerHTML=event.rank().map((r,i)=>{
   const [name,color]=crew[r.index]
   const stat=r.finish!==null?formatTime(r.finish):r===you&&event.time>0?formatTime(event.time):'Gate '+r.next+' / '+plan.gates.length
   return '<div style="--racer:'+color+'" class="'+(r===you?'mine':'')+'"><i>'+(i+1)+'</i><b>'+name+'</b><span>'+stat+'</span></div>'
  }).join('')
  set('roadScore',mphLabel()+'  ·  '+(pb?'Best '+formatTime(pb):you.next+' gates passed'))
  set('replayRoad',paused?'Resume race':'Race again')
  $('roadRestart').hidden=!paused
  if(shift){
   set('roadFinishLabel',shift.intro)
   set('roadQuit',paused?'Casebook':'Retry')
   if(!paused){
    set('roadScore',formatTime(t)+(assisted?' · Assisted':'')+(record?' / Tape '+formatTime(record.time):' · '+mphLabel()))
    set('roadVerdict',record?t<=record.time?'Intercepted':'Follow the case':story==='alley'?'Tape recorded':story==='sky'?'MGM Grand':'Across the twist')
    set('replayRoad',record&&t>record.time?'Recover the payout →':'Continue shift →')
    set('roadQuit','Retry')
   }
  }
  panel()
 }
 function mphLabel(){return sim.peak+' mph max  ·  '+sim.hits+' hit'+(sim.hits===1?'':'s')}
 function pause(){
  if(paused||event.phase==='invite'||event.phase==='result')return
  paused=true;ticket()
 }
 function resume(){
  if(!paused)return
  advance(performance.now());releaseAll();paused=false;audio.unlock();panel();$('scene').focus()
 }
 function restart(){select(event.plan.id);accept()}
 function leave(){
  if(!shift)return close(event.phase==='result')
  if(event.phase==='result'){
   assisted=cut=freight=false;select(id)
  }else shift.book()
 }
 async function deliver(){
  if(shift.busy)return
  if(shift.state.step!==story)return
  const {you,place,recording}=event
  const result={course:id,time:you.finish,pose:sim.car,place,freight,trace:recording?.points,splits:recording?.splits}
  await shift.raced(result,()=>close(true))
 }
 function repair(){
  if(paused||event.phase!=='running')return
  event.recover();releaseAll();$('scene').focus()
 }
 function key(code){
  if(code==='KeyM'){map();return}
  if(code==='Escape'){
   if(paused||event.phase==='invite'||event.phase==='result')leave()
   else pause()
  }
  if(code==='Space'||code==='KeyP'){
   if(event.phase==='invite')accept()
   else if(paused)resume()
   else pause()
  }
  if(code==='KeyR')repair()
 }
 choices.forEach(b=>b.onclick=()=>select(b.dataset.road))
 $('meetMap').onclick=$('raceRadar').onclick=map
 if(shift){
  const option=(label,fn)=>{
   const b=document.createElement('button');b.className='nightAssist';b.textContent=label
   b.onclick=fn;$('roadInvite').append(b)
  }
  option(story==='rush'?'Freight lane · Solo assist':record?'Nova drives · Take the cut':'Ride with Nova · Assist',()=>{
   assisted=true;cut=!!record;freight=story==='rush'
   if(freight)select(id)
   accept()
  })
 }
 $('startRoad').onclick=accept
 $('toDrag').onclick=()=>close(false,'lap')
 $('backDrive').onclick=$('roadQuit').onclick=leave
 $('meetPause').onclick=pause
 $('replayRoad').onclick=()=>paused?resume():shift?deliver():restart()
 $('roadRestart').onclick=restart
 $('switchRoad').onclick=()=>select(event.plan.id)
 function dashboard(){
  const {plan,you,place,time,phase}=event,c=sim.car
  const dir=direction(plan,c,you.next)
  if(!dir)return
  const {gate,distance,angle,turn,range,useCut}=dir
  set('placeNow',record?'Tape '+Math.max(0,record.time-Math.max(0,time)).toFixed(1):freight?'Solo':ordinal(phase==='lights'?4:place)+' / 6')
  set('gateNow','Gate '+(gate.i+1)+' / '+plan.gates.length)
  set('roadClock',formatTime(Math.max(0,time)))
  const pips=$('roadPips').children
  for(let i=0;i<pips.length;i++)pips[i].className=i===gate.i?'next':i<gate.i?'past':''
  const bend=turn&&range<240&&!c.air&&!c.ramp
  const brake=bend&&Math.hypot(c.vx,c.vs)**2>Math.max(11,range-20)*32
  needle.style.transform='rotate('+(bend?turn==='Right'?0:Math.PI:angle-Math.PI/2)+'rad)'
  set('gateName',bend?(brake?'Brake · ':'')+turn+(useCut?' · Alley':' turn'):gate.name)
  set('gateMeters',dist(bend?range:distance))
  $('driveTo').classList.toggle('braking',!!brake)
  set('roadSignal',phase==='lights'?String(Math.ceil(-time)):time<.8?'Go!':'')
  $('roadSignal').classList.toggle('go',time>=0)
  let tip=''
  if(time<event.until)tip=event.notice
  else if(c.roof)tip='Rooftop · Release gas, then drive'
  else if(c.air)tip=Math.round(c.h)+' m up · '+c.air.time.toFixed(1)+' s airborne'
  else if(phase==='lights')tip=plan.id==='sky'?'Set boost for the jump':'Set throttle · Go on green'
  else if(Math.cos(angle)<-.65&&distance>20)tip='Gate behind · Turn around or recover'
  else if(time>2&&Math.hypot(c.vs,c.vx)<1)tip='Accelerate or tap the wrench to recover'
  set('roadNote',record&&time>=0&&time<(shift.state.delay||0)?'Tail · Held '+(shift.state.delay-time).toFixed(1)+' s':assisted?'Nova at the wheel':record&&time>record.time?'Payout moving · Finish to recover':tip)
  if(time-lastMap>.063||lastMap===-1){
   radarMap(radar,sim)
   $('raceRadar').lastElementChild.textContent='Face '+(wrap(c.s,2*L)<L?1:2)
   lastMap=time
  }
 }
 function tick(dt,input){
  if(paused)return
  clock+=dt
  const prev=event.phase,light=Math.floor(event.time)
  if(prev==='lights'||prev==='running'){
   event.tick(dt,input)
   if(light<0&&Math.floor(event.time)!==light)audio.signal(event.time>=0)
   if(event.phase==='result')ticket()
   else dashboard()
  }
  ghost?.draw(event);road.draw(event)
 }
 select(id)
 return {key,tick,pause,repair,get paused(){return paused},
  get racing(){return !paused&&(event.phase==='running'||event.phase==='lights')},
  get intro(){return event.phase==='invite'||event.phase==='lights'},
  pose(cam){camera=cam;return gridView(cam,event,reduce,clock)},
  dispose(){
   if(camera?.view?.enabled)camera.clearViewOffset()
   ghost?.dispose();event.detach();road.dispose();box.remove()
   hud.classList.remove('atMeet')
  }}
}
