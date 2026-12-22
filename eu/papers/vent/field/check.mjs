import assert from 'node:assert/strict';
import {simulate,water,response,years,per,count} from '../../../public/vent/field/field.mjs';
import {life} from '../../../public/vent/descent/builders/crowns/life.mjs';
import tbl from '../../../public/vent/field/responses.mjs';
const ok=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<t, a+' != '+b);
for(const [k,idx] of [[0,7],[1,3],[2,4]]){
 const v=tbl.strains[k],hot=tbl.T[idx],feed=tbl.Q[5];
 const trials=tbl.seeds.map(seed=>life({...v,seed,hot,feed,surge:0,days:365}));
 const t=response(k,hot,feed);
 ok(t[1],trials.reduce((a,b)=>a+b.credit/3,0),1);
 ok(t[3],trials.reduce((a,b)=>a+b.flow/(3*feed),0),1e-6);
}
const A=simulate(),B=simulate({plumbing:'independent'});
const p=simulate({plug:16,when:35}),q=simulate({plumbing:'independent',plug:16,when:35});
assert.deepEqual(p.sample.slice(0,35),A.sample.slice(0,35));
assert.deepEqual(q.sample.slice(0,35),B.sample.slice(0,35));
assert.equal(A.frames.length,years+1);
assert.equal(A.summary.ever,88);
assert.equal(A.summary.recolonized,827);
assert.equal(A.frames[52][49].strain,2);assert.equal(A.frames[53][49].strain,-1);
assert.equal(A.frames[57][49].parent,32);assert.equal(A.frames[57][49].strain,0);
for(const s of A.R.sites){
 const i=s.i;
 ok(A.frames[0][i].q,B.frames[0][i].q);
 ok(A.frames[0][i].q,s.q0);
 if(i!==16){
  assert(p.frames[35][i].q>A.frames[35][i].q);
  ok(B.frames[35][i].q,q.frames[35][i].q);
 }else{
  for(let y=35;y<=years;y++)assert(p.frames[y][i].q===0&&q.frames[y][i].q===0);
 }
}
for(const run of [A,B,p,q,simulate({plumbing:'sealed'}),simulate({biology:false}),simulate({heat:.42}),simulate({scale:3,scour:0,seed:11})]){
 const {R,o}=run;
 assert(run.summary.maxErr<1e-7&&run.summary.stoneError<1e-6);
 if(o.plumbing==='sealed')assert.equal(run.summary.last,0);
 if(!o.biology)assert.equal(run.summary.ever,0);
 for(const b of run.births)if(b.y>0){
   assert(b.d<=5*o.reach);
   assert.equal(run.frames[b.y-1][b.i].strain,-1);
   assert.equal(run.frames[b.y-1][b.parent].strain,b.k);
   assert.equal(run.frames[b.y][b.i].root,b.root)
 }
 for(const row of run.sample){
   const F=run.frames[row.y],Y=row.y;
   assert(row.occupied===row.births-row.deaths&&row.occupied<=count);
   ok(row.q,F.reduce((a,b)=>a+b.q,0));
   ok(row.output,F.reduce((a,b)=>a+4*b.q*(b.t-4),0));
   ok(row.input,row.q*4*195*o.heat);
   assert(row.input<=R.watts+.0001&&row.output<=row.input+.0001);
   if(o.plumbing==='shared'){
    const supply=R.supply.reduce((s,g,j)=>s+g*R.unit*(1-F[j*per].P),0);
    ok(row.q,supply);
   }
   for(const a of F){
     assert(a.feed>=0&&a.feed<=1.200001&&a.q>=0&&a.t>=4&&a.t<=199.001);
     assert(a.cover>=0&&a.cover<=1&&a.P>0&&a.P<=1.000001);
     assert(a.stone>=0&&a.silt>=0&&a.silt<=a.stone+.00001);
     if(a.strain<0)assert.equal(a.cover,0)
   }
 }
}
console.log('Verified lattice responses, six-node mass balance, enthalpy, mineral inventory, parentage and paired closure tests.');

import {ration,move,carbon,assimilation} from '../../../public/vent/field/grazing.mjs';
const diet=ration(2);
ok(diet.food,.9093131);ok(diet.gas,2.060040178);
const load=[0,12,63,224,0,14],moved=move(load,[12,77,0,85,45,0],.43);
ok(moved.reduce((a,b)=>a+b),load.reduce((a,b)=>a+b));
const K=simulate({krill:2000});
ok(K.sample.slice(100,300).reduce((a,b)=>a+b.meanKrill,0)/200,12309.8,.1);
ok(K.sample[50].krill,2000);
assert.equal(K.sample[50].surplusC,A.sample[50].surplusC);
for(const r of [K,simulate({krill:100000,oxygen:.02}),simulate({krill:2000,access:1,oxygen:1}),simulate({krill:25,access:0}),simulate({krill:30,oxygen:0}),simulate({krill:5,biology:false})]){
 for(let i=0;i<years;i++){
  const row=r.sample[i],patches=r.frames[i];
  assert(row.consumerError<1e-6);
  ok(row.eatenC,patches.reduce((v,p)=>v+p.eaten,0));
  ok(row.surplusC,patches.reduce((v,p)=>v+p.food,0));
  ok(row.eatenC*assimilation,row.newC+row.respiredC);
  ok(row.spentO2,1.428*row.respiredC/.48);
  ok((row.endKrill-row.krill)*carbon,row.newC-row.lostC);
  if(i!==49)ok(r.sample[i+1].krill,row.endKrill);
  assert(row.extractedW<=row.output+.0001&&row.spentO2<=r.o.oxygen*row.netO2+1e-7);
  for(const p of patches)assert(p.eaten<=p.food*r.o.access+1e-8);
  if(i<50)assert.equal(row.krill,0)
 }
 if(!r.o.access||!r.o.oxygen||!r.o.biology)assert.equal(r.sample[51].krill,0)
}
const cut=simulate({cut:1});
assert.equal(cut.births.filter(b=>b.y>50).length,0);
console.log('Verified food and oxygen limits, no-immigration cases, movement, mortality and tissue production.');
