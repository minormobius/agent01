// A5. Compare the offered distribution before parking retries.
// Geometry and land samples come from the owner. Free-flow paths and gravity
// weights are reconstructed here, without assign.js's solver.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const load=mod=>import(pathToFileURL(resolve(process.argv[2],'ana/dice/js',mod+'.js')));
const {sampleLand}=await load('assign'), {rng}=await load('dice'), {ringNetwork}=await load('rings');
const norm=arr=>{const sum=arr.reduce((a,b)=>a+b,0);return arr.map(v=>v/sum);};
const tv=(p,q)=>p.reduce((s,x,i)=>s+Math.abs(x-q[i]),0)/2;

function city(kind,B){
  const {nodes,links}=ringNetwork({K:3,B,kind});
  const roads=links.filter(l=>!l.ring);
  const D=nodes.map((_,i)=>Float64Array.from(nodes,(_,j)=>i===j?0:Infinity));
  for(const e of links) for(const sign of [-1,1]){
    const lanes=e.roles.filter(d=>d===sign).length;
    if(!lanes)continue;
    const a=sign===1?e.from:e.to,b=sign===1?e.to:e.from;
    const free=(e.len+8)/(e.v0||13.9);
    D[a][b]=Math.min(D[a][b],free+(!e.ring&&nodes[b].mouth?2.7/lanes:0));
  }
  for(const [k,row] of D.entries())for(const r of D){
    const t=r[k]; if(!Number.isFinite(t)) continue;
    for(let j=0;j<r.length;j++)if(t+row[j]<r[j])r[j]=t+row[j];
  }
  const C=roads.map(s=>roads.map(t=>(s.len+t.len)/27.8+
    Math.min(D[s.from][t.from],D[s.from][t.to],D[s.to][t.from],D[s.to][t.to])));
  const P=B+12;
  const fields=centres=>{
    let seed=0,f;
    do {f=sampleLand(rng(++seed),[[0,0,0],Array(3).fill(3*P+12)],1.5*P);}
    while(f.centres.length!==centres);
    const mid=roads.map(l=>nodes[l.to].pos.map((x,j)=>(x+nodes[l.from].pos[j])/2));
    const H=norm(mid.map(f.homes)), J=norm(mid.map(f.jobs));
    const od=C.flatMap((row,i)=>norm(row.map((v,j)=>i===j?0:J[j]*Math.exp(-v/120))).map(y=>y*H[i]));
    return {seed,H,J,od};
  };
  return {ids:roads.map(s=>[s.axis,s.idx]),lengths:roads.map(r=>r.len),fields};
}

console.log('design,centres,land_seed,short_roads,other_roads,typical_short_m,typical_long_m,home_TV,job_TV,OD_TV');
for(const kind of ['crown','gap']){
  const a=city(kind,60),b=city(kind,120);
  assert.deepEqual(a.ids,b.ids);
  assert(a.lengths.every((v,i)=>v+60===b.lengths[i]));
  for(const n of [1,4]){
    const x=a.fields(n),y=b.fields(n);
    assert.equal(x.seed,y.seed);
    const short=a.lengths.filter(v=>v===20).length;
    console.log([kind,n,x.seed,short,a.lengths.length-short,Math.min(...a.lengths),Math.min(...b.lengths),
      tv(x.H,y.H),tv(x.J,y.J),tv(x.od,y.od)].join(','));
  }
}
