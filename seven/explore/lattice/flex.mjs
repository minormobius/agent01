import {icon,icons} from './icons.mjs'
import {draw,viewState,compass} from './draw.mjs'
import {paths,patch,grow,stack} from './flex-engine.mjs'
import {data} from './flex-data.mjs'
import {results} from './flex-results.mjs'
icons()
const $=id=>document.getElementById(id)
const canvas=$('model'),buttons=[...document.querySelectorAll('[data-path]')]
const key=f=>f.i+','+f.j
const number=x=>x>0?'+'+x:String(x).replace('-','−')
const title=f=>f.j===0?'15.793° · crossing':f.i===0?(f.j+16)+'°':'Step '+number(f.j)
const query=new URLSearchParams(location.search)
let view=viewState(),at=1,pos=0,frame,center=0,scene,result,playing,drag,render,finish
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
function camera(){view=viewState();paint()}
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
function base(){
 result=null
 scene=patch(frame,center)
 scene.focus=0
 mode(false)
 $('out').textContent='Drag to rotate. The white ring marks your starting site.'
 paint(Boolean(playing))
}
function pause(){
 clearInterval(playing);playing=null
 $('play').innerHTML=icon('play')
 $('play').setAttribute('aria-label','Play samples')
}
const wheels=Array.from({length:12},(_,i)=>{
 const button=document.createElement('button')
 button.textContent=i+1
 button.onclick=()=>{pause();center=i;refresh()}
 $('sites').append(button)
 return button
})
function refresh(){
 const lock=frame.locks.includes(center)
 wheels.forEach((el,i)=>{
  const hit=frame.locks.includes(i)
  el.className=hit?'locked':''
  el.title='Site '+(i+1)+(hit?' · locked':frame.angles?' · untested':' · clear')
  el.setAttribute('aria-label',el.title)
  el.setAttribute('aria-pressed',center===i)
 })
 $('which').textContent='Site '+(center+1)+(lock?' · locked':frame.angles?' · untested':' · clear')
 $('why').textContent=frame.angles?'Amber marks the four locks that survive all angle choices. Other sites are untested in this mode.':lock?'A force certificate blocks two nearby copies of this wheel. A growing sheet can still bend away.':'This wheel passes the force test. Other wheels in this repeat still block nearby copies.'
 base()
}
function toggleStack(mixed){
 $('alternate').hidden=!mixed
 $('standard').hidden=mixed
 $('replay').hidden=mixed
 $('metric').textContent=mixed?'Hinge levels':'Best of 72 runs'
 $('mix').setAttribute('aria-pressed',mixed)
}
function mix(){
 pause();toggleStack(true)
 frame=stack(+$('even').value/1000,+$('odd').value/1000)
 ;['angA','angB'].forEach((k,i)=>$(k).textContent=(frame.angles[i]*180/Math.PI).toFixed(2)+'°')
 $('count').innerHTML='≥4 <small>/ 12</small>'
 $('largest').innerHTML='2 <small>per cycle</small>'
 refresh()
}
$('even').oninput=$('odd').oninput=$('mix').onclick=mix
$('swap').onclick=()=>{
 const t=$('even').value
 $('even').value=$('odd').value;$('odd').value=t
 mix()
}
$('normal').onclick=()=>go(0,0)
function show(index){
 toggleStack(false)
 const track=paths[at]
 pos=Math.min(track.length-1,Math.max(0,index))
 frame=track[pos]
 $('prev').disabled=pos===0
 $('next').disabled=pos===track.length-1
 $('sample').max=track.length-1
 $('sample').value=pos
 $('sample').setAttribute('aria-valuetext',title(frame))
 $('value').textContent=title(frame)
 $('count').innerHTML=frame.locks.length+' <small>/ 12</small>'
 $('largest').innerHTML=results[key(frame)][0]+' <small>faces</small>'
 $('profile').innerHTML=track.map((f,i)=>'<b class="'+(pos===i?'selected':!f.j?'crossing':'')+'" style="height:'+100*f.locks.length/12+'%"></b>').join('')
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===at))
 refresh()
}
function go(path,j){
 pause()
 at=path
 const k=paths[at].findIndex(f=>f.j===j)
 show(k<0?paths[at].findIndex(f=>!f.j):k)
}
buttons.forEach((b,i)=>b.onclick=()=>go(i,frame.j&&i&&at?frame.j:0))
$('prev').onclick=()=>{pause();show(pos-1)}
$('next').onclick=()=>{pause();show(pos+1)}
$('sample').oninput=e=>{pause();show(+e.target.value)}
$('profile').onclick=e=>{
 const rect=$('profile').getBoundingClientRect()
 pause();show(Math.floor((e.clientX-rect.left)/rect.width*paths[at].length))
}
$('play').onclick=()=>{
 if(playing)return pause()
 if(pos===paths[at].length-1)show(0)
 base()
 $('play').innerHTML=icon('pause')
 $('play').setAttribute('aria-label','Pause samples')
 playing=setInterval(()=>{
  show(pos+1)
  if(pos===paths[at].length-1)pause()
 },280)
}
$('cross').onclick=()=>go(at,0)
$('start').onclick=()=>go(0,-16)
$('few').onclick=()=>{center=0;go(1,-10)}
function updateSheet(){
 $('fanNumber').textContent=$('fan').value+' / '+result.complete
 paint(true)
}
$('fan').oninput=updateSheet
function run(replay=false){
 pause()
 if(!$('seed').reportValidity()||!$('seed').value){$('out').textContent='Enter a whole number from 0 to 999999.';return}
 const spread=parseInt($('spread').value),seed=Number($('seed').value)
 try{
  result=grow(frame,center,spread,seed)
  result.params={seed,spread,center}
  scene=result
  $('fan').max=result.complete
  $('fan').value=result.complete
  mode(true)
  const diff=replay&&result.T.length!==results[key(frame)][0]
  $('out').textContent=result.T.length+' triangles in '+result.complete+' completed fans. '+(diff?'This browser differs from the recorded run.':'The mesh passed the numerical checks.')
  updateSheet()
 }catch(e){base();$('out').textContent='Growth stopped. '+e.message}
}
function replay(){
 const [,,c,spread,seed]=results[key(frame)]
 center=c
 $('spread').value=spread+'°'
 $('seed').value=seed
 refresh()
 run(true)
}
$('best').onclick=()=>{go(2,-1);replay()}
$('replay').onclick=replay
$('base').onclick=()=>{pause();base()}
$('grow').onclick=$('sheet').onclick=()=>run()
$('save').onclick=()=>{
 pause()
 const {frames,...chart}=data
 const n=result?result.ends[+$('fan').value-1]||1:scene.T.length
 const T=scene.T.slice(0,n),P=scene.P.slice(0,Math.max(...T.flat())+1)
 const body={source:31296,path:frame.angles?'alternating':at,sample:frame.angles?'Angles in radians':title(frame),frame,chart,model:scene.model,siteIndex:center,params:result?.params,P,T,labels:scene.labels,notes:'Zero-based indices. Rounded Cartesian vertices. Convert chart rows by dividing by sqrt(12), 6 and sqrt(1.5). Growth is numerical.'}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(body)],{type:'application/json'}))
 a.download=frame.angles?'seven-31296-alternating-'+scene.model+'.json':'seven-31296-path-'+at+'-step-'+frame.j+'-'+scene.model+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const path=Number(query.get('path')??1)
go(Number.isInteger(path)&&paths[path]?path:1,Number(query.get('step')??-10))
if(query.has('mix'))mix()
else if(query.has('replay'))replay()
new ResizeObserver(()=>paint()).observe(canvas)
