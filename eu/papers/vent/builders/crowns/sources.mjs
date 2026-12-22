import {writeFileSync} from 'node:fs';
import {life,fields} from '../../../../public/vent/descent/builders/crowns/life.mjs';
const tests=[];
for(let i=0;i<20;i++)for(const sources of ['stem','neighbors']){
  const seed=976+i*7919;
  const result=life({...fields.quiet,seed,sources});
  tests.push({sources,seed,...result})
}
writeFileSync('sources.csv',[Object.keys(tests[0]),...tests.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n')
