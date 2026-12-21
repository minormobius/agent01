// Optional check for older trajectories carried forward from the earlier review.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {sampleLand} from './ana/dice/js/assign.js'
import {rng} from './ana/dice/js/dice.js'
import * as pinned from './ana/dice/js/physarum.js'
const prior=await import(pathToFileURL(resolve(process.argv[2],'ana/dice/js/physarum.js')))
for(let seed=1;seed<=8;seed++){
  for(const land of [null,sampleLand(rng(seed),[[0,0,0],[300,300,300]],108)]){
    const input={a:48,seed,land}
    const a=prior.physarumCity(input),b=pinned.physarumCity(input)
    assert.deepEqual(a.skeleton,b.skeleton)
    assert.deepEqual(a.nodes.map(n=>n.phases),b.nodes.map(n=>n.phases))
    assert.deepEqual(a.phys,b.phys)
  }
  const weights=JSON.parse(readFileSync('work/weights-'+seed+'.json')).pair
  const choose=ph=>ph.mergeStraight(ph.selectRoad(ph.candidates(48,300,6),weights,21600).sk)
  assert.deepEqual(choose(prior),choose(pinned))
}
console.log('48 m at both revisions agrees on eight land, eight uniform and eight pair controls')
