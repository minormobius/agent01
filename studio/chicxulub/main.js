import {localClock,site,phases,phase,time,fraction,clamp,end,distance,rad,pos,mul,add,cross,unit} from './model.js'
import {createRenderer} from './render.js'
import {icon} from './icons.js'
import {sound,toggle} from './audio.js'

const $=id=>document.getElementById(id)
const world=$('world'),ui=$('ui'),progress=$('progress')
const locations=[['Yucatán Shelf',...site],['Gulf of Mexico',28.3,-73.8],['Western Interior',47,-89],['South Atlantic',-24,-16],['Antipode',-26,108]]
const s={t:24,orbit:true,ll:site,tilt:24,yaw:150,zoom:1}
let playing=false,rate='Auto',draw,oldChapter=-1,lastT=0,renderQueued=false,lowRes=.65,settle
const pad=x=>String(Math.floor(x)).padStart(2,'0')
function format(t){
 const x=t<0?Math.ceil(Math.abs(t)-.00001):Math.floor(t+.00001)
 return [x/3600,x/60%60,x%60].map(pad).join(':')
}
const stamp=t=>(t<0?'T−':'T+')+' '+format(t)
const coord=([a,b])=>Math.abs(a).toFixed(2)+'° '+(a<0?'S':'N')+'  '+Math.abs(b).toFixed(2)+'° '+(b<0?'W':'E')
const locName=ll=>locations.find(([,a,b])=>a===ll[0]&&b===ll[1])?.[0]||'Custom viewpoint'
const press=(node,bool)=>node.setAttribute('aria-pressed',bool)
function btn(id,label,image,key=''){
 const button=$(id)
 button.setAttribute('aria-label',label)
 button.title=label+key;button.innerHTML=icon(image)
}
function controls(){
 const k=phase(s.t),f=fraction(s.t)
 $('clock').textContent=format(s.t);$('sign').textContent=s.t<0?'T−':'T+'
 progress.value=f;progress.setAttribute('aria-valuetext',stamp(s.t))
 progress.parentElement.parentElement.style.setProperty('--fill',f*100+'%')
 if(k!==oldChapter){
  $('phase').textContent='PHASE '+pad(k+1)
  $('heading').textContent=phases[k][0]

  $('previous').disabled=k===0
  $('next').disabled=k===phases.length-1
  ;[...$('marks').children].forEach((e,i)=>e.classList.toggle('past',i<=k))
  ;[...$('labels').children].forEach((e,i)=>e.classList.toggle('active',i===k))
  oldChapter=k
 }
 const local=localClock(s.ll)
 let label=phases[k][2]
 if(local.km>1200){
  if(k<=1)label='The asteroid approaches the Yucatán, '+Math.round(local.km).toLocaleString('en')+' km from here.'
  if((k===2||k===3)&&local.minimum>510)label='Earth’s curvature hides the impact plume from the surface here.'
  if(k>=3&&s.t<local.shower-45)label='The local reentry example begins around '+stamp(Math.round(local.shower/60)*60)+'.'
  if(s.t>local.shower+300&&s.t<local.shower+1600)label='Hot ejecta crosses the upper atmosphere over this region.'
 }
 if(k===5&&s.t>7800&&local.km<1200)label='A veil of dust spreads above the flooded impact basin.'
 if($('caption').textContent!==label)$('caption').textContent=label
 if(s.t===end)btn('play','Replay','replay')
 else if(!playing&&$('play').ariaLabel==='Replay')btn('play','Play','play',' (Space)')
 sound(s.t,playing)
}
function paint(moving=false){
 if(!draw)return
 const mobile=matchMedia('(pointer: coarse)').matches
 const res=Math.min(devicePixelRatio,mobile?1.5:2,(mobile?1340:2200)/Math.max(innerWidth,innerHeight))
 draw(s,moving?Math.min(lowRes,res):res)
}
function update(interactive=false){
 controls()
 clearTimeout(settle)
 if(!playing&&!renderQueued){
  renderQueued=true
  requestAnimationFrame(()=>{
   renderQueued=false
   paint(interactive)
   if(interactive)settle=setTimeout(()=>{if(!playing)paint()},140)
  })
 }
}
function frame(now){
 if(!playing)return
 let dt=clamp((now-lastT)/1000,0,.25)
 lastT=now
 if(dt>.09)lowRes=Math.max(.32,lowRes*.83)
 if(dt<.036)lowRes=Math.min(1.3,lowRes*1.03)
 s.t=rate==='Auto'?time(fraction(s.t)+dt/90):Math.min(end,s.t+dt*rate)
 if(s.t>=end){play(false);return}
 controls();paint(true)
 requestAnimationFrame(frame)
}
function play(value){
 if(value===playing)return
 playing=value
 if(playing){
  if(s.t>=end)s.t=-60
  lastT=performance.now();requestAnimationFrame(frame)
 }
 btn('play',playing?'Pause':'Play',playing?'pause':'play',' (Space)')
 update()
}
function seek(t,interactive=false){
 play(false);s.t=clamp(t,-60,end);update(interactive)
}
$('play').onclick=()=>play(!playing)
function step(d){seek(phases[clamp(phase(s.t)+d,0,phases.length-1)][1])}
$('previous').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
for(const [name,t] of phases){
 const label=document.createElement('button'),mark=document.createElement('span')
 label.textContent=name;label.title=stamp(t);label.onclick=()=>seek(t)
 label.style.left=mark.style.left=fraction(t)*100+'%'
 $('labels').append(label);$('marks').append(mark)
 const event=document.createElement('button')
 event.innerHTML='<span>'+stamp(t)+'</span>'+name
 event.onclick=()=>{$('notes').close();seek(t)}
 $('events').append(event)
}
progress.oninput=()=>seek(time(+progress.value),true)
progress.onpointermove=e=>{
 if(e.pointerType!=='mouse')return
 const b=progress.getBoundingClientRect(),f=clamp((e.clientX-b.left)/b.width)
 $('tip').hidden=false;$('tip').style.left=f*100+'%';$('tip').textContent=stamp(time(f))
}
progress.onpointerleave=()=>{$('tip').hidden=true}
function rateMenu(open){$('rates').hidden=!open;$('speed').setAttribute('aria-expanded',open)}
$('speed').onclick=()=>rateMenu($('rates').hidden)
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.speed'))rateMenu(false)})
for(const r of ['Auto',.1,1,10,100,1000]){
 const b=document.createElement('button')
 const label=r==='Auto'?r:r+'×'
 b.innerHTML=(r==='Auto'?'Auto · 90 s':r===1?'1× · Real time':label)+icon('check')
 press(b,rate===r)
 b.onclick=()=>{
  rate=r
  document.querySelectorAll('#rates button').forEach(n=>press(n,n===b))
  $('speed').firstElementChild.textContent=label
  rateMenu(false)
 }
 $('rates').append(b)
}
btn('sound','Unmute soundtrack','mute',' (M)')
$('sound').onclick=()=>{
 const enabled=toggle(s.t,playing)
 btn('sound',enabled?'Mute soundtrack':'Unmute soundtrack',enabled?'audio':'mute',' (M)')
}
function hide(value){
 ui.hidden=value;$('show').hidden=!value
}
$('show').onclick=()=>hide(false)
$('full').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()
 else hide(true)
}
document.onfullscreenchange=()=>{
 const full=!!document.fullscreenElement
 btn('full',full?'Exit full screen':'Full screen',full?'shrink':'expand',' (F)')
}
for(const el of document.querySelectorAll('dialog')){
 el.querySelector('.close').onclick=()=>el.close()
 el.onclick=e=>{
  const r=el.getBoundingClientRect()
  if(e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close()
 }
}
$('info').onclick=()=>{play(false);$('notes').showModal()}

// Orthographic locator globe, sampled from the same map as the shader.
const earth=new Image()
let bitmap
earth.onload=()=>{
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const g=c.getContext('2d')
 g.drawImage(earth,0,0,1024,512)
 bitmap=g.getImageData(0,0,1024,512).data
 globe()
}
earth.src='assets/planet-small.jpg'
function globe(){
 if(!bitmap)return
 const u=pos(s.ll),e=unit(cross([0,1,0],u)),n=cross(u,e)
 const g=$('globe').getContext('2d'),img=g.createImageData(176,176)
 for(let j=0;j<176;j++)for(let i=0;i<176;i++){
  const x=(i-88)/83,y=(88-j)/83
  if(x*x+y*y>1)continue
  const z=Math.sqrt(1-x*x-y*y)
  const [a,b,c]=add(add(mul(u,z),mul(e,x)),mul(n,y))
  const lon=.5+Math.atan2(a,c)/(2*Math.PI),lat=.5-Math.asin(b)/Math.PI
  const f=4*(Math.floor(lon*1024)%1024+1024*Math.min(511,Math.floor(lat*512)))
  const land=bitmap[f+2]<bitmap[f]+6
  let v=(land?101+bitmap[f+1]*.7:42+bitmap[f+1]*.19)*(.38+.45*z-.34*x+.31*y)
  if(Math.abs(lon*24-Math.round(lon*24))<.022||Math.abs(lat*12-Math.round(lat*12))<.022)v+=22
  img.data.set([v*.91,v,v*1.06,255],4*(i+176*j))
 }
 g.putImageData(img,0,0)
 function circle(r,c,w=0){
  g.beginPath();g.arc(88,88,r,0,Math.PI*2)
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 circle(83,'#ffffff78',2);circle(21,'#ff833952');circle(10,'#ff8339');circle(10,'#ffe5bc',2)
}
function locationUI(){
 $('place').innerHTML=locName(s.ll)+icon('down')
 $('coordinate').textContent=coord(s.ll)
 $('locate').setAttribute('aria-label','Change viewpoint · '+locName(s.ll)+' · '+coord(s.ll))
 $('locate').title=locName(s.ll)+' · '+coord(s.ll)+' · Change viewpoint'
 globe()
}
function reset(){
 s.yaw=s.orbit?150:0;s.tilt=s.orbit?24:distance(s.ll)<10?78:distance(s.ll)>1200?20:12
 s.zoom=1;update()
}
function mode(orbit){
 if(orbit===s.orbit)return
 s.orbit=orbit
 if(!orbit&&distance(s.ll)<.001)s.ll=locations[1].slice(1)
 else if(orbit&&locName(s.ll)==='Gulf of Mexico')s.ll=site
 press($('orbit'),orbit);press($('surface'),!orbit)
 locationUI();reset()
}
$('orbit').onclick=()=>mode(true)
$('surface').onclick=()=>mode(false)
$('home').onclick=reset
function pin(id,[a,b]){
 $(id).style.left=(180+b)/3.6+'%';$(id).style.top=(90-a)/1.8+'%'
}
pin('site',site)
function pick(ll){
 if(ll){$('lat').value=ll[0].toFixed(2);$('lon').value=ll[1].toFixed(2)}
 const point=[+$('lat').value,+$('lon').value]
 if(!$('coordinates').checkValidity())return
 pin('chosen',point)
 const {km:d,minimum,shower,flight}=localClock(point)
 $('minHeight').textContent=minimum>1e5?'Beyond view':minimum<.1?'At ground level':minimum.toLocaleString('en',{maximumFractionDigits:1})+' km or higher'
 $('returnTime').textContent=d<1?'Near source':'~'+Math.round(shower/60)+' min · '+flight.speed.toFixed(1)+' km/s'
 $('return').hidden=d<1
 $('distance').textContent=d<1?'Impact site · Orange marker':Math.round(d).toLocaleString('en')+' km from impact · '+(d>2000?'Watch for reentry overhead.':'Surface view faces the impact.')
}
$('locate').onclick=()=>{play(false);pick(s.ll);$('map').showModal()}
$('lat').oninput=$('lon').oninput=()=>pick()
$('atlas').onpointerdown=e=>{
 const r=$('atlas').getBoundingClientRect()
 pick([90-clamp((e.clientY-r.top)/r.height)*180,clamp((e.clientX-r.left)/r.width)*360-180])
}
for(const [name,a,b] of locations){
 const el=document.createElement('button')
 el.textContent=name;el.onclick=()=>pick([a,b])
 $('presets').append(el)
}
$('return').onclick=()=>{
 if(!$('coordinates').reportValidity())return
 $('coordinates').requestSubmit()
 if(s.orbit)mode(false)
 s.tilt=32
 seek(localClock(s.ll).shower+610)
}
$('coordinates').onsubmit=e=>{
 e.preventDefault()
 s.ll=[+$('lat').value,+$('lon').value];$('map').close()
 locationUI();reset()
}
function magnify(k){
 s.zoom=clamp(s.zoom*k,s.orbit?.38:.26,s.orbit?4:2.1);update(true)
}
$('plus').onclick=()=>magnify(.8)
$('minus').onclick=()=>magnify(1.25)
world.onwheel=e=>{e.preventDefault();magnify(Math.exp(e.deltaY*.001))}
let pointers=new Map()
world.onpointerdown=e=>{
 world.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])
}
world.onpointermove=e=>{
 const last=pointers.get(e.pointerId)
 if(!last)return
 const p=[e.clientX,e.clientY]
 pointers.set(e.pointerId,p)
 if(pointers.size===2){
  const q=[...pointers.values()].find(x=>x!==p)
  magnify(Math.hypot(q[0]-last[0],q[1]-last[1])/Math.max(1,Math.hypot(q[0]-p[0],q[1]-p[1])))
 }else{
  s.yaw-=(p[0]-last[0])*(s.orbit?.3:.085*s.zoom)
  s.tilt=clamp(s.tilt+(p[1]-last[1])*.12,s.orbit?6:-65,89)
  update(true)
 }
}
world.onlostpointercapture=e=>pointers.delete(e.pointerId)
world.ondblclick=()=>hide(!ui.hidden)
window.addEventListener('keydown',e=>{
 if(!$('startup').hidden||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(k==='escape'){rateMenu(false);hide(false)}
 if(k===' '){e.preventDefault();play(!playing)}
 if(k==='arrowleft'||k==='arrowright'){e.preventDefault();seek(time(fraction(s.t)+(k==='arrowleft'?-.005:.005)),true)}
 if(k==='['||k===']')step(k==='['?-1:1)
 if(k==='h')hide(!ui.hidden)
 if(k==='f')$('full').click()
 if(k==='m')$('sound').click()
 if(k==='r')reset()
})
window.onresize=()=>update(true)
document.onvisibilitychange=()=>{if(document.hidden)play(false)}
const params=new URLSearchParams(location.search)
if(params.has('t')&&Number.isFinite(+params.get('t')))s.t=clamp(+params.get('t'),-60,end)
if(params.get('view')==='surface')mode(false)
if(params.has('lat')&&params.has('lon')){
 const ll=[Number(params.get('lat')),Number(params.get('lon'))]
 if(Math.abs(ll[0])<=90&&Math.abs(ll[1])<=180){s.ll=ll;reset()}
}
controls();locationUI()
function fallback(){
 play(false)
 draw=undefined
 ui.hidden=world.hidden=$('show').hidden=true
 $('startup').hidden=false
 $('fallbackNotes').onclick=()=>$('notes').showModal()
}
world.addEventListener('webglcontextlost',fallback)
try{
 draw=await createRenderer(world)

 paint()
}catch(err){
 console.error(err)
 fallback()
}
