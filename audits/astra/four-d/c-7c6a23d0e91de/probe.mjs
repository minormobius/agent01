// Controlled replays of the pinned driving engine. Count events and fit trends separately.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [root, part='0', parts='1'] = process.argv.slice(2);
const read = f => JSON.parse(readFileSync(resolve(root, 'ana/papers/p1/data/runs', f+'.json'))).results;
const [N,P,A,D,L,G] = await Promise.all(['net','patterns','assign','dice','landtrips','grid'].map(
  f=>import(pathToFileURL(resolve(root,'ana/dice/js',f+'.js')))));
const cfg = {K:4,B:60,n:4}, jobs=[];
function run(id,seed,load,make,acc=true,expected=null) {
  jobs.push({id,seed,load,make,acc,expected});
}
const scale=P.patternCity({...cfg,kind:'diamond'}).scale;
const diamond = sites => () => P.patternNetwork(P.diamondSkeleton(scale,300), {n:4,ringSites:sites});
const rand=i=>read('retrofit-a'+i).filter(r=>r.kind==='ring'&&r.d==='diamond'&&r.pick==='random');
const sites=seed=>rand(1).find(r=>r.seed===seed).sites;
for(const [load,ok] of [[.6201823288230116,false],[.8887290730422092,true]])
  run('A9-inversion',1,load,diamond(sites(1).slice(0,2)),false,ok);
for(const [load,ok] of [[2.1810154653305154,false],[2.260759598506029,true]])
  run('A8-cube',1,load,()=>P.patternCity({...cfg,kind:'cube',junction:'lights'}),true,ok);
for(const acc of [true,false])
  run('A7-diamond',1,1,()=>P.patternCity({...cfg,kind:'diamond'}),acc,!acc);
for(const [name,build] of [
  ['grid',()=>G.gridNetwork({...cfg,dim:3,plan:false})],
  ['lights',()=>P.patternCity({...cfg,kind:'voronoi',seed:3,relax:0})],
  ['rings',()=>P.patternCity({...cfg,kind:'voronoi',seed:3,relax:0,junction:'rings'})]
]) run('A7-'+name,1,1,build,true,name==='grid');
// Same loads in both arms, traffic seed and geometry fixed. No adaptivity.
for(const load of [.8,.9,1]) for(const seed of [1,2,3,4]) {
  assert.deepEqual(sites(seed),rand(0).find(r=>r.seed===seed).sites);
  for(const count of [0,24]) run('A9-grid-'+count,seed,load,diamond(sites(seed).slice(0,count)));
}
function trial({id,seed,load,make,acc,expected}) {
  const net=make(), a7=id.startsWith('A7');
  if(acc)net.accelerate=true;
  if(id.startsWith('A9'))assert.equal(net.accelerate,true);
  let i=seed,field;
  do {field=A.sampleLand(D.rng(i++),[[0,0,0],[300,300,300]],108)} while(a7&&field.centres.length!==1);
  const sim=N.makeSim(net,{mode:'signals',seed:a7?5:seed+5,fill:.5});
  L.useLand(sim,field);
  sim.demand=11520*load;
  let started=0,completed=0,aborts=0;
  const pool=sim.active,initial=pool.size;
  pool.add=function(v){started++;return Set.prototype.add.call(this,v)};
  pool.delete=function(v){
    if(v.state==='parked')aborts++;else completed++;
    return Set.prototype.delete.call(this,v);
  };
  const series=[],base={id,seed:i-1,load,pullAway:!!net.accelerate,rings:net.rings||0};
  for(let tick=1;tick<=(a7?3600:3000);tick++){
    N.step(sim,.2);
    if(tick%50)continue;
    assert.equal(initial+started-completed-aborts,pool.size);
    series.push([pool.size,started,completed,aborts]);
  }
  const last=series.at(-1), delta=(end,start,j)=>series[6*end-1][j]-series[6*start-1][j];
  let result;
  if(a7){
    const perHour=delta(12,8,2)*15, growth=delta(12,8,0)/4;
    result={perHour,growth,ok:perHour>=.9*sim.demand&&growth<.02*last[0]+sim.demand/600};
  }else{
    const early=2*delta(6,2,2)<delta(6,2,1);
    const starts=delta(10,5,1),nominal=sim.demand/12;
    // The centred sample times run from -14.5 to 14.5 in ten-second units.
    const slope=6*series.slice(-30).reduce((v,[n],j)=>v+(j-14.5)*n,0)/2247.5;
    const ok=!early&&starts>=nominal-3*Math.sqrt(nominal)&&slope<starts/50;
    result={early,starts,slope,ok};
  }
  console.log(JSON.stringify({...base,...result,series}));
  if(expected!==null)assert.equal(result.ok,expected,id+' '+load);
}
jobs.forEach((j,k)=>{if(k%Number(parts)===Number(part))trial(j)});
