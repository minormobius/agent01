import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const V=(...x)=>new T.Vector3(...x);
const pi=Math.PI,sin=Math.sin,cos=Math.cos,tau=pi*2;
let seed=85293;
export const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const ivory=surf(0xf8c591,0x421f12),claw=surf(0xbb6345),amber=surf(0xea8440,0x582507),rope=surf(0xd7854c,0x3a1a10),rib=surf(0xffe2b1,0x61361c),shell=surf(0xa1493b,0x3b110a),dark=surf(0x290e16),meat=surf(0xc83b57,0xab2631),nerve=surf(0xff7e63,0x440609),eye=surf(0x0b1419,0x000407,110),limb=surf(0xd27357,0x3f0914),living=surf(0xd89368,0x643025);
const lit=hex=>new T.MeshBasicMaterial({color:hex,toneMapped:false});
const aqua=lit(0x72fffc),blue=lit(0x32e8e7),fire=lit(0xffb447),shine=lit(0xfff9de);
function surf(color,emissive=0x160503,shininess=38){return new T.MeshPhongMaterial({color,emissive,emissiveIntensity:.14,shininess,specular:0x705136,side:T.DoubleSide})}
const ball=new T.SphereGeometry(1,12,8),blip=new T.SphereGeometry(1,6,5);
function mesh(g,geo,mat,at=V()){
 const m=new T.Mesh(geo,mat);m.position.copy(at);g.add(m);return m;
}
function egg(g,at,s,mat,r=0){
 const m=mesh(g,s[0]<.12?blip:ball,mat,at);m.scale.set(...s);m.rotation.z=r;return m;
}
export function line(g,points,radius,mat,detail=0,segments=6){
 const curve=new T.CatmullRomCurve3(points);
 const n=detail||Math.max(3,points.length*2);
 const geo=new T.TubeGeometry(curve,n,1,segments,false);
 const a=geo.attributes.position;
 for(let j=0;j<=n;j++){
  let t=j/n,p=curve.getPointAt(t),r=typeof radius==='function'?radius(t):radius;
  for(let i=0;i<=segments;i++){
   let f=j*(segments+1)+i;
   a.setXYZ(f,p.x+(a.getX(f)-p.x)*r,p.y+(a.getY(f)-p.y)*r,p.z+(a.getZ(f)-p.z)*r)
  }
 }
 return mesh(g,geo,mat);
}
function combine(g){
 const groups=new Map();
 g.updateMatrixWorld(true);
 const pick=[];
 g.traverse(o=>{if(o.isMesh){
   const a=groups.get(o.material)||[];a.push(o.geometry.clone().applyMatrix4(o.matrixWorld));groups.set(o.material,a);pick.push(o)}});
 pick.forEach(o=>o.removeFromParent());
 for(const [m,a] of groups){const geometry=mergeGeometries(a);mesh(g,geometry,m);a.forEach(b=>b.dispose())}
 return g;
}
const map=(()=>{
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [v,a] of [[0,1],[.06,.8],[.16,.45],[.34,.18],[.65,.047],[1,0]])g.addColorStop(v,'rgba(255,255,255,'+a+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c);
})();
const glowMaterials={};
export function glow(g,p,size,color=0x40ffee,strength=.72){
 const key=color+':'+strength;
 const m=glowMaterials[key]??=new T.SpriteMaterial({map,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false,toneMapped:false,opacity:strength});
 const s=new T.Sprite(m);s.scale.set(size,size,1);s.position.copy(p);g.add(s);return s;
}
function point(g,p,c,power,reach){
 let l=new T.PointLight(c,power,reach,1.8);l.position.copy(p);g.add(l);return l;
}
function wick(g,p,s,cold=false){
 const a=cold?aqua:fire;
 egg(g,p,[s,s*1.64,s],a);
 egg(g,p.clone().add(V(0,s*1.43,0)),[s*.91,s*.5,s*.91],claw);
 egg(g,p.clone().add(V(0,-s*1.43,0)),[s*.69,s*.42,s*.69],claw);
 glow(g,p,s*24,cold?0x0afafa:0xff630e,.87);
}
function lamp(g,p,dy,s,cold){
 let q=p.clone().add(V(0,-dy,0));line(g,[p,p.clone().lerp(q,.5),q],.012,rope);wick(g,q,s,cold);
}
function lash(g,a,b,bow,n=0,cold=false){
 const path=new T.CatmullRomCurve3([a,a.clone().lerp(b,.5).add(V(0,-bow,.08)),b]);
 line(g,path.getPoints(8),.015,rope,12);
 for(let i=0;i<n;i++)lamp(g,path.getPoint((i+1)/(n+1)),.06+R()*.24,.033+R()*.026,cold);
}
// Segmented tail with overlapping shell plates. The hollow, larger cast of
// the same form is used as a shingled house.
function carapace(g,p,tangent,s,mat){
 const tile=egg(g,p,[s*.84,s*1.13,s],mat);
 tile.quaternion.setFromUnitVectors(V(1,0,0),tangent.clone().normalize());
 const band=mesh(g,new T.TorusGeometry(s*.955,.044*s,5,14),rib,p.clone().addScaledVector(tangent,.18*s));
 band.quaternion.setFromUnitVectors(V(0,0,1),tangent.clone().normalize());
}
function animal(){
 const g=new T.Group();
 egg(g,V(.16,.018,0),[.31,.119,.126],living,.07);
 egg(g,V(.21,.06,0),[.21,.067,.11],claw,.14);
 line(g,[V(.24,.11,0),V(.42,.13,0),V(.59,.16,0)],t=>.031*(1.-t)+.001,ivory,6);
 for(const d of [-1,1]){
  egg(g,V(.374,.081,d*.094),[.072,.072,.055],eye);
  egg(g,V(.40,.103,d*.133),[.016,.018,.008],shine);
  line(g,[V(.37,.06,d*.061),V(.62,.12,d*.113),V(.91,.29,d*.22),V(1.11,.21,d*.36)],t=>.008*(1-t)+.001,ivory,11,4);
  line(g,[V(.36,.033,d*.06),V(.57,-.01,d*.14),V(.78,-.12,d*.19)],.004,limb,5,4);
  for(let j=0;j<7;j++){
   let x=.31-j*.065;
   line(g,[V(x,-.03,d*.054),V(x-.066,-.155,d*.09),V(x+.036,-.252+j*.008,d*.068)],t=>.012*(1.-t)+.002,ivory,5,4);
  }
  for(let j=0;j<3;j++)egg(g,V(.26-j*.11,-.055,d*.104),[.039,.031,.023],aqua);
  for(let i=0;i<3;i++){
   let w=egg(g,V(-.78,.018+i*.04,d*i*.048),[.16,.03,.039],limb,-.36+i*.34);w.rotation.y=.18*i*d;
  }
 }
 for(let j=0;j<6;j++){
  let x=-.075-.106*j,y=-.035*sin(j*.65);
  let s=.107-j*.009;
  egg(g,V(x,y,0),[.108,s,s],j%2?claw:living);
  egg(g,V(x,y-.073,.0),[.047,.041,s*.9],aqua);
  line(g,[V(x,y-.03,0),V(x-.06,y-.13,0),V(x-.155,y-.20,0)],t=>.017*(1.-t)+.003,ivory,4,4);
 }
 return combine(g);
}
// Each shrimp is batched by material. Tail flex and the travelling beat
// of its swimming legs are applied in local space before its body's turn.
const beat={value:0};
export function swimClock(t){beat.value=t}
let original;
export function krill(g,p,size=1){
 const swimmer=new T.Group();
 if(!original){
  original=animal();
  for(const mesh of original.children){
   const m=mesh.material=mesh.material.clone();
   m.onBeforeCompile=s=>{
    s.uniforms.beat=beat;
    s.vertexShader='uniform float beat;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      float phase=beat*6.3+modelMatrix[3].x*1.27;
      float foot=1.-smoothstep(-.25,-.10,position.y);
      float tail=1.-smoothstep(-.90,-.25,position.x);
      transformed.y+=.125*tail*tail*sin(phase-position.x*3.);
      transformed.x+=.062*foot*sin(phase*2.+position.x*19.);
      transformed.z+=.04*tail*sin(phase*.5);
      transformed.y+=.034*sin(phase*.7)*smoothstep(.53,1.12,position.x);
    `);
   };
  }
 }
 const body=original.clone();
 swimmer.add(body);body.name='arthropod';
 glow(body,V(.21,-.084,.01),1.65,0x0fffe8,.96);glow(body,V(-.37,-.08,0),1.13,0x3affee,.66);
 swimmer.scale.setScalar(size);swimmer.position.copy(p);g.add(swimmer);return swimmer;
}
// Vaulted deflector. Strung ribs shelter the brood in the lee of the arch.
function arch(g,z,r,base,depth,solids){
 for(const side of [-1,1]){
  const p=t=>V(side*(r*(1.-Math.pow(t,2.6))+.19*sin(6.*t)),base+(r*1.98)*sin(t*1.51),z+depth*t);
  line(g,Array.from({length:12},(_,i)=>p(i/11)),t=>.038+.26*(1.-t),ivory,29,9);
  for(let j=0;j<13;j++){
   let t=j/13,pt=p(t),s=(.36-.21*t);
   const dir=p(t+.02).sub(pt).normalize();
   carapace(g,pt,dir,s,j%3===0?shell:claw);
   solids.push([pt,s*1.03]);
   if(j>2){
    const b=pt.clone().add(V(-side*(.23+t*.15),-.14,-.38)),c=pt.clone().add(V(-side*(.52+t*.22),-.51,-.45));
    line(g,[pt,b,c],k=>(1-k)*.079+.003,rib,7);
    if(j%3===0)lamp(g,c,.26+R()*.51,.069,j%2===0);
   }
  }
 }
}
function house(g,x,y,z,s,dir,solids){
 let left=x<0?1:-1;
 const home=new T.Group();g.add(home);
 home.position.set(x,y,z);home.scale.setScalar(s);home.rotation.y=dir;home.rotation.z=(R()-.5)*.26;
 // The head is a shared chamber. The meat is gone. The eye remains.
 egg(home,V(0,0,0),[1.15,.72,.79],shell);
 egg(home,V(.22,.26,.03),[1.11,.59,.73],claw,.03);
 line(home,[V(.3,.68,.0),V(1.,.73,0),V(1.92,.51,0)],t=>.19*(1.-t)+.008,ivory,10);
 for(let d of [-1,1]){
   egg(home,V(.797,.27,.48*d),[.336,.338,.23],eye);
   egg(home,V(.796,.34,.69*d),[.103,.067,.022],amber);
   for(let j=0;j<5;j++){
    const i=.28-j*.236;
    line(home,[V(i,.71,d*.23),V(i-.17,.36,d*.76),V(i-.12,-.15,d*.79),V(i+.17,-.54,d*.64)],t=>.053*(1-t)+.014,ivory,12);
    if(d>0)wick(home,V(i+.02,.11,d*.783),.059,j%3===1);
   }
   for(let j=0;j<6;j++){
    let a=.94-j*.264;
    line(home,[V(a,-.24,d*.38),V(a-.126,-.73,d*.61),V(a+.131,-1.02,d*.57),V(a+.44,-1.26-.10*sin(j),d*.42)],t=>(1.-t)*.057+.009,rib,10,5);
   }
   line(home,[V(.94,.05,d*.32),V(1.63,.03,d*.56),V(2.27,.92,d*.84),V(1.93,1.69,d*1.22),V(1.40,1.86,d*1.45)],t=>.035*(1.-t)+.003,rope,18);
 }
 for(let j=0;j<6;j++){
  let t=j*.29;
  let p=V(-.88-1.06*sin(t),-.99*(1.-cos(t)),0);
  carapace(home,p,V(-cos(t),-sin(t),0),.56-.046*j,j%2?claw:shell);
  wick(home,p.clone().add(V(0,.015,.55-j*.041)),.047,true);
 }
 for(let j=-2;j<=2;j++)line(home,[V(-1.99,-.78,0),V(-2.+j*.14,-1.50,j*.15),V(-1.7+j*.19,-1.77,j*.20)],t=>.09*(1-t)+.018,claw);
 lamp(home,V(1.55,.55,.0),1.23,.13,true);
 solids.push([V(x,y,z),s*.84]);
 for(let j=-1;j<=1;j+=2)lash(g,V(x+j*.38*s,y+.55*s,z),V(x+j*1.54,y+4.4,z-.9),.2);
}
function villi(g,field){
 // Clumps of fingerlike tissue, rooted on the rim rather than in open water.
 for(let i=0;i<355;i++){
   let z=10.-R()*68.,x=R()*26.-13;
   let y=R()<.58?-8.:8.,sign=y<0?1:-1;
   let j=0;while(j<54&&field(x,y,z)<.04){y+=.25*sign;j++}
   if(j===54)continue;
   for(let q=0;q<3;q++){
    const base=V(x+R()*.28-.14,y-1.16*sign,z+R()*.22);
    let h=1.37+R()*.58;
    const l=R()*.41-.20,b=.095+R()*.12;
    line(g,[base,base.clone().add(V(.04,sign*h*.48,l)),base.clone().add(V(l,sign*h,l*.53))],u=>b*Math.sqrt(Math.max(.0001,1.-u*u)),R()<.84?meat:nerve,7,5);
   }
 }
}
export function town(scene,field){
 const g=new T.Group(),solids=[];
 for(let side of [-1,1]){
  for(let r=0;r<3;r++)for(let j=0;j<3;j++){
    const s=.78+R()*.44;
    const x=side*(3.9+.49*r-.28*j+R()*.4);
    let y= -3.3+r*2.23+.32*R()+(side>0?-.55:.16);
    const z=4.45-j*3.1+R()*.41-r*.52;
    house(g,x,y,z,s,side===1?Math.PI+.60:-.38,solids);
    lash(g,V(x,y-.9,z),V(x+side*.63,y-2.21,z-2.75),.67,4,side<0);
  }
 }
 for(let i=0;i<4;i++){
  arch(g,-.55-i*1.37,3.25-i*.195,-2.92+.15*i,-.55,solids);
 }
 for(let i=0;i<5;i++){
   let z=3.5-i*1.8;
   lash(g,V(-4.9,3.42+i*.32,z),V(4.95,4.4-i*.33,z-1.),1.2+i*.05,9,i%2===1);
 }
 // Three woven bridges, with pale ribs for planks.
 for(let k=0;k<3;k++){
  let z=4.35-k*3.9,y=-1.22-k*.56;
  const floor=x=>V(x,y-1.07*(1.-x*x/14.),z+.18*sin(x));
  for(let i=-22;i<=22;i++){
   const m=floor(i*.17);
   line(g,[m.clone().add(V(.03,.08,-.5)),m,m.clone().add(V(-.03,.08,.5))],.055,i%4?claw:ivory,4,5)
  }
  for(let side of [-1,1]){
   const rail=t=>floor(t).add(V(0,.52,side*.49));
   line(g,Array.from({length:17},(_,j)=>rail((j-8)*.46)),.023,rope);
   for(let j=-4;j<=4;j++){
    let p=rail(j*.84);line(g,[p.clone().add(V(0,-.53,0)),p,p.clone().add(V(.03,.08,0))],.034,ivory,3,4);
    if(j%2===0)wick(g,p.clone().add(V(0,.18,0)),.071,k===1);
   }
  }
 }
 for(let j=0;j<24;j++){
    let d=j%2?1:-1,x=d*(2.3+R()*3.5),z=8-R()*15;
    const p=V(x,6.8,z);lamp(g,p,1+R()*4.4,.05+R()*.095,R()<.47);
 }
 villi(g,field);
 // Tendons strung across the cuts.
 for(let i=0;i<85;i++){
   const x=R()*14-7,z=R()*54-53.;
   let y=0;
   if(field(x,y,z)<1.)continue;
   while(y<9&&field(x,y,z)>-.16)y+=.19;
   let p=V(x,y,z);
   line(g,[p,p.clone().add(V(.18,-1.,.32)),p.clone().add(V(.41,-1.5,.85)),p.clone().add(V(.5,-1.3,1.55)),p.clone().add(V(.58,.84,2.17))],t=>.034*(1-t)+.005,nerve,8,4);
 }
 combine(g);scene.add(g);
 scene.add(new T.HemisphereLight(0x8aa0b7,0x91232c,.21));
 point(scene,V(-2.3,.67,3.75),0x4bfff3,6.4,8);
 point(scene,V(2.86,.48,2.3),0xff8d4d,6.2,9);
 point(scene,V(-.6,1.,-4.),0xe64529,11,11);
 point(scene,V(.5,-1.,-14.),0xff542c,14,8);
 const playerLight=point(scene,V(),0x67fafa,1.9,6.);
 const guideLight=point(scene,V(),0x1affee,1.5,4.);
 const neighbors=[];
 for(let i=0;i<34;i++){
  let p=V(R()*7-3.5,R()*4.8-2.5,6.43-R()*12.7);
  const m=krill(scene,p,.33+R()*.43);
  neighbors.push({p,m,id:i+R()});
 }
 return {neighbors,solids,playerLight,guideLight};
}
export function feelers(cam){
 const group=new T.Group();
 for(let s of [-1,1]){
  const points=[V(s*.024,-.058,-.043),V(s*.079,-.071,-.125),V(s*.166,-.068,-.23),V(s*.231,.004,-.34),V(s*.246,.186,-.38)];
  line(group,points,u=>.00125*(1-u)+.00021,limb,21,5);
  for(let i=0;i<3;i++){
    let p=V(s*(.058+i*.009),-.077,-.091+i*.009);
    line(group,[p,p.clone().add(V(-s*.012,.012,-.041)),p.clone().add(V(s*.005,.028+i*.004,-.065))],u=>.0032*(1-u)+.00018,claw,7,5);
  }
  for(let i=0;i<3;i++)egg(group,points[i+1],[.00087,.001,.00091],aqua);
 }
 combine(group);group.children.forEach(m=>{if(m.material===claw||m.material===limb)m.material=lit(0x471724)});cam.add(group);return group;
}
export function gift(scene,p){
 let g=new T.Group();g.position.copy(p);
 for(let i=0;i<6;i++){
  const l=i*2.4;
  egg(g,V(.14*cos(l),.13*sin(l),.045*i),[.075,.108,.071],i%2?fire:shine,l);
 }
 glow(g,V(),2.23,0xffab39,1.0);scene.add(g);return g;
}

// A dead miner's photophore hangs in a cage of paired, severed legs.
export function lantern(scene,p){
 const g=new T.Group(),core=lit(0xffc5fa),wick=lit(0xff62b9);
 egg(g,V(),[.12,.22,.12],core);
 for(let i=0;i<6;i++){
  const x=cos(i*pi/3),z=sin(i*pi/3);
  line(g,[V(0,-.36,0),V(x*.24,-.06,z*.24),V(x*.19,.19,z*.19),V(0,.38,0)],t=>.025*(1.3-t),ivory);
  egg(g,V(.16*x,.05,.16*z),[.047,.085,.047],wick);
 }
 line(g,[V(0,.32,0),V(.09,.52,0),V(0,.6,0),V(-.09,.52,0),V(0,.32,0)],.018,rib);
 combine(g);glow(g,V(),3.7,0xff4099,1);glow(g,V(),1.5,0xff86cd,1);
 g.position.copy(p);scene.add(g);return g;
}

// The first bridge carries the family's field. It shares the close-up's bed,
// harvest colour and watch. The body overhead no longer beats its legs.
export function bridgeFarm(scene){
 const root=new T.Group(),rig=new T.Group(),plants=new T.Group();
 scene.add(root);root.add(rig,plants);
 root.position.set(1.08,-1.25,4.17);root.scale.setScalar(.84);root.rotation.y=-.21;
 const cord=(a,b)=>line(rig,[a,a.clone().lerp(b,.54).add(V(.024,0,.035)),b],.009,rope);
 const grandmother=animal();
 grandmother.rotation.y=pi;grandmother.position.y=1.64;
 root.add(grandmother);
 const lamp=glow(root,V(0,1.53,.21),1.2,0x40fde7,.79);
 for(const side of [-1,1]){
  cord(V(side*.22,1.7,0),V(side*.5,4.9,.13));
  cord(V(side*.73,.03,0),V(side*.62,4.9,.12));
  for(let i=0;i<3;i++){
   const z=side*i*.083;
   line(rig,[V(-.77,.05,0),V(-.4,-.065,z),V(.3,-.1,z),V(.77,.045,0)],.028,i===1?claw:rib,10);
  }
 }
 const blades=lit(0x61eb99),tips=lit(0xbcff88);
 for(let i=0;i<31;i++){
  const x=(i-15)*.043,z=.14*sin(i*5),h=.43+.22*sin(i*14.6);
  const stem=j=>V(x+.036*cos(i+j),h*j/6,z+.021*sin(i+j));
  for(let j=0;j<=6;j++)egg(plants,stem(j),[.016,.048,.015],j===6?tips:blades,.51*cos(i+j));
  line(rig,[V(x,-.19,z),V(x*.98,-.14,z),V(x,0,z)],.009,rope);
 }
 combine(rig);combine(plants);
 const pool=glow(root,V(0,.2,0),1.7,0x52ff6a,.55);
 const young=Array.from({length:3},()=>krill(root,V(),.18));
 return function update(t,f,pos){
  root.visible=pos.z> -9;
  if(!root.visible)return;
  const height=Math.max(f.growth,0);
  lamp.scale.setScalar(1.08+.14*sin(t*tau/2.7)+.21*f.broods);
  plants.rotation.z=.07*sin(t*1.5);
  plants.scale.y=.19+.98*height;
  blades.color.setHex(height===1?0xd2fb49:0x5bdf8d);
  pool.scale.setScalar(.64+1.1*height);
  for(const [i,k] of young.entries()){
   k.visible=i<f.broods;
   k.position.set(.55*sin(.72*t+i*2.1),.96+.095*cos(i+t*2),.19*cos(.72*t+i*2.1));
   k.rotation.y=.72*t+i*2.1;
  }
 };
}

// The votive lights sit above the first arch, clear of the swimming line.
// Three residents keep their doors here. The pilot already has a model.
export function parish(scene,boat,kin){
 const chapel=new T.Group(),frame=new T.Group(),votive=[];
 chapel.add(frame);scene.add(chapel);chapel.position.set(0,1.48,-.38);
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const x=side*(.92-i*.14);
   line(frame,[V(x,0,0),V(x*.9,.69,.04),V(x*.45,1.07-i*.08,.13),V(0,1.47-.15*i,0)],u=>.069*(1-u)+.012,rib,14);
  }
  line(frame,[V(1.09*side,.04,0),V(1.15*side,.44,0),V(.98*side,.78,0)],t=>.135*(1-t)+.01,claw);
 }
 for(let i=0;i<3;i++)egg(frame,V(0,-.1*i,0),[1.17+.09*i,.08,.48+.09*i],i%2?amber:ivory);
 const residents=kin.map((person,i)=>{
  const x=(i-1.5)*.42,y=.36+.08*sin(i*1.05);
  egg(frame,V(x,y-.11,.25),[.19,.34,.19],claw);
  egg(frame,V(x,y,.39),[.134,.16,.07],eye);
  const glass=new T.Group();chapel.add(glass);
  egg(glass,V(x,y,.46),[.085,.096,.06],lit(person.color));
  glow(glass,V(x,y,.5),1.43,person.color,.86);votive.push(glass);
  const start=[V(1.19,.29,3.54),V(-2.13,.5,1.42),boat.position,V(1.61,.7,-.05)][i];
  const m=i===2?boat:krill(scene,start,.75);
  const flare=glow(m,V(0,.13,0),1.1,person.color,1);
  return {m,start,flare,sign:person.sign};
 });
 wick(frame,V(0,1.15,0),.08,true);
 combine(frame);
 const comb=new T.Group();
 for(let j=-4;j<=4;j++){
  line(comb,[V(j*.086,-.14,0),V(j*.091,.07,0),V(j*.1,.26-.006*j*j,.05)],u=>.034*(1-u)+.009,rib);
 }
 line(comb,[V(-.43,-.08,0),V(0,-.16,0),V(.43,-.08,0)],.064,lit(0xe79aff));
 combine(comb);glow(comb,V(),2.6,0xcb59ff,.95);scene.add(comb);comb.position.set(.26,.18,-7.6);
 function update(t,pos,litUp,searching){
  chapel.visible=pos.z>-10;comb.visible=searching;
  comb.rotation.set(0,.59*sin(t),.24*sin(2*t));comb.position.y=.16+.11*sin(t*1.6);
  residents.forEach(({m,start,flare,sign},i)=>{
   votive[i].visible=litUp[i];
   if(i!==2){
    m.visible=pos.z>-9;
    m.position.copy(start).add(V(.28*sin(.65*t+i),.23*sin(1.3*t+i*2),.36*cos(t*.6+i)));
    m.rotation.set(.12*sin(t),start.x>0?pi+.5:.4,.15*cos(t*1.24+i));
   }
   const beat=(t+i*2.15)%8;
   const on=beat<2.1&&beat%.7<(sign[Math.floor(beat/.7)]==='.'?.19:.48);
   flare.scale.setScalar(on?2.5:.47);
  });
 }
 return {residents,chapel,comb,update};
}
