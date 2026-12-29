import * as T from './three.js'
import {path,center,orbitPosition} from './knot.js'
import {stage} from './club-stage.js'
import {club} from './club-room.js'
import {showgirl,ensemble} from './showgirl.js'
import {routine} from './chorus.js'
import {water} from './club-water.js'

const V=T.Vector3
const screenVertex=`
 varying vec2 tex;
 void main(){tex=uv;gl_Position=vec4(position,1.);}
`
const highlight=`
 varying vec2 tex;
 uniform sampler2D image;
 void main(){
  vec3 c=texture2D(image,tex).rgb;
  float k=smoothstep(.6,1.,max(max(c.r,c.g),c.b));
  gl_FragColor=vec4(c*k,1.);
 }`
const film=`
 varying vec2 tex;
 uniform sampler2D image,halo;
 uniform float light;
 void main(){
  vec3 c=texture2D(image,tex).rgb;
  vec3 glow=textureLod(halo,tex,1.).rgb*.16+textureLod(halo,tex,2.6).rgb*.29
   +textureLod(halo,tex,4.).rgb*.43+textureLod(halo,tex,5.65).rgb*.41;
  float shade=smoothstep(.2,.78,length(tex-.5));
  c+=glow*.72*(1.-c*.65);
  c*=1.-.54*shade;
  c=pow(c,vec3(1.12,1.08,1.06));
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  gl_FragColor=vec4((c+.014*(grain-.5))*light,1.);
 }`

export function theater(canvas){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
 const camera=new T.PerspectiveCamera(51,1,.044,75)
 const scene=new T.Scene(),room=new T.Group()
 const decor=club(room),doll=showgirl(room),team=ensemble(room),pool=water(room)
 const platforms=[0,1,2].map(i=>stage(room,i))
 scene.background=new T.Color(0x060411)
 scene.add(room,decor.floor)
 const reflection=new T.WebGLRenderTarget(1,1)
 const image=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,renderer.capabilities.maxSamples)})
 const halo=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
 decor.uniforms.reflection.value=reflection.texture
 const uniforms={image:{value:image.texture},halo:{value:halo.texture},light:{value:1}}
 const full=fragmentShader=>new T.ShaderMaterial({vertexShader:screenVertex,fragmentShader,uniforms,depthWrite:false,depthTest:false})
 const bloom=full(highlight),finish=full(film)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),bloom),screen=new T.OrthographicCamera()
 quad.frustumCulled=false
 let aspect,quality=1,lastAct,lastPhase,lastSolo,cast,curve
 renderer.info.autoReset=false
 let skip=false,lastMirror=""
 function resize(scale=quality){
  lastMirror=""
  quality=scale
  const ratio=Math.min(2,devicePixelRatio,1900/Math.max(innerWidth,innerHeight))*scale
  const w=Math.floor(innerWidth*ratio),h=Math.floor(innerHeight*ratio)
  aspect=camera.aspect=w/h
  renderer.setSize(w,h,false)
  image.samples=scale<1?0:Math.min(4,renderer.capabilities.maxSamples)
  image.setSize(w,h);halo.setSize(Math.ceil(w/2),Math.ceil(h/2))
  reflection.setSize(Math.ceil(w*.45),Math.ceil(h*.45))
  decor.uniforms.resolution.value.set(w,h)
 }
 resize()
 function draw(state){
  const {act,phase,mode,walk,orbit,follow}=state
  if(act!==lastAct||phase!==lastPhase||lastSolo!==state.solo){
   curve=path(act,phase)
   platforms.forEach(({group},i)=>group.visible=i===act)
   platforms[act].update(curve)
   doll.rig.visible=state.solo;team.rig.visible=pool.group.visible=!state.solo
   if(state.solo)cast=[doll.update(curve)]
   else{
    cast=routine(curve)
    team.update(curve,cast)
    pool.update(curve,cast)
   }
   lastAct=act;lastPhase=phase;lastSolo=state.solo
  }
  let cut=0
  camera.up.set(0,1,0)
  const narrow=aspect<.94
  // The orbit crane can pass above the chandelier. Keep the ceiling
  // and the fixtures on our side of the lens out of the proscenium.
  camera.near=mode==='orbit'||mode==='above'?6.1:.044
  if(mode==='walk'){
   camera.fov=narrow?86:69
   camera.position.set(walk.x,1.67,walk.z)
   camera.rotation.set(walk.pitch,-walk.yaw,0,'YXZ')
  }else if(mode==='follow'){
   const {X,Y,Z,position}=cast[state.lead]
   const focus=position.clone().addScaledVector(Y,.03)
   const direction=Z.clone().multiplyScalar(Math.cos(follow.yaw)).addScaledVector(X,Math.sin(follow.yaw))
   direction.multiplyScalar(Math.cos(follow.pitch)).addScaledVector(Y,Math.sin(follow.pitch))
   camera.position.copy(focus).addScaledVector(direction,follow.zoom*(narrow?2.85:2.45))
   camera.position.y=Math.max(1,camera.position.y)
   cut=camera.position.distanceTo(focus)
   camera.up.copy(Y)
   camera.lookAt(focus)
   camera.fov=narrow?68:61
  }else if(mode==='above'){
   // Look along the axis of the entire moving surface. Keep the horizon
   // stable through its axial spin so that the pattern can rotate in shot.
   const axis=new V(0,1,0).applyQuaternion(curve.turn)
   camera.up.crossVectors(axis,new V(1,0,0)).normalize().applyAxisAngle(axis,state.above.yaw)
   camera.position.copy(center).addScaledVector(axis,14)
   camera.lookAt(center)
   camera.fov=2*Math.atan((narrow?.523:.646)*Math.max(1,1/aspect)*state.above.zoom)*180/Math.PI
  }else{
   // Fit the stage in the shorter viewport dimension without moving the
   // camera through the wall on narrow screens.
   const size=Math.max(1,1/aspect)
   const span=state.solo?(narrow?.438:.511):(narrow?.527:.64)
   camera.fov=2*Math.atan(span*size*orbit.zoom)*180/Math.PI
   camera.position.copy(orbitPosition(orbit.yaw,orbit.pitch,12.65))
   const aim=center.clone()
   if(!state.solo&&act!==2)aim.addScaledVector(new V(0,1,0).applyQuaternion(curve.turn),1.5)
   camera.lookAt(aim)
  }
  platforms[act].group.traverse(m=>{if(m.isMesh)m.material.uniforms.cut.value=cut})
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[9]+=state.clean?-.045:-.114
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  decor.update(camera,phase*2*Math.PI)
  // Reflect the entire moving room below its polished floor. No second
  // copy of the animation data, and no recursion into the mirror.
  renderer.info.reset()
  const key=act+mode+state.solo+Math.floor(phase*8)
  if(quality>.8||lastMirror!==key||!skip||mode==='walk'||mode==='follow'){
  lastMirror=key;skip=true
  decor.floor.visible=false
  room.scale.y=-1
  renderer.setRenderTarget(reflection)
  renderer.render(scene,camera)
  room.scale.y=1;decor.floor.visible=true
  }else skip=false
  renderer.setRenderTarget(image)
  renderer.render(scene,camera)
  quad.material=bloom
  renderer.setRenderTarget(halo);renderer.render(quad,screen)
  uniforms.light.value=state.light
  quad.material=finish
  renderer.setRenderTarget(null);renderer.render(quad,screen)
 }
 function pick(x,y){
  if(!cast)return -1
  let best=Math.max(28,Math.min(innerWidth,innerHeight)*.065),index=-1
  cast.forEach(({position,Y},i)=>{
   for(const d of [-.44,.03,.52]){
    const v=position.clone().addScaledVector(Y,d).project(camera)
    if(Math.abs(v.z)>1)continue
    const distance=Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y)
    if(distance<best){index=i;best=distance}
   }
  })
  return index
 }
 return {resize,draw,pick,stats:renderer.info.render}
}
