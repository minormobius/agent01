import {raster} from './pleat-scene.js'
import {drawStrip,phase,sample,steps,tint} from './pulse-scene.js'
const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
const slider=el('time'),go=el('go'),buttons=[]
const bits=Array.from({length:steps},(_,i)=>[1,4,5,9,11,13,16,18,20,23,26,27].includes(i))
let mode='pulse',view='spread',scene,yaw,pitch,zoom,start,frame=0,timer=0
function draw(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
   frame=0
   const dpr=Math.min(timer?1:1.65,devicePixelRatio||1)
   const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
   if(w<1||h<1)return
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.putImageData(new ImageData(raster(scene,w,h,yaw,pitch,zoom),w,h),0,0)
   el('notice').hidden=true
 })
}
function reset(){
 yaw=view==="patch" ? 0 : 1.53
 pitch=view==="true" ? .85 : view==="patch" ? -.12 : .08
 zoom=.95
 draw()
}
for(let i=0;i<steps;i++){
 const b=document.createElement('button')
 b.textContent=i
 b.style.gridColumn=Math.floor(i/3)+1
 b.style.gridRow=i%3+1
 b.onclick=()=>{bits[i]=!bits[i];update()}
 el('lanes').append(b)
 buttons.push(b)
}
function update(){
 const time=+slider.value/100-6.8,manual=mode==='bits'
 const values=buttons.map((_,i)=>phase(i,time,mode,bits))
 let count=0,drop=0
 buttons.forEach((b,i)=>{
   const t=values[i],negative=sample(t).value<0,color=tint(t,negative)
   if(i>=3)drop=Math.max(drop,values[i-3]-t)
   if(negative)count++
   b.style.backgroundColor='rgb('+color.join(',')+')'
   b.disabled=!manual
   if(manual)b.setAttribute('aria-pressed',String(bits[i]))
   else b.removeAttribute('aria-pressed')
   b.setAttribute('aria-label','Step '+i+', setting '+t.toFixed(2)+(negative?', reversed':''))
 })
 scene=drawStrip(values,view)
 el('scrub').hidden=manual
 el('reversed').textContent=count
 el('drop').textContent=drop.toFixed(3)
 el('progress').textContent=Math.round(100*slider.value/slider.max)+'%'
 el('scope').textContent=scene.faces.length.toLocaleString('en-US')+' faces · '+(view==='true'?'True scale':'Spaced diagram')
 el('guide').textContent=manual?'Tap any step to switch between 0.5 and 0.7. Every pattern is allowed.':'Read each row left to right. Its neighbors are three steps apart on the strip.'
 el('detail').textContent={
  pulse:'A short pulse passes each group of triangles and leaves it in its original position.',
  front:'A single front separates the two poses. The reversed region recedes as the front travels.',
  bits:'Each pink step has a small reversed corner. The pattern can continue independently in both directions.'
 }[mode]
 el('explain').textContent={
  true:'True spacing. Color reveals movement much smaller than a pixel.',
  patch:'Only the six moving faces per step. Extra spacing separates the layers.',
  spread:'Extra spacing separates groups of three. Pink marks a projected reversal.'
 }[view]
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view))
 draw()
}
function stop(){
 clearInterval(timer)
 timer=0
 go.textContent=mode==='bits'?'Shuffle':slider.value===slider.max?'Replay':'Play'
 draw()
}
go.onclick=()=>{
 if(mode==='bits'){
   bits.forEach((_,i)=>bits[i]=Math.random()<.5)
   update()
   return
 }
 if(timer){stop();return}
 if(slider.value===slider.max)slider.value=0
 go.textContent='Pause'
 let previous=performance.now()
 timer=setInterval(()=>{
   const now=performance.now()
   slider.value=+slider.value+Math.max(1,Math.round(Math.min(150,now-previous)*.13))
   previous=now
   if(slider.value===slider.max)stop()
   update()
 },50)
}
slider.oninput=()=>{stop();update()}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
 mode=b.dataset.mode
 if(+slider.value===0||slider.value===slider.max)slider.value=830
 stop()
 update()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
 view=b.dataset.view
 update()
 reset()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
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

function refitBound(){
 const n=+el('run').value,a=Math.ceil(n/3),b=Math.ceil(n/4)
 el('length').textContent=n
 el('n22').textContent=a
 el('n25').textContent=b
 el('n29').textContent=b
 el('minimum').textContent=a+2*b
}
el('run').oninput=refitBound
refitBound()
