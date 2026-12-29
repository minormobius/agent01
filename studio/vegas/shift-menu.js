import {stages,chapters,dispatch} from './shift-engine.js'
import {slot} from './shift-store.js'
import {$,number,record,summary,actions,card,close,failure,title,line} from './shift-ui.js'
const root=$('night')
const params=new URLSearchParams(location.search)
const rehearsal=params.has('replay')
try{
 const db=await slot(rehearsal)
 const s=db.state
 const start=async()=>{try{await db.begin();location.href=db.url()}catch(e){failure(e)}}
 const resume=()=>location.href=db.url()
 const full=()=>location.href='shift.html'
 const free=()=>location.href='./'
 const again=()=>card('New shift','Start over?',`<p>Replace this night’s evidence and recording? Your table chips, gems and race records stay put.</p>`,[['Keep this shift',close],['Start over',start]])
 const replay=()=>card('Rehearsal','Replay a job','<p>Your signed original stays safe. Rehearsals use a separate save.</p>',
 chapters.slice(0,8).flatMap((c,i)=>i&&!s.archive[i+1]?[]:[[number(i+1)+'   /   '+c,()=>db.replay(i+1)]]).concat([['Back',close]]))
 const headline=s?.step==='done'
 root.innerHTML=`<div class="ticketArt"><span class="ticker">Vegas Möbius Strip &nbsp; / &nbsp; Night service</span>
 <h1>Double<span>Entry</span></h1>
 <div class="bill"><i>♦</i><span>One signature<br>Two payouts</span><b>02<span>B</span></b></div></div>
 <section id="checkIn"><div class="ticker">${rehearsal?'Rehearsal':!s?'Original campaign &nbsp; / &nbsp; 8 jobs':headline?'Stamped &nbsp; / &nbsp; PAID':number(stages[s.step][0])+' &nbsp;/&nbsp; '+title(s)}</div>
 <h2>${headline?'Paid in full':s?stages[s.step][2]:'One last delivery'}</h2>
 ${s?record(s)+summary(s):''}
 ${!s?line('June','You took one envelope around the Strip. How’d your signature end up on both pay slips?'):headline?line('June',s.ending==='private'?'Everyone got paid. Nova still has the keys.':'The whole town saw our names. They can lock the garage. They can’t undo that.'):`<p>${stages[s.step][4]}</p>`}
 ${headline?`<p>First run ${s.record.time.toFixed(2)} s &nbsp; / &nbsp; Return ${s.finalTime.toFixed(2)} s<br>${s.margin>=0?'Clean intercept':'Loading bay recovery'} · ${s.deliveries} night drops</p>`:''}
 </section>`
 const award=k=>{try{return Number(localStorage.getItem(k))>0}catch{return false}}
 const nova=award('vegas.nova.v1'),infinity=award('vegas.street.v1.both')
 function contract(){
  const options=dispatch[s.deliveries%dispatch.length].map(job=>{
   const [hotel,seed,risk]=job
   return [hotel[0].toUpperCase()+hotel.slice(1)+' · '+['Scout','Switch','High stakes'][risk]+' / '+seed,async()=>{
    try{await db.send({step:'done',id:crypto.randomUUID(),contract:job,favor:nova});resume()}catch(e){failure(e)}
   }]
  })
  card('After hours   /   '+number(s.deliveries+1),'Choose a pickup',
   '<p>Take the packet out through the lift. Find June on lap '+(s.lap==='B'?'A':'B')+' for the handoff.</p>'+
   (nova?line('Nova','You beat me fair. One distraction per contract, on me.'):''),
   [...options,['Back',close]])
 }
 function extras(){
  card('After hours','Keys & records',line('Nova',nova?'You’ve earned a distraction on every night job.':'Beat me on the quarter mile for a favor on every night job.')+
   '<p>'+(infinity?'Title earned · Infinity courier':'Finish all 28 gates to earn the Infinity courier title.')+'</p>',[
   [s.ending==='private'?'Open dispatch garage · Cyan coupe':'See the crew marquee',()=>location.href=s.ending==='private'?'./?drive&garage':'club.html?marquee&act=mobius'],
   [s.rewards.includes('Gold livery')?'Drive the gold car':'',()=>location.href='./?drive&gold'],
   ['Midnight Drag · Nova',()=>location.href='./?race=quarter'],
   ['Infinity · 28 gates',()=>location.href='./?race=both'],
   ['Back',close]])
 }
 actions($('checkIn'),[
  [headline?'Watch the finish →':s?'Continue shift →':'Start shift →',s?resume:start,'mainAction','nightStart'],
  [headline&&!rehearsal?'Take a night contract':'',contract],
  [headline&&!rehearsal?'Keys & records':'',extras],
  [s&&!rehearsal?'Replay a job':'',replay],
  [rehearsal?'Return to main shift':'Free Roam',rehearsal?full:free],
  [s&&!rehearsal?'New shift':'',again,'quiet']
 ])
 if(!s)$('checkIn').insertAdjacentHTML('beforeend','<small>Saved in this browser · No bet required</small>')
}catch(e){failure(e)}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
