import {simulate} from '../../../public/vent/field/field.mjs';
import {writeFileSync} from 'node:fs';
const variants={shared:{},independent:{plumbing:'independent'},passive:{feedback:false},bare:{biology:false},sealed:{plumbing:'sealed'},
  cool:{heat:.42},short:{reach:12},fastSeal:{scale:2},still:{flow:0},noSpall:{scour:0},slowSeal:{scale:.5},passiveIsolated:{plumbing:'independent',feedback:false}};
let variant=process.argv[2];
if(!(variant in variants))throw Error('choose a variant');
const rows=[];
for(let j=0;j<64;j++){
 const s=simulate({seed:976+7919*j,...variants[variant]},false);
 const final=s.sample.at(-1),live=final.live;
 const end=s.sample.slice(200,300);
 const tail=end.reduce((v,r)=>v+r.occupied,0)/100;
 const first=s.sample.find(u=>u.stats[0]>0);
 const summary={variant,...s.summary,firstWest:first?.y??null,end100:tail,types:live.filter(x=>x>0).length,
    crown:live[0],veil:live[1],spire:live[2],samePatchSwitches:0,distinctReturns:0};
 const old=new Map(),back=new Set();
 for(const b of s.births){
   if(b.again){back.add(b.i);if(old.get(b.i)!==b.k)summary.samePatchSwitches++}
   old.set(b.i,b.k)
 }
 summary.distinctReturns=back.size;
 rows.push(summary)
}
writeFileSync(variant+'.csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n');
