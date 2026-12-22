// One clonal organism on a mineral support. State amounts are µmol per sector.
// One tick = 6 h. Production consumes DIC and releases O2, both 1:1 in CH2O units.
import table from './carbonate.mjs';
import {sites,H,bore,size} from './shape.mjs';
export const ticks=160,dt=.25,seconds=dt*86400;
export const defaults={seed:976,patch:253,hot:197.24,flow:.84,ca:5,eff:.45,leak:0,feedback:true,founder:true,requireStone:false};
export const limits={seed:[1,999999],patch:[1,size],hot:[4,210],flow:[.08,2],eff:[0,1.2],leak:[0,150]};
const clip=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
export function params(input={}){
  const p={...defaults};
  for(const k in limits)if(Number.isFinite(input[k]))p[k]=clip(input[k],...limits[k]);
  p.seed=Math.round(p.seed);p.patch=Math.round(p.patch);
  if([1,2,5].includes(input.ca))p.ca=input.ca;
  for(const k of ['feedback','founder','requireStone'])if(typeof input[k]==='boolean')p[k]=input[k];
  return p;
}
// Independent draws keyed by seed, location, tick and decision. Display never consumes RNG.
export function random(seed,id,t=0,channel=0){
  let n=seed^Math.imul(id+1,0x9e3779b1)^Math.imul(t+11,0x21f0aaad)^Math.imul(channel+31,0x735a2d97);
  n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
export function mineral(ca,T,net){
  const a=table.temps,rows=table.calcium[ca].rows;
  let i=0;while(i<a.length-2&&a[i+1]<T)i++;
  const y=clip((T-a[i])/(a[i+1]-a[i])),k=Math.min(29,Math.floor(Math.max(0,net)/10)),x=clip(net/10-k);
  const lo=rows[i],hi=rows[i+1];
  function at(q){return (1-y)*((1-x)*lo[k][q]+x*lo[k+1][q])+y*((1-x)*hi[k][q]+x*hi[k+1][q])}
  const omega=at(1);
  return {pH:at(0),omega,extent:omega>=1?Math.max(0,at(2)):Math.min(0,at(2))};
}
const initialCarbon=5, bud=4.5, capacity=18;
const blank=()=>({carbon:0,stone:0,born:-1,serial:0,parent:0,stress:0});
const accounts=['fixed','respired','scavenged','oxygen','detritus','shed','precip','dissolved','heat','work','water','dicOut','caOut','alkOut'];
export function begin(input={}){
  const p=params(input),cells=sites.map(blank),origin=p.patch-1;
  if(p.founder)Object.assign(cells[origin],{born:0,carbon:initialCarbon,serial:1});
  const wall=sites.map(s=>{
    const noise=random(p.seed,s.id);
    const exposed=.85+.22*Math.cos(s.a-1.1)+.24*random(p.seed,s.id,0,12);
    return {k:1.12+.58*noise,exposed};
  });
  const model={p,cells,wall,origin,day:0,tick:0,births:+p.founder,deaths:0,moves:0,misses:0,
    sum:Object.fromEntries(accounts.map(k=>[k,0])),last:null};
  updateFields(model);
  return model;
}
// Parallel streams of feed water, one per patch. Heat resistances in m² K/W.
// A rough mineral sleeve can spread heat initially, then insulate as it thickens.
// A thick canopy screens cold water. Both effects can be disabled together.
function field(m,s){
  const {p}=m,c=m.cells[s.id],w=m.wall[s.id];
  let crowd=0;
  for(const j of s.near)crowd+=Math.min(1,m.cells[j].carbon/10);
  crowd/=8;
  const mm=c.stone*100.0869/(2710*s.area);
  const rib=p.feedback?mm:0;
  const access=Math.sqrt(p.flow/.84)*w.exposed*(1-(p.feedback ? .32*crowd : 0));
  const J=.094*access;
  const cold=115+235*access+3900*J;
  const G=1000/(s.r*Math.log(s.r/bore)/w.k + rib/.52);
  const hot=G*(1+.28*rib/(rib+.09));
  const area=s.area*1e-6,water=J*area*seconds;
  const active=c.carbon>0;
  const tissue=clip(c.carbon/6);
  const kernel=(T)=>{
    const q=hot*(p.hot-T);
    const carnot=1-277.15/(T+273.15);
    const tolerance=clip((T-9)/22)*clip((71-T)/19);
    const work=active?Math.min(q*carnot*p.eff/100*tolerance*tissue,300*.48*J):0;
    return {q,work};
  };
  // hot*(Th-T) = cold*(T-4) + exported chemical work per area.
  const T0=4+hot*(p.hot-4)/(cold+hot);
  let T=T0;
  if(active)for(let i=0;i<5;i++)T=T0-kernel(T).work/(cold+hot);
  const {q,work}=kernel(T);
  const fixed=work*area*seconds/.48;
  const demand=active?(.36+.099*c.carbon+.03*Math.max(0,T-52))*dt:0;
  const scavenged=Math.min(fixed,2*p.leak*water);
  const respired=Math.min(fixed-scavenged,demand);
  const net=fixed-respired;
  const chem=mineral(p.ca,T,net/water);
  const coldJ=cold*(T-4)*area*seconds;
  return {T,water,crowd,mm,heat:q*area*seconds,coldJ,work:work*area*seconds,fixed,demand,
    respired,scavenged,oxygen:fixed-scavenged-respired,net,...chem};
}
function updateFields(m){m.fields=sites.map(s=>field(m,s))}
export function advance(m){
  const {p,cells,fields}=m,t=++m.tick;
  const out=Object.fromEntries(accounts.map(k=>[k,0]));
  const alkalinity=table.calcium[p.ca].alkalinity;
  const plans=[];
  for(const s of sites){
    const i=s.id,c=cells[i],f=fields[i];
    for(const k of ['heat','work','water','fixed','respired','scavenged','oxygen'])out[k]+=f[k];
    // Finite mineral exchange. Surface nucleation favoured by living tissue.
    const transfer=f.water*f.extent*(f.omega>1?(c.carbon ? .23 : .035):.16);
    const rock=Math.max(-c.stone,transfer);
    c.stone+=rock;
    out.precip+=Math.max(rock,0);out.dissolved+=Math.max(-rock,0);
    out.dicOut+=1000*f.water-f.net-rock;
    out.caOut+=1000*p.ca*f.water-rock;
    out.alkOut+=alkalinity*f.water-2*rock;
    if(!c.carbon)continue;
    c.carbon+=f.net;
    // Missing aerobic maintenance accumulates damage. Dying carbon leaves as detritus.
    c.stress=Math.max(0,c.stress+dt*(f.respired<f.demand?1-f.respired/f.demand:-.55));
    if(c.stress>=1.25){
      out.detritus+=c.carbon;c.carbon=0;m.deaths++;continue;
    }
    if(c.carbon>=10&&c.stress===0&&(!p.requireStone||f.mm>=.01)){
      // A bud-bearing mason surveys adjacent contact sites. It can walk along its
      // parent's rim at most twice, then return without depositing. No global target.
      const n=s.j===H-1?[...s.near.slice(1),s.near[0]]:s.near;
      const free=n.filter(k=>!fields[k].demand);
      if(free.length){
        const start=n.indexOf(free[Math.floor(random(p.seed,i,t,2)*free.length)]);
        const direction=random(p.seed,i,t,3)<.5?1:-1;
        let proposed=false;
        for(let walk=0;walk<Math.min(3,free.length);walk++){
          const dest=n[(start+direction*walk+n.length)%n.length],local=fields[dest];
          if(local.demand||(walk&&n.length<8&&Math.abs(start+direction*walk-(n.length-1)/2)>(n.length-1)/2))break;
          const bonds=sites[dest].near.filter(k=>fields[k].demand>0).length;
          const affinity=clip((local.T-10)/24)*clip((70-local.T)/20);
          const grip=.45+.45*clip(local.mm/.1);
          const rate=affinity*grip*(bonds===1 ? .78 : bonds<=4 ? 1 : .61);
          if(random(p.seed,i,t,10+walk)<rate){
            plans.push({i,dest,rank:random(p.seed,i,t,8),walk});
            proposed=true;break;
          }
        }
        if(!proposed)m.misses++;
      }
    }
    if(c.carbon>capacity){out.shed+=c.carbon-capacity;c.carbon=capacity}
  }
  // Bids are resolved after metabolism. Buds can only spend their parent's carbon.
  plans.sort((a,b)=>a.rank-b.rank);
  for(const {i,dest,walk} of plans){
    if(cells[dest].carbon){m.misses++;continue}
    const c=cells[i];c.carbon-=bud;
    Object.assign(cells[dest],{carbon:bud,parent:c.serial,serial:++m.births,born:t,stress:0});
    m.moves+=walk;
  }
  m.day=t*dt; m.last=out;
  for(const k of accounts)m.sum[k]+=out[k];
  updateFields(m);
  return m;
}
export function totals(m){
  let live=0,carbon=0,stone=0,heat=0,fixed=0,oxygen=0,covered=0,resp=0,scavenged=0,stress=0,biotic=0;
  for(const s of sites){
    const c=m.cells[s.id],f=m.fields[s.id];
    if(c.carbon>0){live++;covered+=s.area;stress+=+(c.stress>0);biotic+=c.stone}
    stone+=c.stone;carbon+=c.carbon;heat+=f.heat;fixed+=f.fixed;oxygen+=f.oxygen;resp+=f.respired;scavenged+=f.scavenged;
  }
  return {day:m.day,live,carbon,stone,covered,heatW:heat/seconds,fixed:fixed/dt,oxygen:oxygen/dt,resp:resp/dt,
    scavenged:scavenged/dt,stress,biotic,births:m.births,deaths:m.deaths};
}
export function balance(m){
  const t=totals(m),s=m.sum;
  return {
    organic:s.fixed-s.respired-s.detritus-s.shed-t.carbon+(m.p.founder?initialCarbon:0),
    oxygen:s.fixed-s.respired-s.scavenged-s.oxygen,
    mineral:s.precip-s.dissolved-t.stone,
    DIC:s.water*1000-s.dicOut-s.fixed+s.respired-t.stone,
    calcium:s.water*m.p.ca*1000-s.caOut-t.stone,
    alkalinity:s.water*table.calcium[m.p.ca].alkalinity-s.alkOut-2*t.stone,
    energy:s.work-.48*s.fixed
  };
}
