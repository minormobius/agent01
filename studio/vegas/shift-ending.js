import {slot} from './shift-store.js'
import {actions,failure,menu} from './shift-ui.js'
import {length as L} from './ribbon.js'

export async function ending(view,rotate){
 let db
 try{db=await slot(new URLSearchParams(location.search).has('replay'))}catch(e){failure(e);return}
 const s=db.state
 if(s?.step!=='done'){menu();return}
 document.body.classList.add('signed','onShift')
 const r=document.createElement('section')
 r.id='recap'
 r.innerHTML=`<div class="settled">♦ &nbsp; BOTH SHIFTS PAID &nbsp; / &nbsp; ${s.ending==='private'?'SEALED':'ON AIR'}</div>
 <h2>${s.margin>=0?'Intercepted':'Recovered'}</h2>
 <p>${s.ending==='private'?'Nova turns the garage key. Your car is waiting.':'The Knot Room lights spell out every name.'}</p>
 <canvas width="680" height="248" aria-label="Your original route in gold overlaid with the intercept in cyan"></canvas>
 <div class="totals"><b>● A &nbsp; ${s.record.time.toFixed(2)} s</b><b>● B &nbsp; ${s.finalTime.toFixed(2)} s</b></div>`
 document.body.append(r)
 const g=r.querySelector('canvas').getContext('2d')
 const runs=[s.record.points,s.finalTrace||[]]
 const pts=runs.flat()
 const bounds=axis=>[Math.min(...pts.map(p=>p[axis]%L)),Math.max(...pts.map(p=>p[axis]%L))]
 const [u,v]=bounds(1),[a,b]=bounds(2)
 const render=time=>{
  g.clearRect(0,0,680,248)
  for(let i=0;i<2;i++){
   const color=i?'#7fffe8':'#ffce76'
   g.beginPath()
   let x,y,prev
   for(const p of runs[i]){
    if(p[0]>time)break
    x=18+(p[1]%L-u)/Math.max(1,v-u)*644;y=18+(p[2]-a)/Math.max(1,b-a)*212
    if(!prev||p[6]&&Math.abs(p[1]-prev[1])>45)g.moveTo(x,y)
    else g.lineTo(x,y)
    prev=p
   }
   g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';g.lineWidth=i?5:13
   g.stroke()
   if(prev){g.fillStyle=color;g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fill()}
  }
 }
 const end=Math.max(s.record.time,s.finalTime)
 const replay=()=>{
  const start=performance.now()
  const next=t=>{
   const q=Math.min(1,(t-start)/6500)
   render(end*q)
   if(q<1)requestAnimationFrame(next)
  }
  requestAnimationFrame(next)
 }
 render(end)
 const garage=s.rewards.includes('Gold livery')?'Drive gold car':'Drive'
 actions(r,[['Replay lines',replay],['Night jobs',menu],[garage,()=>location.href='./?drive'+(garage==='Drive'?'':'&gold')]])
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){rotate();replay()}
}
