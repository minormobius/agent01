import {readFileSync,writeFileSync} from 'node:fs';
import {life,fields} from '../../../../public/vent/descent/builders/crowns/life.mjs';
const site=process.argv[2],tests=[];
for(const root of [9031,11983]){
  const [head,...body]=readFileSync('lines-'+site+root+'.csv','utf8').trim().split('\n');
  const [, , , , ,t,j]=body.slice(-9)[0].split(',');
  const turn=+t,join=+j;
  for(let i=0;i<20;i++){
    const seed=976+i*7919;
    for(const [key,a,b,scramble] of [['noFusion',turn,0,false],['noTurn',0,join,false],['blind',turn,join,true]]){
      const result=life({...fields[site],turn:a,join:b,seed,scramble});
      tests.push({site,root,key,seed,turn:a,join:b,...result})
    }
  }
}
writeFileSync('isolate-'+site+'.csv',[Object.keys(tests[0]),...tests.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n');
