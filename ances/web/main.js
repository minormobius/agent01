import * as T from 'three';
import terrain from './tide.wasm';
import heart from './heart.wasm';
import {motion} from './motion.cjs';
import {buildBody} from './flesh.js';
import {V,krill,town,parish,bridgeFarm,feelers,lantern,swimClock,gift,R} from './world.js';
const $=id=>document.getElementById(id);
import {ledger} from './ledger.js';
import {neighbourhood} from './town.js';
import {kin,lights,startingLight,fee,pickComb} from './neighbours.js';
import {nightFarm} from './farm.js';
import farmPage from './farm.html';
document.body.insertAdjacentHTML('beforeend',farmPage);
ledger();
const loadModule=wasm=>new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(wasm),c=>c.charCodeAt(0)))).exports;
const tide=motion(loadModule(terrain),loadModule(heart));
const scene=new T.Scene(),cam=new T.PerspectiveCamera(73,innerWidth/innerHeight,.021,64);
const renderer=new T.WebGLRenderer({canvas:$('window'),antialias:false,alpha:false,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
renderer.setSize(innerWidth,innerHeight,false);
scene.background=new T.Color(0x240811);scene.fog=new T.FogExp2(0x390715,.067);
scene.add(cam);
const u=buildBody(scene,tide.clearance,tide.pressure);
const {neighbors,solids,playerLight,guideLight}=town(scene,tide.clearance);
import {ocean} from './sea.js';
const sea=ocean(scene);
const farmView=bridgeFarm(scene);
const arms=feelers(cam);
const boat=krill(scene,V(-.83,-.18,4.85),1);
const district=parish(scene,boat,kin);
const pos=V(0,.05,7.85),vel=V();
cam.position.copy(pos);playerLight.position.copy(pos);guideLight.position.copy(boat.position);
const food=[[-1,-.7,-8],[-3,-.55,-16.3],[4,1,-17],[-7,.5,-25],[7,1.7,-24],[-11,-3,-28],[10,-.1,-32],[-1,2,-34],[3,.4,-37],[7,3,-44],[-4,-1,-47],[.35,.5,-54]].map(x=>gift(scene,V(...x)));
import {atlas} from './atlas.js';
import {archive} from './archive.js';
import {location as place,route,stations,lamps} from './navigation.js';
import {listen,ring,sound} from './audio.js';
const PI=Math.PI,{sin,cos,exp}=Math,clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),mix=(a,b,f)=>a+(b-a)*f;
const motes=new Float32Array(2304*3);
for(let i=0;i<motes.length;i++)motes[i]=32*R()-16;
const plankton=new T.BufferGeometry(),attr=new T.BufferAttribute(motes,3);
plankton.setAttribute('position',attr);
const dust=new T.Points(plankton,new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying float f;varying float seed;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 seed=fract(72.147*float(gl_VertexID));
 f=(1.-smoothstep(6.,14.,length(p.xyz)))*smoothstep(.08,1.,-p.z);
 gl_Position=projectionMatrix*p;gl_PointSize=clamp((8.+13.*seed)/-p.z,1.,22.);
 }`,fragmentShader:`varying float f;varying float seed;
 void main(){vec2 p=gl_PointCoord*2.-1.;float a=max(0.,1.-dot(p,p));gl_FragColor=vec4(mix(vec3(.4,.96,.95),vec3(1.,.56,.23),seed),a*a*.65*f);}`
}));dust.frustumCulled=false;scene.add(dust);
const keys=new Set(),stick={x:0,y:0};
let sim=0,menuTime=0,mode='title',audio=true,yaw=0,pitch=0,bank=72,harvest=0,paid=false,braced=false,until=-1,flare=0,hit=0,previous=performance.now(),kickReady=0,guideDist=0;
let debt=0,answer=0,endTime=0,readingUntil=0,keeper=false;
let lastArea='',flag=new Set(),drag=null,joy=null,story='',follow=false;
let quality=1,cheap=0;
const beacons=lamps.map(l=>lantern(scene,stations[l.at]));
let found=new Set(),visited=new Set([0]),target=-1,lastSave=0,record=0;
const guide=()=>route(pos,target<0?20:lamps[target].at);
const price=()=>36-found.size*6+debt;
const aim=V(),heading=V(0,0,-1),back=V(),dir=V(),grad=V(),current=V();
function checkpoint(){
 if(mode==='title')return;
 lastSave=sim;
 saves.write({version:1,saved:Date.now(),pos:pos.toArray(),vel:vel.toArray(),sim,yaw,pitch,light:bank,debt,
  cooldown:Math.max(0,kickReady-sim),paid,follow,eaten:food.flatMap((m,i)=>m.visible?[]:[i]),
  lamps:[...found],visited:[...visited],target,flags:[...flag],record,
  farm:{...farm.data},house:{...village.data},ending:mode==='end'?(keeper?'keeper':answer?'signal':'alone'):null});
}
function restore(v){
 reset();farm.restore(v.farm);village.restore(v.house);
 pos.fromArray(v.pos);vel.fromArray(v.vel);sim=lastSave=v.sim;yaw=v.yaw;pitch=v.pitch;
 bank=v.light;debt=v.debt;kickReady=sim+v.cooldown;paid=v.paid;follow=v.follow&&paid;record=v.record;
 flag=new Set(v.flags);found=new Set(v.lamps);visited=new Set(v.visited);target=found.has(v.target)?-1:v.target;
 for(let i of v.eaten)food[i].visible=false;
 harvest=v.eaten.length;
 for(let i of found)beacons[i].visible=false;
 if(v.ending==='keeper'){
  visual(sim,0);stay(true);
 }else if(v.ending){
  answer=v.ending==='signal';endTime=0;
  panel('end','Last crossing · '+found.size+' / 4 lamps',answer?'The first star':'The open sea',
   (answer?'They saw the light.':'I left the others in the dark.')+' '+((record&3)===3?'I have seen the sea twice.':'Another tide is coming.'),'Swim again');
 }else{
  mode='pause';visual(sim,0);
  savedPanel();
 }
}
function savedPanel(){
  panel('pause','Ancestown · saved swim',place(pos),Math.floor(bank)+' light · '+debt+' due · '+found.size+' of 4 lamps recovered. '+(target>=0?'We’re looking for '+lamps[target].name+'.':'The salt vent is still open.'),'Resume');
}
function reset(){
 keeper=false;readingUntil=0;found.clear();visited=new Set([0]);target=-1;lastSave=0;current.set(0,0,0);
 for(let m of beacons)m.visible=true;
 debt=0;pos.set(0,.05,7.85);heading.set(0,0,-1);vel.set(0,0,0);sim=0;yaw=0;pitch=0;bank=startingLight(village.data);harvest=0;paid=false;until=-1;hit=0;flare=0;kickReady=0;lastArea='';flag.clear();follow=false;
 food.forEach(m=>m.visible=true);boat.position.set(-.83,-.18,4.85);
}
function tip(s,n=4){story=s;until=sim+n;$('words').textContent=s}
function once(k,s,n){if(!flag.has(k)){tip(s,n);flag.add(k)}}
function clearInput(){keys.clear();joy=null;drag=null;stick.x=stick.y=0;$('thumb').style.transform=''}
function begin(){
 if(mode==='end'||mode==='title'){
  const pin=mode==='title'?target:-1;
  reset();target=pin;tip('Four miners went missing. Their lamps still burn in the blind cuts. Look at the map.',6);
 }
 mode='play';$('menu').hidden=true;$('hud').hidden=false;$('pause').hidden=false;
 $('start').blur();clearInput();listen(audio);previous=performance.now();checkpoint();
}
function panel(state,tag,name,body,action){
 mode=state;clearInput();$('hud').hidden=true;$('menu').hidden=false;$('pause').hidden=true;
 $('label').textContent=tag;$('title').textContent=name;$('story').textContent=body;$('start').innerHTML=action+' <span>→</span>';
 $('controls').hidden=state==='end';listen(false);$('start').focus({preventScroll:true})
}
function pause(){
 if(mode==='pause')return begin();
 if(mode!=='play')return;
 checkpoint();panel('pause','A breath between tides',place(pos),'Gold droplets feed your light. A tail kick costs eight. When the water draws back, a contraction is coming. Brace to let it pass. '+(paid?'Tap F to face Pip. You still have to swim.':'Pip sells passage advice back in Ancestown. Follow the blue water at the last fork.'),'Resume')
}
function borrow(){
 if(mode!=='play'||debt||pos.z< -4)return;
 const advance=Math.min(28,Math.floor(100-bank+.9999));
 if(advance<1)return;
 debt=advance+8;bank=Math.min(100,bank+advance);ring(2);checkpoint();
 tip('They measure me for a roof. If I leave, I owe '+debt+' light. My sister stands surety.',5);
}
function stay(restoring=false){
 keeper=true;record|=4;answer=false;endTime=0;
 panel('end','Three broods fed · Keeper of the lamps','The long day',
  'They give me a hook and my grandmother’s name. I go up among the lamps to take my first watch. From down in the field, a little one asks if I am alive. '+(debt?'The clerk has marked a rafter for my shell. My sister is free.':'I flash twice for yes.')+(village.data.promise===2?' Miri hangs our second bowl beside the first. I kept my word.':''),'Swim again');
 if(!restoring)checkpoint();
}
function promiseKept(signal){
 if(village.data.promise===1)return signal?' Miri has kept the window clear.':' I promised Miri a star.';
 if(village.data.promise===2)return ' I told Miri I would stay. Tonight she will have to take down the extra hook.';
 return '';
}
function end(signal){
 if(signal&&bank<price())return;
 record|=signal?2:1;
 endTime=0;answer=signal;
 const due=debt?bank<debt?' My sister will have to work off the last '+Math.ceil(debt-bank)+' lights.':' I have bought back my shell. My sister is free.':'';
 bank=Math.max(0,bank-debt);
 const cost=price()-debt;
 if(signal)bank-=cost;
 panel('end',Math.round(sim)+' seconds   /   '+harvest+' droplets   /   '+Math.floor(bank)+' light left',signal?'The first star':'The open sea',(signal?
 (found.size===4?'Ada, Molt, Rill and Veer. I light them in the order their mothers taught me. Four mothers answer from the dark.':'I spend '+cost+' lights on a single long flash down the cut. A pinprick answers. Then another. The old ones will have to invent a word for the sky.'):
 'The water goes on in every direction. For the first time in my life, I cannot feel a heartbeat. I keep my lamp covered until I can no longer see the whale.')+due+promiseKept(signal),'Swim again');checkpoint()
}
function hire(){
 if(mode!=='play'&&mode!=='pause')return;
 if(pos.z< -56.8){end(true);return}
 if(pos.z< -4||paid)return;
 const fare=fee(village.data);
 if(bank<fare){tip('Pip needs '+fare+' light. Take a gold droplet and come back.');return}
 bank-=fare;paid=true;ring(2);checkpoint();tip('“Keep me between your feelers. When the flesh draws in, brace.”',4);
}
function kick(){
 if(mode!=='play'||sim<kickReady)return;
 if(pos.z< -56.8){end(false);return}
 if(bank<8){tip('Too dim to kick. Swim slowly while your light returns.',1.8);return}
 vel.addScaledVector(heading,10.7);kickReady=sim+.65;flare=1;bank=tide.light(bank,0,8,0);ring(1)
}
function toggleAudio(){
 audio=!audio;listen(mode==='play'&&audio);$('muted').style.display=audio?'none':'block';$('audio').setAttribute('aria-pressed',String(audio));
}
$('pledge').onclick=borrow;$('audio').onclick=toggleAudio;$('start').onclick=begin;$('pause').onclick=pause;$('prompt').onclick=hire;
addEventListener('keydown',e=>{
 if($('book').open||$('atlas').open||$('farm').open||$('borough').open)return;
 if(e.code==='KeyC'&&!e.repeat){village.open(mode==='play'?nearby:null);return}
 if(e.code==='KeyT'&&!e.repeat){$('farmBtn').click();return}
 if(e.code==='KeyG'&&!e.repeat){$('mapBtn').click();return}
 if(e.code==='KeyM'&&!e.repeat)toggleAudio();
 if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat)pause();
 if(mode!=='play'){if(e.code==='Enter'&&e.target===document.body)begin();return}
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
 keys.add(e.code);
 if(e.repeat)return;
 if(e.code==='KeyB')borrow();if(e.code==='Space')kick();if(e.code==='KeyE')hire();
 if(e.code==='KeyF'&&paid)follow=!follow;
 if(e.code.startsWith('Arrow'))follow=false;
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{if(mode==='play'&&!$('atlas').open&&!$('farm').open&&!$('borough').open)pause()});
addEventListener('pagehide',()=>{if((mode==='play'&&!$('atlas').open)||(mode==='pause'&&$('farm').open))checkpoint()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&!$('atlas').open&&!$('farm').open&&!$('borough').open)pause()});
const canvas=$('window');
canvas.onpointerdown=e=>{if(mode==='play'){canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId};follow=false}};
canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 yaw+=(e.clientX-drag.x)*2.45/innerHeight;pitch=clamp(pitch-(e.clientY-drag.y)*2.16/innerHeight,-1.41,1.41);drag.x=e.clientX;drag.y=e.clientY;
};
canvas.onlostpointercapture=()=>drag=null;
function pad(e){
 if(joy!==e.pointerId)return;
 const b=$('pad').getBoundingClientRect(),x=e.clientX-b.left-b.width*.5,y=e.clientY-b.top-b.height*.5;
 const m=Math.max(32,Math.hypot(x,y));stick.x=x/m;stick.y=y/m;
 $('thumb').style.transform='translate('+(stick.x*30)+'px,'+(stick.y*30)+'px)';
}
$('pad').onpointerdown=e=>{joy=e.pointerId;$('pad').setPointerCapture(joy);pad(e)};
$('pad').onpointermove=pad;$('pad').onlostpointercapture=()=>{joy=null;stick.x=stick.y=0;$('thumb').style.transform=''};
for(let [id,k] of [['brake','ShiftLeft'],['up','KeyR'],['down','KeyQ']]){
 let b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(k)};
 b.onlostpointercapture=()=>keys.delete(k);
}
$('kick').onpointerdown=kick;
$('pilotBtn').onclick=()=>{follow=!follow};
const f=(x,y,z)=>tide.clearance(x,y,z);
function walls(){
 const clearance=tide.required(pos.z,tide.pressure(sim,pos.z));
 for(let j=0;j<4;j++){
  const {x,y,z}=pos,h=.04,d=f(x,y,z);
  if(d>=clearance)break;
  grad.set(f(x+h,y,z)-f(x-h,y,z),f(x,y+h,z)-f(x,y-h,z),f(x,y,z+h)-f(x,y,z-h)).normalize();
  if(grad.lengthSq()<.05){pos.copy(back);vel.multiplyScalar(0);break}
  const s=vel.dot(grad);
  pos.addScaledVector(grad,Math.min(.39,(clearance-d)*.76));
  if(s<0){vel.addScaledVector(grad,-s*1.08);hit=Math.max(hit,Math.min(.65,-s*.08))}
 }
 if(f(pos.x,pos.y,pos.z)<.15){pos.copy(back);vel.multiplyScalar(.12)}
 if(pos.z>-8){
  for(let [p,r] of solids){
   const d=pos.distanceTo(p);
   if(d<r+.19){
    grad.copy(pos).sub(p).normalize();pos.addScaledVector(grad,r+.19-d);
    vel.addScaledVector(grad,-Math.min(0,vel.dot(grad)));
   }
  }
 }
}
function step(dt){
 sim+=dt;
 if(farm.swim(dt)){ring(2);tip('A green flash from home. The crop is ripe.',3);checkpoint()}
 const k=x=>Number(keys.has(x));
 if(follow&&paid){
  const p=guide().p.sub(pos).normalize(),goal=Math.atan2(p.x,-p.z),turn=goal-yaw;
  yaw+=Math.atan2(sin(turn),cos(turn))*Math.min(1,dt*5);
  pitch=mix(pitch,Math.asin(p.y),Math.min(1,dt*5));
 }
 yaw+=1.48*(k('ArrowRight')-k('ArrowLeft'))*dt;pitch=clamp(pitch+1.27*(k('ArrowUp')-k('ArrowDown'))*dt,-1.43,1.43);
 heading.set(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch));
 const move=k('KeyW')-k('KeyS')-stick.y,side=k('KeyD')-k('KeyA')+stick.x;
 aim.copy(heading).multiplyScalar(move);aim.x+=side*cos(yaw);aim.z+=side*sin(yaw);
 aim.y+=k('KeyR')-k('KeyQ');aim.clampLength(0,1);
 braced=k('ShiftLeft')||k('ShiftRight');
 if(pos.z< -56.8)current.set(0,0,0);
 else tide.currents(sim,pos.x,pos.y,pos.z,current);
 for(let i=0;i<3;i++){
  vel.setComponent(i,tide.velocity(vel.getComponent(i),current.getComponent(i),aim.getComponent(i),braced,dt));
 }
 back.copy(pos);pos.addScaledVector(vel,dt);walls();
 bank=tide.light(bank,0,0,dt);hit*=exp(-dt*4);flare*=exp(-dt*3.);
 if(pos.distanceToSquared(district.comb.position)<2.25&&pickComb(village.data)){
  readingUntil=sim+5;tip('Sedge’s comb. A green thread still caught in it. Turn back to town.',5);ring(2);checkpoint();
 }
 for(let m of food){
  if(m.visible&&pos.distanceTo(m.position)<1.47&&bank<99.9){
    m.visible=false;let old=bank;bank=tide.light(bank,27,0,0);harvest++;ring(0);
    if(sim>=readingUntil)tip('Whale fat.  +'+Math.round(bank-old)+' light',1.75);
  }
 }
 for(let i=0;i<stations.length;i++){
  if(!visited.has(i)&&pos.distanceToSquared(stations[i])<10)visited.add(i);
 }
 for(let i=0;i<beacons.length;i++){
  if(!found.has(i)&&pos.distanceToSquared(beacons[i].position)<2.56){
   beacons[i].visible=false;found.add(i);ring(2);
   if(target===i)target=-1;
   readingUntil=sim+5;tip(lamps[i].line+'  Signal −6 light.',6);
   checkpoint();
  }
 }
 if(paid){
   const q=guide();guideDist=q.remain;
   boat.position.copy(q.p);boat.position.y+=.17*sin(sim*2.1);
   dir.copy(boat.position).sub(pos).normalize();
   boat.quaternion.setFromUnitVectors(V(1,0,0),dir);
   boat.rotateY(.37*sin(sim*4.4));boat.rotateZ(.07*sin(sim*1.7));
 }
 if(pos.z< -56.8&&bank<price())once('under','I need '+price()+' light to signal home. I can still go alone.',3);
 if(pos.z< -57.32){pos.z=-57.32;vel.z=Math.max(0,vel.z)}
 if(pos.z< -56.8&&move>=0&&!side){
   pos.x*=1.-dt*2;pos.y+=(1.-pos.y)*dt*2;
 }
}
let nearby=null;
function findCaller(){
 const label=$('hail');label.hidden=true;nearby=null;
 if(pos.z< -4)return;
 let best=Infinity;
 function mark(point,key,caption,color){
  const q=point.clone().project(cam);
  if(q.z<0||q.z>=1||Math.abs(q.x)>.92||q.y<-.4||q.y>.68)return;
  const score=q.x*q.x+q.y*q.y+.0015*pos.distanceToSquared(point);
  if(score>=best)return;
  best=score;nearby=key;
  label.style.left=clamp((1+q.x)*innerWidth*.5,66,innerWidth-66)+'px';
  label.style.top=clamp((1-q.y)*innerHeight*.5-15,innerHeight<510?134:164,innerHeight*.57)+'px';
  label.textContent=caption;label.style.color=color;label.hidden=false;
 }
 district.residents.forEach(({m},i)=>{
  if(i===2&&paid)return;
  mark(m.position,i,'Talk · '+kin[i].name,kin[i].color);
 });
 mark(district.chapel.position.clone().add(V(0,.36,.28)),'temple','Temple','#ffda94');
}
$('hail').onclick=()=>village.open(nearby);
function text(){
 const p=place(pos),risk=tide.pressure(sim,pos.z),phase=tide.phase(sim,pos.z),safe=pos.z> -4;
 if(p!==lastArea){
  $('place').textContent=p;lastArea=p;
  const line={
  'The windward teeth':'Every tooth here has a name. We tie the newest ones on the outside.',
  'The cleft':'Two cuts. Both taste of iron. The gold beads are fat. I can eat those.',
  'The suture':'I used to think the whale was all there was.',
  'The gullet mine':'My father worked this face until the flesh grew back over him.',
  'The second throat':'Cold water, somewhere on the left.',
  'Widow’s pocket':'The miners left a meal for whoever finds this dead end.',
  'The false dawn':'No way through. I have to turn around.',
  'The blind sac':'The salt is weaker here. Back to the fork.',
  'The pilgrim cut':'I need '+price()+' light to settle up and signal home.',
  'The salt vent':'I can see something on the other side. It has no walls.'};
  if(line[p]&&!(sim<readingUntil))once(p,line[p],3.7);
 }
 const vent=pos.z< -56.8;
 $('farmHud').textContent=farm.data.growth===1?'Harvest':farm.data.growth<0?'Farm':'Farm '+Math.floor(100*farm.data.growth)+'%';
 $('task').textContent=vent?'Signal home or swim out alone.':target>=0?'Find '+lamps[target].name+(paid&&guideDist?' · '+Math.ceil(guideDist)+' lengths':' · '+lamps[target].cut):safe?'Find the vent · '+found.size+'/4 lamps':paid?'Pip · '+Math.ceil(guideDist)+' lengths to sea':'Find the vent · '+found.size+'/4 lamps';
 if(!vent&&target<0&&village.data.comb===1)$('task').textContent=safe?'Find the violet comb beyond the arch.':pos.z< -9?'Turn back to the teeth for the comb.':'Touch the violet comb.';
 if(village.data.comb===2&&!vent&&target<0)$('task').textContent=safe?'Town · Return the comb to Sedge.':'Bring the comb back to town.';
 findCaller();
 const advance=Math.min(28,Math.floor(100-bank+.9999));
 $('pledge').hidden=!safe||debt>0||advance<1;
 $('pledge').textContent='B · Pledge shell +'+advance+' · owe '+(advance+8);
 $('debt').textContent=debt?' / '+debt+' due':'';
 const prompt=$('prompt');prompt.hidden=!(safe&&!paid||vent);
 prompt.textContent=vent?(bank>=price()?'E · Signal home · '+price()+' light':'Need '+price()+' light · Find more fat'):'E · Hire Pip for '+fee(village.data)+' light';
 $('balance').textContent=String(Math.floor(bank));
 $('fuel').style.width=bank+'%';$('current').style.width=Math.min(100,5+Math.abs(current.z)*11.3)+'%';
 $('stress').textContent=vent?'Still water':safe?'In the lee':braced?'Braced':risk>.4?'Contraction':phase>7.35&&phase<10.6?'Drawback · brace':'Drift';
 $('hint').textContent=vent?'Space · Leave alone':paid?(follow?'F · Free look   W · Swim   Shift · Brace':'F · Face Pip   Shift · Brace   Space · Kick'):'Space · Kick   Shift · Brace   P · Pause';
 $('kick').textContent=vent?'Leave':'Kick';
 $('pilotBtn').hidden=!paid||vent;$('pilotBtn').textContent=follow?'Free look':'Face Pip';
 $('words').style.opacity=sim<until?'1':'0';
 $('way').hidden=!paid||vent;
 if(paid){
  const q=boat.position.clone().project(cam),off=q.z>1||Math.abs(q.x)>.9||Math.abs(q.y)>.8;
  const x=q.z>1?-Math.sign(q.x)*.8:clamp(q.x,-.8,.8),y=q.z>1?0:clamp(q.y,-.64,.74);
  $('way').style.left=(50+50*x)+'%';$('way').style.top=(50-50*y-7)+'%';
  $('chev').textContent=off?(Math.abs(x)>.7?(x>0?'→':'←'):y>0?'↑':'↓'):'◇';
  $('pilot').textContent='Pip';
 }
 $('shade').style.setProperty('--risk',Math.min(1,hit+tide.exposure(pos.z)*risk*.6));
}
function visual(t,dt){
 if(!paid){boat.position.set(-.92+.31*sin(t*.77),-.18+.19*sin(t*1.22),4.86+.18*cos(t*.63));boat.rotation.set(0,.24*sin(t*.68),.13*sin(t*1.42))}
 district.update(t,pos,lights(village.data),village.data.comb===1);
 farmView(t,farm.data,pos);swimClock(t);sea.uniforms.time.value=t;sea.uniforms.family.value=0;
 const play=mode==='play',sw=tide.pressure(t,pos.z),speed=vel.length();
 cam.position.copy(pos);cam.position.y+=.047*sin(t*1.84)+.016*sin(t*5.13);
 cam.rotation.set(pitch+.009*sin(.92*t),-yaw+(play?0:.087*sin(.22*t)),.014*sin(.64*t)+.016*current.x-.019*vel.x,'YXZ');
 arms.rotation.z=.035*sin(3.44*t)+vel.x*.012+.07*sw*sin(t*9.0);arms.rotation.x=.029*sin(5.1*t)+.045*flare-.09*sw;arms.visible=play;
 arms.scale.x=Math.min(1,cam.aspect/.93)*(.97+.055*sin(t*1.81)-.19*sw);
 u.updatePressure(t);u.lantern.value=.17+.94*bank/100+flare;
 playerLight.position.copy(pos);playerLight.intensity=1.9*u.lantern.value;
 guideLight.position.copy(boat.position);u.guide.value.copy(boat.position);boat.visible=pos.z> -56.5;
 for(let {p,m,id} of neighbors){
  const a=t*.45+id*3.,s=sin(a);
  m.position.copy(p).add(V(.89*s,.33*sin(t*1.34+id),.61*cos(a)));
  m.rotation.set(.1*sin(a),a,.13*cos(2.1*t+id));
  m.visible=pos.z> -12&&m.position.distanceToSquared(pos)>.58;
 }
 for(let i=0;i<beacons.length;i++){
  const m=beacons[i];m.rotation.y=t*.54+i;m.rotation.z=sin(t+i)*.23;m.scale.setScalar(1+.08*sin(4*t));
 }
 for(let i=0;i<food.length;i++){food[i].rotation.y=t*1.1+i;food[i].rotation.z=sin(t*.87+i)}
 for(let i=0;i<motes.length;i+=3){
  motes[i]+=dt*(current.x+.15*sin(t+2.63*i));
  motes[i+1]+=dt*(current.y+.12*cos(t*1.2+i));
  motes[i+2]+=dt*(current.z+.13+.07*sin(i));
  if(Math.abs(motes[i]-pos.x)>16)motes[i]-=Math.sign(motes[i]-pos.x)*32;
  if(Math.abs(motes[i+1]-pos.y)>16)motes[i+1]-=Math.sign(motes[i+1]-pos.y)*32;
  if(Math.abs(motes[i+2]-pos.z)>16)motes[i+2]-=Math.sign(motes[i+2]-pos.z)*32;
 }
 attr.needsUpdate=true;dust.position.set(0,0,0);
 cam.updateMatrixWorld();
 if(play){text();sound(t,sw,tide.exposure(pos.z),speed)}
 renderer.render(scene,cam)
}
function resize(){
 const w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.fov=cam.aspect<.9?85:73;
 cam.updateProjectionMatrix();
 const s=Math.min(devicePixelRatio,Math.sqrt((matchMedia("(any-pointer: coarse)").matches?940000:2250000)/(w*h)))*quality;
 renderer.setSize(Math.round(w*s),Math.round(h*s),false);if(mode==="pause")renderer.render(scene,cam);
}
addEventListener('resize',resize);resize();
function frame(ms){
 const dt=clamp((ms-previous)*.001,0,.13);previous=ms;
 if($('farm').open){farm.frame(ms);requestAnimationFrame(frame);return}
 if($('book').open||$('atlas').open||$('borough').open){requestAnimationFrame(frame);return}
 if(mode==='play'||mode==='title'){
  if(dt>.05){cheap++;if(cheap>8&&quality>.51){cheap=0;quality=Math.max(.50,quality*.82);resize()}}else cheap=Math.max(0,cheap-1);
 }
 if(mode==='play'){
  const count=Math.ceil(dt*90);
  for(let j=0;j<count;j++)step(dt/count);
  if(sim-lastSave>=5)checkpoint();
  visual(sim,dt);
 }else if(mode==='title'){menuTime+=dt;visual(menuTime,dt)}
 else if(mode==='end'&&keeper){endTime+=dt;visual(sim+endTime,dt)}
 else if(mode==='end'){
  endTime+=dt;sea.uniforms.time.value=sim+endTime;sea.uniforms.family.value=answer?endTime:0;sea.draw(renderer)
 }
 requestAnimationFrame(frame)
}
const saves=archive(f,v=>{$('atlas').close();restore(v)},()=>{
 $('atlas').close();target=-1;mode='title';begin();
});
const farm=nightFarm({
 tide,visitPip:()=>village.open(2),state:()=>({mode,home:pos.z>=-4,bank,audio,meal:village.data.meal===1}),begin,checkpoint,clearInput,refreshPause:()=>{visual(sim,0);savedPanel()},
 change:amount=>{bank=tide.light(bank,Math.max(amount,0),Math.max(-amount,0),0)},finish:()=>stay()
});
const village=neighbourhood({
 state:()=>({mode,home:pos.z>=-4,bank,audio,paid,debt,farm:farm.data,found:found.size}),
 begin,checkpoint,clearInput,hire,change:value=>{bank=value},refreshPause:()=>{visual(sim,0);savedPanel()}
});
visual(0,0);
if(saves.local)restore(saves.local);
farm.link();village.link();
atlas({
 archive:saves,checkpoint:()=>{if(mode==='play')checkpoint()},
 state:()=>({pos,yaw,visited,found,target,paid,tide,sim,finished:mode==='end'}),
 select:i=>{target=i;checkpoint()},
 freeze:()=>{clearInput();listen(false)},
 thaw:()=>{previous=performance.now();if(mode==='play')listen(audio)}
});
$('load').hidden=true;
requestAnimationFrame(frame);
