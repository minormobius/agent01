import {cacheMesh} from './city-cache.js'
import {fronts} from './fronts.js'
import {helipads} from './aircraft.js'
import {massing,roofMap} from './rooftops.js'
import {entrance} from './hotel.js'
import {marquees,beam} from './signs.js'
import * as T from './three.js'
import {length as L,frame,point,width,TAU} from './ribbon.js'
import {surface,rand} from './pavement.js'
import {material,uniforms} from './materials.js'

const V=(a)=>new T.Vector3(...a)
const palettes=[
 [1,.34,.54],[.39,.49,1.],[.18,.82,.97],[1,.72,.39],
 [.88,.44,1],[1,.45,.24],[1,.83,.59],[.64,.65,1.]
]
const steel=[.17,.15,.27],gold=[1.47,.92,.36], pink=[1.55,.14,.56], cyan=[.21,1.1,1.5],lilac=[.69,.39,1.35], white=[1.1,1.,.8],indigo=[.12,.08,.2]
const scale=(v,k)=>v.map(a=>a*k)
function interpolate(a,b,t){return a.map((x,i)=>x+(b[i]-x)*t)}
export function makeCity(data,scene){
 const materialCity=material(surface(data))
 const streets=data.streets
 const cached=data.mesh
 const p=[],colors=[],attributes=[],uv=[],indices=[], lights=[],dots=[],sizes=[]
 let base=0
 function vertex(a,c,k=2,h=0,r=0,u=0,v=0){
  const i=p.length/3
  p.push(...a);colors.push(...c);attributes.push(k,h,r);uv.push(u,v)
  return i
 }
 function tri(a,b,c){indices.push(a,b,c)}
 function quad(a,b,c,d,col,kind=2,h=0,r=0,tex){
  const n=p.length/3
  let i=0
  for(let v of [a,b,c,d]){
   vertex(v,col,kind,h,r,tex?.[i++]||0,tex?.[i++]||0)
  }
  tri(n,n+1,n+2);tri(n+2,n+3,n)
 }
 function dot(a,c,w){lights.push(...a);dots.push(...c);sizes.push(w)}
 function rod(a,b,r,c,end=r,N=4,kind=2,k=0){
  const va=V(a),vb=V(b),dir=vb.clone().sub(va).normalize()
  const b1=new T.Vector3(0,1,0)
  if(Math.abs(dir.y)>.94)b1.set(0,0,1)
  b1.cross(dir).normalize()
  const b2=b1.clone().cross(dir)
  const n=p.length/3
  for(let i=0;i<N;i++){
   const ang=i/N*TAU, delta=b1.clone().multiplyScalar(Math.cos(ang)).addScaledVector(b2,Math.sin(ang))
   const j=n+2*i,t=n+2*((i+1)%N)
   const col=scale(c,.83+.17*Math.sin(ang))
   vertex(va.clone().addScaledVector(delta,r).toArray(),col,kind,0,0,k,0)
   vertex(vb.clone().addScaledVector(delta,end).toArray(),col,kind,0,0,k,1)
   tri(j,t,t+1);tri(t+1,j+1,j)
   if(i>=1&&i<N-1){tri(n,j,t);tri(n+1,t+1,j+1)}
  }
 }
 const roofs=roofMap()
 function podium(w,h,seed,id){
  const body=massing(w,h,seed,base)
  if(!body)return
  roofs.add(body,base,id)
  if(cached)return
  const {s,cx,points,top,rows}=body
  let col=palettes[Math.floor(seed*palettes.length)]
  if(h>60){
   if(s<1330)col=palettes[3]
   else if(s>2230&&s<2450&&cx>0)col=[.12,1,.76]
   else if(s>3000&&s<3300&&cx<0)col=palettes[1]
   else if(s>3350&&s<3820)col=palettes[6]
   else if(s>5170&&s<5650)col=palettes[5]
   else if(s>5900&&s<6180)col=palettes[0]
  }
  // Give mapped drives under a podium real openings at street level.
  // Preserve the original roof and add a soffit and recessed ground walls.
  const floors=data.clearance.floors[id]
  const low=floors?Math.min(6.5,h-.4):-2.2
  const bottom=points.map(a=>point(a.y+base,a.x,2+low))
  const n=p.length/3
  points.forEach((a,i)=>vertex(top[i],col,1,h,seed,a.x,a.y))
  for(const [a,b,c] of rows)tri(n+a,n+b,n+c)
  if(floors){
   const start=p.length/3
   points.forEach((a,i)=>vertex(bottom[i],scale(col,.28)))
   for(const [a,b,c] of rows)tri(start+a,start+c,start+b)
   for(const ring of floors){
    let x=ring.at(-2),s=ring.at(-1)
    for(let i=0;i<ring.length;i+=2){
     const u=ring[i],v=ring[i+1],d=Math.hypot(u-x,v-s)
     quad(point(s+base,x,-.3),point(v+base,u,-.3),point(v+base,u,2+low),point(s+base,x,2+low),
      col,0,h,seed,[0,-2,d,-2,d,low,0,low])
     x=u;s=v
    }
   }
  }
  let u=0
  for(let i=0;i<points.length;i++){
   const j=(i+1)%points.length, dx=points[i].distanceTo(points[j])
   quad(bottom[i],bottom[j],top[j],top[i],col,0,h,seed,[u,low,u+dx,low,u+dx,h,u,h])
   if(h>45&&dx>8)rod(top[i],top[j],1.15,scale(col,1.48))
   if(h>90&&i%3===0)dot(top[i],col,9)
   u+=dx
  }
 }
 function band(x1,x2,y,col,kind,step){
  let last
  for(let i=0;i<=step;i++){
   const s=L*i/step
   let x=typeof x1==='function'?x1(s):x1,b=typeof x2==='function'?x2(s):x2
   let left=point(s+base,x,y),right=point(s+base,b,y)
   if(last)quad(last.left,last.right,right,left,col,kind,0,0,[last.x,last.s,last.b,last.s,b,s,x,s])
   last={left,right,x,b,s}
  }
 }
 function road(){
  // Lay strips of the map along the curved substrate, leaving the central avenue clear.
  for(const side of [-1,1]){
   for(let i=0;i<9;i++){
    const edge=(j,s)=>side*(25+(width(s,side)-25)*j/9)
    band(s=>edge(i,s),s=>edge(i+1,s),2,white,3,350)
   }
   band(s=>side*(width(s,side)-6),s=>side*width(s,side),3.4,side<0?cyan:pink,2,320)
   let last
   for(let i=0;i<=320;i++){
    const s=i*L/320,x=side*width(s,side)
    const a=point(s+base,x,3.4),b=point(s+base,x,-3.4)
    if(last)quad(last.a,last.b,b,a,side<0?cyan:pink)
    if(i%2===0)dot(a,side<0?cyan:pink,19)
    last={a,b}
   }

   for(let s=14;s<L;s+=30.65){
    if(streets.road(s,side*22,3)||streets.road(s,side*28,3))continue
    const P=(x,y,z=0)=>point(s+base+z,(x+21.5)*side,2+y)
    rod(P(0,0),P(0,9.2),.145,[.38,.29,.44])
    rod(P(0,9.2),P(-2,9.7),.12,white)
    dot(P(-2,9.7),gold,4.4)
    dot(P(-10,1),side===1?pink:gold,-5.4)
    // Palm canopies, each crown curves down toward its tips.
    if(s>780&&s<7350&&rand()>.14){
     const h=7+rand()*6
     rod(P(6,.05),P(6,h),.3,[.46,.25,.24],.19)
     for(let k=0;k<12;k++){
      const a=TAU*k/12, dx=Math.cos(a),dz=Math.sin(a),m=rand()*2
      const col=[.06,.14+rand()*.23,.12+rand()*.17]
      const l=P(6+dx*1.9+dz*.36,h+.42+m,dz*1.9-dx*.36)
      const r=P(6+dx*1.9-dz*.36,h+.42+m,dz*1.9+dx*.36)
      quad(P(6,h),l,P(6+dx*4,h-2+m,dz*4),r,col)
     }
    }
   }
  }
  band(-25,25,2.07,white,4,850)
  for(const [d,w] of data.roads){
   if(d<5)continue
   for(let i=2;i<w.length;i+=2){
    const len=Math.hypot(w[i]-w[i-2],w[i+1]-w[i-1])
    for(let j=0;j<len;j+=d>=11?18:32){
     const x=w[i-2]+(w[i]-w[i-2])*j/len,s=w[i-1]+(w[i+1]-w[i-1])*j/len
     if(Math.abs(x)<32||Math.abs(x)>width(s,x)-2)continue
     if(rand()>.35){
      const k=(d/2+.72)*(rand()>.5?1:-1)
      const u=x+k*(w[i+1]-w[i-1])/len,v=s-k*(w[i]-w[i-2])/len
      const c=rand()>.26?gold:lilac
      if(streets.road(v,u,.34)||streets.solid(v,u))continue
      const h=d>=8?6.2:3.25
      dot(point(v+base,u,h+2),c,d>=8?5:2.8)
      rod(point(v+base,u,1.8),point(v+base,u,h+2),.074,steel,.063,3)
      rod(point(v+base,u,h+1.35),point(v+base,u,h+2.05),.105,c,.105,3)
     }
    }
   }
  }
 }
 // A landmark's local axes stay perpendicular and its dimensions remain in metres.
 function local(name){
  const [x,s]=data.landmarks[name],f=frame(base+s)
  const origin=point(base+s,x,2)
  return (a,h,b=0)=>origin.map((v,i)=>v+f.right[i]*a+f.up[i]*h+f.forward[i]*b)
 }
 function orb(P,r,h,col,kind=2,rY=r,N=20){
  const n=p.length/3
  for(let j=0;j<=N;j++){
   const v=Math.PI*j/N
   for(let i=0;i<=N*2;i++){
    const u=TAU*i/(2*N),a=n+j*(2*N+1)+i,b=a+2*N+1
    vertex(P(r*Math.cos(u)*Math.sin(v),h+rY*Math.cos(v),r*Math.sin(u)*Math.sin(v)),col,kind,0,0,u,v)
    if(i*j) {tri(a,a-2*N-2,a-2*N-1);tri(a-1,a-2*N-2,a)}
   }
  }
 }
 function sights(){
  // Domes and narrow spires below the raster's minimum footprint.
  const roof=(x,s)=>(dx,h,dz=0)=>point(base+s+dz,x+dx,2+h)
  const N=roof(-199.3,2317.3), D=roof(-310.6,3550.3)
  rod(N(0,134),N(0,146),6,white,2.8,8)
  rod(N(0,146),N(0,161),1,cyan,.3)
  dot(N(0,161),pink,6)
  rod(D(0,114),D(0,137),13.5,white,12,10)
  rod(D(0,137),D(0,143),13,gold,13,12)
  orb(D,11.8,143,gold,2,9.5,9)
  rod(D(0,149),D(0,155),1.6,white,.4,5)
  const castle=local('excalibur')
  for(let i=0;i<9;i++){
   const a=i*TAU/9,h=37+7*Math.cos(3*a),x=103+44*Math.cos(a),z=69*Math.sin(a)
   rod(castle(x,1,z),castle(x,h,z),7,white,7,9)
   rod(castle(x,h,z),castle(x,h+16,z),8,i%2?[1,.1,.21]:[.2,.55,1.],.12,9)
   dot(castle(x,h+16,z),white,6)
  }
  const P=local('strat')
  for(let i=0;i<3;i++){
   const v=i*TAU/3
   rod(P(18*Math.cos(v),0,18*Math.sin(v)),P(0,244),7,[.72,.64,.8],3.4,6)
  }
  let profile=[[0,7],[226,6],[241,18],[249,25],[254,25],[262,19],[266,17],[269,9],[281,3],[330,2],[350,.42]]
  profile.slice(1).forEach(([h,r],i)=>{
   let [y,a]=profile[i]
   rod(P(0,y),P(0,h),a,[white,indigo,gold,[.17,.24,.55],pink,cyan,white,lilac,white,pink][i],r,20)
   if(i>=2)for(let k=0;k<12;k++)dot(P(r*Math.cos(k*TAU/12),h,r*Math.sin(k*TAU/12)),gold,6)
  })
  dot(P(0,350),pink,26)
  const E=local('paris')
  const tower=[[0,27],[33,15],[41,13],[64,7.1],[80,5],[128,2.8],[143,2],[149,1]]
  for(let i=1;i<tower.length;i++){
   const [a,u]=tower[i-1],[b,w]=tower[i]
   for(let j=0;j<4;j++){
    const Q=(k,y,r)=>E(r*(k%3===0?1:-1),y,r*(k<2?1:-1))
    const g=Q(j,a,u),h=Q(j,b,w),kk=(j+1)%4
    rod(g,h,i<4?2.3:1,gold)
    const n=Math.ceil((b-a)/6)
    for(let l=0;l<n;l++){
     const e=interpolate(g,h,l/n),f=interpolate(g,h,(l+1)/n)
     const r=interpolate(Q(kk,a,u),Q(kk,b,w),l/n),q=interpolate(Q(kk,a,u),Q(kk,b,w),(l+1)/n)
     if(i>1||l>n*.55){
      rod(e,q,.31,gold);rod(f,r,.31,gold);rod(e,r,.34,[1,.58,.24])
     }else{
      const t=Q(j,a,u*.69)
      rod(e,interpolate(t,h,(l+1)/n),.39,gold)
     }
    }
    dot(h,gold,5)
   }
  }
  for(let [y,r] of [[33,19],[62,10],[141,5.5]]){
   rod(E(0,y-2),E(0,y+2),r*1.4,[1,.45,.17],r*1.4,4)
   rod(E(0,y+2),E(0,y+2.8),r*1.45,white,r*1.45,4)
  }
  rod(E(0,145),E(0,165),2,white,.3);dot(E(0,165),gold,18)
  const H=local('wheel')
  function spoke(a,r=79){return H(Math.cos(a)*r,85+Math.sin(a)*r)}
  for(let i=0;i<112;i++){
   const a=i*TAU/112
   rod(spoke(a),spoke(a+TAU/112),1.45,cyan)
   rod(H(0,85),spoke(a),.17,[.63,.55,.96])
   if(i%4===0){
    const Q=spoke(a)
    rod(Q,Q.map((v,k)=>v+(H(0,0,6)[k]-H(0,0)[k])),3,pink,3,6)
    dot(Q,pink,14)
   }
  }
  for(let i of [-1,1])for(let k of [-1,1])rod(H(i*23,.1,k*18),H(0,85,k*4),2.4,white)
  const A=local('luxor')
  for(let i=0;i<4;i++){
   const B=(j)=>A(j%3===0?91:-91,0,j<2?91:-91)
   let a=B(i),b=B((i+1)%4),top=A(0,107)
   tri(vertex(a,[.036,.07,.2]),vertex(b,[.17,.13,.31]),vertex(top,[.09,.18,.37]))
   rod(a,top,1.5,cyan);rod(a,b,1.4,cyan)
   for(let j=1;j<28;j++)rod(interpolate(a,top,j/28),interpolate(b,top,j/28),.36,[.16,.41,.79])
  }
  dot(A(0,108),white,34)
  beam(scene,A(0,0),A(0,107))
  const S=local('sphere')
  orb(S,78.6,34,white,5,78,32)
  const B=local('balloon')
  rod(B(0,0),B(0,24),2.1,gold)
  orb(B,10.6,34,cyan,2,12)
  for(let i=0;i<16;i++){
   const a=i*TAU/16
   for(let j=0;j<10;j++){
    const y=k=>B(11*Math.cos(a)*Math.sin(Math.PI*k/10),34+12*Math.cos(Math.PI*k/10),11*Math.sin(a)*Math.sin(Math.PI*k/10))
    rod(y(j),y(j+1),.4,i%2?pink:gold)
   }
  }
  const C=local('venice')
  rod(C(0,-1),C(0,70),12,[.78,.36,.26],12,4)
  rod(C(0,70),C(0,81),14,white,14,4)
  rod(C(0,81),C(0,96),12,[.23,.77,.73],.1,4)
  dot(C(0,96),white,10)
  for(let i=-36;i<=36;i++){
   const z=3524+i*2.4,x=-112-Math.sin(i*.12)*9,h=5+32*Math.pow(Math.abs(Math.cos(i*.16)),5)
   rod(point(z+base,x,2.2),point(z+base,x,h+2.2),1.3,[.6,1,1.3],.18,4,6,i*.23)
   dot(point(z+base,x,3),cyan,5)
  }
 }
 marquees(scene,rod,dot)
 entrance(scene,quad,rod,dot)
 if(data.sites)fronts(data.sites,scene,rod,quad,dot)
 const seeds=data.buildings.map(rand)
 for(base of [0,L]){
  if(!cached){road();helipads(data.airfield,base,quad,dot)}
  data.buildings.forEach(([h,w],i)=>podium(w,h,seeds[i],i))
  if(!cached)sights()
  else{const A=local('luxor');beam(scene,A(0,0),A(0,107))}
 }
 let geometry=new T.BufferGeometry()
 const put=(g,name,a,k=3)=>{
  const key=g===geometry?name:name==='position'?'lights':name==='tint'?'dots':'sizes'
  g.setAttribute(name,cached?new T.BufferAttribute(cached[key],k):new T.Float32BufferAttribute(a,k))
 }
 put(geometry,'position',p);put(geometry,'tint',colors);put(geometry,'info',attributes);put(geometry,'uv',uv,2)
 geometry.setIndex(cached?new T.BufferAttribute(cached.index,1):indices)
 const city=new T.Mesh(geometry,materialCity)
 scene.add(city)
 let lightsGeometry=new T.BufferGeometry()
 put(lightsGeometry,'position',lights);put(lightsGeometry,'size',sizes,1);put(lightsGeometry,'tint',dots)
 if(!cached&&data.remember){
  const {position,tint,info,uv}=geometry.attributes,gl=lightsGeometry.attributes
  cacheMesh({position:position.array,tint:tint.array,info:info.array,uv:uv.array,index:geometry.index.array,
   lights:gl.position.array,sizes:gl.size.array,dots:gl.tint.array})
 }
 performance.mark('city-'+(cached?'restored':'built'))
 const lamps=new T.ShaderMaterial({
  uniforms:{...uniforms,px:{value:900}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute float size;attribute vec3 tint;uniform float motor;varying vec3 c;uniform float px,sun;
    void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);float k=px*abs(size)/max(1.,gl_Position.w);
    gl_PointSize=clamp(k*1.8,2.,84.);c=tint*clamp(k,.31,1.)*(size<0.?1.-motor:1.)*(1.-.85*sun);}`,
  fragmentShader:`varying vec3 c;
    void main(){float d=distance(gl_PointCoord,vec2(.5));gl_FragColor=vec4(c,(exp(-d*8.)+.64*exp(-d*d*360.))*smoothstep(.5,.38,d));}`
 })
 scene.add(new T.Points(lightsGeometry,lamps))
 return {city,lamps,roofs,triangles:geometry.index.count/3}
}
