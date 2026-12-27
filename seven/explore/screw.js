import {raster} from './pleat-scene.js'
import {strips} from './screw-data.js'
import {screwScene} from './screw-scene.js'
const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
const steps=el('copies'),rings=el('rings'),choices=document.querySelectorAll('button[data-site]')
let site=1,flip=false,scene,yaw,pitch,zoom,frame=0,start,timer
function draw(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
   frame=0
   const dpr=Math.min(2,devicePixelRatio||1)
   const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
   if(w<1||h<1)return
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.putImageData(new ImageData(raster(scene,w,h,yaw,pitch,zoom),w,h),0,0)
   el('notice').hidden=true
 })
}
function reset(){
 yaw=[1.87,1.36,.51][site]
 pitch=[-.32,.8,.8][site]
 zoom=1
 draw()
}
function update(){
 const width=+rings.value,n=+steps.value
 const {rise}=strips[site]
 scene=screwScene(site,n,width,flip)
 el('turns').textContent=n
 el('width').textContent=['Spine only','1','2','3','4','4 + partial fifth'][width]
 el('scope').textContent=n+(n===1?' step':' steps')+' · True scale'
 el('count').textContent=scene.faces.length.toLocaleString('en-US')
 el('rise').textContent=rise.join('/')
 el('angle').textContent=(scene.angle*180/Math.PI).toFixed(site===2?4:2)+'°'
 el('stars').textContent=scene.stars
 el('explain').textContent=width===5?'Orange marks the spine and the 61 new faces per step.':'Orange marks the spine. Each band gets lighter toward the rim.'
 el('ordered').setAttribute('aria-pressed',String(!flip))
 el('reversed').setAttribute('aria-pressed',String(flip))
 if(flip){
   const {fraction}=strips[site].reversed
   const area=fraction===1?'The whole pink face reverses.':'About '+(100*fraction).toPrecision(3)+'% of the pink face reverses.'
   el('explain').textContent=width===+rings.max?area+' One such face per step.':'Show the outer band to see the affected face.'
 }
 el('detail').textContent=[
   'One spine triangle per step. The motion fixes the shape of every following triangle.',
   'Seven triangles meet at each spine vertex. The strip continues past both ends of this window.',
   'Every neighbor of the spine now has a full star. Two repeating boundary lines remain.',
   'Eight stars per step are complete. Thirteen vertex types line the new rim.',
   'All 21 types inside the rim have full stars. The next ring needs 34 more per step.',
   'Fifteen of the 34 rim types now have full stars. Nineteen still need triangles.'
 ][width]
 draw()
}
function stop(){
 clearInterval(timer)
 timer=null
 el('go').textContent=+steps.value===+steps.max?'Replay':'Grow'
}
el('go').onclick=()=>{
 if(timer){stop();return}
 if(+steps.value===+steps.max)steps.value=1
 el('go').textContent='Pause'
 update()
 timer=setInterval(()=>{
   steps.stepUp()
   update()
   if(+steps.value===+steps.max)stop()
 },200)
}
for(const node of choices)node.onclick=()=>{
 stop()
 site=+node.dataset.site
 for(const b of choices)b.setAttribute('aria-pressed',String(b===node))
 rings.value=rings.max=Math.max(...strips[site].levels)
 update()
 reset()
}
el('ordered').onclick=()=>{flip=false;update()}
el('reversed').onclick=()=>{flip=true;rings.value=rings.max;update()}
steps.oninput=()=>{stop();update()}
rings.oninput=update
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

// Formula (2) in obstruction.md, using the same conservative rational
// bounds as order.py. Round up to three significant figures for display.
function showBound(){
 const k=+el('target').value
 let p=1,q=2,n=0
 for(let j=1;j<=k;j++){
   n+=p+q
   const next=3*q-p
   p=q
   q=next
 }
 const R=k+.578,B=8*(22/7)*R*R/(3*n)
 const limit=B/Math.sqrt(3*(1-(B*(R+.289))**2))
 const digits=2-Math.floor(Math.log10(limit))
 const bound=Math.ceil(limit*10**digits)/10**digits
 el('targetLabel').textContent=k
 el('faceTotal').textContent=n.toLocaleString('en-US')
 el('ceiling').textContent=bound.toFixed(digits)
 const ruledOut=['1/5','7/500','1/500'].filter((_,i)=>strips[i].rise[0]/strips[i].rise[1]>=bound)
 el('comparison').textContent='Rises excluded at this width include '+ruledOut.join(', ')+'.'
}
el('target').oninput=showBound
showBound()
