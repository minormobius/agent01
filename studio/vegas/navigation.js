import * as T from './three.js'
import {nose,vertical} from './space.js'
import {length as L,point,width} from './ribbon.js'
import {$,icon} from './controls.js'

const keys={KeyG:'free',KeyX:'cross',KeyO:'orbit',KeyL:'land'}
const arrows='<svg viewBox="0 0 24 24"><path d="M4 16 19 6M9 5l11-.3-4 10"/><path d="M5 8a8 8 0 1 0 11 11"/></svg>'
const distance=d=>d>1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m'
const gold='#ffce73'
const V=T.Vector3

// A fixed, slightly elevated view of the world. Both sides of the
// ribbon and the recent trail share this projection across every seam.
function instrument(canvas){
 const g=canvas.getContext('2d'),edges=[[],[]]
 for(let i=0;i<=104;i++){
  const s=i*L/104
  for(const [index,k] of [-1,1].entries())edges[index].push(new V(...point(s,width(s,k)*k)))
 }
 function line(points,ink,w){
  g.beginPath()
  for(const p of points)g.lineTo(...xy(p))
  g.strokeStyle=ink;g.lineWidth=w;g.stroke()
 }
 function mark(p,ink,r){
  g.beginPath();g.arc(...xy(p),r,0,2*Math.PI)
  g.fillStyle=ink;g.fill()
 }
 let scale
 function xy(p){return [p.x*scale,(p.z*.78-p.y*.63)*scale]}
 return z=>{
  g.clearRect(0,0,300,250)
  g.save();g.translate(150,125)
  scale=138/Math.max(2090,z.range+190)
  for(let i=0;i<104;i++){
   const [a,b]=edges
   g.beginPath()
   for(const p of [a[i],b[i],b[i+1],a[i+1]])g.lineTo(...xy(p))
   g.fillStyle=i<52?'#ba83ef40':'#8ed7ff35';g.fill()
   if(i%4===0)line([a[i],b[i]],'#c1a6ff44',1.5)
  }
  edges.forEach((edge,i)=>line(edge,i?'#ff73ab':'#7beaff',2.3))
  mark(new V(),'#cab7ec',3)
  if(z.path.length){
   g.setLineDash([6,5]);line([z.p,...z.path],'#ffdfa1ba',2.5);g.setLineDash([])
   mark(z.path.at(-1),gold,5)
  }
  if(z.orbit)mark(z.orbit.center,gold,5)
  line(z.trail.map(a=>a.p),'#fffaf0c4',3)
  const dir=z.v.length()>6?z.v.clone().normalize():nose(z.q)
  line([z.p,z.p.clone().addScaledVector(dir,26/scale)],gold,4)
  mark(z.p,'#100b21',11);mark(z.p,'white',8);mark(z.p,gold,5)
  g.restore()
 }
}

export function navigation(hud,view,sim,pilot,clear,resume){
 const c=sim.car
 hud.insertAdjacentHTML('beforeend',`
  <div id="flightNav" class="glass" aria-label="Open space">
   <button data-course="free" title="Launch into free flight (G)">${arrows}<span>${pilot?'Free flight':'Jump'}</span></button>
   <button data-course="cross" title="Cross through the center (X)">${icon('swap')}Cross</button>
   <button data-course="orbit" title="Orbit the middle, or tap the city for a custom orbit (O)">${icon('orbit')}Orbit</button>
   <button data-course="land" title="Land on the boulevard (L)">Land</button>
  </div>
  <div id="spaceMap" class="glass"><canvas width="300" height="250"></canvas><span></span></div>
  <div id="courseStats"><b></b><span></span></div>
  <div id="beacon"><i></i></div>
  <div id="spaceKeys">W / S &nbsp; Thrust / ${pilot?'back':'brake'} &nbsp; · &nbsp; A / D &nbsp; Turn &nbsp; · &nbsp; E / Q &nbsp; Pitch &nbsp; · &nbsp; Shift &nbsp; Boost</div>`)
 const drawMap=instrument($('spaceMap').firstElementChild)
 const buttons=hud.querySelectorAll('[data-course]')
 function choose(mode,target){
  clear()
  resume()
  sim.depart(mode,target)
  $('scene').focus()
 }
 for(const b of buttons)b.onclick=()=>choose(b.dataset.course)
 const ray=new T.Raycaster()
 function pick(x,y){
  if(!c.space||hud.classList.contains('navPaused'))return
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},view.camera)
  const hit=ray.intersectObject(view.city,false).find(h=>h.distance>12)
  if(hit)choose('orbit',hit.point)
 }
 function key(code){
  if(!Object.hasOwn(keys,code))return false
  if(c.space||code!=='KeyL')choose(keys[code])
  return true
 }
 let last=-1
 function update(paused){
  const z=c.space
  if(hud.classList.contains('openSpace')!==!!z){
   buttons[0].querySelector('span').textContent=z?'Free':pilot?'Free flight':'Jump'
   if(pilot)for(const [id,name,pitch] of [['rise','Climb','Pitch up'],['drop','Descend','Pitch down']])
    hud.querySelector('[data-hold='+id+']').setAttribute('aria-label',z?pitch:name)
  }
  hud.classList.toggle('openSpace',!!z)
  hud.classList.toggle('navPaused',paused)
  if(!z){
   if(last!==-1)for(const b of buttons)b.removeAttribute('aria-pressed')
   last=-1
   return
  }
  const {mode,path,p,v,orbit}=z
  for(const b of buttons){
   const active=String(mode===b.dataset.course)
   if(b.getAttribute('aria-pressed')!==active)b.setAttribute('aria-pressed',active)
  }
  if(z.time<last||z.time-last>.05||paused){
   last=z.time
   drawMap(z)
   const title=mode==='free'?'Free flight':mode==='orbit'?(orbit.picked?'Point orbit':'Center orbit'):
    mode==='cross'&&path.length>1?'Crossing':'Landing'
   const info=mode==='orbit'?(path.length?distance(p.distanceTo(path.at(-1)))+' to orbit':distance(orbit.r)+' radius'):
    path.length?distance(path.reduce((d,goal,i)=>d+goal.distanceTo(i?path[i-1]:p),0))+' to road':
    distance(z.clearance)+' from strip'
   $('spaceMap').lastElementChild.textContent=title
   $('courseStats').firstElementChild.textContent=(pilot?Math.round(v.length()*2.237)+' mph  ·  ':'')+info
   $('courseStats').lastElementChild.textContent=mode==='orbit'&&orbit.picked?'Steer to break orbit':
    mode==='cross'||mode==='land'?'Steer to take over':'Tap the city to orbit a point'
  }
 }
 function pose(camera,front,look,tilt){
  const z=c.space
  const narrow=camera.aspect<.85
  const q=z.q.clone().multiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),z.bank*.48))
  const up=vertical(q),dir=nose(q).applyAxisAngle(up,-look)
  dir.applyAxisAngle(dir.clone().cross(up).normalize(),-tilt)
  camera.up.copy(up)
  const focus=z.p.clone().addScaledVector(up,pilot?1.64:.85)
  if(front){
   camera.position.copy(focus)
   camera.lookAt(focus.clone().add(dir))
  }else{
   const far=pilot?(narrow?18:15.2):(narrow?10:9)
   camera.position.copy(focus).addScaledVector(dir,-far).addScaledVector(up,far*.215)
   camera.lookAt(focus.addScaledVector(dir,far*.58).addScaledVector(up,far*.085))
  }
  camera.fov=(narrow?87:66)+(front?11:0)+Math.min(10,z.v.length()*.045)
  return 0
 }
 function beacon(camera){
  const z=c.space
  if(!z)return
  const b=$('beacon'),target=z.orbit?.center||z.path.at(-1)||new V()
  const d=target.clone().project(camera)
  const behind=d.z>1
  const x=d.x*(behind?-1:1),y=-d.y*(behind?-1:1)
  const off=behind||Math.abs(x)>.85||Math.abs(y)>.68
  const k=off?1/Math.max(.001,Math.abs(x)/.84,Math.abs(y)/.60):1
  b.classList.toggle('off',off)
  b.classList.toggle('picked',!!z.orbit?.picked)
  b.style.left=(50+50*x*k)+'%'
  b.style.top=(50+50*y*k)+'%'
  b.style.rotate=off?Math.atan2(y,x)+'rad':'0deg'
  b.hidden=z.p.distanceTo(target)<18
 }
 return {update,choose,key,pick,pose,beacon}
}
