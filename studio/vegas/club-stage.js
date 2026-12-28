import * as T from './three.js'
import {tau,acts} from './knot.js'
import {kit,lights,brass,lamp} from './club-kit.js'

const vertexShader=`
 varying vec3 P,N;
 varying vec2 tex;
 void main(){
  P=position;N=normal;tex=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`
const fragmentShader=lights+`
 varying vec3 P,N;
 varying vec2 tex;
 uniform float phase;
 uniform int act;
 uniform bool pole;
 float stroke(float v,float width){
  float aa=max(fwidth(v)*.65,.0001);
  return 1.-smoothstep(width-aa,width+aa,abs(v));
 }
 void main(){
  cutaway();
  vec3 n=normalize(N);
  if(!gl_FrontFacing)n=-n;
  float u=tex.x,a=tex.y*6.2831853;
  vec3 light=vec3(1.,.77,.4);
  if(pole){
   vec3 color=studio(n,P,vec3(.96,.63,.29),1.);
   float line=stroke(sin(a),.16);
   color+=vec3(.17,.22,.26)*line;
   color+=vec3(.72,.52,.23)*power(.5+.5*cos(6.2831853*(u-phase)*10.),18.);
   gl_FragColor=vec4(color*.82,1.);
   return;
  }
  vec3 neon=act==0?vec3(1.,.055,.29):act==1?vec3(.1,.88,.93):vec3(.78,.34,1.);
  float x=power(abs(cos(a)),act==1?1.:.43);
  float y=abs(sin(a));
  float course=6.2831853*u*(act==0?100.:60.);
  float beat=.5+.5*cos(6.2831853*(u-phase)*10.);
  float rib=stroke(sin(course),.14);
  vec3 wine=mix(vec3(.24,.014,.07),neon*.59,y);
  vec3 col;
  if(act==1){
   // Coopered sections of a pulsating closed shell.
   float seam=stroke(sin(a*5.+u*12.56637),.12);
   vec3 lacquer=studio(n,P,wine*.7,.58);
   col=lacquer*(.75+.33*rib)+seam*neon*.92+rib*light*.31;
   col+=light*stroke(cos(a),.06)*1.1;
   col+=neon*(.05+.7*beat)*stroke(sin(a),.12);
  }else{
   // A velvet deck, a travelling row of inlaid diamonds, gold piping,
   // a fluted lacquer skirt and lamps around both edges.
   float gold=stroke(x-.81,.024)+stroke(x-.66,.009);
   float diamond=abs(fract(course/6.2831853)-.5)*2.+x*2.1;
   float line=stroke(diamond-.74,.03);
   vec3 top=studio(n,P,wine*.72,.14)*.75;
   top+=light*(gold+.32*line+.64*stroke(diamond,.19));
   vec3 skirt=studio(n,P,wine,.68)*(.62+.26*rib);
   col=mix(top,skirt,smoothstep(.937,.95,x));
   col+=neon*1.35*stroke(y-.39,.091)+light*.85*stroke(y-.63,.046);
   col+=light*1.8*stroke(length(vec2(sin(course),sin(a)*3.9)),.41);
   col+=neon*(.22+.48*beat)*stroke(y,.27);
  }
  gl_FragColor=vec4(col*.94,1.);
 }`

// A sweep with a non-duplicated strip of faces between successive rings.
// Join the lighting normals across both UV cuts. For the half-twist the
// last ring has been rotated by pi, so its opposite samples must meet.
function sweep(count,sides,twisted,material){
 const geometry=new T.BufferGeometry(),stride=sides+1
 const xyz=new T.BufferAttribute(new Float32Array((count+1)*stride*3),3)
 const uv=[],indices=[],samples=[]
 const round=material.uniforms.pole.value||material.uniforms.act.value===1
 const power=round?1:.43
 const section=x=>Math.sign(x)*Math.abs(x)**power
 for(let j=0;j<=sides;j++)samples.push([section(Math.cos(tau*j/sides)),section(Math.sin(tau*j/sides))])
 for(let i=0;i<=count;i++)for(let j=0;j<=sides;j++){
  uv.push(i/count,j/sides)
  const k=i*stride+j
  if(i<count&&j<sides)indices.push(k,k+stride,k+1,k+1,k+stride,k+1+stride)
 }
 geometry.setIndex(indices)
 geometry.setAttribute('position',xyz)
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.Mesh(geometry,material)
 mesh.frustumCulled=false
 function update(frames,pole){
  for(let i=0;i<=count;i++){
   const {c,X,N,w,h,rail}=frames[i],o=pole?rail:c
   for(let j=0;j<=sides;j++){
    const x=samples[j][0]*(pole?.058:w),y=samples[j][1]*(pole?.058:h)
    xyz.setXYZ(i*stride+j,o.x+x*X.x+y*N.x,o.y+x*X.y+y*N.y,o.z+x*X.z+y*N.z)
   }
  }
  xyz.needsUpdate=true
  geometry.computeVertexNormals()
  const norm=geometry.attributes.normal
  const join=(i,j)=>{
   const x=norm.getX(i)+norm.getX(j),y=norm.getY(i)+norm.getY(j),z=norm.getZ(i)+norm.getZ(j)
   norm.setXYZ(i,x,y,z);norm.setXYZ(j,x,y,z)
  }
  for(let i=0;i<=count;i++)join(i*stride,i*stride+sides)
  for(let j=0;j<=sides;j++)join(j,count*stride+(twisted?(j+sides/2)%sides:j))
 }
 return {mesh,update}
}

export function stage(parent,act){
 const group=new T.Group()
 parent.add(group)
 const mount=kit(group,.84)
 const specs=acts[act],count=specs.segments
 const phase={value:0}
 const surface=pole=>new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
  uniforms:{act:{value:act},cut:{value:0},phase,pole:{value:pole}}})
 const deck=sweep(count,act===1?40:32,act===2,surface(false))
 const rail=sweep(count*specs.turns,12,false,surface(true))
 group.add(deck.mesh,rail.mesh)
 function update(path){
  phase.value=path.t/tau
  const frames=[]
  for(let i=0;i<=count*specs.turns;i++)frames.push(path.frame(tau*i/count))
  deck.update(frames,false);rail.update(frames,true)
  mount.begin()
  for(let i=0;i<frames.length-1;i+=act===0?10:16){
   const {c,N,h,rail}=frames[i]
   const at=c.clone().addScaledVector(N,h)
   mount.rod(at,rail,.025,brass,1)
   mount.ball(rail,.067,brass,1)
   mount.ball(at,.064,lamp,2.1)
  }
  mount.end()
 }
 return {group,update}
}
