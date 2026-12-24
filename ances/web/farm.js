import {field,brightness,litFor,cast,fish,catchAlga,capacity,reap,tend} from './crop.js';
import {illustration} from './illustration.js';
import {ring,listen} from './audio.js';
const $=id=>document.getElementById(id);
const letters=[
 'Nell came out so bright that the midwife could count her ribs through the egg.',
 'Pale Sun has my sister’s eyes. She blinks in her sleep and the whole row folds shut.',
 'Dawn can light all three rows alone. A carpenter has already come to measure her.'
];

export function nightFarm({tide,state,begin,checkpoint,clearInput,change,finish,refreshPause,visitPip}){
 const d=$('farm'),canvas=$('acre'),keys=new Set();
 let draw=null,net=null,shine=false,notice='',expires=0,art=0,previous=0,lastSave=0;
 let f=field();
 function stop(){
  shine=false;keys.clear();$('shine').classList.remove('lit');
 }
 function active(){
  const {mode}=state();
  return mode!=='end'&&mode!=='title';
 }
 function showNote(s){$('farmNote').textContent=s}
 function progress(){
  $('age').textContent=net?'Drag the net  ·  ←  →':'Grandmother  ·  lived 41 tides  ·  lit '+litFor(f)+' more';
  $('farmLight').textContent=Math.floor(state().bank)+' light';
  $('crop').style.width=100*Math.max(0,f.growth)+'%';
  const text=net?(f.time<expires?notice:net.clog?'Snagged':''):
   f.growth===1?'Ready to cut':f.growth>=0?'Growing · '+Math.floor(f.growth*100)+'%':'';
  if($('farmStatus').textContent!==text)$('farmStatus').textContent=text;
  if(shine&&state().bank<=0){light(false);$('shine').disabled=true}
 }
 function update(){
  const {mode,home,bank}=state(),ended=mode==='end',ripe=f.growth===1,growing=f.growth>=0&&!ripe;
  progress();
  $('seed').textContent=f.seed+'/3 chains';
  $('broods').textContent=f.broods+'/3 broods fed';
  $('broods').title='Inherited brightness +'+32*f.broods+'%';
  $('farmProgress').hidden=!growing||!!net;
  $('shine').hidden=!!net||!growing||ended;
  $('shine').disabled=bank<=0;
  $('takeToPip').hidden=!!net||!ripe||ended||!state().meal;
  $('takeToPip').disabled=!home;
  $('feed').hidden=!!net||!ripe||ended||f.broods===3;
  $('press').hidden=!!net||!ripe||ended;
  $('press').textContent=home?(bank>=100?'Oil pouch full':'Press oil +'+Math.ceil(Math.min(24,100-bank))):'Press oil at home';
  $('press').disabled=!home||bank>=100;
  $('stay').hidden=ended||!!net||f.broods<3||!home;
  $('cast').hidden=!net&&!capacity(f)&&!ended;
  $('cast').textContent=ended?'Start another swim →':net?'← Back to the bed':f.growth<0?'Fish the stream →':'Fish ahead →';
  canvas.classList.toggle('casting',!!net);
  const desc=net?'Move the basket beneath green chains. Avoid orange shells.':'Grandmother’s glowing shell above a bed of living algae';
  canvas.setAttribute('aria-label',desc);
  let title,story,tip;
  if(ended){
   title='The next tide';
   story='The farm stays in the family. The next swimmer inherits the crop and every light you left behind.';
   tip='Begin another swim to tend the bed.';
  }else if(net){
   title='The drift net';
   story='The whale swallowed a whole summer. We fish the green out of what’s left.';
   tip='Slide or tap under the green chains. Orange shells snag the net. Catch '+(3-f.seed)+' more '+(f.seed===2?'chain':'chains')+(f.growth<0?' to plant.':' for the next crop.');
  }else if(ripe){
   title='First cutting';
   if(f.broods||f.oil)title='The harvest';
   story=f.broods<3?'The brightest hatchlings get the beds nearest the lamps. When they can swim, they take a shift lighting the next crop.':'Three broods can light this field. My sister leaves a place beside them for me.';
   tip=(f.broods<3?'Feed a brood for 32% more growing light, or press up to 24 light for yourself. ':'Press the crop for oil or stay to tend the farm. ')+(!home?'Return to town for oil or to stay.':'');
   if(state().meal)tip=home?'Pip is waiting for this bed. Take it to her uncut for the family fare, or keep the harvest for yourself.':'Pip is waiting. Bring the crop home uncut for the family fare.';
  }else if(growing){
   title='Under her ribs';
   story='There is food in the brown water. The algae take it in. Under Grandmother’s lights the green comes back.';
   tip='The bed grows while you swim or fish. Hold to shine for 2 light a second. '+(f.broods?'Family glow +'+32*f.broods+'%.':'');
  }else{
   title='Grandmother’s farm';
   story='We sleep in her jaw. Her light organs hang over the field. My sister feeds them scraps. They still dim when she sings.';
   tip='Net three chains of undigested algae to plant a bed. '+(f.broods===3?'The three broods are fed. '+(home?'You can stay here now.':'Come home to stay as keeper.'):f.broods?'Family glow +'+32*f.broods+'%.':'The crop can feed the brood or fuel your swim.');
  }
  $('farmTitle').textContent=title;$('farmStory').textContent=story;$('farmTip').textContent=tip;
 }
 function commit(){
  if(active())checkpoint();
  lastSave=f.time;update();
 }
 function play(){
  if(!active())begin();
  listen(state().audio);
 }
 function open(){
  if(d.open)return;
  if($('atlas').open)$('atlas').close();
  if($('book').open)$('book').close();
  clearInput();stop();net=null;notice='';expires=0;showNote(active()&&f.broods?letters[f.broods-1]:'');
  draw??=illustration(canvas);
  previous=performance.now();
  d.showModal();d.scrollTop=0;commit();
  draw(art,f,brightness(f,tide),net);
 }
 function close(){
  if(!d.open)return;
  stop();net=null;commit();d.close();
  if(location.hash==='#farm')history.replaceState(null,'',location.pathname+location.search);
  if(state().mode==='pause')refreshPause();
  listen(state().mode==='play'&&state().audio);
 }
 d.oncancel=e=>{e.preventDefault();close()};
 $('farmClose').onclick=close;
 $('farmBtn').onclick=$('farmHud').onclick=open;
 $('cast').onclick=()=>{
  const ended=state().mode==='end';
  play();stop();showNote('');
  if(!ended)net=net?null:cast();
  notice='';expires=0;commit();d.scrollTop=0;
 };
 function serve(choice){
  const {home,bank}=state();
  if(net||!active()||(choice==='oil'&&!home))return;
  const gain=reap(f,choice,bank);
  if(gain===null)return;
  change(gain);stop();ring(2);
  showNote(choice==='oil'?'My sister slips '+Math.ceil(gain)+' light under my tongue. “If anybody asks, the harvest was poor.”':letters[f.broods-1]);
  commit();
 }
 $('takeToPip').onclick=()=>{close();visitPip()};
 $('feed').onclick=()=>serve('brood');$('press').onclick=()=>serve('oil');
 $('stay').onclick=()=>{
  if(f.broods!==3||!state().home||!active())return;
  if(!confirm('Take the keeper’s watch and end this swim in Ancestown? The farm will pass to the next swimmer.'))return;
  close();finish();
 };
 function light(on){
  shine=on&&!$('shine').hidden&&!$('shine').disabled;
  $('shine').classList.toggle('lit',shine);
 }
 $('shine').onpointerdown=e=>{$('shine').setPointerCapture(e.pointerId);light(true)};
 $('shine').onlostpointercapture=()=>light(false);
 $('shine').oncontextmenu=e=>e.preventDefault();
 function move(e){
  if(!net)return;
  const r=canvas.getBoundingClientRect();net.aim=(e.clientX-r.left)/r.width;
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e)};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)||e.pointerType==='mouse')move(e)};
 d.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){e.preventDefault();keys.add(e.code)}
  if(!e.repeat&&e.code==='KeyT'){e.stopPropagation();close()}
  if(!net&&e.code==='Space'&&!$('shine').hidden){e.preventDefault();light(true)}
 };
 d.onkeyup=e=>{keys.delete(e.code);if(e.code==='Space')light(false)};
 addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{
  if(!d.open)return;
  previous=performance.now();stop();
  if(document.hidden)commit();
 });
 function advance(dt){
  const ripe=f.growth===1;
  const spent=tend(f,tide,dt,shine,state().bank);
  if(spent)change(-spent);
  if(!ripe&&f.growth===1){light(false);ring(2);commit()}
  if(net){
   const steer=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
   const hit=fish(net,f.time,dt,tide,steer);
   if(hit==='alga'){
    const sowing=f.growth<0;catchAlga(f);ring(0);
    notice='Caught · '+f.seed+' / 3';expires=f.time+.68;
    if(f.growth>=0&&(sowing||!capacity(f))){
     net=null;stop();
     if(!sowing)showNote('Three chains in reserve. The next bed will seed itself.');
    }
    commit();
   }else if(hit==='shell'){ring(1);notice='Snagged';expires=f.time+.82}
  }
 }
 function frame(ms){
  if(document.hidden)return;
  const dt=Math.min(.12,Math.max(0,(ms-previous)/1000));previous=ms;art+=dt;
  if(active()){
   for(let rest=dt;rest>0;rest-=1/90)advance(Math.min(1/90,rest));
   if(f.time-lastSave>=5)commit();
  }
  if(Math.floor(10*art)!==Math.floor(10*(art-dt)))progress();
  draw(art,f,brightness(f,tide,Number(shine)),net);
 }
 function swim(dt){
  const ready=f.growth===1;tend(f,tide,dt);
  return !ready&&f.growth===1;
 }
 function link(){if(location.hash==='#farm')open();else if(d.open)close()}
 addEventListener('hashchange',link);
 return {link,get data(){return f},restore:v=>{f=v||field()},frame,swim};
}
