import * as T from './three.js'
import {kit,cream,bronze,gold,teal,ink,lit,red,rng} from './hall-kit.js'
import {arch,bridges} from './interiors.js'
import {shop,palm,column,lantern,person,crowd} from './fixtures.js'
const pi=Math.PI,{sin,cos}=Math
function bridge(k,z){
 for(let i=0;i<40;i++){
  const x=-6.4+i*.32,y=arch(x),h=arch(x+.32),angle=Math.atan2(h-y,.32)
  k.box(x+.16,(y+h)*.5-.123,z,.366,.24,3.11,0xf0cfa9,0,0,angle)
  for(const d of [-1,1]){
   const a=z+d*1.51
   k.box(x+.16,(y+h)*.5-.105,a,.358,.31,.17,i%2?0xdfac88:cream,0,0,angle)
   k.rod([x,y+.99,a],[x+.32,h+.99,a],.066,bronze)
   k.rod([x,y+.87,a],[x+.32,h+.87,a],.032,gold,-1)
   k.rod([x,y-.25,a],[x+.32,h-.25,a],.035,lit,1.64)
   k.drum(x,y+.47,a,.053,.94,cream)
   k.orb(x,y+.48,a,.089,.22,.089,cream)
   if(i%10===0)lantern(k,x,y+1.65,a,.82)
  }
 }
}
function gondola(root,side){
 const group=new T.Group(),k=kit(group,true)
 root.add(group)
 for(let i=-18;i<=18;i++){
  const t=i/18,z=t*3.42,w=.055+.59*(1-t*t),y=.033+.48*t**4
  k.box(.2*t**3,y-.2,z,w*2,.38,.202,0x100f1c)
  for(const s of [-1,1]){
   const x=.2*t**3+s*w
   k.box(x,y+.052,z,.06,.12,.22,ink)
   k.box(x,y+.11,z,.06,.026,.222,gold,-1)
  }
 }
 for(const z of [-.94,.8]){
  k.box(0,.114,z,1.1,.2,.54,red)
  k.box(0,.38,z-.28,1.06,.55,.12,0x880f31,0,0,0,-.14)
  for(const d of [-1,1])k.orb(.47*d,.58,z-.27,.061,.18,.08,gold,-1)
 }
 k.box(.2,.68,3.47,.08,.58,.1,cream,-.7)
 for(let i=0;i<6;i++)k.box(.2,.54+.08*i,3.58,.07,.034,.22,cream,-.7)
 k.orb(.2,1.05,3.51,.05,.17,.21,cream,-.9)
 person(k,-.05,.15,-2.07,cream,ink,bronze,0xbe7751,true)
 for(const d of [-1,1])k.rod([-.05+d*.11,.2,-2.07+d*.13],[-.05+d*.095,1,-2.07],.10,ink)
 k.rod([-.39,1.54,-1.94],[1.4,-.45,-2.92],.04,gold)
 k.finish()
 return (z,t,aboard)=>{
  group.visible=!aboard||side<0
  const facing=aboard?-aboard:side
  const station=aboard?z: Math.max(-10.4,Math.min(26.4,z))
  const under=bridges.some(b=>Math.abs(b-station+facing*2.07)<2.4)
  group.position.set(aboard?0:side*1.28,-.31+.044*sin(t*2),station)
  group.scale.y=under&&!aboard?.85:1
  group.rotation.set(.012*sin(t),facing===1?0:pi,.037*sin(1.8*t))
 }
}
function palazzo(k,map){
 const {block}=map
 const z=-27.5
 k.drum(0,.23,z,2.98,.46,cream)
 k.drum(0,.49,z,2.76,.12,0x33cee0,1)
 k.ring(0,.47,z,2.93,gold,-1)
 for(let i=0;i<36;i++){
  const a=i*pi/18
  k.orb(sin(a)*2.55,.67,z+cos(a)*2.55,.21,.17,.21,i%3?0xde4269:cream,1)
 }
 for(let i=0;i<5;i++){
  const y=i*1.06+.7,r=2.1-.29*i
  k.drum(0,y,z,r,.18,gold,-1)
  k.drum(0,y+.51,z,r-.17,1,0x218b97,1)
  k.ring(0,y+.1,z,r,lit,1.8)
 }
 k.orb(0,6,z,.99,.99,.99,gold,-1.3)
 for(let j=0;j<5;j++){
  k.ring(0,5.72+j*.14,z,1.22-j*.03,lit,1.6)
 }
 for(const d of [-1,1]){
  k.box(0,7,d*38.1,22,14,.24,d<0?0xe7ab78:0xe2b28b)
  for(let i=-2;i<=2;i++){
   const x=i*4
   k.box(x,2,d*37.85,3.47,4,.24,teal)
   for(let j=-1;j<=1;j++)k.box(x+j*1.27,2,d*37.7,.066,3.98,.1,gold,-1)
   for(const h of [6.45,10.6]){
    k.box(x,h,d*37.9,2.32,2.96,.32,bronze)
    k.box(x,h,d*37.7,2,2.73,.15,0xffba65,1.06)
    k.box(x,h,d*37.54,.1,2.75,.1,teal)
    k.box(x,h,d*37.54,2,.1,.1,teal)
   }
   if(i!==2)column(k,x+2,d*37.47,5)
  }
  for(const h of [4.95,8.42,14])k.box(0,h,d*37.66,22,.24,.84,cream)
  k.sign(d<0?'THE  PALAZZO':'THE  VENETIAN',0,4.87,d*37.12,8,1.01,d===1?pi:0)
  for(let x of [-8,8]){
   palm(k,x,d*35.7,1.15);block(x,d*35.7,1,1)
  }
 }
}
function tower(k){
 k.box(-1.76,12,-36,4,24,3.8,0xd67b48)
 for(let i=0;i<5;i++){
  k.box(-3.34+i*.79,12,-34,.18,24,.24,0xf4bd82)
  k.box(-3.32+i*.79,22,-33.79,.48,2.5,.23,ink)
 }
 for(const h of [17,20,23.5,24])k.box(-1.76,h,-36,4.54,.33,4.46,cream)
 k.cone(-1.76,27,-36,2.94,6,teal)
 k.orb(-1.76,30,-36,.22,.51,.22,gold,-1)
 k.orb(-1.76,18.44,-33.65,1.26,1.26,.20,lit,1.37)
 k.ring(-1.76,18.44,-33.42,1.22,bronze,0,true)
 k.rod([-1.76,18.44,-33.38],[-2.45,18.84,-33.38],.061,ink)
 k.rod([-1.76,18.44,-33.38],[-1.32,19.41,-33.38],.043,ink)
}
const shops=['GELATO','LA MODA','THE  ATRIUM','CAFFÈ','VENEZIA','SETA','SAN MARCO','BOTTEGA','LA PERLA','CANALETTO','OSTERIA','ACQUA']
export function venice(root,k,map){
 const rand=rng(325)
 const tones=[0xd98969,0xf3c890,0xe69780,0xe3bd9c,0xc77358,0xf4d6af]
 map.stone=[.88,.76,.62]
 palazzo(k,map);tower(k)
 for(const side of [-1,1]){
  const X=n=>n*side
  for(let j=0;j<12;j++){
   const z=-33+j*6,h=11.6+Math.floor(rand()*4)*1.23
   const x=X(10.48)
   const accent=[red,teal,0x624082,0xb14c35][Math.floor(4*rand())]
   k.box(X(11.55),h/2,z,1.4,h,6,tones[Math.floor(rand()*6)])
   shop(k,X(10.7),z,side,5.62,shops[side===1?j:11-j],accent,j%3!==2)
   for(const y of [4.25,8.05,h,h+.31])k.box(X(10.62),y,z,.89,.19,6.04,cream)
   for(const y of [5.99,9.78]){
    for(const offset of [-1.74,0,1.74]){
     const a=z+offset
     k.box(x,y,a,.74,2.34,1.38,cream)
     k.box(X(10.07),y,a,.11,2.08,1.14,0x442b36)
     k.box(X(9.98),y,a,.13,1.9,.91,rand()<.51?0xffb779:0x355460,1)
     k.box(X(9.84),y,a,.15,2,.067,ink)
     k.box(X(9.86),y+.25,a,.18,.069,1.03,ink)
     k.orb(X(10.02),y+1.07,a,.1,.46,.59,cream)
     if(j%2===1)for(const d of [-1,1])k.box(X(9.96),y,a+d*.67,.18,2,.28,teal)
    }
    if(y<8||j%2){
     k.box(X(9.9),y-1.2,z,1.72,.2,5.77,cream)
     k.box(X(9.18),y-.41,z,.1,.094,5.68,bronze)
     for(let j=-9;j<=9;j++)k.drum(X(9.2),y-.8,z+.308*j,.047,.8,bronze)
     for(let i=0;i<21;i++){
      const z1=z+rand()*4.84
      k.orb(X(9.07),y-.65-rand()*.18,z1-2.42,.19,.18,.22,i%3?0x387648:0xe7334d)
     }
    }
   }
   const cx=X(7.68)
   column(k,cx,z-3,3.32,.242)
   map.block(cx,z-3,.76,.76)
   // The portico arches spring from each stone capital.
   for(let i=0;i<16;i++){
    const a=(i+.5)*pi/16
    k.box(cx,3.3+2.68*sin(a),z+2.98*cos(a),.56,.33,.653,i===7||i===8?0xdf9557:cream,0,0,0,pi/2-a)
   }
   k.box(X(9.23),6.09,z,3.44,.25,6.01,0xf7c195)
   if(j%2===0){
    palm(k,X(8.08),z-1.92,.88);map.block(X(8.08),z-1.92,.69,.69)
   }
  }
  k.box(X(3.79),-.4,8,.22,1.04,44.1,0x955e44)
  k.box(X(3.81),.095,8,.38,.22,44.14,cream)
  for(let a=-14;a<=30;a+=2){
   if(bridges.some(b=>Math.abs(a-b)<=2.1))continue
   k.drum(X(3.85),.54,a,.076,1.04,bronze)
   if(a%6===0||a===-14){
    k.drum(X(3.85),1.22,a,.078,2.37,ink)
    lantern(k,X(3.85),2.65,a,1.26)
   }else k.orb(X(3.85),1.1,a,.115,.115,.115,gold,-1)
   if(!bridges.some(b=>Math.abs(a+1-b)<3)&&a<30){
    k.box(X(3.85),1.02,a+1,.092,.08,2,gold,-.7)
    for(let j=0;j<6;j++)k.drum(X(3.85),.57,a+j/3,.024,.91,bronze)
   }
  }
  for(const z of [28,21,6,-12])for(let j=0;j<14;j++)k.drum(X(3.42),-.42+j*.198,z,.12,.2,j%2?cream:red)
 }
 for(const z of [30,-14])k.box(0,-.3,z,7.7,.66,.17,bronze)
 for(const z of bridges)bridge(k,z)
 const boats=[gondola(root,-1),gondola(root,1)]
 const visitors=crowd(root,[[5.66,-33,32],[-6.3,-33,33],[5.9,-13,25],[-5.78,-11,31],[5.7,-29,33],[-5.45,-34,-15],[-6.9,-32,31],[6.7,-33,31]])
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0x7cfff7}),300)
 const o=new T.Object3D()
 root.add(drops)
 return (t,p)=>{
  visitors(t)
  boats.forEach((boat,i)=>boat(p.boat?p.z:i?8-18*cos(t*.134):8+17*cos(t*.122),t,p.boat))
  for(let i=0;i<300;i++){
   const a=i*2.4,m=i%5,f=(i*.083+t*1.4)%1,r=2.12-.29*m+.23*f
   o.position.set(r*cos(a),.74+m*1.06-.99*f*f,-27.5+r*sin(a))
   o.scale.set(.028,.04+f*.17,.028);o.updateMatrix();drops.setMatrixAt(i,o.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
}
