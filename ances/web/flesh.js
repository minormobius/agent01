import {section} from './tract.js';
import * as T from 'three';
// Surface nets on the very same water field used for collisions. Each cell
// spanning the boundary gets one vertex at the mean of the edge crossings.
function mucosa(field){
 // Preserve the mine grid exactly. Widen the same lattice beyond its
 // edges so the lip and the main channel share vertices at the junction.
 const step=.225,n=496,m=122,l=468,nm=n*m;
 const columns=Array.from({length:n},(_,i)=>{
  const k=i-199;
  return section(k< -73?-73*step+(k+73)*.32:k>72?72*step+(k-72)*.32:k*step);
 });
 const depth=k=>k<=344?18-k*step:18-344*step-(k-344)*.33;
 const verts=[],idx=[],a=new Float32Array(nm*2),cells=new Int32Array(nm*2);
 const delta=[1,n,nm],corners=[0,1,n,n+1,nm,nm+1,nm+n,nm+n+1], edges=[];
 for(let c=0;c<8;c++)for(let j=0;j<3;j++)if(!(c&(1<<j)))edges.push([c,j]);
 const val=new Float32Array(8);
 for(let k=0;k<l;k++){
   const off=k%2*nm,z=depth(k),dz=depth(k-1)-z;
   if(z> -58){
     // Skip the empty margin around the mined portion.
     a.fill(-20,off,off+nm);
   }
   const start=z> -58?126:0,end=z> -58?272:n;
   for(let j=0;j<m;j++)for(let i=start;i<end;i++){
    let o=off+i+j*n,x=columns[i].x,y=(j-61)*step;
    const f=a[o]=field(x,y,z,columns[i]);
    if(!i||!j||!k||Math.abs(f)>1.6)continue;
    let mask=0;
    for(let c=0;c<8;c++){
      const p=o-corners[c];val[c]=a[p<0?p+2*nm:p];if(val[c]>0)mask|=1<<c;
    }
    if(mask===0||mask===255)continue;
    let u=0,v=0,w=0,r=0;
    for(const [c,jj] of edges){
      const b=c|(1<<jj);if((val[c]>0)===(val[b]>0))continue;
      let s=val[c]/(val[c]-val[b]);r++;
      u+=jj===0?s:c&1; v+=jj===1?s:(c>>1)&1; w+=jj===2?s:c>>2;
    }
    const id=verts.length/3;cells[o]=id;
    verts.push(x-(x-columns[i-1].x)*u/r,y-step*v/r,z+dz*w/r);
    for(let axis=0;axis<3;axis++){
      if((val[7]>0)===(val[7^(1<<axis)]>0))continue;
      const d=delta[(axis+1)%3],e=delta[(axis+2)%3];
      let one=cells[(o+nm*2-d)%(nm*2)],two=cells[(o+nm*2-d-e)%(nm*2)],three=cells[(o+nm*2-e)%(nm*2)];
      if(val[7]>0)idx.push(id,one,two,id,two,three);else idx.push(id,three,two,id,two,one);
    }
   }
 }
 const mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3));mesh.setIndex(idx);mesh.computeVertexNormals();
 // Average over several folds. Driving each pore along its own normal
 // would tear little spikes out of the wall at peak contraction.
 let dirs=mesh.attributes.normal.array.slice(),next=new Float32Array(dirs.length);
 for(let pass=0;pass<8;pass++){
  next.fill(0);
  for(let j=0;j<idx.length;j+=3){
   const a=3*idx[j],b=3*idx[j+1],c=3*idx[j+2];
   for(let i=0;i<3;i++){
    const sum=dirs[a+i]+dirs[b+i]+dirs[c+i];
    next[a+i]+=sum;next[b+i]+=sum;next[c+i]+=sum;
   }
  }
  for(let i=0;i<next.length;i+=3){
   const inv=1/Math.max(.001,Math.sqrt(next[i]**2+next[i+1]**2+next[i+2]**2));
   next[i]*=inv;next[i+1]*=inv;next[i+2]*=inv;
  }
  [dirs,next]=[next,dirs];
 }
 mesh.setAttribute('inward',new T.BufferAttribute(dirs,3));
 return mesh;
}

function tissue(){
 const N=512,tmp=new Float32Array(N*N),data=new Uint8Array(N*N*4);
 function noise(x,y,s) {
  const p=Math.floor(x*s),q=Math.floor(y*s);let u=x*s-p,v=y*s-q;
  u*=u*(3-2*u);v*=v*(3-2*v);
  function h(i,j){let k=Math.imul((i+s*16)%s,17317)^Math.imul((j+s*16)%s,520363);k=Math.imul(k^k>>>16,0x45d9f3b);k=Math.imul(k^k>>>16,0x45d9f3b);return ((k^k>>>16)>>>0)/4294967296}
  return (1-v)*((1-u)*h(p,q)+u*h(p+1,q))+v*((1-u)*h(p,q+1)+u*h(p+1,q+1));
 }
 for(let i=0;i<N*N;i++){
  let x=(i%N)/N,y=(i>>9)/N;
  let u=x+.17*noise(x,y,4)+.022*noise(y,x,16)+.005*noise(x,y,49),v=y+.18*noise(y,x,4)+.023*noise(x,y,16)+.004*noise(y,x,49);
  let grain=noise(u,v,128)*.45+noise(u,v,237)*.35+noise(x,y,428)*.20;
  let vein=Math.exp(-Math.abs(noise(u,v,6)-.51)*78)+.62*Math.exp(-Math.abs(noise(v,u,16)-.46)*35)+.36*Math.exp(-Math.abs(noise(v,u,33)-.46)*24);
  let flesh=.42*noise(u,v,6)+.27*noise(v,u,11)+.16*noise(u,v,29)+.15*grain;
  tmp[i]=flesh-.059*vein+.11*noise(u,v,56)+.03*grain;
  data[i*4+2]=Math.min(255,vein*248);
  data[i*4+3]=Math.max(0,Math.min(255,(flesh-.11)*331));
 }
 for(let i=0;i<N*N;i++){
  data[i*4]=Math.min(255,Math.max(0,128+440*(tmp[(i+1)%(N*N)]-tmp[(i+N*N-1)%(N*N)])));
  data[i*4+1]=Math.min(255,Math.max(0,128+440*(tmp[(i+N)%(N*N)]-tmp[(i+N*N-N)%(N*N)])));
 }
 const tex=new T.DataTexture(data,N,N);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}

// Two trees in the submucosa. Store the cross-section, not a painted
// red line. The shader can then dilate each branch and lift its wet skin.
function vessels(){
 const n=512,data=new Uint8Array(n*n*4);
 let seed=74871;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function branch(x,y,a,r,length,layer,depth){
  let bend=0,turn=0,fork=6+random()*17;
  for(let j=0;j<length;j++){
   const radius=r*(1-.88*j/length),w=radius*1.8+1;
   for(let v=Math.floor(y-w);v<=y+w;v++){
    for(let u=Math.floor(x-w);u<=x+w;u++){
     const d=((x-u)**2+(y-v)**2)/(w*w);
     if(d>=1)continue;
     const p=4*((u&511)+n*(v&511));
     data[p+layer]=Math.max(data[p+layer],255*(1-d)**2*Math.min(1,radius*1.8));
    }
   }
   bend=.87*bend+.069*(random()-.5);
   turn=.95*turn+bend;
   x+=.92*Math.cos(a+turn);y+=.92*Math.sin(a+turn);
   if(depth&&--fork<=0){
    const sign=random()<.5?-1:1;
    branch(x,y,a+turn+sign*(.39+.72*random()),radius*.58,length*(.16+.23*random()),layer,depth-1);
    fork=depth===3?30+random()*52:14+random()*23;
   }
  }
 }
 branch(75,170,.54,7.8,765,0,3);
 branch(330,130,1.85,5.3,670,1,3);
 for(let i=0;i<15;i++)branch(random()*n,random()*n,random()*6.28,1.9,177,i%2,2);
 const tex=new T.DataTexture(data,n,n);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}

export function buildBody(scene,field,tide){
 // Sample the same Rattle function the swimmer feels. The texture covers
 // z = 18 … -66 at quarter-body intervals, aligned on texel centers.
 const samples=new Uint8Array(337);
 const squeeze=new T.DataTexture(samples,samples.length,1,T.RedFormat);
 squeeze.minFilter=squeeze.magFilter=T.LinearFilter;
 squeeze.unpackAlignment=1;
 // RG stores local pressure and radial displacement. The same Rattle
 // functions set the collision allowance during each physics tick.
 const axes=Array.from({length:569},(_,i)=>section(-56+i*.25));
 const data=new Uint8Array(axes.length*2);
 const bowel=new T.DataTexture(data,axes.length,1,T.RGFormat);
 bowel.minFilter=bowel.magFilter=T.LinearFilter;bowel.unpackAlignment=1;
 const uniforms={bowel:{value:bowel},squeeze:{value:squeeze},clock:{value:0},tissue:{value:tissue()},lantern:{value:.8},vessels:{value:vessels()},guide:{value:new T.Vector3(0,0,1)}};
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
 uniform float clock;
 uniform sampler2D squeeze,bowel;
 attribute vec3 inward;
 varying vec3 wp,nn,anchor;
 varying float beat,press;
 void main(){
   nn=normal;anchor=position;vec3 p=position;
   float depth=(.5+4.*(18.-p.z))/337.;
   press=(1.-smoothstep(52.,57.,-p.z))*texture2D(squeeze,vec2(depth,.5)).r;
   vec2 gut=texture2D(bowel,vec2((.5+4.*(p.x+56.))/569.,.5)).rg;
   float core=smoothstep(59.,67.,-p.z)*(1.-.82*smoothstep(82.,88.,-p.z)*(1.-smoothstep(6.,10.,abs(p.x+2.))));
   press+=core*gut.r;
   // A double pulse passes through the capillary bed between squeezes.
   float pulse=mod(clock-.046*p.z+.52-.046*sin(1.7*p.x+p.y),2.7)-.61;
   beat=exp(-31.*pulse*pulse)+.57*exp(-43.*(pulse-.39)*(pulse-.39));
   float flex=.5+.5*sin(p.z*2.2+p.y*.89+sin(p.x*1.65)+clock*1.36);
   p+=inward*(.064*sin(1.7*p.y+p.x+clock*1.5)+.16*beat+(.64+.17*flex)*(press-core*gut.r)+core*gut.g*3.);
   p.z+=.21*press*sin(.78*p.z+clock*1.6)+.043*beat;
   p+=normal*(.042+.049*beat)*flex;
   wp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 uniform float clock,lantern;
 uniform sampler2D tissue,vessels;
 varying vec3 wp,nn,anchor;
 varying float beat,press;
 uniform vec3 guide;
 vec3 n,v,skin,wet;
 vec3 light(vec3 pos,vec3 tint,float rad){
  vec3 d=pos-wp;
  float len=length(d);vec3 l=d/max(.0001,len);
  float ndl=dot(n,l);
  float scatter=smoothstep(-.7,1.,ndl);
  float h=max(dot(n,normalize(l+v)),0.);
  float spec=pow(h,185.)*2.7+pow(h,32.)*.19;
  float att=1./(1.+len*len/(rad*rad));
  return (skin*(.08+scatter)+wet*spec*(.24+scatter*.76))*tint*att;
 }
 void main(){
  v=normalize(cameraPosition-wp);float dist=length(wp-cameraPosition);vec3 q=anchor*.195;
  n=normalize(nn);if(dot(n,v)<0.)n=-n;
  vec3 w=pow(abs(n),vec3(4.));w/=max(dot(w,vec3(1.)),.001);
  vec4 a=texture2D(tissue,q.zy),b=texture2D(tissue,q.xz),c=texture2D(tissue,q.xy);
  vec4 f=w.x*a+w.y*b+w.z*c;
  vec3 uv=anchor*.124+.011*vec3(f.a,f.r,f.g);
  vec2 bed=w.x*texture2D(vessels,uv.zy).rg+w.y*texture2D(vessels,uv.xz).rg+w.z*texture2D(vessels,uv.xy).rg;
  float artery=smoothstep(.15,.68,bed.r*(1.+.66*beat));
  float vein=smoothstep(.09,.68,bed.g);
  float ridge=.026*(bed.r*(1.+beat*.78)+.78*bed.g);
  vec3 dx=dFdx(wp),dy=dFdy(wp);
  vec3 rx=cross(dy,n),ry=cross(n,dx);
  float det=dot(dx,rx);
  vec3 slope=(dFdx(ridge)*rx+dFdy(ridge)*ry)*sign(det)/max(.000001,abs(det));
  vec3 bump=w.x*vec3(0.,a.g-.5,a.r-.5)+w.y*vec3(b.r-.5,0.,b.g-.5)+w.z*vec3(c.r-.5,c.g-.5,0.);
  vec4 fine=texture2D(tissue,vec2(q.x+.55*q.z,q.y-.4*q.z)*3.4);
  n=normalize(n-clamp(slope,vec3(-.48),vec3(.48))-1.45*bump-.38*vec3(fine.rg-.5,0.));
  float h=f.a*.79+fine.a*.21;

  skin=mix(vec3(.113,.008,.033),vec3(.89,.122,.115),smoothstep(.21,.70,h));
  skin=mix(skin,vec3(1.03,.42,.32),smoothstep(.63,.86,h));
  skin=mix(skin,vec3(.098,.006,.032),min(1.,f.b*.82));
  skin=mix(skin,vec3(.092,.009,.047),vein*.84);
  skin=mix(skin,vec3(.20+.41*beat,.003,.013),artery*.91);
  skin*=vec3(1.+.35*beat,1.-.17*beat,1.-.16*beat);
  float grazing=pow(1.-abs(dot(v,n)),3.);
  wet=vec3(.77,.84,.92)*(.32+.94*grazing+.63*fine.a);
  float blood=.49+.44*sin(-anchor.z*1.73+.54*sin(anchor.y*2.2)+anchor.x*.79+clock*.55);
  vec3 col=skin*vec3(.096,.049,.057)*(.82+.5*blood);
  // Backlit arterial blood darkens to wine between strokes.
  col+=vec3(.86,.032,.025)*(.009+.057*beat+.115*bed.r*beat+.031*press)*(.34+h);
  col+=light(cameraPosition+vec3(0.,-.34,-.28),vec3(.32,1.22,1.32)*lantern,1.75);
  col+=light(vec3(0.,2.,-6.),vec3(.65,.15,.13),2.9);
  col+=light(vec3(3.,-1.,3.),vec3(.07,1.34,1.63),1.7);
  col+=light(vec3(-4.,1.,4.),vec3(.16,1.63,1.66),1.4);
  col+=light(vec3(-1.,0.,-14.),vec3(.68,.11,.086),2.35);
  col+=light(guide,vec3(.06,1.,.99),1.6);
  col+=light(vec3(0.,1.,-61.),vec3(.18,1.7,1.43),2.75);
  float lumen=smoothstep(56.,67.,-wp.z);
  if(lumen>.0){
    // Translucent muscle and scattered light across the far bank.
    float up=1.-smoothstep(-17.,-7.,wp.x);
    float weave=sin(.79*anchor.x+anchor.y*.42+anchor.z*.31);
    vec3 trans=mix(vec3(.91,.18,.095),vec3(1.1,.46,.18),up);
    col+=lumen*(skin*trans*(.24+.17*weave+.25*beat)+trans*(.018+.041*press)*h);
    col+=light(vec3(-3.,-.8,-90.),vec3(1.8,.33,.84),3.6);
    col+=light(vec3(0.,1.,-76.),vec3(.23,1.33,1.0),4.1);
    col+=light(vec3(33.,-1.,-78.),vec3(1.6,.57,.19),4.8);
    col+=light(vec3(-39.,1.,-81.),vec3(.63,1.53,.31),3.6);
    col+=light(vec3(79.,.2,-78.),vec3(.31,3.7,4.3),4.);
    col+=light(cameraPosition,vec3(.29,1.1,1.42)*lantern,3.4)*lumen;
    col*=mix(1.,.23+.77*max(0.,dot(v,n)),.59*lumen);
    col*=1.-.62*lumen*smoothstep(7.,17.,dist);
    col+=light(vec3(12.,3.,-80.),vec3(.89,.26,.03),3.6);
    col+=light(vec3(22.,-1.,-84.),vec3(.18,.72,.72),3.5);
    col+=light(vec3(46.,.5,-69.),vec3(.84,.35,.27),4.3);
  }
  float fres=pow(max(.0,1.-abs(dot(n,v))),5.);
  col+=vec3(.13,.067,.069)*fres*(.38+.62*h);
  col*=.96+.041*sin(clock*2.96+wp.z);
  float sky=smoothstep(66.,80.,wp.x);
  vec3 fog=mix(mix(vec3(.021,.0025,.005),vec3(.025,.003,.008),lumen),vec3(.012,.21,.26),sky);
  col=mix(col,fog,1.-exp(-mix(.0036,.00265,lumen)*dist*dist));
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 // Keep the normals shared across section boundaries, but let Three
 // discard entire bends behind the camera. The same vertex buffers back
 // every section. Expand each bound for the largest possible contraction.
 const skin=mucosa(field),pos=skin.attributes.position.array,idx=skin.index.array;
 const regions=new Map();
 for(let i=0;i<idx.length;i+=3){
  const a=3*idx[i],x=pos[a],z=pos[a+2];
  const key=z> -58?Math.floor((18-z)/12):20+Math.floor(x/12);
  let part=regions.get(key);
  if(!part){
   part={indices:[],min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
   regions.set(key,part);
  }
  for(let j=0;j<3;j++){
   const index=idx[i+j];part.indices.push(index);
   for(let k=0;k<3;k++){
    const v=pos[index*3+k];
    part.min[k]=Math.min(part.min[k],v);part.max[k]=Math.max(part.max[k],v);
   }
  }
 }
 const sections=[];
 for(const {indices,min,max} of regions.values()){
  const geo=new T.BufferGeometry();
  for(const name of ['position','normal','inward'])geo.setAttribute(name,skin.attributes[name]);
  geo.setIndex(indices);
  const box=new T.Box3(new T.Vector3(...min),new T.Vector3(...max)).expandByScalar(3.3);
  geo.boundingSphere=box.getBoundingSphere(new T.Sphere());
  const m=new T.Mesh(geo,mat);scene.add(m);sections.push({box,m});
 }
 return {...uniforms,updatePressure(t,swimmer){
   for(const {box,m} of sections)m.visible=box.distanceToPoint(swimmer)<36;
   uniforms.clock.value=t;
   for(let i=0;i<samples.length;i++)samples[i]=Math.round(255*tide.pressure(t,18-i*.25));
   for(let i=0;i<axes.length;i++){
    const a=axes[i],phase=tide.lumenPhase(t,a.x);
    data[2*i]=Math.round(255*tide.pulse(phase));
    data[2*i+1]=Math.round(85*tide.pinch(phase,a.r));
   }
   bowel.needsUpdate=squeeze.needsUpdate=true;
 }};
}
