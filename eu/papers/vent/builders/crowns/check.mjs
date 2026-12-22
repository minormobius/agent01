import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {random} from '../../../../public/vent/model.mjs';
import {run,summary,solve} from '../../../../public/vent/descent/builders/network.mjs';
import {spawn} from '../../../../public/vent/descent/builders/crowns/growth.mjs';
import {life,fields} from '../../../../public/vent/descent/builders/crowns/life.mjs';
import {sense} from '../../../../public/vent/descent/builders/crowns/sense.mjs';
import {route} from '../../../../public/vent/descent/builders/crowns/circuit.mjs';
import {stress} from '../../../../public/vent/descent/builders/crowns/loads.mjs';
import {record,frame,csv} from '../../../../public/vent/descent/builders/crowns/movie.mjs';
const close=(x,y,eps=1e-7)=>assert.ok(Math.abs(x-y)<eps,x+' vs '+y);
// Asymmetric Wheatstone bridge with a unit supply resistor. Reverse the
// crosslink orientation to check pressure ordering and upwind mixing.
const edges=[[-1,[1,2],1],[0,[3],1],[0,[4],2],[1,[],2],[2,[],1]];
const w={bands:edges.map(([parent,kids,R],i)=>({parent,kids,i,r:(1/R)**.25})),
  links:[{a:2,b:1,r:1,length:1}],p:{feed:1,hot:100},errFlow:0};
route(w,1,1,4,false,(w,s)=>s.out=s.inlet-(s.i===1?10:0));
const [base,a,b,c,d]=w.bands,bridge=w.links[0];
// Pressure at left = 4/7 of trunk pressure, right = 3/7.
close(w.q,5/17);close(bridge.flow,1/17);
close(a.flow,3/17);close(b.flow,2/17);
close(c.flow,2/17);close(d.flow,3/17);close(d.inlet,100-10/3);
assert.ok(bridge.reverse);close(w.errFlow,0);
// One horizontal hollow cantilever, no drag. End moment = W L/2.
const rod={bands:[{i:0,parent:-1,a:[0,0,0],b:[3,0,0],dir:[1,0,0],R:2,r:1}],links:[]};
const N=1.315*1.68e-6*3*Math.PI*3,I=15*Math.PI/4;
close(stress(rod,0).worst,1000*N*1.5*2/I);
const still=spawn({noise:0,turn:.5});solve(still);still.p.current=0;
const tip=still.bands[2];
close(sense(still,tip).theta,0);
still.bands.push({...tip,b:[7,9,0],T:60,flow:0});
assert.ok(sense(still,tip).heading[0]>0);
still.p.turn=-.5;
assert.ok(sense(still,tip).heading[0]<0);
const plain=life({turn:0,join:0,days:720});
const legacy=summary(run({}));
assert.equal(plain.rings,legacy.rings);close(plain.credit,legacy.credit);
const movie=record(fields.quiet),end=movie.final;
assert.equal(end.joins,9);assert.equal(end.reason,'blocked');
assert.equal(csv(movie).split('\n').length,movie.frames.length+1);
const first=frame(movie,0);assert.equal(first.links.length,0);
assert.ok(first.bands.every(b=>!b.death&&!b.arrest&&!b.turn));
for(let i=0;i<movie.frames.length;i+=11){
  const {bands,links,day,totals}=frame(movie,i);
  const delta=bands.map(()=>0);let out=0;
  for(const s of bands){
    assert.ok(s.born<=day&&(!s.death||s.death<=day));
    const q=s.reverse?-s.flow:s.flow;
    if(s.parent>=0)delta[s.parent]-=q;
    if(s.kids.length)delta[s.i]+=q;else out+=q;
    close(s.power,4*s.flow*(s.inlet-s.out),3e-5)
  }
  for(const l of links){
    assert.ok(l.day<=day&&l.stone>0&&Number.isFinite(l.force));
    const q=l.reverse?-l.flow:l.flow;
    delta[l.a]-=q;delta[l.b]+=q
  }
  for(const v of delta)close(v,0);
  close(out,totals.flow);close(totals.heat+totals.exhaust,totals.budget);
  assert.ok(totals.massError<1e-5&&totals.carbonError<1e-5&&totals.oxygenError<1e-5)
}
const fractured=life({...fields.storm,turn:0,join:0});
assert.equal(fractured.breakDay,708);assert.ok(fractured.living>0);
const sterile=life({hot:4});assert.equal(sterile.reason,'extinct');
const table=name=>{
  const [header,...rows]=gunzipSync(readFileSync(new URL(name+'.csv.gz',import.meta.url))).toString().trim().split('\n');
  return rows.map(row=>Object.fromEntries(row.split(',').map((v,i)=>[header.split(',')[i],v])))
};
for(const [k,n] of Object.entries({lines:288,test:320,isolate:240,age:60,sources:40,century:505})){
  const rows=table(k);assert.equal(rows.length,n);
  for(const x of rows)assert.ok(!Number(x.caps||x.capped));
  if(k==='test')close(+rows.find(x=>x.site==='quiet'&&x.key==='both'&&x.seed==='976').score,end.score)
}
const seeds=new Set(Array.from({length:20},(_,i)=>976+i*7919));
for(const root of [9031,11983])for(let g=0;g<8;g++)for(let j=0;j<2;j++)
  assert.ok(!seeds.has(1+Math.floor(random(root,g,j,334)*999999)));
console.log('Lattice · analytic circuit, thermal bearing, beam stress, replay, fracture and archived trials passed.');
