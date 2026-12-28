import * as T from './three.js'
import {point,length as L,TAU,frame} from './ribbon.js'
import {jumps,lane,halfDeck,arc,deck,kicker} from './flight.js'

const ice=[.14,1.24,1.38],coral=[1.5,.115,.55],cream=[1.48,1.19,.79]
const steel=[.134,.12,.22],black=[.045,.032,.094],purple=[.22,.098,.26]
export function launchpads(scene,roofs){
 const vertices=[],colors=[]
 function face(a,b,c,d,ink){
  for(const p of [a,b,c,a,c,d]){vertices.push(...p);colors.push(...ink)}
 }
 function ramp(r){
  function P(x,d,h=0){
   const p=deck(r,d,x*halfDeck/3)
   return point(p.s,p.x,2.102+h+p.h)
  }
  const F=(x,d)=>P(x,d,d<=22?-deck(r,d,x*halfDeck/3).h-.022:-.48)
  const stripe=(a,b,z,w,h,ink)=>face(P(a,z,h),P(b,z,h),P(b,w,h),P(a,w,h),ink)
  for(let i=0;i<arc*2;i++){
   const s=.5*i,t=s+.5
   if(s>=22)face(F(-3,s),F(3,s),F(3,t),F(-3,t),steel)
   if(s===22)face(F(-3,s),F(3,s),P(3,s),P(-3,s),purple)
   stripe(-3,3,s,t,0,i%8===0?steel:black)
   for(const k of [-1,1]){
    const x=k*3
    face(F(x,s),P(x,s,.21),P(x,t,.21),F(x,t),i%9===0?coral:purple)
    stripe(k*2.74,x,s,t,.21,coral)
    stripe(k*2.58,k*2.65,s,t,.043,cream)
    stripe(k*1.87,k*2.42,s,t,.034,i%5<2?ice:steel)
    face(P(x,s,.19),P(x,s,-.09),P(x,t,-.09),P(x,t,.19),coral)
   }
  }
  face(P(-3,arc),P(3,arc),F(3,arc),F(-3,arc),black)
  for(const k of [-1,1]){
   for(let i=-4;i<15;i++){
    const z=i*4.4+.14,paint=i<0?[.18,.68,.8]:i<7?ice:cream
    // Subdivide the diagonal markings so they hug even the steepest lip.
    for(let j=0;j<6;j++){
     const a=k*1.71*j/6,b=k*1.71*(j+1)/6,t=z+1.2-j*.2
     face(P(a,t,.08),P(b,t-.2,.08),P(b,t+.52,.08),P(a,t+.72,.08),paint)
    }
   }
   for(const s of [0,9,18,27,36,45,54,63,arc-.2]){
    const a=k*3,b=k*3.29,h=s===arc-.2?2.15:.9
    face(P(a,s),P(b,s),P(b,s,h),P(a,s,h),coral)
    face(P(a,s,h),P(a,s),P(a,s-.21),P(a,s-.21,h),cream)
   }
   for(let i=0;i<15;i++)stripe(k*2.67,k*2.95,-45+i*3,-43+i*3,.06,coral)
  }
  for(let j=0;j<20;j++)stripe(-3+j*.3,-2.7+j*.3,arc-.33,arc,.1,j%2?ice:steel)
 }
 function pad(j,base){
  const pos=(r,a,h)=>{
   // The south tower at Mandalay Bay has a narrow roof.
   if(j.id==='mandalay')r*=.65
   const x=j.x+Math.sin(a)*r,s=base+j.s+Math.cos(a)*r
   return point(s,x,2.07+roofs.sample(s,x).h+h)
  }
  for(const [a,b,h,color,n] of [[0,11.4,.085,black,64],[11.2,11.6,.165,ice,64],
       [10.5,10.68,.167,coral,64],[5.5,5.68,.14,ice,64],[7.88,8.95,.16,cream,56]]){
   for(let i=0;i<n;i++){
    if(a===7.88&&i%2)continue
    const u=TAU*i/n,v=TAU*(i+1)/n
    face(pos(a,u,h),pos(b,u,h),pos(b,v,h),pos(a,v,h),color)
   }
  }
  for(let k=0;k<4;k++){
   const a=k*TAU/4
   face(pos(10,a-.085,.16),pos(10,a+.085,.16),pos(7.4,a,.16),pos(7.4,a,.16),ice)
   face(pos(11.25,a-.03,.2),pos(11.25,a+.03,.2),pos(11.25,a+.03,2.3),pos(11.25,a-.03,2.3),coral)
  }
 }
 // Cull the individual ramps and pads outside the driver's field of view.
 const mesh=new T.Group()
 const paint=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh.add(new T.Mesh(g,paint))
  vertices.length=colors.length=0
 }
 for(const base of [0,L])for(const jump of jumps){
  ramp(kicker(jump,base));finish()
  if(jump.roof>=0){pad(jump,base);finish()}
 }
 scene.add(mesh)
 // A fading column and two luminous hoops identify the selected landing pad.
 const guide=new T.Group()
 const glow=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;void main(){
    float a=.12+.31*pow(.5+.5*cos(119.38*st.x),26.);
    gl_FragColor=vec4(.05,.96,1.,a*pow(1.-st.y,1.55));}`})
 const beam=new T.Mesh(new T.CylinderGeometry(8,10,84,32,1,true),glow)
 beam.position.y=42
 guide.add(beam)
 const hoop=new T.TorusGeometry(11,.27,6,48)
 const rings=[ice,coral].map(ink=>{
  const ring=new T.Mesh(hoop,new T.MeshBasicMaterial({color:new T.Color(...ink)}))
  ring.rotation.x=Math.PI/2;guide.add(ring)
  return ring
 })
 scene.add(guide)
 return {show(value){mesh.visible=value;guide.visible=false},update(sim){
  const j=sim.route?.jump
  guide.visible=!!(j&&j.roof>=0&&!sim.lastJump&&!sim.car.roof)
  if(!guide.visible)return
  const s=j.s+sim.route.base
  guide.scale.setScalar(j.id==='mandalay'?.65:1)
  guide.position.set(...point(s,j.x,2.07+j.h))
  guide.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...frame(s).up))
  for(const [i,ring] of rings.entries())ring.position.y=4+i*10+2*Math.sin(sim.time*2.5)
 },dispose(){
  scene.remove(mesh,guide)
  for(const part of mesh.children)part.geometry.dispose()
  paint.dispose();beam.geometry.dispose();glow.dispose();hoop.dispose()
  for(const r of rings)r.material.dispose()
 }}
}

// Two independently fading exhaust ribbons, in world coordinates, make
// drift and steering legible against the moving city.
export function contrails(scene){
 const count=46,geo=new T.BufferGeometry()
 const p=new T.BufferAttribute(new Float32Array(count*2*6*3),3)
 const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
 geo.setAttribute('position',p);geo.setAttribute('color',colors)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,
  depthWrite:false,vertexColors:true,blending:T.AdditiveBlending}))
 mesh.frustumCulled=false;scene.add(mesh)
 let history=[],previous
 function update(sim){
  const c=sim.car
  if(!c.air||c.air!==previous)history=[]
  previous=c.air
  if(c.air&&c.boosting&&history[0]?.time!==sim.time){
   const f=frame(c.s),dir=new T.Vector3(...f.forward).multiplyScalar(Math.cos(c.a)).addScaledVector(new T.Vector3(...f.right),Math.sin(c.a))
   const right=new T.Vector3(...f.right).multiplyScalar(Math.cos(c.a)).addScaledVector(new T.Vector3(...f.forward),-Math.sin(c.a))
   const back=new T.Vector3(...c.air.p).addScaledVector(dir,-2.37*Math.cos(c.pitch)-.36*Math.sin(c.pitch))
    .addScaledVector(new T.Vector3(...f.up),.36*Math.cos(c.pitch)-2.37*Math.sin(c.pitch))
   if(c.space){
    right.set(1,0,0).applyQuaternion(c.space.q)
    back.set(0,.36,2.37).applyQuaternion(c.space.q).add(c.space.p)
   }
   history.unshift({time:sim.time,back,right})
  }
  history=history.filter(v=>sim.time-v.time<.45).slice(0,count)
  let n=0
  for(let i=1;i<history.length;i++)for(const k of [-1,1]){
   for(const [j,d] of [[0,1],[0,-1],[1,1],[1,-1],[1,1],[0,-1]]){
    const {time,back,right}=history[i-1+j],f=1-(sim.time-time)/.45
    p.setXYZ(n,...back.clone().addScaledVector(right,k*.67+d*.105*f).toArray())
    colors.setXYZ(n++,.3*f,.93*f*f,1.4*f)
   }
  }
  geo.setDrawRange(0,n);p.needsUpdate=colors.needsUpdate=true
 }
 return {update,dispose(){scene.remove(mesh);geo.dispose();mesh.material.dispose()}}
}
