import {raster} from './pleat-scene.js'
import {target} from './gaps-scene.js'
import {mapPatch,arc,folded,palette,smaller,others} from './contact-scene.js'

const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
let view='map',mode='single',patch,shape,yaw,pitch,zoom,start,frame=0
function dot([x,y],r,color){
 ctx.beginPath()
 ctx.arc(x,y,r,0,2*Math.PI)
 ctx.fillStyle=color
 ctx.fill()
 ctx.lineWidth=1.5
 ctx.strokeStyle='#0e2937'
 ctx.stroke()
}
function line(points,width,color,fill){
 ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 ctx.strokeStyle=color
 ctx.lineWidth=width
 ctx.stroke()
}
function mark([a,b,c,d]){
 line([a,b],5,'#0e2937')
 line([a,b],2.6,'#ffdf77')
 for(const p of [a,b])dot(p,4.8,'#ffcf51')
 for(const p of [c,d])dot(p,4.4,'#fff')
}
function tiling(w,h){
 const {p,faces,spines}=patch
 const size=Math.min(w*.49,h*.475)*zoom
 const screen=([x,y])=>[w/2+x*size,h/2+y*size]
 const edge=(a,b)=>arc(p,a,b).map(screen)
 ctx.beginPath()
 ctx.arc(w/2,h/2,size,0,2*Math.PI)
 ctx.strokeStyle='#54778b'
 ctx.lineWidth=1
 ctx.stroke()
 ctx.lineJoin='round'
 for(const [f,kind] of faces){
  const color=palette[kind]
  const core=['left','right','bridge','cap'].includes(kind)
  line(f.flatMap((a,i)=>edge(a,f[(i+1)%3])),1,'#103348','rgba('+color.join(',')+','+(core?1:.55)+')')
 }
 for(const [a,b] of spines){
  const points=edge(a,b)
  line(points,3.4,'#0f3644')
  line(points,1.5,'#fff')
 }
 if(view==='test'){
  for(const k of smaller)dot(edge(k,k)[0],3.7,'#fff')
  for(const k of others)dot(edge(k,k)[0],5.2,'#ff941d')
 }else mark(['L0','R0','W0','W-2'].map(k=>edge(k,k)[0]))
}
function draw(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
  frame=0
  const dpr=Math.min(devicePixelRatio||1,2)
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(!w||!h)return
  canvas.width=w;canvas.height=h;ctx.scale(dpr,dpr)
  if(view!=='fold')tiling(w/dpr,h/dpr)
  else{
   const pair=mode==='pair'
   const solid=pair?{...shape,faces:shape.faces.slice(0,18)}:shape
   ctx.putImageData(new ImageData(raster(solid,w,h,yaw,pitch,zoom),w,h),0,0)
   const xy=shape.points.map(marker=>target({...shape,marker},w/dpr,h/dpr,yaw,pitch,zoom))
   if(pair){
    const edges=new Set()
    for(const f of shape.faces.slice(18))for(const [i,a] of f.entries()){
     const b=f[(i+1)%3],key=Math.min(a,b)*32+Math.max(a,b)
     if(edges.has(key))continue
     line([xy[a],xy[b]],1.2,'#e5f6ffbb')
     edges.add(key)
    }
   }
   mark([0,6,3,4].map(i=>xy[i]))
  }
  el('notice').hidden=true
 })
}
function reset(){pitch=.08;yaw=mode==='pair'?Math.PI+.33:Math.PI;zoom=view!=='fold'?.97:.94;draw()}
function update(){
 const pair=mode==='pair',map=view!=='fold',t=+el('amount').value/1000
 shape=folded(pair,t)
 patch=mapPatch(pair)
 el('scope').textContent=map?'Tiling · One patch shown':pair?'Two templates':'Folded template'
 el('hint').textContent=map?'13 faces per line':'Drag to rotate'
 el('stars').textContent=pair?'5 of 7':'7 of 7'
 el('explain').textContent=map?'Follow the two white zigzags. The yellow edge joins one vertex of each.':'The yellow edge and white dots stay marked even when hidden behind a face.'
 el('detail').textContent=pair?'Both endless pleats change the order of the copies. Each white dot still needs two triangles to complete its star.':'The four green triangles close both stars opposite the joining edge. Every vertex along each zigzag has seven triangles.'
 el('guide').textContent=map?'The map shows a finite part of the tiling. The triangles look smaller toward the rim because distances are compressed.':
   pair?'The pale wireframe shows the second copy, including hidden edges. At zero the two templates coincide.':'Each bright pleat triangle carries infinitely many faces in the limit. The actual folds open slightly to separate them.'
 el('legend').innerHTML=pair?'<i class="copy"></i>Second copy':'<i></i>Added faces'
 el('scrub').hidden=!pair||map
 el('param').textContent=t.toFixed(3)
 canvas.style.touchAction=map?'pan-y':'none'
 canvas.style.cursor=map?'auto':'grab'
 canvas.setAttribute('aria-label',map?'Map of two zigzags in the hyperbolic tiling. Plus and minus zoom.':'Rotate the folded geometry by dragging or using arrow keys. Plus and minus zoom.')
 const test=view==='test'
 el('normaldata').hidden=test
 el('testdata').hidden=!test
 if(test){
  el('scope').textContent='Completed join · 30 sites'
  el('explain').textContent='The 22 white dots include both ends of the joining edge. Orange dots alternate with white along the lines.'
  canvas.setAttribute('aria-label','22 white sites where gaps shrink faster than the largest gap, and eight orange sites on the zigzags.')
 }
 for(const key of ['view','case'])for(const b of document.querySelectorAll('[data-'+key+']'))b.setAttribute('aria-pressed',String(b.dataset[key]===(key==='view'?view:mode)))
 draw()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;if(view==='test')mode='single';update();reset()}
for(const b of document.querySelectorAll('[data-case]'))b.onclick=()=>{
 mode=b.dataset.case
 if(mode==='pair')view='fold'
 else if(view==='test')view='map'
 reset()
 update()
}
el('amount').oninput=update
const zoomBy=x=>{zoom=Math.max(.5,Math.min(5,zoom*x));draw()}
el('plus').onclick=()=>zoomBy(1.25)
el('minus').onclick=()=>zoomBy(.8)
el('home').onclick=reset
canvas.onpointerdown=e=>{
 if(view!=='fold')return
 canvas.setPointerCapture(e.pointerId)
 start=[e.clientX,e.clientY,yaw,pitch]
}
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
 if(view!=='fold'||!e.key.startsWith('Arrow'))return
 e.preventDefault()
 yaw+=e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0
 pitch+=e.key==='ArrowDown'?-.12:e.key==='ArrowUp'?.12:0
 draw()
}
update()
reset()
new ResizeObserver(draw).observe(canvas)
