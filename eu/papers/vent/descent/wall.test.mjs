import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {unpack,cases,defaults,keys,reefKeys} from '../../../public/vent/descent/lineage.mjs';
import {wallEngine} from '../../../public/vent/descent/wall.mjs';
const engine=wallEngine(await WebAssembly.compile(readFileSync(new URL('../../../public/vent/descent/descent.wasm',import.meta.url))));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
let walls=0;
for(const name of (process.argv.includes('--full')?[...Object.keys(cases),'rescue']:['diverse','rescue'])){
 const b=gunzipSync(readFileSync(new URL('fixtures/'+name+'.dat',import.meta.url)));
 const a=new Float64Array(b.buffer,b.byteOffset,b.byteLength/8),end=4+keys.length*a[0],data=unpack(a.subarray(4,end));
 const cfg={...defaults,...(name==='rescue'?{seed:32652,pulse:1}:cases[name])};
 for(const g of (process.argv.includes('--full')?Array.from({length:85},(_,i)=>i):[0,1,42,43,48,51,84])){
   for(let vent=0;vent<(g?6:1);vent++){
     const {nodes,end:steps}=engine.begin(cfg,g,vent,data.levels[g]);
     const record=Object.fromEntries(reefKeys.map((k,i)=>[k,a[end+(6*g+vent)*9+i]]));
     assert.equal(engine.seek(-1).state.live,0);
     const start=engine.seek(0);
     assert.equal(start.state.live,nodes.length);
     for(const n of nodes)assert.equal(start.cells[n.patch-1].owner.id,n.id);
     const snap=x=>engine.seek(x).cells.map(c=>[c.owner?.id,c.T,c.stone,c.carbon]);
     if(!vent&&g%21===0){
        const sample=snap(steps/2);
        engine.seek(steps);engine.seek(-1);assert.deepEqual(snap(steps/2),sample);
     }
     const {state:r,sizes}=engine.seek(steps);
     assert.equal(r.live,record.live);assert.equal(r.births-r.deaths,r.live);
     for(const n of nodes)assert.equal(sizes.get(n.id)||0,n.modules);
     close(r.oxygenMg,record.oxygen);close(r.calciteMg,record.calcite);
     close(r.heatW,record.heat);close(r.outlet,record.outlet);
     for(const k of ['carbonErr','oxygenErr','mineralErr','dicErr','calciumErr','alkErr','energyErr','waterErr'])close(r[k],0);
     walls++;
   }
 }
 console.log(name,walls,'cumulative wall replays checked');
}
