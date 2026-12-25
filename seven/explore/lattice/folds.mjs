import {fromDisk,evaluate,closest} from './fold-engine.mjs'
import {faceView} from './stars-engine.mjs'
import {draw,compass} from './draw.mjs'
import {icons} from './icons.mjs'
import {V3} from './geometry.mjs'
const $=id=>document.getElementById(id),pad=$('pad'),model=$('model')
const fmt=(v,d=4)=>Math.abs(v)<.5*10**-d?(0).toFixed(d):(v<0?'−':'+')+Math.abs(v).toFixed(d)
let disk,id,star,u,ray=0,view,aligned=false,projection,frame,finish,drag,plane,tracking=false
const T=Array.from({length:7},(_,i)=>[0,i+1,(i+1)%7+1])
function mark(id,on){$(id).setAttribute('aria-pressed',String(on))}
function drawPad(){
 const ctx=pad.getContext('2d'),w=pad.clientWidth,h=pad.clientHeight,px=2
 pad.width=w*px;pad.height=h*px;ctx.scale(px,px)
 const span=[0,1].map(i=>star.corners.map(p=>p[i]))
 const min=span.map(a=>Math.min(...a)),max=span.map(a=>Math.max(...a))
 const origin=min.map((x,i)=>(x+max[i])/2)
 const scale=Math.min((w-36)/(max[0]-min[0]),(h-36)/(max[1]-min[1]))
 const pos=([a,b])=>[w/2+(a-origin[0])*scale,h/2-(b-origin[1])*scale]
 plane=(x,y)=>[(x-w/2)/scale+origin[0],(h/2-y)/scale+origin[1]]
 ctx.strokeStyle='#1d2638';ctx.lineWidth=1
 ctx.beginPath()
 for(let i=w/2%22;i<w;i+=22){ctx.moveTo(i,0);ctx.lineTo(i,h)}
 for(let j=h/2%22;j<h;j+=22){ctx.moveTo(0,j);ctx.lineTo(w,j)}
 ctx.stroke()
 function poly(arr,fill,stroke){
  if(!arr.length)return
  ctx.beginPath();ctx.moveTo(...pos(arr[0]))
  for(let p of arr.slice(1))ctx.lineTo(...pos(p))
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=stroke;ctx.stroke()
 }
 poly(star.corners,'#22565f','#5ed2c7');poly(star.negative,'#b25d7a','#ff9dae')
 const dot=(p,r,c)=>{ctx.beginPath();ctx.arc(...pos(p),r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill()}
 for(let p of star.corners)dot(p,3,'#cefff5')
 const a=star.project(u);dot(a,10,'#0e1126');dot(a,7,'#ffbf7f');dot(a,2.5,'#fff2c4')
}
function camera(){
 view=faceView(star)
 if(id===-1){view.theta=.65;view.phi=.68}
 view.zoom=.87;aligned=false
 render()
}
function render(fast=false){
 cancelAnimationFrame(frame);clearTimeout(finish)
 mark('face',aligned);mark('orbit',!aligned)
 frame=requestAnimationFrame(()=>{
  const P=[[0,0,0],...star.D]
  const tip=V3.mul(u,1.12)
  const scene={P,T,focus:0,groups:6,copies:T.map((t,j)=>t.includes(ray+1)?0:j%2?1:3),model:'cell',frameP:[...P,tip]}
  if(aligned){view.theta=Math.atan2(u[0],u[1]);view.phi=Math.asin(u[2])}
  projection=draw(model,scene,view,{fast})
  if(!projection)return
  compass($('axes'),projection)
  const px=model.width/model.clientWidth,ctx=model.getContext('2d')
  const point=p=>p.map(v=>v/px)
  const [a,b]=point(projection.U[0]),[x,y,z]=point(projection.point(tip))
  const [c,d]=point(projection.U[ray+1])
  ctx.save();ctx.scale(px,px);ctx.lineCap='round'
  function line(i,j,color,r){
   ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(i,j);ctx.strokeStyle=color;ctx.lineWidth=r;ctx.stroke()
  }
  line(c,d,'#172b39',5);line(c,d,'#9dfff8',3)
  line(x,y,'#452f2f',6);line(x,y,'#ffbe77',3)
  function dot(i,j,r,col){
   ctx.beginPath();ctx.arc(i,j,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()
   ctx.lineWidth=1.5;ctx.strokeStyle='#0b1223';ctx.stroke()
  }
  const ids=star.D.map((v,i)=>i).sort((i,j)=>(i===ray)-(j===ray))
  for(const i of ids){
   let [s,t]=point(projection.U[i+1])
   dot(s,t,11,i===ray?'#8effed':'#121a36')
   ctx.font='600 12px Inter,sans-serif';ctx.fillStyle=i===ray?'#0e1321':'#eff2ff'
   ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(i+1,s,t+.5)
  }
  dot(a,b,4,'white');dot(x,y,8,'#ffbd73');dot(x,y,3,'#fff5e0')
  ctx.restore()
  if(fast)finish=setTimeout(()=>render(),130)
 })
}
function update(fast=false){
 const E=evaluate(star,u)
 $('old').textContent=fmt(E.first);$('new').textContent=fmt(E.second)
 $('old').dataset.negative=E.first<0
 const open=E.signs.filter(x=>x>1e-9).length
 $('passed').textContent=open===7?'7 positive faces':open+' positive · '+(7-open)+' tangent'
 $('message').textContent=(E.first<0?'The old sum has turned negative. ':E.first<1e-8?'The old sum is zero here. ':'Both sums are positive here. ')+'The new sum stays above 0.007 for every allowed unit direction.'
 $('edgeInfo').textContent='Spoke '+(ray+1)+' · Fold '+fmt(star.angles[ray]*180/Math.PI,2)+'°'
 $('terms').textContent='Old term '+fmt(E.old[ray])+'   ·   New term '+fmt(E.current[ray])+'   ·   Height '+fmt(E.h[ray],3)
 Array.from($('spokeButtons').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===ray)))
 drawPad();render(fast)
}
function change(i){
 id=i;star=fromDisk(disk,id);u=star.initial;ray=0
 mark('disk',id!==-1);mark('special',id===-1)
 if(id>=0)$('vertex').value=id
 $('key').textContent=star.negative.length?'Pink · old sum below zero':'All directions pass'
 $('key').dataset.none=star.negative.length===0
 $('intro').textContent=id===-1?'This seven-star defeats the old test. Move the gold dot to change the direction of motion and watch the two sums.':'Vertex '+id+' of disk 1094. The initial direction comes from the original test motion. Move the dot to try other directions.'
 $('example').textContent=id===-1?'Escape direction':'Original direction'
 $('restore').textContent='Reset'
 camera();update()
}
function padAt(e){
 const rect=pad.getBoundingClientRect()
 u=star.unproject(closest(star,plane(e.clientX-rect.left,e.clientY-rect.top)))
 update(true)
}
function controls(){
 for(let i=0;i<7;i++){
  const b=document.createElement('button')
  b.textContent=i+1;b.setAttribute('aria-label','Spoke '+(i+1));b.onclick=()=>{ray=i;update()};$('spokeButtons').append(b)
 }
 for(let i=0;i<29;i++){
  const opt=document.createElement('option');opt.value=i;opt.textContent='Vertex '+i;$('vertex').append(opt)
 }
 $('disk').onclick=()=>change(+$('vertex').value);$('special').onclick=()=>change(-1)
 $('vertex').onchange=e=>change(+e.target.value)
 $('restore').onclick=()=>change(id)
 $('center').onclick=()=>{u=star.unproject(star.mid);update()}
 $('example').onclick=()=>{u=star.initial;update()}
 $('orbit').onclick=camera;$('face').onclick=()=>{aligned=true;render()}
 const zoom=z=>{view.zoom=Math.min(3.2,Math.max(.4,view.zoom*z));render(true)}
 $('more').onclick=()=>zoom(1.2);$('less').onclick=()=>zoom(1/1.2);$('reset').onclick=camera
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);tracking=true;padAt(e)}
 pad.onpointermove=e=>{if(tracking)padAt(e)}
 pad.onpointerup=pad.onpointercancel=()=>{tracking=false}
 model.onpointerdown=e=>{model.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,view.theta,view.phi]}
 model.onpointermove=e=>{
  if(!drag)return
  const x=e.clientX-drag[0],y=e.clientY-drag[1]
  if(Math.hypot(x,y)>3){aligned=false;view.theta=drag[2]-x*.009;view.phi=drag[3]+y*.009;render(true)}
 }
 model.onpointerup=e=>{
  if(drag&&projection&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<=3){
   const box=model.getBoundingClientRect(),px=model.width/box.width
   let d=24
   projection.U.slice(1).forEach(([x,y],i)=>{
    const dist=Math.hypot(e.clientX-box.left-x/px,e.clientY-box.top-y/px)
    if(dist<d){ray=i;d=dist}
   })
   update()
  }
  drag=null
 }
 model.onpointercancel=()=>drag=null
 for(const element of [model,pad])element.onkeydown=e=>{
  const dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowUp')-(e.key==='ArrowDown')
  if(!dx&&!dy)return
  e.preventDefault()
  if(element===model){aligned=false;view.theta-=dx*.1;view.phi-=dy*.1;render();return}
  const p=star.project(u)
  u=star.unproject(closest(star,[p[0]+dx*.024,p[1]+dy*.024]));update()
 }
}
async function start(){
 icons()
 disk=await (await fetch('./disk.json')).json()
 controls();change(-1)
 new ResizeObserver(()=>update()).observe(model)
 new ResizeObserver(drawPad).observe(pad)
}
await start().catch(e=>{$('error').textContent='The test could not load. Refresh the page to retry.';$('error').hidden=false;console.error(e)})
