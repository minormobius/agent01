import {raster} from './pleat-scene.js'
import {sheets} from './tip-data.js'
import {tipName,balances,patch,pairedStar} from './tip-scene.js'

const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
const requested=new URLSearchParams(location.search).get('patch')
let name=Object.hasOwn(sheets,requested)?requested:'A',tip=sheets[name].tip,yaw,pitch,zoom,frame=0,start
let paired=name==='S'&&new URLSearchParams(location.search).get('pairs')==='1'
if(paired){tip=6;el('cap').value=100}
const buttons=[]
for(let j=3;j<=8;j++){
 const btn=document.createElement('button')
 btn.append(tipName(j),document.createElement('strong'))
 btn.onclick=()=>{tip=j;if(paired&&tip!==6)changeMode(false);else update()}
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
  ctx.putImageData(new ImageData(raster(paired?pairedStar():patch(name,tip),w,h,yaw,pitch,zoom),w,h),0,0)
 })
}
function reset(){
 yaw=paired?2.79:name==='X'?.42:-.32
 pitch=paired?-.01:name==='E'?.55:-.55
 zoom=1
 draw()
}
function score(){
 const position=+el('cap').value
 const {rows,cap,payments,total,credit,relativeE,revised,pooled,pairScores}=balances(name,position)
 el('threshold').hidden=el('ledger').hidden=name!=='S'
 if(name==='S'){
  if(paired){
   pairScores.forEach((v,i)=>el('p'+i).textContent=v.toFixed(4))
   el('solo').textContent='+'+(revised+payments[2]).toFixed(4)
   const floor=relativeE<=1/200?.0015:.022*relativeE
   el('guarantee').textContent='The proof guarantees more than '+(Math.floor(floor*1e5)/1e5).toFixed(5)+' at this cap. No share from W3 or W5 is needed.'
  }
  const within=relativeE<=1/42
  el('zone').textContent='E6 carries '+(100*relativeE).toFixed(3)+'% of corner 0’s weight. '+(within?'The 1/42 guarantee applies.':revised<0?'The corner needs help from the tips.':'Above 1/42. This corner still clears zero on its own.')
  el('revised').classList.toggle('negative',revised<0)
  const values=[rows[0],...payments,total,credit,revised,pooled]
  for(const [k,id] of ['owed','w3','w5','e6','covered','credit','revised','pooled'].entries()){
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
 el('joint').textContent='≥ '+(Math.floor(10000*Math.min(...sheets[name].flowMin))/10000).toFixed(4)
}
function update(){
 el('paired').hidden=el('alone').hidden=!paired
 el('pair-toggle').hidden=name!=='S'
 el('pair-toggle').setAttribute('aria-pressed',String(paired))
 el('pair-toggle').textContent=paired?'Show the full sheet':'Pair the six rays at E6'
 el('explain').hidden=paired
 el('scope').textContent=paired?'E6  ·  Three pairs':'Template '+name+'  ·  '+tipName(tip)
 for(const btn of document.querySelectorAll('[data-patch]'))btn.setAttribute('aria-pressed',String(name===btn.dataset.patch))
 score()
 draw()
}
for(const btn of document.querySelectorAll('[data-patch]'))btn.onclick=()=>{
 name=btn.dataset.patch
 tip=sheets[name].tip
 changeMode(false)
}
function changeMode(next){
 paired=next
 if(paired)tip=6
 const address=new URL(location.href)
 address.searchParams.set('patch',name)
 if(paired)address.searchParams.set('pairs','1')
 else address.searchParams.delete('pairs')
 history.replaceState(null,'',address)
 reset()
 update()
}
el('pair-toggle').onclick=()=>changeMode(!paired)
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
