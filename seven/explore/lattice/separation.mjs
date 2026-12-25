import {traceRim,neighborhood} from './rim.mjs'
import {icons,icon} from './icons.mjs'
import {draw,viewState,compass} from './draw.mjs'
import {snapshots} from './separation-data.mjs'
icons()
const $=id=>document.getElementById(id),canvas=$('model'),range=$('sample')
const startView=()=>({...viewState(),theta:-.76,phi:.55,zoom:.96})
const fmt=x=>x.toLocaleString('en-US')
const buttons=['three','four','five','outer','single']
const tris=[0,7,35,112,315,847,2240]
let view=startView(),playing,drag,render,finish,scene,index=3,split=false
function paint(fast=false){
 cancelAnimationFrame(render);clearTimeout(finish)
 render=requestAnimationFrame(()=>{
  const p=draw(canvas,scene,view,{fast})
  if(p)compass($('axes'),p)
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
function pause(){
 clearInterval(playing);playing=null
 $('play').innerHTML=icon('play');$('play').setAttribute('aria-label','Play')
}
const rim=traceRim(snapshots[3],snapshots[4])
let selected=0,local=false
const closedCount=n=>{
 const vertices=rim.filter(p=>p.base===n)
 return vertices.filter(p=>p.closed).length+' of '+vertices.length
}
$('pattern').textContent='Of the vertices that started with two faces, '+closedCount(2)+' closed. For those with three, '+closedCount(3)+' closed.'
const marks=rim.map(p=>{
 const mark=document.createElement('span')
 mark.className=p.closed?'sealed':p.faces>p.base?'started':''
 mark.title='Vertex '+p.id+' · '+p.faces+' of 7 faces'
 $('strip').append(mark)
 return mark
})
function inspect(i){
 pause()
 selected=(i+385)%385
 if(!local)view=startView()
 local=true
 show()
}
function updateRim(){
 $('rim').hidden=split||index!==3||+range.value!==6
 if($('rim').hidden)local=false
 const p=rim[selected]
 const label='Vertex '+p.id+' · '+p.base+' → '+p.faces+' of 7 faces'
 $('readout').textContent=local?label:'Select a vertex to inspect its fan'
 $('strip').setAttribute('aria-valuenow',selected+1)
 $('strip').setAttribute('aria-valuetext',label)
 marks.forEach((el,i)=>el.setAttribute('data-current',String(local&&i===selected)))
 $('whole').disabled=!local
}
$('strip').onclick=e=>{
 const b=$('strip').getBoundingClientRect()
 const col=Math.floor(55*(e.clientX-b.left)/b.width),row=Math.floor(7*(e.clientY-b.top)/b.height)
 if(row>=0&&row<7&&col>=0&&col<55)inspect(row*55+col)
}
$('strip').onkeydown=e=>{
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-55,ArrowDown:55,Home:-selected,End:384-selected,Enter:0,' ':0}[e.key]
 if(d!=null){e.preventDefault();inspect(selected+d)}
}
$('streak').onclick=()=>inspect(rim.findIndex(p=>p.id===511))
$('missing').onclick=()=>inspect(rim.findIndex(p=>p.id===359))
$('before').onclick=()=>inspect(local?selected-1:384)
$('after').onclick=()=>inspect(local?selected+1:0)
$('whole').onclick=()=>{local=false;view=startView();show()}
function show(){
 updateRim()
 const s=snapshots[index],v=+range.value
 let P,T,copies
 if(split){
  const factor=Math.round(Math.exp(Math.log(.85/s.maxMove)*v/100))
  P=s.P.concat(s.B.map((q,i)=>q.map((x,k)=>s.P[i][k]+factor*(x-s.P[i][k]))))
  T=s.T.concat(s.T.map(t=>t.map(i=>i+s.P.length)))
  copies=T.map((t,i)=>Number(i>=s.T.length))
  $('value').textContent=fmt(factor)+'×'
  $('hint').textContent=factor===1?'Actual scale. The two copies nearly coincide.':'Exaggerated displacement. Lengths and gaps change in this view.'
  $('key').textContent='Teal A · Violet B'
  $('mesh').textContent=fmt(T.length)+' triangles'
 }else{
  T=s.T.slice(0,tris[v])
  P=s.P.slice(0,Math.max(...T.flat())+1)
  copies=T.map((t,i)=>i>=847?2:i>=315?1:i>=112?3:0)
  $('value').textContent=v===6&&index===3?'Partial ring 6':'Ring '+v
  $('hint').textContent='Reveal one ring at a time in this fixed geometry.'
  $('key').textContent=v>=6?'Gold · sixth ring':'Teal · original core'
  $('mesh').textContent=fmt(T.length)+' triangles'
 }
 range.setAttribute('aria-valuetext',$('value').textContent)
 scene={P,T,copies,groups:4,model:'cell'}
 if(local){
  scene=neighborhood(s,rim,selected)
  $('mesh').textContent=fmt(scene.T.length)+' triangles'
  $('key').textContent='Gold · vertex '+rim[selected].id
  $('hint').textContent='Five adjacent fans. Choose Whole disk to return.'
  $('value').textContent='Rim detail'
  range.setAttribute('aria-valuetext','Sixth ring detail')
 }
 paint(Boolean(playing))
}
function choose(i,paired=false){
 pause();local=false;index=i
 const s=snapshots[i];split=paired&&!!s.B
 buttons.forEach((key,j)=>$(key).setAttribute('aria-pressed',j===i))
 $('full').setAttribute('aria-pressed',!split)
 $('split').setAttribute('aria-pressed',split)
 $('split').disabled=!s.B
 $('largest').textContent=fmt(s.P.length);$('faces').textContent=fmt(s.T.length)
 $('out').textContent=(s.B?'Two disjoint copies verified. ':'One embedded sheet verified. ')+fmt(s.stars)+' complete stars per sheet.'+(i===3?' The sixth ring closes '+(s.stars-232)+' of 385 fans.':'')
 $('shift').textContent='Largest shift of an original site is about '+s.shift.toPrecision(3)+' edge lengths in the stored frame.'
 $('title').textContent=split?'Seeing a tiny separation':'Reading the rings'
 $('explain').textContent=split?'The largest distance between matching vertices is '+s.maxMove.toExponential(3)+' edge lengths. The gap between surfaces can be smaller. The slider multiplies the difference between the two sets of coordinates.':'Teal marks the original three rings. Blue, violet and gold show the fourth, fifth and sixth. Rotate the surface by dragging or using the arrow keys.'
 $('detail').textContent=split?'Only 1× shows the verified geometry. Larger scales illustrate direction and can introduce crossings.':s.B?'Choose Two copies to magnify the separation. The proof also checks a motion that keeps all edge lengths fixed.':'The search has yet to separate two complete sixth rings. Select Partial ring 6 to see the largest verified pair here.'
 $('setting').textContent=split?'Displacement scale':'Visible rings'
 range.min=split?0:1;range.max=split?100:Math.min(i+3,6)
 range.setAttribute('aria-label',$('setting').textContent)
 range.value=range.max;show()
}
buttons.forEach((key,i)=>$(key).onclick=()=>choose(i,split))
$('full').onclick=()=>choose(index)
$('split').onclick=()=>choose(index,true)
function move(n){
 const v=Math.min(+range.max,Math.max(+range.min,+range.value+n*(split?2:1)))
 range.value=v;show()
 if(v===+range.max)pause()
}
$('prev').onclick=()=>{pause();move(-1)}
$('next').onclick=()=>{pause();move(1)}
range.oninput=()=>{pause();show()}
$('play').onclick=()=>{
 if(playing)return pause()
 if(+range.value===+range.max){range.value=range.min;show()}
 $('play').innerHTML=icon('pause');$('play').setAttribute('aria-label','Pause')
 playing=setInterval(()=>move(1),split?95:710)
}
$('clear').onclick=()=>{pause();local=false;range.value=split?0:range.max;show()}
$('save').onclick=()=>{
 const s=snapshots[index]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({...s,note:'Rounded unit-edge samples. T indexes both P and B from zero. No display magnification.'})],{type:'application/json'}))
 a.download='seven-1094-'+s.label+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const query=new URLSearchParams(location.search)
choose(Math.max(0,buttons.indexOf(query.get('stage')||'outer')),query.has('pair'))
const start=rim.findIndex(p=>p.id===Number(query.get('vertex')))
if(start>=0&&index===3&&!split)inspect(start)
new ResizeObserver(()=>paint()).observe(canvas)
