import {writeFileSync} from 'node:fs';
import {life,select,fields} from '../../../../public/vent/descent/builders/crowns/life.mjs';
const site=process.argv[2],root=+process.argv[3],name=site+root;
const p=fields[site],log=[];
let champ;
const file=(name,rows)=>writeFileSync(name+'.csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n');
for(const batch of select(p,{rounds:8,count:9,root})){
  for(const item of batch)log.push({site,root,...item});
  champ=batch[0];
  console.log(name,champ.g,champ.turn,champ.join,champ.score,champ.caps)
}
file('lines-'+name,log);
const tests=[];
for(let i=0;i<20;i++){
  const seed=976+i*7919;
  const {turn,join}=champ;
  const controls=root===9031?{straight:[0,0],tie:[0,.85],turn:[-.55,0],both:[-.55,.85],scramble:[-.55,.85],toward:[.55,.85]}:{};
  for(const [key,[a,b]] of Object.entries({...controls,['winner'+root]:[turn,join]})){
    const out=life({...p,turn:a,join:b,seed,scramble:key==='scramble'});
    tests.push({site,key,seed,turn:a,join:b,...out})
  }
}
file('test-'+name,tests);
