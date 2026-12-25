import {icons,icon} from './icons.mjs'
import {draw,viewState,compass} from './draw.mjs'
import {tracks,patch,grow,disagreement} from './pairs-engine.mjs'
import {growth} from './pairs-results.mjs'
icons()
const $=id=>document.getElementById(id)
const canvas=$('model'),buttons=[...document.querySelectorAll('[data-path]')]
const startView=()=>({...viewState(),theta:Math.PI/2,phi:Math.PI/4})
let view=startView(),at=2,pos=0,frame,center=1,scene,result,playing,drag,render,finish
function paint(fast=false){
 cancelAnimationFrame(render)
 clearTimeout(finish)
 render=requestAnimationFrame(()=>{
  const shown=result?result.ends[+$('fan').value-1]||1:scene.T.length
  const p=draw(canvas,scene,view,{fast,count:shown})
  if(p)compass($('axes'),p)
  $('mesh').textContent=shown+' triangles'+(result?' · numerical':' · repeated patch')
  if(fast)finish=setTimeout(()=>paint(),180)
 })
}
function camera(){view=startView();paint()}
function zoom(x){view.zoom=Math.max(.32,Math.min(6,x*view.zoom));paint(true)}
$('reset').onclick=camera
$('less').onclick=()=>zoom(.83)
$('more').onclick=()=>zoom(1.2)
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e}
canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.pointerId)return
 view.theta+=(e.clientX-drag.clientX)*.009
 view.phi+=(e.clientY-drag.clientY)*.009
 drag=e;paint(true)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-.001*e.deltaY))}
canvas.onkeydown=e=>{
 const k=e.key
 if(['+','=','-'].includes(k))return zoom(k==='-'?.85:1.17)
 if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k))return
 e.preventDefault()
 view.theta+=.12*((k==='ArrowRight')-(k==='ArrowLeft'))
 view.phi+=.12*((k==='ArrowDown')-(k==='ArrowUp'))
 paint(true)
}
function mode(sheet){
 $('sheet').setAttribute('aria-pressed',sheet)
 $('base').setAttribute('aria-pressed',!sheet)
 $('key').hidden=sheet
 $('scrubber').hidden=!sheet
}
function pause(){
 clearInterval(playing);playing=null
 $('play').innerHTML=icon('play')
 $('play').setAttribute('aria-label','Play samples')
}
const siteName=i=>(i<12?'A':'B')+(i%12+1)
const picks=[]
for(let half=0;half<2;half++)for(let cell=0;cell<2;cell++){
 const label=document.createElement('b')
 label.textContent=cell?'B':'A'
 $('matrix').append(label)
 for(let j=0;j<6;j++){
  const i=cell*12+half*6+j,el=document.createElement('button')
  picks[i]=el
  el.textContent=i%12+1
  el.onclick=()=>{pause();center=i;base()}
  $('matrix').append(el)
 }
}
function scores(){return growth[frame.j?[frame.i,frame.j]:'1,0']}
function sites(){
 const mate=center<12?center+12:center-12
 picks.forEach((el,i)=>{
  const hit=frame.locks.includes(i)
  el.className=(hit?'locked ':'')+(mate===i?'partner':'')
  el.setAttribute('aria-pressed',center===i)
  el.title=siteName(i)+(hit?' · locked':' · clear')
  el.setAttribute('aria-label',el.title)
 })
 const i=center%12
 const a=frame.locks.includes(i),b=frame.locks.includes(i+12)
 $('why').textContent=(a===b?'Both copies of site '+(i+1)+(a?' are locked.':' pass the wheel test.'):siteName(i+(a?0:12))+' is locked. '+siteName(i+(a?12:0))+' passes the wheel test.')+' Switch cells to compare their shapes.'
 $('aRun').textContent=siteName(i)+' · '+scores()[i]+' faces'
 $('bRun').textContent=siteName(i+12)+' · '+scores()[i+12]+' faces'
}
function base(){
 result=null
 sites();mode(false)
 scene=patch(frame,center)
 $('out').textContent='Replay a run from either starting site. Each run uses the same seed and fold variation.'
 paint(Boolean(playing))
}
function show(k){
 const track=tracks[at]
 pos=Math.min(track.length-1,Math.max(k,0));frame=track[pos]
 const label=frame.j===0?'Crossing':'Step '+(frame.j>0?'+':'−')+Math.abs(frame.j)
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',at===i))
 $('value').textContent=label
 $('prev').disabled=pos===0
 $('next').disabled=pos===track.length-1
 $('sample').max=track.length-1
 $('sample').value=pos
 $('sample').setAttribute('aria-valuetext',label)
 $('count').innerHTML=frame.locks.length+' <small>/ 24</small>'
 $('disagree').innerHTML=disagreement(frame).length+' <small>/ 12</small>'
 $('profile').innerHTML=track.map((f,i)=>'<b class="'+(i===pos?'selected':!f.j?'crossing':'')+'" style="height:'+100*f.locks.length/24+'%"></b>').join('')
 base()
}
function go(path,j){
 pause();at=path
 const p=tracks[at].findIndex(f=>f.j===j)
 show(p<0?tracks[at].findIndex(f=>!f.j):p)
}
buttons.forEach((b,i)=>b.onclick=()=>go(i,frame.j))
$('cross').onclick=()=>go(at,0)
$('swap').onclick=()=>{pause();center=(center+12)%24;base()}
$('diff').onclick=()=>{center=1;go(2,16)}
$('few').onclick=()=>{center=0;go(2,20)}
$('prev').onclick=()=>{pause();show(pos-1)}
$('next').onclick=()=>{pause();show(pos+1)}
$('sample').oninput=e=>{pause();show(+e.target.value)}
$('profile').onclick=e=>{
 const rect=$('profile').getBoundingClientRect()
 pause();show(Math.floor((e.clientX-rect.left)/rect.width*tracks[at].length))
}
$('play').onclick=()=>{
 if(playing)return pause()
 if(pos===tracks[at].length-1)show(0)
 $('play').innerHTML=icon('pause')
 $('play').setAttribute('aria-label','Pause samples')
 playing=setInterval(()=>{
  show(pos+1)
  if(pos===tracks[at].length-1)pause()
 },280)
}
function fan(){
 $('fanNumber').textContent=$('fan').value+' / '+result.complete
 paint(true)
}
$('fan').oninput=fan
function run(i,extended=false){
 pause()
 center=i
 sites()
 try{
  result=grow(frame,center,75,31301,extended?400:99)
  result.extended=extended
  scene=result;mode(true)
  $('fan').max=result.complete;$('fan').value=result.complete
  const differs=(extended?392:scores()[center])!==result.T.length
  $('out').textContent=siteName(i)+' grew '+result.T.length+' triangles in '+result.complete+' complete fans. '+(differs?'Replay differs from the recorded run.':extended?'Extended past the 99-fan cap.':'Numerical mesh checks passed.')
  fan()
 }catch(e){base();$('out').textContent=e.message}
}
$('aRun').onclick=()=>run(center%12)
$('bRun').onclick=()=>run(center%12+12)
$('sheet').onclick=()=>run(center)
$('base').onclick=()=>{pause();base()}
$('best').onclick=()=>{go(0,9);run(20,true)}
$('save').onclick=()=>{
 pause()
 const n=result?result.ends[+$('fan').value-1]||1:scene.T.length
 const T=scene.T.slice(0,n),P=scene.P.slice(0,Math.max(...T.flat())+1)
 const blob={trial:31296,path:frame.i,step:frame.j,locked:frame.locks.map(siteName),root:siteName(center),model:scene.model,P,T,labels:scene.labels?.map(siteName),growth:result?{seed:31301,variation:75,extended:result.extended}:null,notes:'Triangle indices start at zero. Coordinates are rounded. Grown sheets are numerical.'}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(blob)],{type:'application/json'}))
 a.download='seven-pair-'+frame.i+'-step-'+frame.j+'-'+siteName(center)+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const query=new URLSearchParams(location.search)
const p=Number(query.get('pair')??3)-1
go(Number.isInteger(p)&&tracks[p]?p:2,Number(query.get('step')??16))
if(query.has('best'))$('best').click()
new ResizeObserver(()=>paint()).observe(canvas)
