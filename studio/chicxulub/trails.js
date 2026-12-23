// Deterministic samples from a fan of ejecta velocities, and a later
// illustrative shower in a patch of atmosphere over the chosen target.
export function trails(gl,program){
 const p=program(`#version 300 es
 layout(location=0) in vec4 path;
 layout(location=1) in vec4 params;
 uniform vec3 origin,forward,right,vertical,up,north,east,target;
 uniform float t,fov,aspect,alt,shower;
 out vec2 coord;
 out float energy;
 const float R=6371.;
 vec3 project(vec3 a){
  vec3 rel=a-origin;
  return vec3(dot(rel,right),dot(rel,vertical),dot(rel,forward));
 }
 void main(){
  int id=gl_VertexID;
  float along=float(id/2);
  float side=float(id%2)*2.-1.;
  vec3 a,b;
  float width=params.x;
  float bright=params.y;
  if(t<430.){
   // Constant acceleration approximation for the first, visible seconds.
   float age=max(0.,t-path.w);
   vec3 velocity=path.x*east+path.y*up+path.z*north;
   float lead=age;
   float lag=age*(1.-params.z);
   vec3 start=R*up;
   a=start+lag*velocity-up*(.004905*lag*lag);
   b=start+lead*velocity-up*(.004905*lead*lead);
   bright*=smoothstep(0.,1.,age)*exp(-age/100.)*(1.-smoothstep(275.,430.,t));
   width*=min(1.,age*.08);
  }else{
   float cycle=fract(t*.00054+params.w);
   float rain=smoothstep(shower-45.,shower+420.,t)*(1.-.89*smoothstep(shower+1250.,shower+4600.,t));
   vec3 e=normalize(cross(vec3(0.,1.,0.),target));
   vec3 n=cross(target,e);
   float span=alt<1.?710.:5400.;
   vec3 u=normalize(target+span/R*(e*path.x+n*path.y));
   vec3 radiant=normalize(up-u*dot(u,up)+.25*(n*path.z+e*path.w));
   a=u*(R+116.)+radiant*66.;
   b=u*(R+54.);
   vec3 v=mix(a,b,cycle);
   a=v+(a-b)*.35;
   b=v;
   bright*=rain*sin(cycle*3.14159);
   width*=alt<1.?.2:2.;
  }
  vec3 pos=mix(a,b,along);
  vec3 view=project(pos);
  vec3 delta=project(b)-project(a);
  vec2 dir=normalize(delta.xy*view.z-view.xy*delta.z+vec2(.0001));
  float depth=max(1.,view.z);
  float edge=max(width,.0024*depth);
  view.xy+=vec2(-dir.y,dir.x)*edge*side;
  vec3 line=normalize(pos-origin);
  float closest=clamp(dot(-origin,line),0.,length(pos-origin));
  bool hidden=length(origin+closest*line)<R-.005;
  gl_Position=vec4(view.xy*2./(fov*vec2(aspect,1.)),0.,view.z);
  coord=vec2(along,side);
  energy=hidden?0.:bright*min(1.,width/(depth*.0013));
 }`,`#version 300 es
 precision highp float;
 in vec2 coord;
 in float energy;
 out vec4 frag;
 void main(){
  float mid=abs(coord.y);
  float k=pow(coord.x,1.55)*energy;
  float tip=smoothstep(.94,1.,coord.x);
  k*=.8+.2*sin(coord.x*134.);k*=1.-smoothstep(.975,1.,coord.x);
  vec3 c=mix(vec3(1.,.32,.035),vec3(1.,.78,.38),tip);
  frag=vec4(k*(c*exp(-mid*7.)+.17*vec3(1.,.18,.03)*exp(-mid*2.4)),0.);
 }`)
 let seed=793
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 function buffer(arr){
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW)
  for(let i=0;i<2;i++){
   gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)
   gl.enableVertexAttribArray(i)
   gl.vertexAttribDivisor(i,1)
  }
  gl.bindVertexArray(null)
  return vao
 }
 let launch=[],rain=[]
 for(let i=0;i<106;i++){
  let a=rand()*6.283,h=.13+.98*rand(),v=3.6+8.6*rand(),delay=rand()*5
  for(let j=0;j<13;j++){
   let angle=a+(rand()-.5)*.093
   let el=h+(rand()-.5)*.13
   let speed=v*(.55+.61*rand()),dx=Math.cos(el)*speed
   launch.push(Math.cos(angle)*dx-.85,Math.sin(el)*speed,Math.sin(angle)*dx-.85,delay+rand()*3,
    j===0?9+rand()*20:.24+rand()*1.88,j===0?.24:rand()*1.25,j===0?.88:.02+rand()**4*.44,0)
  }
 }
 for(let i=0;i<3100;i++)rain.push(rand()*2-1,rand()*2-1,rand()*2-1,rand(),1+rand()*4,.45+rand()*2,1,rand())
 const first=buffer(launch),last=buffer(rain)
 return uniforms=>{
  let {t}=uniforms
  if(t<=0||t>=430&&t<uniforms.shower-45)return
  gl.useProgram(p)
  gl.bindVertexArray(t<430?first:last)
  for(const [k,v] of Object.entries(uniforms)){
   const l=gl.getUniformLocation(p,k)
   if(Array.isArray(v))gl.uniform3fv(l,v)
   else gl.uniform1f(l,v)
  }
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,(t<430?launch:rain).length/8)
  gl.disable(gl.BLEND)
  gl.bindVertexArray(null)
 }
}
