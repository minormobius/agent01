import {capture,bindStick,releasePointers,inputGuard} from './input.js'
import {streetMap} from './streets.js'
import {fly} from './fly.js'
import {driving} from './drive.js'
import {threshold} from './hotel.js'
import {Vector3,Raycaster} from './three.js'
import {init} from './renderer.js'
import {point,length as L,wrap} from './ribbon.js'
import {$,label,icon,spots} from './controls.js'

const canvas=$('scene')
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const orbit={range:4690,az:-2.08,el:.47}
const street={s:3280,x:22.75,yaw:-.14,pitch:.12,eye:1.76}
const state={...orbit,...street,street:false,day:0,time:1}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const fine=matchMedia('(pointer:fine)').matches
const keys=new Set(),pointers=new Map()
let data,view,playing=false,spin=0,dirty=true,showPins=true,stick=[0,0],speed=1,previous=0
let selected='',selectedS=0,lastMove,dist,quality=1,slowFrames=0,lastMotion=0
let parked=null
const pins=[]
const anyDialog=()=>document.querySelector('dialog[open]')
function refresh(){dirty=true}
function sliders(){
 const s=wrap(state.s,L),lap=state.s>=L?2:1
 const key=selected&&Math.abs(s-selectedS)<25?selected:
  Object.keys(spots).reduce((a,b)=>Math.abs(s-data.landmarks[a][1])<Math.abs(s-data.landmarks[b][1])?a:b)
 $('entry').hidden=Math.abs(s-threshold)>38||state.eye>12||playing||Math.abs(state.x)>34
 const name=Math.abs(state.x)>25?data.streets.road(s,state.x,2)?.name||spots[key][0]:spots[key][0]
 if($('place').textContent!==name){$('place').innerHTML=icon('pin');$('place').append(name)}
 $('distance').textContent=(s/1000).toFixed(2)+' / 7.89 km'
 $('lap').textContent='Lap '+lap+' of 2 · '+Math.floor(state.s*180/L)+'° twist'
 $('route').value=state.s
 $('route').style.setProperty('--progress',state.s/(2*L)*100+'%')
 $('route').setAttribute('aria-valuetext',name+' · Lap '+lap+' · '+Math.round(s)+' metres')
 $('height').textContent=(state.eye<10?state.eye.toFixed(1):Math.round(state.eye))+' m'
}
function setupDestinations(){
 for(const key in spots){
  const b=document.createElement('button'),[name]=spots[key],[,s,h]=data.landmarks[key]
  b.innerHTML='<span>'+(s/1000).toFixed(2)+' km</span>'+name+'<small>'+h+' m</small>'+icon('right')
  b.onclick=()=>{$('list').close();visit(key)}
  b.title='Walk near '+name+' ('+h+' m tall)'
  b.dataset.place=key
  $('destinations').append(b)
 }
 for(const [i,key] of ['strat','sphere','bellagio','luxor','wheel','wynn','mandalay','paris','mgm'].entries()){
  const [x,s,h]=data.landmarks[key]
  const b=document.createElement('button')
  b.className='maplabel'+(i%2?' even':'')
  b.innerHTML='<span>'+spots[key][0]+'</span><i></i>'
  b.onclick=()=>visit(key)
  b.title='Walk near '+spots[key][0]
  $('labels').append(b)
  pins.push({b,key,p:[0,L].map(d=>new Vector3(...point(s+d,x,h+2)))})
 }
}
function labels(){
 $('labels').hidden=!showPins||state.street
 if($('labels').hidden)return
 const w=innerWidth,h=innerHeight
 const used=[]
 for(const {b,p} of pins){
  b.hidden=true
  if(used.length>=(w<680?3:4))continue
  const choices=p.map(pos=>pos.clone().project(view.camera))
  choices.sort((a,b)=>Math.hypot(b.x,b.y)-Math.hypot(a.x,a.y))
  for(const a of choices){
   const x=(a.x+1)*w/2,y=(1-a.y)*h/2
   const dir=y>h*.54?1:-1,ty=y+dir*(w<680?50:Math.max(25,h*.05)+21)
   if(a.z>1||x<57||x>w-57||ty<40||ty>h-130||
    (x<240&&ty<170)||(x>w-220&&ty<110)||(x>w-144&&ty>h*.27)||
    used.some(([u,v])=>Math.abs(x-u)<134&&Math.abs(ty-v)<74))continue
   used.push([x,ty]);b.hidden=false
   b.classList.toggle('below',dir>0)
   b.style.left=x+'px';b.style.top=y+'px'
   break
  }
 }
}
function play(value){
 playing=value;spin=0
 if(playing&&state.street&&Math.abs(state.x)>23){state.x=16;state.yaw=0}
 const text=state.street?'Cruise':'Auto-spin'
 $('playLabel').textContent=playing?'Pause':text
 $('playIcon').innerHTML=icon(playing?'pause':'play')
 $('play').dataset.playing=playing
 label('play',playing?'Pause':text)
 refresh()
}
function mode(walk){
 releasePointers();keys.clear()
 if(state.driver){
  const car=state.driver.car
  const offRoad=car.space||car.air||car.roof||car.ramp||state.driver.aircraft&&(!car.grounded||car.h>1)
  Object.assign(state,street,{s:car.s,x:car.x,pitch:-.095})
  if(!offRoad)data.streets.walk(state,-4.9*Math.cos(car.a),-4.9*Math.sin(car.a))
  state.yaw=Math.atan2(car.x-state.x,car.s-state.s)
  state.s=wrap(state.s,2*L)
  parked=state.driver.destroy();state.driver=null
  if(offRoad){parked=null;Object.assign(state,street,{s:wrap(car.s,2*L)})}
  keys.clear();pointers.clear();selected=''
 }
 state.street=walk
 document.body.classList.toggle('walking',walk)
 $('walk').setAttribute('aria-pressed',walk)
 $('orbit').setAttribute('aria-pressed',!walk)
 label('plus',walk?'Raise camera':'Zoom in')
 label('minus',walk?'Lower camera':'Zoom out')
 $('tip').innerHTML=walk?
  (fine?'WASD to move <b></b> Drag to look <b></b> Shift to run':'Stick to move <b></b> Swipe to look <b></b> Pinch for height'):
  (fine?'Drag to rotate <b></b> Scroll to zoom':'Drag to rotate <b></b> Pinch to zoom')
 play(false)
}
function takeOff(tour=false){
 if(state.driver)return
 mode(true)
 document.body.classList.remove('cinema')
 state.driver=fly(view,state.s,keys,()=>mode(true),advance,tour)
 parked=null
 canvas.focus();previous=performance.now()
}
function getIn(jump,spot){
 if(state.driver)return
 const resume=state.street&&parked&&Math.hypot(state.x-parked.car.x,wrap(state.s-parked.car.s+L,2*L)-L)<22
 if(!spot&&!resume&&state.street&&Math.abs(state.x)>24)spot={s:state.s,x:state.x,a:state.yaw}
 mode(true);keys.clear();pointers.clear();stick=[0,0]
 document.body.classList.remove('cinema')
 state.driver=driving(view,state.s,keys,reduce,()=>mode(true),advance,resume?parked:null,jump,spot)
 parked=null
 canvas.focus();previous=performance.now()
}
function visit(key){
 if(state.driver)mode(true)
 const [,back,x,yaw,pitch,eye=1.76]=spots[key]
 selected=key;selectedS=data.landmarks[key][1]-back
 Object.assign(state,{s:selectedS+(state.s>=L?L:0),x,yaw,pitch,eye})
 mode(true)
}
function zoom(f){
 if(state.street){
  const h=state.eye
  state.eye=clamp((h+13)*f-13,1.76,320)
  state.pitch=clamp(state.pitch-(state.eye-h)*.0014,-1.46,1.46)
 }else state.range=clamp(state.range/f,2050,9500)
 refresh()
}
function reset(){
 Object.assign(state,state.street?street:orbit)
 selected='';play(false)
}
let entering=false
function enterHotel(){
 if(entering)return
 entering=true
 location.href='casino.html'+(state.s>=L?'?lap=2':'')
}
window.addEventListener('pageshow',()=>{entering=false;keys.clear();stick=[0,0]})
function controls(){
 $('fly').onclick=()=>takeOff()
 $('drive').onclick=()=>getIn()
 $('casino').onclick=()=>visit('flamingo')
 $('entry').onclick=enterHotel
 $('clean').onclick=()=>{
  const clean=document.body.classList.toggle('cinema')
  $('clean').innerHTML=icon(clean?'eye':'eyeOff')
  label('clean',clean?'Show controls':'Hide controls')
  canvas.focus()
 }
 $('orbit').onclick=()=>mode(false)
 $('walk').onclick=()=>mode(true)
 $('plus').onclick=()=>zoom(state.street?2.45:1.23)
 $('minus').onclick=()=>zoom(state.street?1/2.45:1/1.23)
 $('home').onclick=reset
 $('landmarks').onclick=$('place').onclick=()=>$('list').showModal()
 $('pins').onclick=()=>{$('pins').setAttribute('aria-pressed',showPins=!showPins);refresh()}
 $('play').onclick=()=>play(!playing)
 $('speed').onclick=()=>{speed=speed===4?.25:speed*2;$('speed').textContent=speed+'×'}
 $('light').onclick=()=>{
  state.day=1-state.day
  document.body.classList.toggle('dusk',state.day===1)
  $('light').innerHTML=icon(state.day?'moon':'sun')
  label('light',state.day?'Switch to night':'Switch to dusk')
  refresh()
 }
 $('route').oninput=e=>{play(false);state.s=+e.target.value;state.x=clamp(state.x,-21,21);selected=''}
 $('flip').onclick=()=>{state.s=wrap(state.s+L,2*L);refresh()}
 canvas.onwheel=e=>{
  e.preventDefault()
  if(state.driver)return
  zoom(Math.exp(-.0016*clamp(e.deltaY*(e.deltaMode===1?16:1),-230,230)))
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  pointers.set(e.pointerId,e)
  const start=state.driver
  const single=pointers.size===1
  capture(canvas,e,event=>{
   pointers.delete(e.pointerId)
   if(!pointers.size){
    state.driver?.release()
    if(single&&start===state.driver&&event?.type==='pointerup'&&Math.hypot(event.clientX-e.clientX,event.clientY-e.clientY)<6)start?.pick(event.clientX,event.clientY)
   }
   if(performance.now()-lastMove>110)spin=0
  })
  if(!state.street)play(false)
  lastMove=performance.now()
  if(pointers.size===2)dist=pinch()
 }
 function pinch(){
  const [a,b]=pointers.values()
  return Math.max(3,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
 }
 canvas.onpointermove=e=>{
  const last=pointers.get(e.pointerId)
  if(!last)return
  pointers.set(e.pointerId,e)
  if(state.driver){
   state.driver.drag(e.clientX-last.clientX,e.clientY-last.clientY);return
  }
  if(pointers.size===2){
   const d=pinch();zoom(d/dist);dist=d;spin=0
  }else{
   const x=(e.clientX-last.clientX)*Math.min(.006,4/innerWidth),y=(e.clientY-last.clientY)*.0048
   if(state.street){
    state.yaw-=x;state.pitch=clamp(state.pitch+y,-1.46,1.46)
   }else{
    state.az-=x;state.el=clamp(state.el+y,-1.56,1.56)
    const now=performance.now()
    spin=reduce?0:clamp(-x*640/Math.max(12,now-lastMove),-2.3,2.3)
    lastMove=now
   }
  }
  refresh()
 }
 canvas.ondblclick=e=>{
  if(state.street)return
  const ray=new Raycaster()
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},view.camera)
  const hit=ray.intersectObject(view.city)[0]
  if(!hit)return
  // Pick the nearest ribbon station and the surface facing the viewer.
  const pos=hit.point,s=wrap(Math.atan2(-pos.z,pos.x)*L/(2*Math.PI))
  const a=new Vector3(...point(s,0,100)),b=new Vector3(...point(s+L,0,100))
  Object.assign(state,street,{s:s+(a.distanceTo(view.camera.position)<b.distanceTo(view.camera.position)?0:L)})
  selected='';mode(true)
 }
 const joy=$('joystick')
 function moveStick(e){
  advance(performance.now())
  const r=joy.getBoundingClientRect()
  let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const scale=Math.min(1,32/Math.max(1,Math.hypot(x,y)))
  stick=[x*scale/32,-y*scale/32]
  $('knob').style.transform='translate('+x*scale+'px,'+y*scale+'px)'
 }
 bindStick(joy,()=>play(false),moveStick,e=>{
  if(e)advance(performance.now())
  stick=[0,0];$('knob').style.transform='none'
 })
 window.onkeydown=e=>{
  if(anyDialog()||e.ctrlKey||e.metaKey||e.altKey)return
  if(state.driver){
   if(e.code==='Tab'||e.code==='Enter')return
   if(e.code==='Space'&&e.target.matches('button:focus-visible'))return
   e.preventDefault()
   if(!e.repeat){advance(performance.now());keys.add(e.code);state.driver.key(e.code)}
   return
  }
  if(e.target===$('route')&&e.key.startsWith('Arrow'))return
  if(e.code==='KeyF'&&!e.repeat){takeOff();return}
  if(e.code==='KeyH'||e.key==='Escape'&&document.body.classList.contains('cinema'))$('clean').click()
  else if(e.key==='Escape'&&state.street)mode(false)
  if(e.code==='Space'&&(!e.target.matches('button:focus-visible')||e.target===$('play'))){
   e.preventDefault();if(!e.repeat)play(!playing)
  }
  if(e.code==='KeyR')reset()
  if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyW','KeyA','KeyD','KeyS','ShiftLeft','ShiftRight'].includes(e.code)){
   e.preventDefault();advance(performance.now());keys.add(e.code);if(playing)play(false)
  }
 }
 window.onkeyup=e=>{if(keys.has(e.code)){advance(performance.now());keys.delete(e.code)}}
 inputGuard(dialog=>{
  keys.clear();pointers.clear();stick=[0,0];spin=0
  if(!dialog)state.driver?.pause()
 })
 window.onresize=()=>{view.resize(quality);refresh()}
}
function update(dt){
 if(state.driver){if(state.driver.update(dt))refresh();return}
 const pressed=(a,b)=>+(keys.has(a)||keys.has(b))
 const right=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')
 const forward=pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')
 if(playing||forward||right||stick[0]||stick[1]||Math.abs(spin)>.005)refresh()
 if(state.street){
  const rate=pressed('ShiftLeft','ShiftRight')?26:2.25
  const ds=forward*rate+stick[1]*12,dx=right*rate+stick[0]*8
  const a=state.yaw
  if(ds||dx||playing){
   data.streets.walk(state,dt*(ds*Math.cos(a)-dx*Math.sin(a)+(playing?45*speed:0)),dt*(ds*Math.sin(a)+dx*Math.cos(a)))
   state.s=wrap(state.s,2*L)
  }
  if(!playing&&(ds||dx)&&state.x>=21.9&&state.x<28&&state.eye<4&&Math.abs(wrap(state.s)-threshold)<3.4)enterHotel()
 }else if(!pointers.size){
  state.az+=dt*(spin+right+(playing?.125:0))
  state.el=clamp(state.el+dt*forward,-1.56,1.56)
  spin*=Math.exp(-dt*4.2)
 }
}
// Integrate through input releases too, even if the entire gesture fits
// between two frames. Ignore long stalls when resuming a background tab.
function advance(now){
 const dt=clamp((now-previous)*.001,0,.35)
 previous=now
 if(document.hidden||anyDialog())return
 update(dt)
 if(!state.driver?.paused&&(!reduce||dirty))state.time+=dt
}
function animate(){
 requestAnimationFrame(animate)
 const now=performance.now(),elapsed=now-previous
 advance(now)
 if(document.hidden||anyDialog())return
 if(elapsed>76&&now-view.last<650)slowFrames++
 if(dirty)lastMotion=now
 const fast=slowFrames>=2&&now-lastMotion<480
 // For a slower GPU, restore full resolution when the camera settles.
 const scale=state.driver?(fast?.74:.97):fast?.64:1
 if(quality!==scale){quality=scale;view.resize(quality);refresh()}
 if(!dirty&&(state.driver?.paused||reduce||now-view.last<(slowFrames>=2?250:state.street?50:100)))return
 if(state.street&&!state.driver)sliders()
 if(parked&&(!state.street||Math.hypot(state.x-parked.car.x,wrap(state.s-parked.car.s+L,2*L)-L)>22))parked=null
 view.draw(state,parked);view.last=now
 labels();dirty=false
}
function fallback(){
 $('loading').classList.add('error')
 $('loading').innerHTML='<p>This view needs WebGL 2. Try enabling hardware acceleration, then reload.</p><button>Reload</button><a href="casino.html">Casino floor</a>'
 $('loading').querySelector('button').onclick=()=>location.reload()
 canvas.style.background='center / contain no-repeat url(assets/cover.jpg)'
}
try{
 const [city,names,clearance,airfield]=await Promise.all(['city','streets','clearance','airfield'].map(async file=>
  (await fetch('assets/'+file+'.json')).json()))
 const [,x,s]=airfield.pads.find(([n])=>n===17)
 data={...city,names,clearance,airfield,buildings:city.buildings.concat(airfield.hangars),
  landmarks:{...city.landmarks,heliport:[x,s,4]}}
 data.streets=streetMap(data)
 view=init(canvas,data)
 controls()
 setupDestinations()
 const params=new URLSearchParams(location.search)
 mode(params.has('walk'))
 if(Object.hasOwn(spots,params.get('place')))visit(params.get('place'))
 if(params.get('lap')==='2')state.s+=L
 if(params.has('cruise')){mode(true);play(true)}
 if(params.has('fly'))takeOff(params.has('tour'))
 else if(params.has('street')){
  const spot=data.streets.start(params.get('street'))
  if(params.get('lap')==='2')spot.s+=L
  Object.assign(state,{x:spot.x,s:spot.s,yaw:spot.a,pitch:0})
  mode(true)
  if(!params.has('walk'))getIn(null,spot)
 }else if(params.has('drive')||params.has('jump'))getIn(params.has('jump')?params.get('jump')||'mgm':null)
 if(state.driver){
  for(const mode of ['space','cross','orbit'])if(params.has(mode))state.driver.navigate(mode==='space'?'free':mode)
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
 animate()
 $('loading').hidden=true
}catch(e){console.error(e);fallback()}
