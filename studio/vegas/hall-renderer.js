import * as T from './three.js'
import {altitude} from './interiors.js'
import {dispose} from './hall-kit.js'
const noise=`
float hash(vec2 p){vec3 h=fract(p.xyx*.1031);h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float noise(vec2 p){
 vec2 i=floor(p),a=fract(p);
 a=a*a*(3.-2.*a);
 return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
}
`
const sky=`
varying vec2 uv0;
uniform mat3 rotation;
uniform float aspect,lens,light,time;
`+noise+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.)*lens;
 vec3 d=normalize(rotation*vec3(p,-1.));
 vec2 a=d.xz/(max(d.y,0.)+.13)*2.3+vec2(time*.012,12.);
 float v=.55*noise(a)+.27*noise(2.1*a)+.13*noise(4.4*a)+.055*noise(a*9.);
 vec3 c=mix(vec3(1.,.81,.71),vec3(.105,.46,.81),smoothstep(.0,.8,d.y));
 c=mix(c,vec3(1.,.94,.89),smoothstep(.43,.69,v)*.96);
 c=mix(vec3(.11,.046,.13),c,light);
 gl_FragColor=vec4(c,1.);
}`
const finish=`
uniform sampler2D img;
varying vec2 uv0;
`+noise+`
void main(){
 vec3 c=texture2D(img,uv0).rgb;
 vec3 light=vec3(0.);
 for(int j=1;j<7;j++){
  vec3 k=textureLod(img,uv0,float(j)).rgb;
  light+=k*max(k-.42,0.)*.135;
 }
 c+=light*(1.-c*.49);
 c*=1.-.41*smoothstep(.23,.76,length(uv0-.5));
 c=pow(max(c,0.),vec3(1.09,1.12,1.13));
 gl_FragColor=vec4(c+.014*(hash(gl_FragCoord.xy)-.5),1.);
}`
const ground=`
varying vec3 p;
uniform sampler2D mirror;
uniform vec2 res;
uniform float time,water;
uniform vec3 marble;
`+noise+`
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 a=p.xz;
 vec3 c;
 if(water>.5){
  vec2 q=a*vec2(3.,6.);
  float t=time*1.1;
  float crest=noise(q+t)+noise(q*1.74-t*.5)*.54;
  float v=sin(11.*a.y+crest*5.+t)+.44*sin(17.*a.x+t+crest*3.);
  vec2 shift=vec2(crest-.8,v)*vec2(.027,.013);
  vec3 ref=texture2D(mirror,uv+shift).rgb;
  float lit=.54+.46*sin(a.x*1.2+a.y*.53+v*1.5);
  float edge=mix(1.,.26,smoothstep(2.7,3.72,abs(a.x)));
  c=vec3(.006,.57,.61)*(.7+.3*lit)*edge;
  c+=vec3(.47,.95,1.)*smoothstep(1.18,1.46,v)*.22;
  c=mix(c,ref,.32+.26*smoothstep(1.,20.,distance(p,cameraPosition)));
 }else{
  vec2 r=vec2(a.x-a.y,a.x+a.y);
  vec2 f=abs(fract(r)-.5);
  float l=smoothstep(.484,.5,max(f.x,f.y));
  float vein=sin(4.*a.x+3.*a.y+noise(a*2.)*7.+noise(a*8.)*1.2);
  float tile=mod(floor(r.x)+floor(r.y),2.);
  c=marble*(.54+.29*tile+.06*vein-.22*l);
  vec3 ref=texture2D(mirror,uv+.002*noise(a*5.)).rgb;
  c=mix(c,ref,.13+.28*smoothstep(1.,16.,distance(p,cameraPosition)));
 }
 gl_FragColor=vec4(c,1.);
}`
export function theater(canvas){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
 const camera=new T.PerspectiveCamera(72,1,.045,350),room=new T.Scene(),floor=new T.Scene()
 const tex=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
 tex.texture.generateMipmaps=true
 const mirror=new T.WebGLRenderTarget(1,1)
 const u={time:{value:0},img:{value:tex.texture},mirror:{value:mirror.texture},rotation:{value:new T.Matrix3()},aspect:{value:1},lens:{value:1},light:{value:0},res:{value:new T.Vector2()}}
 const flat=new T.OrthographicCamera()
 const effect=fragmentShader=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader})
 const background=effect(sky),film=effect(finish),quad=new T.Mesh(new T.PlaneGeometry(2,2),film)
 quad.frustumCulled=false
 renderer.autoClear=false
 let map,quality=1
 renderer.info.autoReset=false
 let skip=false,lastMirror=""
 function resize(scale=quality,width=innerWidth,height=innerHeight){
  lastMirror=""
  quality=scale
  const d=Math.min(devicePixelRatio,2,1800/Math.max(width,height))*quality
  const w=Math.max(2,Math.round(width*d)),h=Math.max(2,Math.round(height*d))
  renderer.setSize(w,h,false);tex.samples=quality<1?0:4;tex.setSize(w,h);mirror.setSize(Math.round(w*.48),Math.round(h*.48))
  camera.aspect=u.aspect.value=w/h;u.res.value.set(w,h)
  camera.fov=w<h?84:69;u.lens.value=2*Math.tan(camera.fov*Math.PI/360)
  camera.updateProjectionMatrix()
 }
 function set(m){
  lastMirror="";dispose(room);dispose(floor);map=m
  u.light.value=m.canal||m.kind==='gallery'||m.kind==='hangar'?1:0
  const tile=(x,z,w,l,water=false)=>{
   const material=new T.ShaderMaterial({uniforms:{...u,water:{value:+water},marble:{value:new T.Vector3(...(m.stone||[.85,.72,.58]))}},
    vertexShader:'varying vec3 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',fragmentShader:ground})
   const mesh=new T.Mesh(new T.PlaneGeometry(w,l),material)
   mesh.position.set(x,water?-.52:0,z);mesh.rotation.x=-Math.PI/2;floor.add(mesh)
  }
  if(m.canal){
   tile(0,8,7.5,44,true)
   for(const side of [-1,1])tile(side*7.375,8,7.25,44)
   tile(0,34,22,8);tile(0,-26,22,24)
  }else tile(0,0,m.w*2,m.l*2)
 }
 function draw(p,t){
  camera.position.set(p.x,p.boat?.61:1.66+(map.canal?altitude(p.x,p.z):0),p.z)
  camera.rotation.set(p.pitch,-p.yaw,0,'YXZ')
  camera.updateMatrixWorld()
  u.rotation.value.setFromMatrix4(camera.matrixWorld);u.time.value=t
  quad.material=background
  renderer.info.reset()
  const pose=[p.x,p.z,p.yaw,p.pitch]
  if(quality>.8||!lastMirror||pose.some((v,i)=>Math.abs(v-lastMirror[i])>(i<2?1:.1))||!skip){
  lastMirror=pose;skip=true
  renderer.setRenderTarget(mirror);renderer.clear()
  room.scale.y=-1
  room.position.y=map.canal?-1.04:0
  renderer.render(quad,flat);renderer.render(room,camera)
  room.scale.y=1;room.position.y=0
  }else skip=false
  renderer.setRenderTarget(tex);renderer.clear()
  renderer.render(quad,flat);renderer.render(floor,camera);renderer.render(room,camera)
  quad.material=film
  renderer.setRenderTarget(null);renderer.clear();renderer.render(quad,flat)
 }
 resize()
 return {draw,set,resize,room,stats:renderer.info.render}
}
