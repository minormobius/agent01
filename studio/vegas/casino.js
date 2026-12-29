import {monitor} from './quality.js'
const traceFrame=monitor()
import {capture,bindStick,releasePointers,inputGuard} from './input.js'
import {makeRoom,tables} from './casino-room.js'
import {wallet,finished} from './casino-rules.js'
import {mountGame} from './casino-games.js'
const $=id=>document.getElementById(id)
const storageKey='vegas.flamingo.table.1'
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const money=n=>'$'+n.toLocaleString('en-US',{maximumFractionDigits:2})
const params=new URLSearchParams(location.search)
const lap=params.get('lap')==='2'?'&lap=2':''
const originHotel=params.get('from')
const foyer=key=>'inside.html?hotel='+encodeURIComponent(key)+lap
$('lift').onclick=()=>location.href=foyer('flamingo')+'&lift'
if(originHotel)$('back').lastElementChild.textContent='Return'
let shift
function exit(){if(shift){moving=false;Object.assign(pose,start);render();return shift.exit()};location.href=originHotel?foyer(originHotel):'./?place=flamingo'+lap}
function club(){
 if(shift){Object.assign(pose,start);render();return shift.exit()}
 if(moving||table)return
 moving=true;releasePointers();stop()
 location.href='club.html'+(params.get('lap')==='2'?'?lap=2':'')
}
$('club').onclick=club
let w=wallet(),local=true
try{
 const value=JSON.parse(localStorage.getItem(storageKey))
 if(value&&Number.isFinite(value.cash)&&value.cash>=0&&Array.isArray(value.shoe)&&Array.isArray(value.last))w=value
}catch{local=false}
let timer,table=null,game=null,moving=false,room=null
function notice(message){
 clearTimeout(timer);$('notice').hidden=false;$('notice').textContent=message
 timer=setTimeout(()=>$('notice').hidden=true,2600)
}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(w))}catch{local=false}
}
function balance(value=w.cash){$('cash').textContent=money(value)}
function info(title,html){
 $('guide').querySelector('article').innerHTML='<h2>'+title+'</h2>'+html
 if(!$('guide').open)$('guide').showModal()
}
function session(){
 info('Play balance','<p>'+money(w.cash)+' · '+w.hands+' hands · '+w.spins+' spins</p>'+
  '<p>You start with $1,000 in play chips shared between both games. These chips have no cash value. '+(local?'Your balance and blackjack shoe are saved in this browser.':'Storage is unavailable, so this visit is temporary.')+'</p>'+
  '<p>Any blackjack hand in progress resumes when you return to a blackjack seat. Roulette bets are final as soon as the wheel spins.</p>'+
  (game?.busy()?'<p>Finish this spin to start a new session.</p>':'<button class="glass" id="again">Reset session</button>'))
 if($('again'))$('again').onclick=()=>{
  info('Start over?','<p>This clears the shoe, open hand, results and balance, and gives you $1,000 in new play chips.</p><button id="reset" class="primary">Start with $1,000</button>')
  $('reset').onclick=()=>{
   $('guide').close();game?.destroy();Object.assign(w,wallet());save();balance()
   if(table)openGame()
  }
 }
}
$('purse').onclick=session
$('close').onclick=()=>$('guide').close()
$('help').onclick=()=>{
 if(game){game.help();return}
 info('Flamingo Casino','<p>Walk with WASD, the arrows or the thumbstick. Drag to look around. Tap a felt table or its seat label to sit. You can also press 1 for blackjack or 2 for roulette.</p><p>Walk through the exit behind the lobby or use The Strip to go outside. The circular arrow takes you back to the lobby.</p><p>This is an imagined Flamingo interior. Walk straight down the middle aisle to the Knot Room behind the tables, or tap Knot Room for the robot cabaret. The slot machines are scenery. Both table games share your $1,000 in play chips. Tap your balance to view or reset the session.</p>')
}
$('guide').onclick=e=>{
 // Clicking an action can replace and resize the dialog before this bubbles.
 if(e.target!==$('guide'))return
 const r=$('guide').getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('guide').close()
}
let context,sound=true
function unlock(){
 if(!sound)return
 try{
  if(!context)context=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
 }catch{}
}
document.addEventListener('pointerdown',unlock,{passive:true})
function fx(kind){
 if(!sound||!context||context.state!=='running')return
 const c=context,now=c.currentTime
 const dur=kind==='card'?.108:.041
 const buf=c.createBuffer(1,Math.floor(c.sampleRate*dur),c.sampleRate)
 const data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const src=c.createBufferSource(),g=c.createGain(),filter=c.createBiquadFilter()
 src.buffer=buf;filter.type='bandpass';filter.frequency.value=kind==='card'?2440:kind==='chip'?3900:1200
 filter.Q.value=kind==='card'?1:7
 g.gain.setValueAtTime(kind==='card'?.137:.35,now)
 g.gain.exponentialRampToValueAtTime(.001,now+dur)
 src.connect(filter).connect(g).connect(c.destination);src.start()
}
$('sound').onclick=()=>{
 sound=!sound;$('sound').setAttribute('aria-pressed',sound);unlock();fx('chip')
}
const canvas=$('room'),keys=new Set()
let stick=[0,0],drag=null
const start={x:0,z:12.55,yaw:0,pitch:-.067}
try{room=makeRoom(canvas)}catch{
 $('floorTip').innerHTML='3D unavailable · Select a table'
 $('stick').hidden=$('center').hidden=true
}
const pose=room?.pose||{...start}
if(params.has('club'))Object.assign(pose,{z:-10.95,yaw:Math.PI})
const markers=tables.map(t=>{
 const el=document.createElement('button')
 el.className='marker';el.dataset.table=t.id
 el.innerHTML='<strong>'+t.name+'</strong><span>Take a seat →</span>'
 el.onclick=()=>sit(t)
 $('markers').append(el)
 return el
})
if(matchMedia('(pointer: coarse)').matches)$('directions').textContent='Stick to walk · Swipe to look · Tap to sit'
function position(){
 const used=[]
 for(let i=0;i<4;i++){
  const t=tables[i],b=markers[i]
  const p=room?.screen(t)||{visible:i<2,x:innerWidth*(i?.7:.3),y:innerHeight*.49}
  const distance=Math.hypot(t.x-pose.x,t.z-pose.z)
  const x=Math.max(80,Math.min(innerWidth-80,p.x)),y=p.y+15
  b.hidden=!p.visible||distance>12||p.x< -55||p.x>innerWidth+55||y<75||y>innerHeight-75||used.some(([u,v])=>Math.abs(x-u)<148&&Math.abs(y-v)<90)
  if(b.hidden)continue
  used.push([x,y]);b.style.left=x+'px';b.style.top=y+'px'
  b.lastElementChild.textContent=t.game==='blackjack'&&w.round&&!finished(w.round)?'Resume →':'Take a seat →'
 }
}
function render(){
 if(table)room?.draw(table.x,table.z+1.47,0,-.14,1.29)
 else{room?.draw();position()}
 traceFrame('casino',1,room?.stats)
}
function openGame(){
 $('tableName').innerHTML='<b>'+table.name+'</b><small>TABLE '+table.id+'</small>'
 $('tableName').hidden=false;$('back').lastElementChild.textContent='Floor'
 $('seat').hidden=false
 game=mountGame({root:$('seat'),table,w,save,balance,fx,notice,info,session,money,reduce})
}
function sit(t){
 if(moving||table)return
 if(t.game==='roulette'&&w.round&&!finished(w.round)){
  info('Hand in progress','<p>Finish your blackjack hand before moving your chips to roulette.</p><button class="primary" id="resume">Resume blackjack</button>')
  $('resume').onclick=()=>{$('guide').close();sit(tables[0])}
  return
 }
 releasePointers();stop();moving=true
 $('floor').hidden=true;fx('card')
 const before=performance.now()
 function slide(){
  const t0=reduce||!room?1:Math.min(1,(performance.now()-before)/490)
  const k=t0*t0*(3-2*t0)
  if(room)room.draw(pose.x+(t.x-pose.x)*k,pose.z+(t.z+1.47-pose.z)*k,
   Math.atan2(Math.sin(pose.yaw),Math.cos(pose.yaw))*(1-k),pose.pitch*(1-k)-.14*k,1.61-.32*k)
  if(t0<1)requestAnimationFrame(slide)
  else{table=t;moving=false;openGame()}
 }
 slide()
}
function back(){
 if(moving)return
 if(!game){exit();return}
 if(game.busy()){notice('Wait for the ball to land');return}
 game.destroy();game=null;table=null
 $('seat').hidden=true;$('seat').innerHTML='';$('floor').hidden=false;$('tableName').hidden=true
 $('back').lastElementChild.textContent=originHotel?'Return':'The Strip';balance();render()
 shift?.back(w.round&&finished(w.round))
}
$('back').onclick=back
$('center').onclick=()=>{Object.assign(pose,start);render()}
canvas.onpointerdown=e=>{
 if(table||moving||drag||e.button!==0)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0}
 capture(canvas,e,event=>{
  const tap=drag&&drag.moved<7&&event?.type==='pointerup'
  drag=null
  if(tap&&room){
   const t=room.pick(event.clientX,event.clientY)
   if(t?.game==='club')club()
   else if(t)sit(t)
  }
 })
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY
 pose.yaw-=dx*.0046;pose.pitch=Math.min(1.23,Math.max(-1.23,pose.pitch+dy*.0046))
 render()
}
const joy=$('stick')
function moveStick(e){
 const rect=joy.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
 const d=Math.max(31,Math.hypot(x,y))
 stick=[x/d,-y/d]
 joy.firstElementChild.style.transform='translate('+stick[0]*29+'px,'+(-stick[1]*29)+'px)'
}
bindStick(joy,()=>{},moveStick,()=>{stick=[0,0];joy.firstElementChild.style.transform='none'})
function stop(){keys.clear();stick=[0,0];drag=null}
inputGuard(stop)
window.onkeydown=e=>{
 if(document.querySelector('#casebook[open]'))return
 if($('guide').open||e.ctrlKey||e.metaKey||e.altKey||moving)return
 if(e.key==='Escape'&&table){back();return}
 if(table)return
 if(e.key==='1'||e.key==='2')sit(tables[+e.key-1])
 else if(e.key.toLowerCase()==='r')$('center').click()
 else keys.add(e.key.toLowerCase())
}
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
window.onresize=()=>{room?.resize();render()}
let last=performance.now()
function loop(now){
 const dt=Math.min(.22,(now-last)/1000)
 last=now
 requestAnimationFrame(loop)
 if(moving||table||!room||document.querySelector("#casebook[open]")||$('guide').open)return
 const key=(a,b)=>+(keys.has(a)||keys.has(b))
 const x=key('d','arrowright')-key('a','arrowleft')+stick[0],z=key('w','arrowup')-key('s','arrowdown')+stick[1]
 if(x===0&&z===0)return
 const k=(keys.has('shift')?4.8:2.45)*dt/Math.max(1,Math.hypot(x,z))
 const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw)
 room.move((x*c+z*s)*k,(x*s-z*c)*k)
 if(pose.z<=-13.82&&Math.abs(pose.x)<1.69){club();return}
 if(pose.z>=16.61&&Math.abs(pose.x)<1.67){stop();moving=true;exit();return}
 render()
}
// Some browsers restore the actual WebGL page from the back/forward cache.
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return
 if(moving){moving=false;Object.assign(pose,start)}
 stop();render()
})
balance();render();requestAnimationFrame(loop)
if(params.has('shift'))shift=await (await import('./shift-indoors.js')).floorShift(w,i=>sit(tables[i]))
else if(params.get('table')==='blackjack')sit(tables[0])
else if(params.get('table')==='roulette')sit(tables[1])

performance.mark('controls-ready')
