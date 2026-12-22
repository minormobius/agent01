import {swarm} from './swarm.mjs';
import * as T from '../lib/three.mjs';
import {OrbitControls} from '../lib/orbit.mjs';
import {height,fault} from './field.mjs';
import {random} from '../model.mjs';
const {sin,cos,PI,max,min}=Math;
const V=(...x)=>new T.Vector3(...x), C=x=>new T.Color(x),TAU=2*PI;
export const colors=['#71efcd','#ffb965','#e6adff'];
// Build indexed tubes with uneven, crenellated lips. The large chimneys
// represent a patch of smaller channels, not one gigantic lattice.
function tubes(){
 const pos=[],rgb=[],faces=[],uv=[];
 function shoot(x,y,z,r,h,bend,dz,tint,seed,ring=6,rows=5,stone=false){
   const start=pos.length/3;
   for(let j=0;j<=rows;j++){
     const t=j/rows,b=stone?(.22+.78*(1-t)**1.5+.22*random(seed,j,4)):1-.54*t;
     for(let k=0;k<ring;k++){
       const a=k/ring*TAU+seed*.12,taper=b*r*(.72+random(seed,k,j)*.55);
       const u=x+bend*t+.1*r*sin(7*t)+taper*cos(a),v=z+dz*t+.11*r*cos(8*t)+taper*sin(a);
       pos.push(u,y+h*(t+(random(seed,k,1,j)-.5)*.35/rows),v);
       uv.push(k/ring+x,t*h*1.7+z);
       const c=tint.clone().multiplyScalar((.4+.6*t)*(.65+.65*random(seed,k,j,6)));
       rgb.push(c.r,c.g,c.b);
       if(j<rows){const l=start+j*ring+k,m=start+j*ring+(k+1)%ring;faces.push(l,l+ring,m,m,l+ring,m+ring)}
     }
   }
 }
 function geo(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();return g
 }
 return {shoot,geo}
}
function cluster(id,decorative){
 const rock=tubes(),living=tubes();
 const r=(a,b=0)=>random(318+id,a,b);
 for(let j=0;j<35;j++){
   const a=r(j)*TAU,w=j?r(j,1)**.65*1.85:0;
   const x=w*cos(a),z=w*sin(a),h=j?(.19+.78*r(j,4))*(1-w*.33):1;
   const u=(r(j,5)-.5)*.44,v=(r(j,6)-.5)*.44;
   const base=.12+.3*r(j,2)+(j?0:.34);
   rock.shoot(x,-.25,z,base,h+.25,u,v,C(j%4===0?'#baa677':j%3===0?'#7b8373':'#838a85'),483*j+id,8,10,true);
   if(!decorative)continue;
   const tint=C('#e0f7ef').multiplyScalar(.65+r(j,9));
   for(let k=0;k<6;k++){
     const d=k*TAU/6,dx=.13*cos(d),dz=.13*sin(d);
     const len=.03+.1*r(j,k+33),xx=x+u+dx,zz=z+v+dz;
     living.shoot(xx,h-.03,zz,.056,len,dx,dz,tint,j+k,5,3);
     living.shoot(xx+dx*.65,h-.03+len*.6,zz+dz*.65,.025,len*.65,-dz*.52,dx*.52,C('#ffffff'),j*8+k,4,2)
   }
 }
 return [rock.geo(),decorative?living.geo():new T.BufferGeometry()]
}
function texture(){
 const n=256,bytes=new Uint8Array(n*n*4);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let v=.15;
   for(let s=1;s<=64;s*=2){
     const a=i/s,b=j/s,x=a%1,y=b%1;
     const p=(u,w)=>random(151,(Math.floor(a)+u)%(n/s),(Math.floor(b)+w)%(n/s),s);
     v+=((1-x)*((1-y)*p(0,0)+y*p(0,1))+x*((1-y)*p(1,0)+y*p(1,1)))*.138
   }
   const d=min(255,max(15,255*(v*2-.5)));bytes.set([d,d,d,255],4*(i+n*j))
 }
 const t=new T.DataTexture(bytes,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
function seabed(scene,R){
 const tex=texture();
 const mat=new T.MeshPhongMaterial({map:tex,vertexColors:true,flatShading:true,shininess:18,specular:0x284650});
 const {seed}=R;
 for(let j=-3;j<3;j++)for(let k=-1;k<=0;k++){
   const tile=new T.PlaneGeometry(100,100,93,93);tile.rotateX(-PI/2);
   const {position,uv}=tile.attributes,shade=[];
   const sites=R.sites.filter(s=>s.x>j*100-10&&s.x<j*100+110);
   for(let i=0;i<position.count;i++){
     const x=position.getX(i)+50+j*100,z=position.getZ(i)+50+k*100;
     const h=height(x,z,seed);
     position.setXYZ(i,x,h,z);
     const r=random(seed,Math.round(70*x),Math.round(70*z));
     const band=cos(h*2.4+x*.08);
     const c=C('#335969').lerp(C('#74837a'),.31+.28*band+.15*r).multiplyScalar(.62+r*.65);
     for(const s of sites){
       const d=(x-s.x)**2+(z-s.z)**2;
       if(d<64)c.lerp(C('#ab9868'),.62*Math.exp(-d/17)).multiplyScalar(1-.76*Math.exp(-d/4))
     }
     c.multiplyScalar(.52+.46*min(1,Math.abs(z-fault(x,seed))/8));
     shade.push(c.r,c.g,c.b);uv.setXY(i,x/8,z/8+h/11);
   }
   tile.computeVertexNormals();tile.setAttribute('color',new T.Float32BufferAttribute(shade,3));
   scene.add(new T.Mesh(tile,mat));
 }
 const pebble=new T.DodecahedronGeometry(1),shaft=new T.MeshPhongMaterial({flatShading:true,shininess:10,specular:0x182933});
 const obj=new T.Object3D();
 for(let j=0;j<6;j++){
  const amount=2450,stones=new T.InstancedMesh(pebble,shaft,amount);
  for(let i=0;i<amount;i++){
    const rand=t=>random(seed+i,j,t);
    const x=-300+j*100+rand(0)*100,z=i<1800?fault(x,seed)+(rand(1)-.5)*68:rand(1)*200-100;
    const h=height(x,z,seed),size=.055+rand(2)**4*1.08;
    obj.position.set(x,h-size*.36,z);obj.scale.set(size,size*(.42+rand(3)),size*(.5+rand(4)));
    obj.rotation.set(rand(5),rand(6),rand(7));obj.updateMatrix();stones.setMatrixAt(i,obj.matrix);
    stones.setColorAt(i,C('#46606a').lerp(C('#a1a493'),rand(8)**3).multiplyScalar(.35+rand(9)*.74))
  }
  scene.add(stones);
 }
}
function smoke(){
 const geom=new T.BufferGeometry(),p=[];
 for(let i=0;i<60;i++)p.push(random(11,i),random(25,i),random(9,i));
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geom.boundingSphere=new T.Sphere(V(2,7,0),13);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{clock:{value:0},force:{value:1},dir:{value:1},size:{value:500}},
 vertexShader:`uniform float clock, force, dir, size; varying float alpha;
 void main(){
 float t=fract(position.x+clock*.085);float angle=6.283*position.z+t*4.;
 float r=(.15+t*1.8)*position.y;
 vec3 p=vec3(r*cos(angle)+dir*t*t*4.+.28*sin(10.*t+clock*.6),t*12.,r*sin(angle));
 vec4 w=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*w;
 gl_PointSize=clamp(size*(.41+3.3*t)*(.65+force*.35)/max(1.,-w.z),1.,135.);
 alpha=.27*force*(1.-t)*smoothstep(0.,.14,t+.025)*exp(w.z*.019);
 }`,fragmentShader:`varying float alpha;void main(){float a=max(0.,1.-2.*length(gl_PointCoord-vec2(.5)));gl_FragColor=vec4(.56,.88,.94,a*alpha);}`});
 return new T.Points(geom,mat)
}
export function reef(canvas,pick,{decorative=true}={}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.13,800);
 const controls=new OrbitControls(camera,canvas);
 controls.minDistance=6;controls.maxDistance=220;controls.maxPolarAngle=1.52;controls.screenSpacePanning=false;
 const bg=0x0c3541;
 scene.background=C(bg);scene.fog=new T.FogExp2(bg,.0205);
 scene.add(new T.HemisphereLight(0xbcffff,0x314652,1.0));
 const key=new T.DirectionalLight(0xf2ffed,2.2);key.position.set(-12,24,2);scene.add(key);
 const rim=new T.DirectionalLight(0x85edff,2.35);rim.position.set(12,7,-28);scene.add(rim);
 const beam=new T.PointLight(0xffc878,67,14,1.6);scene.add(beam);
 // Suspended grains and a soft cool fill make distance visible in the dark.
 const flakes=new T.BufferGeometry(),dust=[];
 for(let i=0;i<5000;i++)dust.push((random(5,i)-.5)*80,(random(7,i)-.5)*62,(random(31,i)-.5)*80);
 flakes.setAttribute('position',new T.Float32BufferAttribute(dust,3));
 const mist=new T.Points(flakes,new T.PointsMaterial({color:0xa7deef,size:.061,transparent:true,depthWrite:false,opacity:.42,blending:T.AdditiveBlending}));
 scene.add(mist);
 const animals=swarm(scene);const shelf=new T.Group();scene.add(shelf);
 const shapes=Array.from({length:6},(_,j)=>cluster(j,decorative));
 const rockMap=texture();rockMap.repeat.set(1.2,3);
 const stone=new T.MeshPhongMaterial({map:rockMap,vertexColors:true,flatShading:true,side:T.DoubleSide,shininess:14,specular:0x394843});
 const vec=V();
 const hot=[],lit=[],plumes=[],solids=[];
 const haze=new T.CanvasTexture((()=>{
   const e=document.createElement('canvas');e.width=e.height=64;const c=e.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
   g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#ffffff66');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64);return e
 })());
 let run,seed,frame,selected,dirty=true;
 for(let i=0;i<96;i++){
   const [a,b]=shapes[i%shapes.length];
   const mineral=new T.Mesh(a,stone),tips=new T.Mesh(b,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
   const plume=smoke(),halo=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   mineral.userData.id=i;scene.add(mineral,tips,plume,halo);
   hot.push(halo);lit.push(tips);solids.push(mineral);plumes.push(plume)
 }
 const rays=new T.Raycaster();let down;
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
 canvas.addEventListener('pointerup',e=>{
   if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
   const r=canvas.getBoundingClientRect();
   rays.setFromCamera({x:(e.clientX-r.x)*2/r.width-1,y:1-(e.clientY-r.y)*2/r.height},camera);
   const [hit]=rays.intersectObjects(solids,false);if(hit)pick(hit.object.userData.id,false)
 });
 controls.addEventListener('change',()=>dirty=true);
 function set(w){
   run=w;
   if(seed===run.o.seed)return;
   seed=w.o.seed;
   const resources=new Set();
   shelf.traverse(m=>{if(m.geometry){resources.add(m.geometry);resources.add(m.material);if(m.material.map)resources.add(m.material.map)}});
   resources.forEach(x=>x.dispose());shelf.clear();seabed(shelf,w.R);dirty=true
 }
 function focus(i,wide=false){
   const s=run.R.sites[i],a=frame[i];
   const target=V(s.x,s.y+max(1,a.height*.65),s.z);
   const d=(wide?48:12+a.height*1.65)*max(1,.83/camera.aspect);
   controls.target.copy(target);mist.position.copy(target);
   camera.position.copy(target).addScaledVector(V(-.52,wide?.83:.39,.86).normalize(),d);
   controls.update();dirty=true
 }
 function update(y,i){
   frame=run.frames[y];selected=i;dirty=true;
   run.R.sites.forEach((s,k)=>{
     const a=frame[k],m=solids[k],b=lit[k],p=plumes[k],h=hot[k];
     const r=s.diffuse?1.28:.83+.048*a.height;
     m.position.set(s.x,s.y-.16,s.z);m.scale.set(r,a.height+.16,r);
     b.position.copy(m.position);b.scale.copy(m.scale);b.visible=decorative&&a.strain>=0;
     const c=a.strain>=0?colors[a.strain]:'#ecd5ae';
     b.material.color.set(c).multiplyScalar(.45+.8*a.cover);
     const power=min(1,a.W/28000);
     p.position.set(s.x,s.y+a.height,s.z);p.material.uniforms.force.value=power;p.material.uniforms.dir.value=run.o.flow;
     h.position.copy(p.position);h.material.color.set(c);h.material.opacity=.11*power+.45*a.cover;h.scale.setScalar(4+r*2);
     if(k===i)beam.position.copy(h.position).add(V(0,2.6,2))
   })
 }
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
   renderer.setPixelRatio(min(devicePixelRatio,1.6));renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;
   for(const p of plumes)p.material.uniforms.size.value=h*renderer.getPixelRatio()
 }
 function paint(t,spin=false){
   if(!frame)return;
   controls.autoRotate=spin;controls.autoRotateSpeed=.5;controls.update();
   const floor=height(camera.position.x,camera.position.z,seed);
   if(camera.position.y<floor+2){camera.position.y=floor+2;camera.lookAt(controls.target)}
   scene.fog.density=min(.028,1.14/controls.getDistance());
   for(let k=0;k<plumes.length;k++){
     const p=plumes[k],d=camera.position.distanceTo(p.position);
     p.visible=d<72&&p.material.uniforms.force.value>.02;lit[k].visible=decorative&&frame[k].strain>=0&&d<86;
     p.material.uniforms.clock.value=t+k*3.17
   }
   animals(t,run.R.sites,frame,camera);mist.rotation.y=t*.003;renderer.render(scene,camera);dirty=false;
   const p=vec.copy(hot[selected].position).project(camera);
   return {x:canvas.clientWidth*(1+p.x)*.5,y:canvas.clientHeight*(1-p.y)*.5,visible:p.z<1}
 }
 function orbit(radians){
  camera.position.sub(controls.target).applyAxisAngle(V(0,1,0),radians).add(controls.target);
  controls.update()
 }
 return {resize,set,update,focus,paint,orbit,get dirty(){return dirty},zoom(q){camera.position.lerp(controls.target,q);controls.update();dirty=true}}
}
