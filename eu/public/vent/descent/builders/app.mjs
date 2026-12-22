import {base,founder,traits} from './network.mjs';
import {frame,csv,graph} from './movie.mjs';
import {rules,sites} from './search.mjs';
import gallery from './gallery.mjs';
import {reef} from './reef.mjs';
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q));
const fmt=(x,d=1)=>+x.toFixed(d)+'',pct=x=>fmt(x*100,2)+'%',signed=x=>(x>0?'+':'')+pct(x);
const C=x=>fmt(x.harvest/1000,2),deg=x=>fmt(x)+' °C';
const metric=(label,text,cls='')=>'<div class="entry row"><span>'+label+'</span><b class="'+cls+'">'+text+'</b></div>';
const active=(id,on)=>$(id).setAttribute('aria-pressed',on);
const knobs={
  depth:['Collector depth',...traits.depth,.01,pct,'0% stays at the skin. 100% reaches the hot bore.'],
  taper:['Radius per extension',...traits.taper,.005,signed,'Negative narrows the tip. Positive widens it.'],
  fork:['Fork chance',...traits.fork,.01,pct,'A mature tip can split after four bands.'],
  repair:['Mineral kept locally',...traits.repair,.005,pct,'Hot bands retain extra calcite for insulation.'],
  inlay:['Local growth into bore',...traits.inlay,.01,pct,'The rest thickens the outside wall.'],
  hot:['Inlet temperature',80,210,1,deg],
  feed:['Open hot flow',.02,1.5,.01,x=>fmt(x,2)+' g/s'],
  current:['Crosscurrent',.1,2,.01,x=>fmt(x,2)+'×'],
  ca:['Calcium',1,5,1,x=>x+' mmol/kg'],
  capture:['Mineral capture',0,1.8,.01,x=>fmt(x,2)+'×']
};
const q=new URLSearchParams(location.search);
const num=(k,lo,hi,fallback)=>q.has(k)&&Number.isFinite(+q.get(k))?Math.max(lo,Math.min(+q.get(k),hi)):fallback;
const genome={shift:[-16,16],breadth:[0,1],valve:[0,1],threshold:[16,46],coat:[.15,1.85]};
const imported=Object.fromEntries(Object.entries(genome).map(([k,r])=>[k,num(k,...r,base[k])]));
const origin=Math.floor(num('colony',0,1e8,-1)),gen=Math.floor(num('generation',0,84,0));
const initial={...base,...imported,seed:Math.round(num('seed',1,999999,base.seed))};
const p={...initial,fixed:q.get('fixed')==='1',equal:q.get('equal')==='1',active:q.get('active')!=='0'};
for(const [k,[label,lo,hi,step,format,hint]] of Object.entries(knobs)){
  const box=document.createElement('label');box.className='control';
  box.innerHTML='<span class="row">'+label+'<output id="v-'+k+'"></output></span><input type="range" id="'+k+'" min="'+lo+'" max="'+hi+'" step="'+step+'" aria-label="'+label+'">'+(hint?'<small>'+hint+'</small>':'');
  $(k in traits?'policy':'spring').append(box);
  p[k]=num(k,lo,hi,p[k]);if(k==='ca'||k==='hot')p[k]=Math.round(p[k]);
  $(k).oninput=()=>{p[k]=+$(k).value;sync();schedule(125)}
}
for(const [id,o] of Object.entries(sites))$('site').add(new Option(o.name,id));
$('site').add(new Option('Custom spring','custom',false,false));$('site').lastChild.disabled=true;
if(origin>=0){
  document.body.classList.add('imported');
  $('origin').textContent='C'+origin+' · Generation '+gen+'. Five inherited traits on a fresh 9 mm collar. Construction traits evolve separately.';
}
$('inherited').innerHTML=['Thermal shift','Thermal breadth','Valve strength','Valve threshold','Mineral secretion'].map((label,i)=>{
  const k=Object.keys(founder)[i];
  return metric(label,fmt(p[k],3)+[' °C','','',' °C','×'][i])
}).join('');
let movie,day=base.days,layer='living',tab='build',picked=-1,spin=false,timer,worker,searcher,results,history=[];
let playing=false,then=0,target=day,speed=1,runID=0,searchID=0;
const view=reef($('vent'),i=>{
  if(!movie)return;
  picked=i;if(i>=0)panel('probe');else show()
});
function sync(){
  $('seed').value=p.seed;
  const next=new URL('https://eu.mino.mobi/vent/descent/builders/crowns/');
  next.searchParams.set('case','old');
  for(const k of [...Object.keys(knobs),...Object.keys(founder),'seed','equal'])next.searchParams.set(k,+p[k]);
  next.searchParams.set('turn',-.55);next.searchParams.set('join',.85);
  $('crown').href=next.href;
  $('site').value=Object.keys(sites).find(id=>['hot','ca','feed','current'].every(k=>sites[id][k]===p[k]))||'custom';
  for(const [k,settings] of Object.entries(knobs)){
    $(k).value=p[k];$('v-'+k).textContent=settings[4](p[k]);
    $(k).disabled=k in traits&&(!p.active||(p.fixed&&['fork','taper'].includes(k)))
  }
  active('freeze',p.fixed);active('bare',!p.active);
  $('freeze').disabled=!p.active;
  $('equal').checked=p.equal;$('equal').disabled=p.fixed||!p.active;
  if(!window.inlineWorker){
    const url=new URL(location.href);url.search='';
    for(const k of [...Object.keys(knobs),...Object.keys(founder),'seed','fixed','active','equal']){
      if(p[k]!==base[k])url.searchParams.set(k,+p[k])
    }
    if(origin>=0){url.searchParams.set('colony',origin);url.searchParams.set('generation',gen)}
    window.history.replaceState(null,'',url)
  }
}
function panel(name){
  tab=name;
  for(const b of all('nav button')){
    const on=b.dataset.tab===tab;
    b.setAttribute('aria-pressed',on);$(b.dataset.tab).hidden=!on
  }
  const side=document.querySelector('aside');
  if(side.scrollTop>0||side.clientHeight<450)side.scrollTop=document.querySelector('.intro').offsetHeight;
  if(movie)show()
}
for(const b of all('nav button'))b.onclick=()=>panel(b.dataset.tab);
for(const b of all('[data-view]'))b.onclick=()=>{
  layer=b.dataset.view;
  for(const el of all('[data-view]'))el.setAttribute('aria-pressed',el===b);
  if(movie)show()
};
$('fit').onclick=()=>view.fit();
$('spin').onclick=()=>{spin=!spin;view.spin(spin);active('spin',spin)};
function inspect({bands,totals:t},id){
  const s=bands[id],live=s.carbon>0;
  const info=s.born?'Grew on day '+fmt(s.born,2):'Starter collar';
  $('state').textContent=info+' · '+(s.death?'Died on day '+fmt(s.death,2):live?'Living':'Bare mineral');
  if($('piece').options.length!==bands.length){
    $('piece').replaceChildren(...bands.map(({i})=>new Option('Band '+(i+1),i)))
  }
  $('piece').value=id;
  const select=i=>{picked=i;show()};
  $('piece').onchange=()=>select(+$('piece').value);
  $('parent').disabled=s.parent<0;
  $('parent').onclick=()=>select(s.parent);
  $('kids').replaceChildren(...s.kids.map(i=>{
    const b=document.createElement('button');b.className='soft';b.textContent=(i+1)+' →';b.onclick=()=>select(i);return b
  }));
  const r=64*s.r/s.R,f=64*(s.r/s.R)**p.depth;
  const circle=(radius,fill,stroke,dash='')=>'<circle cx="72" cy="72" r="'+radius+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.8" stroke-dasharray="'+dash+'"/>';
  $('cut').innerHTML='<svg viewBox="0 0 144 144" role="img" aria-label="Cross section showing the hot bore, collector and skin">'+
    circle(64,'#665c48',live?'#92f2cc':'#aaa')+circle(r,'#a54025','#ffa85b')+(live?circle(f,'none','#fbe88d','5 3'):'')+'</svg><div>'+
    [['Bore in',s.inlet,'#ffa85b'],...(live?[['Collector',s.collect,'#fbe88d']]:[]),[live?'Skin':'Surface',s.T,'#92f2cc'],['Ocean',4,'#83d3ef']].map(([l,v,c])=>'<span class="temp" style="color:'+c+'">'+l+'<b>'+deg(v)+'</b></span>').join('')+'</div>';
  $('measure').innerHTML=metric('Bore radius',fmt(s.r,2)+' mm')+metric('Wall thickness',fmt(s.R-s.r,2)+' mm')+
    metric('Flow through band',fmt(s.flow,5)+' g/s')+metric('Outlet',deg(s.out))+metric('Heat transferred',fmt(s.power,3)+' W')+
    metric('Chemical power',fmt(s.work*1000,3)+' mW')+metric('Calcite change, last step',fmt(s.delta,3)+' mg/day');
  $('balance').innerHTML=metric('Total tube length',t.length+' mm')+metric('Hot flow',fmt(t.flow,4)+' g/s')+
    metric('Heat arriving',fmt(t.budget,2)+' W')+metric('Heat transferred',fmt(t.heat,2)+' W')+metric('Heat leaving with water',fmt(t.exhaust,2)+' W')+
    metric('Heat transferred to date',pct(t.used))+metric('Mineral in wall',fmt(t.stone/1000,3)+' g')+metric('Calcite awaiting growth',fmt(t.bank)+' mg')+
    metric('Living area',fmt(t.skin/100,2)+' cm²')+metric('Net O₂ to date',fmt(t.oxygen/1000,2)+' g')
}
function show(reset=false){
  const data=frame(movie,day),t=data.totals;
  if(picked>=t.rings)picked=-1;
  const id=tab==='probe'?(picked<0?t.rings-1:picked):-1;
  view.update(data,layer,id,reset);
  $('day').value=day;$('now').textContent=day;
  $('key').innerHTML=layer==='living'?'<i></i> Tissue <i class="dot"></i> Discharge &nbsp; · &nbsp; Tap to inspect':
    (layer==='heat'?'Skin':'Bore inlet')+' &nbsp; 4 <span class="bar"></span> '+(layer==='heat'?'79':'199')+' °C';
  for(const [k,v] of Object.entries({height:fmt(t.height),forks:t.forks,tips:t.tips,surplus:C(t)}))$(k).textContent=v;
  const intro=!p.active?'Sterile control.':p.fixed?'Extension disabled.':t.first?'First extension on day '+fmt(t.first,2)+'.':'The starter collar is 9 mm tall.';
  $('history').textContent=intro+' '+t.living+' of '+t.rings+' bands alive. '+pct(t.used)+' of incoming heat transferred to date.'+
    (t.blocked?' '+t.blocked+(t.blocked===1?' tip':' tips')+' blocked by neighbors.':'')+(t.capped?' Growth reached the 384-band limit.':'');
  if(tab==='probe')inspect(data,id)
}
function play(on){
  playing=on;
  $('play').textContent=playing?'Ⅱ':'▶︎';$('play').setAttribute('aria-label',playing?'Pause':'Play growth');
  if(on){
    if(day===p.days){day=0;show(true)}
    target=day;then=performance.now()
  }
}
function animate(now){
  if(playing&&now-then>=50){
    target+=Math.min(360,now-then)*.04*speed;then=now;
    day=Math.min(p.days,Math.floor(target));show();
    if(day===p.days)play(false)
  }
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
$('start').onclick=()=>{play(false);day=0;show(true)};
$('play').onclick=()=>play(!playing);
$('day').oninput=()=>{play(false);day=+$('day').value;show()};
$('speed').onclick=()=>{speed=speed===4?.25:speed*2;$('speed').textContent=speed+'×'};
$('reset').onclick=()=>{Object.assign(p,initial);sync();schedule()};
$('seed').onchange=()=>{p.seed=Math.max(1,Math.min(Math.round(+$('seed').value)||1,999999));sync();schedule()};
$('shuffle').onclick=()=>{p.seed=1+Math.floor(999999*Math.random());sync();schedule()};
$('site').onchange=()=>{Object.assign(p,sites[$('site').value]);sync();schedule()};
$('equal').onchange=()=>{p.equal=$('equal').checked;sync();schedule()};
$('bare').onclick=()=>{p.active=!p.active;sync();schedule()};
$('freeze').onclick=()=>{p.fixed=!p.fixed;sync();schedule()};
$('guide').onclick=()=>$('help').showModal();
$('save').onclick=()=>{$('feedback').textContent='';$('downloads').showModal()};
$('share').hidden=!!window.inlineWorker;
$('share').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);$('feedback').textContent='Link copied.'}
  catch{$('feedback').textContent=location.href}
};
function download(filename,text){
  const a=document.createElement('a');a.download='europa-'+p.seed+'-'+filename;
  a.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
$('json').onclick=()=>download('day-'+day+'.json',JSON.stringify(graph(movie,day)));
$('csv').onclick=()=>download('budgets.csv',csv(movie));
$('results').onclick=()=>download('trials.json',JSON.stringify({settings:p,design:movie.frames.at(-1).totals,results,history,searchBase,trial}));
function apply(genes,retain=false){
  Object.assign(p,{active:true,fixed:false},genes);
  delete p.label;sync();schedule(0,retain)
}
function compare(){
  const entries=gallery[$('site').value];
  $('gallery').hidden=!entries;
  $('winners').replaceChildren(...(entries||[]).map(({genes,mean},i)=>{
    const b=document.createElement('button');
    b.className='soft';b.textContent='Grow '+['A','B','C'][i]+' →';
    b.title='Mean with founder physiology over 20 seeds · '+mean+' mmol';
    b.onclick=()=>apply(genes);return b
  }));
  const a=movie.frames.at(-1).totals;
  const dif=(label,b)=>{
    const d=a.harvest?b.harvest/a.harvest-1:null;
    return metric(label,d===null?C(b)+' mmol':signed(d),d===null?'':d<0?'down':'up')
  };
  $('testInfo').textContent='Day 720 · '+C(a)+' mmol spare C. '+(a.harvest?'Each change runs separately.':'Showing absolute yields.');
  $('deltas').innerHTML=dif('+20% hot water',results.moreFeed)+dif('+20% mineral capture',results.moreMineral)+dif('Collector at skin',results.skin);
  const list=[{...a,id:'here'},...results.rankings].sort((a,b)=>b.harvest-a.harvest);
  $('ranks').replaceChildren(...list.map(x=>{
    const b=document.createElement('button');
    b.className='rank';b.disabled=x.id==='here';
    b.innerHTML='<span class="row">'+(rules[x.id]?.label||'Your design')+'<b>'+C(x)+' mmol</b></span><span class="track"><i style="width:'+100*x.harvest/(list[0].harvest||1)+'%"></i></span>';
    b.onclick=()=>apply(rules[x.id]);return b
  }));
  $('caution').textContent=([...list,results.moreFeed,results.moreMineral,results.skin].some(x=>x.capped)?'A run hit the 384-band limit. ':'')+'One seed. Growth plans keep your collector and local mineral settings. Each daughter starts at '+(p.equal?'70.71':'81')+'% of the planned radius, subject to size limits.'
}
let trial,chosen,training=false,searchBase;
function selectRound(i){
  chosen=history[i][0];
  const x=chosen.genes;
  [...$('rounds').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  $('verdict').textContent='Generation '+(i+1)+' · '+fmt(chosen.score/1000)+' mmol in training. Radius '+signed(x.taper)+', fork '+pct(x.fork)+', depth '+pct(x.depth)+'. '+
    (training?'Evolving…':i===history.length-1&&trial?'On your seed, '+C(trial)+' mmol versus '+C(searchBase.output)+' for your starting design. ':'')+
    (history.flat().some(x=>x.capped)||trial?.capped?'Size limit reached. ':'')+(chosen.packets?'':'No viable offspring.');
  $('adopt').hidden=training;
}
const blob=window.inlineWorker?URL.createObjectURL(new Blob([window.inlineWorker],{type:'text/javascript'})):null;
function compute(search,receive,fail){
  const w=blob?new Worker(blob):new Worker('worker.mjs',{type:'module'});
  w.onerror=e=>fail(e.message||'Unable to load the simulation.');
  w.onmessage=({data})=>data.type==='error'?fail(data.message):receive(data);
  w.postMessage({search,p});return w
}
function stopSearch(){
  searchID++;searcher?.terminate();training=false;$('evolve').textContent='Evolve';
}
$('evolve').onclick=()=>{
  if(training){stopSearch();$('evolution').hidden=true;return}
  searchBase={settings:{...p},output:movie.frames.at(-1).totals};training=true;$('evolution').hidden=false;$('evolve').textContent='Stop';$('adopt').hidden=true;
  history=[];trial=null;$('rounds').replaceChildren();$('verdict').textContent='Growing ten designs…';
  const id=++searchID;
  searcher=compute(true,data=>{
    if(id!==searchID)return;
    if(data.type==='progress'){
      const i=history.length;
      history.push(data.batch);
      const b=document.createElement('button');b.textContent=i+1;b.title='Generation '+(i+1);b.onclick=()=>selectRound(i);
      $('rounds').append(b);
      const top=Math.max(1,...history.map(x=>x[0].score));
      [...$('rounds').children].forEach((el,k)=>el.style.height=18+45*history[k][0].score/top+'px');
      selectRound(i)
    }else{
      stopSearch();trial=data.trial;
      if(history.length)selectRound(history.length-1)
    }
  },msg=>{if(id===searchID){stopSearch();$('verdict').textContent=msg}})
};
$('adopt').onclick=()=>apply(chosen.genes,true);
function schedule(wait=0,retain=false){
  clearTimeout(timer);worker?.terminate();play(false);stopSearch();
  const id=++runID;
  if(!retain){history=[];trial=null;searchBase=null;$('evolution').hidden=true}
  results=null;movie=null;day=p.days;picked=-1;
  $('adopt').disabled=true;$('evolve').disabled=true;
  $('status').hidden=false;$('status').textContent='Growing a chimney…';
  $('gallery').hidden=true;
  $('testInfo').textContent='Calculating paired trials…';$('deltas').replaceChildren();$('ranks').replaceChildren();$('caution').textContent='';
  for(const k of ['start','play','day','save','results'])$(k).disabled=true;
  timer=setTimeout(()=>{
    worker=compute(false,data=>{
      if(id!==runID)return;
      if(data.type==='growth'){
        movie=data.movie;show(true);$('adopt').disabled=false;
        for(const k of ['start','play','day','save'])$(k).disabled=false;
        $('status').hidden=true;$('evolve').disabled=false
      }else{
        results=data;compare();$('results').disabled=false;worker.terminate()
      }
    },msg=>{
      if(id!==runID)return;
      $('status').hidden=false;$('status').textContent=msg;$('testInfo').textContent='Trial interrupted.'
    })
  },wait)
}
sync();schedule();
