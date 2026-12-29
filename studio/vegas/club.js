import {governor,monitor} from './quality.js'
const adapt=governor(),traceFrame=monitor()
let renderScale=1
import {acts,tau,aisle} from './knot.js'
import {swimmers} from './chorus.js'
import {theater} from './club-renderer.js'
import {capture,releasePointers,bindStick,inputGuard} from './input.js'
const $=id=>document.getElementById(id)
const canvas=$('stage'),params=new URLSearchParams(location.search)
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const reset=()=>({yaw:0,pitch:.245,zoom:1})
const solo=params.has('solo')
const views=['above','orbit','follow','walk']
const state={solo,lead:0,above:reset(),act:Math.max(0,acts.findIndex(a=>a.id===params.get('act'))),phase:0,mode:views.includes(params.get('view'))?params.get('view'):solo?'orbit':'above',light:1,clean:false,
 orbit:reset(),follow:{yaw:.06,pitch:.04,zoom:1},walk:{x:0,z:10.6,yaw:0,pitch:.28}}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const lap=params.get('lap')==='2'?'&lap=2':''
$('exit').href='casino.html?club'+lap
$('strip').href='./?place=flamingo'+lap
let fullShow=!solo&&!params.has('act'),entering=false
let show
try{show=theater(canvas)}catch(e){$('error').hidden=false;throw e}
const pointers=new Map(),keys=new Set(),joy=$('stick')
let playing=!reduce,dragging=false,dirty=true,speed=1,stick=[0,0],change=null,previous=0

// Draw the three programme icons from the same windings as their acts.
function emblem(i){
 const line=(off=0)=>Array.from({length:181},(_,k)=>{
  const u=k*tau/180,r=i===0?8.4+3.35*Math.cos(5*u):i===1?8.5+off*2.95:8.3+off*3*Math.cos(u/2)
  const a=i===0?2*u:u
  const x=14+r*Math.sin(a),y=14-r*Math.cos(a)*(i===0?1:.69)+(i===2?off*3*Math.sin(u/2):0)
  return (k?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
 }).join('')
 return '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="'+(i?line(1)+line(-1):line())+'"/></svg>'
}
const buttons=acts.map(({id,name},i)=>{
 const b=document.createElement('button')
 b.id=id;b.innerHTML=emblem(i)+name;b.title=name+' ('+(i+1)+')'
 $('acts').append(b);b.onclick=()=>select(i)
 return b
})
function select(id){
 if(change)return
 fullShow=false;entering=false
 if(reduce){state.act=id;state.phase=0}
 else change={id,time:0}
 dirty=true;canvas.focus()
}
function camera(mode,lead){
 if(mode==='follow'){
  if(lead!==undefined)state.lead=lead
  else if(!state.solo&&state.mode==='follow')state.lead=(state.lead+1)%swimmers
 }
 stop();releasePointers()
 state.mode=mode
 state.orbit=reset();state.above=reset()
 if(!state.solo)state.orbit.pitch=.53
 state.follow={yaw:.06,pitch:.04,zoom:1}
 joy.hidden=mode!=='walk'
 dirty=true;canvas.focus()
}
for(const id of views)$(id).onclick=()=>camera(id)
function switchCast(){
 state.solo=!state.solo;state.lead=0
 castLabel()
 const keep=['walk','follow'].includes(state.mode)
 camera(keep?state.mode:state.solo?'orbit':'above',0)
}
$('cast').onclick=switchCast
camera(state.mode,0)
function castLabel(){
 const name=state.solo?'Solo':'Ensemble'
 $('cast').querySelector('span').textContent=name
 $('cast').classList.toggle('solo',state.solo)
 $('cast').setAttribute('aria-label',name+' · Switch to '+(state.solo?'ensemble':'solo'))
}
castLabel()
function controls(){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===state.act))
 for(const id of views)$(id).setAttribute('aria-pressed',id===state.mode)
 const length=acts[state.act].seconds,pos=state.phase*length
 $('time').value=state.phase*1000
 $('time').style.setProperty('--pos',state.phase*100+'%')
 $('time').setAttribute('aria-valuetext',pos.toFixed(1)+' seconds of '+length)
 $('clock').textContent='0:'+String(Math.floor(pos)).padStart(2,'0')+' / 0:'+length
}
const band=$('band')
let sound=false
function music(){
 $('music').setAttribute('aria-pressed',sound)
 if(!sound||!playing||document.hidden){band.pause();return}
 band.volume=.58
 band.play().catch(e=>{
  if(e.name==='AbortError')return
  sound=false;$('music').setAttribute('aria-pressed','false')
 })
}
$('music').onclick=()=>{
 sound=!sound
 if(sound&&!playing)play(true)
 else music()
}
function play(value){
 playing=value;dirty=true
 music()
 $('play').setAttribute('aria-label',playing?'Pause':'Play')
 $('play').innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="4"/></svg>':'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 4l13 8-13 8z"/></svg>'
}
play(playing)
$('play').onclick=()=>play(!playing)
$('all').onclick=()=>{
 $('program').close()
 fullShow=true;entering=false;change=null
 state.act=0;state.phase=0;state.solo=false;state.light=1
 speed=1;$('rate').textContent='1×'
 castLabel();camera('above',0);play(true)
}
$('rate').onclick=()=>{speed=speed===1?.5:speed===.5?.25:speed===.25?2:1;$('rate').textContent=speed+'×'}
$('time').oninput=e=>{
 state.phase=e.target.valueAsNumber/1000
 dirty=true
}
$('time').onpointerdown=e=>{
 dragging=true
 capture(e.target,e,()=>{dragging=false})
}
function hide(){
 document.body.classList.toggle('clean',state.clean=!state.clean)
 dirty=true;canvas.focus()
}
$('hide').onclick=hide
$('info').onclick=()=>$('program').showModal()
$('close').onclick=()=>$('program').close()
$('program').onclick=e=>{
 if(e.target!==$('program'))return
 const r=e.target.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
}
function zoom(k){
 const c=state[state.mode]
 if(state.mode!=='walk'){c.zoom=clamp(c.zoom*k,.45,1.38);dirty=true}
}
const separation=()=>{
 const [a,b]=pointers.values()
 return Math.max(5,Math.hypot(a.x-b.x,a.y-b.y))
}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))}
canvas.onpointerdown=e=>{
 if(e.button!==0)return
 const point={x:e.clientX,y:e.clientY,d:0}
 if(pointers.size){
  for(const p of pointers.values())p.d=10
  point.d=10
 }
 pointers.set(e.pointerId,point)
 capture(canvas,e,event=>{
  pointers.delete(e.pointerId)
  if(point.d>=5||event?.type!=='pointerup')return
  if(state.clean){hide();return}
  const hit=show.pick(point.x,point.y)
  if(hit>=0)camera('follow',hit)
 })
}
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId)
 if(!p)return
 const prior=pointers.size===2?separation():0
 const dx=e.clientX-p.x,dy=e.clientY-p.y
 p.x=e.clientX;p.y=e.clientY;p.d+=Math.abs(dx)+Math.abs(dy)
 if(prior){zoom(prior/separation());return}
 const c=state[state.mode],k=Math.min(.009,3.6/innerHeight)
 c.yaw-=dx*k
 if(state.mode==='above'){zoom(Math.exp(dy*k*.5));return}
 const min=state.mode==='orbit'?-.255:-1.3
 c.pitch=clamp(c.pitch+dy*k,min,1.4)
 dirty=true
}
function stop(){keys.clear();pointers.clear();stick=[0,0]}
inputGuard(stop)
bindStick(joy,()=>{},e=>{
 const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const scale=1/Math.max(r.width*.32,Math.hypot(x,y))
 stick=[x*scale,-y*scale]
 joy.firstElementChild.style.transform='translate('+stick[0]*24+'px,'+(-stick[1]*24)+'px)'
},()=>{stick=[0,0];joy.firstElementChild.style.transform='none'})
window.onkeydown=e=>{
 if(document.querySelector('#casebook[open]'))return
 if($('program').open||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='Space'&&e.target.matches?.('button:focus-visible'))return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)play(!playing);return}
 if(e.repeat)return
 if(['1','2','3'].includes(e.key))select(+e.key-1)
 if(e.code==='KeyG')switchCast()
 if(e.code==='KeyA'&&state.mode!=='walk')camera('above')
 if(e.code==='KeyH'||(e.key==='Escape'&&state.clean)){hide();return}
 if(e.key==='Escape'&&state.mode!=='orbit'&&!state.clean)camera('orbit')
 keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
function walk(dt){
 const key=(a,b)=>+(keys.has(a)||keys.has(b))
 const x=stick[0]+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')
 const z=stick[1]+key('KeyW','ArrowUp')-key('KeyS','ArrowDown')
 if(x===0&&z===0)return
 const p=state.walk,k=dt*3.65/Math.max(1,Math.hypot(x,z)),s=Math.sin(p.yaw),c=Math.cos(p.yaw)
 aisle(p,k*(x*c+z*s),k*(x*s-z*c));dirty=true
}
function animate(now){
 requestAnimationFrame(animate)
 const elapsed=previous?now-previous:0
 previous=now
 if(document.hidden||document.querySelector('dialog[open]')){adapt(now,false);return}
 const begin=performance.now()
 const dt=clamp(elapsed*.001,0,.16)
 if(state.mode==='walk')walk(dt)
 if(change){
  change.time+=dt
  if(change.time>=.22&&!change.cut){
   change.cut=true;state.act=change.id;state.phase=0
  }
  state.light=clamp(Math.abs(change.time-.22)/.22,.04,1)
  if(change.time>=.44)change=null
  dirty=true
 }else if(playing&&!dragging){
  // Carry fractional time across cuts. Fading inside each act keeps
  // the 32 + 24 + 36 second programme on the same eight-count clock.
  const length=acts[state.act].seconds
  const elapsed=state.phase*length+speed*dt
  if(elapsed>=length&&fullShow&&!state.solo){
   state.act=(state.act+1)%acts.length
   state.phase=(elapsed-length)/acts[state.act].seconds
   entering=true
  }else state.phase=(elapsed%length)/length
  dirty=true
 }
 if(!dirty){adapt(now,false);return}
 if(!change){
  const length=acts[state.act].seconds
  if(state.phase*length>.24)entering=false
  const fade=Math.min(entering?state.phase:1,1-state.phase)*length/.24
  state.light=fullShow&&!state.solo&&playing&&!dragging&&!reduce?clamp(fade,.08,1):1
 }
 const q=adapt(now);if(q!==renderScale)show.resize(renderScale=q)
 shift?.()
 controls()
 const work=performance.now()-begin
 show.draw(state);traceFrame('stage',renderScale,show.stats,work)
 dirty=false
}
window.onresize=()=>{show.resize();dirty=true}
document.addEventListener('visibilitychange',()=>{previous=0;dirty=true;music()})
if(params.has('marquee'))(await import('./shift-indoors.js')).marquee()
const shift=params.has('shift')?await (await import('./shift-indoors.js')).stageShift(state,play,()=>{
 fullShow=false;change=null;state.act=2;state.phase=.5;dirty=true
}):null
performance.mark('controls-ready')
requestAnimationFrame(animate)
