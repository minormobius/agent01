import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,readSwim,publishSwim,WORLD,SAVE_NSID} from './web/saves.mjs';
import {lamps,route,stations,routes,tractRoutes,marks,outlet,junction,location} from './web/navigation.js';
import maze from './rattle/maze.cjs';

import {waterField,section,stream,sample as flowSample,inStream,atOutlet,UPSTREAM,OUTLET} from './web/tract.js';
const {clearance:mine}=new WebAssembly.Instance(new WebAssembly.Module(readFileSync(new URL('./web/tide.wasm',import.meta.url)))).exports;
const clearance=waterField(mine);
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
test('Pip can guide a swimmer from every station to every lamp and through the tract to every destination',()=>{
 for(const start of stations)for(const goal of [20,...marks.map(l=>l.at)]){
  const p=start.clone();
  for(let i=0;i<850&&p.distanceTo(stations[goal])>1.5;i++){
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
   {target:marks.length},{visited:[stations.length]},{eaten:[12]},{flags:[{}]},{sim:NaN},{ending:'missing'}]){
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

import {household,kin,ask,greeting,respond,exchange,pickComb,lights,count,startingLight,fee} from './web/neighbours.js';
function family(bank=72){
 const house=household(),ctx={bank,farm:field(),home:true,paid:false};
 function doIt(action){
  const result=exchange(house,action,ctx);
  if(result)ctx.bank=result.bank;
  return result?.line;
 }
 return {house,ctx,doIt};
}
test('Neighbours remember a knock, a promise, and a favour. Questions stay out of saves',()=>{
 const {house,ctx,doIt}=family();
 assert.equal(new Set(kin.map(k=>k.sign)).size,4);
 for(const [i,k] of kin.entries()){
  assert.equal(ask(house,i,'Can I help?',ctx),k.request);
  assert.match(ask(house,i,'Who are the Cornerstones?',ctx),new RegExp(k.ancestor));
  assert.match(ask(house,i,'How do I signal?',ctx),new RegExp(k.meaning));
  assert.equal(house.answered&(1<<i),0);
  respond(house,i,k.sign);
  assert.match(greeting(house,i,true,ctx),/familiar flash/);
 }
 assert.equal(house.answered,15);
 const before=ask(house,0,'Tell me about Sedge',ctx);
 doIt('sea');assert.equal(doIt('stay'),undefined);
 assert.match(greeting(house,0,true,ctx),/star/);
 assert.equal(doIt('mend'),undefined);
 assert(doIt('needle'));
 ctx.home=false;assert.equal(doIt('fetch'),undefined);
 ctx.home=true;assert(doIt('fetch'));assert(doIt('mend'));
 assert.equal(doIt('mend'),undefined);
 assert.equal(ctx.bank,80);
 assert.deepEqual(lights(house),[true,false,false,false]);
 assert.notEqual(before,ask(house,0,'Tell me about Sedge',ctx));
 ask(house,1,'a private question',ctx);
 assert(!JSON.stringify(house).includes('private'));
});
test('A visitor must actually collect the comb, learn the lost call and feed the eggs to gather the town',()=>{
 const {ctx,house,doIt}=family();
 assert.equal(startingLight(house),72);
 assert(!pickComb(house));assert(doIt('comb'));assert(!doIt('return'));
 assert(pickComb(house));assert(!pickComb(house));
 ctx.home=false;assert(!doIt('return'));
 ctx.home=true;assert(doIt('return'));assert(!doIt('return'));
 assert(doIt('needle'));assert(doIt('fetch'));assert(doIt('mend'));
 assert(!doIt('learn'));assert(doIt('call'));
 assert.notEqual(respond(house,3,kin[2].sign),'relay');
 assert(doIt('learn'));assert.notEqual(respond(house,3,'...'),'relay');
 assert.equal(house.call,2);assert(doIt(respond(house,3,kin[2].sign)));assert(!doIt('relay'));
 assert.equal(ctx.bank,96);assert.equal(count(house),3);
 assert(!doIt('supper'));assert(doIt('meal'));assert(!doIt('serve'));
 assert.equal(fee(house),24);plant(ctx.farm);assert(!doIt('serve'));
 tend(ctx.farm,tide,21);plant(ctx.farm);
 ctx.home=false;assert(!doIt('serve'));assert.equal(ctx.farm.growth,1);
 ctx.home=true;assert(doIt('serve'));assert(!doIt('serve'));assert.equal(fee(house),12);
 assert.equal(ctx.farm.growth,0);assert.equal(ctx.farm.seed,0);
 assert.equal(ctx.farm.broods,0);assert.equal(ctx.farm.oil,0);assert.equal(ctx.bank,96);
 assert.equal(count(house),4);
 ctx.home=false;assert(!doIt('supper'));
 ctx.home=true;assert(doIt('supper'));assert(!doIt('supper'));assert.equal(startingLight(house),80);
});
test('Wages and an earlier fare refund fill the family jar. A fitting costs light once',()=>{
 const {ctx,house,doIt}=family(98.5);
 ctx.paid=true;plant(ctx.farm);tend(ctx.farm,tide,21);
 for(const action of ['meal','serve','needle','fetch','mend','call','learn','relay','comb'])assert(doIt(action));
 assert(pickComb(house));assert(doIt('return'));
 assert.equal(ctx.bank,99.5);assert.equal(house.jar,35);assert(!doIt('jar'));
 assert(!doIt('buy3'));ctx.home=false;assert(!doIt('buy0'));ctx.home=true;
 for(const action of ['buy0','buy1','buy2']){
  assert(doIt(action));assert(!doIt(action));
 }
 assert.equal(house.goods,7);assert.equal(ctx.bank,69.5);
 assert(doIt('jar'));assert.equal(house.jar,5);assert.equal(ctx.bank,99.5);
 assert(!family(5).doIt('buy0'));
});
test('Old swims load without a household. The Hoop round trip preserves just the household fields',async()=>{
 const house={...household(),met:15,answered:4,goods:3,needle:3,meal:2,call:3,comb:3,supper:true,jar:12,promise:2};
 const saved={...sample,house,farm:field()};
 assert.deepEqual(decode(sample,clearance),sample);
 assert.deepEqual(decode({...saved,house:{...house,chat:'secret'}},clearance),saved);
 for(const bad of [{supper:1},{comb:2},{needle:4},{answered:-1},{met:16},{call:1.2},{goods:8},{promise:3},{jar:37},{jar:NaN}]){
  assert.throws(()=>decode({...saved,house:{...house,...bad}},clearance));
 }
 let value;
 const auth={async request(_,opts){
  if(opts)value=JSON.parse(opts.body).record;
  return Response.json({cid:'abc',value});
 }};
 await publishSwim(auth,'did:plc:example',null,saved);
 assert.deepEqual((await readSwim(auth,'did:plc:example',clearance)).swim,saved);
});

test('Both banks share one lumen with a single blind sac, a side opening and a downstream outlet',()=>{
 const [branch,up,down]=tractRoutes;
 assert.equal(branch[0],20);
 assert.equal(up[0],junction);assert.equal(down[0],junction);
 assert.equal(down.at(-1),outlet);
 assert.equal(location(stations[branch.at(-1)]),'Cecum');
 assert.equal(location(stations[up.at(-1)]),'The green tide');
 assert.equal(location(stations[down[21]]),'Rectum');
 assert(!atOutlet(stations[20]));assert(!inStream(stations[20]));
 assert(inStream(stations[junction]));assert(!inStream(stations[branch.at(-1)]));
 assert(atOutlet(stations[outlet]));
 for(const chain of tractRoutes)for(let i=1;i<chain.length;i++){
  const a=stations[chain[i-1]],b=stations[chain[i]];
  for(let j=0;j<=40;j++){
   const p=a.clone().lerp(b,j/40);
   const radius=clearance(...p.toArray());
   assert(radius>.49+flowSample(tide,4.85+.12*p.x+14,p).pinch,'Closed at '+p.toArray());
  }
 }
 for(let x=UPSTREAM;x<=OUTLET;x+=.25){
  const a=section(x);
  assert(clearance(x,a.y,a.z)>0);
  assert(clearance(x,13.3,a.z)<0&&clearance(x,-13.3,a.z)<0);
 }
 assert(clearance(-3,-1.5,-98)<0);
 assert(clearance(-55,0,-83)<0);
});
test('A squeeze runs downstream. The centre surges, reverses and leaves a slower return along the wall',()=>{
 for(const x of [-48,-20,0,12,42,78])for(const t of [0,3.7,10,14,41.9]){
  const phase=(t+6-.12*x+14)%14;
  assert(Math.abs(tide.lumenPhase(t,x)-phase)<.00001);
  const peak=1/(1+((phase-10.85)/1.07)**4);
  const draw=1/(1+((phase-8.7)/.72)**4);
  assert(Math.abs(tide.convey(phase,0,0)-(1.38+8.72*peak-2.35*draw))<.00002);
  assert(Math.abs(tide.pinch(phase,section(x).r)-.32*section(x).r*peak)<.00001);
 }
 const centre=stations[junction],out=centre.clone();
 const peak=stream(tide,4.85,centre,out);
 assert(out.x>4.8&&peak.flow>9.9);
 const edge=centre.clone();edge.y+=5.6;
 assert(flowSample(tide,4.85,edge).flow<peak.flow*.55);
 assert(flowSample(tide,4.85,stations[tractRoutes[0].at(-1)]).flow<.1);
 stream(tide,2.7,centre,out);assert(out.x<0);
});
test('Core positions and the signal persist through Hoop. A former vent save remains playable',async()=>{
 const auth={async request(_,opts){
  if(opts)auth.record=JSON.parse(opts.body).record;
  return Response.json({cid:'tract',value:auth.record});
 }};
 const old={...sample,pos:[0,1,-57.32]};
 assert.deepEqual(decode(old,clearance),old);
 assert(!atOutlet({x:0,z:old.pos[2]}));
 const swim={...sample,visited:stations.map((_,i)=>i),target:5,flags:['seed0','sent']};
 for(const path of tractRoutes)for(const id of path){
  const s={...swim,pos:stations[id].toArray()};
  assert.deepEqual(decode(s,clearance),s);
 }
 const s={...swim,pos:stations[outlet].toArray()};
 await publishSwim(auth,'did:plc:example',null,s);
 assert.deepEqual((await readSwim(auth,'did:plc:example',clearance)).swim,s);
 for(const pos of [[79,1,-77],[3,1,-99],[30,0,-57],[0,17,-76],[-44,0,-54]]){
  assert.throws(()=>decode({...s,pos},clearance));
 }
});
