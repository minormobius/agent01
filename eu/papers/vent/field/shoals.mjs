// Paired environments. No post-selection of successful colonies or swarms.
import {simulate} from '../../../public/vent/field/field.mjs';
import {writeFileSync} from 'node:fs';
const scenarios={
 control:{krill:0},standard:{},thin:{access:.05},oxygenLow:{oxygen:.02},fast:{activity:4},
 slow:{activity:1},local:{mix:0},tiny:{krill:10},swarm:{krill:100000},cool:{heat:.42},
 free25:{oxygen:1},free50:{access:.5,oxygen:1},free65:{access:.65,oxygen:1},free75:{access:.75,oxygen:1},free85:{access:.85,oxygen:1},free95:{access:.95,oxygen:1},free100:{access:1,oxygen:1},
 cut50:{krill:0,cut:.5},cut90:{krill:0,cut:.9},cut100:{krill:0,cut:1},limited:{access:1}
};
const mean=(a,k)=>a.reduce((sum,x)=>sum+x[k],0)/a.length;
const fields='occupied cover krill meanKrill surplusC netO2 grossC extractedW foodLimit oxygenLimit localLimit eatenC spentO2 newC lostC cutC output input'.split(' ');
const slot=+process.argv[2],jobs=+process.argv[3];
let rows=[];
for(const [j,[name,opt]] of Object.entries(scenarios).entries()){
 if(j%jobs!==slot)continue;
 for(let n=0;n<64;n++){
   const seed=976+7919*n,o={krill:2000,seed,...opt};
   const s=simulate(o,false),a=s.sample.slice(100,300);
   const row={name,seed,release:s.o.krill,access:s.o.access,oxygen:s.o.oxygen,activity:s.o.activity,
      ...Object.fromEntries(fields.map(k=>[k,mean(a,k)])),minKrill:Math.min(...a.map(x=>x.krill)),endKrill:s.sample[300].krill,
      endPatches:s.sample[300].occupied,last:s.summary.last,consumerError:Math.max(...a.map(x=>x.consumerError))};
   rows.push(row)
 }
 console.log(name)
}
writeFileSync('batch-'+slot+'.csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(a=>a.join(',')).join('\n')+'\n');
