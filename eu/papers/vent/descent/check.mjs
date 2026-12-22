import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {defaults,keys,traits,unpack,layout,lineage,toNewick,cases} from '../../../public/vent/descent/lineage.mjs';
import {svgTree} from '../../../public/vent/descent/art.mjs';
const site=new URL('../../../public/vent/descent/',import.meta.url);
const get=f=>fs.readFileSync(new URL(f,site));
const {instance}=await WebAssembly.instantiate(get('descent.wasm'),{env:{log:Math.log}});
const m=instance.exports;
for(const name of [...Object.keys(cases),'rescue']){
 const buff=gunzipSync(fs.readFileSync(new URL('fixtures/'+name+'.dat',import.meta.url))), values=new Float64Array(buff.buffer,buff.byteOffset,buff.byteLength/8);
 const count=values[0],end=4+count*keys.length;
 const data=unpack(values.subarray(4,end));
 assert.equal(data.nodes.length,count);
 for(const n of data.nodes){
   assert.equal(n.children,n.kids.length);
   assert.ok(n.packets>=n.children);
   if(n.id)assert.equal(n.generation,data.nodes[n.parent].generation+1);
   for(const [key,[,lo,hi]] of Object.entries(traits))assert.ok(n[key]>=lo&&n[key]<=hi)
 }
 for(const g of [84,23,1,0,43,84]){
   const s=layout(data,g),a=data.levels[g].filter(n=>n.modules),b=new Set(a.flatMap(n=>lineage(n,data)));
   assert.equal(s.tips,a.length);
   assert.equal(s.clades,[...b].filter(n=>n.generation===1).length);
   for(const v of [false,true]){
     const nwk=toNewick(data.nodes[0],g,v);
     assert.equal((nwk.match(/:1/g)||[]).length,(v?b.size:s.end+1)-1);
     assert.equal(nwk.endsWith('Founder;'),true);
   }
   if(name==='diverse'&&g===84){
     assert.deepEqual([count,s.tips,s.clades],[8065,88,5]);
     assert.equal(data.nodes[2169].tips,23);
     assert.ok(svgTree(data,s,'shift',name).endsWith('</svg>'));
   }
 }
 const buffer=m.memory.buffer;
 new Float64Array(buffer,m.settings(),8).set(Object.keys(defaults).map(key=>(name==='rescue'?{seed:32652,pulse:1}:cases[name])[key]??defaults[key]));
 m.reset();let n=0;
 for(let g=0;g<=84;g++)n=m.advance();
 assert.equal(n,count);
 let diff=0;
 for(const [ptr,start,stop] of [[m.tree(),4,end],[m.reefs(),end,values.length]]){
   const compare=new Float64Array(buffer,ptr,stop-start);
   for(let k=0;k<compare.length;k++){
     diff=Math.max(diff,Math.abs(compare[k]-values[k+start]));
     if(Number.isInteger(values[k+start]))assert.equal(compare[k],values[k+start]);
   }
 }
 assert.ok(diff<1e-7);console.log(name,count,'nodes, maximum web/native difference',diff)
}
