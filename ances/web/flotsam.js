import * as T from 'three';
import {V,glow,line} from './world.js';
import {section,UPSTREAM,recess} from './tract.js';
import {catchAlga} from './crop.js';
const {sin,cos}=Math;
export function lumenLife(scene,tide){
 const group=new T.Group();
 scene.add(group);
 let seed=344106;
 const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 const bead=new T.SphereGeometry(1,10,7),stem=new T.MeshBasicMaterial({color:0x86442c});
 const dot=(g,p,x,y,z,color)=>{
  const o=new T.Mesh(bead,new T.MeshBasicMaterial({color}));
  o.position.copy(p);o.scale.set(x,y,z);g.add(o);return o;
 };
 // The line vanishes into the roof of the mine mouth.
 for(const side of [-1,1]){
  const path=i=>V(side*(1.07+.65*sin(i*.64)),.86+.32*sin(i*1.7),-55-2.48*i);
  line(group,Array.from({length:6},(_,j)=>path(j)),.026,stem,36);
  for(let j=0;j<6;j++){
   const p=path(j);
   dot(group,p,.066,.11,.06,0xacffeb);
   glow(group,p,1.94,0x39f8db,.7);
  }
 }
 // A blind pocket catches loose moults and their spent light.
 const shells=new T.Group();
 const remnant=new T.PointLight(0xffae75,34,11,1.6);
 remnant.position.set(-3,-1,-90);shells.add(remnant);group.add(shells);
 const plate=new T.MeshPhongMaterial({color:0xffc483,specular:0xffbb94,emissive:0xa75b39,side:T.DoubleSide});
 const arc=new T.SphereGeometry(1,17,9,0,Math.PI*1.45);
 const rings=new T.InstancedMesh(arc,plate,108);
 const transform=new T.Object3D(),item=new T.Object3D();
 for(let i=0;i<18;i++){
  const a=i*2.399,b=2.9+.96*rnd();
  transform.position.set(recess[0]+cos(a)*b,recess[1]+sin(a)*b,-89-4*rnd());
  transform.rotation.set(rnd(),.62*sin(i*1.4),a+1.12);
  transform.updateMatrix();
  for(let j=0;j<6;j++){
   const r=.33-.029*j;
   item.position.set(.22*j,-.026*j*j,0);item.rotation.set(.55,.73,-.24*j);
   item.scale.set(.219,r,r);item.updateMatrix();
   rings.setMatrixAt(i*6+j,new T.Matrix4().multiplyMatrices(transform.matrix,item.matrix));
  }
  const p=transform.position.clone().add(V(0,0,.35));
  dot(shells,p,.058,.094,.067,0xffadc8);glow(shells,p,2.56,0xff488d,.8);
 }
 shells.add(rings);
 // Three intact diatom chains snag in the incoming meal.
 const algae=[-17,-29,-42].map((x,i)=>{
  const g=new T.Group(),a=section(x);
  g.position.set(x,a.y+.38*sin(i),a.z+.46*cos(i));group.add(g);
  for(let j=-5;j<=5;j++){
   const p=V(.1*sin(j),.177*j,.23*sin(j*.49));
   const frond=dot(g,p,.115,.086,.17,0xc5ff75);
   frond.rotation.x=.6*cos(j*.49);
   dot(g,p.clone().add(V(.105,0,0)),.04,.045,.1,0xffffc4);
  }
  glow(g,V(),4,0x6cff26,.87);
  return g;
 });
 const plug=section(UPSTREAM);
 const bolus=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshPhongMaterial({shininess:47,color:0x986642,emissive:0x89480b}),185);
 for(let i=0;i<185;i++){
  const a=rnd()*6.28,r=6*Math.sqrt(rnd());
  item.position.set(UPSTREAM-1-rnd()*2,plug.y+r*sin(a),plug.z+r*cos(a));
  item.rotation.set(a,2*rnd(),rnd()*3);item.scale.set(1.2*rnd()+.42,.42+rnd(),.45+1.2*rnd());item.updateMatrix();
  bolus.setMatrixAt(i,item.matrix);bolus.setColorAt(i,new T.Color().setHSL(.023+rnd()*.18,.62,.36+rnd()*.46));
 }
 group.add(bolus);
 // Drag each flake down its own streamline. Material near the wall lags.
 const n=1370;
 const grit=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshPhongMaterial({emissive:0x301008,transparent:true,opacity:.7,depthWrite:false}),n);
 grit.frustumCulled=false;group.add(grit);
 const flecks=Array.from({length:n},(_,i)=>{
  grit.setColorAt(i,new T.Color().setHSL(.044+.095*rnd(),.71,.43+rnd()*.41));
  return {x:126*rnd()-48,angle:rnd()*6.28,r:.12+.81*rnd(),size:.012+.06*rnd()**3};
 });
 // A message scatters from the suspended food, then comes back in
 // three beats, short, short, long. Miri's door knock means “Come in”.
 let sent=-100;
 const sparks=new T.BufferGeometry(),points=new Float32Array(n*3);
 const attr=new T.BufferAttribute(points,3);
 sparks.setAttribute('position',attr);
 const pulse={value:0};
 const stars=new T.Points(sparks,new T.ShaderMaterial({
  uniforms:{pulse},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying float k;
   uniform float pulse;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    k=pulse*(.4+.6*abs(sin(float(gl_VertexID)*52.14)))*smoothstep(.3,2.,-v.z);
    gl_Position=projectionMatrix*v;gl_PointSize=clamp(260.*k/max(1.,-v.z),1.,64.);
   }`,
  fragmentShader:`varying float k;
   void main(){
    float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.52,1.,.74,k*(.79*exp(-10.*d)+1.43*exp(-63.*d*d)));
   }`
 }));
 stars.frustumCulled=false;group.add(stars);
 function update(t,dt,pos,flag){
  group.visible=pos.z< -38;
  if(!group.visible)return;
  const elapsed=t-sent;
  stars.visible=elapsed>=0&&elapsed<5.8;
  if(stars.visible){
   const v=elapsed%2.8;
   pulse.value=.17+Math.exp(-44*(v-.48)**2)+Math.exp(-44*(v-1.04)**2)+Math.exp(-6*(v-1.94)**2);
   attr.needsUpdate=true;
  }
  shells.visible=pos.z< -67&&Math.abs(pos.x)<23;
  bolus.visible=pos.x< -23;
  for(let i=0;i<algae.length;i++){
   const g=algae[i];g.visible=!flag.has('seed'+i)&&pos.x<4;
   g.rotation.set(.44*sin(t+i*3),t*.38,.6*cos(i+t*.7));
  }
  for(let i=0;i<n;i++){
   const d=flecks[i];
   d.x+=dt*tide.convey(tide.lumenPhase(t,d.x),d.r,0);
   if(d.x>78)d.x-=126;
   if(d.x< -48)d.x+=126;
   const a=section(d.x),theta=d.angle+.27*sin(d.x*.071+t*.48);
   const r=d.r*(a.r-tide.pinch(tide.lumenPhase(t,d.x),a.r)-.52);
   item.position.set(d.x,a.y+r*.86*sin(theta),a.z+r*cos(theta));
   if(stars.visible)item.position.toArray(points,3*i);
   item.rotation.set(t*.41+theta,theta+t*.86,t+d.x);const scale=d.size*Math.min(1,item.position.distanceToSquared(pos)*.36);item.scale.set(scale,scale*.6,scale*1.87);
   item.updateMatrix();grit.setMatrixAt(i,item.matrix);
  }
  grit.instanceMatrix.needsUpdate=true;
 }
 function catchSeed(pos,flag,farm){
  if(pos.x> -13)return false;
  for(const [i,g] of algae.entries()){
   if(!flag.has('seed'+i)&&pos.distanceToSquared(g.position)<2.3&&catchAlga(farm)){
    flag.add('seed'+i);return true;
   }
  }
  return false;
 }
 return {update,catchSeed,answer:t=>{sent=t}};
}
