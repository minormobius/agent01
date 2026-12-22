import {keys,reefKeys,defaults,cases,colors,vents,traits,palette,unpack,layout,lineage,asCSV,toNewick,color,formatId,format,temp} from './lineage.mjs';
import {svgTree,specimen,pen,art} from './art.mjs';
import {viewport} from './viewport.mjs';
import {life} from './life.mjs';
import results from './results.mjs';
const $=id=>document.getElementById(id);
const q=new URL(location.href).searchParams;
const bounded=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const param=(name,def,lo,hi)=>q.has(name)&&Number.isFinite(+q.get(name))?bounded(+q.get(name),lo,hi):def;
const seed=Math.round(param('seed',976,1,999999));
let key=Object.hasOwn(cases,q.get('case'))?q.get('case'):'diverse';
const preset=(name,seed)=>Object.fromEntries(Object.keys(defaults).map(k=>[k,k==='seed'?seed:(cases[name]?.[k]??defaults[k])]));
let cfg=preset(key,seed);
if(q.get('case')==='custom'){
  key='custom';
  for(const k of ['blind','uniform','pulse'])cfg[k]=Math.round(param(k,0,0,1));
  cfg.mutation=param('mutation',.24,0,.6);cfg.migration=param('migration',.025,0,1);cfg.days=Math.round(param('days',16,8,24));
}
let mode='shift',all=q.get('all')==='1',g=84,scene,data,env,node=null,focus=false,tab='vents';
let playing=false,handle,speed=1,serial=0,worker,busy=false,historyKey='';
const view=viewport($('tree'),$('tooltip'),choose);
const checked=(b,on)=>b.setAttribute('aria-pressed',String(on));
const signed=(v,d=1)=>(v>0?'+':'')+format(v,d);
for(const [k,v] of Object.entries(cases))$('treatment').add(new Option(v.title,k));
const custom=new Option('Custom','custom');custom.disabled=true;$('treatment').add(custom);
for(const [k,[label]] of Object.entries(traits))$('color').add(new Option(label,k));
$('color').add(new Option('Vent','vent'));$('color').add(new Option('Founding family','family'));
if(Array.from($('color').options).some(o=>o.value===q.get('trait')))mode=q.get('trait');
$('color').value=mode;
function legend(){
  const e=$('legend');
  if(mode==='vent'){
    e.innerHTML=vents.map((v,i)=>'<span style="color:'+colors[i]+'">● '+v+'</span>').join(' ');return
  }
  if(mode==='family'){e.textContent='One color per founding settler';return}
  const [label,lo,hi,unit]=traits[mode];
  e.innerHTML=label+'<div class="ramp" style="background:linear-gradient(90deg,'+palette.filter((_,i)=>!(i%32)).join(',')+')"></div><div class="row"><span>'+lo+unit+'</span><span>'+hi+unit+'</span></div>';
}
function redraw(){
  if(!scene)return;
  view.render(data,scene,mode,node,focus);
  checked($('trace'),focus);
  $('trace').textContent=focus?'Show full tree':'Isolate family';
}
function showTab(name,jump=true){
  tab=name;
  for(const b of document.querySelectorAll('[data-tab]'))checked(b,b.dataset.tab===tab);
  for(const el of document.querySelectorAll('.pane'))el.hidden=el.id!==tab;
  if(jump)$('panel').scrollTop=$('panel').clientHeight<570||focus?document.querySelector('.intro').offsetHeight:0;
  if(name==='colony'&&!node&&scene){node=largest(scene.rings[g])||data.nodes[0];redraw()}
  updatePane()
}
function largest(items){return items.reduce((a,b)=>!a||b.modules>a.modules?b:a,null)}
const means=(arr,field)=>arr.length?arr.reduce((s,n)=>s+n[field],0)/arr.length:null;
const stats=(items,i)=>items.filter(n=>n.vent===i&&n.modules>0);
function portrait(canvas,n,size){
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');ctx.translate(size/2,size/2);
  specimen(ctx,cfg.blind?data.nodes[0]:n,color(n,'shift'),size/144);
}
function updateVents(){
  const box=$('habitats');box.replaceChildren();
  $('families').replaceChildren();
  $('cousins').hidden=key!=='diverse'||cfg.seed!==976||g!==84;
  if(!g){
    box.innerHTML='<p>One founder occupies the nursery. It will fund the first wave of settlers.</p>';
    $('trend').hidden=true;return;
  }
  $('trend').hidden=false;
  for(let i=0;i<6;i++){
    const group=stats(scene.rings[g],i),n=largest(group);
    const b=document.createElement('button');b.className='vent';
    const hot=temp({vent:i,generation:g},cfg),shift=means(group,'shift');
    const hue=n?color({generation:1,shift}):'#7b9697';
    b.disabled=!n;
    b.innerHTML='<canvas></canvas><b style="color:'+colors[i]+'">'+vents[i]+'</b><span>'+hot+' °C</span><div class="track"><i style="background:'+hue+';left:'+Math.min(50,50+shift*3.125)+'%;width:'+Math.abs(shift)*3.125+'%"></i></div><span style="color:'+hue+'">'+(n?signed(shift)+'°':'—')+'</span>';
    if(n){
      b.title='Inspect '+formatId(n)+' · '+group.length+' living colonies in vent '+vents[i];
      portrait(b.querySelector('canvas'),n,110);b.onclick=()=>choose(n)
    }
    box.appendChild(b)
  }
  trend();
  groups($('families'),scene.rings[1].filter(a=>a.tips).sort((a,b)=>b.tips-a.tips),'Founding families')
}
function groups(box,clades,title){
  box.replaceChildren();
  if(!clades.length)return;
  box.innerHTML='<div class="row head"><span>'+title+'</span><span>Living descendants</span></div>';
  for(const n of clades){
    const counts=Array(6).fill(0),todo=[n];
    while(todo.length){
      const z=todo.pop();
      if(z.generation===g){if(z.modules)counts[z.vent]++}
      else todo.push(...z.kids.filter(k=>k.tips));
    }
    const b=document.createElement('button');b.className='clade';
    b.innerHTML='<b>'+formatId(n)+'</b><div>'+counts.map((num,i)=>num?'<span style="color:'+colors[i]+'">'+vents[i]+' '+num+'</span>':'').join('')+'</div><span>'+n.tips+' →</span>';
    b.onclick=()=>isolate(n);box.appendChild(b)
  }
}
function isolate(n){choose(n);focus=true;redraw()}
$('inspect').onclick=()=>isolate(data.nodes[2169]);
function trend(){
  if(!data||!g||tab!=='vents')return;
  const canvas=$('spark'),w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w)return;
  canvas.width=2*w;canvas.height=2*h;
  const c=canvas.getContext('2d');c.scale(2,2);
  const x=j=>3+(w-10)*j/cfg.cycles,y=z=>h/2-z*(h-12)/32;
  c.fillStyle='#42595e';c.fillRect(0,y(0),w,.8);
  if(cfg.pulse)c.fillRect(x(42),0,.8,h);
  const last=[];
  for(const i of [0,5]){
    c.beginPath();c.moveTo(x(0),y(0));
    let prev=true,z;
    for(let j=1;j<=g;j++){
      z=means(stats(data.levels[j]||[],i),'shift');
      if(z!==null)c[prev?'lineTo':'moveTo'](x(j),y(z));prev=z!==null
    }
    last.push(z);c.strokeStyle=colors[i];c.lineWidth=1.8;c.stroke();
    if(prev){c.beginPath();c.arc(x(g),y(z),3,0,2*Math.PI);c.fillStyle=colors[i];c.fill()}
  }
  $('gap').textContent=last.includes(null)?'—':'F − A  '+signed(last[1]-last[0])+' °C';
}
new ResizeObserver(trend).observe($('spark'));
function choose(n){
  follow=false;
  play(false);node=n;focus=false;
  if(n)showTab('colony');else showTab('vents');
  redraw();
}
function describe(){
  if(!node)return;
  const a=node,par=data.nodes[a.parent],here=a.generation;
  $('colName').textContent=formatId(a);
  const organism=cfg.blind?data.nodes[0]:a;
  const construction=new URLSearchParams({colony:a.id,generation:here,seed:cfg.seed});
  for(const k of Object.keys(traits))construction.set(k,organism[k]);
  $('buildWith').href='https://eu.mino.mobi/vent/descent/builders/?'+construction;
  $('colMeta').textContent=(a.vent<0?'Nursery':'Vent '+vents[a.vent])+' · Gen '+here+' · Patch '+a.patch;
  portrait($('glyph'),a,290);
  $('parent').disabled=!par;$('sibling').disabled=!par||par.kids.length<2;
  $('daughter').disabled=!a.kids.length||here===g;
  $('parent').onclick=()=>choose(par);
  $('sibling').onclick=()=>choose(par.kids[(par.kids.indexOf(a)+1)%par.kids.length]);
  $('daughter').onclick=()=>choose(a.kids.reduce((best,n)=>!best||n.tips>best.tips?n:best,null));
  groups($('splits'),here<g?a.kids.filter(n=>n.tips):[],'Daughters');
  const facts={'Living modules at turnover':a.modules,'Carbon packets made':format(a.packets),'Daughters settled':here===g?'Unsampled':a.kids.length,'Living tips on this branch':a.tips,'Mean tissue temperature':format(a.temp)+' °C','O₂ exported':format(a.oxygen,2)+' mg','Calcite deposited':format(a.calcite,2)+' mg'};
  $('facts').innerHTML=Object.entries(facts).map(([k,v])=>'<div class="row"><span>'+k+'</span><span>'+v+'</span></div>').join('');
  $('traits').innerHTML=Object.entries(traits).map(([k,[name,,,unit]])=>{
    const d=par?a[k]-par[k]:0;
    return '<div class="row"><span>'+name+'</span><span>'+format(a[k],2)+unit+'<small>'+(Math.abs(d)>.000001?signed(d,2):'·')+'</small></span></div>'
  }).join('');
  const path=$('path');path.replaceChildren();
  for(const z of lineage(a,data).reverse()){
    const b=document.createElement('button');
    b.style.background=color(z,mode);b.title=formatId(z)+' · G'+z.generation;b.setAttribute('aria-label',b.title);b.onclick=()=>choose(z);path.appendChild(b)
  }
  $('illustration').textContent=cfg.blind?'All portraits keep the founder anatomy in this control. Color tracks the inherited trait.':'Illustration only. The crown shows breadth and valve traits. The ribs show mineral investment.';
}
function updatePane(){if(!data)return;if(tab==='vents')updateVents();else if(tab==='colony')describe()}
function draw(t){
  if(!data)return;
  g=bounded(Math.round(t),0,data.levels.length-1);
  if(node&&node.generation>g)node=lineage(node,data).find(n=>n.generation===g);
  scene=layout(data,g,all);
  $('gen').textContent=g;$('time').value=g;
  $('births').textContent=format(scene.end+1);$('tips').textContent=scene.tips;
  $('founders').textContent=g?scene.clades:'—';
  checked($('canopy'),!all);checked($('whole'),all);
  redraw();updatePane();clock()
}
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let living=q.get('view')==='life'||(q.get('view')!=='tree'&&!q.has('id')&&!q.has('g'));
let site=Math.round(param('vent',0,0,5)),player,looping=false,follow=false;
let available=0,waiting=null,route=null;
function thumbnail(){
  if(!living||!data||available===0)return;
  const ctx=$('mini').querySelector('canvas').getContext('2d');
  const w=ctx.canvas.width;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,w);
  ctx.translate(w/2,w/2);ctx.scale(w/1000,w/1000);ctx.lineCap='round';
  art(pen(ctx),data,layout(data,available),mode,route?.[g],!!route);
  ctx.globalAlpha=1;
  if(g>0&&g<available){
    const r=data.levels[g]?.[0]?.radius;
    if(r){ctx.strokeStyle='#fff6c6';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke()}
  }
  $('mini').hidden=false;
  $('mini').querySelector('span').textContent='Tree · G'+available+' ↗'
}
function clock(){
  $('time').max=available;
  $('time').value=g;
  $('prev').disabled=!data||!g;
  $('next').disabled=!data||g>=available;
  $('play').disabled=$('time').disabled=!data||!!waiting;
  $('toTree').disabled=$('toLife').disabled=!data;
  $('time').setAttribute('aria-valuetext','Generation '+g+' of 84');
}
function setMode(live){
  living=live;
  document.body.classList.toggle('living',living);
  checked($('toTree'),!living);checked($('toLife'),living);
  $('panel').scrollTop=0;
}
function openTree(t,selected=-1,highlight=false){
  play(false);waiting=null;follow=false;route=null;setMode(false);
  node=data.nodes[selected]??null;focus=highlight&&!!node;
  view.reset();draw(t);showTab(node?'colony':'vents',false);clock();
}
function openWall(t,step=-1,watch=null){
  follow=false;waiting=null;
  if(!living)setMode(true);
  if(!player)player=life(compiled,{
    pause:()=>play(false),
    inspect:id=>openTree(g,id,true),
    changeSite:v=>{
      if(v<0)return;
      const running=playing;
      play(false);site=v;route=null;
      if(available||g)openWall(g||1,g?player.step:-1);
      else waiting={target:1,step:-1,auto:running};
      if(running&&!waiting)play(true)
    }
  });
  g=bounded(t,0,available);node=null;focus=false;
  if(route&&g>=route.length)route=null;
  if(route)watch=route[g];
  $('tracking').hidden=!route;
  if(route)$('relative').textContent=formatId(watch)+' → '+formatId(route.at(-1));
  if(watch&&watch.vent>=0)site=watch.vent;
  const end=player.begin(cfg,g,site,data.levels[g]||[],watch);
  player.seek(bounded(step,-1,end));
  $('gen').textContent=g;clock();thumbnail()
}
function jump(t){
  if(!data)return;
  follow=false;waiting=null;play(false);
  if(living)openWall(t);
  else draw(t)
}
function play(on){
  clearTimeout(handle);playing=on;
  $('play').textContent=on?'❚❚':'▶';$('play').setAttribute('aria-label',on?'Pause':'Play');
  if(!on)return;
  if(!living&&g===84){node=null;focus=false;showTab('vents');draw(0)}
  if(living&&player.step===player.end&&(g===84||route&&g===route.length-1)&&!looping)openWall(0);
  function next(){
    if(!playing)return;
    if(document.hidden){handle=setTimeout(next,200);return}
    if(!living){
      if(g<available)draw(g+1);
      if(g===84)return play(false)
    }else if(player.step<player.end)player.seek(player.step+1);
    else if(looping)player.seek(-1);
    else if(g===84||route&&g===route.length-1)return play(false);
    else if(g<available)openWall(g+1);
    schedule()
  }
  function schedule(){
    const delay=!living?230:player.step===-1?950:player.step===0?550:player.step===player.end?1200:65;
    handle=setTimeout(next,delay/speed)
  }
  schedule()
}
$('toLife').onclick=()=>{if(!living){play(false);openWall(node?.generation??g,-1,node);play(motion)}};
$('toTree').onclick=()=>{if(!living)return;openTree(available);follow=busy};
$('mini').onclick=()=>{openTree(available,route?.[g]?.id,true);follow=busy};
$('atGen').onclick=()=>openTree(g,route?.[g]?.id,true);
$('followLine').onclick=()=>{
  if(!node)return;
  play(false);route=lineage(node,data).reverse();looping=false;checked($('loop'),false);
  openWall(0);play(true)
};
$('leave').onclick=()=>{route=null;openWall(g,player.step)};
$('again').onclick=()=>{run(key,cfg);$('panel').scrollTop=0};
$('studies').onclick=()=>{openTree(available);showTab('study')};
$('watch').onclick=()=>{if(node){play(false);openWall(node.generation,0,node);play(true)}};
$('play').onclick=()=>{follow=false;play(!playing)};
$('prev').onclick=()=>jump(g-1);$('next').onclick=()=>jump(g+1);
$('speed').onclick=()=>{speed=({1:2,2:4,4:8,8:1})[speed];$('speed').textContent=speed+'×'};
$('loop').onclick=()=>{looping=!looping;checked($('loop'),looping)};
$('day').oninput=()=>{if(player){play(false);player.seek(+$('day').value)}};
$('resetDay').onclick=()=>{if(player){play(false);player.seek(-1);play(true)}};
$('time').oninput=()=>jump(+$('time').value);
$('in').onclick=()=>view.zoom(1.5);$('out').onclick=()=>view.zoom(1/1.5);$('center').onclick=()=>view.reset();
$('color').onchange=e=>{mode=e.target.value;legend();redraw();updatePane()};
$('canopy').onclick=()=>{all=false;draw(g)};$('whole').onclick=()=>{all=true;draw(g)};
$('exit').onclick=()=>choose(null);$('root').onclick=()=>choose(data.nodes[0]);
$('trace').onclick=()=>{focus=!focus;redraw()};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{follow=false;showTab(b.dataset.tab)};
$('tree').onkeydown=e=>{
  if(!data)return;
  if(e.key==='Escape'){choose(null);return}
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();
  if(!node)return choose(largest(scene.rings[g]));
  if(e.key==='ArrowLeft'&&node.id)choose(data.nodes[node.parent]);
  else if(e.key==='ArrowRight'&&node.kids.length&&node.generation<g)choose(node.kids[0]);
  else if(['ArrowUp','ArrowDown'].includes(e.key)){
    const r=scene.rings[node.generation];choose(r[(r.indexOf(node)+r.length+(e.key==='ArrowUp'?-1:1))%r.length])
  }
};
function presetControls(){
  $('treatment').value=key;$('seed').value=cfg.seed;
  $('description').textContent=cases[key]?.caption||('Mutation '+format(cfg.mutation*100)+'% · Dispersal '+format(cfg.migration*100)+'% · '+cfg.days+' days');
}
function progress(visible,msg=''){
  $('wait').hidden=!visible;$('wait').textContent=msg;
  $('export').disabled=busy||!data;
  $('progress').hidden=!busy||visible;
  $('progress').textContent='Computing locally · generation '+available+' / 84';
  clock()
}
function stop(){
  if(worker){worker.terminate();URL.revokeObjectURL(worker.objectURL);worker=null}
}
async function asset(name){
  if(window.archive)return Uint8Array.from(atob(window.archive[name]),ch=>ch.charCodeAt(0)).buffer;
  const res=await fetch(name);if(!res.ok)throw Error('Missing resource '+name);return res.arrayBuffer()
}
let compiled,source;
async function run(name,newSettings,target=living?0:84,pick=-1,highlight=false,step=-1,auto=motion,track=-1){
  stop();play(false);const id=++serial;
  key=name;cfg=newSettings;busy=true;available=0;follow=false;route=null;
  $('mini').hidden=true;
  document.querySelector('main').inert=true;
  data=scene=env=node=null;focus=false;g=0;
  waiting={target,step,auto,pick,highlight,track};
  presetControls();progress(true,'Starting local simulation…');
  view.reset();
  function fail(e){
    if(id!==serial)return;
    stop();busy=false;play(false);data=null;document.querySelector('main').inert=false;
    progress(true,e.message||'Simulation unavailable. Choose another history.');console.error(e)
  }
  function receive({rows,env:raw,g:gen,done,message}){
    if(id!==serial)return;
    if(message)return fail(Error(message));
    try{
      data=unpack(rows);env=raw;available=gen;
      // Empty seasons still have abiotic heat and mineral fields.
      while(data.levels.length<=gen)data.levels.push([]);
      if(node)node=data.nodes[node.id]??null;
      if(done){busy=false;stop();historyKey=cfg.seed+'-'+key}
      if(waiting&&(!living||gen>=waiting.target&&(waiting.track<0||waiting.track==null||data.nodes[waiting.track]||done))){
        const initial=waiting;waiting=null;
        if(living){
          if(initial.track>=0&&data.nodes[initial.track])route=lineage(data.nodes[initial.track],data).reverse();
          openWall(initial.target,initial.step);
          if(initial.auto)play(true)
        }else{
          openTree(Math.min(gen,initial.target));
          if(gen<initial.target)follow=initial;
          else if(initial.pick>=0)openTree(initial.target,initial.pick,initial.highlight);
        }
      }else if(!living){
        if(follow){
          const request=follow===true?{target:84}:follow;
          if(gen>=request.target)openTree(request.target,request.pick,request.highlight);
          else draw(gen)
        }else draw(g);
      }
      if(living&&!waiting&&gen>0)thumbnail();
      document.querySelector('main').inert=!!waiting;
      progress(!!waiting,'Computing generation '+gen+' / '+waiting?.target+'…');
    }catch(e){fail(e)}
  }
  try{
    const [module,script]=await Promise.all([compiled??asset('descent.wasm').then(b=>WebAssembly.compile(b)),source??asset('simulate.mjs')]);
    if(id!==serial)return;
    compiled=module;source=script;
    const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
    worker=new Worker(url);worker.objectURL=url;worker.onmessage=e=>receive(e.data);worker.onerror=fail;
    worker.postMessage({config:cfg,module});
  }catch(e){fail(e)}
}
$('treatment').onchange=e=>run(e.target.value,preset(e.target.value,cfg.seed));
$('seed').onchange=e=>run(key,{...cfg,seed:bounded(Math.round(+e.target.value||976),1,999999)});
$('reroll').onclick=()=>run(key,{...cfg,seed:1+Math.floor(Math.random()*999999)});
for(const name of Object.keys(cases)){
  const values=results[name];
  const b=document.createElement('button');b.innerHTML=cases[name].title+values.map((v,i)=>'<div class="result"><span>'+(i?'Hot':'Cold')+'</span><i><b style="width:'+v*100+'%"></b></i><span>'+format(v*100)+'%</span></div>').join('');
  b.onclick=()=>{run(name,preset(name,cfg.seed));$('panel').scrollTo(0,0)};
  $('outcomes').appendChild(b)
}
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const b=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close()
  }
}
function exhibit(name,seed,id){
  $('panel').scrollTop=0;run(name,preset(name,seed),84,id,true);
}
$('familyCase').onclick=()=>exhibit('diverse',976,2169);
$('rescueCase').onclick=()=>exhibit('reversal',32652,4801);
$('methods').onclick=()=>{play(false);$('guide').showModal()};
function fill(p){
  for(const k of ['mutation','migration','days']){
    $(k).value=p[k];
    $(k).oninput=()=>$(k).previousElementSibling.querySelector('output').textContent=k==='days'?$(k).value:format(100*$(k).value)+'%';
    $(k).oninput()
  }
  for(const k of ['blind','uniform','pulse'])$(k).checked=!!p[k];
  $('pulse').disabled=$('uniform').checked;
}
$('uniform').onchange=()=>{if($('uniform').checked)$('pulse').checked=false;$('pulse').disabled=$('uniform').checked};
$('edit').onclick=()=>{play(false);fill(cfg);$('controls').showModal()};
$('restore').onclick=()=>fill(defaults);
$('knobs').onsubmit=e=>{
  e.preventDefault();
  const p={...cfg};
  for(const k of ['mutation','migration','days'])p[k]=+$(k).value;
  for(const k of ['blind','uniform','pulse'])p[k]=+$(k).checked;
  const named=Object.keys(cases).find(k=>Object.entries(preset(k,p.seed)).every(([name,val])=>p[name]===val));
  $('controls').close();run(named||'custom',p);
};
function download(content,ext,mime='text/plain'){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:mime}));a.download='europa-'+historyKey+'-g'+g+'-'+ext;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function reefs(){
  const rows=[];
  for(let i=0;i<env.length/reefKeys.length;i++)if(i===0||i>=6)rows.push(Object.fromEntries(reefKeys.map((k,j)=>[k,i===0&&j===1?-1:env[i*reefKeys.length+j]])));
  return rows
}
$('export').onclick=()=>{
  play(false);
  if(living)scene=layout(data,g,all);
  $('downloads').showModal();$('survivors').disabled=!scene.tips;
  $('share').textContent='Copy replay link'
};
$('newick').onclick=()=>download(toNewick(data.nodes[0],g),'all.nwk');
$('survivors').onclick=()=>download(toNewick(data.nodes[0],g,true),'survivors.nwk');
$('svg').onclick=()=>download(svgTree(data,scene,mode,(cases[key]?.title||'Custom')+'  /  Seed '+cfg.seed),'tree.svg','image/svg+xml');
$('csv').onclick=()=>download(asCSV(data.nodes.slice(0,scene.end+1).map(n=>n.generation===g?{...n,children:0}:n)),'colonies.csv','text/csv');
$('environment').onclick=()=>download(asCSV(reefs().filter(r=>r.generation<=g),reefKeys),'vents.csv','text/csv');
$('save').onclick=()=>download(JSON.stringify({model:'europa-descent-1',settings:cfg,columns:keys,colonies:data.nodes.map(n=>keys.map(k=>n[k])),reefs:reefs()}),'history.json','application/json');
$('share').hidden=!!window.archive||location.protocol==='file:';
$('share').onclick=async()=>{
  const u=new URL(location.href);u.search=new URLSearchParams({case:key,seed:cfg.seed,trait:mode,g,all:+all,view:living?'life':'tree',...(living?{vent:site,step:player.step,...(route?{track:route.at(-1).id}:{})}:{}),...(key==='custom'?cfg:{}),...(node?{id:node.id,focus:+focus}:{})});u.hash='';
  try{await navigator.clipboard.writeText(u.href);$('share').textContent='Link copied'}catch{prompt('Copy this replay link',u.href)}
};
setMode(living);legend();
run(key,cfg,Math.round(param('g',living?0:84,0,84)),Math.round(param('id',-1,-1,13000)),q.get('focus')==='1',Math.round(param('step',-1,-1,128)),motion&&!q.has('step'),Math.round(param('track',-1,-1,13000)));
