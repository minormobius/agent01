import {modes,model,describe} from './models.js'
import {edgeTerms} from './balance.js'
import {draw,pick} from './draw.js'
const $=id=>document.getElementById(id)
const lab=$('lab'),mesh=$('mesh'),slider=$('level')
const tabs={sheet:$('sheet'),disk:$('disk'),repeat:$('repeat'),star:$('oneStar')}
const levels=Object.fromEntries(Object.entries(modes).map(([k,v])=>[k,v.start]))
let mode='sheet',scene,view,hit,projection,frame,repaint,play,spin,last,initial,dragged,focus
const contacts=new Map()
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const press=(el,state)=>el.setAttribute('aria-pressed',String(state))
const label=(el,s)=>{el.setAttribute('aria-label',s);el.title=s}
const params=new URLSearchParams(location.search)
const number=n=>n.toLocaleString('en-US')
function render(quick=false){
 cancelAnimationFrame(frame);clearTimeout(repaint)
 frame=requestAnimationFrame(()=>{
  projection=draw(mesh,scene,view,hit,quick)
  if(projection)lab.classList.add('ready')
  if(quick)repaint=setTimeout(()=>render(),140)
 })
}
function inspect(edge){
 hit=edge
 $('hint').textContent=!hit?'Drag to rotate · Select an edge':mode==='disk'?edgeTerms(scene,hit):hit.angle==null?'Boundary edge · One face':'Fold angle '+hit.angle.toFixed(2)+'° · Two faces'
 render()
}
function home(){
 const {theta,phi}=modes[mode]
 view={theta,phi,zoom:1,dx:0,dy:0}
 inspect(null)
}
function setLevel(n){
 levels[mode]=n;slider.value=n
 projection=null
 scene=model(mode,n)
 $('faces').textContent=number(scene.T.length)
 $('vertices').textContent=number(scene.P.length)+' vertices'
 $('value').textContent=mode==='sheet'?n+' / 7':mode==='disk'?n+' / 29':mode==='repeat'?n+'³':n+'%'
 slider.setAttribute('aria-valuetext',$('value').textContent)
 const msg=describe(mode,n)
 $('explanation').innerHTML=msg;$('caption').innerHTML=msg
 inspect(null)
}
function stopPlay(){
 clearInterval(play);play=null
 label($('play'),'Play sequence');$('play').querySelector('path').setAttribute('d','M7 4v16l13-8z')
}
function stopSpin(){
 cancelAnimationFrame(spin);spin=null;last=null;press($('spin'),false);$('spin').textContent='Spin'
}
function choose(key){
 stopPlay();stopSpin();mode=key
 const {label,min,max,step=1}=modes[mode]
 for(const [k,el]of Object.entries(tabs))press(el,k===mode)
 $('parameter').textContent=label
 slider.min=min;slider.max=max;slider.step=step
 setLevel(levels[mode]);home()
}
function spinStep(now){
 if(last!=null)view.theta+=Math.min(60,now-last)*.00042
 last=now;render(true);spin=requestAnimationFrame(spinStep)
}
function zoom(f){view.zoom=clamp(view.zoom*f,.32,6);render(true)}
function expand(on){
 if(on===lab.classList.contains('large'))return
 if(on)focus=document.activeElement
 else{stopSpin();stopPlay()}
 lab.classList.toggle('large',on)
 document.body.classList.toggle('expanded',on)
 label($('expand'),on?'Close viewer':'Expand viewer')
 $('expand').querySelector('path').setAttribute('d',on?'M5 5l14 14M5 19 19 5':'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5')
 if(on){
  lab.setAttribute('role','dialog');lab.setAttribute('aria-modal','true')
  lab.setAttribute('aria-label','Interactive sheet');$('expand').focus({preventScroll:true})
 }else{
  lab.removeAttribute('role');lab.removeAttribute('aria-modal');lab.removeAttribute('aria-label')
  focus?.focus({preventScroll:true})
 }
 render()
}
for(const [key,b]of Object.entries(tabs))b.onclick=()=>choose(key)
for(const a of document.querySelectorAll('[data-scene]'))a.onclick=()=>choose(a.dataset.scene)
$('zoomIn').onclick=()=>zoom(1.24)
$('zoomOut').onclick=()=>zoom(1/1.24)
$('fit').onclick=()=>{stopSpin();home()}
$('open').onclick=()=>expand(true)
$('expand').onclick=()=>expand(!lab.classList.contains('large'))
$('spin').onclick=()=>{
 if(spin){stopSpin();render();return}
 press($('spin'),true);$('spin').textContent='Stop'
 spin=requestAnimationFrame(spinStep)
}
slider.oninput=()=>{stopPlay();setLevel(+slider.value)}
$('play').onclick=()=>{
 if(play){stopPlay();return}
 if(+slider.value>=+slider.max)setLevel(+slider.min)
 label($('play'),'Pause sequence');$('play').querySelector('path').setAttribute('d','M6 5h4v14H6zm8 0h4v14h-4z')
 play=setInterval(()=>{
  const next=Math.min(+slider.max,+slider.value+(mode==='star'?2:+slider.step))
  setLevel(next)
  if(next>=+slider.max)stopPlay()
 },mode==='star'?70:mode==='disk'?260:mode==='repeat'?1300:820)
}
function gesture(){
 const [a,b]=[...contacts.values()]
 if(!a)return null
 return {x:b?(a.x+b.x)/2:a.x,y:b?(a.y+b.y)/2:a.y,dist:b?Math.hypot(a.x-b.x,a.y-b.y):0,view:{...view}}
}
mesh.onpointerdown=e=>{
 stopSpin();stopPlay();mesh.setPointerCapture(e.pointerId)
 contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});dragged=contacts.size>1;initial=gesture()
}
mesh.onpointermove=e=>{
 if(!contacts.has(e.pointerId))return
 contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
 const g=gesture(),dx=g.x-initial.x,dy=g.y-initial.y
 if(!dragged&&Math.hypot(dx,dy)<4)return
 dragged=true
 const old=initial.view
 if(initial.dist>0||e.shiftKey){
  if(initial.dist>0)view.zoom=clamp(old.zoom*g.dist/initial.dist,.32,6)
  view.dx=clamp(old.dx+dx/mesh.clientWidth,-2,2)
  view.dy=clamp(old.dy+dy/mesh.clientHeight,-2,2)
 }else{
  view.theta=old.theta-dx*.009;view.phi=old.phi+dy*.009
 }
 render(true)
}
mesh.onpointerup=e=>{
 if(!dragged&&projection){
  const r=mesh.getBoundingClientRect()
  inspect(pick(scene,projection,e.clientX-r.left,e.clientY-r.top))
 }
 contacts.delete(e.pointerId);initial=gesture();render()
}
mesh.onpointercancel=e=>{contacts.delete(e.pointerId);initial=gesture();dragged=true}
mesh.addEventListener('wheel',e=>{
 if(!lab.classList.contains('large')&&document.activeElement!==mesh)return
 e.preventDefault();zoom(Math.exp(-.0016*e.deltaY))
},{passive:false})
mesh.onkeydown=e=>{
 if(e.key==='0'){stopSpin();home();return}
 if(['-','+','='].includes(e.key)){zoom(e.key==='-'?.82:1.22);return}
 const dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowUp')-(e.key==='ArrowDown')
 if(dx||dy){e.preventDefault();stopSpin();view.theta-=dx*.15;view.phi-=dy*.15;render()}
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(lab.classList.contains('large'))expand(false);else inspect(null)}
 if(e.key==='Tab'&&lab.classList.contains('large')){
  const elements=Array.from(lab.querySelectorAll('button,input,canvas'))
  if((e.shiftKey&&document.activeElement===elements[0])||(!e.shiftKey&&document.activeElement===elements.at(-1))){
   e.preventDefault();elements[e.shiftKey?elements.length-1:0].focus()
  }
 }
})
$('cite').onclick=async()=>{
 try{
  await navigator.clipboard.writeText($('bib').textContent)
  $('cite').textContent='Copied';setTimeout(()=>$('cite').textContent='Copy BibTeX',1700)
 }catch{
  $('bib').parentElement.open=true
  const r=document.createRange();r.selectNodeContents($('bib'))
  const s=window.getSelection();s.removeAllRanges();s.addRange(r)
 }
}
const chapters=Array.from(document.querySelectorAll('.toc a'),a=>[a,$(a.hash.slice(1))])
function reading(){
 let current=chapters[0][0]
 for(const [a,node]of chapters)if(node.getBoundingClientRect().top<130&&a.offsetWidth)current=a
 for(const [a]of chapters)a.classList.toggle('here',a===current)
}
window.addEventListener('scroll',reading,{passive:true})
const key=params.get('model')
choose(Object.hasOwn(modes,key)?key:'sheet')
if(params.has('n')){
 const n=Number(params.get('n')),m=modes[mode]
 if(Number.isInteger(n)&&n>=m.min&&n<=m.max&&(n-m.min)%(m.step||1)===0)setLevel(n)
}
new ResizeObserver(()=>render()).observe(mesh)
if(params.get('view')==='large')expand(true)
reading()
