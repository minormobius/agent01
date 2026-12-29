import {openShift,line,number,title,card,close} from './shift-ui.js'
import {stages} from './shift-engine.js'
export async function jobShift(){
 const c=await openShift('hall')
 if(!c)return
 const state=c.state
 const [n,,name,who,msg]=stages[state.step]
 const prize={blue:'slips',forum:'roster',vault:'spool',locker:'transfer',extra:'packet'}[state.step]
 let leg,s,job,pulse=false,favor=false,locked=null
 const options=()=>c.book([['Retry this floor',()=>location.reload()]])
 const fields=()=>({hotel:job.site.key,seed:job.seed,lap:state.lap})
 function entry(){
  let extra=''
  if(state.step==='forum'){
   if(state.witness)extra='Vale put a second sentry on patrol.'
   if(state.rewards.includes('Staff pass'))extra+=' Your staff pass also unlocks a direct lift.'
  }
  if(state.step==='vault'&&state.rewards.includes('Quiet approach'))extra='Your quiet landing drew the first sentry away.'
  card(number(n)+'  /  '+title(state),name,line(who,msg)+'<p>'+extra+'</p><small>Tap the plan to walk · Three alarms reset this floor</small>',[['Enter floor',close],['Casebook',options]])
 }
 function setup(contract,run,level){
  job=contract;s=run.s;leg=level
  const saved=state.floor
  if(saved&&leg.index===saved.index){
   Object.assign(s,{alarms:saved.alarms,hints:saved.hints,meters:saved.meters,time:saved.time||0})
   pulse=saved.pulse;favor=saved.favor
  }
  const eye=leg.hazards.find(h=>h.type==='eye')
  if(eye&&(state.step==='forum'&&state.witness||state.step==='vault'&&state.heat&&!leg.index)){
   leg.hazards.push({...eye,offset:eye.offset+(eye.b-eye.a)*Math.PI/3.8})
  }
  if(state.step==='vault'&&state.rewards.includes('Quiet approach')&&!leg.index)
   leg.hazards=leg.hazards.filter(h=>h.type!=='eye')
  if(!saved||leg.index!==saved.index)c.write({...fields(),floor:{index:leg.index,alarms:s.alarms,hints:s.hints,time:s.time,meters:s.meters,pulse,favor}})
  locked=null
  c.action(null)
  if(state.step==='vault'&&!pulse){
   c.action('◎  Pulse · 1',aim)
  }else if(state.step==='forum'&&state.rewards.includes('Staff pass')&&!leg.index){
   c.action('Staff lift',()=>{
    if(s.phase!=='carry'){
     card('Staff pass','Pick up the pass first','<p>Bring the marked pass back here to use the staff lift. It bypasses the public lift and room puzzle.</p>',[['Got it',close]])
    }else card('Staff pass','Take the staff lift?',line('Nova','My key still works. I can get us straight to the second room.'),[['Take lift',()=>{close();c.lift()}],['Stay',close]])
   })
  }
 }
 function aim(){
  if(locked){
   locked.until=s.time+8;locked.locked=false
   pulse=true;s.hold=null;locked=null
   c.action(null)
   s.notice='Pulse fired · Scanner down for 8 s · Tail alerted';s.until=s.time+4
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelector('#shade').animate([{background:'#85fff796'},{background:'transparent'}],{duration:340})
   return
  }
  const beams=leg.hazards.filter(h=>h.type==='pulse')
  if(!beams.length)return
  locked=s.hold||beams.sort((a,b)=>Math.abs(a.z-s.p.z)-Math.abs(b.z-s.p.z))[0]
  locked.locked=true
  const pick=locked
  const fraction=50+pick.z*47/leg.map.l
  const cancel=()=>{locked=null;pick.locked=false;close()}
  card('Pulse pistol · One charge','Lock on scanner',line('Nova','Eight seconds clear. Vale will send a tail when you fire.')+
   '<svg class="scanLock" viewBox="0 0 300 100" aria-label="Target scanner">'+
   '<path fill="none" stroke="#67fff3" d="M22 15H8V30M292 30V15H278M22 85H8V70M278 85H292V70"/>'+
   beams.map(h=>'<path stroke="'+(h===pick?'#ffce74':'#8d3960')+'" stroke-width="3" d="M35 '+(50+h.z*47/leg.map.l)+'h230"/>').join('')+
   '<circle cx="150" cy="'+fraction+'" r="10" stroke="white" fill="none" stroke-width="2"/><path d="M150 0V100" stroke="white" stroke-dasharray="2 4"/></svg>'+
   '<div class="slip">◎ &nbsp; '+Math.abs(s.p.z-pick.z).toFixed(1)+' m &nbsp; / &nbsp; +2 heat</div>',
   [['Fire pulse',()=>{close();aim()}],['Holster',cancel]],false)
 }
 function end(){
  const send=terrace=>()=>c.finish({...fields(),won:true,alarms:s.alarms,pulse,favor,leg:s.index,terrace})
  const vault=state.step==='vault'
  const note={blue:'Your number is on every slip. Nova is waiting at the north grid.',forum:'Two shifts, one check. Get the roster back across the rim.',vault:'That car on the spool is yours. Vale plays the same drive every payday.',locker:'Transfer recovered. June is waiting at the B window.',extra:'The receiver works the other shift. Deliver this in person.'}
  card('Extraction · '+s.alarms+' alarms',name,line('June',note[state.step])+
   (vault?'<canvas class="reel" width="640" height="212" aria-label="Playback of the opening drive"></canvas><div class="slip">'+state.record.splits.map(t=>t.toFixed(1)).join(' · ')+' s</div>':''),
   [[vault?'Leave by the roof':'Carry '+prize+' outside →',send(true)],[vault?'Street exit':'',send(false)]],false)
  if(vault)playback(state.record)
 }
 function help(){
  const choices=[['Resume',close],['Retry floor',()=>location.reload()]]
  if(state.rewards.includes('Nova’s favor')&&!state.favorUsed&&!favor)choices.unshift(['Distract the patrol · once',()=>{
   for(const h of leg.hazards)if(h.type==='eye')h.until=s.time+18
   favor=true;close()
  }])
  c.book(choices,'<p>Tap a letter to approach a case. Cross a laser only on mint. Red circles mark sentries. Tap Hint to reveal the correct case.</p>')
 }
 return {setup,entry,help,end,prize,name,start:state.floor?.index||0,bind(fn){c.lift=fn}}
}

// Vale's monitor uses the player's timed samples, including recoveries.
function playback(record){
 const canvas=document.querySelector('.reel'),g=canvas.getContext('2d')
 const start=performance.now(),pts=record.points
 const bounds=i=>[Math.min(...pts.map(p=>p[i])),Math.max(...pts.map(p=>p[i]))]
 const [z,m]=bounds(1),[x,w]=bounds(2)
 const X=p=>32+576*(p[1]-z)/Math.max(1,m-z),Y=p=>48+138*(p[2]-x)/Math.max(1,w-x)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 function draw(now){
  if(!canvas.isConnected)return
  const clock=reduced?record.time:record.time*Math.min(1,((now-start)%5900)/5000)
  g.clearRect(0,0,640,212);g.font='bold 19px monospace';g.fillStyle='#ffde98'
  g.fillText((record.fallback?'REFERENCE':'TAPE  02 A')+'    /    '+clock.toFixed(2)+' s',20,25)
  let last=pts[0]
  for(const pass of [0,1]){
   g.strokeStyle=pass?'#ffdc79':'#624262';g.lineWidth=4;g.beginPath()
   for(const p of pts){
    if(pass&&p[0]>clock)break
    if(p===pts[0]||p[6]&&Math.abs(last[1]-p[1])>30)g.moveTo(X(p),Y(p))
    else g.lineTo(X(p),Y(p))
    last=p
   }
   g.stroke()
  }
  g.save();g.translate(X(last),Y(last));g.rotate(last[4]);g.fillStyle='#1d1428';g.fillRect(-19,-9,38,18)
  g.strokeStyle='#fff285';g.lineWidth=2;g.strokeRect(-19,-9,38,18);g.strokeRect(-10,-6,17,12);g.fillRect(14,-8,3,16);g.restore()
  if(!reduced)requestAnimationFrame(draw)
 }
 draw(start)
}
