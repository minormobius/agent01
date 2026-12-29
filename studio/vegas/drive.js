import {raceMeet} from './race-meet.js'
import {isStreet} from './street-race.js'
import {duel} from './drag.js'
import {navigation} from './navigation.js'
import {releasePointers} from './input.js'
import {vehicleControls} from './vehicle-controls.js'
import {streetGuide} from './street-guide.js'
import {jumpMenu} from './jump-menu.js'
import {launchpads,contrails} from './launchpads.js'
import * as T from './three.js'
import {roadFrame,roadAngle,frame,point,length as L,wrap} from './ribbon.js'
import {createRun,clamp,mph,gear,longitudinal} from './motor.js'
import {fleet,warmBodies} from './coachwork.js'
import {soundKit} from './roar.js'
import {$,icon} from './controls.js'

const glyph={
 cam:'<path d="M3 6h5l2-2h4l2 2h5v13H3z"/><circle cx="12" cy="12" r="4"/>',
 spanner:'<path d="M20.8 7.2a5.7 5.7 0 0 1-7.1 7.2L7.1 21a2.7 2.7 0 0 1-3.9-3.8l6.7-6.7a5.7 5.7 0 0 1 7.3-7.2l-3.8 3.8 3.6 3.6z"/>',
 bolt:'<path d="m14 2-11 12h8l-1 8 11-13h-8z" fill="currentColor"/>'
}
const symbol=k=>glyph[k]?'<svg aria-hidden="true" viewBox="0 0 24 24">'+glyph[k]+'</svg>':icon(k)
const tool=(id,k,name)=>'<button class="glass circle" id="'+id+'" aria-label="'+name+'" title="'+name+'">'+symbol(k)+'</button>'
function ease(v){
 const t=clamp(v,0,1)
 return t*t*(3-2*t)
}
const format=n=>String(Math.round(n)).padStart(3,'0')
function cockpit(){
 const hud=document.createElement('div')
 hud.id='cockpit'
 hud.innerHTML=`
 <div id="raceTop">
  <button id="out" class="glass" title="Exit car (Esc)"><span>${icon('right')}</span>Exit car</button>
  <div class="headTools">${tool('engine','sound','Toggle engine sound')}${tool('switchView','cam','Change view (C)')}${tool('fix','spanner','Repair car (R)')}${tool('freeze','pause','Pause (Space)')}</div>
 </div>
 <div id="routeStrip"><div><b id="roadLabel">LAS VEGAS BLVD</b><span id="driveLap"></span></div><div id="track"><i></i></div></div>
 <div id="feedback" role="status" hidden></div>
 <div id="instruments">
  <div id="damage"><b>${icon('drive')}<span>Body</span> <strong id="health">100%</strong></b><i></i></div>
  <div id="speedo"><span id="digits">000</span><div><b id="gear">1</b><small>MPH</small></div></div>
  <div id="power"><b>${symbol('bolt')}<span>Boost</span> <strong id="charge">100%</strong></b><i></i></div>
 </div>
 <div id="driveTip"><span><kbd>W</kbd> Gas</span><span><kbd>A</kbd><kbd>D</kbd> Steer</span><span><kbd>S</kbd> Brake / reverse</span><span><kbd>Shift</kbd> Boost</span><span><kbd>Space</kbd> Pause</span></div>
 <div id="pit" hidden><strong>Paused</strong><span id="results"></span><span>Drag around the car to inspect damage</span>
 <div><button class="glass" id="restore">${symbol('spanner')}Repair</button><button id="resume">${symbol('play')}Resume</button></div></div>`
 document.body.append(hud)
 return hud
}
function sparks(scene){
 const limit=440,geo=new T.BufferGeometry()
 const array=new Float32Array(limit*6),inks=new Float32Array(limit*6)
 const attr=(name,a)=>geo.setAttribute(name,new T.BufferAttribute(a,3))
 attr('position',array);attr('color',inks)
 const mesh=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 mesh.frustumCulled=false;scene.add(mesh)
 let list=[]
 function burst({p,delta},car){
  for(let i=0;i<Math.min(165,delta*6);i++){
   const speed=3+Math.random()*Math.min(24,delta*1.6)
   const theta=Math.random()*6.283
   list.push({...p,h:.43,vx:speed*Math.sin(theta),vs:speed*Math.cos(theta)+car.vs*.48,vy:Math.random()*9-2,life:.21+Math.random()*.81})
  }
  if(list.length>limit)list.splice(0,list.length-limit)
 }
 function update(dt){
  let n=0
  list=list.filter(v=>(v.life-=dt)>0)
  for(const v of list){
   v.x+=dt*v.vx;v.s+=dt*v.vs;v.h+=dt*v.vy;v.vy-=dt*18
   if(v.h<0){v.h=0;v.vy=-v.vy*.51}
   array.set(point(v.s,v.x,2.11+v.h),n)
   array.set(point(v.s-.025*v.vs,v.x-.025*v.vx,2.11+v.h-.025*v.vy),n+3)
   inks.set([1.86,.48+v.life,.19,.58,.12,.018],n);n+=6
  }
  geo.setDrawRange(0,n/3);geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true
 }
 return {burst,update,clear(){list=[];update(0)},dispose(){scene.remove(mesh);geo.dispose();mesh.material.dispose()}}
}
// Short tyre tracks follow the local surface, including across either join.
function tyreFX(scene){
 const puff=new T.BufferGeometry(),trace=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(110*3),3)
 const age=new T.BufferAttribute(new Float32Array(110),1)
 puff.setAttribute('position',pos);puff.setAttribute('age',age)
 const dust=new T.Points(puff,new T.ShaderMaterial({
  depthWrite:false,transparent:true,
  vertexShader:`
    attribute float age;varying float alpha;
    void main(){
     vec4 view=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*view;
     gl_PointSize=clamp((1.3-age)*420./max(1.,-view.z),1.,124.);
     alpha=.31*age;
    }`,
  fragmentShader:`
    varying float alpha;
    void main(){
     vec2 p=gl_PointCoord-.5;
     float r=max(0.,1.-dot(p,p)*4.);
     gl_FragColor=vec4(.72,.68,.79,r*r*alpha);
    }`
 }))
 const rubber=new T.Mesh(trace,new T.MeshBasicMaterial({color:0x050210,side:T.DoubleSide,transparent:true,opacity:.61,depthWrite:false}))
 const lines=new T.BufferAttribute(new Float32Array(240*6*3),3)
 trace.setAttribute('position',lines)
 rubber.frustumCulled=dust.frustumCulled=false
 scene.add(dust,rubber)
 let clouds=[],tracks=[],prev=null
 function update(dt,c){
  const active=!c.air&&!c.roof&&!c.ramp&&(c.skid||c.brake&&c.vs>8||Math.abs(c.roll)>.07)
  if(dt&&active){
   const wheels=[-1,1].map(k=>{
    const a=Math.cos(c.a),b=Math.sin(c.a)
    const x=c.x+k*.864*a-1.46*b,s=c.s-k*.864*b-1.46*a
    clouds.push({x,s,h:.24,t:1,dx:k*(.74+Math.random()),ds:c.vs*.38})
    return [-.131,.131].map(q=>point(s-q*b,x+q*a,2.118))
   })
   if(prev)wheels.forEach(([a,b],i)=>{
    const [x,y]=prev[i]
    tracks.push({points:[...x,...a,...y,...y,...a,...b],t:1.68})
   })
   prev=wheels
  }else if(dt)prev=null
  tracks=tracks.filter(o=>(o.t-=dt)>0).slice(-240)
  clouds=clouds.filter(o=>(o.t-=dt*1.34)>0).slice(-110)
  clouds.forEach((o,i)=>{
   o.x+=dt*o.dx;o.s+=dt*o.ds;o.h+=dt*.94
   pos.setXYZ(i,...point(o.s,o.x,2.08+o.h));age.setX(i,o.t)
  })
  tracks.forEach((o,i)=>lines.array.set(o.points,i*18))
  trace.setDrawRange(0,6*tracks.length);puff.setDrawRange(0,clouds.length)
  lines.needsUpdate=pos.needsUpdate=age.needsUpdate=true
 }
 return {update,clear(){clouds=[];tracks=[];prev=null;update(0,{})},dispose(){
  scene.remove(dust,rubber)
  puff.dispose();dust.material.dispose();trace.dispose();rubber.material.dispose()
 }}
}
export function driving(view,start,keys,reduce,exit,advance,parked,jump,spot){
 const {scene,roofs,streets}=view
 let sim=parked||createRun(start,702,roofs,streets),{car}=sim
 if(jump)sim.lineUp(jump)
 else if(spot){
  sim.explore(spot,0)
  if(spot.roof){car.roofSpeed=0;sim.moving=true}
 }
 const spec=new URLSearchParams(location.search)
 if(spec.has('gold'))car.livery=[1.48,.76,.06]
 if(spec.has('garage')||view.shift?.state.rewards.includes('Spare car'))car.livery=[.06,1.32,1.36]
 const pads=launchpads(scene,roofs),jets=contrails(scene)
 const hud=cockpit(),render=fleet(scene),audio=soundKit(),fx=sparks(scene),tyres=tyreFX(scene)
 document.body.classList.add('driving')
 if(typeof requestIdleCallback==='function')requestIdleCallback(warmBodies)
 let changed=true
 let paused=false,bumper=false,dragging=false,az=0,rise=0,slow=0,shake=0,timer=0,flash=0
 let look=0,lastHit=-1,swing=0
 function reposition(){
  fx.clear();tyres.clear()
  timer=slow=flash=shake=look=swing=0;lastHit=-1;bumper=false
  setPause(false);dashboard()
 }
 let meet=null
 const clear=()=>{releaseAll();audio.mute()}
 const menu=jumpMenu(hud,sim,id=>{sim.lineUp(id);reposition()},clear)
 const guide=streetGuide(hud,sim,p=>{sim.explore(p);reposition()},clear,view.atlas)
 function releaseAll(){
  releasePointers();keys.clear();controls.reset();dragging=false
 }
 function note(message,t=1.65){
  changed=true
  $('feedback').textContent=message;timer=t
 }
 function setPause(value){
  changed=true;paused=value;releaseAll()
  $('pit').hidden=!value;$('freeze').innerHTML=symbol(value?'play':'pause')
  $('freeze').setAttribute('aria-label',value?'Resume':'Pause')
  $('freeze').title=value?'Resume (Space)':'Pause (Space)'
  if(value){
   audio.mute()
   $('results').textContent='Top speed '+sim.peak+' mph · '+sim.hits+' impact'+(sim.hits===1?'':'s')
   if(car.damage>0){az=car.a+(car.front>=car.rear?2.49:.66);rise=.19}
  }else{az=0;rise=0;swing=0;audio.unlock()}
  $('scene').focus()
 }
 function repair(){
  if(meet)return meet.repair()
  sim.repair();fx.clear();tyres.clear();timer=slow=flash=shake=look=swing=0;lastHit=-1
  setPause(false);note('Repaired · Outside lane clear');dashboard()
 }
 function camera(){
  bumper=!bumper;az=rise=0
  note(bumper?'Bumper view':'Chase view',1)
 }
 const nav=navigation(hud,view,sim,false,()=>setPause(false))
 let race=null
 const offer=$('races').cloneNode(true)
 offer.id='raceOffer';offer.title='Drag or street race (T)'
 $('flightNav').append(offer)
 offer.onclick=()=>challenge()
 function challenge(id){
  if(view.shift&&!view.shift.course)return
  if(race||meet||car.space||car.air||car.ramp)return
  if(isStreet(id)){
   clear();reposition();audio.mute()
   const prior=sim
   sim=createRun(car.s,732,roofs,streets);car=sim.car
   hud.classList.add('streetMeet')
   meet=raceMeet({shift:view.shift,scene,hud,sim,base:prior.car.s,id,advance,releaseAll,reduce,audio,atlas:view.atlas,close(finished,next){
    meet.dispose();meet=null
    hud.classList.remove('streetMeet')
    // Free drive's menus and navigation retain the original run and
    // vehicle. Carry the finishing pose (including flight) back to them.
    if(finished){
     prior.explore(car,0)
     prior.route=sim.route;prior.boost=sim.boost;prior.lock=sim.lock
     prior.moving=true
    }
    sim=prior;car=sim.car
    reposition()
    if(next)challenge(next)
   }})
   return
  }
  clear();fx.clear();tyres.clear();jets.update(sim);pads.show(false)
  hud.classList.add('racing')
  race=duel({hud,scene,render,audio,advance,releaseAll,reduce,id,atlas:view.atlas,start:car.s,close(finish,next){
   race.dispose();race=null
   hud.classList.remove('racing');pads.show(true)
   if(finish!=null)sim.explore({s:wrap(finish,L*2),x:11.25,a:0},0)
   reposition()
   if(next)challenge(next)
  }})
 }
 function key(code){
  if(race)return race.key(code)
  if(meet)return code==='KeyC'&&meet.racing?camera():meet.key(code)
  if(code==='KeyT')return challenge()
  if(nav.key(code))return
  if(code==='KeyM'){if(!view.shift)guide.open();return}
  if(!view.shift&&code==='KeyJ'){menu.open();return}
  if(code==='Escape'){exit();return}
  if(code==='Space'||code==='KeyP'){setPause(!paused);return}
  if(code==='KeyR'){repair();return}
  if(code==='KeyC'){camera();return}
  if(!paused)audio.unlock()
 }
 $('out').onclick=exit
 $('fix').onclick=$('restore').onclick=repair
 $('freeze').onclick=()=>setPause(!paused)
 $('switchView').onclick=camera
 $('resume').onclick=()=>setPause(false)
 $('engine').onclick=()=>{$('engine').innerHTML=symbol(audio.toggle()?'sound':'silent')}
 const controls=vehicleControls(hud,advance,()=>{
  if(paused||meet&&!meet.racing)return false
  audio.unlock()
  return true
 })
 function update(dt){
  if(race)return race.update(dt)
  const input=controls.read(keys,!!(car.air||car.space))
  if(!meet&&!changed&&(paused||!sim.moving&&timer<=0&&!input.gas&&!input.brake&&!input.boost))return false
  changed=false
  if(paused||meet?.paused)dt=0
  const elapsed=dt*(slow>0?.26:1)
  slow=Math.max(0,slow-dt)
  timer-=dt;swing=Math.max(0,swing-dt);flash=Math.max(0,flash-3*dt);shake*=Math.exp(-dt*5)
  if(!dragging&&!paused&&sim.moving){
   az*=Math.exp(-dt*5);rise*=Math.exp(-dt*5)
  }
  if(meet)meet.tick(dt,input)
  else sim.tick(elapsed,input)
  for(const e of sim.events){
   if(e.type){
    if(e.type==='recover'&&meet)releaseAll()
    if(e.type==='recover'&&!meet){note('Missed the landing · Back on the Strip',2.8);releaseAll()}
    if(e.type==='land')controls.reset()
    if(e.type==='land'||e.type==='road'){
     if(!reduce)shake=.083
     audio.crash(Math.min(e.impact*.34,7))
     if(e.type==='road')note('Touchdown · '+e.time.toFixed(1)+' s airborne',2.5)
    }
    continue
   }
   if(e.user){
    audio.crash(e.delta)
    if(e.delta>6&&e.time-lastHit>.5){
     lastHit=e.time
     if(!reduce){slow=meet?0:1.06;flash=.69;if(e.delta>15&&!bumper)swing=1.7;shake=Math.min(.19,e.delta*.007)}
     note((e.wall?'Barrier':'Impact')+' · '+mph(e.v)+' mph closing speed',2.1)
    }
   }
   fx.burst(e,car)
  }
  sim.events.length=0
  fx.update(elapsed);tyres.update(elapsed,car)
  const v=Math.hypot(car.vs,car.vx,car.vh),g=gear(car.air?v:longitudinal(car))
  look+=((!car.air&&!car.roof&&!car.ramp&&longitudinal(car)<-.8?Math.PI:0)-look)*(1-Math.exp(-dt*5))
  const ratios=[0,15,26,39,53,69,87,106,127]
  const rpm=clamp(v/ratios[g==='R'?1:g],0,1)
  audio.update(meet?meet.racing:sim.moving&&!paused,input.gas||input.boost,meet?.intro ? .36 : rpm,v,car.boosting)
  dashboard(v,g)
  pads.update(sim);jets.update(sim)
  render(sim,bumper&&!paused&&(!meet||!meet.intro&&meet.racing))
  return true
 }
 function dashboard(v=Math.hypot(car.vs,car.vx,car.vh),g=gear(car.air?v:longitudinal(car))){
  function set(id,text){if($(id).textContent!==text)$(id).textContent=text}
  const health=Math.round(100*(1-car.damage)),charge=Math.round(100*sim.boost)
  set('digits',format(mph(v)));set('gear',String(g))
  set('health',health+'%');set('charge',charge+'%')
  $('damage').style.setProperty('--value',health+'%')
  $('power').style.setProperty('--value',charge+'%')
  $('damage').classList.toggle('hurt',health<65)
  const s=wrap(car.s,L*2)
  $('track').style.setProperty('--position',s/(L*2)*100+'%')
  const caption=car.air||car.ramp||car.space?'Bail out':'Exit car'
  if($('out').lastChild.nodeValue!==caption)$('out').lastChild.nodeValue=caption
  offer.hidden=!!(car.space||car.ramp||car.air)
  if(!meet){menu.update(paused);guide.draw(paused);nav.update(paused)}
  $('feedback').hidden=timer<=0||paused
  hud.style.setProperty('--flash',flash)
  hud.classList.toggle('boosting',!!car.boosting&&!paused)
  hud.classList.toggle('stopped',paused)
 }
 // Present the stored vehicle on entry and on repair, even before the
 // next animation frame. A parked wreck must never show the default gauges.
 dashboard()
 function pose(camera){
  if(race)return race.pose(camera)
  if(meet?.intro)return meet.pose(camera)
  if(meet&&camera.view?.enabled)camera.clearViewOffset()
  if(car.space)return nav.pose(camera,bumper&&!paused,az,rise,car.space)
  const {s,x}=car,b=car.ramp||car.air||car.roof?frame(s):roadFrame(s,x)
  const sweep=paused?0:Math.sin(swing*Math.PI/1.7)**2
  const back=car.a+look+sweep*(x>0?.73:-.73)
  const bearing=(paused&&car.damage>0?0:back)+az
  const heading=roadAngle(b,bearing)
  const forward=new T.Vector3(...b.forward),right=new T.Vector3(...b.right),up=new T.Vector3(...b.up)
  const pos=new T.Vector3(...point(s,x,2.07+car.h))
  const ahead=forward.multiplyScalar(Math.cos(heading)).addScaledVector(right,Math.sin(heading))
  const narrow=camera.aspect<.85
  const velocity=clamp(Math.hypot(car.vs,car.vx,car.vh)/107,0,1),rush=reduce?0:velocity
  camera.up.copy(up)
  if(!reduce&&car.ramp)camera.up.applyAxisAngle(ahead,-car.roll*.56)
  const touchdown=sim.lastJump?.id===-1?ease(1-(sim.time-sim.lastJump.at)/.82):0
  if((car.air||car.ramp||car.roof||touchdown)&&!paused&&!dragging){
   const ramp=!!car.ramp
   const air=car.air
   const mix=ramp?ease(car.ramp.d/18):air||car.roof?1:touchdown
   const blend=(ground,sky)=>ground+(sky-ground)*mix
   const t=air?ease(air.time/1.22):0
   const landed=car.roof?sim.lastJump?ease((sim.time-sim.lastJump.at)/.84):1:0
   const approach=clamp((air?-car.vh:sim.lastJump?.impact||0)/34,0,1)
   const dive=.285+approach*.53
   const tilt=ramp?car.pitch:air?(1-t)*car.pitch-t*dive:-dive*(1-landed)-.095*landed
   if(bumper){
    camera.position.copy(pos).addScaledVector(up,blend(1.04,1.33)).addScaledVector(ahead,2.32*(1-mix))
    camera.lookAt(camera.position.clone().addScaledVector(ahead,Math.cos(tilt*mix)).addScaledVector(up,Math.sin(blend(.033,tilt))))
    camera.fov=blend((narrow?94:76)+rush*13,narrow?94:79)
   }else{
    const range=car.roof||touchdown?10.2-2.8*landed:7+3.2*t+2.4*Math.max(0,tilt)
    const y=2.2-Math.sin(tilt)*range*(tilt>0?.66:1)+shake*Math.sin(251*sim.time)
    camera.position.copy(pos).addScaledVector(ahead,-blend((narrow?5.91:7.06)+rush*.27,range*Math.max(.68,Math.cos(tilt))))
     .addScaledVector(up,blend(narrow?2.85:1.97,Math.max(-car.h+1.8,y)))
    camera.lookAt(pos.clone().addScaledVector(up,blend(narrow?1.27:.805,1.02)).addScaledVector(ahead,blend(.8,1.15+1.15*(air?t:ramp?0:1-landed))))
    camera.fov=blend((narrow?85:55)+rush*12,(narrow?88:61)+rush*9)
   }
   return rush*rush*(car.boosting?1:.64)*(1-mix)
  }
  if(bumper&&!paused&&(!meet||meet.racing)){
   camera.position.copy(pos).addScaledVector(ahead,2.32).addScaledVector(up,1.04)
   camera.lookAt(camera.position.clone().add(ahead).addScaledVector(up,.033-rise))
   camera.fov=(narrow?94:76)+rush*13
  }else{
   const inspect=paused||dragging,tilt=rise+.14*sweep
   let radius=(inspect?(narrow?5.75:5.35):narrow?5.91:7.06)+rush*.27
   if(!car.air&&!car.roof&&Math.abs(x)>21){
    for(let d=.5;d<radius;d+=.32){
     const z=s-d*Math.cos(heading)/b.stretch,u=x-d*Math.sin(heading)
     if(streets.obstacle(z,u,.28)){radius=Math.max(.2,d-.32);break}
    }
   }
   camera.position.copy(pos).addScaledVector(ahead,-radius*Math.cos(tilt))
    .addScaledVector(up,(narrow?2.85:1.97)+Math.sin(tilt)*radius+shake*Math.sin(251*sim.time))
   const aim=inspect?.43:narrow?1.27:.805
   camera.lookAt(pos.clone().addScaledVector(up,aim).addScaledVector(ahead,inspect?0:.8))
   camera.fov=(narrow?85:55)+(inspect?0:rush*12)
  }
  return paused?0:rush*rush*(car.boosting?1:.64)
 }
 return {navigate:id=>!meet&&!race&&nav.choose(id),pick:(...args)=>!meet&&!race&&nav.pick(...args),beacon:nav.beacon,challenge,
  get menu(){return !!meet&&!meet.racing},get competing(){return !!(meet||race)},
  get paused(){return meet?meet.paused:race?race.paused:paused},get car(){return race?race.car:car},
  update,key,pose,pause:()=>meet?meet.pause():race?race.pause():setPause(true),
  drag(x,y){if(race||meet&&!meet.racing)return;changed=true;dragging=true;az-=x*.009;rise=clamp(rise+y*.005,-.19,1.15)},
  release(){dragging=false},
  destroy(){
   meet?.dispose();race?.dispose();releaseAll();render(null);fx.dispose();tyres.dispose();audio.dispose();menu.dispose();guide.dispose();pads.dispose();jets.dispose();hud.remove();document.body.classList.remove('driving')
   sim.moving=false
   Object.assign(car,{boosting:false,brake:false,vs:0,vx:0,roofSpeed:0,spin:0,roll:0,pitch:0,skid:0,steer:0})
   return sim
  }}
}
