import {reef} from '../reef.mjs';
import {founder} from '../network.mjs';
import {fields,nursery} from './life.mjs';
import {defaults} from './growth.mjs';
import {csv,frame} from './movie.mjs';
import winners from './winners.mjs';
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
const fmt=(n,d=1)=>String(+n.toFixed(d)),pct=x=>fmt(100*x)+'%',deg=x=>fmt(x)+' °C';
const entry=(l,x,cls='')=>'<div class="entry row"><span>'+l+'</span><b class="'+cls+'">'+x+'</b></div>';
const toggle=(b,on)=>b.setAttribute('aria-pressed',on);
const row=(box,l,r,click)=>{
  const b=document.createElement('button');b.className='event row';
  b.innerHTML='<span>'+l+'</span><b>'+r+'</b>';b.onclick=click;
  $(box).append(b);return b
};
const old={turn:0,join:0},tower={...old,taper:.055,fork:0};
const presets={lattice:nursery,old,untied:{...nursery,join:0},seek:{...nursery,turn:.55},surge:{...nursery,turn:0,join:0,surge:.30},tower,towerSurge:{...tower,surge:.30}};
const knobs={
  turn:['Thermal steering',-1,1,.01,x=>x?fmt(Math.abs(x)*100,1)+'% '+(x<0?'cooler':'warmer'):'Off','Four points around the lip sample a noisy current.'],
  join:['Fuse on contact',0,1,.01,pct,'New tubes can bridge a gap of up to 3 mm.'],
  surge:['Peak current',0,.6,.01,x=>x?fmt(x*100)+' cm/s':'Steady flow'],
  stress:['Tensile limit',1,250,1,x=>x+' kPa'],
  taper:['Radius per extension',-.115,.115,.005,pct],
  fork:['Fork chance',0,1,.01,pct],
  depth:['Collector depth',0,1,.01,pct],
  repair:['Mineral kept locally',.025,.46,.005,pct],
  inlay:['Local growth into bore',0,1,.01,pct],
  hot:['Hot inlet',80,210,1,deg],
  feed:['Open hot flow',.02,1.5,.01,x=>fmt(x,2)+' g/s'],
  current:['Steady crosscurrent',.1,2,.01,x=>fmt(x,2)+' cm/s'],
  ca:['Calcium',1,5,1,x=>x+' mmol/kg'],
  capture:['Mineral capture',0,1.8,.01,x=>fmt(x,2)+'×'],
  noise:['Receptor noise',0,2,.01,deg]
};
const physiology={shift:[-16,16],breadth:[0,1],threshold:[16,46],coat:[.15,1.85],valve:[0,1]};
const qs=new URLSearchParams(location.search);
const read=(k,lo,hi,d)=>qs.has(k)&&Number.isFinite(+qs.get(k))?Math.max(lo,Math.min(hi,+qs.get(k))):d;
const keys=[...Object.keys(knobs),...Object.keys(founder),'seed','days','scramble','equal'];
function preset(mode,seed=976){
  return {...defaults,surge:0,...presets[mode],seed}
}
const p=preset(Object.hasOwn(presets,qs.get('case'))?qs.get('case'):'lattice');
for(const [k,[l,a,b,step,value,hint]] of Object.entries(knobs)){
  const box=document.createElement('label');box.className='control';
  box.innerHTML='<span class="row">'+l+'<output id="v-'+k+'"></output></span><input id="'+k+'" aria-label="'+l+'" type="range" min="'+a+'" max="'+b+'" step="'+step+'">'+(hint?'<small>'+hint+'</small>':'');
  $(k==='turn'||k==='join'?'response':k==='stress'||k==='surge'?'structure':'source').append(box);
  p[k]=read(k,a,b,p[k]);if(step===1)p[k]=Math.round(p[k]);
  $(k).oninput=()=>{p[k]=+$(k).value;grow(175)}
}
for(const [k,r] of Object.entries(physiology))p[k]=read(k,...r,p[k]);
for(const k of ['scramble','equal'])p[k]=!!read(k,0,1,p[k]);
p.seed=Math.round(read('seed',1,999999,p.seed));
if([365,1095,3650,36500].includes(+qs.get('days')))p.days=+qs.get('days');
const initial={...p};
let movie,step=0,current,tab='grow',picked=-1,layer='living',spin=false,playing=false,then=0,position=0,speed=1;
let worker,aux,timer,id=0,token=0,progress=[],raceSettings,chosen,paired=[],task='';
const view=reef($('vent'),i=>{if(!movie)return;picked=i;if(i>=0)panel('inspect');else show()});
const blob=window.inlineWorker?URL.createObjectURL(new Blob([window.inlineWorker],{type:'text/javascript'})):null;
function spawn(task,handle,onError){
  const w=blob?new Worker(blob):new Worker('worker.mjs',{type:'module'});
  w.onerror=e=>onError(e.message||'Simulation failed to start');
  w.onmessage=({data})=>data.type==='error'?onError(data.message):handle(data);
  w.postMessage({task,p});return w
}
function sync(){
  for(const [k,definition] of Object.entries(knobs)){
    $(k).value=p[k];$('v-'+k).textContent=definition[4](p[k])
  }
  $('site').value=Object.keys(presets).find(k=>{
    const s=preset(k);return keys.every(x=>x==='seed'||x==='days'||s[x]===p[x])
  })||'custom';
  $('years').value=p.days;
  $('duration').hidden=p.days<3650;
  $('paired').textContent=(p.days>3650?'A century can take tens of seconds per colony. ':'')+'Rerun your seed with each ability switched off. A blind turn keeps the size of the thermal response and randomizes its direction.';
  $('seed').value=p.seed;
  for(const k of ['scramble','equal'])$(k).checked=p[k];
  const original=Object.keys(founder).every(k=>p[k]===founder[k]);
  $('origin').textContent=original?'A colony can feel warmer water, turn its tips and fuse neighboring tubes. How long can it keep growing?':'Your colony keeps its five inherited traits and starts on a fresh 9 mm collar.';
  if(!blob){
    const url=new URL(location.href);url.search='';
    const ref=preset('lattice');
    for(const k of keys)if(p[k]!==ref[k])url.searchParams.set(k,+p[k]);
    history.replaceState(null,'',url)
  }
}
function panel(k){
  tab=k;
  for(const b of all('[data-tab]')){
    const show=b.dataset.tab===tab;toggle(b,show);$(b.dataset.tab).hidden=!show
  }
  const side=document.querySelector('aside');
  if(side.scrollTop||side.clientHeight<470)side.scrollTop=document.querySelector('.intro').offsetHeight;
  if(movie)show()
}
for(const b of all('[data-tab]'))b.onclick=()=>panel(b.dataset.tab);
function switchLayer(k){
  layer=k;for(const b of all('[data-layer]'))toggle(b,b.dataset.layer===k);
  if(movie)show()
}
for(const b of all('[data-layer]'))b.onclick=()=>switchLayer(b.dataset.layer);
$('fit').onclick=()=>view.fit();
$('spin').onclick=()=>{spin=!spin;toggle($('spin'),spin);view.spin(spin)};
$('fate').onclick=()=>panel('history');
function seek(n){
  if(!movie)return;
  play(false);step=Math.min(movie.frames.length-1,Math.max(0,n));show()
}
function jump(day){
  const n=movie.frames.findIndex(f=>f.day>=day);seek(n<0?movie.frames.length-1:n)
}
function plot(id,large){
  const c=$(id);
  if(!c.clientWidth)return;
  const w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,g=c.getContext('2d');
  const frames=movie.frames,dx=w/Math.max(1,movie.final.day);
  const top=Math.max(1,...frames.map(f=>f.totals.living)),limit=Math.max(p.stress,movie.final.peak);
  const y=v=>h-6-(h-16)*v;
  function line(fn,tint,fill=false){
    g.beginPath();
    for(const f of frames)g.lineTo(dx*f.day,y(fn(f)));
    g.strokeStyle=tint;g.lineWidth=large?3:2;g.stroke();
    if(fill){g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fillStyle=tint+'29';g.fill()}
  }
  line(f=>f.totals.living/top,'#86ebbe',true);
  if(large){
    line(f=>f.now.worst/limit,'#ffad6a');
    g.setLineDash([5,6]);line(()=>p.stress/limit,'#e07e69');g.setLineDash([])
  }
  g.fillStyle='#f6f2e5';g.fillRect(Math.min(w-3,Math.max(0,current.day*dx)),0,3,h)
}
new ResizeObserver(()=>{if(movie){plot('growth',false);if(tab==='history')plot('trend',true)}}).observe($('scrub'));
$('trend').onclick=e=>jump(e.offsetX/$('trend').clientWidth*movie.final.day);
const reasons={failure:'Structural limit',extinct:'Colony extinct',blocked:'All live tips stalled','tip loss':'All tips lost',pause:'No extension for a year',limit:'Model size limit',horizon:'Time limit'};
function outcome(v){
  if(v.day===movie.final.day)return reasons[movie.final.reason];
  const t=v.totals;
  return !t.tips?'All tips lost':!t.growing?'Live tips stalled':!t.first?'Starter collar':v.day-t.last>=365?'No extension for a year':'Growing'
}
const part=i=>i<0?'Fusion '+(-i):'Band '+(i+1);
function receptor({rim,phi,theta}){
  const lo=Math.min(...rim),hi=Math.max(...rim);
  const samples=[[162,64],[24,64],[93,11],[93,117]].map(([x,y],i)=>{
    const v=rim[i],shade=v===lo?'#84dafa':v===hi?'#ffb878':'#cadecf';
    return '<text x="'+x+'" y="'+(y+4)+'" fill="'+shade+'" text-anchor="middle">'+v.toFixed(2)+'</text>'
  });
  const angle=(theta<0?180:0)-phi*180/Math.PI;
  return '<div id="lip"><svg viewBox="0 0 186 128" role="img" aria-label="Four temperature readings in Celsius at the last growth decision">'+
    '<circle cx="93" cy="64" r="37" fill="#0c2531" stroke="#35545a" stroke-width="8"/>'+samples.join('')+
    (theta?'<path transform="translate(93 64) rotate('+angle+')" d="M-17 0 H22 M13 -8 L22 0 13 8" fill="none" stroke="#8bf4c0" stroke-width="3"/>':'')+
    '</svg><p>Rim readings in °C at extension. '+(theta?'The arrow shows the chosen turn in the local plane.':'Steering was off.')+'</p></div>'
}
function inspect(v,i){
  const s=v.bands[i];
  if($('piece').options.length!==v.bands.length)$('piece').replaceChildren(...v.bands.map(a=>new Option('Band '+(a.i+1),a.i)));
  $('piece').value=i;
  const pick=k=>{picked=k;show()};
  $('piece').onchange=()=>pick(+$('piece').value);
  $('back').disabled=s.parent<0;$('back').onclick=()=>pick(s.parent);
  $('kids').replaceChildren(...s.kids.map(k=>{
    const b=document.createElement('button');b.className='soft';b.textContent=k+1+' →';b.onclick=()=>pick(k);return b
  }));
  $('detail').textContent=(s.born?'Grew on day '+s.born:'Starter collar')+
    (s.death?' · Died at '+deg(s.deathT)+' on day '+s.death:s.arrest?' · Stalled on day '+s.arrest:' · Living');
  $('readout').innerHTML=(s.turn?receptor(s.turn)+entry('Contrast at extension',deg(s.turn.contrast))+
    entry('Steering angle',fmt(Math.abs(s.turn.theta)*180/Math.PI)+'° '+(s.turn.theta?(p.scramble?'blind':s.turn.theta<0?'cooler':'warmer'):'')):'')+
    entry('Tissue surface',deg(s.T))+entry('Water in → out',fmt(s.inlet)+' → '+deg(s.out))+
    entry(s.reverse?'Reversed flow':'Flow',fmt(s.flow*1000,2)+' mg/s')+entry('Bore radius',fmt(s.r,2)+' mm')+
    entry('Load',fmt(s.load,3)+' kPa')+entry('Load / limit',pct(s.load/p.stress));
  $('bridges').replaceChildren();
  if(!v.links.length)$('bridges').textContent='No fusions yet.';
  v.links.forEach((l,j)=>{
    const [a,b]=l.reverse?[l.b,l.a]:[l.a,l.b];
    const el=row('bridges','F'+(j+1)+' · '+(a+1)+' → '+(b+1),fmt(l.flow*1000,2)+' mg/s',()=>{picked=picked===a?b:a;switchLayer('joins')});
    toggle(el,i===a||i===b)
  })
}
function historyPane(v){
  const f=movie.final,t=v.totals;
  const message={failure:'The first predicted fracture ends the run. Tissue was still alive at this limit.',extinct:'No tissue could maintain itself.',blocked:'Some tips survived. None had a clear route for the next extension.',
    'tip loss':'The growing ends died. Older bands still support living tissue.',pause:'Living tissue remains. The model cannot establish permanent arrest.',
    limit:'The solver reached 384 bands. The biological outcome is unresolved.',horizon:'Observation stopped with the colony still alive.'};
  $('account').innerHTML='<h2>'+reasons[f.reason]+'</h2><p>'+message[f.reason]+' Day '+f.day+' · '+f.living+' living bands.</p>';
  $('milestones').replaceChildren();
  for(const [l,d] of [['First extension',f.first],['First fusion',f.firstLink],['Last extension',f.last],['Last tip lost',f.tipLoss],['Maximum load',f.peakDay],['End of record',f.day]]){
    if(d)row('milestones',l,'Day '+d+' ↗',()=>{jump(d);if(l==='Maximum load')switchLayer('stress');if(l==='First fusion')switchLayer('joins')})
  }
  plot('trend',true);
  $('stats').innerHTML=entry('At day '+v.day,outcome(v),'mint')+entry('Height',fmt(t.height)+' mm')+
    entry('Live tips with room',t.growing)+entry('Stalled tips to date',t.blocked)+entry('Water entering',fmt(t.flow,4)+' g/s')+
    entry('Fused passages',t.joins)+entry('Calcite in bridges',fmt(t.brace)+' mg')+entry('Accumulated surplus',fmt(t.credit/1000)+' mmol C')+
    entry('Load on '+part(v.now.index),fmt(v.now.worst,2)+' kPa','warn')+
    entry('Peak load to date',fmt(t.peak,2)+' kPa')+entry('Strength limit',p.stress+' kPa')
}
function show(reset=false){
  const v=current=frame(movie,step),t=v.totals;
  if(picked>=v.bands.length)picked=-1;
  const failed=movie.final.breakDay&&movie.final.breakDay===v.day;
  const focus=v.now.index<0?v.links[-1-v.now.index].a:v.now.index;
  const i=tab==='inspect'?(picked<0?focus:picked):layer==='stress'?focus:-1;
  view.update(v,layer,i,reset);
  $('failed').hidden=!failed;
  $('failed').textContent=part(v.now.index)+' · Failure limit reached ↗';
  $('failed').onclick=()=>{picked=focus;switchLayer('stress');panel('inspect')};
  $('day').value=step;$('now').textContent=v.day;
  $('key').innerHTML={living:'<i></i> Tissue <i class="gold"></i> Fusion &nbsp; · &nbsp; Tap to inspect',
    joins:'<i class="gold"></i> Fused tubes &nbsp; · &nbsp; '+fmt(t.shunt*1000)+' mg/s combined',
    channel:'4 <span class="bar"></span> 199 °C <i class="gold"></i> Fusion',
    stress:'0 <span class="bar"></span> '+p.stress+' kPa · '+part(v.now.index)}[layer];
  $('result').textContent=outcome(v);$('alive').textContent=t.living;
  $('tips').textContent=t.tips;$('links').textContent=t.joins;$('load').textContent=pct(v.now.worst/p.stress);
  $('load').className=failed?'warn':'';
  plot('growth',false);
  if(tab==='inspect')inspect(v,i);
  if(tab==='history')historyPane(v)
}
function play(on){
  playing=on;
  $('play').textContent=on?'Ⅱ':'▶︎';$('play').setAttribute('aria-label',on?'Pause':'Play growth');
  if(!on)return;
  if(step===movie.frames.length-1){step=0;show(true)}
  position=step;then=performance.now()
}
function animate(ms){
  if(playing&&ms-then>=52){
    const end=movie.frames.length-1;
    position+=Math.min(320,ms-then)*speed*end/18000;then=ms;
    const n=Math.min(end,Math.floor(position));
    if(n!==step){step=n;show()}
    if(step===end)play(false)
  }
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
$('day').oninput=()=>seek(+$('day').value);
$('speed').onclick=()=>{speed=speed===4?.25:speed*2;$('speed').textContent=speed+'×'};
$('start').onclick=()=>seek(0);$('play').onclick=()=>play(!playing);
function pickMember(a){
  chosen=a;
  const parent=a.parent<0?'Founder':'Parent '+(a.parent+1);
  $('member').textContent='Generation '+(a.g+1)+' · Design '+(a.id+1)+' · '+parent+'. '+fmt(a.score/1000)+' mmol in training. Steering '+(a.turn?pct(Math.abs(a.turn))+(a.turn<0?' cooler':' warmer'):'off')+', fusion '+pct(a.join)+'. '+a.joins+' joins and '+a.fail+' failures across two trials.'+(a.caps?' A trial hit the size limit.':'');
  all('#treeplot button').forEach(b=>toggle(b,+b.dataset.id===a.id));
  $('adopt').hidden=!!task
}
function plotFamily(){
  const div=$('treeplot'),byId={},lines=[];
  div.replaceChildren();
  for(const group of progress)group.forEach((a,i)=>{
    const pos=byId[a.id]=[6+17.6*a.g,7+12.2*i],par=byId[a.parent];
    if(par)lines.push('<line x1="'+par[0]+'" x2="'+pos[0]+'" y1="'+par[1]+'" y2="'+pos[1]+'"/>');
    const b=document.createElement('button');b.dataset.id=a.id;
    b.style.cssText='top:'+pos[1]+'%;left:'+pos[0]+'%;width:'+(3.1+3*a.join)+'%;background:'+(a.turn<0?'#82dce9':'#ffaf77');
    b.title='Generation '+(a.g+1)+' · Design '+(a.id+1);b.setAttribute('aria-label',b.title);b.onclick=()=>pickMember(a);div.append(b)
  });
  div.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 100 100" preserveAspectRatio="none" stroke="#4c7378" stroke-width=".45">'+lines.join('')+'</svg>');
  pickMember(progress.at(-1)[0])
}
function cancel(){
  token++;task='';aux?.terminate();
  $('race').textContent='Evolve';$('compare').textContent='Compare designs';
  $('compare').disabled=$('race').disabled=!movie;
  if(chosen)$('adopt').hidden=false
}
function experiment(kind){
  if(task){cancel();$('progress').textContent='Stopped.';return}
  task=kind;
  const race=kind==='evolve',mine=++token;
  $(race?'race':'compare').textContent='Stop';$(race?'compare':'race').disabled=true;
  if(race){
    progress=[];chosen=null;raceSettings={...p,scramble:false};
    $('lineages').hidden=false;$('treeplot').replaceChildren();$('member').textContent='';
    $('adopt').hidden=true;$('progress').textContent='Growing the first sixteen colonies…'
  }else{
    paired=[];$('ranking').replaceChildren();comparison('Current design',p,movie.final)
  }
  aux=spawn(kind,data=>{
    if(mine!==token)return;
    if(data.type==='generation'){
      progress.push(data.group);plotFamily();$('progress').textContent='Generation '+progress.length+' of 6 · selecting…'
    }
    if(data.type==='control'){paired.push(data);comparison(data.name,data,data.data)}
    if(data.type==='ready'||data.type==='complete'){
      cancel();
      if(race)$('progress').textContent='Choose a dot to replay it. Columns are generations. Cool blue turns toward cooler water. Size shows fusion chance. Each column ranks the highest score first.'
    }
  },msg=>{if(mine===token){cancel();$(race?'progress':'paired').textContent=msg}})
}
function comparison(l,x,v){
  const genes={turn:x.turn,join:x.join,scramble:x.scramble};
  row('ranking',l+(v.capped?' · capped':v.breakDay?' · broke':''),fmt(v.score/1000)+' mmol',()=>{Object.assign(p,genes);grow(0,true)})
}
$('compare').onclick=()=>experiment('compare');$('race').onclick=()=>experiment('evolve');
$('adopt').onclick=()=>{Object.assign(p,raceSettings,{turn:chosen.turn,join:chosen.join});grow(0,true)};
for(const [group,list] of Object.entries(winners))list.forEach(({turn,join,score},i)=>{
  row('presets',(group==='quiet'?'Steady':'Surge')+' search '+(i+1),score+' mmol ↗',()=>{
    Object.assign(p,defaults,fields[group],{turn,join,seed:p.seed});grow();panel('grow')
  })
});
function grow(wait=0,keep=false){
  cancel();sync();play(false);
  worker?.terminate();clearTimeout(timer);
  movie=null;current=null;picked=-1;
  $('load').className='';
  for(const k of ['alive','tips','links','load'])$(k).textContent='—';
  for(const k of ['history','inspect'])$(k).inert=true;
  if(!keep){
    progress=[];chosen=null;paired=[];raceSettings=null;
    $('ranking').replaceChildren();$('lineages').hidden=true
  }
  $('status').hidden=false;$('failed').hidden=true;
  $('status').textContent=p.days>3650?'Growing a century, six hours at a time…':'Growing the lattice…';
  $('result').textContent='Running…';
  for(const k of ['start','play','day','save','race','compare','adopt','fate'])$(k).disabled=true;
  const mine=++id;
  timer=setTimeout(()=>{
    worker=spawn('record',({movie:m})=>{
      if(mine!==id)return;
      movie=m;worker.terminate();step=m.frames.length-1;
      for(const k of ['history','inspect'])$(k).inert=false;
      $('day').max=step;$('status').hidden=true;show(true);
      for(const k of ['start','play','day','save','race','compare','adopt','fate'])$(k).disabled=false;
      if(keep)play(true)
    },msg=>{if(mine===id){$('status').textContent=msg;$('result').textContent='Interrupted'}})
  },wait)
}
$('reset').onclick=()=>{Object.assign(p,initial);grow()};
$('seed').onchange=()=>{p.seed=Math.min(999999,Math.max(1,Math.round(+$('seed').value)||1));grow()};
$('shuffle').onclick=()=>{p.seed=1+Math.floor(999999*Math.random());grow()};
$('site').onchange=()=>{Object.assign(p,preset($('site').value,p.seed),{days:p.days});grow()};
$('years').onchange=()=>{p.days=+$('years').value;grow()};
for(const k of ['scramble','equal'])$(k).onchange=()=>{p[k]=$(k).checked;grow()};
$('guide').onclick=()=>$('help').showModal();
$('save').onclick=()=>{play(false);$('feedback').textContent='';$('downloads').showModal()};
$('share').hidden=!!blob;
$('share').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);$('feedback').textContent='Design link copied.'}
  catch{$('feedback').textContent=location.href}
};
function download(file,text){
  const a=document.createElement('a');a.download='lattice-'+p.seed+'-'+file;
  a.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
$('json').onclick=()=>download('day-'+current.day+'.json',JSON.stringify({settings:p,...current,events:movie.events.filter(x=>x.day<=current.day)}));
$('csv').onclick=()=>download('series.csv',csv(movie));
$('trials').onclick=()=>download('trials.json',JSON.stringify({settings:p,final:movie.final,paired,progress,raceSettings}));
grow();
