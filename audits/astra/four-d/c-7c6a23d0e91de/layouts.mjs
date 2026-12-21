// Measure actual signal time for each incoming line in the three unbridged builders.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [N,T,G]=await Promise.all(['net','patterns','grid'].map(
  name=>import(pathToFileURL(resolve(process.argv[2],'ana/dice/js',name+'.js')))));
const cfg={B:60,n:4};
for(const [label,net,degree] of [
  ['A7 grid',G.gridNetwork({...cfg,K:4,dim:3,plan:false}),6],
  ['A8 cube',T.patternCity({...cfg,K:4,kind:'cube',junction:'lights'}),6],
  ['A8 flat',G.gridNetwork({...cfg,K:8,dim:2}),4]
]){
  net.accelerate=true;
  const sim=N.makeSim(net,{mode:'signals',seed:6,fill:.5});
  const counts={};
  for(const node of sim.nodes){
    if(node.line.size!==degree)continue;
    const {cycle}=N.signalAt(sim,node);
    const greens=new Map([...node.line.values()].map(k=>[k,0]));
    for(let t=0;t<cycle;t++){
      sim.t=t+.5;
      for(const line of N.signalAt(sim,node).lines) greens.set(line,greens.get(line)+1);
    }
    const unique=[...new Set(greens.values())];
    assert.deepEqual(unique,[18]);
    const signature=label+' | signal groups '+node.phases.map(p=>p.length).join('+')+
      ' | green '+unique[0]+' / '+cycle+' seconds';
    counts[signature]=(counts[signature]??0)+1;
  }
  for(const [k,n] of Object.entries(counts))console.log(k+' | '+n+' junctions');
}
