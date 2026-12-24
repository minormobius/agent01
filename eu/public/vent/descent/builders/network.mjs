// The living chimney. Lengths in mm, masses in mg calcite, carbon in µmol,
// stream rates in g/s. Rings are control volumes, not individual organisms.
import {random} from '../../model.mjs';
import salts from '../../carbonate.mjs';
import extra from './extra.mjs';
const calcium={...salts.calcium,...extra},temps=salts.temps;
const {min,max,PI,sqrt,log,expm1,sin,cos}=Math;
export const L=3, rho=2.71, mol=.1000869, dt=.25, maxBands=384;
const day=86400, cold=4,ref=45/(2.5**4),patch=3.5,seedBands=3;
const clip=(x,a=0,b=1)=>max(a,min(b,x));
const sq=x=>x*x;
export const founder={shift:0,breadth:.35,valve:.55,threshold:30,coat:1};
export const base={
  seed:976,hot:176,feed:.65,current:.84,ca:5,capture:1,bath:.42,leak:1,
  bore:2.5,wall:2,days:720,depth:.55,taper:0,fork:.48,inlay:.15,repair:.12,
  active:true,fixed:false,equal:false,...founder
};
export const traits={taper:[-.115,.115],fork:[0,1],inlay:[0,1],repair:[.025,.46],depth:[0,1]};
// Only net dissolved inorganic carbon uptake enters this pressure-specific table.
// Return µmol CaCO3 per kg of fresh pore water, positive on deposition.
function extent(rows,T,uptake){
  let i=0;
  while(i<temps.length-2&&temps[i+1]<T)i++;
  const y=clip((T-temps[i])/(temps[i+1]-temps[i])),k=min(29,Math.floor(max(0,uptake)/10)),x=clip(uptake/10-k);
  const a=rows[i],b=rows[i+1];
  const w=(1-y)*((1-x)*a[k][1]+x*a[k+1][1])+y*((1-x)*b[k][1]+x*b[k+1][1]);
  const u=(1-y)*((1-x)*a[k][2]+x*a[k+1][2])+y*((1-x)*b[k][2]+x*b[k+1][2]);
  return w>=1?max(0,u):min(0,u)
}
const mag=(x,y,z)=>sqrt(x*x+y*y+z*z);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{const n=mag(...v);return v.map(x=>x/n)};
const plus=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
const dist=(a,b)=>mag(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function steer(dir,angle,roll){
  const u=unit(cross(dir,Math.abs(dir[1])<.9?[0,1,0]:[1,0,0])),v=cross(dir,u);
  const tilted=plus(plus(dir,u,Math.tan(angle)*cos(roll)),v,Math.tan(angle)*sin(roll));
  tilted[1]=max(.19,tilted[1]+.04);
  return unit(tilted)
}
const mass=(r,h)=>PI*L*(sq(r+h)-r*r)*rho;
const area=R=>2*PI*L*R;
const bud=R=>5*area(R)/patch;
function add(w,parent,r,h,dir,key,since){
  const i=w.bands.length,a=parent?parent.b:[0,0,0],b=plus(a,dir,L);
  const ring={i,key,level:(parent?.level??0)+1,parent:parent?.i??-1,kids:[],since,a,b,dir,born:w.t*dt,r,R:r+h,
    carbon:w.p.active?bud(r+h):0,damage:0,death:null,bank:0,rough:.91+.18*random(w.p.seed,key,11),
    lastT:4,T:4,collect:4,power:0,flow:0,delta:0,out:4,inlet:4,water:0};
  w.bands.push(ring);
  if(parent)parent.kids.push(i);
  return ring
}
export function start(params={}){
  const p={...base,...params};
  const w={p,t:0,bands:[],events:[],fixedC:0,respired:0,oxygen:0,sink:0,loss:0,
    credit:0,spent:0,precip:0,dissolved:0,discard:0,forks:0,first:null,blocked:0,
    errHeat:0,errFlow:0,errFeed:0,errChem:0,errPower:0,integral:0,input:0,shadow:0};
  let last;
  for(let i=0;i<seedBands;i++)last=add(w,last,p.bore,p.wall,[0,1,0],i+1,i+1);
  w.startC=w.bands.reduce((s,n)=>s+n.carbon,0);
  w.startMass=seedBands*mass(p.bore,p.wall);
  w.chem=calcium[p.ca].rows;
  return w
}
// Reverse series/parallel reduction under a fixed source pressure. Feed is
// the mass flow of the open supply resistor with zero chimney resistance.
function hydraulics(w){
  const {bands,p}=w;
  let demand=0;
  for(let i=bands.length-1;i>=0;i--){
    const s=bands[i];
    let conduct=0;
    for(const k of s.kids)conduct+=1/bands[k].resistance;
    s.parallel=conduct?1/conduct:0;
    s.resistance=L/sq(s.r*s.r)+s.parallel;
    s.A=area(s.R);
    // Cross-current and the previous temperature control access to cold feed.
    const gate=s.carbon?1-.36*p.valve*(1-clip((s.lastT-p.threshold)/13)):1;
    s.access=sqrt(p.current/.84)*s.rough*gate;
    demand+=s.A*1e-6*.094*s.access;
  }
  w.q=p.feed*ref/(ref+bands[0].resistance);
  w.supply=min(1,p.bath*.001/demand);
  w.available=4*w.q*(p.hot-cold);
}
// Preserve sub-micromole closure even over a century of six-hour steps.
function accumulate(w,key,value){
  const delta=value-(w.rounding[key]||0),next=w[key]+delta;
  w.rounding[key]=(next-w[key])-delta;w[key]=next
}
function exchange(w,s,update){
  const {p}=w;
  const access=s.access*w.supply,A=s.A*1e-6;
  const h=115+235*access+3900*.094*access;
  const kg=.094*access*A*day*dt; // kg per step
  const cap=4*s.flow;
  const wall=.001*s.R*log(s.R/s.r)/.52*(s.thermalMultiplier??1);
  const down=1/h+p.depth*wall;
  const coverage=clip(s.carbon/(6*s.A/patch));
  const eta=.0053*coverage*(p.engineGain??1)*(1-.23*sq(p.breadth)-.05*sq(p.shift/16));
  const S=11*(p.breadth-.35),limit=300*kg*.48/(dt*day)+(s.importC??0)*.48;
  // Integrate the stream against the 4 °C bath. Fraction f is extracted
  // at a pickup plane. Only the remaining heat traverses the outer wall.
  let f=0,Q,T,Tc,W,upper;
  for(let j=0;j<4;j++){
    const R=1/h+wall-f*down;
    Q=cap>0?cap*(s.inlet-cold)*(-expm1(-A/(cap*R))):0;
    W=f*Q;
    T=cold+(Q-W)/(A*h);Tc=cold+(Q-W)*down/A;
    const window=clip((T-p.shift-9+S)/22)*clip((71-T+p.shift+S)/19);
    upper=eta*window*(1-277.15/(273.15+Tc));
    if(j<3)f=Q>0?min(upper,limit/Q):0;
  }
  s.T=T;s.collect=Tc;s.power=Q;s.work=W;s.out=cap?max(cold,s.inlet-Q/cap):cold;s.water=kg*1000/(dt*day);
  w.errPower=max(w.errPower,max(0,W-limit,W-upper*Q));
  w.errHeat=max(w.errHeat,Math.abs(Q-W-A*h*(T-cold)),Math.abs(Q-cap*(s.inlet-s.out)));
  if(!update)return;
  s.lastT=T;
  const fixed=W*dt*day/.48;
  const loss=min(fixed,2*p.leak*kg);
  const mult=1+.10*sq(p.valve)+.08*sq(p.coat)+.04*sq(p.shift/16)+.03*sq((p.threshold-30)/18);
  const n=s.A/patch;
  const maintenance=s.carbon?dt*(n*(.36+.03*max(0,T-52-p.shift))+.099*s.carbon)*mult:0;
  const resp=min(fixed-loss,maintenance);
  const net=fixed-resp;
  if(w.rounding){
    accumulate(w,'fixedC',fixed);accumulate(w,'respired',resp);
    accumulate(w,'sink',loss);accumulate(w,'oxygen',net-loss)
  }else{w.fixedC+=fixed;w.respired+=resp;w.sink+=loss;w.oxygen+=net-loss}
  const x=extent(w.chem,T,kg?net/kg:0);
  const rate=x>0?(s.carbon?min(1,.23*p.coat*p.capture):.035):.16;
  // Stop the exchange at a protected load-bearing skeleton. There is no
  // replenishment from rock. Passive precipitation stays on its own ring.
  let change=max(kg*x*rate*mol,mass(s.r,.38)-mass(s.r,s.R-s.r));
  const dissolved=1000*kg-net-change/mol, ca=1000*p.ca*kg-change/mol;
  w.errChem=max(w.errChem,-dissolved,-ca);
  s.delta=change/dt;
  if(change<0)w.dissolved-=change;else w.precip+=change;
  if(s.carbon){
    s.carbon+=net;
    s.damage=max(0,s.damage+dt*(resp<maintenance?1-resp/maintenance:-.55));
    if(s.damage>=1.25){
      w.loss+=s.carbon;s.carbon=0;s.death=(w.t+1)*dt;if(w.extension)s.deathT=T;
    }else if(s.carbon>18*n){
      if(w.rounding)accumulate(w,'credit',s.carbon-18*n);
      else w.credit+=s.carbon-18*n;
      s.carbon=18*n;
    }
  }
  // Let the colony direct supersaturated material to live growth fronts.
  // Extra insulation goes on the hot rings. Volume sets both radii.
  if(change>0&&s.carbon){
    const local=clip(p.repair+.59*clip((T-48-p.shift)/17));
    if(p.fixed)w.discard+=change*(1-local);
    else s.bank+=change*(1-local);
    change*=local;
  }
  const vol=change/(rho*PI*L);
  const prev=s.r;
  if(vol>0&&s.carbon)s.r=sqrt(max(sq(.36),sq(prev)-vol*p.inlay));
  s.R=sqrt(sq(s.R)+vol+sq(s.r)-sq(prev));
}
export function solve(w,update=false){
  const {p,bands}=w;
  hydraulics(w);
  let heat=0,power=0,out=0,exhaust=0,cool=0;
  if(w.links?.length)w.extension.route(w,ref,L,cold,update,exchange);
  for(const s of bands){
    if(!w.links?.length){
      const parent=bands[s.parent];
      s.flow=parent?parent.flow*parent.parallel/s.resistance:w.q;
      s.inlet=parent?parent.out:p.hot;
      exchange(w,s,update);
    }
    heat+=s.power;power+=s.work;cool+=s.water;
    if(!s.kids.length){out+=s.flow;exhaust+=4*s.flow*(s.out-cold)}
  }
  w.heat=heat;w.power=power;w.exhaust=exhaust;w.water=cool;
  w.errHeat=max(w.errHeat,Math.abs(w.available-heat-exhaust));
  w.errFlow=max(w.errFlow,Math.abs(out-w.q));
  w.errFeed=max(w.errFeed,cool-p.bath);
  if(update){w.integral+=heat*dt*day;w.input+=w.available*dt*day}
}
function clear(w,tip,vec,R){
  const point=plus(tip.b,vec,L);
  for(const s of w.bands){
    // Adjacent segments and a local Y-junction share a collar.
    const width=s.R+R;
    if(dist(s.b,point)>=width)continue;
    let a=tip,b=s,steps=1;
    while(a!==b){
      if(steps*L>1.52*width)return false;
      if(a.level>=b.level)a=w.bands[a.parent];
      else b=w.bands[b.parent];
      steps++;
    }
    if(steps*L>1.52*width)return false
  }
  return true
}
function build(w,s){
  const p=w.p;
  // Once per tip, decide whether to pay for two daughter collars together.
  const fork=s.since>=4&&s.r>1.25&&random(p.seed,s.key,14)<p.fork;
  const number=fork?2:1;
  const r=clip(s.r*(1+p.taper)*(fork?(p.equal?Math.SQRT1_2:.81):1),.85,5);
  const h=clip((s.R-s.r)*(1+.19*clip((s.T-p.shift-42)/20,-1,1)),.58,3.7);
  const stone=number*mass(r,h),seedC=number*bud(r+h);
  if(s.bank<stone)return;
  const plan=w.extension?.plan(w,s);
  const tie=plan?.tie,amount=stone+(tie?.stone||0);
  const matrix=.16*amount/mol+(plan?.cost||0);
  if(s.bank<amount||w.credit<seedC+matrix)return;
  if(w.bands.length+number>maxBands){w.capped=true;return}
  const roll=random(p.seed,s.key,15)*2*PI;
  const bend=fork?.72:.05+.18*random(p.seed,s.key,16);
  let dirs;
  const heading=plan?.heading||s.dir;
  for(let j=0;j<8;j++){
    const d=steer(heading,bend,roll+j*2.39996);
    if(!p.ghost&&!clear(w,s,d,r+h))continue;
    if(!fork){dirs=[d];break}
    const e=steer(heading,bend,roll+j*2.39996+PI);
    if((p.ghost||clear(w,s,e,r+h))&&dist(d,e)>.8){dirs=[d,e];break}
  }
  if(!dirs){s.blocked=true;s.arrest=w.t*dt;w.blocked++;return}
  s.bank-=amount;w.credit-=matrix+seedC;w.spent+=matrix;
  if(plan)w.extension.commit(w,s,plan);
  if(fork)w.forks++;
  w.first??=w.t*dt;
  for(let k=0;k<number;k++){
    const key=Math.floor(random(p.seed,s.key,21+k)*4294967295);
    const child=add(w,s,r,h,dirs[k],key,fork?1:s.since+1);
    w.events.push({day:w.t*dt,parent:s.i,child:child.i,fork,r,h,stone:stone/number});
  }
}
export function advance(w){
  solve(w,true);w.t++;
  const bands=w.bands,n=bands.length;
  for(let i=0;i<n;i++){
    const s=bands[i];
    if(s.kids.length){
      // Tissue routes precursor along the developmental tree, even in a fused network.
      for(const id of s.kids)bands[id].bank+=s.bank*s.parallel/bands[id].resistance;
      s.bank=0;
    }else if(s.carbon&&!s.blocked)build(w,s);
    else {w.discard+=s.bank;s.bank=0}
  }
}
export function summary(w){
  const a=w.bands;
  let living=0,skin=0,stone=0,stock=0,bank=0,tips=0,highest=0;
  for(const s of a){
    if(s.carbon){living++;skin+=area(s.R);stock+=s.carbon}
    if(!s.kids.length&&s.carbon)tips++;
    highest=max(highest,s.b[1]);stone+=mass(s.r,s.R-s.r);bank+=s.bank
  }
  return {day:w.t*dt,rings:a.length,length:a.length*L,height:highest,forks:w.forks,tips,living,skin,stock,stone,bank,
    credit:w.credit,harvest:living?w.credit:0,oxygen:w.oxygen*.031998,spend:w.spent,first:w.first,flow:w.q,heat:w.heat,water:w.water,work:w.power,
    budget:w.available,exhaust:w.exhaust,used:w.input?w.integral/w.input:0,blocked:w.blocked,capped:+!!w.capped,
    massError:Math.abs(w.startMass+w.precip-w.dissolved-w.discard-stone-bank-(w.braceMass||0)),
    carbonError:Math.abs(w.startC+w.fixedC-w.respired-w.spent-w.loss-w.credit-stock),
    oxygenError:Math.abs(w.fixedC-w.respired-w.sink-w.oxygen),
    heatError:w.errHeat,waterError:max(w.errFlow,w.errFeed),chemicalError:w.errChem,powerError:w.errPower}
}
export function run(params){
  const w=start(params);
  for(let i=0;i<w.p.days/dt;i++)advance(w);
  solve(w);return w
}

// The whole-mouth experiment uses the same wall law and carbonate interpolation.
export { exchange, extent };
