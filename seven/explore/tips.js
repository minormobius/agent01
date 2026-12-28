import {raster} from './pleat-scene.js'
import {sheets} from './tip-data.js'
import {tipName,balances,patch} from './tip-scene.js'

const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
const requested=new URLSearchParams(location.search).get('patch')
let name=Object.hasOwn(sheets,requested)?requested:'A',tip=sheets[name].tip,yaw,pitch,zoom,frame=0,start
const buttons=[]
for(let j=3;j<=8;j++){
 const btn=document.createElement('button')
 btn.append(tipName(j),document.createElement('strong'))
 btn.onclick=()=>{tip=j;update()}
 el('tip-grid').append(btn)
 buttons.push(btn)
}
function draw(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
  frame=0
  const dpr=Math.min(2,devicePixelRatio||1)
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.putImageData(new ImageData(raster(patch(name,tip),w,h,yaw,pitch,zoom),w,h),0,0)
 })
}
function reset(){
 yaw=name==='X'?.42:-.32
 pitch=name==='E'?.55:-.55
 zoom=1
 draw()
}
function score(){
 const position=+el('cap').value
 const {rows,cap,payments,total}=balances(name,position)
 el('ledger').hidden=name!=='S'
 if(name==='S'){
  const values=[rows[0],...payments,total]
  for(const [k,id] of ['owed','w3','w5','e6','covered'].entries()){
   el(id).textContent=(values[k]>0?'+':'')+values[k].toFixed(4)
  }
 }
 el('scale').textContent=Number(cap.toPrecision(3)).toString()
 let weak=0
 buttons.forEach((btn,j)=>{
  const val=rows[j+3]
  btn.lastChild.textContent=val.toFixed(3)
  btn.classList.toggle('low',val<1)
  btn.setAttribute('aria-pressed',String(tip===j+3))
  if(val<1)weak++
 })
 const text=weak===0?'All six tips reach one.':weak===1?'One tip falls below one.':weak+' tips fall below one.'
 el('tip-caption').textContent=tipName(tip)+' scores '+rows[tip].toFixed(4)+'. '+text
 el('joint').textContent='≥ '+(Math.floor(1000*Math.min(...sheets[name].joint))/1000).toFixed(3)
}
function update(){
 el('scope').textContent='Template '+name+'  ·  '+tipName(tip)
 for(const btn of document.querySelectorAll('[data-patch]'))btn.setAttribute('aria-pressed',String(name===btn.dataset.patch))
 score()
 draw()
}
for(const btn of document.querySelectorAll('[data-patch]'))btn.onclick=()=>{
 name=btn.dataset.patch
 tip=sheets[name].tip
 const address=new URL(location.href)
 address.searchParams.set('patch',name)
 history.replaceState(null,'',address)
 reset()
 update()
}
for(const btn of document.querySelectorAll('[data-cap]'))btn.onclick=()=>{el('cap').value=btn.dataset.cap;score()}
el('cap').oninput=score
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
new ResizeObserver(draw).observe(canvas)
reset()
update()
