import {navigation} from './navigation.js'
import {rotorSound} from './roar.js'
import * as T from './three.js'
import {point,frame,length as L,wrap} from './ribbon.js'
import {holdButtons,releasePointers} from './input.js'
import {aircraft} from './aircraft.js'
import {helicopterRun} from './pilot.js'
import {$,icon} from './controls.js'

export function fly(view,start,keys,exit,advance,tour){
 const sim=helicopterRun(start,view.airfield,view.roofs),c=sim.car
 c.tour=tour
 const audio=rotorSound()
 if(navigator.userActivation?.isActive)audio.unlock()
 const ship=aircraft(view.scene,0xffb11e)
 const hud=document.createElement('div')
 hud.id='cockpit'
 hud.className='aviation'
 const pedal=(name,label,text)=>'<button data-hold="'+name+'" aria-label="'+label+'">'+text+'</button>'
 hud.innerHTML=`
 <div id="raceTop">
  <button id="out" class="glass"><span>${icon('right')}</span>Exit flight</button>
  <div class="headTools">
   <button class="glass" id="tour" title="Toggle sightseeing (T)">Tour</button>
   <button class="glass circle" id="rotors" aria-label="Toggle rotor sound" title="Toggle rotor sound">${icon('sound')}</button>
   <button class="glass circle" id="pad" title="Return to helipad (R)" aria-label="Return to helipad">${icon('reset')}</button>
   <button class="glass circle" id="freeze" aria-label="Pause">${icon('pause')}</button>
  </div>
 </div>
 <div id="flightData" class="glass"><b id="sector"></b><span id="telemetry"></span></div>
 <div id="flightKeys"><span>W / S &nbsp; Fly</span><span>A / D &nbsp; Turn</span><span>E / Q &nbsp; Rise / descend</span><span>Shift &nbsp; Boost</span><span>C &nbsp; View</span></div>
 <div id="flightPads">
  <div>${pedal('left','Turn left','↶')}${pedal('right','Turn right','↷')}
   ${pedal('reverse','Reverse','Back')}${pedal('forward','Fly forward','Fly')}</div>
  <div>${pedal('fast','Boost','Boost')}${pedal('rise','Climb','↑')}${pedal('drop','Descend','↓')}</div>
 </div>
 <button class="glass" id="nose">Nose view</button>
 <button class="glass" id="flyResume" hidden>Resume flight</button>`
 document.body.classList.add('driving');document.body.append(hud)
 let paused=false,nose=false,changed=true,az=0,tilt=0,drag=false
 const held=holdButtons(hud,advance,()=>{if(paused)return false;audio.unlock();return true})
 function release(){keys.clear();releasePointers();drag=false}
 function pause(value=true){
  release();paused=value;changed=true;audio.update(c,paused)
  $('freeze').innerHTML=icon(value?'play':'pause')
  $('freeze').setAttribute('aria-label',value?'Resume':'Pause')
  $('flyResume').hidden=!value
  $('scene').focus()
 }
 function toggleTour(){release();if(c.space)sim.reset();c.tour=!c.tour;c.climb=0;pause(false)}
 function camera(){nose=!nose;az=tilt=0;changed=true;$('nose').textContent=nose?'Chase view':'Nose view'}
 function reset(){sim.reset();az=tilt=0;pause(false)}
 $('rotors').onclick=()=>{$('rotors').innerHTML=icon(audio.toggle()?'sound':'silent');audio.update(c,paused)}
 $('tour').onclick=()=>{audio.unlock();toggleTour()}
 $('pad').onclick=reset
 $('nose').onclick=camera
 $('freeze').onclick=()=>pause(!paused)
 $('flyResume').onclick=()=>pause(false)
 $('out').onclick=exit
 const nav=navigation(hud,view,sim,true,release,()=>{audio.unlock();pause(false)})
 function key(code){
  if(nav.key(code))return
  if(code==='Escape'){exit();return}
  audio.unlock()
  if(code==='KeyC')camera()
  if(code==='KeyT')toggleTour()
  if(code==='KeyR')reset()
  if(code==='Space'||code==='KeyP')pause(!paused)
 }
 function update(dt){
  if(paused&&!changed)return false
  changed=false
  const down=(n,...codes)=>+(held(n)||codes.some(k=>keys.has(k)))
  if(!paused){
   sim.tick(dt,{
    move:down('forward','KeyW','ArrowUp')-down('reverse','KeyS','ArrowDown'),
    yaw:down('right','KeyD','ArrowRight')-down('left','KeyA','ArrowLeft'),
    lift:down('rise','KeyE')-down('drop','KeyQ'),
    fast:down('fast','ShiftLeft','ShiftRight')
   })
   if(!drag){az*=Math.exp(-dt*4);tilt*=Math.exp(-dt*4)}
  }
  audio.update(c,paused)
  ship.pose(c.s,c.x,c.h,c.a,c.pitch,c.roll,c.time,true,c.space)
  nav.update(paused)
  ship.root.visible=!nose
  const id=sim.pad(),z=wrap(c.s)
  const where=c.grounded?(id!=null?'Helipad '+(id||'LAS'):'Landed'):c.tour?'Strip tour':c.x>300&&z<1600?'Harry Reid':z<2950?'South Strip':z<5070?'Center Strip':'North Strip'
  $('sector').textContent=where
  $('telemetry').textContent=Math.round(c.h)+' m  ·  '+Math.round(Math.hypot(c.vs,c.vx)*2.237)+' mph  ·  Lap '+(wrap(c.s,2*L)>=L?2:1)
  $('tour').setAttribute('aria-pressed',String(c.tour))
  return true
 }
 update(0)
 function pose(camera){
  if(c.space)return nav.pose(camera,nose,az,tilt)
  const f=frame(c.s),angle=c.a+az
  const up=new T.Vector3(...f.up),ahead=new T.Vector3(...f.forward).multiplyScalar(Math.cos(angle)).addScaledVector(new T.Vector3(...f.right),Math.sin(angle))
  const pos=new T.Vector3(...point(c.s,c.x,2.09+c.h))
  const pitch=Math.max(-.21,Math.min(1.1,tilt+.24*Math.min(1,c.h/100)))
  camera.up.copy(up).applyAxisAngle(ahead,-c.roll*.44)
  if(nose){
   camera.position.copy(pos).addScaledVector(up,2)
   camera.lookAt(camera.position.clone().addScaledVector(ahead,Math.cos(pitch)).addScaledVector(up,-Math.sin(pitch)))
  }else{
   const range=camera.aspect<.81?16:14
   camera.position.copy(pos).addScaledVector(ahead,-range*Math.cos(pitch)).addScaledVector(up,5.9+range*Math.sin(pitch))
   camera.lookAt(pos.clone().addScaledVector(up,1.65).addScaledVector(ahead,4.8))
  }
  camera.fov=camera.aspect<.81?82:60
  return 0
 }
 return {navigate:nav.choose,pick:nav.pick,beacon:nav.beacon,get paused(){return paused},car:c,aircraft:true,update,pose,pause,key,drag(dx,dy){drag=true;changed=true;az-=dx*.006;tilt=Math.min(.85,Math.max(-.21,tilt+dy*.005))},
  release(){drag=false},destroy(){release();ship.dispose();audio.dispose();hud.remove();document.body.classList.remove('driving');return null}}
}
