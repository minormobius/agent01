import {trails} from './trails.js'; import {pos,localClock} from './model.js'
import {up,north,east,camera} from './model.js'
export async function createRenderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)throw Error('WebGL 2 is unavailable')
 const vs=`#version 300 es
 out vec2 screen;
 void main(){
 vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 screen=p;gl_Position=vec4(p,0.,1.);
 }`
 function program(v,f){
  let p=gl.createProgram()
  for(let [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const sh=gl.createShader(type)
   gl.shaderSource(sh,src);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(p,sh)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  return p
 }
 const small=matchMedia('(pointer: coarse), (max-width: 900px)').matches || gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096
 const [src,...maps]=await Promise.all([fetch('world.glsl').then(r=>r.text()),...['planet','weather','grain'].map(async name=>{
  const i=new Image();i.src='assets/'+name+(small?'-small':'')+'.jpg';await i.decode();return i
 })])
 const p=program(vs,src)
 gl.useProgram(p)
 for(const [i,image] of maps.entries()){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.uniform1i(gl.getUniformLocation(p,['planet','weather','grain'][i]),i)
 }
 const size=64,volume=new Uint8Array(size**3)
 let seed=66
 for(let i=0;i<volume.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;volume[i]=seed>>>24}
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_3D,gl.createTexture())
 gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,size,size,size,0,gl.RED,gl.UNSIGNED_BYTE,volume)
 gl.generateMipmap(gl.TEXTURE_3D)
 gl.uniform1i(gl.getUniformLocation(p,'volume'),3)
 const set=(key,v)=>{
  const l=gl.getUniformLocation(p,key)
  if(Array.isArray(v))gl.uniform3fv(l,v)
  else gl.uniform1f(l,v)
 }
 set('up',up);set('east',east);set('north',north)
 const streaks=trails(gl,program)
 return (s,res)=>{
  let w=Math.round(canvas.clientWidth*res),h=Math.round(canvas.clientHeight*res)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  let cam={...camera(s,w/h),shower:localClock(s.ll).shower}
  gl.useProgram(p)
  for(let [k,v] of Object.entries({...cam,t:s.t,aspect:w/h,orbit:+s.orbit,quality:res}))set(k,v)
  gl.drawArrays(gl.TRIANGLES,0,3)
  streaks({...cam,t:s.t,aspect:w/h,up,east,north,target:pos(s.ll)})
  return cam
 }
}
