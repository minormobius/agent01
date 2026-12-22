// Static loads in N, mm and MPa. A clamped tree of hollow beams, with
// pin-ended axial ties. Small deflections and a common elastic modulus.
// The flexibility matrix uses a unit pair of loads on each tie's ends.
import {add,cross,dot,norm,mul,unit} from './sense.mjs';
const {PI,sqrt,max,min}=Math;
const zero=()=>[0,0,0],L=3,gravity=1.315,water=1030,Cd=1.2;
const area=(R,r)=>PI*(R*R-r*r);
const weight=mg=>mg*1e-6*(1-water/2710)*gravity;
const arm=(x,y)=>add(x,y,-1);
function drag(dir,D,l,speed){
  const u=add([speed,0,0],dir,-speed*dir[0]);
  return mul(u,.5*water*Cd*D*l*1e-6*norm(u))
}
// Use midpoint resultants for virtual work and base resultants for failure.
function virtual(s,f,m){
  const ax=dot(f,s.dir),tw=dot(m,s.dir);
  return {ax,tw,m:add(m,s.dir,-tw),f}
}
function work(S,a,b){
  // G = E / 2.5 for Poisson ratio 0.25. E cancels.
  return L*(a.ax*b.ax/S.A+(dot(a.m,b.m)+1.25*a.tw*b.tw)/S.I)
}
function positiveSolve(A,b){
  const n=b.length;
  for(let i=0;i<n;i++){
    if(!(A[i][i]>0))throw Error('Singular elastic support');
    for(let j=i+1;j<n;j++){
      const f=A[j][i]/A[i][i];
      for(let k=i+1;k<n;k++)A[j][k]-=f*A[i][k];
      b[j]-=f*b[i]
    }
  }
  for(let i=n-1;i>=0;i--){
    for(let j=i+1;j<n;j++)b[i]-=A[i][j]*b[j];
    b[i]/=A[i][i]
  }
  return b
}
export function stress(w,speed,braced=true){
  const {bands,links}=w;
  let worst=0,index=0;
  const track=(amount,i)=>{if(amount>worst){worst=amount;index=i}};
  const section=bands.map(s=>{
    const f=drag(s.dir,2*s.R,L,speed);
    const A=area(s.R,s.r);
    f[1]-=weight(2.71*A*L);
    return {A,I:A*(s.R*s.R+s.r*s.r)/4,f,m:zero(),mid:add(s.a,s.dir,1.5),ties:[]}
  });
  const axes=links.map(l=>{
    const v=unit(arm(bands[l.b].b,bands[l.a].b));
    const f=drag(v,2*l.R,l.length,speed);f[1]-=weight(l.stone);
    for(const i of [l.a,l.b])section[i].f=add(section[i].f,f,.5);
    l.load=0;l.force=0;
    return v
  });
  for(let i=bands.length-1;i>=0;i--){
    const s=bands[i],S=section[i];
    // Concentrate the band's own distributed weight and drag at its centre.
    const own=drag(s.dir,2*s.R,L,speed);own[1]-=weight(2.71*S.A*L);
    S.m=add(S.m,cross(s.dir,add(S.f,own,-1)),1.5);
    S.base=virtual(s,S.f,S.m);
    if(s.parent>=0){
      const t=section[s.parent];
      t.f=add(t.f,S.f);t.m=add(t.m,add(S.m,cross(s.dir,S.f),1.5))
    }
  }
  if(braced&&links.length){
    const k=links.length,A=Array.from({length:k},()=>new Float64Array(k)),b=new Float64Array(k);
    links.forEach((l,j)=>{
      A[j][j]=l.span/area(l.R,l.r);
      let x=bands[l.a],y=bands[l.b];
      while(x!==y){
        const left=x.level>=y.level,s=left?x:y,S=section[s.i];
        const f=left?axes[j]:mul(axes[j],-1);
        const m=cross(arm(bands[left?l.a:l.b].b,S.mid),f);
        const q=virtual(s,f,m);
        b[j]-=work(S,q,S.base);
        A[j][j]+=work(S,q,q);
        for(const {id,t} of S.ties)A[id][j]=A[j][id]+=work(S,q,t);
        S.ties.push({id:j,t:q});
        if(left)x=bands[x.parent];else y=bands[y.parent]
      }
    });
    const forces=positiveSolve(A,b);
    for(const [i,l] of links.entries()){
      l.force=forces[i];
      const sigma=1000*l.force/area(l.R,l.r);
      l.load=max(sigma,-sigma/5);
      track(l.load,-1-i)
    }
    for(const S of section)for(const {id,t} of S.ties){
      S.f=add(S.f,t.f,forces[id]);
      S.m=add(S.m,t.m,forces[id]); // axial bar forces have zero moment about their own axis, not the beam
      if(t.tw)S.torque=(S.torque||0)+forces[id]*t.tw
    }
  }
  for(const s of bands){
    const S=section[s.i];
    const M=add(S.m,cross(s.dir,S.f),1.5);
    const axial=1000*dot(S.f,s.dir)/S.A;
    const torque=dot(M,s.dir);
    const bend=1000*s.R*norm(add(M,s.dir,-torque))/S.I;
    const shear=1000*s.R*(torque+(S.torque||0))/(2*S.I);
    const hi=(axial+bend)/2,lo=(axial-bend)/2;
    s.load=max(hi+sqrt(hi*hi+shear*shear),(-lo+sqrt(lo*lo+shear*shear))/5);
    track(s.load,s.i)
  }
  return {worst,index}
}
