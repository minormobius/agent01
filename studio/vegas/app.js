import {governor,monitor} from './quality.js'
const adapt=governor(),traceFrame=monitor()
import {stripMap} from './strip-map.js'
import {closest,indoor,initial,roofId} from './interiors.js'
import {stand,exitVehicle,towardStrip,edgeDistance,leap,runUp,pull,retry,toggleSuit,glide,walk,toRim} from './parachute.js'
import {windSound} from './roar.js'
import {jumps} from './flight.js'
import {capture,bindStick,releasePointers,inputGuard} from './input.js'
import {streetMap} from './streets.js'
import {fly} from './fly.js'
import {driving} from './drive.js'
import {threshold,crossedDoor} from './hotel.js'
import {Vector3,Raycaster} from './three.js'
import {init} from './renderer.js'
import {point,length as L,wrap} from './ribbon.js'
import {$,label,icon,spots} from './controls.js'

const canvas=$('scene'),wind=windSound()
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const orbit={range:4690,az:-2.08,el:.47}
const street={suitReady:false,h:0,roof:null,glide:null,run:0,s:3280,x:22.75,yaw:-.14,pitch:.12,eye:1.76}
const state={...orbit,...street,street:false,day:0,time:1}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const fine=matchMedia('(pointer:fine)').matches
const keys=new Set(),pointers=new Map()
let data,view,playing=false,spin=0,dirty=true,showPins=true,stick=[0,0],speed=1,previous=0
let selected='',selectedS=0,lastMove,dist,quality=1
let parked=null
const pins=[]
const anyDialog=()=>document.querySelector('dialog[open]')
function refresh(){dirty=true}
function closeToVehicle(){
 if(!parked||!state.street)return false
 const c=parked.car
 return Math.abs(c.h-state.h)<3&&Math.hypot(state.x-c.x,wrap(state.s-c.s+L,2*L)-L)<22
}
function onLedge(){
 return !!(state.street&&!state.driver&&!state.glide&&(state.roof||toRim(state)<26))
}
let address,returned
function sliders(){
 const ledge=onLedge(),roof=state.roof
 document.body.classList.toggle('ledge',ledge)
 $('board').hidden=!closeToVehicle()
 if(!$('board').hidden){
  const caption=parked.aircraft?'Board heli':'Enter car'
  if($('board').textContent!==caption)$('board').textContent=caption
 }
 if(ledge){
  const title=state.run?'Cancel':state.suitReady?'Wing jump':'Jump'
  $('equip').setAttribute('aria-pressed',String(state.suitReady))
  if($('leap').lastChild.nodeValue!==title)$('leap').lastChild.nodeValue=title
  $('roofNote').textContent=state.run?'Run-up · '+Math.ceil(state.run)+' m':state.suitReady?'Wingsuit ready':roof?'Freefall · Manual pull':'Jump to the other lap'
 }

 const s=wrap(state.s,L),lap=state.s>=L?2:1
 const key=selected&&Math.abs(s-selectedS)<25?selected:
  Object.keys(spots).reduce((a,b)=>Math.abs(s-data.landmarks[a][1])<Math.abs(s-data.landmarks[b][1])?a:b)
 const flamingo=!roof&&Math.abs(s-threshold)<=38&&state.x>=-17&&state.x<=26
 const nearest=flamingo?data.flamingo:roof&&roofId(returned,lap)===roof.id?returned:closest(data.sites,s,state.x,roof,lap)
 $('entry').hidden=!nearest||state.eye>12||playing||!!state.run||!!parked&&closeToVehicle()
 if(nearest&&nearest!==address){
  $('entry').firstChild.textContent='Enter '+nearest.name+' '
 }
 address=nearest
 const name=roof?(nearest?.name||jumps.find(j=>j.roof===roof.id)?.name||'Rooftop'):ledge?'Outer rim':Math.abs(state.x)>25?data.streets.road(s,state.x,2)?.name||spots[key][0]:spots[key][0]
 if($('place').textContent!==name){$('place').innerHTML=icon('pin');$('place').append(name)}
 $('distance').textContent=roof?Math.round(state.h)+' m up':(s/1000).toFixed(2)+' / 7.89 km'
 $('lap').textContent='Lap '+lap+' of 2 · '+Math.floor(state.s*180/L)+'° twist'
 $('route').value=state.s
 $('route').style.setProperty('--progress',state.s/(2*L)*100+'%')
 $('route').setAttribute('aria-valuetext',name+' · Lap '+lap+' · '+Math.round(s)+' metres')
 $('height').textContent=(state.eye<10?state.eye.toFixed(1):Math.round(state.eye))+' m'
}
function overlook(id,base,heading){
 Object.assign(state,street)
 const route=id==='hotels'?{roof:'encore',offset:.525}:id==='wrap'?{roof:'resorts',offset:.57}:null
 state.suitReady=!!route
 const roof=route?.roof||id
 const j=jumps.find(j=>j.roof>=0&&j.id===roof)||jumps.find(j=>j.id==='encore')
 if(id==='rim'){
  Object.assign(state,{s:3350+base,x:-588,yaw:-Math.PI/2,pitch:-.25})
 }else{
  Object.assign(state,{s:j.s+base,x:j.x,pitch:-.38})
  // Aim along the Wynn frontage or across the boulevard to the outer rim.
  state.yaw=heading??(towardStrip(state)-(route?.offset||0))
  stand(state,view.roofs.sample(state.s,state.x))
  const d=Math.max(0,edgeDistance(state,view.roofs)-2)
  state.s+=d*Math.cos(state.yaw);state.x+=d*Math.sin(state.yaw)
  stand(state,view.roofs.sample(state.s,state.x))
 }
 selected='';parked=null;mode(true)
}
function overview(){
 view.atlas({car:{s:state.s,x:state.x||0,a:state.yaw||0}})
}
function setupDestinations(){
 for(const [place,title,sub] of [['road','Street race','6 cars · Traffic'],['atlas','Strip map','Roads and ramps'],['races','Midnight Drag','Head-to-head race'],['heists','Heists','Scavenger hunt'],['inside','Grand Canal','The Venetian'],['buildings','All interiors',data.sites.length+' addresses']]){
  const b=document.createElement('button')
  b.dataset.place=place
  b.innerHTML='<span>✧</span>'+title+'<small>'+sub+'</small>'+icon('right')
  b.onclick=()=>{
   if(place==='road'){$('list').close();return getIn(null,null,'street')}
   if(place==='atlas'){$('list').close();return overview()}
   if(place==='races'){$('list').close();return $('races').click()}
   if(place==='heists')return $('heists').click()
   location.href=indoor('venetian',state.s>=L?2:1,2)+(place==='buildings'?'&browse':'')
  }
  $('destinations').append(b)
 }
 const cabaret=document.createElement('button')
 cabaret.dataset.place='club'
 cabaret.innerHTML='<span>✦</span>Knot Room<small>Flamingo cabaret</small>'+icon('right')
 cabaret.onclick=()=>{
  $('list').close()
  location.href='club.html'+(state.s>=L?'?lap=2':'')
 }
 $('destinations').append(cabaret)

 for(const [id,title,sub] of [['hotels','Hotel run','Wingsuit'],['wrap','Rim run','Wingsuit'],['encore','Encore rooftop','Freefall'],['rim','Outer rim','Jump']]){
  const b=document.createElement('button')
  b.innerHTML=icon(sub==='Wingsuit'?'wingsuit':'chute')+title+'<small>'+sub+'</small>'+icon('right')
  b.onclick=()=>{$('list').close();overlook(id,state.s>=L?L:0)}
  b.dataset.place=id
  $('destinations').append(b)
 }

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
  const {car,aircraft}=state.driver
  Object.assign(state,street)
  exitVehicle(state,car,aircraft,view)
  state.s=wrap(state.s,2*L)
  const sim=state.driver.destroy()
  parked=state.glide?null:sim;state.driver=null
  keys.clear();pointers.clear();selected=''
 }
 state.run=0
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
 syncGlide()
}
function syncGlide(){
 document.body.classList.toggle('gliding',!!state.glide)
 if(state.glide){
  document.body.classList.remove('ledge','cinema')
  $('entry').hidden=true
  instruments()
 }else wind.update(null)
 refresh()
}
function instruments(){
 const g=state.glide
 wind.update(g)
 const set=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text}
 const packed=g.pullTime===null,open=g.opening>=1
 const name=g.paused?'Paused':packed?(g.suit?'Wingsuit':'Freefall'):!open?'Opening':g.dive?'Diving':'Canopy'
 set('wingStatus',name+' · '+(g.side?'Rim':'Lap '+(wrap(state.s,2*L)>=L?2:1)))
 const sink=-g.v.dot(g.f.up)
 const low=packed&&!g.side&&sink>3&&g.clearance<Math.max(26,1.8*sink)
 $('altimeter').classList.toggle('low',low)
 $('pull').classList.toggle('low',low)
 $('suit').hidden=!packed
 $('suit').setAttribute('aria-pressed',String(g.suit))
 set('suitLabel',g.suit?'Fold suit':'Wingsuit')
 $('pull').hidden=open
 $('pull').disabled=!packed
 set('pullLabel',low?'Pull now':packed?'Pull chute':'Opening')
 $('dive').hidden=!open
 $('glideHUD').classList.toggle('crashed',!!g.impact)
 $('impact').hidden=!g.impact
 if(g.impact){
  set('result',g.impact)
  set('stats',g.time.toFixed(1)+' s in flight · '+Math.round(g.peak*2.237)+' mph peak')
 }
 set('altitude',Math.round(g.clearance)+' m')
 set('airspeed',Math.round(g.speed*2.237)+' mph')
 set('glideView',g.first?'Chase view':'First person')
 set('glidePause',g.paused?'Resume':'Pause')
 $('dive').setAttribute('aria-pressed',String(g.dive))
}
function flightAction(action){
 const g=state.glide
 if(!g||g.paused||g.impact)return
 advance(performance.now())
 if(state.glide!==g||g.impact)return
 action(g)
 instruments();refresh()
}
function pauseGlide(value){
 const g=state.glide
 if(!g||g.impact)return
 releasePointers();keys.clear();stick=[0,0];g.paused=value;g.dive=false
 instruments();refresh()
}
function jumpNow(){
 if(!onLedge())return
 play(false);state.eye=1.76
 leap(state,view)
 canvas.focus();syncGlide()
}
function board(){
 if(!closeToVehicle())return
 if(parked.aircraft)takeOff()
 else getIn()
}
function takeOff(tour=false){
 if(state.driver||state.glide||view.shift&&!state.roof&&!parked?.aircraft)return
 const resume=closeToVehicle()&&parked.aircraft
 const roof=state.street&&state.roof?state:null
 mode(true)
 document.body.classList.remove('cinema')
 state.driver=fly(view,state.s,keys,()=>mode(true),advance,tour,resume?parked:null,roof)
 parked=null
 canvas.focus();previous=performance.now()
}
function getIn(jump,spot,race){
 if(state.driver||state.glide)return
 const resume=closeToVehicle()&&!parked.aircraft
 if(!spot&&!resume&&state.street&&(state.roof||Math.abs(state.x)>24)){
  spot={s:state.s,x:state.x,a:state.yaw,h:state.h,roof:state.roof}
 }
 mode(true);keys.clear();pointers.clear();stick=[0,0]
 document.body.classList.remove('cinema')
 state.driver=driving(view,state.s,keys,reduce,()=>mode(true),advance,resume?parked:null,jump,spot)
 parked=null
 if(race)state.driver.challenge(race)
 canvas.focus();previous=performance.now()
}
function visit(key){
 if(state.driver)mode(true)
 const [,back,x,yaw,pitch,eye=1.76]=spots[key]
 selected=key;selectedS=data.landmarks[key][1]-back
 Object.assign(state,street,{s:selectedS+(state.s>=L?L:0),x,yaw,pitch,eye})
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
 releasePointers();keys.clear();stick=[0,0]
 Object.assign(state,state.street?street:orbit)
 selected='';play(false);syncGlide()
}
let entering=false
function enterHotel(){
 if(view.shift)return
 if(entering)return
 entering=true
 location.href='casino.html'+(state.s>=L?'?lap=2':'')
}
window.addEventListener('pageshow',()=>{entering=false;keys.clear();stick=[0,0]})
function controls(){
 $('leap').onclick=jumpNow
 $('board').onclick=board
 $('equip').onclick=()=>{state.suitReady=!state.suitReady;sliders();canvas.focus()}
 $('glideView').onclick=()=>flightAction(g=>{g.first=!g.first})
 $('glidePause').onclick=()=>pauseGlide(!state.glide.paused)
 $('glideReset').onclick=reset
 $('wind').onclick=()=>{
  const on=wind.toggle(state.glide)
  $('wind').setAttribute('aria-pressed',String(on))
  $('wind').innerHTML=icon(on?'sound':'silent')
 }
 $('pull').onclick=()=>flightAction(pull)
 $('suit').onclick=()=>flightAction(toggleSuit)
 $('dive').onclick=()=>flightAction(g=>{g.dive=!g.dive})
 $('return').onclick=reset
 $('retry').onclick=()=>{
  if(!state.glide?.impact)return
  retry(state);previous=performance.now()
  canvas.focus();syncGlide()
 }
 $('fly').onclick=()=>takeOff()
 $('drive').onclick=()=>getIn()
 $('casino').onclick=()=>visit('flamingo')
 $('races').onclick=()=>getIn(null,null,'lap')
 $('heists').onclick=()=>location.href='inside.html?heist'+(state.s>=L?'&lap=2':'')
 $('inside').onclick=()=>location.href=indoor('venetian',state.s>=L?2:1,2)
 $('entry').onclick=()=>{
  if(view.shift)return
  if(!address)return
  if(address.key==='flamingo'&&!state.roof)return enterHotel()
  location.href=indoor(address.key,state.s>=L?2:1,initial(address))
 }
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
 $('route').oninput=e=>{play(false);stand(state);state.s=+e.target.value;state.x=clamp(state.x,-21,21);selected=''}
 $('flip').onclick=()=>{state.s=wrap(state.s+L,2*L);refresh()}
 canvas.onwheel=e=>{
  e.preventDefault()
  if(state.driver||state.glide||e.ctrlKey||e.metaKey)return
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
  if(state.glide){
   const g=state.glide
   g.look-=(e.clientX-last.clientX)*.007
   g.tilt=clamp(g.tilt+(e.clientY-last.clientY)*.006,-1.38,.93)
  }else if(pointers.size===2){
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
  const r=joy.getBoundingClientRect()
  let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const scale=Math.min(1,32/Math.max(1,Math.hypot(x,y)))
  stick=[x*scale/32,-y*scale/32]
  $('knob').style.transform='translate('+x*scale+'px,'+y*scale+'px)'
 }
 bindStick(joy,()=>play(false),moveStick,()=>{
  stick=[0,0];$('knob').style.transform='none'
 },advance)
 window.onkeydown=e=>{
  if(anyDialog()||e.ctrlKey||e.metaKey||e.altKey)return
  if(view.shift){
   if(document.body.classList.contains('shuttle'))return
   if(!view.shift.course){
    if(e.code==='KeyM'){view.shift.chip.click();return}
    if(e.code==='KeyE'&&!view.shift.hud.hidden){view.shift.hud.click();return}
    if(!state.driver&&['KeyR','Escape'].includes(e.code)){view.shift.chip.click();return}
   }
  }
  if(state.driver){
   if(e.code==='Tab'||e.code==='Enter')return
   if(e.code==='Space'&&e.target.matches('button:focus-visible'))return
   e.preventDefault()
   if(!e.repeat){advance(performance.now());keys.add(e.code);state.driver.key(e.code)}
   return
  }
  if(state.glide){
   if(e.code==='Tab'||e.code==='Enter')return
   e.preventDefault()
   if(e.repeat)return
   if(e.code==='KeyR'){reset();return}
   if(state.glide.impact){
    if(e.code==='Space')$('retry').click()
    return
   }
   if(e.code==='KeyP'||e.code==='Escape'){pauseGlide(!state.glide.paused);return}
   if(e.code==='KeyC')$('glideView').click()
   else if(e.code==='KeyQ')$('suit').click()
   else if(e.code==='Space')$(state.glide.opening===1?'dive':'pull').click()
   else{advance(performance.now());keys.add(e.code)}
   return
  }
  if(e.target===$('route')&&e.key.startsWith('Arrow'))return
  if(e.code==='KeyQ'&&!e.repeat&&onLedge()){$('equip').click();return}
  if(e.code==='KeyE'&&!e.repeat&&state.street){
   if(closeToVehicle())board()
   else if(!$('entry').hidden)$('entry').click()
   return
  }
  if(e.code==='KeyF'&&!e.repeat){takeOff();return}
  if(e.code==='KeyH'||e.key==='Escape'&&document.body.classList.contains('cinema'))$('clean').click()
  else if(e.key==='Escape'&&state.street)mode(false)
  if(e.code==='Space'&&(!e.target.matches('button:focus-visible')||e.target===$('play'))){
   e.preventDefault();if(!e.repeat){if(onLedge())jumpNow();else play(!playing)}
  }
  if(e.code==='KeyR')reset()
  if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyW','KeyA','KeyD','KeyS','ShiftLeft','ShiftRight'].includes(e.code)){
   e.preventDefault();advance(performance.now());keys.add(e.code);if(playing)play(false)
  }
 }
 window.onkeyup=e=>{if(keys.has(e.code)){advance(performance.now());keys.delete(e.code)}}
 inputGuard(dialog=>{
  keys.clear();pointers.clear();stick=[0,0];spin=0
  state.run=0
  if(!dialog){state.driver?.pause();pauseGlide(true)}
 })
 window.onresize=()=>{view.resize(quality);refresh()}
}
function update(dt){
 if(view.shift?.tick(dt))return
 if(state.driver){if(state.driver.update(dt))refresh();return}
 const pressed=(a,b)=>+(keys.has(a)||keys.has(b))
 const right=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')
 const forward=pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')
 if(state.glide){
  const g=state.glide
  if(g.paused||g.impact)return
  if(!pointers.size){g.look*=Math.exp(-dt*3);g.tilt*=Math.exp(-dt*3)}
  glide(state,view,dt,right+stick[0],forward+stick[1]+(g.dive?1:0))
  state.s=wrap(state.s,2*L)
  if(g.impact){releasePointers();keys.clear();stick=[0,0]}
  if(state.glide)instruments()
  else{releasePointers();keys.clear();stick=[0,0];syncGlide()}
  refresh();return
 }
 if(playing||forward||right||stick[0]||stick[1]||Math.abs(spin)>.005)refresh()
 if(state.street){
  const rate=pressed('ShiftLeft','ShiftRight')?26:2.25
  const ds=forward*rate+stick[1]*12,dx=right*rate+stick[0]*8
  const a=state.yaw,s0=wrap(state.s),x0=state.x
  if(ds||dx)state.run=0
  if(state.run){
   runUp(state,view,dt)
   state.s=wrap(state.s,2*L)
   refresh()
  }else if(ds||dx||playing){
   walk(state,view,dt*(ds*Math.cos(a)-dx*Math.sin(a)+(playing?45*speed:0)),dt*(ds*Math.sin(a)+dx*Math.cos(a)))
   state.s=wrap(state.s,2*L)
  }
  if(state.glide){play(false);syncGlide();return}
  if(!state.roof&&!playing&&(ds||dx)&&state.eye<4&&Math.abs(s0-threshold)<20&&crossedDoor(s0,x0,wrap(state.s),state.x))enterHotel()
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
 const now=performance.now()
 advance(now)
 if(document.hidden||anyDialog()){adapt(now,false);return}
 const simulation=performance.now()-now
 const active=dirty&&!state.driver?.paused&&!state.driver?.menu&&!state.glide?.paused
 const tier=adapt(now,active)
 const scale=(state.driver||state.glide?.time!=null)?.97*tier:tier
 if(quality!==scale){quality=scale;view.resize(quality);refresh()}
 if(!dirty&&(state.driver?.paused||reduce||now-view.last<(tier<.8?250:state.street?50:100)))return
 if(parked&&Math.hypot(state.x-parked.car.x,wrap(state.s-parked.car.s+L,2*L)-L)>420)parked=null
 if(state.street&&!state.driver&&!state.glide){
  sliders()
  if(view.shift)$('fly').hidden=!state.roof&&!parked?.aircraft
 }
 view.draw(state,parked);view.last=now
 labels();dirty=false
 traceFrame(state.driver?.aircraft?'heli':state.driver?.competing?'race':state.driver?'drive':state.glide?'glide':state.street?'walk':'orbit',quality,view.stats,simulation,!active)
}
function fallback(){
 $('loading').classList.add('error')
 $('loading').innerHTML='<p>This view needs WebGL 2. Try enabling hardware acceleration, then reload.</p><button>Reload</button><a href="casino.html">Casino floor</a>'
 $('loading').querySelector('button').onclick=()=>location.reload()
 canvas.style.background='center / contain no-repeat url(assets/cover.jpg)'
}
try{
 const remember=new URLSearchParams(location.search).has('shift')
 const mesh=remember?import('./city-cache.js').then(m=>m.readMesh()):null
 const [city,names,clearance,airfield,sites]=await Promise.all(['city','streets','clearance','airfield','addresses'].map(async file=>
  (await fetch('assets/'+file+'.json')).json()))
 const [,x,s]=airfield.pads.find(([n])=>n===17)
 data={...city,names,clearance,airfield,sites,flamingo:sites.find(r=>r.key==='flamingo'),buildings:city.buildings.concat(airfield.hangars),
  landmarks:{...city.landmarks,heliport:[x,s,4]}}
 performance.mark('city-data')
 data.streets=streetMap(data)
 data.remember=remember;data.mesh=await mesh
 performance.mark('city-setup')
 view=init(canvas,data)
 view.atlas=stripMap(data.streets,data.landmarks)
 controls()
 setupDestinations()
 const params=new URLSearchParams(location.search)
 mode(params.has('walk'))
 if(params.get('shift')==='play'){
  view.shiftSites=sites
  const streetAt=(s,x)=>{
   play(false);parked=null;selected=''
   Object.assign(state,street,{s:wrap(s,2*L),x,yaw:0,pitch:0});mode(true);refresh()
  }
  await (await import('./shift-road.js')).onRoad(view,state,{
   refresh,street:streetAt,roof:overlook,jump:jumpNow,walk:()=>mode(true),fly:()=>takeOff(),race:code=>getIn(null,null,code),
   parked:()=>parked,restore:r=>{parked=r},spare:()=>{
    if(state.driver)mode(true)
    streetAt(state.s,22.7);getIn()
   },
   land:p=>{
    const top=view.roofs.sample(p.s,p.x)
    streetAt(p.s,p.x)
    if(p.roof>=0&&top.id===p.roof)stand(state,top)
    state.yaw=p.yaw;state.suitReady=true
   },
   terrace:key=>{
    const site=sites.find(v=>v.key===key)
    const top=site.top||site
    streetAt(top.s,top.x)
    stand(state,view.roofs.sample(state.s,state.x))
    state.yaw=towardStrip(state);state.pitch=-.36
    if(state.roof){
     const d=Math.max(0,edgeDistance(state,view.roofs)-2)
     state.s+=d*Math.cos(state.yaw);state.x+=d*Math.sin(state.yaw)
     stand(state,view.roofs.sample(state.s,state.x))
    }
   }
  })
 }else if(params.get('shift')==='ending'){
  await (await import('./shift-ending.js')).ending(view,()=>play(true))
 }else{
 if(Object.hasOwn(spots,params.get('place')))visit(params.get('place'))
 if(params.get('lap')==='2')state.s+=L
 returned=sites.find(r=>r.key===params.get('door'))
 if(returned){
  const base=state.s>=L?L:0
  const top=params.has('terrace')&&returned.top
  const p=top||returned
  const front=!top&&returned.source&&Math.abs(p.x)<25&&returned.key!=='flamingo'
  Object.assign(state,street,{s:p.s+base,x:front?Math.sign(p.x)*18:p.x,yaw:returned.yaw,pitch:front?.12:0})
  if(top){
   stand(state,view.roofs.sample(state.s,state.x))
   state.yaw=towardStrip(state);state.pitch=-.36
   if(state.roof){
    const d=Math.max(0,edgeDistance(state,view.roofs)-2.3)
    state.s+=d*Math.cos(state.yaw);state.x+=d*Math.sin(state.yaw)
    stand(state,view.roofs.sample(state.s,state.x))
   }
  }
  mode(true)
 }
 if(params.has('roof')||params.has('rim')||params.has('wingsuit')){
  const run=params.get('wingsuit')==='wrap'?'wrap':'hotels'
  overlook(params.has('rim')?'rim':params.get('roof')||run,state.s>=L?L:0)
  if(params.has('wingsuit'))state.suitReady=true
 }
 if(params.has('cruise')&&!onLedge()){mode(true);play(true)}
 if(params.has('map'))overview()
 else if(params.has('race'))getIn(null,null,params.get('race')||'lap')
 else if(params.has('fly'))takeOff(params.has('tour'))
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
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
 performance.mark('controls-ready')
 if(anyDialog())view.draw(state,parked)
 animate()
 $('loading').hidden=true
 performance.mark('first-scene')
}catch(e){console.error(e);fallback()}
