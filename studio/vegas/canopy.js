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
 const root=new T.Group(),pilot=skydiver(),wing=parafoil()
 root.add(wing,pilot);scene.add(root);root.visible=false
 const matrix=new T.Matrix4()
 function pose(c,camera,roofs){
  const {p,f,bank,opening,look,tilt,first,time}=c.glide
  root.position.copy(p)
  matrix.makeBasis(f.right,f.up,f.forward.clone().negate())
  root.quaternion.setFromRotationMatrix(matrix)
  root.rotateY(-c.yaw)
  pilot.rotation.z=bank*.24
  pilot.rotation.x=.2*(1-opening)
  wing.visible=opening>.001
  wing.rotation.z=bank*.78+.016*Math.sin(time*2.8)
  wing.rotation.x=-.06*(1-opening)+.018*Math.sin(time*2)
  wing.scale.set(.08+.92*opening,.07+.93*opening,.2+.8*opening)
  wing.position.y=1.56*(1-opening)
  // Pull back as the wing fills, and return to the exact walking frame
  // just above touchdown, including the longitudinal grade at the rim.
  const transition=T.MathUtils.smoothstep(time,0,.84)*T.MathUtils.smoothstep(c.glide.clearance,0,5)
  const chase=first?0:transition
  const up=camera.up.copy(f.up)
  const forward=f.forward.clone()
  let a=c.yaw+look
  if(transition<1&&Math.abs(f.x)<f.edge&&f.alt<270){
   const ground=roadFrame(c.s,c.x)
   up.lerp(new V(...ground.up),1-transition).normalize()
   forward.lerp(new V(...ground.forward),1-transition).normalize()
   const delta=roadAngle(ground,c.yaw)-a
   a+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-transition)
  }
  forward.multiplyScalar(Math.cos(a)).addScaledVector(f.right,Math.sin(a))
  up.applyAxisAngle(forward,-bank*.21*transition)
  const narrow=camera.aspect<.87
  camera.near=.075
  camera.fov=T.MathUtils.lerp(narrow?96:76,narrow?87:57,chase)
  const pitch=.12+transition*(tilt+.15)+chase*.16
  const dir=forward.multiplyScalar(Math.cos(pitch)).addScaledVector(up,-Math.sin(pitch))
  const focus=p.clone().addScaledVector(up,1.76+1.52*chase)
  camera.position.copy(focus)
  if(!first){
   const range=chase*(narrow?Math.max(13,6.4/camera.aspect):12.2)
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
