/* Ana P1. Fixed loads, independent event counter and verdict; trajectory engine pinned by README. */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as N from './ana/dice/js/net.js'
import {sampleLand} from './ana/dice/js/assign.js'
import {physarumCity,candidates,selectRoad,mergeStraight} from './ana/dice/js/physarum.js'
import {patternCity,patternNetwork} from './ana/dice/js/patterns.js'
import {useLand} from './ana/dice/js/landtrips.js'
import {rng} from './ana/dice/js/dice.js'
const [kind,seedStr,trial='4',duration='10']=process.argv.slice(2)
const seed=+seedStr
const city={K:4,n:4,B:60,junction:'lights'}
const land=sampleLand(rng(seed),[[0,0,0],[300,300,300]],108)
const load=JSON.parse(readFileSync('./ana/papers/p1/data/runs/capacity.json')).results.find(r=>r.d==='cube'&&r.f===0&&r.seed===1).tests[Number(trial)-1][0]
assert(['cube','p72','p36','regroup','swap','land','fine','diag','uniform','pairs'].includes(kind))
const grown=['land','fine','diag'].includes(kind)
function alternative(){
  if(kind==='uniform')return physarumCity({...city,a:48,land:null,seed})
  const D=JSON.parse(readFileSync('work/weights-'+seed+'.json')).pair
  const sel=selectRoad(candidates(48,300,6),D,21600)
  const net=patternNetwork({kind:'physarum',...mergeStraight(sel.sk)},{n:4,junction:'lights'})
  Object.assign(net,{K:4,B:60,P:72,S:300,target:21600,road:net.skRoad})
  return net
}
const net=['uniform','pairs'].includes(kind)?alternative():grown?physarumCity({...city,a:{land:48,fine:36,diag:72}[kind],diag:kind==='diag',land,mu:1,seed}):patternCity({...city,kind:'cube'})
// Hold the actual cube fixed, including all IDs and the order of all roads. Transfer only the lights.
if(['p72','p36','regroup','swap'].includes(kind)){
  const a=kind==='p36'?36:72,c=candidates(a,300,6,a===72)
  const score=c.edges.map(([u,v],i)=>{
    const onGrid=c.verts[u].filter((x,j)=>x===c.verts[v][j] && (x-6)%72===0).length===2
    return (onGrid?2:1)+((313*i)%10007)/10007
  })
  const other=patternNetwork(mergeStraight(selectRoad(c,score,21600).sk))
  assert.deepEqual(other.nodes.map(n=>n.pos),net.nodes.map(n=>n.pos))
  const key=l=>[l.from,l.to].sort((a,b)=>a-b).join(',')
  const roads=new Map(net.links.map(l=>[key(l),l.id]))
  const mapping=other.links.map(l=>roads.get(key(l)))
  assert.deepEqual(new Set(mapping),new Set(roads.values()))
  const signature=ps=>ps.map(g=>g.slice().sort((a,b)=>a-b).join(',')).sort().join(';')
  let different=0,reversed=0
  for(const n of net.nodes){
    const newPhases=other.nodes[n.id].phases.map(g=>g.map(id=>mapping[id]))
    const same=signature(n.phases)===signature(newPhases)
    if(kind==='swap'&&!same || kind==='regroup'&&same) continue
    if(!same)different++
    else if(n.phases[0].some(id=>!newPhases[0].includes(id)))reversed++
    n.phases=newPhases
  }
  assert.deepEqual([different,reversed],{p72:[50,37],p36:[74,20],swap:[0,37],regroup:[50,0]}[kind])
}
net.accelerate=true
if(kind==='pairs')assert(N.stronglyConnected(N.makeSim(net,{mode:'signals',seed:seed+5,fill:.5})))
const sim=N.makeSim(net,{mode:'signals',seed:seed+5,fill:.5})
useLand(sim,land)
sim.demand=11520*load
const pool=sim.active
assert.equal(pool.size,0)
let starts=0,abort=0,done=0
pool.add=function(c){starts++;return Set.prototype.add.call(this,c)}
pool.delete=function(c){if(c.state==='parked')abort++;else done++;return Set.prototype.delete.call(this,c)}
const log=[]
const win=[]
for(let i=1;i<=300*Number(duration);i++){
  N.step(sim,.2)
  if(i%50)continue
  assert.equal(starts-done-abort,pool.size)
  assert.equal(sim.stats.trips,done)
  log.push([pool.size,starts,done,abort])
  if(i%1500===0&&i>=3000){
    const sample=log.slice(-30)
    const slope=sample.reduce((s,v,j)=>s+(j-14.5)*v[0],0)*6/2247.5
    const [delta,begun,completed,abandoned]=sample.at(-1).map((e,j)=>e-log.at(-31)[j])
    const expected=sim.demand/12
    const early=2*(log[35][2]-log[11][2])<(log[35][1]-log[11][1])
    const ok=!early&&slope<begun/50&&begun>=expected-3*Math.sqrt(expected)
    win.push({minutes:i/300,expected,early,ok,delta,begun,completed,abandoned,slope,limit:begun/50})
  }
}
console.log(JSON.stringify({kind,seed,load,trial:+trial,road:net.skRoad,cars:sim.cars.length,win,log}))
