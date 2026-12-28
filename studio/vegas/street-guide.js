import {wrap} from './ribbon.js'
import {$,icon} from './controls.js'
import {starts} from './streets.js'
import {jumps,span} from './flight.js'

const places=[
 ['flamingo','East Flamingo Road','Flamingo'],
 ['paris','Paris Drive','Paris'],
 ['bellagio','Bellagio Drive','Bellagio'],
 ['circus','Circus Circus Drive','North Strip'],
 ['harmon','East Harmon Avenue','Mid Strip'],
 ['mgm','MGM Road','MGM Grand'],
 ['service','Service road','Flamingo'],
 ['linq','Alley off Flamingo','East side'],
 ['alley','Alley off Reno','South Strip']
]
export function streetGuide(hud,sim,select,clear,atlas){
 const {streets,car}=sim
 const button=document.createElement('button')
 button.id='radar';button.title='Explore side streets (M)'
 button.setAttribute('aria-label','Explore side streets')
 button.innerHTML='<canvas width="304" height="304"></canvas><span>Streets '+icon('right')+'</span>'
 hud.append(button)
 const g=button.firstChild.getContext('2d')
 const dialog=document.createElement('dialog')
 dialog.id='streets';dialog.className='glass'
 dialog.setAttribute('aria-labelledby','streetsTitle')
 dialog.innerHTML='<div class="title"><h2 id="streetsTitle">Side streets</h2><button aria-label="Close">'+icon('close')+'</button></div>'+
  '<p>Turn off the Strip anywhere, or pick a starting point. Slow down for tight turns and release the wheel to hold your heading.</p>'+
  '<button id="viewAtlas">Strip map · Both faces '+icon('right')+'</button>'+
  '<div class="key"><i></i>Strip<i></i>Roads<i></i>Alleys<i></i>Ramps</div>'+
  '<div class="choices">'+places.map(([id,name,area])=>'<button data-street="'+id+'"><b>'+name+'</b><span>'+area+'</span>'+icon('right')+'</button>').join('')+'</div>'+
  '<p>Use Repair or R to get back to the boulevard.</p>'
 document.body.append(dialog)
 const open=()=>{
  clear()
  dialog.showModal()
 }
 button.onclick=open
 $('viewAtlas').onclick=()=>{dialog.close();atlas(sim)}
 dialog.querySelector('.title button').onclick=()=>dialog.close()
 dialog.onclick=e=>{
  const id=e.target.closest('[data-street]')?.dataset.street
  if(Object.hasOwn(starts,id)){dialog.close();select(streets.start(id))}
  else if(e.target===dialog){
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  }
 }
 dialog.onclose=()=>$('scene').focus()
 let last=-1,prevX,prevS,prevA
 function draw(paused){
  button.hidden=!!(car.air||car.roof||car.ramp||paused||sim.route)
  if(button.hidden)return
  const {x,a}=car,s=wrap(car.s)
  if(x===prevX&&s===prevS&&a===prevA||sim.time-last<.046&&sim.time!==last&&sim.moving)return
  last=sim.time;prevX=x;prevS=s;prevA=a
  const scale=1.15-Math.min(.54,Math.hypot(car.vs,car.vx)*.006)
  const range=185/scale
  const paths=new Set(),blocks=new Set()
  for(let z=s-range;z<s+range+32;z+=32){
   for(let u=x-range;u<x+range+32;u+=32){
    for(const e of streets.lanes.at(z,u))paths.add(e.path)
    for(const w of streets.buildings.at(z,u))blocks.add(w)
   }
  }
  g.fillStyle='#100f25';g.fillRect(0,0,304,304)
  g.save();g.translate(152,178);g.rotate(-a);g.scale(scale,-scale);g.translate(-x,-s)
  const path=w=>{
   g.moveTo(w[0],w[1])
   for(let i=2;i<w.length;i+=2)g.lineTo(w[i],w[i+1])
  }
  g.fillStyle='#2c2745'
  for(const rings of blocks){
   g.beginPath()
   for(const w of rings)path(w)
   g.fill('evenodd')
  }
  g.fillStyle='#153c58'
  for(const w of streets.water){
   if(Math.abs(w[0]-x)>range+240||Math.abs(w[1]-s)>range+240)continue
   g.beginPath();path(w);g.fill()
  }
  g.lineCap=g.lineJoin='round'
  for(const {w,d} of paths){
   g.beginPath();path(w)
   g.strokeStyle=d===5?'#73668e':'#bdb8d4';g.lineWidth=Math.max(3/scale,d*.83);g.stroke()
  }
  g.fillStyle='#ff579d';g.fillRect(-20,s-range,40,2*range)
  g.fillStyle='#702956';g.fillRect(-16,s-range,32,2*range)
  g.fillStyle='#ffa5c8';g.fillRect(-1,s-range,2,2*range)
  g.lineWidth=4;g.strokeStyle='#ffc254'
  for(const j of jumps){
   if(Math.abs(j.lip-s)>range+span)continue
   const z=j.lip-span
   g.beginPath();g.moveTo(-6,z);g.lineTo(4,z+10);g.lineTo(14,z);g.stroke()
  }
  g.restore()
  g.fillStyle='#70fbff';g.strokeStyle='#071329';g.lineWidth=4
  g.beginPath();g.moveTo(152,155);g.lineTo(167,191);g.lineTo(152,184);g.lineTo(137,191);g.closePath()
  g.stroke();g.fill()
 }
 return {open,draw,dispose:()=>dialog.remove()}
}
