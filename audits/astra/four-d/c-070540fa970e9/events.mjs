// Recount A3–A5 from driver state transitions on the pinned DICE engines.
// No reporting code or stored results are imported.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const root = isMainThread ? process.argv[2] : workerData;
const pkg = name => import(pathToFileURL(resolve(root,'ana/dice/js',name+'.js')));
const [D,N,land,assign,grid,rings] = await Promise.all(['dice','net','landtrips','assign','grid','rings'].map(pkg));

function observe(C,step,minutes,signals) {
  const counters = {start:0,abort:0,end:0,seconds:0,metres:0,grants:0,delay:0};
  const arrivals = new Map(), lastGrant = new WeakMap(), states=[];
  const pool=C.active;
  pool.add=function(c) {
    assert(!arrivals.has(c));
    arrivals.set(c,C.t);
    counters.start++;
    return Set.prototype.add.call(this,c);
  };
  pool.delete=function(c) {
    assert(arrivals.has(c));
    if(c.state==='parked') counters.abort++;
    else {
      assert.equal(c.state,'drive');
      counters.end++;
      counters.seconds+=C.t-arrivals.get(c);
      counters.metres+=c.dist;
    }
    arrivals.delete(c);
    return Set.prototype.delete.call(this,c);
  };
  for(let m=1;m<=minutes;m++){
    for(let i=0;i<300;i++){
      step(C,0.2);
      if(signals) for(const c of pool){
        const g=c.granted;
        if(g && g!==lastGrant.get(c)){
          counters.grants++;
          counters.delay+=C.t-c.arrive;
          lastGrant.set(c,g);
        }
      }
    }
    assert.equal(counters.start-counters.abort-counters.end,pool.size);
    assert.equal(counters.end,C.stats.trips);
    if(signals) {
      assert.equal(counters.grants,C.stats.nodePass);
      assert(Math.abs(counters.delay-C.stats.nodeWait)<1e-5);
    }
    states.push({...counters,n:pool.size});
  }
  if(signals) return counters;
  const end=states.at(-1), ref=states.at(-5);
  const change=k=>end[k]-ref[k];
  const n4=states.slice(-5).map(r=>r.n);
  return {requestsStarted:change('start'),aborts:change('abort'),completed:change('end'),
          seconds:change('seconds'),n4,perMinute:states.slice(-4).map((r,i)=>r.end-states.at(-5+i).end),
          squeezed:C.stats.squeezed};
}

function job(x) {
  const {part,K,design,seed,centres,B,load}=x;
  if(part!==5) {
    const dim=design==='flat'?2:3;
    const C=D.makeCity({K,dim,seed,junction:dim===2?'six':design,mode:'signals'});
    C.demand=part===3?(dim===2?60:200):0.3*C.cars.length;
    return {...x,cars:C.cars.length,roads:C.links.length,demand:C.demand,...observe(C,D.step,20,true)};
  }
  let s=0,fields;
  do {
    const p=B+12;
    fields=assign.sampleLand(D.rng(++s),[[0,0,0],Array(3).fill(p*K+12)],1.5*p);
  } while(fields.centres.length!==centres);
  const config={K,B,n:4,dim:3};
  const net=['crown','gap'].includes(design)?rings.ringNetwork({...config,kind:design}):
    grid.gridNetwork({...config,plan:false,junction:design});
  net.accelerate=true;
  const C=N.makeSim(net,{seed,mode:'signals',fill:0.5});
  land.useLand(C,fields);
  C.demand=180*K**3*load;
  return {...x,landSeed:s,demand:C.demand,...observe(C,N.step,12,false)};
}

if(!isMainThread) {
  parentPort.on('message',x=>parentPort.postMessage(job(x)));
} else {
  const list=[];
  for (const design of ['six','flat']) for(let seed=5;seed<=8;seed++)
    list.push({part:3,K:2,design,seed});
  for (const K of [9,6,3]) for(const design of ['six','four','through','flat']) for (const seed of [5,6,7])
    list.push({part:4,K,design,seed});
  for (const seed of [5,6]) for (const K of [4,3]) for (const B of K===4?[60]:[60,120])
    for (const load of K===4?[1,1.5,0.5]:[1.5,1]) for(const design of ['crown','gap','six','four'])
      for (const centres of [1,4]) {
        if(seed===6 && (K===4 ? load!==1 : (load!==1.5||!['gap','crown'].includes(design)))) continue;
        list.push({part:5,K,B,design,centres,load,seed});
      }
  const first=Number(process.argv[4]??0), last=Number(process.argv[5]??list.length);
  const queue=list.map((x,id)=>({...x,id})).slice(first,last);
  const workers=Number(process.argv[3]??3);
  for(let i=0;i<workers;i++){
    const w=new Worker(new URL(import.meta.url),{workerData:root});
    const next=()=>queue.length?w.postMessage(queue.shift()):w.terminate();
    w.on('message',row=>{console.log(JSON.stringify(row));next()});
    next();
  }
}
