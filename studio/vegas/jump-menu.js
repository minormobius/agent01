import {jumps,nextJump,lane,halfDeck,span} from './flight.js'
import {length as L,wrap} from './ribbon.js'
import {$,icon} from './controls.js'

const glyph='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 18h20M4 15Q13 14 17 8l4-5m-6 0h6v6M17 12v3"/></svg>'
export function jumpMenu(hud,sim,select,clear){
 const thrust=matchMedia('(pointer: coarse)').matches?'Set to Boost':'Hold Shift'
 const button=document.createElement('button')
 button.className='glass';button.id='ramps'
 button.innerHTML=glyph+'Ramps';button.title='Choose a ramp (J)'
 $('out').after(button)
 const dialog=document.createElement('dialog')
 dialog.id='jumpMenu';dialog.className='glass'
 dialog.setAttribute('aria-labelledby','jumpTitle')
 dialog.innerHTML=`
  <div class="title"><h2 id="jumpTitle">Rooftop runs</h2><button aria-label="Close">${icon('close')}</button></div>
  <p>Pick a ramp to line up. Set the slider to <strong>Boost</strong> or hold <strong>Shift</strong> from the start through touchdown for the marked roof.</p>
  <div id="runs">${jumps.map(j=>'<button data-run="'+j.id+'">'+glyph+'<b>'+j.name+'</b><span>'+(j.roof<0?'Cross the twist':j.h+' m')+'</span>'+icon('right')+'</button>').join('')}</div>
  <p>Steer in the air to change course. Brake to drop faster. The slider resets on the roof. Accelerate again to leave the pad.</p>`
 document.body.append(dialog)
 const info=document.createElement('div')
 info.id='jumpInfo';info.hidden=true
 info.innerHTML='<span id="airLabel"></span><b id="airStats"></b>'
 hud.append(info)
 const open=()=>{
  if(dialog.open)return
  clear()
  for(const b of dialog.querySelectorAll('[data-run]'))b.classList.toggle('selected',b.dataset.run===sim.route?.jump.id)
  dialog.showModal()
 }
 button.onclick=open
 dialog.querySelector('.title button').onclick=()=>dialog.close()
 dialog.onclick=e=>{
  const b=e.target.closest('[data-run]')
  if(b){dialog.close();select(b.dataset.run)}
  else if(e.target===dialog){
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dialog.close()
  }
 }
 dialog.onclose=()=>$('scene').focus()
 function update(paused){
  if(sim.car.space){info.hidden=true;return}
  const c=sim.car,{jump,base}=sim.route||nextJump(c.s)
  const gap=Math.round(base+jump.lip-span-c.s),stats=sim.lastJump
  const assisted=sim.route&&!c.air&&!c.roof
  let title='',message=''
  if(c.air){
   title=c.air.time.toFixed(1)+' s airborne'
   message=Math.round(c.h)+' m ↑  ·  '+(c.air.g/9.81||.45).toFixed(2)+' g'
   if(c.vh<0)message=message.replace('↑','↓')
  }else if(c.roof){
   title=stats?.success?jump.name+' · Landed':(stats?'Rooftop landing':'On the roof')
   message=Math.round(c.h)+' m  ·  '+(stats?stats.time.toFixed(1)+' s in air':'Exit to walk or jump')
   if(c.wait&&stats&&sim.time-stats.at>1.7)message='Release keys to drive'
  }else if(c.ramp){
   title=jump.name
   message=thrust
  }else if(assisted||Math.abs(c.x)<21&&Math.cos(c.a)>.84&&gap>=0&&gap<240){
   title=jump.name+'  ·  '+Math.max(0,gap)+' m'
   message=assisted?thrust+' through landing':Math.abs(c.x-lane)<halfDeck?'Boost to launch':'Ramp in the inside lane'
  }
  info.hidden=!title||paused
  if($('airLabel').textContent!==title)$('airLabel').textContent=title
  if($('airStats').textContent!==message)$('airStats').textContent=message
  info.classList.toggle('down',!!c.roof)
  info.classList.toggle('aloft',!!c.air)
  const s=wrap(c.s,L*2)
  const local=Math.abs(c.x)>21||Math.abs(Math.cos(c.a))<.65
  const road=local?sim.streets.road(c.s,c.x,2):null
  const route=(c.air||c.roof)&&sim.route?jump.name.toUpperCase():
   road?road.name.toUpperCase():local?'OFF STRIP':'LAS VEGAS BLVD'
  if($('roadLabel').textContent!==route)$('roadLabel').textContent=route
  if(c.air)$('driveLap').textContent=Math.round(c.air.peak)+' M PEAK'
  else $('driveLap').textContent='LAP '+(s>=L?2:1)+' / 2'
 }
 return {open,update,dispose:()=>dialog.remove()}
}
