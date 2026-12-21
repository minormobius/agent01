// K=3, peak x1.5. Give the long streets precisely the short streets'
// home and job fields and their gravity weights, before parking retries.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const pkg = name => import(pathToFileURL(resolve(process.argv[2],'ana/dice/js',name+'.js')));
const [D,N,land,assign,rings] = await Promise.all(['dice','net','landtrips','assign','rings'].map(pkg));
console.log('design,centres,B,source_B,starts,aborts,completed_h,trip_s,active,grow,limit,steady');
for(const [kind,centres,B] of [['crown',1,60],['crown',1,120],['crown',4,120],['gap',1,120],['gap',4,120]]){
  const cfg={K:3,B,n:4,dim:3,kind};
  const real=rings.ringNetwork(cfg), demandMap=rings.ringNetwork({...cfg,B:60});
  real.accelerate=true;
  const C=N.makeSim(real,{mode:'signals',fill:.5,seed:5,demand:7290});
  // The demand view sees road lengths and coordinates from the 60 m case.
  // Parking storage and the driver objects belong to the physical network.
  assert.equal(demandMap.links.length,real.links.length);
  for (const link of demandMap.links) {
    const p=real.links[link.id];
    assert.deepEqual([p.from,p.to,p.axis,p.idx],[link.from,link.to,link.axis,link.idx]);
    link.slots=p.slots;
  }
  const source=assign.sampleLand(D.rng(centres===1?7:4),[[0,0,0],[228,228,228]],108);
  assert.equal(source.centres.length,centres);
  C.trips=land.useLand({...C,net:demandMap},source);
  for(let i=0;i<2400;i++)N.step(C,.2);
  const a=C.active,base=a.size;
  let aborts=0,starts=0,completed=0,sec=0;
  a.add=function(x){ starts++;return Set.prototype.add.call(this,x); };
  a.delete=function(x){
    if(x.state==='parked') aborts++;
    else {completed++;sec+=C.t-x.tripStart;}
    return Set.prototype.delete.call(this,x);
  };
  for(let i=0;i<1200;i++)N.step(C,.2);
  assert.equal(a.size-base,starts-aborts-completed);
  const grow=(a.size-base)/4, limit=.02*a.size+C.demand/600;
  console.log([kind,centres,B,60,starts,aborts,completed*15,sec/completed,a.size,
     grow,limit,+(grow<limit&&completed*15>.9*C.demand)].join(','));
}
