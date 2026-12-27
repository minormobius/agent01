import {raster} from './pleat-scene.js'
import {gapScene,sites,target} from './gaps-scene.js'
const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
let site=21,root=0,view='star',scene,yaw,pitch,zoom,start,frame=0
function draw(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
  frame=0
  const dpr=Math.min(1.7,devicePixelRatio||1)
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(w<1||h<1)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.putImageData(new ImageData(raster(scene,w,h,yaw,pitch,zoom),w,h),0,0)
  if(scene.marker){
   const [x,y]=target(scene,w,h,yaw,pitch,zoom)
   for(const [r,color,width] of [[8,'#092635',4],[8,'#fff',2],[2,'#fff',3]]){
    ctx.beginPath()
    ctx.arc(x,y,r*dpr,0,Math.PI*2)
    ctx.lineWidth=width*dpr
    ctx.strokeStyle=color
    ctx.stroke()
   }
  }
  el('notice').hidden=true
 })
}
function reset(){
 yaw=view==='strip' ? .08 : 1.25
 pitch=view==='strip' ? 1.16 : -1
 zoom=.94
 draw()
}
function update(){
 scene=gapScene(site,root,view)
 const {index,step,edge}=scene.trial
 const isStrip=view==='strip'
 el('scope').textContent='Star '+site+' · '+(isStrip?'501 faces':root?'Root B':'Root A')
 el('explain').textContent=isStrip?'Three steps at true scale. Gold marks the selected star. Teal marks the fifth band.':'Gold crosses pink at the white circle. Drag to see the intersection from another angle.'
 el('detail').textContent=isStrip?'The five existing triangles are highlighted. Choose Star or Collision to try a sixth and seventh.':edge<3?'An edge of the pink triangle passes through the gold triangle.':'An edge of the gold triangle passes through the pink triangle.'
 el('face').textContent=isStrip?'167':index
 el('shift').textContent=isStrip?'1/520':(step>0?'+':'')+step
 el('one').textContent=isStrip?'Faces per step':'Pink face'
 el('two').textContent=isStrip?'Rise per step':'Step offset'
 for(const [key,current] of [['site',site],['root',root],['view',view]]){
  for(const b of document.querySelectorAll('[data-'+key+']'))b.setAttribute('aria-pressed',String(b.dataset[key]===String(current)))
 }
 for(const b of document.querySelectorAll('[data-root]'))b.disabled=isStrip
 draw()
}
for(const n of sites){
 const b=document.createElement('button')
 b.textContent=n
 b.dataset.site=n
 b.onclick=()=>{site=n;update()}
 el('sites').append(b)
}
for(const b of document.querySelectorAll('[data-root]'))b.onclick=()=>{root=+b.dataset.root;update()}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;update();reset()}
function count(){
 const n=+el('run').value
 el('length').textContent=n
 for(const m of [6,9,10])el('n'+m).textContent=m*n
}
el('run').oninput=count
count()
const zoomBy=n=>{zoom=Math.max(.5,Math.min(6,zoom*n));draw()}
el('plus').onclick=()=>zoomBy(1.25)
el('minus').onclick=()=>zoomBy(.8)
el('home').onclick=reset
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,yaw,pitch]}
canvas.onlostpointercapture=()=>{start=null}
canvas.onpointermove=e=>{
 if(!start)return
 yaw=start[2]+(e.clientX-start[0])*.012
 pitch=start[3]+(e.clientY-start[1])*.012
 draw()
}
canvas.onkeydown=e=>{
 if(e.key==='+'||e.key==='=')zoomBy(1.25)
 if(e.key==='-')zoomBy(.8)
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 yaw+=e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0
 pitch+=e.key==='ArrowDown'?-.12:e.key==='ArrowUp'?.12:0
 draw()
}
update()
reset()
new ResizeObserver(draw).observe(canvas)

import {depth} from './gaps-stack.js'
function stack(){
 const k=+el('radius').value
 const {faces,layers}=depth(k)
 el('rings').textContent=k
 el('minLayers').textContent=layers.toLocaleString('en-US')
 el('totalFaces').textContent=faces.toLocaleString('en-US')
}
el('radius').oninput=stack
stack()
