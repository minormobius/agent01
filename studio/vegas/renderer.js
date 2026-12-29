import {district} from './district.js'
import {pedestrians} from './people.js'
import * as T from './three.js'
import {canopy} from './canopy.js'
import {airTraffic,aircraft} from './aircraft.js'
import {roadFleet} from './coachwork.js'
import {makeCity} from './model.js'
import {uniforms} from './materials.js'
import {paintStreets} from './pavement.js'
import {roadFrame,roadAngle,point} from './ribbon.js'
const vertexShader=`
 varying vec2 screen;
 void main(){gl_Position=vec4(position.xy,0.,1.);screen=uv;}`
const glow=`
 varying vec2 screen;
 uniform float time,sun,street,rush,spaceMix,lens,budget;
 uniform mat3 skyRotation;
 uniform sampler2D image;
 uniform vec2 res;
 float hash(vec2 p){
  vec3 q=fract(p.xyx*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 vec3 stars(vec2 uv,float size){
  vec2 p=uv*size;
  float h=hash(floor(p)),f=hash(floor(p)+7.15);
  vec2 d=fract(p)-vec2(h,f)*.68-.14;
  return step(.83,h)*mix(vec3(.47,.54,1.),vec3(1.,.75,.5),f)*pow(h,17.)*(.61*exp(-dot(d,d)*370.)+.11*exp(-dot(d,d)*54.));
 }
 // Three projections blend the star field across the poles. Sample
 // the galactic band by direction so a roll or a full orbit has no seam.
 float mist(vec2 p){
  vec2 i=floor(p),a=fract(p);
  a=a*a*(3.-2.*a);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),a.x),
   mix(hash(i+vec2(0.,1.)),hash(i+1.),a.x),a.y);
 }
 vec3 deepSky(vec3 d){
  vec3 weights=pow(abs(d),vec3(6.));
  weights/=max(.01,weights.x+weights.y+weights.z);
  vec3 lights=stars(d.xy,52.)*weights.z+stars(d.xz,58.)*weights.y+stars(d.yz,63.)*weights.x;
  vec2 q=vec2(d.x+.52*d.z,d.y-.45*d.z)*4.2;
  float f=mist(q)*.47+mist(q*2.18)*.32+mist(q*5.9)*.15+mist(q*13.6)*.06;
  float a=dot(d,normalize(vec3(.41,.85,-.29)))+.44*(f-.5);
  float glow=exp(-abs(a)*7.3)*f*f;
  vec3 tint=mix(vec3(.17,.37,.86),vec3(.81,.165,.47),smoothstep(-.65,.3,d.z));
  vec3 haze=vec3(.024,.016,.079)+tint*(glow*.91+.07*f);
  haze+=vec3(.08,.034,.15)*exp(-abs(.18+a)*3.);
  return haze+lights*(1.5+2.*glow)+stars(d.xy+d.z*.47,96.)*(.39+glow);
 }
 void main(){
  vec2 pt=(screen-.5)*res/res.y;
  float t=screen.y;
  vec4 tex=texture2D(image,screen);
  vec3 sky=mix(vec3(.059,.025,.118),vec3(.016,.018,.075),smoothstep(.12,.95,t));
  sky+=vec3(.067,.018,.093)*exp(-1.6*dot(pt,pt));
  sky+=street*vec3(.28,.032,.124)*exp(-abs(t-.39)*3.);
  sky+=stars(pt,40.)+stars(pt,67.)*.48;
  sky=mix(sky,mix(vec3(1.,.63,.56),vec3(.23,.21,.5),smoothstep(.0,.93,t)),sun);
  if(spaceMix>.001&&tex.a<.999){
   vec3 ray=normalize(skyRotation*vec3(pt*lens,-1.));
   sky=mix(sky,deepSky(ray),spaceMix*(1.-sun*.79));
  }
  vec3 col=tex.rgb+(1.-tex.a)*sky;
  vec3 halo=vec3(0.);
  for(int i=1;i<=6;i++){
   if(budget<.8&&i>3)break;
   float b=float(i)*(budget<.8?1.7:1.);
   vec3 v=texture2D(image,screen,b).rgb;
   halo+=max(v-.13,vec3(0.))*v*(budget<.8?.26:.155);
  }
  if(rush>.01){
   vec2 d=screen-.5;
   float blur=smoothstep(.17,.6,length(d))*rush;
   vec3 sum=vec3(0.);
   for(int i=1;i<=6;i++)sum+=texture2D(image,screen-d*blur*.014*float(i)).rgb;
   col=mix(col,sum/6.,.61*blur*tex.a);
   halo+=vec3(.003,.05,.09)*blur;
  }
  col+=halo*(1.-.9*sun);
  col*=max(.62,1.-dot(screen-.5,screen-.5)*.87);
  col+=vec3(.012*(hash(gl_FragCoord.xy)-.5));
  gl_FragColor=vec4(col,1.);
 }`
export function init(canvas,data){
 const paint=paintStreets(data.streets,uniforms)
 const renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance'})
 const camera=new T.PerspectiveCamera(42,1,1,20000)
 renderer.info.autoReset=false
 const scene=new T.Scene()
 const {city,lamps,roofs,triangles}=makeCity(data,scene)
 const stage=new T.Scene()
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
 target.texture.generateMipmaps=true
 target.samples=renderer.capabilities.isWebGL2?4:0
 const shader=new T.ShaderMaterial({vertexShader,fragmentShader:glow,uniforms:{...uniforms,budget:{value:1},skyRotation:{value:new T.Matrix3()},lens:{value:1},image:{value:target.texture},res:{value:new T.Vector2()}}})
 stage.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 let W,H
 function resize(quality=1){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const r=Math.min(devicePixelRatio*1.1,2,1950/Math.max(w,h))*quality
  W=Math.round(w*r);H=Math.round(h*r)
  shader.uniforms.budget.value=quality
  renderer.setSize(W,H,false)
  target.samples=quality<1?0:renderer.capabilities.isWebGL2?4:0
  target.setSize(W,H)
  shader.uniforms.res.value.set(W,H)
  camera.aspect=w/h
  lamps.uniforms.px.value=H
 }
 resize()
 const traffic=roadFleet(scene),aviation=airTraffic(scene,data.airfield)
 const jumper=canopy(scene),parkedHeli=aircraft(scene,0xffb11e)
 const crowds=pedestrians(scene,data.streets)
 const furniture=district(scene,data.streets)
 function draw(state,parked){
  renderer.info.reset()
  const {street,s,x,yaw,pitch,range,az,el,day,time,eye}=state
  uniforms.time.value=time;uniforms.street.value=+street;uniforms.sun.value=day
  const space=state.driver?.car.space
  const glide=street&&state.glide
  uniforms.spaceMix.value=glide?T.MathUtils.smoothstep(glide.clearance,0,200):space?T.MathUtils.smoothstep(space.clearance,10,310):0
  if(street&&(!space||space.clearance<410))paint(state.driver?.car||state)
  const pilot=state.driver?.aircraft
  parkedHeli.root.visible=!!(street&&parked?.aircraft)
  if(parkedHeli.root.visible){
   const c=parked.car
   parkedHeli.pose(c.s,c.x,c.h,c.a,0,0,c.time,false)
  }
  traffic(pilot?{...state.driver.car,time}:street&&!state.driver?state:null,parked?.aircraft?null:parked)
  jumper.root.visible=!!glide&&!glide.first
  uniforms.motor.value=street?1:0
  uniforms.rush.value=state.driver?state.driver.pose(camera):0
  if(state.driver){
   camera.near=.105
  }else if(glide){
   if(!glide.impact)uniforms.rush.value=.32*T.MathUtils.smoothstep(glide.speed,25,65)
   jumper.pose(state,camera,roofs)
  }else if(street){
   const f=roadFrame(s,x),angle=roadAngle(f,yaw)
   const v=new T.Vector3(...f.forward).multiplyScalar(Math.cos(angle)).addScaledVector(new T.Vector3(...f.right),Math.sin(angle))
   camera.position.set(...point(s,x,2.07+state.h+eye))
   camera.up.set(...f.up)
   camera.lookAt(v.multiplyScalar(Math.cos(pitch)).addScaledVector(camera.up,Math.sin(pitch)).add(camera.position))
   camera.near=.36;camera.fov=camera.aspect<.91?96:76
  }else{
   camera.position.setFromSphericalCoords(range,Math.PI/2-el,az)
   camera.up.set(0,1,0);camera.lookAt(0,0,0);camera.rotateZ(camera.aspect<.74?-1.02:-.19)
   camera.fov=2*Math.atan(.345*Math.max(1,(camera.aspect<.74?1.13:1.52)/camera.aspect))*180/Math.PI;camera.near=5
  }
  aviation(time,camera)
  crowds(time,street?state.driver?.car||state:null)
  furniture(street?state.driver?.car||state:null)
  camera.updateProjectionMatrix()
  if(!street){
   camera.projectionMatrix.elements[9]-=camera.aspect<.74?.057:.074
   camera.projectionMatrix.elements[8]-=camera.aspect<.74?-.088:.028
  }
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  if(space||glide){
   camera.updateMatrixWorld()
   shader.uniforms.skyRotation.value.setFromMatrix4(camera.matrixWorld)
   shader.uniforms.lens.value=2*Math.tan(camera.fov*Math.PI/360)
   if(space)state.driver.beacon(camera)
  }
  renderer.setRenderTarget(target)
  renderer.setClearColor(0,0)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(stage,flat)
 }
 return {stats:renderer.info.render,camera,scene,draw,resize,city,roofs,airfield:data.airfield,streets:data.streets,triangles}
}
