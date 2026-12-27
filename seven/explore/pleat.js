import {model,raster} from './pleat-scene.js'
const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
let site=0,after=true,width=2,scene,yaw,pitch,zoom,frame=0,start
const choices=document.querySelectorAll('button[data-site],button[data-width],button[data-change]')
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
 ;[yaw,pitch]=[[-.42,1.11],[3.93,-.26],[3.67,-.79]][site]
 zoom=1
 draw()
}
function update(){
 const groups=+el('copies').value,spread=+el('spacing').value/100
 scene=model(site,after,spread,width,groups)
 el('pleat').hidden=!!site
 el('disk').hidden=!site
 el('count').textContent=scene.faces.length
 for(const node of choices){
   const [key]=Object.keys(node.dataset)
   node.setAttribute('aria-pressed',String(+node.dataset[key]===({site,width,change:+after})[key]))
 }
 if(site){
   const id=site===1?638182:642432
   el('center').textContent='Center '+id
   el('metric').textContent='Complete rings'
   el('value').textContent=after?3:2
   el('scope').textContent=id+(after?' · Repaired':' · Original')
   el('explain').textContent=after?'Orange marks the added faces. Pale blue marks the central star.':'Two stars are incomplete. Pale blue marks the central star.'
   el('detail').textContent=site===1?'Five new triangles close stars 717459 and 726566. Two old vertices move. A fourth ring would need 43 more stars.':'Six new triangles close stars 692528 and 726956. Nine old vertices move. A fourth ring would need 44 more stars.'
 }else{
   const split=groups>0&&spread>0
   el('scope').textContent=split?'Spaced diagram':'True scale · M = 1,000'
   el('physical').textContent=split?'True scale':'Spread apart'
   el('sep').textContent=spread.toFixed(2)
   el('turns').textContent=2*groups+1
   el('metric').textContent='Spine triangles'
   el('value').textContent=3*(2*groups+1)
   el('explain').textContent=split?'Extra space separates groups for inspection. The gaps are artificial.':'The folds are so close that several layers look like one.'
   el('detail').textContent=['The orange spine continues in both directions. Three consecutive triangles lie almost on top of each other.','The first band completes the stars along the spine. Every spine vertex in the infinite strip now has seven triangles.','The second band completes every neighbor of the spine. The pale blue boundary still has room for more triangles.'][width]
 }
 draw()
}
for(const node of choices)node.onclick=()=>{
 if('site' in node.dataset){site=+node.dataset.site;after=true;reset()}
 if('width' in node.dataset)width=+node.dataset.width
 if('change' in node.dataset)after=!!Number(node.dataset.change)
 update()
}
el('physical').onclick=()=>{
 if(+el('copies').value===0||+el('spacing').value===0){
   el('spacing').value=162
   if(+el('copies').value===0)el('copies').value=2
 }else el('spacing').value=0
 update()
}
for(let id of ['spacing','copies'])el(id).oninput=update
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
