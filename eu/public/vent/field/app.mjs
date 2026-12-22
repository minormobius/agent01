import {consumerUI,bounds} from './shoal-panel.mjs';
import {history as timeline} from './history.mjs';
import {defaults,labels,code,years,names,count} from './field.mjs';
import {reef,colors} from './reef.mjs';
import {chart} from './chart.mjs';
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const clip=(v,a,b)=>Math.max(a,Math.min(v,b));
const num=(n,k=1)=>n.toFixed(k),text=(id,t)=>$(id).textContent=t;
const ids=['seed','plumbing','flow'];
const bundled=window.inlineWorker?URL.createObjectURL(new Blob([window.inlineWorker],{type:'text/javascript'})):null;
const params=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ranges=[['heat','Source heat',.2,1,.01,1],['scale','Mineral deposition',0,3,.05,1],['reach','Transport distance',5,100,1,42],['scour','Spalling frequency',0,3,.1,1]];
const limits={...bounds,seed:[1,999999],flow:[-1,1],plug:[-1,95],when:[0,300]};
$('ranges').innerHTML=ranges.map(([k,label,a,b,d])=>{
 limits[k]=[a,b];
 return '<label for="'+k+'">'+label+'<output id="'+k+'Out"></output></label><input id="'+k+'" type="range" min="'+a+'" max="'+b+'" step="'+d+'">'
}).join('');
const read=(k,lo,hi,v)=>params.has(k)&&Number.isFinite(+params.get(k))?clip(+params.get(k),lo,hi):v;
const config={...defaults};
for(const [k,[a,b]] of Object.entries(limits)){
 const x=read(k,a,b,defaults[k]);config[k]=['seed','flow','plug','when','krill','release'].includes(k)?Math.round(x):x
}
for(const k of ['biology','feedback'])if(params.get(k)==='false')config[k]=false;
if(['independent','sealed'].includes(params.get('plumbing')))config.plumbing=params.get('plumbing');
let year=Math.floor(read('year',0,300,config.krill?Math.min(300,config.release+40):0)),site=Math.floor(read('site',0,95,16));
let layer='reef',tab='field',run,series,worker,playing=false,spin=false,dirty=true,comparing=false;
let web=null;
const grazing=consumerUI(v=>{
 if(!run)return;
 const opt={...run.o,...v};
 const first=opt.krill&&(!run.o.krill||year<opt.release||run.o.release!==opt.release);
 if(first)year=opt.release;
 launch(opt,!!first&&!reduced,false,'grazers',!!first);
},()=>{
 if(!run)return;
 const i=bestPatch();
 if(!web)display('map');
 choose(i,true)
},seek);
function bestPatch(){
 const f=run.frames[year];return f.reduce((k,v,i)=>v.shoal>f[k].shoal?i:k,0)
}
const map=chart($('map'),choose);
const drawHistory=timeline($('map'),(i,y)=>{site=i;seek(y)});
try{web=reef($('gl'),choose)}catch(e){console.info('Map renderer selected',String(e))}
if(window.inlineWorker)$('share').hidden=true;
if(!web){document.querySelector('[data-layer=reef]').hidden=true;layer='map'}
const stamp=(id,p)=>all('[data-'+id+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[id]===p));
function output(k){
 const val=+$(k).value;
 text(k+'Out',k==='heat'?Math.round(100*val)+'% · '+Math.round(4+195*val)+' °C':k==='reach'?val+' m':num(val,2)+'×')
}
function populate(o){
 grazing.populate(o);
 for(const k of ids)$(k).value=o[k];
 $('effect').value=!o.biology?'bare':o.feedback?'active':'passive';
 for(const [k] of ranges){$(k).value=o[k];output(k);$(k).oninput=()=>output(k)}
}
function fit(wide=false){web?.focus(site,wide);dirty=true}
function resize(){
 if(layer==='reef')web.resize();else map.resize();
 dirty=true;if(run)graphs()
}
function display(k){
 if(!web&&k==='reef')k='map';
 $('map').dataset.history=k==='history'?'1':'';layer=k;stamp('layer',k);
 const gl=layer==='reef';
 $('gl').hidden=!gl;$('nav').hidden=!gl;$('map').hidden=gl;$('tag').hidden=true;
 $('locate').hidden=!web;resize();
 if(run){if(gl){web.set(run);web.update(year,site);fit()}else map.set(run);render()}
}
function panel(k){
 tab=k;stamp('tab',k);
 for(const name of ['field','grazers','trial','compare'])$(name).hidden=name!==tab;
 $('scroll').scrollTop=0;
 if(k==='compare'&&run&&!series&&!comparing){comparing=true;worker.postMessage({o:run.o,compare:true})}
 if(run)graphs()
}
function pause(go=false){
 playing=go;text('play',go?'Ⅱ':'');$('play').classList.toggle('paused',!go);$('play').setAttribute('aria-label',go?'Pause':'Play');time0=performance.now()
}
let time0=0,tick0=0;
function fail(message){text('status',message);$('status').hidden=false;pause()}
function launch(o,auto=false,keep=false,open='field',swarm=false){
 pause();$('status').hidden=false;text('status','Solving the fracture network…');
 worker?.terminate();$('scroll').inert=true;series=null;run=null;comparing=false;
 $('comparison').replaceChildren();text('tested','Running the matched experiments…');
 populate(o);panel(open);
 worker=bundled?new Worker(bundled):new Worker(new URL('engine.mjs',import.meta.url),{type:'module'});
 worker.onerror=()=>fail('The solver could not load. Try the standalone HTML file.');
 worker.onmessage=({data})=>{
   if(data.error){fail(data.error);return}
   if(data.series){
     series=data.series;comparing=false;
     text('tested','Seed '+run.o.seed+(run.o.krill?' · with krill':'')+' · 300 years. Same terrain, forcing and introductions. Shared and separate feeds both include active builders. The third run uses shared feeds with passive colonies.'+(run.seal?' All three include your seal.':''));
     $('comparison').innerHTML='<table><thead><tr><th>Run</th><th>Reach</th><th>Returns</th><th>Cover</th></tr></thead><tbody>'+series.map(({label,summary:s},i)=>'<tr><td style="color:'+colors[i]+'">'+label+'</td><td>'+s.ever+'</td><td>'+s.recolonized+'</td><td>'+num(100*s.coverYears/(300*96))+'%</td></tr>').join('')+'</tbody></table>';
     graphs();return
   }
   run=data.history;$('scroll').inert=false;
   if(swarm&&run.sample[year].krill>0)site=bestPatch();
   grazing.summary(run);
   if(layer==='reef'){web.set(run);web.update(year,site);if(!keep)fit()}else map.set(run);
   prepare();render();$('status').hidden=true;if(auto)pause(true);
   if(tab==='compare')panel(tab)
 };
 worker.postMessage({o})
}
function draw(canvas,sets,stacked){
 if(!canvas.clientWidth)return;
 const dpr=Math.min(devicePixelRatio,2),w=canvas.clientWidth,h=canvas.clientHeight;
 const c=canvas.getContext('2d');canvas.width=w*dpr;canvas.height=h*dpr;c.scale(dpr,dpr);
 const x=i=>2+(w-23)*i/years,y=a=>h-19-(h-26)*a/count;
 c.font='10px Plex,monospace';c.fillStyle='#90aeb7';
 for(const b of [0,48,96]){c.fillText(b,w-16,y(b)+4);c.fillRect(1,y(b),w-25,.45)}
 for(const t of [0,100,200,300])c.fillText(t,x(t)-(t?9:1),h-3);
 const sums=Array(301).fill(0);
 sets.forEach((series,j)=>{
   c.strokeStyle=colors[j];c.fillStyle=colors[j]+'a8';c.lineWidth=stacked?.7:1.6;
   c.beginPath();for(let t=0;t<=years;t++)c.lineTo(x(t),y(series[t]+sums[t]));
   c.stroke();
   if(stacked){for(let t=years;t>=0;t--){c.lineTo(x(t),y(sums[t]));sums[t]+=series[t]}c.fill()}
 });
 c.fillStyle='#fffcdf';c.fillRect(x(year),2,1.4,h-18)
}
function graphs(){
 if(tab==='grazers')grazing.show(run,year,site);
 if(tab==='field')draw($('track'),names.map((_,i)=>run.sample.map(v=>v.live[i])),true);
 if(tab==='compare'&&series)draw($('paired'),series.map(v=>v.sample.map(r=>r.occupied)),false)
}
let events=[],returns=[];
$('visit').onclick=()=>{
 year=52;site=49;
 if(web)display('reef');else display('history');
 launch({...defaults},false)
};
const controls=Array.from({length:6},(_,j)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',labels[j]);b.innerHTML=String.fromCharCode(65+j)+'<span></span>';
 b.onclick=()=>{if(!run)return;choose(j*16+run.frames[year].slice(j*16,j*16+16).map(x=>x.cover+x.height/25).reduce((i,x,k,a)=>x>a[i]?k:i,0),true)};
 $('zones').append(b);return b
});
function prepare(){
 $('where').title='Terrain seed '+run.o.seed;
 let n=0;returns=run.sample.map((_,y)=>{n+=run.births.filter(b=>b.y===y&&b.again).length;return n});
 events=run.R.sites.map(({i})=>[
   ...run.births.filter(v=>v.i===i).map(v=>({y:v.y,t:names[v.k]+(v.y?(v.again?' returned':' settled')+' from '+code(v.parent):' introduced')})),
   ...run.deaths.filter(v=>v.i===i).map(v=>({y:v.y,t:names[v.k]+' lost · '+v.cause})),
   ...run.breaks.filter(v=>v.i===i).map(v=>({y:v.y,t:(v.tall?'Tower collapsed':'Mineral shed')+' · '+num(v.waste,0)+' kg'})),
   ...run.o.plug===i?[{y:run.o.when,t:'Outlet sealed by you'}]:[]
 ].sort((a,b)=>a.y-b.y));
 $('site').innerHTML=run.R.sites.map(s=>'<option value="'+s.i+'">'+code(s.i)+' · '+(s.diffuse?'Seep':'Chimney')+'</option>').join('');
 $('undo').hidden=!run.seal;
 if(run.seal){
   const {gain}=run.seal,m=Math.max(...gain),idx=gain.indexOf(m);
   const loss=-gain[run.o.plug];
   text('difference',code(run.o.plug)+' sealed from year '+run.o.when+'. '+num(loss,2)+' g/s blocked. '+(m>.00001?num(100*(loss+run.seal.sum)/loss,1)+'% immediately diverted to other patches. '+code(idx)+' gained the most (+'+num(m,2)+' g/s).':'No other patch gained flow.')+' Final occupancy '+run.summary.atEnd+' vs '+run.seal.end+' without the seal.')
 }else text('difference','Seal a mouth to test how much water its neighbors gain.')
}
function choose(i,dive=false){
 if(!run||i<0)return;
 site=i;render();if(dive&&web){if(layer!=='reef')display('reef');else fit()}
}
function render(){
 if(!run)return;
 const r=run.sample[year],s=run.R.sites[site],a=run.frames[year][site],k=a.strain;
 text('population',r.occupied+' / 96');text('watts',num(r.output/1e6,2)+' MW');text('returns',returns[year]);
 text('date','Year '+year);$('year').value=year;
 names.forEach((_,j)=>text('n'+j,r.live[j]));
 controls.forEach((b,j)=>{b.lastChild.textContent=r.stats[j]+'/16';b.setAttribute('aria-pressed',s.j===j)});
 text('where',labels[s.j]);$('site').value=site;
 text('life',k>=0?names[k]+' · '+a.age+' y':a.ever||s.ruin?'Relict':'Unoccupied');
 $('life').style.color=colors[k]||'#a5bdc0';
 $('readout').innerHTML=[['Water',num(a.t)+' °C'],['Flow',num(a.q)+' g/s'],['Cover',Math.round(100*a.cover)+'%'],['Height',num(a.height)+' m'],['Throat fill',num(a.silt)+' kg'],['Heat',num(a.W/1000)+' kW'],['Krill',Math.round(a.shoal).toLocaleString('en-US')],['Surplus',num(a.food,0)+' g C/y']].map(([l,value])=>'<div>'+l+'<b>'+value+'</b></div>').join('');
 $('parent').hidden=a.parent<0;if(a.parent>=0)text('parent','From '+code(a.parent));
 $('close').disabled=!!run.seal||a.q<.0001;
 $('follow').disabled=!events[site].some(v=>v.y>year);
 const e=events[site].filter(v=>v.y<=year).slice(-7).reverse();
 $('events').innerHTML=e.length?e.map(v=>'<button data-year="'+v.y+'"><span>Y '+v.y+'</span>'+v.t+'</button>').join(''):'<p>No recorded change here yet.</p>';
 text('sceneLabel',layer==='reef'?labels[s.j]+'  /  '+code(site)+'  ·  '+num(a.t,0)+' °C':layer==='map'?(r.krill?'Coral rings · krill':'New settlers · last 4 years'):layer==='history'?'Tap a row to visit a year':run.o.plumbing==='shared'?'Shared fractures':run.o.plumbing==='sealed'?'Sealed rock':'Separate feeders');
 text('size',layer==='reef'?(r.krill?'Krill enlarged':'Seed '+run.o.seed):'600 × 200 m');
 text('tag',code(site)+' · '+(colors[k]?names[k]:num(a.q,1)+' g/s'));
 if(layer==='reef')web.update(year,site);
 dirty=true;graphs()
}
function seek(y){if(!run)return;pause();year=clip(Math.round(y),0,300);render()}
function animate(now){
 requestAnimationFrame(animate);
 if(!run||document.hidden)return;
 if(playing){
   const dt=1000/+$('speed').value,inc=Math.floor((now-time0)/dt);
   if(inc>0){time0+=inc*dt;year=Math.min(300,year+inc);render();if(year===300)pause()}
 }
 if(!dirty&&!(layer==='reef'&&web.dirty)&&(now-tick0<42||layer==='map'||layer==='history'||(reduced&&!playing&&!spin)))return;
 tick0=now;
 if(layer==='reef'){
   const p=web.paint(now*.001,spin),tag=$('tag');
   if(p){tag.hidden=!p.visible||p.y<109||p.x<55||p.x>$('ocean').clientWidth-55;tag.style.left=p.x+'px';tag.style.top=(p.y-22)+'px'}
 }else if(layer==='history')drawHistory(run,year,site);else map.paint(year,site,layer,now*.001);
 dirty=false
}
$('start').onclick=()=>seek(0);$('year').oninput=()=>seek(+$('year').value);
$('play').onclick=()=>{if(year===300)seek(0);pause(!playing)};
$('speed').onchange=()=>time0=performance.now();
$('spin').onclick=()=>{spin=!spin;$('spin').setAttribute('aria-pressed',spin)};
$('fit').onclick=()=>fit(true);$('minus').onclick=()=>web.zoom(-.3);$('plus').onclick=()=>web.zoom(.25);
$('locate').onclick=()=>display('reef');
$('events').onclick=e=>{const b=e.target.closest('button');if(b)seek(+b.dataset.year)};
$('follow').onclick=()=>{const v=events[site]?.find(v=>v.y>year);if(v)seek(v.y)};
$('site').onchange=()=>choose(+$('site').value,layer==='reef');
$('parent').onclick=()=>choose(run.frames[year][site].parent,layer==='reef');
$('close').onclick=()=>{if(run)launch({...run.o,plug:site,when:year},false,true)};
$('undo').onclick=()=>{if(run)launch({...run.o,plug:-1},false,true)};
for(const id of ['track','paired'])$(id).onclick=e=>seek((e.offsetX-2)*300/($(id).clientWidth-23));
all('[data-tab]').forEach(b=>b.onclick=()=>panel(b.dataset.tab));
all('[data-layer]').forEach(b=>b.onclick=()=>display(b.dataset.layer));
function change(reroll){
 const o={...defaults,seed:reroll?Math.floor(Math.random()*999999)+1:clip(Math.floor(+$('seed').value),1,999999),plumbing:$('plumbing').value,flow:+$('flow').value,biology:$('effect').value!=='bare',feedback:$('effect').value==='active'};
 for(const [k] of ranges)o[k]=+$(k).value;
 if(run)for(const k of Object.keys(bounds))o[k]=run.o[k];
 year=0;launch(o,!reduced)
}
$('run').onclick=()=>change(false);$('reset').onclick=()=>{year=0;site=16;launch({...defaults},false)};$('reroll').onclick=()=>change(true);
$("randomize").onclick=()=>change(true);
function modal(id){pause();$(id).showModal()}
$('guide').onclick=()=>modal('methods');$('save').onclick=()=>{if(run)modal('export')};
function download(ext,data){
 const url=URL.createObjectURL(new Blob([data],{type:ext==='json'?'application/json':'text/csv'}));
 const a=document.createElement('a');a.download='Europa-field-'+run.o.seed+'.'+ext;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('json').onclick=()=>download('json',JSON.stringify(run));
$('csv').onclick=()=>{const rows=run.sample.map(({stats,live,...r})=>({...r,...Object.fromEntries(labels.map((s,j)=>[s,stats[j]])),...Object.fromEntries(names.map((s,j)=>[s,live[j]]))}));download('csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(a=>a.join(',')).join('\n'))};
$('share').onclick=async()=>{
 const url=new URL(location.href);url.search=new URLSearchParams({...run.o,year,site,layer});
 try{await navigator.clipboard.writeText(url.href);text('feedback','Copied. The link needs this same page.')}catch{text('feedback',url.href)}
};
new ResizeObserver(resize).observe($('ocean'));
display(['flow','map','history'].includes(params.get('layer'))?params.get('layer'):layer);
launch(config,!reduced&&!params.has('year')&&!config.krill,false,config.krill?'grazers':'field',!!config.krill&&!params.has('site'));requestAnimationFrame(animate);
