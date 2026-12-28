import * as T from './three.js'
import {kit,rng,gold,bronze,ink,cream,lit,red,teal} from './hall-kit.js'
const pi=Math.PI
export function lantern(k,x,y,z,s=1){
 k.drum(x,y-.43*s,z,.052*s,.86*s,bronze)
 k.orb(x,y,z,.19*s,.31*s,.19*s,lit,2.4)
 k.cone(x,y+.32*s,z,.27*s,.21*s,bronze)
 k.orb(x,y+.51*s,z,.054*s,.12*s,.054*s,gold,-1)
 for(const h of [-.27,.22])k.drum(x,y+h*s,z,.18*s,.06*s,gold,-1)
}
export function palm(k,x,z,s=1){
 k.drum(x,.3*s,z,.43*s,.6*s,0xa14a38)
 k.drum(x,.57*s,z,.5*s,.13*s,gold,-1)
 for(let i=0;i<16;i++){
  const a=i*2.4,r=(.16+i*.034)*s
  k.orb(x+r*Math.cos(a),(.9+.075*(16-i))*s,z+r*Math.sin(a),.12*s,.62*s,.14*s,i%2?0x398267:0x276046,0,-a,-i*.105)
 }
}
export function column(k,x,z,h,r=.28,c=cream){
 k.drum(x,h/2,z,r,h,c)
 for(const [y,a,b,v] of [[.29,1.5,.55,c],[.09,1.74,.18,bronze],[.57,1.55,.1,gold],[.7,1.3,.08,c],[h-.41,1.15,.11,gold],[h-.24,1.44,.23,c],[h-.055,1.8,.12,gold]]){
  k.drum(x,y,z,r*a,b,v,v===gold?-1:0)
 }
}
export function shop(k,x,z,d,w,name,accent,awning=false){
 const at=(y,a,b,h,l,c,f=0,t=0)=>k.box(x-d*t,y,z+a,b,h,l,c,f)
 at(1.95,0,.15,3.9,w,bronze)
 at(1.69,0,.08,3.04,w-.19,0x3b2131,0,.13)
 for(const o of [-1,1]){
  for(const y of [.26,.97,1.68,2.39,3.1]){
   at(y,w*.29*o,.4,.06,w*.34,gold,-.8,.26)
   if(y>3)continue
   for(let j=-1;j<=1;j++){
    const a=w*(.29*o+.102*j)
    at(y+.205,a,.21,.37,w*.075,[0xca7646,accent,0xffd59b,0x934353,0xd6b09b][Math.floor(y*5+j+2)%5],.84,.32)
    at(y+.34,a,.025,.04,w*.067,lit,1.2,.433)
   }
  }
 }
 for(let i=-2;i<=2;i++)at(1.65,w*i*.23,.12,3.25,.07,gold,-1,.48)
 at(3.46,0,.28,.58,w-.05,ink,0,.34)
 k.sign(name,x-d*.5,3.47,z,w-.19,.54,-d*pi/2)
 at(3.85,0,.45,.1,w,lit,1.55,.36)
 if(awning)for(let j=-5;j<=5;j++){
  const a=j*w/11
  k.box(x-d*1.14,3.02,z+a,1.42,.065,w/11,j%2?accent:cream,0,0,d*.33)
  at(2.69,a,.08,.28,w/11,j%2?accent:cream,0,1.8)
 }
}
export function chandelier(k,x,h,z,r=1){
 k.drum(x,h+.92,z,.047,1.84,gold,-1)
 for(let b=1;b<=3;b++){
  const y=h-.55*(3-b)*r
  k.ring(x,y,z,.41*b*r,gold,-1)
  for(let i=0;i<b*10;i++){
   const a=i*2*pi/(b*10),u=x+.41*b*r*Math.sin(a),v=z+.41*b*r*Math.cos(a)
   k.orb(u,y-.14*r,v,.052*r,(.21+.05*(i%3))*r,.052*r,i%3?lit:0xffbf8c,1.68)
  }
 }
}
export function seat(k,x,z,c,angle=0){
 k.drum(x,.22,z,.075,.44,bronze)
 k.drum(x,.04,z,.25,.06,gold,-1)
 k.drum(x,.48,z,.33,.17,c)
 k.box(x+.26*Math.sin(angle),.79,z+.26*Math.cos(angle),.56,.56,.11,c,0,angle)
}
export function person(k,x,y,z,shirt,pants,hair,skin,hat=false){
 k.orb(x,y+1.57,z,.144,.186,.16,skin)
 k.orb(x,y+1.68,z-.025,.154,.11,.16,hair)
 k.drum(x,y+1.39,z,.079,.17,skin)
 k.orb(x,y+1.13,z,.235,.335,.145,shirt)
 if(hat){
  k.drum(x,y+1.74,z,.25,.038,cream)
  k.drum(x,y+1.8,z,.16,.125,gold)
  k.drum(x,y+1.78,z,.17,.04,red)
  for(let i=0;i<5;i++)k.orb(x,y+.99+i*.082,z,.233*Math.sin(.99+i*.19),.028,.144,ink)
 }
 for(const d of [-1,1]){
  k.rod([x+d*.2,y+1.31,z],[x+d*.264,y+1,z],.067,shirt)
  k.rod([x+d*.264,y+1,z],[x+d*.246,y+.8,z+.13],.049,skin)
  k.orb(x+d*.242,y+.77,z+.13,.05,.073,.05,skin)
 }
 k.orb(x,y+.88,z,.19,.13,.139,pants)
}
export function crowd(root,paths){
 const rand=rng(87),suit=[ink,red,cream,0xc17849,0x21687a,0x6a4078,0xc47986]
 const mesh=new T.InstancedMesh(new T.SphereGeometry(1,9,7),new T.MeshBasicMaterial(),paths.length*15)
 mesh.frustumCulled=false
 const o=new T.Object3D(),color=new T.Color()
 const people=paths.map(([x,a,b],i)=>({x,a,b,s:.84+.19*rand(),v:1.03+.35*rand(),offset:rand(),c:suit[(i+1)%7],skin:[0xb86b49,0xf8ba86,0x995134,0xe99d74][i%4]}))
 let j=0,paint=true
 function ball(x,y,z,w,h,d,c,a=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.x=a;o.updateMatrix()
  mesh.setMatrixAt(j,o.matrix)
  if(paint)mesh.setColorAt(j,color.setHex(c,T.LinearSRGBColorSpace))
  j++
 }
 root.add(mesh)
 return t=>{
  j=0
  for(const {x,a,b,s,v,offset,c,skin} of people){
   const f=(offset*2+t*v/(b-a))%2,dir=f<1?1:-1,z=a+(1-Math.abs(f-1))*(b-a)
   const step=Math.sin(t*v*4.9+offset*12)*dir,y=.04*step*step
   ball(x,y+s*1.12,z,.225,.33*s,.14,c)
   ball(x,y+s*1.54,z,.142,.2,.17,skin)
   ball(x,y+s*1.65,z-dir*.033,.151,.14,.178,ink)
   for(const d of [-1,1]){
    const dz=.155*d*step
    ball(x+d*.1,.72*s,z+dz/2,.093,.245*s,.1,ink,dz*2)
    ball(x+d*.1,.30*s,z+dz*1.53,.07,.25*s,.079,0x372532,dz*2.5)
    ball(x+d*.1,.067,z+dz*2.1+.04*dir,.083,.063,.145,ink)
    ball(x+d*.215,y+s*1.15,z-dz/2,.063,.195,.07,c,-dz*2)
    ball(x+d*.249,y+s*.91,z-dz*1.38,.048,.158,.044,skin,-dz*2)
    ball(x+d*.046,y+s*1.56,z+dir*.158,.019,.019,.021,ink)
   }
  }
  paint=false;mesh.instanceMatrix.needsUpdate=true
 }
}
