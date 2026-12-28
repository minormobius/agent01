import {bindStick} from './input.js'

// Fractions of the rail, from the top down. Reserve space to hit both
// stops even on a short screen. Boost is a separate notch above full gas.
const boost=110,full=.16,zero=.73,detent=.092
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
function levelAt(y){
 if(y<full/2)return boost
 if(Math.abs(y-zero)<detent)return 0
 const distance=y<zero?zero-full-detent:1-zero-detent
 const power=clamp((Math.abs(y-zero)-detent)/distance,0,1)
 return Math.round(Math.sign(zero-y)*power*100)
}
function position(level){
 if(level===boost)return 0
 if(!level)return zero
 return level>0?zero-detent-level/100*(zero-full-detent):zero+detent-level/100*(1-zero-detent)
}

// Take up a little play around each axis. In particular, steering straight
// across a ramp shouldn't accidentally pitch into free flight.
function axis(t){
 const u=Math.max(0,(Math.abs(t)-.12)/.88)
 return Math.sign(t)*u*(.62+.38*u)
}

export function vehicleControls(hud,advance,press,pilot=false){
 hud.insertAdjacentHTML('beforeend',`
  <div id="yoke" role="group" aria-label="${pilot?'Turn and climb or descend':'Steer and pitch in the air'}">
   <svg viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="39"/>
    <path d="M22 60H98M60 22V98"/>
    <path class="axis" d="M15 54l-6 6 6 6m90-12 6 6-6 6"/>
    <path class="axis vertical" d="M54 15l6-6 6 6m-12 90 6 6 6-6"/>
   </svg>
   <i></i>
  </div>
  <div id="throttle" role="slider" tabindex="0" aria-orientation="vertical"
   aria-label="Throttle" aria-valuemin="-100" aria-valuemax="${boost}">
   <div class="rail" aria-hidden="true">
    <i></i><b class="top">Boost</b><b class="idle">0</b>
    <b class="reverse">${pilot?'Back':'Brake'}</b><strong></strong>
   </div>
  </div>`)
 const stick=hud.querySelector('#yoke'),knob=stick.querySelector('i')
 const slider=hud.querySelector('#throttle'),rail=slider.firstElementChild
 rail.style.setProperty('--zero',100*zero+'%')
 let steer=0,pitch=0,level,offset
 function center(){
  steer=pitch=0
  knob.style.transform=''
 }
 function set(value){
  if(value===level)return
  level=value
  const y=position(value)
  rail.style.setProperty('--level',100*y+'%')
  slider.classList.toggle('negative',value<0)
  slider.classList.toggle('boost',value===boost)
  slider.classList.toggle('neutral',!value)
  slider.classList.toggle('low',y>.87)
  const label=value===boost?'Boost':value+'%'
  rail.lastElementChild.textContent=label
  slider.setAttribute('aria-valuenow',value)
  slider.setAttribute('aria-valuetext',value?label:'Neutral')
 }
 bindStick(stick,press,e=>{
  const r=stick.getBoundingClientRect(),range=r.width*.32
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const scale=Math.max(range,Math.hypot(x,y))
  steer=axis(x/scale);pitch=axis(-y/scale)
  knob.style.transform='translate('+range*x/scale+'px,'+range*y/scale+'px)'
 },center,advance)
 bindStick(slider,press,(e,start)=>{
  const r=rail.getBoundingClientRect()
  if(start){
   const gap=e.clientY-r.top-position(level)*r.height
   offset=Math.abs(gap)<Math.min(14,detent*r.height)?gap:0
  }
  set(levelAt((e.clientY-r.top-offset)/r.height))
 },event=>{
  if(event?.type!=='pointerup'&&event?.type!=='touchend')set(0)
 },advance)
 slider.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const lower=level===boost?100:level-5
  const targets={ArrowUp:level+5,ArrowRight:level+5,ArrowDown:lower,ArrowLeft:lower,Home:-100,End:boost,Digit0:0}
  if(!Object.hasOwn(targets,e.code))return
  e.stopPropagation();e.preventDefault()
  advance(performance.now())
  if(!press())return
  const value=targets[e.code]
  set(value>100?boost:clamp(value,-100,100))
 }
 set(0)
 return {
  reset(){center();set(0)},
  read(keys,airborne=true){
   const down=(a,b)=>keys.has(a)||keys.has(b)
   const gas=down('KeyW','ArrowUp'),brake=down('KeyS','ArrowDown')
   const fast=down('ShiftLeft','ShiftRight')
   const turn=+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
   const lift=+keys.has('KeyE')-keys.has('KeyQ')
   stick.classList.toggle('pitchable',airborne)
   return {
    gas:gas?1:brake||fast?0:clamp(level/100,0,1),
    brake:brake?1:gas||fast?0:Math.max(0,-level/100),
    boost:fast||(!brake&&!gas&&level===boost),
    steer:turn||steer,pitch:lift||(airborne?pitch:0)
   }
  }
 }
}
