import assert from 'node:assert/strict';
import {begin,advance,params,ticks,totals,balance,mineral} from './public/vent/model.mjs';
import {solid,volume,sites,stl,mineralSolid} from './public/vent/shape.mjs';
import ring from './public/vent/ring-data.mjs';
import results from './public/vent/study-data.mjs';
const near=(x,y,tol=1e-6)=>assert(Math.abs(x-y)<tol,x+' differs from '+y);
function watertight(mesh){
  const edges=new Set();
  for(const face of mesh.faces){
    assert.equal(new Set(face).size,3);
    face.forEach((a,i)=>{
      const b=face[(i+1)%3],key=a+'-'+b;
      assert(!edges.has(key));edges.add(key);
    });
  }
  for(const edge of edges)assert(edges.has(edge.split('-').reverse().join('-')));
  assert(volume(mesh)>0);
  const binary=stl(mesh);
  assert.equal(binary.byteLength,84+50*mesh.faces.length);
  const v=new DataView(binary);
  for(let n=84;n<binary.byteLength;n+=50)near(Math.hypot(...[0,4,8].map(i=>v.getFloat32(n+i,true))),1);
}
watertight(solid());watertight(solid(5,32));near(volume(solid()),15931.05099,1e-4);
assert.equal(sites.length,1008);
for(const s of sites)for(const j of s.near)assert(sites[j].near.includes(s.id));
assert.equal(params({ca:3,patch:-1}).ca,5);
assert.equal(params({patch:-1}).patch,1);
const measured=mineral(5,50,150);
near(measured.pH,8.26666);near(measured.omega,1.351645);near(measured.extent,79.7123);
assert(mineral(1,4,0).extent<0);
function run(p={}){
  const m=begin(p);
  assert.equal(totals(m).live,+m.p.founder);
  assert.equal(totals(m).stone,0);
  let first=null;
  for(let t=0;t<ticks;t++){
    if(t%8===0)for(const [i,f] of m.fields.entries()){
      const c=m.cells[i];
      assert(c.carbon>=0&&c.carbon<=18&&c.stone>=0);
      assert(f.net>=0&&f.fixed<=300*f.water+1e-8&&f.oxygen>=0);
      assert(f.T>=4&&f.T<=m.p.hot+1e-9);
      assert(f.work<=f.heat*(1-277.15/(f.T+273.15))*m.p.eff/100+1e-8);
      near(f.heat,f.coldJ+f.work);
      if(c.carbon>0)assert(c.serial>c.parent);
    }
    advance(m);
    if(m.births>1&&first===null)first=m.day;
  }
  const row=totals(m);
  for(const [name,value] of Object.entries(balance(m)))assert(Math.abs(value)<1e-6,name+' '+value);
  assert.equal(row.live,m.births-m.deaths);
  assert.equal(m.day,40);
  return {m,row,first};
}
const ref=run();
assert.equal(ref.row.live,787);
assert(ref.m.misses&&ref.m.moves&&ref.m.deaths);
assert.deepEqual(run().m.cells,ref.m.cells);
const grown=mineralSolid(ref.m.cells);
watertight(grown);near(volume(grown)-volume(solid()),ref.row.stone*100.0869/2710,1e-5);
const stalled=run({requireStone:true}),neighbor=run({requireStone:true,patch:254});
assert.equal(stalled.row.live,1);assert.equal(stalled.row.biotic,0);assert.equal(stalled.first,null);
assert.equal(neighbor.first,2.25);assert.equal(neighbor.row.live,776);
assert.equal(run({requireStone:true,seed:8895}).row.live,691);
assert.equal(ring.filter(([,live])=>live>1).length,39);
assert.deepEqual(results.reference.live,[777,787,804]);
assert.equal(run({founder:false}).row.births,0);
assert.equal(run({ca:1}).row.stone,0);
for(const p of [{eff:0},{hot:4},{leak:100}]){
  const {row}=run(p);assert.equal(row.live,0);assert.equal(row.deaths,1);
}
run({seed:57,flow:.08,eff:1.2,patch:1008,hot:210,ca:2});
run({flow:2,eff:1.2,hot:210,feedback:false});
console.log('Vent geometry, thermodynamics, budgets, lineage and paired replays passed.');
