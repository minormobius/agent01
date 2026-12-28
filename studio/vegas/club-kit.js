import * as T from './three.js'
const V=T.Vector3
export const brass=0xffb967,ink=0x201329,wine=0x721431,ivory=0xffecce,rose=0xed1659,aqua=0x75f9fa
export const lamp=0xffd594,hot=0xff367c

// Shared studio reflections. Long softboxes, a warm key, the cool back
// light and a bank of footlights appear in every bit of polished metal.
export const lights=`
 uniform float cut;
 // In follow view dissolve any foreground section between the lens
 // and the star. Perspective fragment w is reciprocal view depth.
 void cutaway(){
  if(cut<=0.)return;
  float d=1./gl_FragCoord.w-cut;
  float alpha=smoothstep(-.73,-.28,d);
  float screen=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  if(alpha<=screen)discard;
 }
 float sat(float x){return clamp(x,0.,1.);}
 float power(float x,float n){return pow(max(x,0.),n);}
 vec3 studio(vec3 n,vec3 p,vec3 base,float metal){
  vec3 eye=normalize(cameraPosition-p);
  vec3 r=reflect(-eye,n);
  float f=power(1.-sat(dot(eye,n)),3.);
  vec3 key=normalize(vec3(4.,11.,6.)-p);
  vec3 edge=normalize(vec3(-6.,6.,-4.)-p);
  float spots=power(1.-abs(r.x+.48),32.)+.7*power(1.-abs(r.z-.65),42.);
  float rim=power(1.-abs(r.y+.15),28.);
  float soft=power(dot(key,r),14.);
  float diff=.37+.61*sat(dot(n,key))+.12*n.y;
  vec3 col=base*diff+vec3(.08,.22,.37)*sat(dot(n,edge));
  col+=vec3(.3,.02,.13)*sat(dot(n,normalize(vec3(0.,1.,1.)-p)));
  vec3 sheen=vec3(1.,.8,.63)*(spots+soft*1.4)+vec3(1.,.25,.38)*rim+vec3(.28,.68,1.)*power(dot(edge,r),8.)*1.6;
  col+=mix(vec3(.19),.34+.65*base,metal)*sheen;
  col+=f*(.2+.6*metal)*mix(vec3(1.,.22,.42),vec3(.24,.78,1.),sat(.5-n.x));
  return col;
 }
`
const vertexShader=`
 attribute float finish;
 varying vec3 P,N,C;
 varying float F;
 void main(){
  mat4 m=modelMatrix*instanceMatrix;
  vec4 p=m*vec4(position,1.);
  mat3 a=mat3(m);
  vec3 scale=vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2]));
  N=a*(normal/scale);P=p.xyz;C=instanceColor;F=finish;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
const fragmentShader=lights+`
 varying vec3 P,N,C;
 varying float F;
 uniform float ambient;
 void main(){
  cutaway();
  vec3 col;
  if(F>1.)col=C*(F-1.);
  else col=studio(normalize(N),P,C,F)*ambient;
  gl_FragColor=vec4(col,1.);
 }`
const shapes={
 sphere:()=>new T.SphereGeometry(1,20,14),
 bead:()=>new T.SphereGeometry(1,9,7),
 box:()=>new T.BoxGeometry(),
 cyl:()=>new T.CylinderGeometry(1,1,1,20),
 cone:()=>new T.CylinderGeometry(.54,1,1,24),
 disc:()=>new T.CylinderGeometry(1,1,1,120),
 gem:()=>new T.OctahedronGeometry(1),
 tube:()=>new T.CylinderGeometry(1,1,1,8)
}
const up=new V(0,1,0),axis=new V(),helper=new T.Object3D(),scratch=new T.Color()
const materialCache=new Map()
// Submit a whole room or an articulated figure in one draw per primitive.
// The moving figure rewrites the instance matrices, never the geometries.
export function kit(parent,ambient=1,ensemble=false){
 let frame
 const local=m=>{frame=m}
 const batches=new Map()
 if(!materialCache.has(ambient))materialCache.set(ambient,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{ambient:{value:ambient},cut:{value:0}}}))
 const material=materialCache.get(ambient)
 function begin(){
  for(const b of batches.values())b.n=0
 }
 function part(shape,p,size,color,finish=0,q){
  if(!batches.has(shape))batches.set(shape,{n:0,list:[]})
  const b=batches.get(shape),i=b.n++
  if(q?.isQuaternion)helper.quaternion.copy(q)
  else helper.rotation.set(...(q||[0,0,0]),'YXZ')
  if(p.isVector3)helper.position.copy(p)
  else helper.position.fromArray(p)
  helper.scale.fromArray(size)
  helper.updateMatrix()
  if(frame)helper.matrix.premultiply(frame)
  if(!b.mesh){
   b.list.push([helper.matrix.clone(),color,finish])
   return
  }
  b.mesh.setMatrixAt(i,helper.matrix)
 }
 function rod(a,b,r,col,finish=0,shape='tube'){
  axis.subVectors(b,a)
  const h=axis.length()
  const rot=new T.Quaternion().setFromUnitVectors(up,axis.normalize())
  part(shape,new V().lerpVectors(a,b,.5),[r,h,r],col,finish,rot)
 }
 function ball(p,r,c,f=0){part('bead',p,[r,r,r],c,f)}
 function ring(p,r,w,c,f=0,q=[Math.PI/2,0,0],n=96){
  const name='ring'+w/r+'_'+n
  if(!shapes[name])shapes[name]=()=>new T.TorusGeometry(1,w/r,8,n)
  part(name,p,[r,r,r],c,f,q)
 }
 function end(){
  for(const [name,b] of batches){
   if(!b.mesh){
    const geom=ensemble&&name==='sphere'?new T.SphereGeometry(1,12,9):
     ensemble&&name==='bead'?new T.SphereGeometry(1,7,5):shapes[name]()
    const fin=new T.InstancedBufferAttribute(new Float32Array(b.n),1)
    geom.setAttribute('finish',fin)
    const mesh=b.mesh=new T.InstancedMesh(geom,material,b.n)
    mesh.frustumCulled=false
    b.list.forEach(([m,c,f],i)=>{
     mesh.setMatrixAt(i,m)
     mesh.setColorAt(i,scratch.setHex(c,T.LinearSRGBColorSpace))
     fin.setX(i,f)
    })
    parent.add(mesh);b.list=null
   }
   b.mesh.instanceMatrix.needsUpdate=true
  }
 }
 return {begin,end,part,rod,ring,ball,local}
}
