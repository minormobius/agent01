// Sensitivity only: give the woodpile the same expected count as the
// corresponding six-way seed. The fleet and the street layout stay its own.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const D=await import(pathToFileURL(resolve(process.argv[2],'ana/dice/js/dice.js')));
const rows=readFileSync(process.argv[3],'utf8').trim().split('\n').map(x=>JSON.parse(x))
     .filter(r=>r.part===4&&r.design==='six').sort((a,b)=>a.K-b.K||a.seed-b.seed);
if(rows.length!==9) throw Error('Need nine six-way simulations');
for(const {K,seed,demand} of rows){
  const c=D.makeCity({K,seed,dim:3,junction:'four',mode:'signals',demand});
  for(let tick=0;tick<6000;tick++) D.step(c,.2);
  const {trips,tripTime,tripDist,nodeWait,nodePass}=c.stats;
  console.log(JSON.stringify({K,seed,demand,trips,tripTime,tripDist,nodeWait,nodePass,active:c.active.size}));
}
