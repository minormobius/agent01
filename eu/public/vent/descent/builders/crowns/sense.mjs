// Local temperature contrast across the lip. Warm walls and free outflow
// contribute short-range kernels swept toward +X and upward. This is a cue
// only. No part of it is credited as usable heat.
import {random} from '../../../model.mjs';
const {sin,cos,sqrt,exp,abs,min,max,PI}=Math;
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f];
export const mul=(a,x)=>[x*a[0],x*a[1],x*a[2]];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const norm=a=>sqrt(dot(a,a));
export const unit=a=>mul(a,1/norm(a));
export function anomaly(w,s,x){
  let rise=0;
  for(const t of w.bands){
    if(t===s)continue;
    if(w.p.sources){
      let parent=s.parent;
      while(parent>=0&&parent!==t.i)parent=w.bands[parent].parent;
      if((w.p.sources==='stem')!==(parent>=0))continue
    }
    const a=x[0]-t.b[0],b=x[1]-t.b[1],c=x[2]-t.b[2],r2=a*a+b*b+c*c;
    if(r2>2500)continue;
    const d=sqrt(r2),gap=max(0,d-t.R);
    const wake=.32*w.p.current;
    rise+=.022*max(0,t.T-4)*exp((-gap+wake*(a-d))/6);
    if(!t.kids.length&&b>=0){
      const u=a-.36*w.p.current*b;
      rise+=.09*max(0,t.out-4)*min(1,t.flow/.025)*exp(-b/13-(u*u+c*c)/(2*(t.r+1+b*.16)**2));
    }
  }
  return rise
}
export function sense(w,s){
  const u=unit(cross(s.dir,abs(s.dir[1])>.9?[1,0,0]:[0,1,0])),v=cross(s.dir,u);
  const rim=[];
  const delta=(axis,k)=>{
    const a=anomaly(w,s,add(s.b,axis,s.R)),b=anomaly(w,s,add(s.b,axis,-s.R));
    const f=random(w.p.seed,s.key,k),g=random(w.p.seed,s.key,k+2);
    rim.push(4+a+w.p.noise*(f-.5),4+b+w.p.noise*(g-.5));
    return a-b+w.p.noise*(f-g)
  };
  const x=delta(u,63),y=delta(v,64);
  const contrast=sqrt(x*x+y*y),theta=w.p.turn*.64*Math.tanh(contrast/.72);
  const phi=w.p.scramble?random(w.p.seed,s.key,67)*2*PI:Math.atan2(y,x);
  const tangent=add(mul(u,cos(phi)),v,sin(phi));
  const heading=add(mul(s.dir,cos(theta)),tangent,sin(theta));
  heading[1]=max(.12,heading[1]);
  return {contrast,theta,rim,phi,heading:unit(heading),warm:tangent}
}
// Near kin share a collar. Only differentiated, nonadjacent walls can fuse.
function far(a,b,bands,d){
  for(let i=0;i<d;i++){
    if(a===b)return false;
    if(a.level>=b.level)a=bands[a.parent];else b=bands[b.parent]
  }
  return true
}
export function junction(w,s){
  const p=w.p;
  if(!p.join||s.joined||random(p.seed,s.key,70)>=p.join)return;
  let target,nearest=Infinity;
  for(const t of w.bands){
    if(!t.carbon||!t.kids.length||t.joined||s===t)continue;
    const d=norm(add(t.b,s.b,-1)),gap=d-t.R-s.R;
    if(gap>3||gap<-.8||d>=nearest||!far(s,t,w.bands,Math.max(5,Math.ceil(d/2.55))))continue;
    target=t;nearest=d
  }
  if(!target)return;
  // A mineral tie spans the gap, with extra sleeve at both rims.
  const r=.53*min(s.r,target.r),R=r+.58;
  const length=max(1,nearest-s.r-target.r);
  return {a:s.i,b:target.i,r,R,length,span:nearest,stone:PI*(R*R-r*r)*length*2.71}
}
