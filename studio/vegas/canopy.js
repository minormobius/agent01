import * as T from './three.js'
import {shapes} from './shapes.js'
import {chart} from './space.js'
import {roadFrame,roadAngle} from './ribbon.js'

const V=T.Vector3
const suit=0x201934,trim=0xffb243,boot=0x0c0a1a,mint=0x63faff,pink=0xff3169
function skydiver(){
 const g=shapes()
 g.oval(0,1.14,0,.216,.345,.16,suit)
 g.oval(0,1.35,0,.258,.115,.174,trim)
 g.oval(0,1.21,.145,.205,.26,.108,boot)
 g.box(0,1.21,.228,.24,.28,.058,pink)
 g.box(0,1.29,.26,.155,.031,.014,mint)
 g.oval(0,1.635,-.028,.158,.174,.161,trim,16,10)
 g.oval(0,1.637,-.111,.159,.106,.115,boot,16)
 g.oval(0,1.676,-.15,.144,.034,.098,mint)
 g.rod([0,1.36,0],[0,1.55,0],.1,boot)
 for(const d of [-1,1]){
  const shoulder=[d*.205,1.36,0],elbow=[d*.39,1.31,-.035],hand=[d*.412,1.64,-.166]
  g.rod(shoulder,elbow,.091,trim,.068)
  g.oval(...elbow,.07,.068,.07,suit)
  g.rod(elbow,hand,.072,suit,.046)
  g.oval(...hand,.064,.078,.065,boot)
  g.rod([d*.142,.883,.08],[d*.166,1.415,.13],.029,mint)
  g.rod([d*.17,1.39,.1],[d*.36,1.88,-.02],.021,boot)
  g.rod([d*.36,1.88,-.02],hand,.013,pink)
  const knee=[d*.185,.65,-.32],foot=[d*.15,.194,-.17]
  g.rod([d*.099,.96,0],knee,.124,suit,.098)
  g.oval(...knee,.096,.11,.106,trim)
  g.rod(knee,foot,.092,suit,.07)
  g.rod([d*.23,.634,-.295],[d*.195,.21,-.135],.024,trim)
  g.oval(d*.15,.123,-.235,.088,.101,.16,boot)
  g.box(d*.15,.047,-.243,.152,.04,.235,mint)
 }
 return g.mesh()
}

// The same body in an arched freefall and a spread tracking pose. Fold
// each fabric cell into a seam in the first pose, then interpolate its
// vertices with the limbs as the pilot opens the suit.
function trackingPose(open){
 const g=shapes()
 g.oval(0,0,-.2,.218,.146,.41,suit)
 g.oval(0,.02,-.46,.274,.138,.15,trim)
 g.oval(0,.02,.066,.206,.133,.15,boot)
 g.oval(0,.12,-.21,.181,.105,.29,boot)
 g.box(0,.197,-.207,.226,.068,.35,pink)
 g.box(0,.234,-.33,.19,.008,.035,mint)
 g.rod([0,.03,-.47],[0,.08,-.68],.097,boot)
 g.oval(0,.095,-.705,.155,.159,.182,trim,16,10)
 g.oval(0,.094,-.788,.156,.123,.123,boot,16)
 g.oval(0,.154,-.818,.15,.049,.101,mint,16)
 for(const d of [-1,1]){
  const shoulder=[d*.2,.02,-.47]
  const elbow=open?[d*.558,.027,-.364]:[d*.535,.063,-.4]
  const hand=open?[d*.9,.019,-.256]:[d*.637,.28,-.684]
  g.rod(shoulder,elbow,.1,trim,.076)
  g.rod(elbow,hand,.078,suit,.048)
  g.oval(...elbow,.081,.081,.086,pink)
  g.oval(...hand,.072,.059,.087,boot)
  g.oval(hand[0]*.98,hand[1]+.042,hand[2],.045,.026,.048,mint)
  g.rod([d*.166,.13,-.476],[d*.143,.129,.031],.021,mint)
  g.rod([d*.082,.24,-.227],[0,.24,-.142],.015,boot)
  const hip=[d*.096,0,.073],knee=[d*.234,.005,.506]
  const foot=open?[d*.354,.04,.987]:[d*.33,.4,.739]
  g.rod(hip,knee,.125,suit,.089)
  g.rod(knee,foot,.1,suit,.068)
  g.oval(...knee,.098,.098,.101,pink)
  g.rod([d*.27,.085,.51],[foot[0]+d*.026,foot[1]+.049,foot[2]],.023,trim)
  g.oval(...foot,.086,.095,.135,boot)
  g.oval(foot[0],foot[1]+.026,foot[2]+.097,.081,.062,.044,mint)
  // Ram-air cells span wrist to shin. Give each one a raised spine
  // and sweep the two trailing edges toward the boots.
  function panel(u,t){
   const x=.16+.69*u
   const z=-.45+.213*u+(.998-.548*u)*t
   const camber=.037+.05*Math.sin(t*Math.PI)+.014*Math.sin(Math.PI*(u*8%1))
   if(!open)return [d*.125,.024,-.41+.65*t]
   return [d*(x-.51*u*t+.095*t),camber,z]
  }
  const cuts=[0,.08,.34,.53,.59,.84,.94,1]
  for(let i=0;i<16;i++)for(let k=0;k<cuts.length-1;k++){
   const u=i/16,v=(i+1)/16,t=cuts[k],r=cuts[k+1]
   const col=[boot,trim,pink,mint,suit,pink,boot][k]
   g.quad(panel(u,t),panel(v,t),panel(v,r),panel(u,r),col,i%2?.77:1)
  }
  function tail(x,t){
   return open?[d*x*(.117+.23*t),.048+.028*Math.sin(x*12.566),.12+.84*t]:[0,0,.12+.5*t]
  }
  for(let i=0;i<8;i++)for(let k=0;k<cuts.length-1;k++){
   const u=i/8,v=(i+1)/8,t=cuts[k],r=cuts[k+1]
   const col=[boot,suit,pink,trim,pink,mint,boot][k]
   g.quad(tail(u,t),tail(v,t),tail(v,r),tail(u,r),col,i%2?.84:1)
  }
 }
 return g.geometry()
}

function flyer(){
 const geometry=trackingPose(false)
 geometry.morphAttributes.position=[trackingPose(true).attributes.position]
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.rotation.order='ZXY'
 return mesh
}

// A closed ram-air wing. Each rib has a rounded leading edge, a thin
// trailing edge and a little extra fabric between the suspension points.
function parafoil(){
 const g=shapes(),cells=18
 const point=(i,t,upper)=>{
  const u=2*i/cells-1
  const chord=2.63-.7*u*u
  const loft=Math.sin(Math.PI*t)**.62
  const seam=Math.sin(Math.PI*(i%1))
  const camber=loft*(upper?.37+.104*seam:-.08-.065*seam)
  return [4.22*u,7.02-1.4*u*u+camber+.26*t,t*chord-chord*.54+.33*u*u]
 }
 const stops=[0,.035,.12,.26,.45,.65,.85,1]
 for(let i=0;i<cells;i++){
  const n=Math.min(i,cells-i-1)
  for(let j=0;j<4;j++)for(let k=0;k<stops.length-1;k++){
   const l=i+j/4,r=l+.25,t=stops[k],b=stops[k+1]
   let col=[suit,mint,suit,pink,pink,0xff6449,trim,trim,0xffecaf][n]
   if(k===0||k===6)col=n===1?mint:0x431f49
   if(k===5&&n>=2)col=pink
   const dim=[.78,1,.96,.72][j]
   for(const top of [false,true]){
    g.quad(point(l,t,top),point(r,t,top),point(r,b,top),point(l,b,top),col,dim*(top?1:.79))
   }
   if(l===0||r===cells){
    const e=l===0?l:r
    g.quad(point(e,t,true),point(e,t,false),point(e,b,false),point(e,b,true),mint)
   }
  }
  if(i%2===0){
   const d=i<cells/2?-1:1
   for(const t of [.2,.86]){
    const riser=[d*.36,1.88,-.02],split=[d*(.7+Math.abs(i-8)*.13),3.54,t-.5]
    g.rod(riser,split,.012,0xf7ddb8,.008,4)
    for(const k of [i,i+2])g.rod(split,point(k,t,false),.009,0xffebdd,.008,4)
   }
  }
 }
 return g.mesh()
}

export function canopy(scene){
 const root=new T.Group(),pilot=skydiver(),wing=parafoil(),body=flyer()
 root.add(wing,pilot,body);scene.add(root);root.visible=false
 const matrix=new T.Matrix4()
 function pose(c,camera,roofs){
  const {p,f,bank,opening,look,tilt,first,time,spread,speed,pitch:path}=c.glide
  root.position.copy(p)
  matrix.makeBasis(f.right,f.up,f.forward.clone().negate())
  root.quaternion.setFromRotationMatrix(matrix)
  root.rotateY(-c.yaw)
  const track=1-opening
  const rush=T.MathUtils.smoothstep(speed,20,62)
  pilot.visible=opening>=.46
  body.visible=!pilot.visible
  body.morphTargetInfluences[0]=spread
  body.position.y=1.1+.024*Math.sin(time*5)
  body.rotation.z=bank*.92+.023*Math.sin(time*4)
  body.rotation.x=T.MathUtils.lerp(-path*(.26+.42*spread),1.35,1-track*track)
  pilot.rotation.z=bank*.24
  pilot.rotation.x=.2*(1-opening)
  wing.visible=opening>.001
  wing.rotation.z=bank*.78+.016*Math.sin(time*2.8)
  wing.rotation.x=-.06*(1-opening)+.018*Math.sin(time*2)
  wing.scale.set(.08+.92*opening,.07+.93*opening,.2+.8*opening)
  wing.position.y=1.56*(1-opening)
  // Pull back as the wing fills, and return to the exact walking frame
  // just above touchdown, including the longitudinal grade at the rim.
  const openLanding=opening===1
  const transition=T.MathUtils.smoothstep(time,0,.84)*T.MathUtils.smoothstep(c.glide.clearance,0,openLanding?5:1)
  const chase=first?0:transition
  const up=camera.up.copy(f.up)
  const forward=f.forward.clone()
  // In chase view, look over the shoulder at the curved lip as gravity
  // rotates. Keep the first-person sightline along the flight path.
  const arc=chase*T.MathUtils.smoothstep(f.out/Math.max(.01,f.alt+2.07),0,1)
  let a=c.yaw+look-.85*arc*c.glide.side
  if(transition<1&&Math.abs(f.x)<f.edge&&f.alt<270){
   const ground=roadFrame(c.s,c.x)
   up.lerp(new V(...ground.up),1-transition).normalize()
   forward.lerp(new V(...ground.forward),1-transition).normalize()
   const delta=roadAngle(ground,c.yaw)-a
   a+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-transition)
  }
  forward.multiplyScalar(Math.cos(a)).addScaledVector(f.right,Math.sin(a))
  up.applyAxisAngle(forward,-bank*(.21+.23*spread)*transition)
  const narrow=camera.aspect<.87
  camera.near=.075
  camera.fov=T.MathUtils.lerp(narrow?96:76,narrow?87:57,chase)
  camera.fov+=track*rush*(narrow?6:11)
  const lookDown=T.MathUtils.clamp(path*.71,-.14,1.01)
  const pitch=T.MathUtils.clamp(.12+transition*(tilt+.15+track*lookDown*(1-arc)+arc*.59)+chase*(.16+.022*track),-1.36,1.5)
  const dir=forward.multiplyScalar(Math.cos(pitch)).addScaledVector(up,-Math.sin(pitch))
  const focus=p.clone().addScaledVector(up,1.76+chase*(.16+1.36*opening))
  camera.position.copy(focus)
  if(!first){
   const close=narrow?Math.max(3.5,2.04/camera.aspect):3.35
   const wide=narrow?Math.max(13,6.4/camera.aspect):12.2
   const range=chase*T.MathUtils.lerp(close,wide,opening)
   // Pull the chase camera forward when the jumper passes a facade.
   let d=.45
   for(;d<=range;d+=.45){
    const sample=focus.clone().addScaledVector(dir,-d)
    const at=chart(sample,c.s)
    if(Math.abs(at.x)<at.edge&&at.h<roofs.sample(at.s,at.x).h+.23)break
   }
   const distance=d>range?range:Math.max(0,d-.45)
   camera.position.addScaledVector(dir,-distance)
   root.visible=distance>1.25
  }
  camera.lookAt(camera.position.clone().add(dir))
 }
 return {root,pose}
}
