// Independent histories with one introduction, no reseeding after collapse.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const [out,slot,n]=process.argv.slice(2),work=resolve(out);
for (const m of [10,100]){
  const file=k=>readFileSync(work+"/"+k+"/public/vent/field/responses.mjs","utf8");
  assert(file(m)!==file(1)&&file(10)!==file(100),"Rebuild the higher-efficiency response tables first");
}
const configs=[];
function test(tag,gain,opts={},series=[.25]){
  for(const pressure of series)configs.push({tag,gain,pressure,...opts})
}
const sweep=[0,.10,.25,.4,.5,.55,.6,.65,.7];
test('standard',1,{},sweep);
for(const throughput of [.1,.25,.5,.75])for(const resized of [false,true])test(resized?'resized':'fixed',1,{throughput,resized},[0,.25]);
const rich={access:.75,oxygen:1};
test('access',1,rich,[0,.25,.50]);
test('retention',1,{insulation:.25},[0,.25,.5]);
test('terrace',1,{insulation:.25,...rich},[0,.25,.5]);
test("network",1,{...rich,insulation:.25,throughput:.1,resized:true},[0,.25,.5]);
for(const gain of [10,100]){
  test('engine',gain,{},[0,.25,.5]);
  test('combined',gain,{...rich,insulation:.25},[0,.25,.5]);
  test("network",gain,{...rich,insulation:.25,throughput:.1,resized:true},[0,.25,.5]);
}
// Isolate the pipe effect with the original 25% access to carbon and oxygen.
for(const throughput of [.75,.5,.25,.1])
 test("pipes",1,{insulation:.25,throughput,resized:true},[0,.25,.5]);
test("foodOnly",1,{insulation:.25,throughput:.1,resized:true,access:.75},[0,.25,.5]);
const legacy=readFileSync(work+'/1/papers/vent/field/shoals.csv','utf8').trim().split('\n').map(s=>s.split(','));
const keys=legacy.shift();
const ref=new Map(legacy.filter(a=>a[0]==='standard').map(a=>[+a[1],Object.fromEntries(keys.map((k,i)=>[k,+a[i]]))]));
const fields='input output extractedW grossC surplusC netO2 eatenC spentO2 meanKrill newC lostC catchC oxygenForCatch cover occupied'.split(' ');
const totals=(a,k)=>a.reduce((z,r)=>z+r[k],0);
const mean=(a,k)=>totals(a,k)/a.length;
const lines=[];
let last=0;
for(let j=0;j<configs.length;j++){
 const o=configs[j];
 const {simulate}=await import(pathToFileURL(work+'/'+o.gain+'/public/vent/field/field.mjs'));
 for(let i=0;i<64;i++){
   if((j*64+i)%n!==+slot)continue;
   const seed=976+7919*i;
   const sim=simulate({krill:2000,seed,...o},false),a=sim.sample.slice(100,300),b=a.slice(100);
   const finish=sim.sample[300].krill;
   assert.equal(sim.sample.length,301);
   assert(sim.sample.slice(0,100).every(r=>r.catchC===0));
   assert(a.every(r=>r.consumerError<1e-6&&r.extractedW<=r.output+1e-6&&r.output<=r.input+1e-6&&r.input<=(o.throughput??1)*4192034.36+1e-6));
   assert(a.every(r=>r.spentO2+r.oxygenForCatch<=r.netO2*sim.o.oxygen+1e-6));
   assert(Math.abs((finish-b[0].krill)*.1+totals(b,'lostC')+totals(b,'catchC')-totals(b,'newC'))<1e-5);
   if(!o.pressure&&o.tag==='standard'){
      for(const k of fields)if(k in ref.get(seed))assert(Math.abs(mean(a,k)-ref.get(seed)[k])<1e-6);
   }
   const row={case:o.tag,gain:o.gain,rate:o.pressure,flow:o.throughput??1,seed,
     ...Object.fromEntries(fields.map(k=>[k,mean(b,k)])),final:finish,
     earlyCatch:mean(a.slice(0,50),'catchC'),lateCatch:mean(a.slice(-50),'catchC'),originalGrowth:mean(a,'newC')};
   if(!lines.length)lines.push(Object.keys(row).join(','));
   lines.push(Object.values(row).join(','))
 }
 if(j%3===0||j===configs.length-1){
   console.log(slot,j+1,'/',configs.length,o.tag,o.gain);
   writeFileSync(work+'/block'+slot+'.csv',lines.join('\n')+'\n')
 }
}
