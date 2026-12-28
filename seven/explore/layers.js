import {raster} from './pleat-scene.js'
import {target} from './gaps-scene.js'
import {star,bounds,colors} from './layers-scene.js'
const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
let n=6,view='model',scene,yaw,pitch,zoom,start,frame=0
function line(a,b,color,width,dash=[]){
 ctx.beginPath()
 ctx.setLineDash(dash)
 ctx.moveTo(...a)
 ctx.lineTo(...b)
 ctx.lineWidth=width
 ctx.strokeStyle=color
 ctx.stroke()
 ctx.setLineDash([])
}
function dot(p,r,color){
 ctx.beginPath()
 ctx.arc(...p,r,0,Math.PI*2)
 ctx.fillStyle=color
 ctx.fill()
 ctx.strokeStyle='#0d2938'
 ctx.lineWidth=1.65
 ctx.stroke()
}
const rgb=i=>'rgb('+colors[i].join(',')+')'
function section(w,h){
 const sx=(w-60)/.92
 const t=scene.section.at(-1)
 const sy=(h-100)/(2*t.end[1])
 const xy=(x,z)=>[22+x*sx,h/2-z*sy]
 ctx.fillStyle='#ffecc738'
 ctx.fillRect(xy(.5-1/64,0)[0],35,sx/32,h-74)
 line(xy(0,0),xy(.92,0),'#96b0c4',1,[3,4])
 line([xy(.5,0)[0],35],[xy(.5,0)[0],h-39],'#fef2d4',1)
 for(const [{end,height},i] of scene.section.map((s,i)=>[s,i])){
  line(xy(0,0),xy(...end),rgb(i),2.5)
  dot(xy(.5,height),4.5,rgb(i))
  ctx.fillStyle=rgb(i)
  ctx.font='600 13px system-ui'
  ctx.fillText(i+1,xy(...end)[0]+7,xy(...end)[1]+4)
 }
}
function draw(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
  frame=0
  const dpr=Math.min(2,devicePixelRatio||1)
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(w<1||h<1)return
  canvas.width=w
  canvas.height=h
  ctx.scale(dpr,dpr)
  if(view==='section')section(w/dpr,h/dpr)
  else{
   ctx.putImageData(new ImageData(raster(scene,w,h,yaw,pitch,zoom),w,h),0,0)
   const axis=z=>target({...scene,marker:[.5,z,0]},w/dpr,h/dpr,yaw,pitch,zoom)
   line(axis(-.43),axis(.43),'#ffe6aa',1.6,[4,4])
   scene.section.forEach(({height},i)=>dot(axis(height),4.5,rgb(i)))
  }
  el('notice').hidden=true
 })
}
function reset(){
 yaw=2.78
 pitch=.37
 zoom=.92
 draw()
}
function update(){
 const thin=n===4,cut=view==='section'
 scene=star(n,+el('pinch').value/1e6)
 const span=scene.section.at(-1).height-scene.section[0].height
 el('count').textContent=n+' of 7'
 el('span').textContent=span.toFixed(6)
 el('scope').textContent=n+' layers · '+(cut?'Section':'True scale')
 el('squeeze').hidden=!thin
 el('detail').textContent=thin?'These four triangles can approach one another indefinitely. A fifth would force the star to cross itself.':'The seventh triangle closes the star on one side of the viewing line. Seven faces cannot all cover the disk.'
 el('explain').textContent=cut?'Slice through the disk center. The shaded band is 1/32 wide. Height is scaled to fit.':'Dots mark where the viewing line meets the faces, including hidden ones.'
 el('hint').hidden=cut
 el('ops').hidden=cut
 canvas.style.touchAction=cut?'pan-y':'none'
 canvas.style.cursor=cut?'auto':'grab'
 canvas.setAttribute('aria-label',cut?'Section through '+n+' layers with height magnified to fit':'Rotate a seven-star with '+n+' layers. Drag or use arrow keys.')
 for(const key of ['n','view'])for(const b of document.querySelectorAll('[data-'+key+']'))b.setAttribute('aria-pressed',String(b.dataset[key]===String(key==='n'?n:view)))
 draw()
}
for(const b of document.querySelectorAll('[data-n]'))b.onclick=()=>{
 n=+b.dataset.n
 view=n===4?'section':'model'
 update()
 reset()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;update()}
el('pinch').oninput=update
function table(){
 const k=+el('radius').value
 el('rings').textContent=k
 for(const [key,num] of Object.entries(bounds(k)))el(key).textContent=num.toLocaleString('en-US')
}
el('radius').oninput=table
table()
const zoomBy=n=>{zoom=Math.max(.5,Math.min(6,zoom*n));draw()}
el('plus').onclick=()=>zoomBy(1.25)
el('minus').onclick=()=>zoomBy(.8)
el('home').onclick=reset
canvas.onpointerdown=e=>{if(view==='section')return;canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,yaw,pitch]}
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
