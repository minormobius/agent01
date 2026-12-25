import {recipes} from './recipes.mjs'
import {traceScene,draw,scene,compass,viewState} from './draw.mjs'
import {icons,icon} from './icons.mjs'
import {valid,family,period} from './lattice.mjs'
import {record,archiveParams,names,caps} from './records.mjs'
import {openArchive} from './archive.mjs'
import {openChains} from './chains.mjs'
const $=id=>document.getElementById(id)
const presets=[['ABCACB',5,2,4],['ABABAB',3,3,0],['ABC',4,4,0],['ABABABAB',3,3,0],['ABACABCB',3,2,2]]
const config=(i,seed,spread=32)=>{let [word,a,b,skew]=presets[i];return {word,a,b,skew,seed,spread}}
const samples=[config(0,7335),config(1,7309),config(2,7333),config(0,7301),config(4,7324),config(1,7300)]
const key=({word,a,b,skew,seed,spread,archive})=>archive?'motif-'+seed+'-'+spread:[word,a,b,skew,seed,spread].join('-')
function parse(k){
 const match=/^(?:motif|trace)-(\d{1,6})-(\d{1,2})$/.exec(k)
 if(match&&record(+match[1])&&+match[2]<=90)return archiveParams(record(+match[1]),+match[2])
 if(!/^[ABC]{2,12}(-[0-9]{1,6}){5}$/.test(k))return;let [word,a,b,skew,seed,spread]=String(k).split('-').map((v,i)=>i?Number(v):v)
 if(valid(word)&&[a,b,skew,seed,spread].every(Number.isInteger)&&a>=1&&b>=1&&((a<=6&&b<=6)||a*b<=18)&&skew>=0&&skew<a&&seed>=0&&seed<=999999&&spread>=0&&spread<=90)return {word,a,b,skew,seed,spread}
}
const el=$('model'),stage=$('stage')
let tracing=false,showLocks=false,ghost=true,current,mode='sheet',sc,view=viewState(),count=0,highlight=false,repeat=false,spin=false,play=false,layer=null;
let saved=new Set(),historyList=[],lastScan=[],loading=false,scanning=false,runId=0
try{saved=new Set(JSON.parse(localStorage.getItem('seven.pins')||'[]').filter(k=>parse(k)))}catch{}
let toastTimer,waitTimer,settle,frame=0,fast=false,last=0,acc=0;
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2500)}
function pressed(el,v){el.setAttribute('aria-pressed',v)}
function slider(el){el.style.setProperty('--val',((+el.value-el.min)/(el.max-el.min)*100||0)+'%')}
function schedule(quick=false){
 if(quick){fast=true;clearTimeout(settle);settle=setTimeout(()=>{fast=false;schedule()},145)}
 if(!frame)frame=requestAnimationFrame(render)
}
function render(now){
 frame=0;
 if(!sc)return
 let dt=last?Math.min(now-last,80):0;last=now
 if(spin)view.theta+=.00038*dt;
 if(play){acc+=dt;if(acc>34){
  let f=Math.floor(acc/34);acc-=f*34;setFrame(count+f,false)
  if(count>=sc.T.length)setPlay(false)
 }}
 let proj=draw(el,sc,view,{fast:fast||spin||play,ghost,highlight,showLocks,result:current,layer,count:mode==='sheet'?count:undefined})
 if(proj)compass($('axes'),proj)
 if(spin||play)schedule()
}
function setPlay(enabled){
 play=enabled;
 $('play').innerHTML='<i>'+icon(play?'pause':'play')+'</i>';
 $('play').title=play?'Pause replay':'Replay growth';$('play').setAttribute('aria-label',$('play').title)
 if(enabled){hideStop();if(count===sc.T.length)setFrame(1);acc=0;last=0}
 schedule()
}
function setFrame(n,redraw=true){
 if(!current?.T)return
 count=Math.max(1,Math.min(current.T.length,n));$('time').value=count;slider($('time'))
 $('frame').textContent=count+' / '+current.T.length
 $('prev').disabled=count===1;$('next').disabled=count===current.T.length
 if(redraw)schedule()
}
function hideStop(){highlight=false;$('warning').hidden=true;$('inspect').textContent='Inspect'}
function updateMap(){
 const has=mode==='lattice'&&!!current?.base?.lockedSites
 $('trace').hidden=!has||!showLocks||3*current.base.lockedSites.length!==current.base.sites
 $('lockmap').hidden=!has||tracing;$('tile').hidden=tracing
 pressed($('trace'),tracing);$('trace').textContent=tracing?'Back to cell':'Trace'
 $('legend').classList.toggle('tracing',tracing)
 $('legend').hidden=!has||!showLocks
 pressed($('lockmap'),has&&showLocks)
 if(tracing){$('basecaption').textContent='3 repeats × 4 edges';return}
 if(mode==='lattice')$('basecaption').textContent=has&&showLocks?current.base.lockedSites.length+' / '+current.base.sites+' locked':current.par.word+' · '+sc.P.length+' sites'
}
$('lockmap').onclick=()=>{showLocks=!showLocks;updateMap();schedule()}
$('trace').onclick=()=>{
 tracing=!tracing;layer=null;view=viewState()
 if(tracing)view.zoom=.86
 try{history.replaceState(null,'','#'+key(current.par).replace('motif-',tracing?'trace-':'motif-'))}catch{}
 sc=tracing?traceScene(current):scene(current,'lattice',repeat)
 updateMap();schedule()
}
function switchMode(m,reset=true){
 if(m!=='lattice'&&!current?.base)return;
 if(tracing)try{history.replaceState(null,'','#'+key(current.par))}catch{}
 $('ghost').hidden=m!=='sheet';mode=m;tracing=false;setPlay(false);hideStop();layer=null;repeat=false
 if(reset){view=viewState();if(current.par.archive&&m==='lattice')view.zoom=.87}
 sc=scene(current,mode,repeat)
 $('playback').hidden=m!=='sheet';$('basebar').hidden=m==='sheet';
 $('time').max=current.T?.length||1;let ret=current.repeat?.face;let t=$('rmark');t.hidden=!ret||ret>=current.T?.length;if(!t.hidden){t.style.left=(100*(ret-1)/(current.T.length-1))+'%';t.title='First return on the unmodified base · face '+ret}
 setFrame(current.T?.length||1)
 $('basecaption').textContent=m==='cell'?current.base.symmetry.shifts.length+' × '+(current.base.symmetry.unique*7/3)+' faces per cell':current.par.word+' · '+sc.P.length+' sites'
 for(let b of $('modes').children){pressed(b,b.dataset.mode===m);b.disabled=!current.base&&b.dataset.mode!=='lattice'}
 pressed($('tile'),false);updateMap();schedule()
}
$('modes').onclick=e=>{let b=e.target.closest('button');if(b&&current&&mode!==b.dataset.mode)switchMode(b.dataset.mode)}
$('tile').onclick=()=>{
 repeat=!repeat;pressed($('tile'),repeat);sc=scene(current,mode,repeat)
 updateMap()
 schedule()
}
$('rmark').onclick=()=>{if(!current?.repeat)return;setPlay(false);hideStop();setFrame(current.repeat.face);toast('First repeated site on the unmodified base')};
$('time').oninput=()=>{setPlay(false);hideStop();setFrame(+$('time').value);schedule(true)}
$('play').onclick=()=>setPlay(!play)
for(let d of [-1,1])$(d>0?'next':'prev').onclick=()=>{
 if(!current?.ends)return
 setPlay(false);hideStop()
 let vals=[1,...current.ends];if(d<0)vals.reverse();
 setFrame(vals.find(n=>(n-count)*d>0)??count)
}
function rotate(on){spin=on;pressed($('spin'),spin);last=0;schedule()}
$('ghost').onclick=()=>{ghost=!ghost;pressed($('ghost'),ghost);schedule()}
$('spin').onclick=()=>rotate(!spin)
$('fit').onclick=()=>{rotate(false);view=viewState();schedule()}
$('expand').onclick=()=>pressed($('expand'),stage.classList.toggle('big'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('panel').open&&stage.classList.contains('big'))$('expand').click()})
function zoom(f){view.zoom=Math.max(.25,Math.min(6,view.zoom*f));schedule(true)}
$('plus').onclick=()=>zoom(1.2);$('minus').onclick=()=>zoom(1/1.2)
el.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))}
el.onkeydown=e=>{
 let key=e.key
 if(key==='+'||key==='=')zoom(1.2)
 else if(key==='-')zoom(1/1.2)
 else if(key.startsWith('Arrow')){
  view.theta+=key==='ArrowLeft'?-.15:key==='ArrowRight'?.15:0
  view.phi+=key==='ArrowUp'?.15:key==='ArrowDown'?-.15:0;schedule()
 }else return
 e.preventDefault()
}
const fingers=new Map()
const separation=()=>{let [p,q]=fingers.values();return Math.hypot(p.x-q.x,p.y-q.y)}
el.onpointerdown=e=>{rotate(false);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture(e.pointerId)}
el.onpointermove=e=>{
 let p=fingers.get(e.pointerId);if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y,old=fingers.size===2?separation():0
 p.x=e.clientX;p.y=e.clientY
 if(old){zoom(separation()/old);return}
 if(e.shiftKey||e.buttons===2){view.x+=dx/el.clientWidth;view.y+=dy/el.clientHeight}
 else{view.theta+=dx*.009;view.phi-=dy*.009}
 schedule(true)
}
el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>fingers.delete(e.pointerId)
el.oncontextmenu=e=>e.preventDefault()
new ResizeObserver(()=>schedule()).observe(el)
function letters(){
 let w=$('word').value.toUpperCase().replace(/[^ABC]/g,'')
 $('sequence').innerHTML=[...w].map((s,i)=>'<div title="Layer '+(i+1)+' · '+s+'" class="'+s+'">'+s+'</div>').join('')
 Array.from($('sequence').children).forEach((e,i)=>{
  e.onmouseenter=()=>{if(mode==='lattice'&&!tracing&&w===current.par.word){layer=i;schedule()}}
  e.onmouseleave=()=>{layer=null;schedule()}
 })
}
function custom(open){
 $('custom').hidden=!open
 $('edit').innerHTML='<i>'+icon('edit')+'</i>'+(open?'Done':'Edit')
}
function fill(p){
 $('archivenote').hidden=!p.archive
 if(p.archive)$('archivenote').textContent='Stored base · stack shift ('+p.tx+', '+p.ty+'). Change fold variation to reuse it. A new seed or cell runs the standard solver.'
 let i=presets.findIndex(([w,a,b,q])=>p.word===w&&p.a===a&&p.b===b&&p.skew===q)
 $('type').value=i<0?'5':String(i)
 for(let field of ['word','a','b','skew','seed','spread'])$(field).value=p[field]
 $('spread').oninput();letters();custom(false);$('error').hidden=true
}
$('word').oninput=()=>{$('word').value=$('word').value.toUpperCase();letters()}
$('type').onchange=()=>{let i=+$('type').value;if(i===5)custom(true);else fill(config(i,+$('seed').value,+$('spread').value))}
$('edit').onclick=()=>{if($('custom').hidden){$('type').value='5';custom(true);$('word').focus()}else if(read())custom(false)}
$('spread').oninput=()=>{$('angle').textContent=$('spread').value+'°';slider($('spread'))}
function read(){
 let fields=['word','a','b','skew','seed','spread'];let p=fields.every(id=>$(id).checkValidity()&&$(id).value!=='')&&parse(fields.map(id=>$(id).value).join('-'))
 $('error').hidden=!!p
 if(!p)$('error').textContent='Use a cyclic A/B/C sequence, sides 1–6 or area at most 18, shift from 0 to width minus one and seed 0–999999.'
 if(p&&current?.par.archive&&['word','a','b','skew','seed'].every(k=>current.par[k]===p[k]))return {...current.par,spread:p.spread}
 return p
}
const rand=()=>Math.floor(Math.random()*1000000)
$('dice').onclick=()=>{$('seed').value=rand();$('error').hidden=true}
$('random').onclick=()=>{const p=recipes(rand(),12+rand()%61,1)[0];fill(p);load(p,true)}
$('go').onclick=()=>{let p=read();if(p)load(p,true)}
function rows(list){return list.map(([a,b])=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>').join('')}
const reasons={gap:'Gap too wide',return:'Vertex revisited',cut:'Collision detected',limit:'Trial limit reached',budget:'Search limit reached'}
function ringCount(f){let n=0;for(let count of [7,35,112,315,847,2240])if(f>=count)n++;return n}
function report(r){
 let {par:p,stats:s,base:b}=r;
 $('breakTest').hidden=!p.archive||!record(p.seed)?.group
 $('id').textContent='#'+p.seed
 $('faces').textContent=s?.triangles??'–';$('stars').textContent=s?.finished??'–';$('rings').textContent=s?ringCount(s.triangles):'–'
 $('stop').textContent=b?reasons[r.stop.kind]:r.miss==='budget'?'Cell search limit':'No cell at this origin'
 $('inspect').hidden=!r.stop?.points
 $('facts').innerHTML=rows(b?[
  ['Base pattern',b.symmetry.shifts.length+' × '+(b.symmetry.unique*7/3)+' faces'],['First base return',r.repeat?'Face '+r.repeat.face:'Beyond probe'],['Local lock',b.lockedSites?b.lockedSites.length+' of '+b.sites+' sites':b.lock?'Detected':'None found']
 ]:[['Stack',p.word],['Search nodes',r.nodes]])
 pinState()
}
$('inspect').onclick=()=>{
 if(highlight){hideStop();schedule();return}
 if(mode!=='sheet')switchMode('sheet')
 setPlay(false);setFrame(current.T.length);highlight=true;$('inspect').textContent='Hide'
 let e=current.stop
 $('warning').hidden=false
 $('warning').textContent=e.kind==='gap'?'Gap '+e.chord.toFixed(3)+' · two steps reach at most 1.732':e.kind==='return'?'Amber face would revisit vertex '+e.other:'Amber proposal intersects the red face'
 schedule()
}
function pinState(){
 let active=current&&saved.has(key(current.par))
 pressed($('pin'),!!active);$('saved').querySelector('small').textContent=saved.size
 $('pin').title=active?'Remove from saved':'Save trial';$('pin').setAttribute('aria-label',$('pin').title)
}
$('pin').onclick=()=>{
 if(!current)return
 const k=key(current.par);saved.has(k)?saved.delete(k):saved.add(k)
 try{localStorage.setItem('seven.pins',JSON.stringify([...saved]));toast(saved.has(k)?'Saved in this browser':'Removed from saved')}catch{toast('Changes will last for this session only')}
 pinState();strip()
}
function add(r){
 const k=key(r.par);historyList=[r,...historyList.filter(a=>key(a.par)!==k)].slice(0,120)
}
function strip(){
 $('trials').querySelector('small').textContent=historyList.length
 const box=$('strip');box.replaceChildren()
 const first=current?[current,...historyList.filter(x=>x!==current&&key(x.par)!==key(current.par))]:historyList
 for(let r of first.slice(0,20)){
  const k=key(r.par),b=document.createElement('button')
  b.className='tile';b.title=r.par.word+' · '+r.par.spread+'° · '+(r.stop?reasons[r.stop.kind]:'No base')
  pressed(b,r===current)
  b.innerHTML='<canvas aria-hidden="true"></canvas><span>#'+r.par.seed+'<b>'+(r.T?r.T.length+' faces':r.miss==='absent'?'No match':'Limit')+'</b></span>'+(saved.has(k)?'<i>'+icon('save')+'</i>':'')
  b.onclick=()=>show(r);box.append(b)
  draw(b.firstChild,scene(r,r.T?'sheet':'lattice',false),viewState(),{thumb:true})
 }
 box.scrollLeft=0
}
function show(r,replay=false){
 $('export').disabled=false;$('pin').disabled=false;$('play').disabled=false;
 current=r;showLocks=!!r.par.archive;fill(r.par);report(r);switchMode(r.T&&(!r.par.archive||replay)?'sheet':'lattice');strip()
 if(replay&&r.T){setFrame(1);setPlay(true)}
 try{history.replaceState(null,'','#'+key(r.par))}catch{}
}
let worker=new Worker('./worker.mjs',{type:'module'}),pending=new Map(),serial=0
function work(par){
 const id=++serial
 return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});worker.postMessage({id,par})})
}
worker.onmessage=({data})=>{let task=pending.get(data.id);if(task){pending.delete(data.id);data.error?task.reject(Error(data.error)):task.resolve(data.result)}}
worker.onerror=()=>{for(let t of pending.values())t.reject(Error('The computation worker could not start. Reload this page.'));pending.clear()}
function problem(e){$('error').hidden=false;$('error').textContent=e.message}
async function load(p,replay=false){
 let id=++runId;loading=true;setPlay(false);$('go').disabled=true;clearTimeout(waitTimer)
 waitTimer=setTimeout(()=>$('busy').hidden=false,180)
 try{
  let r=historyList.find(r=>key(r.par)===key(p))||await work(p)
  if(id===runId){add(r);show(r,replay)}
 }catch(e){problem(e)}
 finally{if(id===runId){loading=false;$('go').disabled=false;clearTimeout(waitTimer);$('busy').hidden=true}}
}
function modal(title,html){
 $('panel').classList.toggle('wide',title==='Scan archive'||title==='Chain test')
 $('dtitle').textContent=title;$('body').innerHTML=html
 if(!$('panel').open)$('panel').showModal()
 $('panel').scrollTop=0
}
const close=()=>$('panel').close()
$('close').onclick=close
$('panel').onclick=e=>{if(e.target===$('panel')){let z=$('panel').getBoundingClientRect();if(e.clientX<z.left||e.clientX>z.right||e.clientY<z.top||e.clientY>z.bottom)close()}}
function entries(list,starred=false){
 for(let item of list){
  const p=item.par||item,r=item.par?item:historyList.find(x=>key(x.par)===key(p))
  let b=document.createElement('button');b.className='entry'+(current&&key(current.par)===key(p)?' active':'');
  b.innerHTML='<b>#'+p.seed+'</b><span>'+p.word+' · '+p.spread+'°</span><span>'+(r?.T?r.T.length+' faces':r?(r.miss==='absent'?'No match':'Limit'):'Load')+'</span>'
  b.title=p.a+' × '+p.b+' · shift '+p.skew;if(r?.base){b.title+=' · '+r.base.symmetry.unique+' unique sites · '+(r.base.lock?'Locked':'No lock found');b.firstElementChild.insertAdjacentHTML('beforeend',r.base.lock?' <i data-i="lock" title="Lock detected">'+icon('lock')+'</i>':' <i title="No lock found">'+icon('search')+'</i>')}b.onclick=()=>{close();load(p,true)};$('body').append(b)
 }
}
function trials(){
 let list=[...historyList].sort((a,b)=>(b.T?.length||0)-(a.T?.length||0))
 modal('Trials by face count','<p>Up to 120 runs in this session. Select a trial to load it. Bookmark a repeat to keep it in this browser.</p><button id="all" class="line">Export trials</button>')
 $('all').onclick=()=>download('seven-trials.json',list.map(summary))
 entries(list)
}
$('trials').onclick=trials
function chainPanel(seed){
 setPlay(false);rotate(false)
 openChains({modal,seed,download,choose:async(p,trace)=>{
  close();await load(p)
  if(trace&&current?.par.seed===p.seed&&!$('trace').hidden)$('trace').click()
 }})
}
$('breakTest').onclick=()=>chainPanel(current?.par.seed)
$('archive').onclick=()=>{
 setPlay(false);rotate(false)
 openArchive({modal,download,chainPanel,current:current?.par,choose:p=>{close();load(p)}})
}
$('saved').onclick=()=>{modal('Saved trials',saved.size?'<p>Saved parameters rerun the same search in this browser.</p>':'<p>Use the bookmark beside a trial number to keep its cell and seed here.</p>');entries([...saved].reverse().map(parse))}
function summary(r){return {par:r.par,faces:r.T?.length||0,baseFaces:r.base?.faces,primitiveSites:r.base?.symmetry.unique,copies:r.base?.symmetry.shifts.length,translationRank:r.base?.basis.length,lock:!!r.base?.lock,firstReturn:r.repeat,maxError:r.maxError,stop:r.stop?.kind??r.miss}}
function download(name,object){let url=URL.createObjectURL(new Blob([JSON.stringify(object)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),6000)}
$('export').onclick=()=>{
 if(!current)return
 modal('Export trial #'+current.par.seed,'<p>The JSON file includes the generating parameters, cell solution, growth result, diagnostic checks and any lock witness. Coordinates use unit edges.</p><button id="savefile" class="primary">Download trial JSON</button><br><br><button class="line" id="copy">Copy trial link</button>')
 $('savefile').onclick=()=>{download('seven-'+key(current.par)+'.json',{format:'seven-lab-1',...current});close()}
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);close();toast('Trial link copied')}catch{$('copy').outerHTML='<input readonly id="link">';$('link').value=location.href;$('link').select()}}
}
$('guide').onclick=()=>modal('How it works',`
<h3>The question</h3><p>Can one sheet of unit equilateral triangles in 3D have seven triangles around every interior vertex and go on forever without ever touching itself? This remains open.</p>
<h3>1 · Generate a periodic base</h3><p>Letters A, B and C offset close-packed triangular layers. The sequence wraps. Width and depth count lattice steps. Shift moves the second horizontal period along the first. The solver assigns each site a seven-cycle or leaves it empty, matching the triangles across each edge. In Base cell, distinct colors identify translated copies when the face set has a smaller period than the requested cell. The copies can wrap across cell boundaries.</p>
<h3>2 · Try to separate returns</h3><p>The base can rejoin itself. The sheet must keep different vertices distinct. With 0° variation it follows the base until it hits an obstruction. Higher settings let free folds vary by up to that angle. The last two faces of a fan can choose either mirror solution. The search backtracks and keeps its longest whole-fan prefix.</p>
<h3>3 · Look for patterns</h3><p>The faint points in Sheet view are sites around the unmodified growth path. The network button hides them. Rotate by dragging, zoom with the wheel or pinch, and pan with Shift-drag. Compare Sheet, Base cell and Lattice. Scrub the timeline or step one completed fan at a time. The amber tick marks where the unmodified path first visits a site twice. Click it to jump to that face in the trial. Inspect highlights one rejected proposal. Scan 24 seeds can hold a repeat fixed, cycle the five presets or generate 24 distinct layer words. The generator identifies rotations, reversals and letter permutations. Select Trials for the ranking and Save to revisit a seed.</p>
<h3>Browse the scan archive</h3><p>Each row preserves a solved base and its occupied sites. Open it in Lattice to see amber rings at centers with a detected lock. Aqua marks an occupied site where that wheel test found none. Amber edges join two detected centers on the actual surface. Hover over a letter to isolate a layer. In motifs with a third of occupied sites locked, Trace follows twelve edges of one chain across cell boundaries. Aqua neighbors show the surrounding stars. Switch to Base cell for the triangles, or Sheet to see a new growth trial. The stack shift translates the next copy of the last-to-first layer cycle along the two horizontal lattice directions.</p>
<h3>Why a long run can still have a lock</h3><p>A local lock obstructs separating two sufficiently close copies of that fixed base with equal edge lengths. A finite sheet can grow away from the base. A failed search or a missed lock settles neither the base nor the infinite problem.</p>
<p>In 4D a fourth coordinate lets repeated visits occur at different heights. The <a target="_blank" rel="noopener" href="https://rxiv.mino.mobi/minomobi.com/seven-triangles">4D construction</a> needed a separate proof of consistent heights and lengths. This lab runs finite numerical tests in 3D.</p>`)
$('detail').onclick=()=>{
 if(!current)return
 let r=current,b=r.base,p=r.par
 let data=[['Layer repeat',p.word],['Point stacking',family(p.word)+' · period '+period(p.word)],['Cell',p.a+' × '+p.b+' × '+p.word.length+' · shift '+p.skew],['Free fold variation',p.spread+'°'],['Cell search nodes',b?.batch==='layers'?'Layer enumeration':b?.batch==='hcp'?b.nodes+' at discovery':(b?.nodes??r.nodes)+' / '+(caps[b?.batch]||'1,200')]]
 if(p.archive)data.push(['Scan pass',names[b.batch]],['Stack shift','('+p.tx+', '+p.ty+')'],['Wheel centers locked',b.lockedSites.length+' / '+b.sites],b.batch==='layers'?['Chain family',record(p.seed).group]:['Runs with this motif',record(p.seed).runs])
 if(b)data.push(['Sites used',b.sites+' / '+p.a*p.b*p.word.length],['Base triangles per cell',b.faces],['Distinct sites by translation',b.symmetry.unique],['Copies in this cell',b.symmetry.shifts.length],['Independent translations',b.basis.length+' of 3'],['First repeated base site',r.repeat?'Face '+r.repeat.face:'Beyond probe'],['Fold attempts',r.visits],['Accepted cuts',r.stats.cuts],['Largest edge error',r.maxError.toExponential(2)],['Wheel lock',b.lock?'Found at site '+b.lock.site:'None found'])
 modal('Trial #'+p.seed,rows(data)+(b?`<h3>Reading this trial</h3><p>The cell contains ${b.symmetry.shifts.length} copies of a ${b.symmetry.unique}-site motif. A full star has seven faces. Rings count complete layers around the starting vertex. The base return is the first proposed triangle that revisits a site during unmodified growth, before any fan rollback.</p><button class="line" id="baseline">Run this seed with 0° variation</button><p>Growth tries at most 540 fan placements and 99 stars. The longest accepted result passes a floating-point intersection and length check. Inspect shows one unsuccessful continuation. Other continuations may work.</p><p>${b.lock?'The exported file contains integer edge weights and the oriented stars for a local force obstruction. Its mathematical interpretation awaits independent review.':'The limited search for local force obstructions found none. A larger obstruction may still exist.'}</p>`:`<h3>Cell search stopped</h3><p>${r.miss==='budget'?'This search used up its node budget.':'No consistent assignment used this chosen origin.'} Change the seed, cell dimensions or layer sequence to try again.</p>`))
 if($('baseline'))$('baseline').onclick=()=>{close();load({...p,spread:0},true)}
}
$('scan').onclick=()=>{
 if(scanning){scanning=false;return}
 let p=read();if(!p)return
 modal('Scan 24 seeds','<p>'+(p.archive?'Uses the standard solver with zero vertical shift. ':'')+'Start at #'+p.seed+' with '+p.spread+'° fold variation. Rank the trials by accepted triangles. The scan runs here while this tab is open.</p><button class="primary" id="fixed">Keep this cell</button><button class="primary" id="diverse">Cycle through all five presets</button><button class="primary" id="generate">Generate 24 new repeats</button>')
 $('generate').onclick=()=>scan(p,'new');$('fixed').onclick=()=>scan(p,false);$('diverse').onclick=()=>scan(p,true)
}
async function scan(p,vary){
 p={...p};delete p.archive;delete p.tx;delete p.ty
 close();let cells=vary==='new'?recipes(p.seed,p.spread):null;scanning=true;lastScan=[];$('scan').textContent='Stop scan'
 try{for(let i=0;i<24&&scanning;i++){
  let seed=(p.seed+i)%1000000,params=cells?cells[i]:vary?config(i%presets.length,seed,p.spread):{...p,seed}
  $('scanprogress').textContent=(i+1)+' / 24'
  let r=await work(params);lastScan.push(r);add(r)
  if(i%6===5)strip()
 }}catch(e){problem(e)}
 finally{
  scanning=false;$('scanprogress').textContent='';$('scan').innerHTML='<i>'+icon('scan')+'</i>Scan 24 seeds'
  strip();lastScan.sort((a,b)=>(b.T?.length||0)-(a.T?.length||0))
  if(!$('panel').open){
   const n=lastScan.filter(r=>r.base).length,k=lastScan.filter(r=>r.base?.lock).length
   modal('Scan results','<p>'+lastScan.length+' trials · '+n+' solved bases · '+k+' with a detected local lock. A padlock marks a detected obstruction. Select a row to replay growth.</p><button class="line" id="downloadscan">Export scan</button>')
   $('downloadscan').onclick=()=>download('seven-scan.json',lastScan.map(summary));entries(lastScan)
  }else toast('Scan complete. See Trials for results.')
 }
}
async function init(){
 icons();$('export').disabled=true;$('pin').disabled=true;$('play').disabled=true;const p=parse(location.hash.slice(1))||samples[0]
 const chainLink=location.hash==='#chains',listing=location.hash==='#archive',trace=location.hash.startsWith('#trace-')
 fill(p);pinState();await load(p)
 if(listing)$('archive').onclick()
 if(chainLink)chainPanel()
 if(trace&&current?.par.archive&&!$('trace').hidden)$('trace').click()
 for(let item of samples.slice().reverse()){
  if(key(item)===key(p))continue
  try{let r=await work(item);if(!historyList.some(a=>key(a.par)===key(item)))historyList.push(r)}catch{}
 }
 strip()
}
init()
globalThis.addEventListener?.('hashchange',async()=>{
 if(location.hash==='#chains'){chainPanel();return}
 if(location.hash==='#archive'){$('archive').onclick();return}
 const p=parse(location.hash.slice(1))
 const trace=location.hash.startsWith('#trace-')
 if(p){
  close();await load(p)
  if(trace&&current?.par.archive&&!$('trace').hidden)$('trace').click()
 }
})
