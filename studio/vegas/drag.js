import {$,icon} from './controls.js'
import {dragRace,events,formatTime,sweet,tach} from './drag-engine.js'
import {raceCamera,track} from './drag-track.js'
import {mph} from './motor.js'

const bestKey=id=>'vegas.drag.v1.'+id
function best(id){
 try{
  const t=Number(localStorage.getItem(bestKey(id)))
  if(t>0&&isFinite(t))return t
 }catch{}
 return null
}
const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
function distance(m){
 return m<1000?Math.round(m)+' m':(m*.001).toFixed(2)+' km'
}
export function duel({hud,scene,render,audio,advance,releaseAll,reduce,id,atlas,start,close}){
 let sim,road,camera,paused=false,hood=false,clock=0
 const root=document.createElement('section')
 root.id='duel';root.setAttribute('aria-label','Midnight Drag')
 root.innerHTML=`
 <div class="duelTop">
  <button class="glass" id="leaveRace" title="Free drive (Esc)">${icon('right')}Drive</button>
  <button class="glass circle" id="holdRace" aria-label="Pause race" title="Pause (Space)">${icon('pause')}</button>
  <button class="glass circle" id="raceSound" aria-label="Toggle engine sound"></button>
 </div>
 <div id="invitation" class="raceCard">
  <div class="versus">You <i>vs</i> <b>Nova</b><span id="personal"></span></div>
  <h2>Midnight Drag</h2>
  <div class="distances">${events.map(e=>'<button data-length="'+e.id+'">'+e.title+'</button>').join('')}</div>
  <div id="raceDetail"></div>
  <p>Launch on green. Shift when the bar hits mint.<br><span id="padTip"></span></p>
  <button class="raceMain" id="acceptRace">Accept race ${icon('right')}</button>
  <div class="switchMeet"><button id="toStreet">Street race ${icon('right')}</button><button id="dragMap">${icon('pin')} Strip map</button></div>
 </div>
 <div id="raceLive">
  <div id="dragTiming">
   <div class="clockRow"><span id="dragLap"></span><b id="dragTime"></b><span id="toGo"></span></div>
   <div class="dragLine"><i id="youDot"></i><i id="novaDot"></i></div>
   <div class="gapRow"><b>You</b><span id="raceGap"></span><b>Nova</b></div>
  </div>
  <div id="staging"><div class="dragLights"><i></i><i></i><i></i></div><b id="starter"></b></div>
  <div id="callout" role="status"></div>
  <div id="raceFoot">
   <div id="chooseLane"><strong id="padNav"></strong>
    <div><button id="dragLeft" aria-label="Left lane">${icon('right')}</button><button id="dragRight" aria-label="Right lane">${icon('right')}</button></div>
    <small>A &nbsp; / &nbsp; D</small>
   </div>
   <div id="dragCluster"><div id="dragMeter"><i></i></div><div class="raceSpeed"><b id="raceGear"></b><strong id="dragSpeed"></strong>MPH</div>
    <small id="shiftTip"></small>
   </div>
   <div id="trigger"><button id="powerShift"></button><small>W &nbsp; / &nbsp; Shift</small></div>
  </div>
 </div>
 <div id="ticket" class="raceCard">
  <div class="versus" id="verdict"></div>
  <h2 id="raceTitle"></h2>
  <strong id="elapsed"></strong>
  <div id="raceStats"></div>
  <button class="raceMain" id="again"></button>
  <div class="ticketFoot"><button id="otherRace">Change race</button><button id="quitRace">Free drive</button></div>
 </div>`
 hud.append(root)
 root.style.setProperty('--sweet',sweet*100+'%')
 const choices=root.querySelectorAll('[data-length]')
 const bulbs=root.querySelectorAll('.dragLights i')
 const lanes=[$('dragLeft'),$('dragRight')]
 const action=$('powerShift'),meter=$('dragMeter')
 const paintSound=()=>$('raceSound').innerHTML=$('engine').innerHTML=icon(audio.on?'sound':'silent')
 paintSound()
 $('raceSound').onclick=()=>{audio.toggle();paintSound();$('scene').focus()}
 function panel(){
  const invite=sim.phase==='invite',ticket=paused||sim.phase==='result'
  $('invitation').hidden=!invite
  $('ticket').hidden=!ticket
  $('raceLive').hidden=$('holdRace').hidden=invite||ticket
  $('leaveRace').hidden=!invite
  root.classList.toggle('onTrack',!invite&&!ticket)
  root.classList.toggle('stop',paused)
  root.classList.toggle('sprint',!sim.pads.length)
 }
 function select(id){
  road?.dispose()
  paused=false
  sim=dragRace(id,start)
  road=track(scene,sim)
  const {event}=sim
  for(const b of choices)b.setAttribute('aria-pressed',b.dataset.length===event.id)
  const record=best(event.id)
  set('raceDetail',event.detail)
  $('personal').hidden=!record
  set('personal',record?'Best '+formatTime(record):'')
  set('padTip',sim.pads.length?'Switch lanes for gold strips. Boost in sixth.':'Gas stays on. Hit boost in sixth gear.')
  panel()
  update(0)
 }
 function accept(){
  if(sim.phase!=='invite')return
  advance(performance.now())
  releaseAll();$('scene').focus()
  audio.unlock();sim.accept();panel();update(0);audio.signal(false)
 }
 function leave(){close(sim.car.finish===null?null:sim.finish)}
 function stats(){
  const c=sim.car,r=sim.rival,t=c.finish,id=sim.event.id
  let record=best(id),pb=false
  if(!paused&&t!==null&&(record===null||t<record)){
   pb=true;record=t
   try{localStorage.setItem(bestKey(id),String(t))}catch{}
  }
  if(sim.won&&!paused&&t!==null&&id==='quarter'){
   try{localStorage.setItem('vegas.nova.v1','1')}catch{}
  }
  const gap=sim.won?(r.finish===null?Math.ceil(sim.finish-r.s)+' m':(r.finish-t).toFixed(3)+' s')+' ahead':
   t===null?'Did not finish':(t-r.finish).toFixed(3)+' s behind'
  set('verdict',paused?sim.event.title+' · '+distance(sim.finish-c.s)+' left':gap+(pb?'  ·  New best':''))
  set('raceTitle',paused?'Paused':sim.won?'You win':'Nova wins')
  set('elapsed',formatTime(paused?Math.max(0,sim.time):t))
  const rows=[['Launch',c.falseStart?'Jump start':c.launch===null?'—':c.launch.toFixed(3)+' s'],['Perfect shifts',c.perfect+' / 5'],['Top speed',mph(c.peak)+' mph'],['Best time',formatTime(record)]]
  if(sim.pads.length)rows.push(['Strips',c.pads+' / '+sim.pads.length],['Lap one',formatTime(c.split??t)])
  $('raceStats').innerHTML=rows.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
  set('again',paused?'Resume':'Rematch')
  panel()
 }
 function pause(){
  if(paused||!['lights','running'].includes(sim.phase))return
  paused=true;releaseAll();audio.mute();stats()
 }
 function resume(){
  if(!paused)return
  advance(performance.now());releaseAll();$('scene').focus()
  paused=false;audio.unlock();panel()
 }
 for(const b of choices)b.onclick=()=>select(b.dataset.length)
 $('leaveRace').onclick=$('quitRace').onclick=leave
 $('holdRace').onclick=pause
 $('toStreet').onclick=()=>close(null,'street')
 $('dragMap').onclick=()=>atlas(sim)
 $('acceptRace').onclick=accept
 $('again').onclick=()=>{
  if(!paused){select(sim.event.id);accept()}
  else resume()
 }
 $('otherRace').onclick=()=>{releaseAll();select(sim.event.id);$('scene').focus()}
 // Trigger on contact so touch players get the same timing as keydown.
 function button(b,fn){
  b.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault();advance(performance.now());fn();$('scene').focus()
  }
  b.onclick=e=>{if(!e.detail){advance(performance.now());fn()}}
 }
 button(action,()=>sim.press())
 button($('dragLeft'),()=>sim.change(0))
 button($('dragRight'),()=>sim.change(1))
 function key(code){
  if(code==='KeyM'){audio.mute();releaseAll();atlas(sim);return}
  if(code==='Escape'){
   if(paused||sim.phase==='invite'||sim.phase==='result')leave()
   else pause()
   return
  }
  if(paused){if(code==='KeyP'||code==='Space')resume();return}
  if(sim.phase==='result'){if(code==='KeyR')$('again').click();return}
  if(sim.phase==='invite'){if(code==='Space')accept();return}
  if(code==='KeyP'||code==='Space')pause()
  if(code==='KeyC')hood=!hood
  if(['KeyW','ArrowUp','ShiftLeft','ShiftRight'].includes(code))sim.press()
  if(code==='ArrowLeft'||code==='KeyA')sim.change(0)
  if(code==='ArrowRight'||code==='KeyD')sim.change(1)
 }
 function dashboard(){
  const {car:c,rival:r,time:t,phase,event,pads}=sim
  const lights=phase==='lights',ready=c.launch===null,locked=c.falseStart&&c.launch>t
  const rpm=tach(c),top=c.gear===6,good=!top&&rpm>=sweet
  const pad=pads[c.next],gap=Math.round(c.s-r.s)
  set('dragTime',formatTime(Math.max(0,t)))
  set('dragLap',event.id==='loop'?(c.split?'Lap 2 / 2':'Lap 1 / 2'):event.title)
  set('toGo',distance(sim.finish-c.s))
  $('youDot').style.left=c.travel/event.distance*100+'%'
  $('novaDot').style.left=r.travel/event.distance*100+'%'
  set('raceGap',r.finish!==null?'Finish in '+Math.ceil(12-t+r.finish)+' s':gap===0?'Side by side':Math.abs(gap)+' m '+(gap>0?'ahead':'behind'))
  $('raceGap').style.color=gap<0?'var(--aqua)':'var(--gold)'
  $('staging').hidden=!lights&&!ready&&!locked&&t>.68
  $('staging').classList.toggle('green',!lights&&!locked)
  set('starter',lights?Math.ceil(-t)+'':locked?'Wait':ready&&t>1?'Launch':'Go!')
  bulbs.forEach((b,i)=>b.classList.toggle('lit',t>=i-3))
  set('callout',t<sim.until?sim.feedback:'')
  set('raceGear',String(c.gear))
  set('dragSpeed',String(mph(c.vs)))
  set('padNav',pad?(pad.lane?'Right ›':'‹ Left')+'  '+distance(pad.s-c.s):'Finish')
  $('padNav').classList.toggle('near',!!pad&&pad.s-c.s<208)
  for(const [i,b] of lanes.entries()){
   b.setAttribute('aria-pressed',c.lane===i)
   b.classList.toggle('target',pad?.lane===i&&c.lane!==i&&pad.s-c.s<260)
  }
  const burn=c.burn>0
  meter.style.setProperty('--rpm',100*(top?(burn?c.burn/2.85:+c.charged):rpm)+'%')
  meter.classList.toggle('topGear',top)
  root.classList.toggle('punch',good||!lights&&ready||top&&c.charged&&!burn)
  set('powerShift',lights||ready||locked?'Launch':!top?'Shift up':burn?'Boosting':c.charged?'Boost':'Empty')
  set('shiftTip',locked?'Jump start':lights?'Wait for green':ready?'Tap to go':!top?good?'Shift now':'Auto gas':burn?'Nitro':c.charged?'Boost ready':pad?'Hit gold strips':'Full gas')
 }
 function update(dt){
  if(!paused){
   clock+=dt
   const before=sim.phase,light=Math.floor(sim.time)
   sim.tick(dt)
   if(sim.phase==='result'&&before!=='result'){
    audio.mute();releaseAll();stats()
   }
   if(sim.phase==='running'||sim.phase==='lights'){
    const c=sim.car
    audio.update(true,true,sim.time<0?.28+.16*Math.sin(14*sim.time):.22+.78*tach(c),c.vs,c.boosting)
    if(light<0&&light!==Math.floor(sim.time))audio.signal(sim.time>=0)
    dashboard()
   }
  }
  road.draw();render(sim,hood&&sim.phase==='running')
  return !paused
 }
 select(id)
 return {key,update,pause,get paused(){return paused},get car(){return sim.car},
  pose(cam){camera=cam;return raceCamera(cam,sim,clock,reduce,hood)},
  dispose(){if(camera?.view?.enabled)camera.clearViewOffset();audio.mute();road.dispose();render(null);root.remove()}}
}
