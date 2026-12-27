// Reconstruct only the combinatorics from the display file.
// Run with node targets.mjs, no dependencies.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decode} from '../../explore/reach-mesh.js'

const read = name => readFileSync(new URL('../../explore/'+name, import.meta.url))
const b = read('reach.bin')
const {steps, faces} = decode(b.buffer.slice(b.byteOffset, b.byteOffset+b.byteLength), JSON.parse(read('reach.json')))

function gaps({vertices, faces: count}) {
  // Each oriented triangle supplies one outgoing neighbor at each corner.
  // The list is complete for every full star, the only kind we traverse.
  const size = new Uint8Array(vertices)
  const link = new Uint32Array(vertices*7)
  function add(a,b) {
    assert.ok(a < vertices && size[a] < 7)
    link[7*a + size[a]++] = b
  }
  for(let i=0; i<3*count; i+=3) {
    const a = faces[i], b = faces[i+1], c = faces[i+2]
    add(a,b)
    add(b,c)
    add(c,a)
  }
  const two = new Map()
  outer: for(let v=0; v<vertices; v++) {
    if(size[v] !== 7) continue
    for(let i=7*v; i<7*v+7; i++) if(size[link[i]] !== 7) continue outer
    const missing = new Set()
    for(let i=7*v; i<7*v+7; i++) {
      const u = link[i]
      for(let j=7*u; j<7*u+7; j++) {
        const w = link[j]
        if(size[w] < 7) missing.add(w)
      }
    }
    two.set(v, [...missing].sort((a,b)=>a-b).map(w => [w,7-size[w]]))
  }
  console.log('Pass', count === 13266 ? 8 : 43, 'centers with two rings', two.size)
  return two
}

const seed = steps.find(s => s.layer === 8)
const initial = gaps(seed)
const final = gaps(steps.at(-1))
assert.equal(initial.size, 878)
assert.equal(final.size, 5371)
for(const k of [0,1]) {
  const select = m => [...m].filter(([,missing]) => missing.length === k)
  assert.deepEqual(select(initial), select(final))
  assert.equal(select(final).length, k === 0 ? 244 : 45)
}
const shortlist = [...final].filter(([v,g]) => v >= seed.vertices && g.length === 2)
assert.equal(shortlist.length, 9)
console.log('New center, then [unfinished vertex, additional incident faces needed] twice')
for(const row of shortlist) console.log(JSON.stringify(row))
