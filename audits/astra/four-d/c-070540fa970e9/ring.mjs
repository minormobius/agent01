// A10: run the microscopic engine once per point. Recount from vehicle state
// changes in the first 1200 s and in two windows after a 600 s warm-up.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const root=isMainThread?process.argv[2]:workerData;
const {ringNetwork,ringSim}=await import(pathToFileURL(resolve(root,'ana/dice/js/ring.js')));
const densities=[.005,...Array.from({length:14},(_,i)=>(i+1)/100)];

function measure({mode,nominal}){
  const net=ringNetwork({oneLane:true,signals:mode==='one'?[0]:mode==='lit'});
  net.accelerate=true;
  const count=Math.round(nominal*3456);
  const sim=ringSim(net,count);
  const last=Array(count),crossed=Array(count);
  let grants=0,entries=0,signalEntries=0,fromLink=0;
  const snapshots=new Map();
  for(let tick=0;tick<=9001;tick++){
    if(tick){
      sim.ringStep(.2);
      for(let i=0;i<count;i++){
        const car=sim.cars[i],g=car.granted;
        if(!g) continue;
        if(g!==last[i]){
          grants++;
          if(car.state==='drive') fromLink++;
          last[i]=g;
        }
        if(car.state==='node' && g!==crossed[i]){
          crossed[i]=g; entries++;
          if(g.node===0) signalEntries++;
        }
      }
    }
    if([0,3000,3001,6000,9000,9001].includes(tick)){
      assert.equal(grants,sim.stats.nodePass);
      snapshots.set(tick,{grants,entries,signalEntries,fromLink,squeezed:sim.stats.squeezed});
    }
  }
  const window=start=>Object.fromEntries(Object.entries(snapshots.get(start+6000))
      .map(([key,n])=>[key,n-snapshots.get(start)[key]]));
  return {mode,nominal,count,cold:window(0),warm:window(3000),floating:window(3001)};
}
if(!isMainThread) parentPort.on('message',x=>parentPort.postMessage(measure(x)));
else {
  const queue=['one','lit','unlit'].flatMap(mode=>
    (mode==='one'?[.02,.05,.08,.11]:densities).map(nominal=>({mode,nominal})));
  // Start with the calibration. Bring the longest remaining runs forward.
  queue.splice(4,30,...queue.slice(4).sort((a,b)=>b.nominal-a.nominal));
  for(let i=0;i<Number(process.argv[3]||3);i++){
    const worker=new Worker(new URL(import.meta.url),{workerData:root});
    const next=()=>queue.length?worker.postMessage(queue.shift()):worker.terminate();
    worker.on('message',r=>{console.log(JSON.stringify(r));next()});
    next();
  }
}
