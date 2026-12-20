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

import {field,tend,cast,fish,catchAlga,reap,brightness,litFor} from './web/crop.js';
import {motion} from './web/motion.cjs';
const beat=new WebAssembly.Instance(new WebAssembly.Module(readFileSync(new URL('./web/heart.wasm',import.meta.url)))).exports;
const tide=motion({clearance},beat);
function plant(f){for(let i=0;i<3;i++)assert(catchAlga(f))}
test('Only a full catch plants a bed. Rattle drives growth, reserve planting and the light budget',()=>{
 const f=field();
 assert.equal(tend(f,tide,42,true,16),0);
 assert.equal(litFor(f),86);
 assert.equal(f.growth,-1);
 assert.equal(reap(f,'brood',42),null);
 plant(f);assert.equal(f.growth,0);assert.equal(f.seed,0);
 assert.equal(tend(f,tide,.5,true,.4),.4);
 assert(f.growth>0&&f.growth<1);
 const copy=structuredClone(f);
 for(let i=0;i<360;i++){tend(f,tide,1/90,true,90);tend(copy,tide,1/90)}
 assert.equal(f.growth,1);assert(copy.growth<.4);
 assert.equal(tend(f,tide,2,true,16),0);
 plant(f);assert.equal(catchAlga(f),false);
 assert.equal(reap(f,'oil',100),null);
 assert.equal(reap(f,'oil',92),8);
 assert.equal(f.seed,0);assert.equal(f.growth,0);assert.equal(f.oil,1);
 assert.equal(reap(f,'oil',30),null);
});
test('Brighter descendants, posthumous light and the third ending survive the Hoop codec',async()=>{
 const f=field();
 for(let i=0;i<3;i++){
  plant(f);tend(f,tide,21);
  const glow=brightness(f,tide);
  assert.equal(reap(f,'brood',42),0);
  assert(brightness(f,tide)>glow);
 }
 plant(f);tend(f,tide,21);assert.equal(reap(f,'brood',42),null);
 const saved={...sample,pos:[0,0,1],farm:f,record:7,ending:'keeper'};
 const auth={request:async(path,opts)=>{
  if(opts){auth.value=JSON.parse(opts.body).record;return Response.json({cid:'v1'})}
  return Response.json({cid:'v1',value:auth.value});
 }};
 await publishSwim(auth,'did:plc:example',null,saved);
 assert.deepEqual((await readSwim(auth,'did:plc:example',clearance)).swim,saved);
 assert.deepEqual(decode(sample,clearance),sample);
 for(const bad of [{broods:4},{growth:2},{seed:4},{time:null},{seed:3,growth:-1},{broods:2}]){
  assert.throws(()=>decode({...saved,farm:{...f,...bad}},clearance));
 }
});
test('Nets follow Rattle drift, intercept once, and cannot collect while snagged',()=>{
 const net=cast(),step=()=>fish(net,0,1/90,tide);
 assert(tide.drift(8,1)>tide.drift(0,1));
 net.next=4;
 const item=bad=>({bad,x:.5,y:.769,spin:0});
 net.items.push(item(false));assert.equal(step(),'alga');assert.equal(step(),'');
 net.items.push(item(true));assert.equal(step(),'shell');
 net.items.push(item(false));assert.equal(step(),'');
 for(let i=0;i<90;i++)assert.equal(step(),'');
 net.items.push(item(false));assert.equal(step(),'alga');
});
