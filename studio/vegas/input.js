// One owner per pointer. A release can arrive at the window, a dialog,
// or a re-mounted HUD before the browser dispatches lostpointercapture.
const owners=new Map(),interrupted=new Set()
let lastUp
function release(id,event){
 const owner=owners.get(id)
 if(!owner)return
 owners.delete(id)
 // A dialog can replace a pedal under a still-held finger. Some browsers
 // send the resulting click to the new UI even after releasePointerCapture.
 if(!event||event.type==='lostpointercapture'){
  interrupted.add(id)
  // A pointer lost on pagehide may never come back.
  if(interrupted.size>32)interrupted.delete(interrupted.values().next().value)
 }
 const {element,end}=owner
 // The native pointer can already be gone (e.g. during a page switch).
 try{if(element.hasPointerCapture(id))element.releasePointerCapture(id)}catch{}
 end(event)
}
export function capture(element,e,end){
 const id=e.pointerId
 release(id)
 owners.set(id,{element,type:e.pointerType,end})
 // If capture fails, never leave a pedal armed.
 try{element.setPointerCapture(id)}catch{release(id)}
}
export function releasePointers(){
 for(const id of [...owners.keys()])release(id)
}
export function bindStick(element,start,move,reset){
 let active=null
 element.onpointerdown=e=>{
  if(active!==null||e.button!==0)return
  e.preventDefault()
  active=e.pointerId
  start()
  move(e)
  capture(element,e,end=>{active=null;reset(end)})
 }
 element.onpointermove=e=>{if(e.pointerId===active)move(e)}
}
export function holdButtons(hud,advance,press){
 const held=new Map()
 for(const b of hud.querySelectorAll('[data-hold]')){
  b.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault()
   advance(performance.now())
   if(!press())return
   const id=e.pointerId
   held.set(id,b)
   b.classList.add('down')
   capture(b,e,event=>{
    if(event)advance(performance.now())
    held.delete(id)
    if(![...held.values()].includes(b))b.classList.remove('down')
   })
  }
 }
 return name=>[...held.values()].some(b=>b.dataset.hold===name)
}
window.addEventListener('pointerdown',e=>{
 release(e.pointerId);interrupted.delete(e.pointerId);lastUp=undefined
},true)
window.addEventListener('click',e=>{
 const id=e.pointerId??lastUp
 if(e.detail&&interrupted.delete(id)){
  e.preventDefault()
  e.stopImmediatePropagation()
 }
},true)
for(const type of ['pointerup','pointercancel']){
 window.addEventListener(type,e=>{
  lastUp=e.pointerId
  release(e.pointerId,e)
  if(type==='pointercancel')interrupted.delete(e.pointerId)
 },true)
}
window.addEventListener('lostpointercapture',e=>{
 if(owners.get(e.pointerId)?.element===e.target)release(e.pointerId,e)
},true)
window.addEventListener('pointermove',e=>{
 if(!(e.buttons&1)&&e.pointerType!=='touch')release(e.pointerId,e)
},true)
window.addEventListener('pointerout',e=>{
 if(e.relatedTarget===null&&e.pointerType==='mouse')release(e.pointerId,e)
},true)
for(const type of ['touchend','touchcancel']){
 window.addEventListener(type,e=>{
  // Safari can omit pointerup. Touch targets stay tied to the original
  // control even after a finger slides across the screen.
  for(const [id,o] of owners){
   if(o.type==='touch'&&![...e.touches].some(t=>o.element.contains(t.target)))release(id,e)
  }
 },{capture:true,passive:true})
}
export function inputGuard(stop){
 const cancel=()=>{releasePointers();stop()}
 for(const type of ['blur','pagehide'])window.addEventListener(type,cancel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
 document.addEventListener('focusin',e=>{
  if(e.target.closest('dialog')){releasePointers();stop(true)}
 })
 for(const type of ['selectstart','dragstart'])document.addEventListener(type,e=>e.preventDefault())
 document.addEventListener('contextmenu',e=>{
  if(e.target.closest('canvas,button,#joystick,#stick')){e.preventDefault();releasePointers()}
 })
 window.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyA')e.preventDefault()
 },true)
}
