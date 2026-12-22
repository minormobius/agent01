// Follow-up intervention. Keep total opening area equal to that of the planned
// single bore before enforcing the radius bounds. Reuse the original seed pairs.
import {writeFileSync} from 'node:fs';
import {base} from '../../../public/vent/descent/builders/network.mjs';
import {test,sites,rules} from '../../../public/vent/descent/builders/search.mjs';
const rows=[];
for(const [site,spring] of Object.entries(sites)){
  for(let i=0;i<20;i++){
    const seed=976+7919*i;
    for(const rule of ['split','spread']){
      const p={...base,...spring,...rules[rule],seed,equal:true};
      rows.push({site,rule,seed,...test(p)})
    }
  }
}
writeFileSync('forks.csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n');
// Sensitivity only. Allow intersecting branches to remove the clearance rule.
// No geometry or visual interpretation should be attached to these cases.
const ghost=[];
for(let i=0;i<20;i++){
  const seed=976+7919*i;
  for(const plan of ['wide','spread','equal']){
    const p={...base,...sites.fast,...rules[plan==='wide'?'wide':'spread'],seed,equal:plan==='equal',ghost:true};
    ghost.push({site:'fast',plan,seed,...test(p)})
  }
}
writeFileSync('clearance.csv',[Object.keys(ghost[0]),...ghost.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n');
