import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,readSwim,publishSwim,WORLD,SAVE_NSID} from './web/saves.mjs';
import {lamps,route,stations,routes} from './web/navigation.js';
import maze from './rattle/maze.cjs';

const {clearance}=new WebAssembly.Instance(new WebAssembly.Module(readFileSync(new URL('./web/tide.wasm',import.meta.url)))).exports;
const sample={
 version:1,saved:1710901230000,pos:[-12,-3.5,-29],vel:[1,2,-3],sim:32.14,yaw:-.81,pitch:.32,
 light:80,debt:36,cooldown:.29,paid:true,follow:true,eaten:[1,5],lamps:[0],visited:[0,1,2,3,4,11,12],
 target:1,flags:['The cleft'],ending:null,record:1
};
test('Every charted link is a physical tube, including the four lamp shafts',()=>{
 const plan=routes.flatMap(r=>r.slice(1).map((to,i)=>[...stations[r[i]].toArray(),...stations[to].toArray()]));
 const field=maze.tubes.map(t=>[...t.slice(0,3),...t.slice(4,7)]);
 assert.deepEqual(plan.sort(),field.sort());
 const mouths=stations.map((_,i)=>i).filter(i=>i!==0&&i!==20&&maze.edges.filter(([a,b])=>a===i||b===i).length===1);
 assert.deepEqual(lamps.map(l=>l.at).sort(),mouths.sort());
});
test('Pip can guide a swimmer from every station to every lamp and back to the vent',()=>{
 for(const start of stations)for(const goal of [20,...lamps.map(l=>l.at)]){
  const p=start.clone();
  for(let i=0;i<420&&p.distanceTo(stations[goal])>1.5;i++){
   const q=route(p,goal);
   assert(Number.isFinite(q.remain));
   p.addScaledVector(q.p.sub(p).normalize(),.32);
   assert(clearance(...p.toArray())>.49);
  }
  assert(p.distanceTo(stations[goal])<=1.5,'Unreachable station '+goal);
 }
});
test('Reject foreign or broken saves, out-of-water positions and nonfinite values',()=>{
 assert.deepEqual(decode({...sample,private:'do not serialize'},clearance),sample);
 for(const bad of [{version:2},{pos:[0,56,0]},{vel:[Infinity,0,0]},{light:-1},{debt:37},{lamps:[1,1]},
   {target:4},{visited:[22]},{eaten:[12]},{flags:[{}]},{sim:NaN},{ending:'missing'}]){
  assert.throws(()=>decode({...sample,...bad},clearance));
 }
});
test('Hoop record round-trip, separate key and compare-and-swap on concurrent updates',async()=>{
 const repo='did:plc:example';
 let value,cid=null,n=0;
 const auth={async request(path,opts){
  if(!opts){
   const url=new URL(path,'https://auth.mino.mobi');
   assert.equal(url.pathname,'/pds/repo/getRecord');
   assert.deepEqual(Object.fromEntries(url.searchParams),{repo,collection:SAVE_NSID,rkey:'ancestown-v1'});
   return cid?Response.json({cid,value}):Response.json({error:'RecordNotFound'},{status:400});
  }
  const b=JSON.parse(opts.body);
  assert.equal(path,'/pds/repo/putRecord');
  assert.equal(b.repo,repo);
  assert.equal(b.rkey,WORLD);
  assert.equal(b.collection,'com.minomobi.hoop.story.save');
  assert.equal(b.record.$type,SAVE_NSID);
  assert.equal(b.record.world,WORLD);
  assert(b.record.stateJson.length<=100000);
  if(cid!==b.swapRecord)return Response.json({error:'InvalidSwap'},{status:400});
  value=b.record;cid='record-'+(++n);
  return Response.json({cid});
 }};
 assert.deepEqual(await readSwim(auth,repo,clearance),{cid:null,swim:null});
 const first=await publishSwim(auth,repo,null,sample);
 assert.deepEqual(await readSwim(auth,repo,clearance),first);
 const second=await publishSwim(auth,repo,first.cid,{...sample,light:61});
 await assert.rejects(publishSwim(auth,repo,first.cid,sample));
 assert.deepEqual(await readSwim(auth,repo,clearance),second);
 value.stateJson='{}';
 await assert.rejects(readSwim(auth,repo,clearance));
 value.stateJson='{';
 await assert.rejects(readSwim(auth,repo,clearance));
 for(const status of [400,401,404,503]){
  await assert.rejects(readSwim({request:async()=>Response.json({error:'Unavailable'},{status})},repo,clearance));
 }
});
