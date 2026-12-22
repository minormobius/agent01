// Millimetres. The model, browser and STEP generator share exactly these stations.
// Right-handed CAD frame, Z up. Render as (x,z,-y). Each sector is one radial column.
export const N=42, H=24, dh=2, bore=6.2, height=H*dh, size=N*H, tau=2*Math.PI;
export const mod=i=>(i%N+N)%N;
export const index=(i,j)=>j*N+mod(i);
export const angle=i=>tau*i/N;
export const radius=(a,z)=>(15-6.25*z/height)*(1+.062*Math.cos(6*a)+.024*Math.cos(3*a+.6));
export function point(i,j,inner=false,add=0){
  const a=angle(i-.5),z=j*dh,r=(inner?bore:radius(a,z))+add;
  return [r*Math.sin(a),-r*Math.cos(a),z];
}
export function site(id){
  const i=id%N,j=Math.floor(id/N),a=angle(i),z=dh*(j+.5);
  const [x,y]=point(i,j+.5),[u,v]=point(i+1,j+.5);
  const r=Math.hypot(x+u,y+v)/2;
  const ring=radius(a,z);
  const area=Math.hypot(x-u,y-v)*dh*Math.hypot(1,6.25*ring/height/(15-6.25*z/height));
  const near=[];
  for(const [m,b] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]){
    if (j+b>=0&&j+b<H) near.push(index(i+m,j+b));
  }
  return {id,i,j,z,a,r,x:(x+u)/2,y:(y+v)/2,area,near};
}
export const sites=Array.from({length:size},(_,i)=>site(i));
// Watertight wall with matching winding on the cut ends. Optional radial vertex offsets.
export function solid(start=0,count=N,offset=()=>0){
  const points=[],faces=[],kind=[],idx=new Map();
  function at(i,j,l){
    const k=(j*N+mod(i))*2+l;
    if(!idx.has(k)){idx.set(k,points.length);points.push(point(mod(i),j,l,l?0:offset(mod(i),j)))}
    return idx.get(k)
  }
  function quad(t,a,b,c,d){faces.push([a,b,c],[a,c,d]); kind.push(t,t)}
  for(let i=start;i<start+count;i++){
    const k=i+1;
    for(let j=0;j<H;j++){
      const h=j+1;
      quad('wall',at(i,j,0),at(k,j,0),at(k,h,0),at(i,h,0));
      quad('bore',at(i,j,1),at(i,h,1),at(k,h,1),at(k,j,1));
      if(count<N && i===start)quad('cut',at(i,j,1),at(i,j,0),at(i,h,0),at(i,h,1));
      if(count<N && k===start+count)quad('cut',at(k,j,0),at(k,j,1),at(k,h,1),at(k,h,0));
    }
    quad('lip',at(i,H,0),at(k,H,0),at(k,H,1),at(i,H,1));
    quad('lip',at(i,0,1),at(k,0,1),at(k,0,0),at(i,0,0));
  }
  return {points,faces,kind}
}
export function volume(mesh){
  let v=0;
  for(const f of mesh.faces){
    const [[a,b,c],[d,e,g],[h,i,j]]=f.map(n=>mesh.points[n]);
    v+=a*(e*j-g*i)+b*(g*h-d*j)+c*(d*i-e*h);
  }
  return v/6;
}
// Compact calcite to an equivalent wall skin while preserving its total volume.
export function mineralSolid(cells){
  const mass=cells.reduce((s,c)=>s+c.stone,0);
  const raw=(i,j)=>{
    const adj=[];
    for(const b of [j-1,j])if(b>=0&&b<H)for(const k of [i-1,i]){
      const n=index(k,b);adj.push(cells[n].stone*100.0869/(2710*sites[n].area));
    }
    return adj.reduce((s,t)=>s+t,0)/adj.length;
  };
  const base=solid(); if(mass===0)return base;
  const v0=volume(base),target=mass*100.0869/2710;
  let scale=1,mesh;
  for(let n=0;n<9;n++){
    mesh=solid(0,N,(i,j)=>scale*raw(i,j));
    const excess=volume(mesh)-v0;
    if(Math.abs(excess-target)<target*1e-8)break;
    scale*=target/excess;
  }
  return mesh;
}
export function stl(mesh){
  const bytes=new ArrayBuffer(84+50*mesh.faces.length),view=new DataView(bytes);
  view.setUint32(80,mesh.faces.length,true);let p=84;
  for(const f of mesh.faces){
    const [a,b,c]=f.map(i=>mesh.points[i]);
    const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
    const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
    const len=Math.hypot(...n);
    for(const x of [...n.map(x=>x/len),...a,...b,...c]){view.setFloat32(p,x,true);p+=4}
    p+=2;
  }
  return bytes
}
