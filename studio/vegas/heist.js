import {governor,monitor} from './quality.js'
const adapt=governor()
let renderScale=1
import {fragment,drawFragment} from './heist-fragment.js'
import {theater} from './hall-renderer.js'
import {kit} from './hall-kit.js'
import {venice} from './canal.js'
import {build} from './floors.js'
import {outlook} from './outlook.js'
import {indoor,plan,propertyAt,zone} from './interiors.js'
import {capture,inputGuard,bindStick,releasePointers} from './input.js'
import {contract,prepare,run,ranks,prizes} from './heist-engine.js'
import {sample} from './heist-security.js'
import {exhibits,chart} from './heist-art.js'

const $=q=>document.querySelector(q),query=new URLSearchParams(location.search),lap=query.get('lap')==='2'?2:1
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const storage='vegas.heists.1'
const roll=()=>10000+Math.floor(Math.random()*90000)
const glyph={
 back:'M18 12H4m7-7-7 7 7 7',pause:'M8 5v14M16 5v14',expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
 jobs:'M3 7h18v13H3zM9 7V4h6v3M3 12h7m4 0h7m-11-1h4v3h-4z',
 clue:'M9 17h6m-5 4h4M8 14a6.5 6.5 0 1 1 8 0',
 guide:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M12 11v6m0-10v.6',
 exit:'M15 4H5v16h10m1-12 4 4-4 4m-5-4h9',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 stop:'M7 7h10v10H7z',close:'M6 6l12 12M6 18 18 6'
}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyph[id]+'"/></svg>'
const jewel=`<svg class="jewel" viewBox="0 0 80 76" aria-hidden="true">
 <path fill="currentColor" d="M5 29 22 9h36l17 20-35 39Z"/>
 <path fill="#fff" opacity=".48" d="M5 29 22 9l4 20 14-20 14 20 4-20 17 20Z"/>
 <path fill="#fff" opacity=".7" d="M5 29 22 9l-5 10 9 10Z"/>
 <path fill="#05183c" opacity=".53" d="M26 29 40 68 5 29l16 8Zm28 0L40 68l35-39Z"/>
 <path fill="#07163a" opacity=".28" d="m26 29 14-20 14 20Z"/>
 <path fill="none" stroke="#ffeecf" stroke-width="1.25" d="M5 29 22 9h36l17 20-35 39ZM5 29h70M22 9l4 20 14-20 14 20 4-20M26 29l14 39 14-39"/>
 <path fill="#fff" d="m20 1 2 13 11 2-11 2-2 12-2-12-11-2 11-2Z"/>
</svg>`
function mount(){
 document.querySelector('link[rel=stylesheet]').href='heist.css'
 document.body.innerHTML=`
 <main>
  <section id="scene">
   <canvas id="room" tabindex="0" aria-label="First person. Drag to turn, use WASD or the thumbstick to walk."></canvas>
   <div id="shade"></div>
   <header>
    <button id="pause" aria-label="Pause job">${icon('pause')}</button>
    <div id="venue"><strong></strong><small></small></div>
    <button id="jobs">${icon('jobs')} Jobs</button>
   </header>
   <button id="expand">${icon('expand')} Full view</button>
   <div id="stick" aria-label="Walk"><span></span></div>
   <button id="fold">${icon('map')} Plan</button>
   <div id="brief"></div>
   <div id="instructions">WASD to walk &nbsp; · &nbsp; Drag to look &nbsp; · &nbsp; E to interact</div>
  </section>
  <section id="desk">
   <div id="dossier">
    <div id="gem">${jewel}</div>
    <div id="caseName"><small></small><h1></h1></div>
    <button id="help" aria-label="How to play">${icon('guide')}</button>
   </div>
   <div id="mission"><div><small id="task"></small><p id="clue"></p></div><button id="hint">${icon('clue')} Hint</button></div>
   <div id="sheet">
    <canvas id="plan" aria-label="Live floor plan, north up. Tap to walk."></canvas><div id="markers"></div>
    <div id="corner"><i></i><i></i><i></i><i></i></div>
   </div>
   <div id="status"><div id="alarms" aria-label="Alarms"><i></i><i></i><i></i><span></span></div><span id="key"></span></div>
  </section>
  <div id="respond"><div id="toast" role="status"></div><button id="do"></button></div>
 </main>
 <dialog><button id="dismiss" aria-label="Close">${icon('close')}</button><div id="body"></div></dialog>
 <div id="loading">Preparing the job…</div>`
}
mount()
const traceFrame=monitor()
const canvas=$('#room'),joy=$('#stick'),panel=$('dialog'),content=$('#body'),main=$('main')
let shift
let sites,rooms,hotels,job,s,game,view,animate,items,plot,record={},leg,prev=0,elapsed=0
let stick=[0,0],looking=null,act,ended=false,boardRisk
const keys=new Set()
const set=(el,t)=>{if(el.textContent!==t)el.textContent=t}
const get=k=>sites.find(r=>r.key===k)
const hex=n=>'#'+n.toString(16).padStart(6,'0')
function clear(){
 keys.clear();stick=[0,0];looking=null;joy.firstElementChild.style.transform='none'
}
function close(){
 panel.close();clear();prev=performance.now();canvas.focus()
}
function node(tag,msg,parent=content){
 const e=document.createElement(tag);if(msg)e.textContent=msg;parent.append(e);return e
}
function button(label,fn,cls='',parent=content){
 const b=node('button',label,parent);b.onclick=fn;b.className=cls
 return b
}
function link(label,href){
 const a=node('a',label);a.href=href;return a
}
function sheet(eyebrow,title){
 releasePointers();clear();content.replaceChildren()
 $('#dismiss').onclick=close
 panel.oncancel=e=>{if(ended)e.preventDefault()}
 $('#dismiss').hidden=ended
 node('small',eyebrow);node('h2',title)
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function leave(){
 link('Free roam this floor',indoor(propertyAt(job.site.key,leg.map.level,s.p.z),lap,leg.map.level))
 link('Return to the Strip','./?door='+propertyAt(job.site.key,leg.map.level,s.p.z)+(lap===2?'&lap=2':''))
}
function help(){
 sheet('FIELD GUIDE','How to play')
 node('p','Use the clue to identify one lettered case. North is up on the plan. Tap any point to walk there, or tap a letter to approach its case. Open it when you arrive.')
 node('p','A red line is live. Planned walks stop before a live laser. Tap Cross when the line turns mint and dashed. The number counts down to the next change. Tap Stop to wait, or plot a detour. Sentries patrol the dotted tracks. Stay outside the red circles.')
 node('p','A decoy, a live laser or a sentry costs one alarm. Three alarms end the run. After a pickup, take the item to the mint marker. Keep an eye on the lasers. They stay on longer while you carry loot.')
 node('p','Drag the view to look around. Use the stick, WASD or arrow keys to walk. E interacts, Space stops, M switches views and Escape pauses. Jobs lets you pick a new venue or difficulty.')
 node('p','These are game layouts. All security, cases and objectives are fictional.')
 link('Map data © OpenStreetMap contributors','assets/data.txt')
 button('Back to the job',close,'primary')
}
function pause(){
 if(shift)return shift.help()
 sheet('JOB '+job.seed+'  /  PAUSED',job.prize[0])
 button('Resume',close,'primary')
 button('How to play',help)
 button('Restart this job',()=>start(job.site,job.risk,job.seed))
 button('Choose another job',board)
 button('Copy challenge link',async e=>{
  const el=e.currentTarget
  try{await navigator.clipboard.writeText(location.href);el.textContent='Link copied'}
  catch{const t=node('input','',el.parentNode);t.value=location.href;t.select()}
 })
 leave()
}
function board(){
 boardRisk=job.risk
 sheet('HEISTS   /   '+Object.keys(record).length+' OF 6 GEMS','Choose a job')
 const vault=node('div');vault.className='vault'
 for(const [name,key,c] of prizes){
  const gem=node('div','',vault)
  gem.title=record[key]?name+' · '+record[key]+' stars':name+' · not collected'
  gem.style.color=record[key]?hex(c):'#526071'
  gem.innerHTML=jewel
  node('span','✦'.repeat(record[key]||0),gem)
 }
 const levels=node('div');levels.className='tiers'
 const note=node('p'),choices=node('div')
 const chooseLevel=i=>{
  boardRisk=i
  ;[...levels.children].forEach((v,j)=>v.setAttribute('aria-pressed',j===i))
  note.textContent=[
   'One prize, three cases. Find the right one and reach the exit.',
   'Find a pass first. Watch for sentries on the way to your prize.',
   'Two passes, then a suite. Three floors share one alarm count.'
  ][i]
  choices.replaceChildren()
  const list=i===2?hotels:i===1?[...Object.keys(rooms).map(get),...hotels]:[get('b1038023891'),...Object.keys(rooms).map(get),...hotels]
  const pick=site=>start(site,i,roll())
  button('Surprise me',()=>pick(list[Math.floor(Math.random()*list.length)]),'primary',choices)
  for(const site of list){
   const b=button(site.name,()=>pick(site),'job',choices)
   b.dataset.hotel=site.key
   node('span',rooms[site.key]?'Mapped rooms':site.key==='venetian'||site.key==='palazzo'?'Grand Canal':site.type==='arcade'?'Arcade':'Hotel',b)
  }
 }
 ranks.forEach((name,i)=>button(name,()=>chooseLevel(i),'',levels))
 chooseLevel(boardRisk)
}
function finish(){
 ended=true
 if(shift){
  if(s.phase==='won')return shift.end()
  sheet('Double Entry · Three alarms','Caught')
  node('p','The last safe floor is saved. You keep the earlier passes.')
  button('Retry floor',()=>location.reload(),'primary')
  link('Shift menu','shift.html')
  return
 }
 const won=s.phase==='won',stars=Math.max(1,3-s.alarms-s.hints)
 if(won){
  const k=job.prize[1];record[k]=Math.max(stars,record[k]||0)
  try{localStorage.setItem(storage,JSON.stringify(record))}catch{}
 }
 sheet(ranks[job.risk]+'  /  JOB '+job.seed,won?s.alarms?'A close getaway':'Clean getaway':'Caught')
 if(won){
  const badge=node('div');badge.className='reward';badge.innerHTML=jewel
  node('h3',job.prize[0]);node('small','✦ '.repeat(stars)+' · '+Object.keys(record).length+' of 6 gems')
 }else node('p','Three alarms. The cases and timing stay the same if you retry.')
 node('p',Math.round(s.meters)+' m walked   ·   '+s.alarms+' alarms   ·   '+s.hints+' hints')
 if(won)node('p','One star for the getaway. Keep the other two by avoiding alarms and hints.')
 button(won?'Next job':'Try again',()=>won?start(job.site,job.risk,roll()):start(job.site,job.risk,job.seed),'primary')
 button('Job board',board)
 if(won)button('Replay this job',()=>start(job.site,job.risk,job.seed))
 leave()
}
function start(site,risk,seed){
 ended=false;close()
 job=contract(site,risk,seed,rooms)
 game=run(job);s=game.s
 main.classList.remove('full')
 $('h1').textContent=shift?.name||job.prize[0]
 document.documentElement.style.setProperty('--gem',hex(job.prize[2]))
 document.title=job.prize[0]+' · Vegas Heists'
 $('#caseName small').textContent='Heist   /   '+ranks[risk]+'   ·   '+seed
 if(!shift)history.replaceState(null,'','?heist='+seed+'&hotel='+site.key+'&risk='+risk+(lap===2?'&lap=2':''))
 load(shift?.start||0)
}
function load(index){
 releasePointers();clear()
 const {level,unit}=job.legs[index],site=job.site
 const map=plan(site,level,unit)
 view.set(map)
 const k=kit(view.room,map.canal||map.kind==='gallery')
 if(map.kind==='suite')outlook(k,site,level,lap,sites)
 animate=map.canal?venice(view.room,k,map):build(view.room,k,map)
 k.finish()
 leg=prepare(job,index,map);game.load(leg)
 shift?.setup(job,game,leg)
 plot=chart($('#plan'),$('#markers'),game)
 items=exhibits(view.room,leg,job.prize[2])
 hud();prev=performance.now()
 resize();if(!reduce)canvas.animate([{opacity:.24},{opacity:1}],{duration:460})
}
function hud(){
 const {map,drop,clue,last}=leg
 const carrying=s.phase==='carry',near=game.nearby(),moving=s.route.length>0
 const obj=last?(shift?.prize||job.prize[1]):'pass'
 const here=propertyAt(job.site.key,map.level,s.p.z)
 const venue=get(here)
 set($('#venue strong'),venue.name)
 set($('#venue small'),'L'+map.level+'   /   '+(map.unit?.name||zone(venue,map.level,s.p.z)))
 const instruction=carrying?last?'Take the '+obj+' to the mint OUT marker.':'Carry the pass to LIFT for the next '+(map.unit?'room.':'floor.'):clue
 set($('#task'),(job.legs.length>1?(s.index+1)+'/'+job.legs.length+'    ·    ':'')+(carrying?last?'Get out':'Reach the lift':'Find the '+obj))
 set($('#clue'),instruction);set($('#brief'),instruction)
 $('#hint').hidden=carrying||s.hinted
 for(const [i,l] of $('#alarms').querySelectorAll('i').entries())l.classList.toggle('spent',i<s.alarms)
 set($('#alarms span'),s.alarms+' / 3 alarms')
 set($('#key'),job.risk?'Red = live   ·   Avoid sentries':'Red = live   ·   Mint = clear')
 main.classList.toggle('hit',s.freeze>0)
 const out=$('#do')
 act=()=>{}
 let name='',canCross=false
 if(s.freeze>0)name='Tagged'
 else if(s.hold){
  const v=sample(s.hold,s.time,carrying)
  canCross=!v.hot&&v.remaining>=.42
  name=v.hot?'Laser live · Wait '+v.remaining.toFixed(1)+' s':v.remaining<.42?'Closing · Wait':'Cross now · '+(v.remaining-.4).toFixed(1)+' s'
  act=game.cross
 }
 else if(moving){name='Stop';act=game.cancel}
 else if(near){
  name=near===drop?last?'Make getaway':map.unit?'Read the pass':'Take lift':'Open case '+near.id
  act=game.use
 }else name=main.classList.contains('full')?'Open floor plan':'Tap the plan to walk'
 const idle=!moving&&!near&&s.freeze<=0
 out.classList.toggle('idle',idle)
 out.classList.toggle('moving',moving&&!canCross)
 if(idle&&main.classList.contains('full'))act=toggle
 out.disabled=s.freeze>0||!!s.hold&&!canCross||idle&&!main.classList.contains('full')
 set(out,name)
 set($('#toast'),s.hold?'Laser ahead. Cross on mint or choose another path.':s.notice)
}
function toggle(){
 clear();releasePointers()
 main.classList.toggle('full');resize()
}
function resize(){
 const r=$('#scene').getBoundingClientRect()
 view.resize(undefined,r.width,r.height)
 plot?.survey()
}
function match(){
 const next=job.legs[s.index+1]
 const puzzle=fragment(rooms[job.site.key],next)
 sheet('Pass  /  Level '+next.level+'  ·  '+s.alarms+' of 3 alarms','Match the fragment')
 const leave=()=>{s.phase='carry';close();hud()}
 $('#dismiss').onclick=leave
 panel.oncancel=e=>{e.preventDefault();leave()}
 drawFragment(content,puzzle,(i,b)=>{
  if(i===puzzle.pos){
   close();load(s.index+1)
  }else{
   game.miss()
   if(s.phase==='caught'){finish();return}
   b.disabled=true;b.textContent='×'
   content.querySelector('small').textContent='Decoy  /  '+s.alarms+' of 3 alarms'
  }
 })
 const h=button(leg.mapHint?puzzle.hint:'Get a location hint',()=>{
  h.textContent=puzzle.hint;h.disabled=true
  if(!leg.mapHint){leg.mapHint=true;s.hints++}
 },'location')
 h.disabled=!!leg.mapHint
 link('Map data © OpenStreetMap contributors','assets/data.txt')
}
function interact(){
 if($('#do').disabled||ended)return
 act?.()
 if(s.phase==='transfer'){
  if(leg.map.unit){match();return}
  load(s.index+1)
 }
 if(s.phase==='won'||s.phase==='caught')finish()
 else hud()
}
function controls(){
 inputGuard(clear)
 panel.onclose=()=>{prev=performance.now();clear()}
 $('#jobs').onclick=shift?shift.help:board;$('#pause').onclick=pause;$('#help').onclick=help
 $('#expand').onclick=$('#fold').onclick=toggle
 $('#hint').onclick=()=>game.hint()
 $('#do').onclick=interact
 window.onkeydown=e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.repeat||ended)return
  if(e.code==='Escape')pause()
  else if(e.code==='KeyM')toggle()
  else if(e.code==='KeyE')interact()
  else if(e.code==='Space'){e.preventDefault();game.cancel()}
  else keys.add(e.code)
 }
 window.onkeyup=e=>keys.delete(e.code)
 bindStick(joy,()=>{},e=>{
  const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const f=Math.max(r.width*.32,Math.hypot(x,y))
  stick=[x/f,-y/f]
  joy.firstElementChild.style.transform='translate('+stick[0]*22+'px,'+(-stick[1]*22)+'px)'
 },()=>{stick=[0,0];joy.firstElementChild.style.transform='none'})
 canvas.onpointerdown=e=>{
  if(e.button||looking)return
  const q=looking={id:e.pointerId,x:e.clientX,y:e.clientY}
  capture(canvas,e,()=>{if(looking===q)looking=null})
 }
 canvas.onpointermove=e=>{
  if(!looking||looking.id!==e.pointerId)return
  const dx=e.clientX-looking.x,dy=e.clientY-looking.y
  s.p.yaw-=dx*.005;s.p.pitch=Math.max(-1.39,Math.min(1.39,s.p.pitch+dy*.004))
  looking.x=e.clientX;looking.y=e.clientY
 }
 document.addEventListener('visibilitychange',()=>{prev=performance.now();if(document.hidden&&!document.querySelector('dialog[open]')&&!ended)pause()})
 window.addEventListener('blur',()=>{if(!document.querySelector('dialog[open]')&&!ended)pause()})
 new ResizeObserver(resize).observe($('#scene'))
}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.max(0,Math.min(.2,(now-prev)/1000));prev=now
 if(document.hidden||panel.open||ended||document.querySelector('#casebook[open]')){adapt(now,false);return}
 const q=adapt(now);if(q!==renderScale)view.resize(renderScale=q,$('#scene').clientWidth,$('#scene').clientHeight)
 const begin=performance.now()
 const key=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b))
 game.step(dt,stick[0]+key('D','Right')-key('A','Left'),stick[1]+key('W','Up')-key('S','Down'))
 if(s.phase==='caught'){finish();return}
 elapsed+=dt
 const t=reduce?0:elapsed
 const work=performance.now()-begin
 animate?.(t,s.p);items(s);view.draw(s.p,t);traceFrame('job',renderScale,view.stats,work)
 hud();plot.draw()
 $('#loading').hidden=true
}
try{
 ;[sites,rooms]=await Promise.all(['addresses','rooms'].map(async file=>(await fetch('assets/'+file+'.json')).json()))
 hotels=sites.filter(r=>r.type==='resort'&&r.source&&r.levels>2)
 try{
  const saved=JSON.parse(localStorage.getItem(storage)||'{}')
  for(const [,k] of prizes)if([1,2,3].includes(saved[k]))record[k]=saved[k]
 }catch{}
 const site=get(query.get('hotel'))
 const playable=site&&(hotels.includes(site)||rooms[site.key]||site.type==='arcade')
 const home=playable?site:get('venetian')
 const risk=Math.min(home.type==='arcade'?0:rooms[home.key]?1:2,Math.max(0,Number(query.get('risk'))|0))
 const seed=Number(query.get('heist'))>>>0
 if(query.has('shift')){
  shift=await (await import('./shift-heist.js')).jobShift()
  shift?.bind(()=>load(s.index+1))
  $('#jobs').textContent='Casebook'
 }
 view=theater(canvas)
 controls();start(home,risk,seed||roll())
 frame(performance.now());performance.mark('controls-ready')
 if(shift)shift.entry()
 else if(site&&!playable)board()
}catch(err){
 console.error(err)
 $('#loading').textContent='The job could not start. '
 node('a','Return to the Strip',$('#loading')).href='./'
}
