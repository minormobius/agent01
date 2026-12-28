// One owner per pointer. A release can arrive at the window, a dialog,
// or a re-mounted HUD before the browser dispatches lostpointercapture.
const owners=new Map(),interrupted=new Set()
let lastUp
function release(id,event){
 const owner=owners.get(id)
 if(!owner)return
 owners.delete(id)
 // A dialog can replace a control under a still-held finger. Some browsers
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
 // If capture fails, never leave a control armed.
 try{element.setPointerCapture(id)}catch{release(id)}
}
export function releasePointers(){
 for(const id of [...owners.keys()])release(id)
}
// Each stick or slider owns one contact. A different finger can still drag
// the scene. Integrate previous input before applying a change between frames.
export function bindStick(el,start,move,reset,advance){
 let active=null
 el.onpointerdown=e=>{
  if(active!==null||e.button!==0)return
  e.preventDefault()
  advance?.(performance.now())
  if(start()===false)return
  active=e.pointerId
  el.classList.add('active')
  capture(el,e,event=>{
   active=null
   el.classList.remove('active')
   if(event)advance?.(performance.now())
   reset(event)
  })
  if(active!==null)move(e,true)
 }
 el.onpointermove=e=>{
  if(e.pointerId!==active)return
  advance?.(performance.now())
  if(active!==null)move(e,false)
 }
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
  if(e.target.closest('canvas,button,#joystick,#stick,#yoke,#throttle')){e.preventDefault();releasePointers()}
 })
 // Keep browser gestures out of the simulation. Pointer events still
 // reach the scene for camera gestures and independent thumb controls.
 const block={capture:true,passive:false}
 for(const type of ['gesturestart','gesturechange','gestureend']){
  window.addEventListener(type,e=>e.preventDefault(),block)
 }
 window.addEventListener('touchmove',e=>{
  if(e.cancelable&&e.touches.length>1)e.preventDefault()
 },block)
 window.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)e.preventDefault()
 },block)
 window.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&['KeyA','Equal','Minus','Digit0','NumpadAdd','NumpadSubtract','Numpad0'].includes(e.code))e.preventDefault()
 },true)
}
