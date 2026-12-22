import {writeFileSync} from 'node:fs';
import {base} from '../../../public/vent/descent/builders/network.mjs';
import {test,genes,evolve,sites,rules} from '../../../public/vent/descent/builders/search.mjs';
const rows=[],pop=[];
const file=(name,rows)=>writeFileSync(name,[Object.keys(rows[0]),...rows.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n');
for(const [name,scene] of Object.entries(sites)){
  if(process.argv[2]&&process.argv[2]!==name)continue;
  const p={...base,...scene};
  const best={};
  for(let j=0;j<3;j++){
    let last;
    for(const batch of evolve(p,{root:34213+j*1999,count:12,rounds:12})){
      last=batch[0];
      for(const {genes:x,...r} of batch)pop.push({name,lineage:j,...r,...x})
    }
    if(last)best['evolved'+j]=last.genes;
  }
  // Evaluate frozen construction programs on 20 separate common seeds.
  for(let i=0;i<20;i++){
    const seed=976+7919*i;
    for(const [id,program] of Object.entries({...rules,standard:{},...best,
      face:{depth:0},deep:{depth:1},moreHeat:{feed:p.feed*1.2},moreCapture:{capture:1.2},
      lessHeat:{feed:p.feed*.8},lessCapture:{capture:.8},lessCalcium:{ca:p.ca-1},inward:{inlay:1},outward:{inlay:0},sterile:{active:false}})){
      const v={...p,...program,seed};delete v.label;delete v.equal;
      rows.push({site:name,rule:id,...v,...test(v)})
    }
  }
  console.log(name,rows.length,pop.length,flush());
}
function flush(){
  const tail=process.argv[2]?'-'+process.argv[2]:'';
  file('trials'+tail+'.csv',rows);file('pedigree'+tail+'.csv',pop);
  return 'complete'
}
