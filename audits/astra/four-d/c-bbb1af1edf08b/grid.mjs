// Witnesses for the exact claim. The reference set is built with integer coordinates.
import assert from 'node:assert/strict'
import {candidates,selectRoad,mergeStraight} from './ana/dice/js/physarum.js'
import {patternNetwork,patternCity} from './ana/dice/js/patterns.js'
const canonical=(a,b)=>[a.join(','),b.join(',')].sort().join(':')
const grid=new Set(), halves=new Set()
for(let x=6;x<=294;x+=72)for(let y=6;y<=294;y+=72)for(let z=6;z<=294;z+=72){
  const p=[x,y,z]
  for(let k=0;k<3;k++){
    if(p[k]===294)continue
    const q=p.slice(),m=p.slice()
    q[k]+=72;m[k]+=36
    grid.add(canonical(p,q))
    halves.add(canonical(p,m));halves.add(canonical(m,q))
  }
}
assert.equal(grid.size,300);assert.equal(halves.size,600)
function streets(sk){return new Set(sk.edges.map(([i,j])=>canonical(sk.verts[i],sk.verts[j])))}
const ref=patternCity({kind:'cube'})
function phases(net,unordered=true){
 return Object.fromEntries(net.nodes.map(n=>{
   const groups=n.phases.map(group=>group.map(l=>{
     const e=net.links[l]
     return net.nodes[e.from===n.id?e.to:e.from].pos.join(',')
   }).sort().join(';'))
   if(unordered)groups.sort()
   return [n.pos.join(','),groups.join('|')]
 }))
}
const base=phases(ref)
for(const a of [72,36,48]){
 const cand=candidates(a,300,6,a===72)
 const raw=streets(cand), selection=a===36?halves:grid
 const desired=cand.edges.map(([i,j])=>selection.has(canonical(cand.verts[i],cand.verts[j])))
 const n=desired.filter(Boolean).length
 console.log(a,'nodes',cand.verts.length,'edges',raw.size,'grid pieces present',n,'of',selection.size)
 if(a===48){
   assert.equal(n,0)
   assert(!cand.verts.some(p=>p[0]===78))
   continue
 }
 assert.equal(n,selection.size)
 if(a===72)assert.equal(cand.edges.filter((e,i)=>cand.partner[i]<0).length,n)
 // Direct the selector toward the feasible set, without claiming the growth can produce these scores.
 for(const order of ['natural','permuted']){
   const D=desired.map((wanted,i)=>(wanted?2:1)+(order==='natural'?0:((i*313)%10007)/10007))
   const sel=selectRoad(cand,D,21600)
   assert.equal(sel.road,21600)
   assert.deepEqual(streets(sel.sk),selection)
   const merged=mergeStraight(sel.sk)
   assert.deepEqual(streets(merged),grid)
   const net=patternNetwork(merged)
   assert.equal(net.skRoad,21600)
   assert.equal(net.links.length,300);assert.equal(net.nodes.length,125)
   const parts=phases(net)
   const ordered=phases(net,false),baseOrder=phases(ref,false)
   const swaps=Object.keys(base).filter(k=>base[k]===parts[k] && ordered[k]!==baseOrder[k]).length
   console.log(a,order,'pure swaps',swaps,'prefix',sel.prefix,'kept',sel.kept,'road',net.skRoad,'phase changes',Object.keys(base).filter(k=>base[k]!==parts[k]).length)
 }
}
