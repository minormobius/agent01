import {relocate} from './layout.mjs';
// A fictional Europan fault terrace. Distances in m, mass in kg, flow in g/s.
// Each outlet is a patch of parallel mm-scale habitats. One step is a year.
import {random} from '../model.mjs';
import {annual,controls,emptyShoals} from './grazing.mjs';
import library from './responses.mjs';
const {abs,exp,cos,sin,max,min,hypot}=Math;
const clip=(x,a=0,b=1)=>min(b,max(x,a));
export const years=300, groups=6, per=16, count=groups*per;
export const names=library.strains.map(s=>s.name);
export const defaults={...controls,seed:976,plumbing:'shared',heat:1,scale:1,reach:42,flow:1,biology:true,feedback:true,scour:1,plug:-1,when:60};
export const labels=['West Gate','Rook','The Narrows','Split Rock','Sill','East Gate'];
export const code=i=>String.fromCharCode(65+Math.floor(i/per))+String(1+i%per).padStart(2,'0');
function bracket(array,v){
 let i=0;while(i+2<array.length&&array[i+1]<v)i++;
 return [i,clip((v-array[i])/(array[i+1]-array[i]))]
}
// Read only inside the sampled domain. Entries past age 3 use year 3.
export function response(k,t,q,age=1,table=library){
 if(t<40||q<.01)return [0,0,0,1,0,0,0,0,0,0];
 const [a,x]=bracket(table.T,t),[b,y]=bracket(table.Q,q),z=min(age,3)-1;
 const u=table.grid[k][a],v=table.grid[k][a+1];
 return u[b][z].map((r,i)=>(1-x)*((1-y)*r+y*u[b+1][z][i])+x*((1-y)*v[b][z][i]+y*v[b+1][z][i]))
}
export function fault(x,seed){
 return 20*sin(x*.023+seed*.11)+12*cos(x*.048+seed*.21)+5*sin(x*.12+.16*seed)
}
function noise(x,z,seed,m){
 const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,t=u*u*(3-2*u),w=v*v*(3-2*v);
 return (1-w)*((1-t)*random(seed,a,b,m)+t*random(seed,a+1,b,m))+
   w*((1-t)*random(seed,a,b+1,m)+t*random(seed,a+1,b+1,m))-.5
}
export function height(x,z,seed){
 const d=z-fault(x,seed);
 return 2.8*sin(x*.057+z*.081)+1.2*sin(x*.18-z*.11)+2.2*cos(x*.031+seed)
  +13*Math.tanh((d-28)*.061)-10*Math.tanh((d+34)*.093)-4*exp(-d*d/13)
  +4.7*noise(x*.088,z*.13,seed,890)+2.6*noise(x*.24,z*.32,seed,891)+1.5*noise(x*.63,z*.65,seed,892)
}
const total=a=>a.reduce((v,x)=>v+x,0);
// Six hydraulically connected nodes, one cold recharge + hot return resistance
// at each. Thomas elimination of a symmetric, strictly dominant linear system.
export function pressure(source,edges,out){
 const A=[],B=[],p=[];
 for(let i=0;i<groups;i++){
   const l=edges[i-1]||0,r=edges[i]||0;
   const v=source[i]+out[i]+l+r-l*(A[i-1]||0);
   A[i]=r/v;B[i]=(source[i]+l*(B[i-1]||0))/v
 }
 for(let i=groups-1;i>=0;i--)p[i]=B[i]+A[i]*(p[i+1]||0);
 return p
}
export function terrace(seed){
 const rng=(i,k)=>random(seed,i,k,701);
 const rock=[],supply=[],edges=[],out=[],sites=[];
 for(let j=0;j<groups;j++){
   const x=-245+98*j+18*(rng(j,0)-.5),z=fault(x,seed);
   rock.push({x,z,y:height(x,z,seed),j});
   let sum=0;
   for(let n=0;n<per;n++){
     const i=j*per+n,diffuse=n>=6;
     let a,b;
     for(let m=0;m<300;m++){
       a=x+(rng(i,30+m*2)-.5)*(diffuse?84:58);
       b=fault(a,seed)+(rng(i,31+m*2)-.5)*(diffuse?86:27);
       if(sites.every(s=>hypot(s.x-a,s.z-b)>5))break
     }
     const g=(diffuse?.43:.58)*(.5+1.25*rng(i,3));
     sum+=g;
     sites.push({i,j,x:a,z:b,y:height(a,b,seed),diffuse,g,
       loss:diffuse?.66+1.28*rng(i,4):.07+.51*rng(i,4),
       choke:9+32*rng(i,5),height0:diffuse?.15+rng(i,6)*.48:1+7*rng(i,6),
       weight:diffuse?165:42+34*rng(i,7),strength:9+11*rng(i,8),
       // Relict outcrop heights include an inherited mineral foundation.
       ruin:n===5||n===14});
   }
   out.push(sum);supply.push(sum*(.33+.43*rng(j,10)));
   if(j<groups-1)edges.push(2+4*rng(j,11))
 }
 const p0=pressure(supply,edges,out);
 // At pristine capacity the whole source uses exactly the garden's allocation.
 const watts=4192034.36,capacity=watts/(4*195),unit=capacity/total(out.map((v,j)=>v*p0[j]));
 for(const s of sites){
   s.q0=s.g*p0[s.j]*unit;
   s.paths=Math.ceil(max(s.g*unit/1.2,s.q0/(s.diffuse?.07+.11*rng(s.i,12):.18+.23*rng(s.i,12))));
   if(s.ruin){s.loss+=.72;s.height0+=5}
 }
 return {seed,rock,supply,edges,sites,p0,unit,capacity,watts}
}
export function water(R,state,o,year,unloaded=false){
 const {sites,p0,supply,edges,unit}=R;
 const g=Array(groups).fill(0),conduct=[],res=[];
 for(const s of sites){
   const a=state[s.i],r=unloaded||!o.feedback?1:1-a.cover*(1-a.rel);
   res.push(r);
   const v=o.plumbing==='sealed'||(o.plug===s.i&&year>=o.when)?0:s.g*r*exp(-a.silt/s.choke);
   conduct.push(v);g[s.j]+=v
 }
 const shared=o.plumbing==='shared';
 const p=pressure(supply,edges,g);
 let sum=0,input=0,output=0,delta=0;
 const hot=195*o.heat;
 const readings=sites.map(s=>{
   const i=s.i,j=s.j,ratio=conduct[i]/s.g;
   // Matched independent upstream resistors deliver identical clean flows.
   const P=shared?p[j]:1/(1+ratio*(1/p0[j]-1));
   const q=conduct[i]*P*unit,feed=q/(s.paths*res[i]);
   const t=q?4+hot*exp(-s.loss*s.q0/q):4;
   const W=4*q*(t-4);
   sum+=q;input+=4*q*hot;output+=W;
   if(!shared)delta=max(delta,abs(q-(1-P)*unit*s.g/(1/p0[j]-1)));
   return {q,feed,t,W,P,ratio}
 });
 if(shared){
   for(let j=0;j<groups;j++){
     const net=supply[j]*(1-p[j])+(edges[j-1]||0)*((p[j-1]||0)-p[j])+(edges[j]||0)*((p[j+1]||0)-p[j])-g[j]*p[j];
     delta=max(delta,abs(net)*unit)
   }
 }
 if(delta>1e-7||!(input<=R.watts+1e-6&&output<=input+1e-6&&sum<=R.capacity+1e-6))throw Error('Flow budget failed');
 return {readings,sum,input,output,delta,p:shared?p:null}
}
function kernel(sites,o){
 return sites.map(a=>{
   const near=[];
   for(const b of sites)if(a!==b){
     const dx=b.x-a.x,d=hypot(dx,b.z-a.z);
     if(!o.longTail&&d>5*o.reach)continue;
     const w=exp(-d/o.reach+o.flow*1.15*dx/d)/(d+12);
     near.push({i:b.i,w,d})
   }
   // A boundary sink leaves fewer settlers when habitat is sparse.
   const sum=total(near.map(x=>x.w))+.045;
   for(const n of near)n.w/=sum;
   return near
 })
}
const empty=()=>({strain:-1,age:0,cover:0,rel:1,root:-1,parent:-1});
export function simulate(options={},archive=true,table=library){
 const o={...defaults,...options},R=terrace(o.seed),{sites}=R;
 if(o.twin)relocate(R,fault,height);
 if(o.twin&&o.distance){
   const delta=(o.distance-(R.centers[1].x-R.centers[0].x))/2;
   for(const s of sites){
     s.x+=s.i<48?-delta:delta;s.y=height(s.x,s.z,R.seed)
   }
   R.centers.forEach((c,i)=>c.x+=i?delta:-delta)
 }
 const flowScale=o.throughput??1;
 if(!(flowScale>0&&flowScale<=1))throw Error('Outside the calibrated flow range');
 R.unit*=flowScale;R.capacity*=flowScale;R.watts*=flowScale;
 for(const s of sites){
   s.q0*=flowScale;
   // Fixed thermal conductance is the default. Also test resized pipes.
   s.loss*=(o.insulation??1)/(o.resized?1:flowScale)
 }
 const routes=kernel(sites,o),shoals=emptyShoals(groups);
 const a=sites.map(s=>({...empty(),silt:0,stone:s.height0*s.weight,ever:false}));
 const births=[],deaths=[],breaks=[],sample=[],frames=[];
 let maxErr=0,stoneError=0;
 const initial=water(R,a,o,0);
 // Two primary introductions per lineage. No further immigration.
 let start=[1,2,3].flatMap((j,k)=>sites.filter(s=>s.j===j&&!s.diffuse&&!s.ruin)
  .sort((u,v)=>v.q0-u.q0).slice(0,2).map(s=>[s.i,k]));
 if(o.rotate!=null)start=Array.from({length:6},(_,j)=>{
   const first=sites.filter(s=>s.j===j&&!s.diffuse&&!s.ruin).sort((u,v)=>v.q0-u.q0)[0];
   const perm=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]][o.rotate];
   return [first.i,perm[j%3]];
 });
 if(o.biology)for(const [i,k] of start){
   Object.assign(a[i],{strain:k,age:1,cover:.28,root:i,ever:true});
   births.push({y:0,i,k,parent:-1,root:i,again:false,d:0})
 }
 let occupiedYears=0,coverYears=0,viableYears=0,added=0,last=-1,firstEast=null,flowYears=0,flowSeeps=0,high=0;
 let mineral=0,lattice=0,debris=0,unused=0;
 const initialStone=total(a.map(v=>v.stone));
 for(let y=0;y<=years;y++){
   const h=y?water(R,a,o,y):initial;
   maxErr=max(maxErr,h.delta);
   const {readings}=h;
   const live=[0,0,0],stats=Array(groups).fill(0);
   let x=0,cover=0,suitable=0,ruins=0,span0=Infinity,span1=-Infinity;
   const rain=Array(count),dose=new Float64Array(count);
   const profiles=[];
   let diffuse=0,opens=0;
   const alt=o.feedback&&o.plumbing==='shared'?water(R,a,o,y,true):h;
   // Common random numbers per site and year, independent of branch order.
   const dice=(i,c)=>random(o.seed,i,y,c);
   for(const s of sites){
     const i=s.i,v=a[i],b=readings[i];
     if(s.diffuse)diffuse+=b.W;
     const ok=b.t>=55&&b.feed>=.01;
     if(ok)suitable++;
     if(ok&&(alt.readings[i].t<55||alt.readings[i].feed<.01))opens++;
     if(v.strain<0){if(s.ruin||v.ever)ruins++;continue}
     x+=s.x*v.cover;cover+=v.cover;live[v.strain]++;stats[s.j]++;
     if(s.j===5&&firstEast===null)firstEast=y;
     span0=min(span0,s.x);span1=max(span1,s.x);
     const z=response(v.strain,b.t,b.feed,v.age,table);
     profiles[i]=z;
   }
   const {take,abundance,food,stats:ledger}=annual(o,y,shoals,sites,a,profiles,readings,y===years);
   // Return only the uneaten surplus to the original demographic response.
   for(const s of sites){
     const i=s.i,v=a[i],z=profiles[i];
     if(!z)continue;
     const fecundity=5*v.cover*s.paths*min(3,z[1]*(1-take[i])/500000)/250;
     if(fecundity>0)for(const e of routes[i]){
       if(a[e.i].strain>=0)continue;
       const rate=fecundity*e.w;
       dose[e.i]+=rate;
       // Weighted reservoir sampling selects the parent before establishment.
       if(dice(e.i,1047+i)<rate/dose[e.i])rain[e.i]={i,d:e.d,k:v.strain,root:v.root}
     }
   }
   const occupied=total(live);
   if(occupied)last=y;
   high=max(high,occupied);
   const row={y,...ledger,occupied,live,stats,cover,suitable,opens,ruins,center:cover?x/cover:null,
    span:cover?span1-span0:0,q:h.sum,input:h.input,output:h.output,diffuse,births:births.length,deaths:deaths.length,breaks:breaks.length};
   sample.push(row);
   if(archive)frames.push(sites.map(s=>{
     const v=a[s.i],b=readings[s.i];
     return {...v,...b,food:food[s.i],eaten:food[s.i]*take[s.i],shoal:abundance[s.i],height:v.stone/s.weight,boost:b.q-alt.readings[s.i].q}
   }));
   if(y===years)break;
   occupiedYears+=occupied;coverYears+=cover;viableYears+=suitable;added+=opens;
   flowYears+=h.output;flowSeeps+=diffuse;unused+=h.input-h.output;
   for(const s of sites){
     const i=s.i,v=a[i],b=readings[i],z=profiles[i];
     // Passive precipitation in kg per year from an assumed retained mg/kg.
     const abiotic=o.scale*.031536*b.q*(.08+.40*clip((b.t-42)/135));
     const biotic=z&&o.feedback?v.cover*s.paths*z[2]/1e6:0;
     const acc=max(-v.stone,biotic)+abiotic;
     mineral+=abiotic;lattice+=acc-abiotic;v.stone+=acc;
     // Mineral in a throat is a subset of retained mass, not a second source.
     v.silt=clip(v.silt+abiotic*.54+biotic*.62,0,min(v.stone,6*s.choke));
     let cause='';
     if(v.strain>=0){
       const [survive,credit,,rel]=z;
       v.rel=clip(rel,.04,1);
       v.cover=clip(v.cover+(.15*(1-take[i])+.58*clip(credit*(1-take[i])/700000))*v.cover*(1-v.cover));
       v.age++;
       if(dice(i,17)>=survive)cause=b.feed<.01?'starved':b.t<94?'cooled':'stress';
       else if(dice(i,19)<.0025)cause='attrition'
     }
     // A hypothetical spalling hazard plus a height limit. No new magmatism.
     const tall=v.stone>s.strength*s.weight;
     if(tall||dice(i,13)<o.scour*(.003+.018*clip(v.silt/s.choke))){
        const fraction=tall?.66:.13+.26*dice(i,14);
        const waste=v.silt*.91+(v.stone-v.silt)*fraction;
        v.stone-=waste;v.silt*=.09;debris+=waste;
        breaks.push({y:y+1,i,tall,waste});
        if(v.strain>=0&&(tall||dice(i,15)<.38))cause=tall?'collapse':'spalled'
     }
     if(cause){
        deaths.push({y:y+1,i,k:v.strain,age:v.age-1,cause});Object.assign(v,empty())
     }else if(v.strain<0&&rain[i]&&dice(i,23)<-Math.expm1(-dose[i])){
        const r=rain[i],viable=response(r.k,b.t,b.feed,1,table)[0];
        if(dice(i,24)<viable){
          births.push({y:y+1,i,k:r.k,parent:r.i,root:r.root,d:r.d,again:v.ever});
          Object.assign(v,{strain:r.k,age:1,cover:.065,rel:1,root:r.root,parent:r.i,ever:true})
        }
     }
   }
 }
 stoneError=abs(initialStone+mineral+lattice-debris-total(a.map(v=>v.stone)));
 if(!(stoneError<1e-6)||births.length-deaths.length!==sample.at(-1).occupied)throw Error('Inventory error');
 const summary={seed:o.seed,occupiedYears,coverYears,viableYears,added,peak:high,atEnd:sample.at(-1).occupied,
    ever:a.filter(v=>v.ever).length,last,firstEast,settlements:births.filter(b=>b.y>0).length,
    recolonized:births.filter(b=>b.again).length,crossings:births.filter(b=>b.parent>=0&&sites[b.i].j!==sites[b.parent].j).length,
    extinctions:deaths.length,breaks:breaks.length,maxSpan:max(...sample.map(r=>r.span)),meanW:flowYears/years,
    seepW:flowSeeps/years,lossW:unused/years,mineral,lattice,debris,maxErr,stoneError};
 return {o,R,sample,frames,births,deaths,breaks,summary}
}
