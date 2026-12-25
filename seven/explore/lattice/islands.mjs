import {icons,icon} from './icons.mjs'
import {draw,viewState,compass} from './draw.mjs'
import {disks} from './island-data.mjs'
icons()
const $=id=>document.getElementById(id),canvas=$('model')
const startView=()=>({...viewState(),theta:-.8,phi:.47,zoom:.86})
let view=startView(),drag,render,finish,playing,index=1,site=0,mode='motion',core=false,scene
const chart=([x,y,z])=>[(x+y/2)/3,Math.sqrt(3)*y/6,Math.sqrt(2/3)*z]
function overlay(proj){
 const {U,point}=proj,c=canvas.getContext('2d'),px=canvas.width/canvas.clientWidth
 const data=disks[index]
 function mark([x,y],r=4){
  c.beginPath();c.arc(x,y,r*px,0,2*Math.PI);c.fillStyle='#ffba63';c.fill()
  c.lineWidth=px*1.5;c.strokeStyle='#20192b';c.stroke()
 }
 function line(a,b){
  for(const [width,color] of [[5,'#160f24bb'],[2.5,'#ffe39f']]){
   c.strokeStyle=color;c.lineWidth=width*px;c.beginPath();c.moveTo(...a.slice(0,2));c.lineTo(...b.slice(0,2));c.stroke()
  }
 }
 if(mode==='pair'){
  c.setLineDash([5*px,3*px]);line(U[4],U[40]);c.setLineDash([])
  mark(U[4],6);mark(U[40],6)
 }else if(mode==='weak'){
  for(const i of new Set(data.balance.normals.map(t=>t[0])))mark(U[i])
 }else if(mode==='motion'){
  const v=chart(data.v[site]),tip=point(scene.P[site].map((x,k)=>x+.56*v[k]/Math.hypot(...v)))
  line(U[site],tip);mark(tip)
  c.beginPath();c.arc(...U[site].slice(0,2),6*px,0,2*Math.PI);c.strokeStyle='white';c.lineWidth=2*px;c.stroke()
 }
}
function paint(fast=false){
 cancelAnimationFrame(render);clearTimeout(finish)
 render=requestAnimationFrame(()=>{
  const p=draw(canvas,scene,view,{fast})
  if(p){overlay(p);compass($('axes'),p)}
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
function show(){
 const data=disks[index],targets=new Set(data.balance.normals.map(n=>n[1]))
 const P=data.P.slice(0,core?29:85).map(q=>chart(q).map(x=>x/data.unit))
 const T=[],copies=[]
 data.T.forEach((t,i)=>{
  const inner=t.every(j=>j<29)
  if(core&&!inner)return
  T.push(t)
  copies.push(mode==='motion'&&t.includes(site)||mode==='weak'&&targets.has(i)?2:inner?0:1)
 })
 scene={P,T,model:'cell',copies,groups:3}
 $('mesh').textContent=T.length+' triangles'
 $('key').textContent=mode==='weak'?'Gold · tangencies':mode==='pair'?'Gold · test pair':mode==='motion'?'Gold · selected star':'Teal · inner disk'
 $('sample').value=site+1
 $('value').textContent=mode==='motion'?'Star '+(site+1)+' / 29':'Disk '+data.id
 for(const [k,x] of Object.entries({full:!core,core,first:!index,second:index,motion:mode==='motion',pair:mode==='pair',weak:mode==='weak'}))$(k).setAttribute('aria-pressed',x)
 const n=data.balance.normals.length
 $('explain').textContent={
  motion:'The white ring marks site '+(site+1)+'. The gold segment shows its velocity direction at a fixed length in space. '+(core&&site>=8?'Switch to all 85 sites to see all seven faces.':'The selected star has seven positive normal components.'),
  pair:'Sites 5 and 41 of disk 1094 cannot share one close packing. Their squared distance times 18 is 12,258 / 81, which is not an integer. Every pair of sites in one Barlow packing gives an integer.',
  weak:'Gold dots mark the sites of '+n+' constrained face corners. A weighted sum of their normal speeds must vanish. If none are negative, all '+n+' are zero.',
  none:'Teal faces form the inner 29-site disk. Violet faces complete the outer ring. Choose a test or scrub through the stars below the model.'
 }[mode]
 $('detail').textContent=mode==='weak'?'The balance uses '+data.balance.edges.length+' signed edge weights. A dot may belong to several marked faces.':mode==='pair'?'The full disk still has unit edges and no intersecting faces.':core?'The inner disk has 63 edges and 35 faces.':'The full disk has 56 boundary vertices.'
 paint(Boolean(playing))
}
function pause(){
 clearInterval(playing);playing=null
 $('play').innerHTML=icon('play');$('play').setAttribute('aria-label','Play stars')
}
function choose(k){pause();mode=k;if(k==='pair'){index=1;core=false}if(k==='weak')core=false;show()}
for(let k of ['motion','pair','weak'])$(k).onclick=()=>choose(k)
$('first').onclick=()=>{index=0;choose(mode==='pair'?'motion':mode)}
$('second').onclick=()=>{index=1;choose(mode)}
$('core').onclick=()=>{core=true;choose(mode==='motion'?mode:'none')}
$('full').onclick=()=>{core=false;choose(mode)}
$('clear').onclick=()=>{core=false;choose('none')}
$('next').onclick=()=>{site=(site+1)%29;choose('motion')}
$('prev').onclick=()=>{site=(site+28)%29;choose('motion')}
$('sample').oninput=e=>{site=+e.target.value-1;choose('motion')}
$('play').onclick=()=>{
 if(playing)return pause()
 mode='motion';show()
 $('play').innerHTML=icon('pause');$('play').setAttribute('aria-label','Pause stars')
 playing=setInterval(()=>{site=(site+1)%29;show()},850)
}
$('save').onclick=()=>{
 pause();const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(disks[index])],{type:'application/json'}))
 a.download='seven-disk-'+disks[index].id+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
show()
new ResizeObserver(()=>paint()).observe(canvas)
