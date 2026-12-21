/* Export graph and initialization, or apply identical road choice to two independent sets of weights. */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {sampleLand} from './ana/dice/js/assign.js'
import {candidates,grow,selectRoad} from './ana/dice/js/physarum.js'
import {rng} from './ana/dice/js/dice.js'
const init=process.argv[2]==='init',c=candidates(48,300,6),out=[]
const edgeSet=sk=>new Set(sk.edges.map(e=>e.map(i=>sk.verts[i].join(',')).sort().join('-')))
const select=D=>edgeSet(selectRoad(c,D,21600).sk)
const diff=(a,b)=>Array.from(a).filter(x=>!b.has(x)).length
for(let seed=1;seed<=8;seed++){
  const land=sampleLand(rng(seed),[[0,0,0],[300,300,300]],108)
  const actual=grow(c,{land,seed,iters:init?1:300})
  if(init){
    const rnd=rng(seed)
    for(const s of actual.sinks) rnd()
    const D=c.edges.map(()=>1+.05*(rnd()-.5))
    out.push({seed,edges:c.edges,sinks:actual.sinks,H:c.verts.map(land.homes),D,F:Array.from(actual.F)})
  }else{
    const alt=JSON.parse(readFileSync('work/weights-'+seed+'.json'))
    const given=select(actual.D),repeat=select(alt.net),paired=select(alt.pair)
    assert.equal(diff(given,repeat)+diff(repeat,given),0)
    const dev=Math.max(...actual.D.map((x,i)=>Math.abs(x-alt.net[i])))
    assert(dev<1e-9)
    out.push({seed,original:given.size,paired:paired.size,swapped:diff(given,paired),maxDev:dev,
        lostFraction:alt.lost,netSteps:alt.ns,pairSteps:alt.ps})
  }
}
if(init) writeFileSync('work/pair-input.json',JSON.stringify(out))
else {console.table(out);writeFileSync('work/pairs.json',JSON.stringify(out,null,1)+'\n')}
