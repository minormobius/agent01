// A stage is a swept surface. X points across the deck, N out of it,
// T along the pole. Use the same frame for the metalwork and the hands.
import {Vector3 as V,Quaternion,Euler} from './three.js'
export const tau=2*Math.PI
export const acts=[
 {id:'cinquefoil',name:'Cinquefoil',seconds:32,turns:1,segments:400},
 {id:'torus',name:'Torus',seconds:24,turns:1,segments:256},
 {id:'mobius',name:'Möbius',seconds:36,turns:2,segments:256}
]
const {sin,cos}=Math
const up=new V(0,1,0)
export const center=new V(0,4.86,0)

// winding number two about the axis, five about the section. The
// alternating height of the five crossings is never allowed to vanish.
export function path(act,phase){
 const t=phase*tau
 const knot=act===0,ring=act===1
 const tilt=knot?.79+.19*sin(t*2):ring?.45+.29*sin(2*t):.43+.32*sin(2*t)
 const spin=knot?-1.15+.36*sin(t):ring?t:.52*sin(2*t)
 const turn=new Quaternion().setFromEuler(new Euler(tilt,.21*sin(2*t),0,'YXZ'))
 turn.multiply(new Quaternion().setFromAxisAngle(up,spin))
 function point(u){
  let a=u,r,h
  if(knot){
   a=2*u;r=2.95+1.14*cos(5*u)
   h=(1.10+.14*sin(t*3))*sin(5*u)
  }else if(ring){
   r=3.22+.34*cos(3*u-2*t)+.15*sin(2*u+t)
   h=.72*sin(3*u-2*t)+.24*sin(2*u+3*t)
  }else{
   r=3.38+.24*sin(3*u+2*t)
   h=.53*sin(2*u-2*t)
  }
  return new V(r*sin(a),h,r*cos(a))
 }
 function frame(u){
  const c=point(u)
  const T=point(u+.0001).sub(point(u-.0001)).normalize()
  const X=new V().crossVectors(T,up).normalize()
  // Only the last act has an antiperiodic frame. The deck joins after
  // one circuit with the width coordinate reversed, its rail after two.
  const twist=knot?.22*sin(5*u+t):ring?.74*sin(3*u+t):u/2+.62*sin(u-2*t)
  X.applyAxisAngle(T,twist)
  const N=new V().crossVectors(X,T)
  const w=knot?.44:ring?1.02+.12*cos(3*u-2*t):1.18
  const h=knot?.135:ring?.70+.12*sin(3*u+t):.092
  for(const v of [X,T,N,c])v.applyQuaternion(turn)
  c.add(center)
  const rail=c.clone().addScaledVector(N,h+(knot?.43:ring?.6:.58))
  return {c,X,T,N,w,h,rail}
 }
 const u=(knot?1.22:.58)+acts[act].turns*t+.083*sin((act===2?6:5)*t)
 return {act,frame,u,pose:frame(u),turn,t}
}

export function orbitPosition(yaw,pitch,distance){
 return new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(center)
}

// Keep the public aisle between the footlights and the banquettes.
export function aisle(p,dx,dz){
 p.x+=dx;p.z+=dz
 const r=Math.hypot(p.x,p.z)
 if(!r){p.z=6.5;return}
 const k=Math.max(6.35,Math.min(10.95,r))/r
 p.x*=k;p.z*=k
}
