import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {random} from '../../../public/vent/model.mjs';
import {base,run,solve,start,advance,maxBands} from '../../../public/vent/descent/builders/network.mjs';
import {test,evolve,sites,safeSummary} from '../../../public/vent/descent/builders/search.mjs';
import {record,frame,graph,csv} from '../../../public/vent/descent/builders/movie.mjs';
const close=(x,y,t=1e-8)=>assert.ok(Math.abs(x-y)<t,x+' vs '+y);
const m=record(base),w=run(base);
assert.deepEqual(m.frames.at(-1).totals,safeSummary(w));
assert.equal(csv(m).split('\n').length,722);
assert.equal(w.forks,7);
assert.equal(w.bands.length,71);
const first=w.events.find(e=>e.fork);
assert.equal(w.events.filter(e=>e.parent===first.parent).length,2);
for(const day of [0,1,81,82,Math.floor(first.day),439,719,720]){
  const {bands,totals:t}=frame(m,day);
  assert.equal(t.day,day);
  assert.deepEqual(t,test({...base,days:day}));
  close(bands[0].flow,t.flow);
  close(t.budget,t.heat+t.exhaust);
  assert.ok(t.flow<=base.feed&&t.water<=base.bath+1e-10);
  assert.equal(bands.filter(x=>!x.kids.length).length,t.forks+1);
  assert.equal(graph(m,day).events.length,t.rings-3);
  for(const b of bands){
    assert.ok(b.r>=.36-1e-10&&b.R-b.r>=.38-1e-10);
    assert.ok(b.born<=day&&(!b.death||b.death<=day));
    assert.ok(b.T<=b.collect+1e-10&&b.collect<=b.inlet+1e-10);
    close(b.power,4*b.flow*(b.inlet-b.out));
    if(b.kids.length)close(b.flow,b.kids.reduce((a,k)=>a+bands[k].flow,0));
    if(b.parent>=0){
      const parent=bands[b.parent];close(parent.out,b.inlet);assert.deepEqual(b.a,parent.b)
    }
  }
}
for(const x of [{feed:0},{hot:4},{active:false},{fixed:true},{capture:0}]){
  const v=test(x);
  assert.equal(v.rings,3);assert.equal(v.spend,0);
  if(!x.fixed&&!('capture' in x))assert.equal(v.harvest,0);
}
const dead=record({...base,feed:0,days:10});
assert.equal(frame(dead,0).bands[0].death,null);
assert.ok(frame(dead,10).bands[0].death);
const skin=start({depth:0}),deep=start({depth:1});
solve(skin);solve(deep);
close(skin.bands[0].T,skin.bands[0].collect);
assert.ok(deep.bands[0].collect>skin.bands[0].collect);
assert.ok(test({...sites.lean,taper:.055,fork:0}).flow>test({...sites.lean,taper:-.055,fork:0}).flow);
assert.equal([...evolve({...base,hot:4})].length,1);
for(let i=0;i<60;i++){
  const r=k=>random(3917,i,k);
  const x={hot:80+130*r(1),feed:.02+1.48*r(2),ca:1+i%5,capture:2.16*r(3),
   current:.1+1.9*r(4),shift:32*r(5)-16,breadth:r(6),valve:r(7),threshold:16+30*r(8),coat:.15+1.7*r(9),
   fork:r(10),taper:.23*r(11)-.115,repair:.025+.435*r(12),inlay:r(13),depth:r(14)};
  assert.ok(test(x).rings<=maxBands)
}
const table=(name,packed=true)=>{
  const file=readFileSync(new URL(name+(packed?".csv.gz":".csv"),import.meta.url));
  const [head,...rows]=(packed?gunzipSync(file):file).toString().trim().split('\n');
  const keys=head.split(',');
  return rows.map(row=>Object.fromEntries(row.split(',').map((v,i)=>[keys[i],v])))
};
const trials=table('trials'),pedigree=table('pedigree');
assert.equal(trials.length,2400);assert.equal(pedigree.length,2592);
assert.ok([...trials,...pedigree].every(x=>+x.capped===0));
const seeds=new Set(trials.map(x=>+x.seed));
for(let g=0;g<12;g++)for(let j=0;j<3;j++)for(const k of [0,1]){
  assert.ok(!seeds.has(1+Math.floor(random(34213+j*1999,k,g,501)*900000)));
}
for(const [id,site] of Object.entries(sites)){
  const branch=pedigree.filter(x=>x.name===id&&x.lineage==='0');
  for(const x of branch){
    if(+x.gen){
      const par=branch.find(a=>a.id===x.parent);
      assert.equal(+par.gen,+x.gen-1);assert.equal(x.line,par.line);
      assert.ok(+par.packets>=branch.filter(t=>t.parent===par.id).length)
    }
  }
  const baseline=trials.find(x=>x.site===id&&x.rule==='standard');
  close(+baseline.harvest,test(site).harvest);
}
console.log('Daily replay, 3D topology, fork budgets, 60 parameter draws, extinct controls and archived pedigrees passed.');
const forks=table('forks',false),ghost=table('clearance',false);
assert.equal(forks.length,240);assert.equal(ghost.length,60);
assert.ok([...forks,...ghost].every(x=>+x.capped===0));
for(const equal of [false,true]){
  const params={...sites.fast,fork:.35,taper:.055,equal};
  const a=run(params),first=a.events.find(x=>x.fork);
  const before=run({...params,days:first.day-.25});
  assert.ok(!before.forks);
  const pair=a.events.filter(x=>x.parent===first.parent);
  assert.equal(pair.length,2);close(pair[0].r,pair[1].r);
  // Build uses the radius immediately after the last 6 h of local precipitation.
  solve(before,true);
  close(first.r,before.bands[first.parent].r*1.055*(equal?Math.SQRT1_2:.81));
  if(equal)close(safeSummary(a).harvest,+forks.find(r=>r.site==='fast'&&r.rule==='spread').harvest);
  const example=ghost.find(r=>r.plan===(equal?'equal':'spread'));
  close(test({...params,ghost:true}).harvest,+example.harvest)
}
console.log('Area, fork timing and clearance diagnostics passed.');
