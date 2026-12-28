import * as T from './three.js'
import {path,acts,tau} from './knot.js'
import {routine,swimmers} from './chorus.js'

const {sin,cos}=Math
const V=T.Vector3

// A dark pool in the circular dais. The edges of warped wave fronts
// concentrate light, with five beats of light travelling round the rim.
function basin(group,time){
 const pool=new T.Mesh(new T.CircleGeometry(4.84,144),new T.ShaderMaterial({
  uniforms:{time},
  vertexShader:`
   varying vec2 p;
   void main(){
    p=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 p;
   uniform float time;
   void main(){
    float r=length(p),a=atan(p.y,p.x);
    vec2 w=p*3.;
    for(int i=1;i<4;i++){
     float k=float(i);
     w+=.53*sin(w.yx*k+vec2(time*4.,-time*3.)+k*2.1)/k;
    }
    float caustic=abs(sin(w.x*1.4+time*2.)+.76*cos(w.y*1.9-time*3.));
    float ripple=sin(r*24.-time*16.+.56*sin(w.x));
    float rim=smoothstep(2.7,4.8,r);
    float lobe=.5+.5*cos(a*5.+time*4.);
    vec3 color=mix(vec3(.014,.048,.14),vec3(.01,.31,.4),rim*(.56+.44*lobe));
    color+=vec3(.01,.12,.19)*(.5+.5*ripple)*rim;
    color+=vec3(.13,.54,.59)*(.10+.36*rim)/(1.+24.*caustic);
    color+=vec3(.59,.11,.22)*pow(lobe,3.)*rim*.72;
    color+=vec3(.22,.51,.59)*smoothstep(.93,1.,ripple)*rim*.57;
    gl_FragColor=vec4(color,1.);
   }`
 }))
 pool.rotation.x=-Math.PI/2
 pool.position.y=.564
 group.add(pool)
}

// Single draw for all four extremities of all ten swimmers. Derive the
// trails from poses at earlier show times, so seeking and pauses never
// leave old streaks on the screen or draw a line across a loop seam.
function wakes(group){
 const steps=11,count=swimmers*4*(steps+1)*2
 const geom=new T.BufferGeometry(),index=[]
 const pos=new T.BufferAttribute(new Float32Array(count*3),3)
 const edge=new T.BufferAttribute(new Float32Array(count*3),3)
 const uv=new T.BufferAttribute(new Float32Array(count*2),2)
 const tone=new T.BufferAttribute(new Float32Array(count),1)
 for(let i=0;i<swimmers*4;i++)for(let k=0;k<=steps;k++){
  const j=2*(i*(steps+1)+k)
  uv.setXY(j,-1,k/steps);uv.setXY(j+1,1,k/steps)
  tone.setX(j,i>=swimmers*2?1:0);tone.setX(j+1,i>=swimmers*2?1:0)
  if(k<steps)index.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 geom.setIndex(index)
 geom.setAttribute('position',pos);geom.setAttribute('along',edge)
 geom.setAttribute('uv',uv);geom.setAttribute('tone',tone)
 const mesh=new T.Mesh(geom,new T.ShaderMaterial({
  depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`
   attribute vec3 along;
   attribute float tone;
   varying vec2 v;
   varying float cool;
   void main(){
    v=uv;cool=tone;
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec3 t=mat3(modelViewMatrix)*along;
    vec3 side=cross(p.xyz,t);
    p.xyz+=side/max(.0001,length(side))*uv.x*(.09+.06*uv.y);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 v;
   varying float cool;
   void main(){
    float a=abs(v.x);
    float streak=pow(1.-a,9.)+.24*pow(1.-a,2.);
    float pearls=smoothstep(.65,1.,cos(v.y*46.))*(1.-smoothstep(.0,.18,abs(a-.43)));
    vec3 base=mix(vec3(1.,.39,.51),vec3(.14,.88,1.),cool);
    gl_FragColor=vec4(base,(streak+.68*pearls)*pow(1.-v.y,1.34));
   }`
 }))
 mesh.frustumCulled=false;group.add(mesh)
 const point=new V(),last=new V(),dir=new V()
 return (curve,cast)=>{
  const phase=curve.t/tau
  for(let k=0;k<=steps;k++){
   const bodies=k?routine(path(curve.act,(phase+1-.43*k/steps/acts[curve.act].seconds)%1)):cast
   for(let i=0;i<swimmers;i++){
    const {arms,feet,orientation,position}=bodies[i]
    for(let limb=0;limb<4;limb++){
     const j=2*((4*i+limb)*(steps+1)+k)
     point.copy(limb<2?arms[limb]:feet[limb-2]).applyQuaternion(orientation).add(position)
     pos.setXYZ(j,point.x,point.y,point.z);pos.setXYZ(j+1,point.x,point.y,point.z)
     if(k===0)continue
     dir.subVectors(point,last.fromBufferAttribute(pos,j-2))
     edge.setXYZ(j,dir.x,dir.y,dir.z);edge.setXYZ(j+1,dir.x,dir.y,dir.z)
     if(k===1){
      edge.setXYZ(j-2,dir.x,dir.y,dir.z);edge.setXYZ(j-1,dir.x,dir.y,dir.z)
     }
    }
   }
  }
  edge.needsUpdate=pos.needsUpdate=true
 }
}

// Water particles launched from the footlights. Evaluate the nozzle
// velocity at launch time, then follow an independent ballistic arc.
function fountains(group){
 const n=100,samples=42
 const geo=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(n*samples*3),3)
 geo.setAttribute('position',points)
 const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`
   varying float fade;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(38./(-p.z),1.,6.);
    fade=smoothstep(.55,.8,position.y);
   }`,
  fragmentShader:`
   varying float fade;
   void main(){
    float a=1.-smoothstep(.07,.5,length(gl_PointCoord-.5));
    gl_FragColor=vec4(.34,.84,1.,a*fade*.46);
   }`
 })
 const jets=new T.Points(geo,mat)
 jets.frustumCulled=false
 group.add(jets)
 return ({act,t})=>{
  const duration=acts[act].seconds
  for(let k=0;k<samples;k++){
   const age=1.22*k/samples
   const at=t-tau*age/duration
   const pulse=.5+.5*cos(at*duration/2)
   for(let i=0;i<n;i++){
    const angle=tau*i/n
    const fan=(.5+.5*cos(5*angle-3*at))**2
    const speed=1.34+(3.56+.87*pulse)*fan*(.76+.24*cos(20*angle))
    const r=4.70-age*(.86+.41*cos(10*angle))
    points.setXYZ(i*samples+k,r*sin(angle),.56+age*(speed-4.905*age),r*cos(angle))
   }
  }
  points.needsUpdate=true
 }
}

export function water(room){
 const group=new T.Group(),time={value:0}
 room.add(group)
 basin(group,time)
 const trace=wakes(group),spray=fountains(group)
 function update(curve,cast){
  time.value=curve.t
  trace(curve,cast)
  spray(curve)
 }
 return {group,update}
}
