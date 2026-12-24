/* Reconstruct the plans, then compare centreline with actual link length, and node sampling with land demand. */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import * as N from './ana/dice/js/net.js'
import * as A from './ana/dice/js/assign.js'
import {candidates,grow,selectRoad,mergeStraight} from './ana/dice/js/physarum.js'
import {patternNetwork,patternCity} from './ana/dice/js/patterns.js'
import {rng} from './ana/dice/js/dice.js'
const sum=a=>a.reduce((t,v)=>t+v,0)
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,[x,y].join(' != '))
const get=f=>JSON.parse(readFileSync('ana/papers/p1/data/runs/'+f+'.json')).results
const grid=get('capacity').filter(r=>r.d==='cube'&&!r.f)
const results=[]
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
function measure(net,land,seed) {
 const sim=N.makeSim(net,{mode:'signals',seed:seed+5,fill:.5})
 assert(N.stronglyConnected(sim))
 const G=A.fromNet(net), {H,J,mids}=A.landOnZones(G,land.homes,land.jobs),Z=G.roads.length
 const cost=A.equilibrium(G,{od:new Float64Array(Z*Z)},{iters:1}).cost
 // Mean direct separation before any parking constraints, for a single independent proposal.
 let direct=0
 for(let i=0;i<Z;i++){
   let p=0,dx=0
   for(let j=0;j<Z;j++)if(i!==j){
     const w=J[j]*Math.exp(-cost[i*Z+j]/120)
     dx+=distance(mids[i],mids[j])*w
     p+=w
   }
   direct+=H[i]*dx/p
 }
 direct/=sum(H)
 const ends=net.nodes.filter(n=>Array.from(n.line.keys()).some(e=>net.links[e].roles.includes(0)))
 const rand=rng(seed+77)
 const sampler=fun=>{
    let s=0
    const cdf=ends.map(n=>s+=fun(n.pos))
    return ()=>{const u=rand()*s;return ends[cdf.findIndex(x=>x>=u)]}
 }
 const src=sampler(land.homes),dst=sampler(land.jobs)
 let count=0,dist=0,street=0,chord=0,cross=0
 for(let k=0;k<200;k++){
    const a=src(),b=dst()
    if(a===b)continue
    const route=N.routeOf(sim,a.id,b.id)
    assert(route)
    count++
    chord+=distance(a.pos,b.pos)
    for(let i=1;i<route.length;i++){
      const x=route[i-1],y=route[i]
      const link=net.links.find(l=>(l.from===x&&l.to===y)||(l.from===y&&l.to===x))
      dist+=link.span
      street+=link.len
      if(i+1<route.length&&net.nodes[y].line.size>2)cross++
    }
 }
 const degrees=net.nodes.map(n=>n.line.size)
 return {links:net.links.length,cars:sim.cars.length,road:net.skRoad,
   roadway:sum(net.links.map(l=>l.len)),maxDeg:Math.max(...degrees),
   greedy:degrees.filter(x=>x>12).length,junctions:degrees.filter(x=>x>2).length,
   count,direct,probeDirect:chord/count,route:dist/count,perConflict:dist/(count+cross),
   lengthPerSegment:street/(count+cross),detour:dist/chord,conflicts:cross/count}
}
function ids(sk,c){
 const ix=v=>v.map(x=>(x-6)/(c.verts[1][2]-6)).reduce((r,x)=>r*c.N+x,0)
 return sk.edges.map(pair=>pair.map(i=>ix(sk.verts[i])).sort((x,y)=>x-y)).sort(([a,b],[p,q])=>a-p||b-q)
}
const rows=get('physarum').sort((a,b)=>b.phys.spacing-a.phys.spacing||a.seed-b.seed)
const landFor=seed=>A.sampleLand(rng(seed),[[0,0,0],[300,300,300]],108)
for(const p of rows){
 const a=p.phys.spacing,land=landFor(p.seed),c=candidates(a,300,6,a===72)
 writeFileSync('work/field-'+a+'-'+p.seed+'.json',JSON.stringify({H:c.verts.map(land.homes),J:c.verts.map(land.jobs)}))
}
for(const r of [...rows,...grid]){
 const {seed,phys:p,d}=r,land=landFor(seed)
 let net,extra={}
 if(p){
   const a=p.spacing,c=candidates(a,300,6,a===72),g=grow(c,{land,seed})
   assert.equal(g.change,p.change)
   const sel=selectRoad(c,g.D,21600),m=mergeStraight(sel.sk)
   net=patternNetwork(m)
   const db={D:Array.from(g.D),sinks:g.sinks,prefix:sel.prefix,kept:sel.kept,edges:ids(sel.sk,c),merged:ids(m,c)}
   writeFileSync('work/ref-'+a+'-'+seed+'.json',JSON.stringify(db))
   extra={change:g.change,iterations:g.iters,sinkCount:new Set(g.sinks).size}
   if(a===48){
     const other=grow(c,{land,seed,iters:600}),longer=selectRoad(c,other.D,21600)
     const alt=new Set(ids(longer.sk,c).map(e=>e.join(',')))
     extra.replaced600=db.edges.filter(e=>!alt.has(e.join(','))).length
   }
 }else net=patternCity({kind:'cube'})
 net.accelerate=true
 const metrics=measure(net,land,seed)
 for(const key of ['road','perConflict','conflicts','route','detour'])near(metrics[key],r[key])
 if(p)assert.equal(metrics.junctions,r.junctions)
 results.push({d,seed,...metrics,...extra})
 console.log(d,seed,metrics.maxDeg)
}
writeFileSync('work/geometry.json',JSON.stringify(results)+'\n')
