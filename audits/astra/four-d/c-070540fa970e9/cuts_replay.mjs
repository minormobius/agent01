// Compare the independent zero-offset calculation with Ana's implementation
// of the cuts, keeping the measurement windows as the only treatment.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {cuts,approxMFD}=await import(pathToFileURL(resolve(process.argv[2],'ana/dice/js/mfd.js')));
const {params}=JSON.parse(readFileSync(resolve(process.argv[2],'ana/papers/p1/data/mfd-theory.json')));
const runs=readFileSync('windows.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x));
const out={};
for(const key of ['cold','warm','floating']){
  const flow=x=>x[key].grants/(48*1200);
  const qB=runs.filter(x=>x.mode==='one' && [.05,.08].includes(x.nominal)).reduce((s,x)=>s+flow(x)/2,0);
  const p={...params,qB,G:qB*params.C/params.s};
  const lines=cuts(p);
  const T=k=>approxMFD(p,k,lines).q;
  let cap=0;
  for(let k=.0005;k<p.kappa;k+=.0005) cap=Math.max(cap,T(k));
  const lit=runs.filter(x=>x.mode==='lit');
  const q=Math.max(...lit.map(flow));
  const values=lit.map(x=>[flow(x),T(x.count/3456)]).filter(([,t])=>t>=cap/5);
  const rms=Math.sqrt(values.reduce((s,[x,t])=>s+(x/t-1)**2,0)/values.length);
  out[key]={qB,G:p.G,capacity:q,T_peak:cap,error:q/cap-1,n:values.length,rms};
}
console.log(JSON.stringify(out,null,2));
