import * as T from './three.js'
const pi=Math.PI
export const gold=0xcb8742,bronze=0x633732,cream=0xffdea3,lit=0xffdf9e,ink=0x24172b,teal=0x195054,red=0xad3740
const vertexShader=`
varying vec3 p,n,paint;
varying float lamp;
attribute float light;
void main(){
 mat4 m=modelMatrix*instanceMatrix;
 vec4 v=m*vec4(position,1.);
 p=v.xyz;
 mat3 a=mat3(m);
 n=normalize(a*(normal/vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2]))));
 paint=instanceColor;
 lamp=light;
 gl_Position=projectionMatrix*viewMatrix*v;
}`
const fragmentShader=`
varying vec3 p,n,paint;
varying float lamp;
uniform float outdoors;
void main(){
 vec3 N=normalize(n),eye=normalize(cameraPosition-p);
 float y=abs(p.y);
 vec3 L=vec3(mod(-p.x+2.5,5.)-2.5,4.3-y,mod(-p.z+3.,6.)-3.);
 float pool=1./(1.+dot(L,L)*.16);
 float sun=max(0.,dot(N,normalize(vec3(.55,.8,.42))));
 float bounce=clamp(y*1.3+.36,.38,1.);
 vec3 cold=mix(vec3(.38,.28,.36),vec3(.55,.57,.71),outdoors);
 vec3 c=paint*(cold+vec3(.49,.38,.27)*sun+vec3(.71,.43,.22)*pool)*bounce;
 c+=vec3(.055,.14,.18)*outdoors*max(0.,1.-abs(p.x)*.21)*max(0.,1.-y*.24);
 vec3 r=reflect(-eye,N);
 float glint=pow(max(dot(r,normalize(L)),0.),18.);
 c+=paint*(.16+.32*max(0.,-lamp))*max(0.,r.y)*pow(1.-abs(dot(N,eye)),2.);
 c+=vec3(1.,.84,.52)*glint*pool*(.36+max(0.,-lamp));
 if(lamp<0.)c+=paint*(.15+.28*smoothstep(.36,.42,sin(r.y*13.+1.5*r.x)))*(-lamp);
 c=mix(c,paint*max(lamp,1.),step(.01,lamp));
 float d=length(cameraPosition-p);
 c=mix(c,mix(vec3(.27,.13,.22),vec3(.59,.57,.70),outdoors),smoothstep(5.,112.,d)*.73);
 gl_FragColor=vec4(c,1.);
}`
const up=new T.Vector3(0,1,0)
const colors=new Map()
function rgb(v){
 if(!colors.has(v))colors.set(v,new T.Color().setRGB(((v>>16)&255)/255,((v>>8)&255)/255,(v&255)/255))
 return colors.get(v)
}
export function kit(parent,outdoors=false){
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{outdoors:{value:+outdoors}}})
 const batches=new Map(),o=new T.Object3D()
 function part(id,x,y,z,w,h,d,c,f=0,yaw=0,roll=0,pitch=0){
  if(!batches.has(id))batches.set(id,[])
  o.position.set(x,y,z)
  o.scale.set(w,h,d)
  if(yaw?.isQuaternion)o.quaternion.copy(yaw)
  else o.rotation.set(pitch,yaw,roll,'YXZ')
  o.updateMatrix()
  batches.get(id).push([o.matrix.clone(),c,f])
 }
 const box=(...a)=>part(0,...a)
 const drum=(x,y,z,r,h,c,f=0)=>part(1,x,y,z,r,h,r,c,f)
 const orb=(...a)=>part(2,...a)
 const cone=(x,y,z,r,h,c,f=0)=>part(3,x,y,z,r,h,r,c,f)
 const ring=(x,y,z,r,c,f=0,vertical=false)=>part(4,x,y,z,r,r,r,c,f,0,0,vertical?0:pi/2)
 function rod(a,b,r,c,f=0){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  part(1,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length(),r,c,f,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 const labels=new Map()
 function sign(text,x,y,z,w,h,yaw=0,bg='#27162b',color='#ffdf99',font='Georgia'){
  const k=text+bg+color+font+w/h
  if(!labels.has(k)){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.min(256,Math.max(48,Math.round(512*h/w)))
   const g=canvas.getContext('2d'),H=canvas.height
   g.fillStyle=bg;g.fillRect(0,0,512,H)
   g.strokeStyle=color;g.lineWidth=2;g.strokeRect(4,4,504,H-8)
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=color
   g.font='600 '+Math.round(.50*H)+'px '+font
   g.fillText(text,256,.53*H,465)
   const map=new T.CanvasTexture(canvas);map.anisotropy=4
   labels.set(k,new T.MeshBasicMaterial({map}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(k))
  m.position.set(x,y,z);m.rotation.y=yaw;parent.add(m)
 }
 function finish(){
  for(const [id,list] of batches){
   const geo=[()=>new T.BoxGeometry(),()=>new T.CylinderGeometry(1,1,1,12),()=>new T.SphereGeometry(1,10,7),()=>new T.CylinderGeometry(.12,1,1,12),()=>new T.TorusGeometry(1,.039,6,32)][id]()
   const mesh=new T.InstancedMesh(geo,mat,list.length)
   const light=new T.InstancedBufferAttribute(new Float32Array(list.length),1)
   geo.setAttribute('light',light)
   list.forEach(([m,c,f],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,rgb(c));light.setX(i,f)})
   parent.add(mesh)
  }
  batches.clear()
 }
 return {box,drum,orb,cone,ring,rod,sign,finish}
}
export function dispose(root){
 const materials=new Set()
 root.traverse(o=>{
  o.geometry?.dispose()
  if(o.isInstancedMesh)o.dispose()
  if(o.material)materials.add(o.material)
 })
 materials.forEach(m=>{m.map?.dispose();m.dispose()})
 root.clear()
}
export function rng(s){
 let a=Math.abs(s)|0
 return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}
}
