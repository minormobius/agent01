import {piercing,terminalRuns} from '../explore/returns-eleven.js'
import {doubleTurn} from '../explore/returns-four.js'
import {repeats,conflicts,tails,blocked,triples,expansions,grownConflicts} from '../explore/returns-wheel.js'
import {candidates,comparePlacements} from '../explore/returns-pairs.js'
import {joined,unjoined} from '../explore/returns-odd.js'
import {testedRuns,clashes,rejected,additions,outerExample} from '../explore/returns-nine.js'
import {minimumFans} from '../explore/returns-fans.js'
// Run on the Seven source or the release branch. Pure Node, no browser or network.
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {patternScene} from '../explore/paths.js'
import {groups} from '../explore/library.js'

const root=new URL('../explore/',import.meta.url)
const read=url=>readFileSync(new URL(url,root),'utf8')
const routes=Object.values(groups).flat()
assert.equal(routes.length,new Set(routes.map(([url])=>url)).size)
for(const [href] of routes){
 const [path,anchor]=href.split('#')
 const dest=path.endsWith('/')||!path?path+'index.html':path
 const html=read(dest)
 if(anchor&&(!path||path.includes('papers/')))assert.ok(html.includes('id="'+anchor+'"'),href)
}
for(const [path,source] of [['tracks.json','view.json'],['poses.json','poses.json'],['sweep.json','sweep.json'],['patterns.json','patterns.json'],['radii.json','radii.json']]){
 const p=new URL('../papers/p22/'+source,root)
 if(existsSync(p)) assert.equal(read(path),read(p))
}
const [wide,short]=JSON.parse(read('tracks.json'))
const four=JSON.parse(read('sweep.json'))
const three=JSON.parse(read('poses.json'))
for(const [scene,n,pins] of [[wide,81,7],[short,81,29],[three,3,43],[four,121,7]]){
 const {P,active,fixed,T,ids}=scene
 assert.equal(P.length,n)
 assert.equal(T.length,112)
 assert.equal(ids.length,85)
 assert.equal(fixed.length,pins)
 assert.deepEqual(active,wide.active)
 assert.equal(active.length,42)
 assert.deepEqual(ids,wide.ids)
 for(const frame of P){
  assert.equal(frame.length,85)
  for(const i of fixed)assert.deepEqual(frame[i],P[0][i])
  for(const t of T)for(const [k,i] of t.entries()){
   const b=frame[t[(k+1)%3]]
   const d=Math.hypot(...frame[i].map((x,h)=>x-b[h]))/1e12
   assert(Math.abs(d-1)<3e-12)
  }
 }
 for(const [a,b] of n===121?[[0,40],[0,80],[0,120],[40,80],[40,120],[80,120]]:n===3?[[0,1],[0,2],[1,2]]:[[0,80]]){
  const changed=P[a].flatMap((point,i)=>point.some((x,j)=>x!==P[b][i][j])?[i]:[])
  assert.deepEqual(changed,active)
 }
}
const distance=(frame,i)=>Math.hypot(...four.P[frame][i].map((x,h)=>x-four.P[0][i][h]))/1e12
assert(distance(120,39)>.796&&distance(120,0)>.180)
for(const i of four.ids.keys())if(!four.fixed.includes(i)&&!four.active.includes(i)){
 assert(distance(60,i)>0.00003)
 for(const k of [40,80,120])assert.equal(distance(k,i),0)
}
const patterns=JSON.parse(read('patterns.json'))
const reference=patternScene(patterns,0)
const supports=new Set()
assert.equal(patterns.paths.length,9)
assert.equal(patterns.common.length,11)
for(let k=0;k<9;k++){
 const {P,T,active,ids,fixed,returning,extra}=patternScene(patterns,k)
 assert.deepEqual(ids,wide.ids)
 assert.deepEqual(active,wide.active)
 assert.equal(fixed.length,29)
 assert.equal(extra.length,3)
 assert.equal(returning.size,14)
 supports.add([...returning].sort().join('/'))
 for(const mark of [0,40,80,120]){
  assert.deepEqual(P[mark],reference.P[mark])
  for(const i of returning)assert.deepEqual(P[mark][i],P[0][i])
  for(let m=0;m<mark;m+=40)for(const i of active)assert.notDeepEqual(P[mark][i],P[m][i])
 }
 for(const i of returning)assert.notDeepEqual(P[60][i],P[0][i])
 for(const frame of P){
  for(const i of fixed)assert.deepEqual(frame[i],P[0][i])
  for(const f of T)for(const [k,i] of f.entries()){
   const d=Math.hypot(...frame[i].map((x,h)=>x-frame[f[(k+1)%3]][h]))
   assert(Math.abs(d-1)<2e-13)
  }
 }
}
assert.equal(supports.size,9)
const radii=JSON.parse(read('radii.json'))
const difference=(a,b)=>a.map((v,j)=>v-b[j])
const norm=v=>Math.hypot(...v)
function radius(a,b,c){
 const l=difference(b,a),r=difference(c,a)
 const cross=l.map((_,i)=>l[(i+1)%3]*r[(i+2)%3]-r[(i+1)%3]*l[(i+2)%3])
 return norm(l)*norm(r)*norm(difference(b,c))/(2*norm(cross))
}
let comparisons=0
for(const [name,scene] of [['nine',reference],['four',four],['triple',three]]){
 const marks=name==='triple'?[0,1,2]:[0,40,80,120]
 for(const [site,values] of Object.entries(radii[name])){
  const pts=marks.map(m=>scene.P[m][site].map(x=>name==='nine'?x:x/1e12))
  const triples=pts.length===3?[pts]:[3,2,1,0].map(i=>pts.filter((_,k)=>i!==k))
  assert.equal(triples.length,values.length)
  for(const [j,t] of triples.entries()){
   const r=radius(...t)
   assert(Math.abs(r-values[j]/1e6)<.0001, name+' '+site+' '+r+' vs '+values[j]/1e6)
   assert(radii.neighbors[site].length===1?r>1:Math.abs(r-Math.sqrt(.75))>.01)
   comparisons++
  }
 }
}
assert.equal(comparisons,196)
console.log(routes.length+' explorer links, 196 circumradii, 1375 frames, 9 supports, shared marks and unit edges pass.')

const {extend,withClosure}=await import('../explore/rings.js')
const disk=JSON.parse(read('rings.json'))
const original=new URL('../papers/p22/rings.json',root)
if(existsSync(original))assert.equal(read('rings.json'),read(original))
const fifth=extend(reference,disk,5)
assert.equal(fifth.added.size,24)
assert.equal(fifth.ids.length,617)
assert.equal(fifth.active.length,284)
assert.equal(fifth.T.length,847)
const fourth=extend(reference,disk,4)
assert.equal(fourth.T.length,315)
assert.equal(fourth.active.length,108)
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k), scene=k?extend(src,disk,5):fifth
 const {P,T,active}=scene
 for(const [j,frame] of P.entries()){
  assert.deepEqual(frame.slice(0,85),src.P[j])
  if(!k)assert.deepEqual(frame.slice(0,232),fourth.P[j])
  if(j%40===0){
   assert.deepEqual(frame,fifth.P[j])
   for(let m=0;m<j;m+=40){
    const changed=frame.flatMap((p,i)=>norm(difference(p,P[m][i]))>.0001?[i]:[])
    assert.deepEqual(changed,active)
    for(let i=0;i<617;i++)if(!active.includes(i))assert.deepEqual(frame[i],P[m][i])
   }
  }
  for(const [a,b,c] of T){
   for(const [v,w] of [[a,b],[b,c],[c,a]]){
    assert.ok(Math.abs(Math.hypot(frame[v][0]-frame[w][0],frame[v][1]-frame[w][1],frame[v][2]-frame[w][2])-1)<1e-11)
   }
  }
 }
}
console.log('Five rings, 1,089 frames, 847 faces, 284 changes at every pair of marks.')

const rim=JSON.parse(read('rim.json'))
const sourceRim=new URL('../papers/p22/rim.json',root)
if(existsSync(sourceRim))assert.equal(read('rim.json'),read(sourceRim))
const partial=extend(reference,rim,'private')
const shared=extend(reference,rim,'shared')
const refit=extend(reference,rim,'refit')
assert.equal(partial.ids.length,1421)
assert.equal(new Set(partial.ids).size,1421)
assert.equal(partial.T.length,1923)
assert.equal(partial.active.length,665)
assert.equal(partial.added.size,22)
assert.equal(rim.refit.length,20)
assert.equal(shared.ids.length,1002)
assert.equal(refit.ids.length,617)
for(const i of rim.extra)assert.ok(!partial.ids.includes('R'+rim.holes[i][0]))
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k)
 const {P,T,active}=k?extend(src,rim,'private'):partial
 const changedSet=new Set(active)
 for(const [j,frame] of P.entries()){
  assert.deepEqual(frame.slice(0,85),src.P[j])
  if(!k){
   assert.deepEqual(frame.slice(0,1002),shared.P[j])
   assert.deepEqual(frame.slice(0,617),refit.P[j])
  }
  if(j%40===0){
   assert.deepEqual(frame,partial.P[j])
   let tooWide=0
   for(const i of rim.extra){
    const [,a,b,wide]=rim.holes[i]
    assert.equal(norm(difference(frame[a],frame[b]))>Math.sqrt(3),wide)
    if(wide)tooWide++
   }
   assert.equal(tooWide,4)
   for(let m=0;m<j;m+=40){
    for(const [i,p] of frame.entries()){
     if(changedSet.has(i))assert.ok(norm(difference(p,P[m][i]))>.0001)
     else assert.deepEqual(p,P[m][i])
    }
   }
  }
  for(const [a,b,c] of T)for(const [v,w] of [[a,b],[b,c],[c,a]]){
   assert.ok(Math.abs(norm(difference(frame[v],frame[w]))-1)<1e-10)
  }
 }
}
console.log('Partial ring six, 1,089 frames, 1,923 faces, 22 blocked fans at four marks.')

const fans=JSON.parse(read('fans.json'))
const sourceFans=new URL('../papers/p22/fans.json',root)
if(existsSync(sourceFans))assert.equal(read('fans.json'),read(sourceFans))
assert.equal(Object.keys(fans.pairs).length,49)
assert.equal(Object.keys(fans.sets).length,71)
const loadAt=new Map()
let weight=0
for(const [i,guard] of Object.entries(fans.sets)){
 const units=fans.weights[i]??0
 weight+=units
 for(const label of guard){
  assert.ok(label>=617&&rim.ids.includes(label))
  loadAt.set(label,(loadAt.get(label)??0)+units)
 }
 if(!fans.pairs[i])assert.ok(rim.holes[i])
 else{
  const [j,k,a,b]=fans.pairs[i]
  assert.ok(!rim.ids.includes(j)&&!rim.ids.includes(k))
  assert.ok(guard.includes(a)&&guard.includes(b))
 }
}
assert.equal(weight,83)
assert.equal(Math.max(...loadAt.values()),2)
console.log('71 blocked fans, 83 weight units, at least 42 revisions.')
const target=new Set(fans.repair.solution)
assert.equal(target.size,52)
assert.ok([...target].every(k=>k>=617&&rim.ids.includes(k)))
for(const g of Object.values(fans.sets))assert.ok(g.some(k=>target.has(k)))
for(const [i,s] of fans.repair.rules)assert.ok(!target.has(i)||s.some(k=>target.has(k)))
assert.equal(fans.repair.rules.length,27)
console.log('52 highlighted positions meet the 71 sets and 27 implications.')
const trialSet=new Set(JSON.parse(read('trial.json')))
assert.equal(trialSet.size,53)
assert.ok([...trialSet].every(k=>k>=617&&rim.ids.includes(k)))
for(const g of Object.values(fans.sets))assert.ok(g.some(k=>trialSet.has(k)))
for(const [i,s] of fans.repair.rules)assert.ok(!trialSet.has(i)||s.some(k=>trialSet.has(k)))
console.log('53-site trial meets the same inequalities.')

const extension=JSON.parse(read('closure.json')), closed=withClosure(rim,extension)
assert.equal(new Set(closed.ids).size,1455)
assert.equal(new Set(extension.cover).size,84)
assert.ok(extension.cover.every(i=>i>=617&&rim.ids.includes(i)))
assert.equal(extension.T.length,51)
assert.equal(new Set(extension.T.flat().filter(i=>i<617)).size,17)
assert.deepEqual(extension.last.map(m=>m.parent),[429,429,402,402])
import {unitFaces} from './unit-faces.mjs'
for(let k=0;k<9;k++){
 const {P,T,active}=extend(patternScene(patterns,k),closed,'private')
 assert.equal(T.length,1974)
 assert.equal(active.length,688)
 for(const [m,frame] of P.entries()){
  assert.equal(frame.length,1455)
  unitFaces(frame,extension.T)
  if(m%40)continue
  const more=extension.last[m/40]
  assert.ok(more.ids.every(i=>!closed.ids.includes(i)))
  unitFaces(frame.concat(more.P.map(p=>p.map(x=>x/1e14))),more.T)
  for(let i=1421;i<1455;i++)for(let j=0;j<m;j+=40){
   if(active.includes(i))assert.ok(norm(difference(frame[i],P[j][i]))>.0001)
   else assert.deepEqual(frame[i],P[j][i])
  }
 }
}
console.log('17 added fans on nine paths, 688 changes and four separate 18th fans.')

const {regrow}=await import('../explore/rings.js')
const grown=JSON.parse(read('regrown.json')),limits=JSON.parse(read('limits.json'))
assert.equal(new Set(grown.ids).size,1562)
assert.equal(new Set(grown.keep).size,1562)
assert.equal(Object.keys(grown.holes).length,61)
assert.equal(new Set(Object.values(grown.holes).flat()).size,63)
assert.deepEqual(grown.ids.slice(0,1002),Array.from({length:1002},(_,i)=>i))
assert.equal(limits.length,6)
const rimSupports=limits.flatMap(([i,pad,sites])=>{
 assert.ok(pad>0&&sites.includes(i)&&!grown.holes[i])
 assert.equal(grown.T.filter(f=>f.includes(i)).length,7)
 return sites.filter(j=>j>=232)
})
assert.equal(new Set(rimSupports).size,36)
assert.equal(rimSupports.length,36)
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k)
 const {P,T,active}=regrow(src,rim,grown)
 const before=extend(src,rim,'refit')
 assert.equal(T.length,2116)
 assert.equal(active.length,745)
 const moves=new Set(active)
 for(const [m,frame] of P.entries()){
  assert.equal(frame.length,1562)
  assert.deepEqual(frame.slice(0,232),before.P[m].slice(0,232))
  unitFaces(frame,T)
  for(const [,pad,sites] of limits)assert.ok(sites.some(i=>norm(difference(frame[i],before.P[m][i]))>pad/1e6))
  if(m%40===0)for(let i=85;i<frame.length;i++)for(let j=0;j<m;j+=40){
   if(moves.has(i))assert.ok(norm(difference(frame[i],P[j][i]))>.00001)
   else assert.deepEqual(frame[i],P[j][i])
  }
 }
}
console.log('Six reopened stars, 1,562 sites, 2,116 faces on all nine paths.')
const frontier=JSON.parse(read('frontier.json'))
assert.deepEqual(Object.keys(frontier.reasons),Object.keys(grown.holes))
assert.equal(Object.values(frontier.reasons).filter(s=>s==='length').length,12)
const poseD=regrow(reference,rim,grown).P[120]
assert.deepEqual(grown.holes[330],[1421])
unitFaces(poseD.concat([frontier.last.P.map(x=>x/1e14)]),frontier.last.T)
console.log('All 61 marked fan tests indexed, static D addition at R330 checked.')

const pair=JSON.parse(read('paired.json'))
assert.deepEqual(pair.ids,[...grown.ids,1235].sort((a,b)=>a-b))
assert.equal(Object.keys(pair.holes).length,60)
assert.equal(Object.values(pair.holes).flat().length,62)
for(const i of [286,287])assert.equal(pair.T.filter(f=>f.includes(i)).length,7)
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k)
 const {P,T,active}=regrow(src,rim,pair)
 const earlier=regrow(src,rim,grown)
 assert.equal(T.length,2118)
 assert.equal(active.length,746)
 for(const [m,frame] of P.entries()){
  assert.equal(frame.length,1563)
  unitFaces(frame,T)
  assert.deepEqual(frame.slice(0,232),earlier.P[m].slice(0,232))
  assert.deepEqual(frame[534],earlier.P[m][534])
  assert.deepEqual(frame[868],earlier.P[m][868])
  const old=earlier.P[m][grown.ids.indexOf(1409)]
  assert.ok(norm(difference(old,frame[pair.ids.indexOf(1409)]))>.001)
 }
}
console.log('Joint refit, 325 stars, 2,118 faces, all nine motions and 1,089 frames.')

import {detail,proposal,signedGap} from '../explore/wave.js'
const wave=JSON.parse(read('wave.json')),trace=JSON.parse(read('trace.json'))
assert.deepEqual(wave.ids,[...pair.ids,...trace.added].sort((a,b)=>a-b))
assert.equal(trace.added.length,14)
assert.equal(trace.changed.length,104)
assert.equal(new Set(trace.layers.flat()).size,49)
assert.deepEqual(trace.remote.map(row=>row.length),[16,3])
assert.equal(Object.keys(wave.holes).length,47)
assert.equal(Object.values(wave.holes).flat().length,48)
assert.deepEqual(Object.keys(pair.holes).map(Number).filter(i=>!wave.holes[i]),[294,296,328,329,433,508,536,537,538,542,553,567,598])
for(let i=232;i<617;i++)assert.equal(wave.T.filter(t=>t.includes(i)).length,7-(wave.holes[i]?.length+1||0))
const compare=wave.ids.map(i=>pair.ids.indexOf(i))
const moved=new Set(trace.changed)
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),earlier=regrow(src,rim,pair)
 const {P,T,active}=regrow(src,rim,wave)
 assert.equal(T.length,2145)
 assert.equal(active.length,763)
 for(const [m,frame] of P.entries()){
  assert.equal(frame.length,1577)
  unitFaces(frame,T)
  for(const [i,old] of compare.entries())if(old>=0){
   const d=norm(difference(frame[i],earlier.P[m][old]))
   assert.ok(moved.has(wave.ids[i])?d>.001:d<1e-10)
  }
  const model={P:frame,stable:P[60]}
  for(const mode of ['long','short','gate'])for(const old of [true,false]){
   const sheet=detail(model,earlier,wave,pair,m,mode,old)
   unitFaces(sheet.P,sheet.T)
  }
  const tip=proposal(frame)[2],d=signedGap(frame,tip)
  assert.ok(Number.isFinite(d))
  if(m!==71)assert.equal(d>0,m<71)
 }
}
console.log('Wave, 338 stars, 104 changes, two crossings and the R297 release on all nine paths.')
const lever=JSON.parse(read('lever.json'))
assert.deepEqual(lever.ids,[...wave.ids,1280].sort((a,b)=>a-b))
assert.deepEqual(Object.keys(lever.holes),Object.keys(wave.holes).filter(i=>i!=='297'))
assert.equal(Object.values(lever.holes).flat().length,47)
assert.equal(lever.T.filter(t=>t.includes(297)).length,7)
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),earlier=regrow(src,rim,wave)
 const {P,T,active}=regrow(src,rim,lever)
 assert.equal(T.length,2147)
 assert.equal(active.length,763)
 for(const [m,frame] of P.entries()){
  assert.equal(frame.length,1578)
  unitFaces(frame,T)
  for(let i=0;i<617;i++)if(i!==495)assert.ok(norm(difference(frame[i],earlier.P[m][i]))<1e-10)
  assert.ok(norm(difference(frame[495],earlier.P[m][495]))>.8)
  const sheet=detail({P:frame,stable:P[60]},null,lever,pair,m,'gate',false)
  assert.ok(sheet.T.every(f=>T.some(g=>g.every(i=>f.includes(i)))))
 }
}
console.log('R495 reflection, 339 stars and 2,147 faces on all nine paths.')
const twins=JSON.parse(read('twins.json'))
assert.deepEqual(twins.ids,[...lever.ids,1117,1465].sort((a,b)=>a-b))
assert.deepEqual(Object.keys(twins.holes),Object.keys(lever.holes).filter(i=>i!=='422'&&i!=='555'))
assert.equal(Object.values(twins.holes).flat().length,45)
for(const i of [422,555])assert.equal(twins.T.filter(t=>t.includes(i)).length,7)
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),earlier=regrow(src,rim,lever)
 const {P,T,active}=regrow(src,rim,twins)
 assert.equal(T.length,2151)
 assert.equal(active.length,764)
 for(const [m,frame] of P.entries()){
  assert.equal(frame.length,1580)
  unitFaces(frame,T)
  for(let i=0;i<617;i++){
   const d=norm(difference(frame[i],earlier.P[m][i]))
   assert.ok(i===422||i===555?d>.009:d<1e-10)
  }
 }
}
console.log('Reflections at 422 and 555, 341 stars and 2,151 faces on all nine paths.')

import {legal,changePatch,chooseSheet} from '../explore/mix.js'
const catalogue=JSON.parse(read('catalogue.json')),mix=JSON.parse(read('mix.json'))
const fullMix=catalogue.groups.map(g=>g.variants.length-1),none=fullMix.map(()=>0)
assert.equal(fullMix.length,21)
assert.equal(Object.values(catalogue.counts).reduce((a,b)=>a+b),4423680)
const patchSheet=v=>chooseSheet(catalogue,v,mix,twins)
assert.deepEqual(patchSheet(fullMix),mix)
const oldMix=patchSheet(none)
for(const key of ['keep','ids','T','holes'])assert.deepEqual(oldMix[key],twins[key])
for(const [[i,k],[j,l]] of catalogue.conflicts){
 const bad=none.slice()
 bad[i]=k
 assert.throws(()=>patchSheet(bad))
 assert.notEqual(changePatch(catalogue,none,i,k)[j],l)
 assert.notEqual(changePatch(catalogue,fullMix,j,l)[i],k)
}
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k)
 const levels=fullMix.reduce((a,m,i)=>changePatch(catalogue,a,i,(i*7+k)%(m+1)),none)
 assert.ok(legal(catalogue,levels))
 const composite=patchSheet(levels)
 const stars=341+levels.reduce((s,p,i)=>s+catalogue.groups[i].gains[p].length,0)
 assert.equal(Object.keys(composite.holes).length,385-stars)
 const {P,T,active}=regrow(src,rim,mix)
 const edited=regrow(src,rim,composite)
 assert.equal(T.length,2206)
 assert.equal(active.length,809)
 assert.equal(Object.values(mix.holes).flat().length,17)
 for(const [m,frame] of P.entries()){
  assert.equal(frame.length,1608)
  unitFaces(frame,T)
  unitFaces(edited.P[m],edited.T)
  assert.deepEqual(edited.P[m].slice(0,232),frame.slice(0,232))
 }
}
console.log('21 patches, three conflicts, 368 stars and 2,206 faces checked on nine paths.')

// The intervening repairs from R326 through the six tips run in waves.selftest.mjs.
import {frontierSheet,parents as frontierRoots,tipTrial} from '../explore/frontier.js'
const lastFit=JSON.parse(read('frontier-fit.json'))
assert.deepEqual(lastFit.holes,{565:[1490]})
for(let mask=0;mask<32;mask++){
 const sheet=frontierSheet(lastFit,mask)
 const n=mask.toString(2).split('1').length-1
 assert.equal(sheet.ids.length,1619+n)
 assert.equal(sheet.T.length,2228+2*n)
 assert.equal(Object.keys(sheet.holes).length,6-n)
 for(const [i,v] of frontierRoots.entries()){
  assert.equal(sheet.T.filter(t=>t.includes(v)).length,mask&(1<<i)?7:5)
 }
 assert.equal(sheet.T.filter(t=>t.includes(565)).length,5)
}
function strictPiercing(p,q,a,b,c){
 const det=(a,b,c,d)=>{
  const u=difference(b,a),v=difference(c,a),w=difference(d,a)
  return u.reduce((s,x,i)=>s+x*(v[(i+1)%3]*w[(i+2)%3]-v[(i+2)%3]*w[(i+1)%3]),0)
 }
 assert.ok(det(a,b,c,p)*det(a,b,c,q)<0)
 const side=det(p,q,a,b)
 assert.ok(side*det(p,q,b,c)>0&&side*det(p,q,c,a)>0)
}
for(let k=0;k<9;k++){
 const {P,T,active}=regrow(patternScene(patterns,k),rim,lastFit)
 assert.equal(active.length,816)
 for(const frame of P){
  unitFaces(frame,T)
  for(const side of [1,-1]){
   const trial=tipTrial(lastFit,{P:frame},side)
   unitFaces(trial.P,trial.T)
   const points=trial.T.flat().map(i=>trial.P[i])
   strictPiercing(...points.slice(1))
  }
 }
}
console.log('384 stars, all 32 tip subsets and both R565 crossings on all nine paths.')
import {doubleFold} from '../explore/frontier.js'
for(let k=0;k<9;k++){
 const fit=regrow(patternScene(patterns,k),rim,lastFit)
 for(const [m,root] of [[80,566],[100,534],[120,566]]){
  const frame={P:fit.P[m]}
  const a=doubleFold(lastFit,frame,534),b=doubleFold(lastFit,frame,566)
  for(const part of [a,b]){
   assert.equal(part.surface.T.length,3)
   for(const t of part.surface.T)assert.ok(fit.T.some(face=>face.every(i=>t.includes(i))))
  }
  assert.equal(a.size<b.size?534:566,root)
 }
}
console.log('Double folds exchange the lead twice between C and D on all nine paths.')
for(const [root,tip] of [[566,1494],[567,1496]]){
 const variant=JSON.parse(read('open'+root+'-fit.json'))
 assert.deepEqual(variant.holes,{[root]:[tip]})
 for(const v of [565,566,567]){
  assert.equal(variant.T.filter(t=>t.includes(v)).length,v===root?5:7)
 }
 for(let k=0;k<9;k++){
  const {P,T,active}=regrow(patternScene(patterns,k),rim,variant)
  assert.equal(active.length,816)
  assert.equal(T.length,2238)
  for(const frame of P){
   unitFaces(frame,T)
   for(const side of [1,-1]){
    const trial=tipTrial(variant,{P:frame},side,root)
    unitFaces(trial.P,trial.T)
    strictPiercing(...trial.T.flat().slice(1).map(i=>trial.P[i]))
    if(side===1)assert.ok(trial.T[1].includes(212))
   }
  }
 }
}
console.log('Three separate 384-star fits. Both branches blocked at each gap.')

import {accordion,crossingExample,releaseExample} from '../explore/accordion.js'
for(let path=0;path<9;path++){
 const fit=regrow(patternScene(patterns,path),rim,lastFit)
 for(const time of [0,23,40,66,80,100,120]){
  const original=fit.P[time]
  for(const root of [534,566]){
   for(const exp of [0,1,4,8,16]){
    const t=2**(-exp)
    const sites=exp>=4&&root===566?[0,921,1494]:[0]
    for(const site of sites){
     const v=accordion(lastFit,original,root,t,site)
     const triangles=[...v.fold,...v.back,...v.join,...v.extra]
     unitFaces(v.x,triangles)
     if(exp===0)for(const [k,y] of Object.entries(v.x)){
      assert.ok(norm(difference(y,original[lastFit.ids.indexOf(Number(k))]))<1e-9)
     }
     assert.ok(v.chords.every(h=>h>v.bound&&h<.1*t))
     if(site){
      assert.equal(triangles.filter(f=>f.includes(site)).length,7)
      assert.equal(v.extra.length,site===921?4:5)
      assert.equal(v.bound,t/6250)
     }
    }
   }
  }
  for(const right of [false,true])for(const turn of [3,5.5,9,11]){
   const {x,face,edge,t,weights}=crossingExample(lastFit,original,right,turn)
   unitFaces(x,[[1494,1493,2421],[1494,2421,3922],[1494,3922,3923],[1494,3923,2422],[1494,2422,921]])
   assert.ok(t>0 && t<1 && Math.min(...weights)>0)
   for(let i=0;i<3;i++){
    const p=(1-t)*x[edge[0]][i]+t*x[edge[1]][i]
    const q=face.reduce((s,v,j)=>s+weights[j]*x[v][i],0)
    assert.ok(Math.abs(p-q)<1e-10)
   }
  }
  const u=accordion(lastFit,original,566,1/16,1494)
  const v=accordion(lastFit,original,566,1/16,921)
  assert.ok(norm(difference(u.x[2422],v.x[2422]))>.9)
  assert.throws(()=>accordion(lastFit,original,566,1/8,921),RangeError)
 }
}
console.log('Both shrinking folds and both seven-face extensions agree with their unit constraints on all nine paths.')
const exchange567=JSON.parse(read('open567-fit.json'))
for(let path=0;path<9;path++){
 const fit=regrow(patternScene(patterns,path),rim,exchange567)
 for(const frame of fit.P){
  for(const [drop,n] of [[348,382],[596,381],[219,380],[223,380]]){
   const {x,edge,face,weights,t,gaps}=releaseExample(exchange567,frame,drop)
   assert.equal(385-gaps.length,n)
   assert.ok(edge.includes(drop)&&weights.every(w=>w>0)&&t>0&&t<1)
   unitFaces(x,[[921,1494,2422],[921,2422,3924],[921,3924,2423],[921,2423,1495]])
   for(let i=0;i<3;i++){
    const p=face.reduce((v,j,k)=>v+x[j][i]*weights[k],0)
    assert.ok(Math.abs(p-(1-t)*x[edge[0]][i]-t*x[edge[1]][i])<1e-9)
   }
  }
 }
}
console.log('All four removals complete R921. Restoring each removed edge pierces a new face.')

// Round-trip the mobile growth record independently of the Python checker.
import {decode as decodeReach} from '../explore/reach-mesh.js'
{
 const b=readFileSync(new URL('reach.bin',root)),stats=JSON.parse(read('reach.json'))
 const {steps,xyz,faces,degree}=decodeReach(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),stats)
 assert.deepEqual(steps.map(s=>s.layer),Array.from({length:37},(_,i)=>i+7))
 assert.equal(degree.length,808242)
 assert.equal(faces.length,3*1048304)
 assert.equal(degree.filter(n=>n===7).length,240064)
 assert.ok(degree.every(n=>n>0&&n<=7))
 const end=steps.at(-1)
 assert.deepEqual([end.arcs,end.longest,end.next],[9257,26,36857])
 let interior=0
 for(let i=0;i<faces.length;i+=3){
  if(degree[faces[i]]+degree[faces[i+1]]+degree[faces[i+2]]===21)interior++
  for(let j=0;j<3;j++){
   const a=3*faces[i+j],b=3*faces[i+(j+1)%3]
   const sq=(xyz[a]-xyz[b])**2+(xyz[a+1]-xyz[b+1])**2+(xyz[a+2]-xyz[b+2])**2
   assert.ok(sq>=698**2&&sq<=702**2)
  }
 }
 assert.equal(interior,152240)
}

import {screwScene} from '../explore/screw-scene.js'
for(const [site,width,facesPerStep,stars] of [[0,3,29,8],[1,4,76,21],[2,4,76,21],[2,5,137,36]]){
 for(const flip of [false,true]){
  const s=screwScene(site,72,width,flip)
  const shown=flip && !(site===2&&width===4)
  assert.equal(s.colors.filter(c=>c[1]===87).length,shown?72:0)
  assert.equal(s.faces.length,72*facesPerStep)
  assert.equal(s.colors.length,s.faces.length)
  assert.equal(s.stars,stars)
  for(const f of s.faces){
    for(let j=0;j<3;j++){
      const a=s.points[f[j]],b=s.points[f[(j+1)%3]]
      assert.ok(Math.abs(Math.hypot(...a.map((x,k)=>x-b[k]))-1)<1e-12)
    }
  }
 }
}
console.log('Three screw fits, repeated edges and fifth-band star counts pass.')

import {drawStrip,phase,sample,steps} from '../explore/pulse-scene.js'
{
 const bits=Array.from({length:steps},(_,i)=>i%5===1)
 assert.ok(sample(.5).value>0&&sample(.7).value<0)
 for(const mode of ['pulse','front','bits']){
  for(let j=-140;j<=200;j++){
   const prev=Array.from({length:steps},(_,i)=>phase(i,j/20,mode,bits))
   assert.ok(prev.every((v,i)=>v>=0&&v<=1&&(i<3||prev[i-3]-v<=.200000000001)))
  }
  const values=Array.from({length:steps},(_,i)=>phase(i,1.4,mode,bits))
  for(const view of ['true','spread','patch']){
   const {points,faces,colors}=drawStrip(values,view)
   assert.equal(faces.length,steps*(view==='patch'?6:146))
   assert.equal(colors.length,faces.length)
   for(const f of faces)for(let i=0;i<3;i++){
    const a=points[f[i]],b=points[f[(i+1)%3]]
    assert.ok(Math.abs(Math.hypot(...a.map((v,k)=>v-b[k]))-1)<1e-11)
   }
  }
 }
 console.log('Pulse, front and binary schedules pass. Sampled unit edges pass in all three views.')
}

import {sites as gapSites,gapScene,target as gapTarget} from '../explore/gaps-scene.js'
{
 assert.equal(gapSites.length,16)
 for(const site of gapSites)for(const root of [0,1]){
  for(const [view,count] of [['star',8],['pair',2],['strip',501]]){
   const s=gapScene(site,root,view)
   assert.equal(s.faces.length,count)
   assert.equal(s.colors.length,count)
   for(const f of s.faces)for(let i=0;i<3;i++){
    const a=s.points[f[i]],b=s.points[f[(i+1)%3]]
    assert.ok(Math.abs(Math.hypot(...a.map((v,k)=>v-b[k]))-1)<1e-11)
   }
   if(view==='strip')continue
   const [x,y]=gapTarget(s,360,280,1.25,-1,.94)
   assert.ok(x>0&&x<360&&y>0&&y<280)
   if(view==='pair'){
    // In an equilateral triangle, barycentric coordinates follow from the Gram matrix.
    const bary=s.faces.map(f=>{
     const [a,b,c]=f.map(i=>s.points[i])
     const proj=p=>a.reduce((sum,v,k)=>sum+(s.marker[k]-v)*(p[k]-v),0)
     const u=(4*proj(b)-2*proj(c))/3,v=(4*proj(c)-2*proj(b))/3
     const z=1-u-v
     assert.ok(a.every((t,k)=>Math.abs(z*t+u*b[k]+v*c[k]-s.marker[k])<1e-11))
     return Math.min(u,v,z)
    })
    assert.ok(Math.abs(Math.min(...bary))<1e-11&&Math.max(...bary)>1e-7)
   }
  }
 }
 console.log('Sixteen gaps, 32 displayed piercings and 501 strip faces pass.')
}

import {depth as stackDepth} from '../explore/gaps-stack.js'
assert.deepEqual(stackDepth(20),{faces:1601782875n,layers:15740n})
assert.deepEqual(stackDepth(30),{faces:24230169656000n,layers:105821154n})

import {star as layerStar,bounds as layerBounds} from '../explore/layers-scene.js'
{
 for(const n of [4,6])for(const t of [.00002,.002,.0024]){
  const s=layerStar(n,t)
  assert.equal(s.faces.length,7)
  const count=s.faces.filter((f,i)=>{
   const u=f.map(j=>s.points[j])
   let inside=true
   const det=([x,,z],[X,,Z])=>x*Z-X*z
   const sign=Math.sign(det(u[1],u[2]))
   for(let j=0;j<3;j++){
    const a=u[j],b=u[(j+1)%3],d=b.map((x,k)=>x-a[k])
    assert.ok(Math.abs(Math.hypot(...d)-1)<1e-12)
    const p=[.5-a[0],0,-a[2]]
    if(sign*det(d,p)<=Math.hypot(d[0],d[2])/64)inside=false
   }
   if(inside){
    const a=u[1],b=u[2],z=s.section[i].height
    assert.ok(Math.abs(z*det(a,b)-.5*(a[1]*b[2]-b[1]*a[2]))<1e-12)
   }
   return inside
  }).length
  assert.equal(count,n)
  const heights=s.section.map(p=>p.height)
  assert.ok(heights.every((x,i)=>!i||x>heights[i-1]))
  assert.equal(heights.at(-1)-heights[0]<=1/256,n===4)
 }
 assert.deepEqual(layerBounds(30),{layers:105821154n,upper:21807152690400n,thin:16961118759200n,cap:403n,peak:6890n,parts:18n,breaks:247224n})
 assert.equal(layerBounds(26).breaks,0n)
 assert.equal(layerBounds(27).breaks,6344n)
 console.log('Sharp layer examples, their disk coverage and path counts pass.')
}

import {folded as contactFold,mapPatch as contactMap,arc as contactArc,template as contactTemplate} from '../explore/contact-scene.js'
{
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
 const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
 const edges=t=>t.map((a,i)=>difference(t[(i+1)%3],a))
 const normal=t=>cross(...edges(t))
 const apart=(a,b)=>{
  const axes=[normal(a),normal(b),...edges(a).flatMap(u=>edges(b).map(v=>cross(u,v)))]
  return axes.some(n=>{
   const x=a.map(v=>dot(n,v)),y=b.map(v=>dot(n,v))
   return Math.min(...x)>Math.max(...y)+1e-12||Math.min(...y)>Math.max(...x)+1e-12
  })
 }
 for(const pair of [false,true]){
  const {faces,p,spines}=contactMap(pair)
  assert.equal(faces.length,pair?102:106)
  for(const key of ['L0','R0','W0','W-2']){
   assert.equal(faces.filter(([f])=>f.includes(key)).length,pair&&key.startsWith('W')?5:7)
  }
  assert.equal(spines.length,28)
  const c=Math.cos(2*Math.PI/7)
  for(const [f] of faces)for(const [k,a] of f.entries()){
   const b=f[(k+1)%3],[x,y,z]=p[a],[u,v,w]=p[b]
   assert.ok(Math.abs(x*u-y*v-z*w-c/(1-c))<1e-8)
   assert.ok(contactArc(p,a,b).every(q=>Math.hypot(...q)<1))
  }
 }
 const scene=contactFold(false,0)
 assert.equal(scene.faces.length,22)
 unitFaces(scene.points,scene.faces)
 for(let i=0;i<=30;i++){
  const {points,faces}=contactFold(true,i/1000)
  assert.equal(faces.length,36)
  unitFaces(points,faces)
  if(!i)continue
  const a=contactTemplate(),b=contactTemplate(i/1000),base=faces.slice(0,18)
  for(const f of base){
   const first=f.map(k=>a[k]),n=normal(first)
   assert.ok(f.every(k=>dot(n,difference(b[k],a[k]))>0))
   for(const g of base)assert.ok(apart(first,g.map(k=>b[k])))
  }
 }
 console.log('Both contact maps and all 30 nonzero positions of the two folded templates pass.')
}
import {smaller,others} from '../explore/contact-scene.js'
{
 const sites=[...smaller,...others],{p}=contactMap(false)
 assert.equal(smaller.length,22)
 assert.equal(others.length,8)
 assert.equal(new Set(sites).size,30)
 assert.ok(sites.every(k=>p[k]))
}
import {independent,proofSites,hingeWindow} from '../explore/contact-scene.js'
import {capacity,stackShare} from '../explore/contact-count.js'
{
 const {faces,p}=contactMap(false)
 assert.equal(proofSites.size,30)
 assert.ok([...proofSites].every(k=>p[k]))
 assert.equal(faces.filter(([f])=>f.every(k=>proofSites.has(k))).length,36)
 for(const side of ['L','R'])for(const i of [-4,-2,0])for(const up of [true,false]){
  const {sites,steps,active,tip}=hingeWindow(side,i,up)
  assert.ok(sites.every(k=>proofSites.has(k)))
  assert.ok(smaller.includes(tip))
  assert.equal(tip,side+(up?i:i+4))
  assert.equal(steps[active][up?0:1],tip)
  for(const [a,b] of steps)assert.equal(+b.slice(1)-Number(a.slice(1)),3)
 }
 assert.equal(capacity,483183820800000000n)
 assert.equal(stackShare(65).upper,100)
 assert.ok(stackShare(66).upper<68)
 assert.equal(stackShare(70).peak,28396325051293168733n)
 assert.equal(stackShare(80).peak,287765750118329943833943n)
 assert.equal(stackShare(80).upper,.000168)
 console.log('30 vertices, 36 faces, 12 hinge windows and thin-stack bounds pass.')
}
import {familyCapacity,flapCapacity} from '../explore/contact-count.js'
{
 assert.equal(familyCapacity,809238528000000000000000000000000000000n)
 assert.equal(stackShare(118,'family').upper,100)
 assert.ok(stackShare(119,'family').upper<65)
 assert.ok(stackShare(120,'family').upper<26)
 assert.equal(stackShare(125,'family').peak,485810220633392089960557742447145909197283n)
 assert.equal(stackShare(125,'family').upper,.166576)
}

{
 assert.equal(flapCapacity,37748736n*10n**67n)
 assert.equal(stackShare(205,'free').upper,100)
 assert.ok(stackShare(206,'free').upper<49)
 assert.equal(stackShare(210,'free').upper,1.092609)
 for(let m=0;m<81;m++){
  const v=[0,1,2,3].map(i=>[.875,1.05,1.875][Math.floor(m/3**i)%3])
  const {points,faces,colors}=independent(v)
  assert.equal(points.length,18)
  assert.equal(faces.length,24)
  assert.equal(colors.length,24)
  unitFaces(points,faces)
  for(const [i,j] of [[5,16],[11,17]])assert.equal(Math.hypot(...points[i].map((x,k)=>x-points[j][k]))<1e-8,v[i===5?0:1]===v[i===5?2:3])
  if(m===40){
   const base=contactFold(false,0)
   for(const [i,p] of base.points.entries())assert.ok(Math.hypot(...p.map((x,k)=>x-points[i][k]))<1e-10)
  }
 }
 console.log('Four independent flaps, 81 combinations, 24 faces and three core packing bounds pass.')
}
import {flapAngle} from '../explore/contact-scene.js'
{
 assert.ok(Math.abs(flapAngle(1.875,'original')-flapAngle(.875,'bridge'))<1e-12)
 assert.ok(Math.abs(flapAngle(1.875,'bridge')-flapAngle(.875,'upper'))<1e-12)
 assert.equal(flapAngle(1.875,'upper'),Math.PI)
 for(const mode of ['bridge','upper'])for(let k=0;k<81;k++){
  const values=[0,1,2,3].map(j=>[.875,1.375,1.875][Math.floor(k/3**j)%3])
  const {points,faces}=independent(values,mode)
  unitFaces(points,faces)
 }
 assert.equal(stackShare(212,'combined').upper,100)
 assert.ok(stackShare(213,'combined').upper<49)
 assert.equal(stackShare(220,'combined').upper,.06378)
 console.log('Bridge and upper angles, 162 settings, joins, half-turn and combined stack count pass.')
}

import {mixedCapacity} from '../explore/contact-count.js'
{
 assert.equal(mixedCapacity,48922361856n*10n**77n)
 assert.equal(stackShare(237,'mixed').upper,100)
 assert.equal(stackShare(238,'mixed').upper,40.81642)
 assert.equal(stackShare(245,'mixed').upper,.052818)
 const lo=2*Math.atan(.875),mid=2*Math.atan(31/16)
 const cutoff=.875+(mid-lo)/(Math.PI-lo)
 assert.equal(flapAngle(.875,'mixed'),lo)
 assert.ok(Math.abs(flapAngle(cutoff,'mixed')-mid)<1e-12)
 assert.equal(flapAngle(1.875,'mixed'),Math.PI)
 for(let k=0;k<81;k++){
  const values=[0,1,2,3].map(j=>[.875,cutoff,1.875][Math.floor(k/3**j)%3])
  const {points,faces}=independent(values,'mixed')
  unitFaces(points,faces)
 }
 console.log('Mixed flaps, 81 endpoint and cutoff settings and the radius 238 transition pass.')
}

import {shiftedSlice} from '../explore/contact-scene.js'
{
 const {points,faces}=independent([],'shifted')
 unitFaces(points,faces)
 const mid=points[1].map((x,k)=>(x+points[2][k])/2)
 for(const [j,i] of [5,16].entries()){
  const {run,rise,height}=shiftedSlice(.1)[j]
  const v=points[i].map((x,k)=>x-mid[k])
  const c=points[0].map((x,k)=>x-mid[k])
  assert.ok(Math.abs(run+v.reduce((s,x,k)=>s+x*c[k],0)/Math.sqrt(.75))<1e-10)
  assert.ok(Math.abs(Math.hypot(run,rise)-Math.sqrt(.75))<1e-10)
  assert.ok(j===0?height>.33:height<.08)
 }
 assert.equal(stackShare(135,'shifted').upper,100)
 assert.equal(stackShare(136,'shifted').upper,47.380064)
 assert.equal(stackShare(145,'shifted').upper,.009939)
 console.log('Shifted center, both section slopes and the three-copy bound pass.')
}

import {section as exitOrder,fan as quotientFan,returnBound} from '../explore/returns-scene.js'
{
 for(let w=1;w<=20;w++)for(let a=0;a<=90;a++){
  const {lines,cross}=exitOrder(a,w)
  assert.equal(!!cross,a>=w)
  for(const [i,{start,end}] of lines.entries()){
   for(const [x,y] of [start,end])assert.ok(Math.abs(Math.hypot(x-260,y-194)-164)<1e-10)
   if(i>0)assert.ok(start[1]<lines[i-1].start[1])
   if(cross&&(i===1||i===2)){
    const t=(cross[0]-start[0])/(end[0]-start[0])
    assert.ok(t>0&&t<=1&&Math.abs(start[1]+t*(end[1]-start[1])-cross[1])<1e-10)
   }
  }
 }
 for(const on of [true,false]){
  assert.equal(quotientFan(false,on).length,7)
  assert.equal(quotientFan(true,on).length,on?5:7)
 }
 for(const [m,b,first,ppm] of [[250,76,75,67],[100,214,76,189],[50,529,77,466],[25,2000,79,1761]]){
  assert.equal(returnBound(85,m).perClass,BigInt(b))
  assert.equal(returnBound(85,m).ppm,ppm)
  assert.equal(returnBound(first-1,m).ppm,1000000)
  assert.ok(returnBound(first,m).ppm<1000000)
 }
 console.log('Return order, 1,820 sections, five- and seven-stars and four layer bounds pass.')
}

import {liftedPaths} from '../explore/returns-scene.js'
{
 for(let n=1;n<=9;n++){
  const {spine,paths:[p,q]}=liftedPaths(n)
  assert.deepEqual(p[0],spine[4])
  assert.deepEqual(q[0],spine[7])
  assert.equal(p.length,n+1)
  assert.equal(q.length,n+1)
  for(let j=1;j<=n;j++)assert.ok(p[j][1]<181&&q[j][1]>221)
  assert.deepEqual(p[n].map((v,i)=>(v+q[n][i])/2),[260,201])
  assert.deepEqual(spine[5].map((v,i)=>(v+spine[6][i])/2),[260,201])
 }
 console.log('Both lifts leave on opposite sides at all nine path lengths.')
}

import {rimRun,nineRun,rearrange,offLineShare,groups as rimGroups,spread} from '../explore/returns-scene.js'
{
 for(let pick=1;pick<=7;pick++)for(const blocks of [false,true]){
  const {between,lost,target}=rearrange(blocks,pick)
  assert.equal(new Set(target).size,8)
  assert.equal(lost,blocks?1:7)
  assert.equal(between===0,blocks&&pick!==4)
 }
 let previous=1
 for(let value=1;value<=100;value++){
  const {share,oneCorner,twoStep,adjacent}=offLineShare(value/100)
  assert.ok(adjacent>share&&adjacent<.5)
  assert.ok(twoStep>0&&twoStep<oneCorner&&oneCorner<share&&share<previous)
  previous=share
 }
 assert.equal(Math.floor(offLineShare(.25).twoStep*10000),1017)
 assert.equal(Math.floor(offLineShare(.25).oneCorner*10000),2332)
 assert.equal(Math.floor(offLineShare(.25).share*10000),2843)
 assert.equal(Math.floor(offLineShare(.25).adjacent*10000),4101)
 assert.equal(Math.floor(offLineShare(1).adjacent*10000),2814)
 for(let size=2;size<=6;size++)for(const first of ['W','E']){
  const {tips,cuts,lo,hi}=rimRun(size,first)
  assert.equal(tips.length,size)
  assert.equal(tips[0],first)
  for(let j=0;j<size;j++)assert.equal(cuts[j+1]-cuts[j],tips[j]==='W'?2:3)
  const expected=first==='W'?[0,8,11,11,11]:[0,0,11,14,11]
  assert.equal(lo===-1?0:hi-lo+1,expected[size-2])
  assert.equal(lo<0,hi<0)
  assert.ok(hi<=cuts.at(-1))
 }
 const runs=['E4','E1','W7'].map(nineRun)
 assert.deepEqual(runs.map(a=>a.join(' ')),[
  'W2 E4 W4 E6 W6 E8 W8','W8 E1 W1 E3 W3 E5 W5','E7 W7 E0 W0 E2'
 ])
 assert.equal(new Set(runs.flatMap(a=>a.slice(1,-1))).size,13)
 for(const period of [3,9]){
  const rows=rimGroups[period]
  let count=0
  function check(choices){
   if(choices.length<rows.length){
    rows[choices.length].positions.forEach((_,i)=>check([...choices,i]))
    return
   }
   const {centers,length,gaps,off,total}=spread(period,choices)
   assert.deepEqual(gaps,period===3?[12]:[7,7,5,5])
   assert.deepEqual([off,total],period===3?[7,10]:[25,34])
   const sites=centers.flatMap(i=>[-2,-1,0,1,2].map(j=>(i+j+length)%length))
   assert.equal(new Set(sites).size,5*rows.length)
   count++
  }
  check([])
  assert.equal(count,period===3?4:1024)
 }
 assert.deepEqual(minimumFans[3].flatMap(r=>r.sites),[8,9,10])
 assert.deepEqual(minimumFans[9].flatMap(r=>r.sites),[13,14,15,18,19,20,28,29,30,33,34,35,45,46,47,48])
 assert.deepEqual(outerExample.map(r=>r.ids.length),[10,8,1,1,1,1,1])
 const count=outerExample.reduce((n,r)=>n+r.ids.length,0)
 assert.equal((13+count)/(22+count),4/5)
 for(const [j,row] of outerExample.entries()){
  assert.equal(row.ring,j+2)
  assert.equal(row.ids.length,row.x.length)
  if(j)assert.ok(row.parents.flat().every(p=>outerExample[j-1].ids.includes(p)))
 }
 for(const [pattern,sizes] of [[joined,[13,9,4]],[unjoined,[13,13]]]){
  assert.deepEqual(pattern.map(r=>r.ids.length),sizes)
  assert.equal((13+sizes.reduce((a,b)=>a+b))/(22+26),13/16)
  for(const [j,r] of pattern.entries()){
   assert.equal(r.ring,2+j)
   assert.equal(r.ids.length,r.x.length)
   assert.equal(new Set(r.ids).size,r.ids.length)
   if(j){
    assert.equal(r.parents.length,r.ids.length)
    assert.ok(r.parents.flat().every(i=>pattern[j-1].ids.includes(i)))
   }
  }
 }
 assert.deepEqual(Object.keys(candidates),['A00','A01','A10','A11','B0','B1','C0','C1','D0','D1','E0','E1','F'])
 for(const [name,rows] of Object.entries(candidates)){
  const sizes=name[0]==='A'?[16,6,8]:name==='F'?[14,16]:[17,9,4]
  assert.deepEqual(rows.map(r=>r.ids.length),sizes)
  assert.equal((13+sizes.reduce((a,b)=>a+b))/(22+30),43/52)
  for(const [j,row] of rows.entries()){
   assert.equal(row.ring,j+2)
   assert.equal(row.ids.length,row.x.length)
   assert.equal(new Set(row.ids).size,row.ids.length)
   assert.ok(row.x.every((x,k)=>x>=40&&x<=357&&(!k||x-row.x[k-1]>=15)))
   if(j){
    assert.equal(row.parents.length,row.ids.length)
    assert.ok(row.parents.flat().every(p=>rows[j-1].ids.includes(p)))
   }
  }
 }
 console.log('Thirteen 30-site blocks, 43/52 and all displayed parent references pass.')
 const pairs=[0,0,0,0,0]
 for(const [a,rows] of Object.entries(candidates))for(const [b,others] of Object.entries(candidates)){
  const {ring,sites,note}=comparePlacements(a,b)
  assert.deepEqual(comparePlacements(a,b),comparePlacements(b,a))
  assert.ok(note.length)
  if(a===b)continue
  const [s,t]=[rows[ring-2].ids,others[ring-2].ids]
  if(ring===2)assert.ok([44,49].some(i=>s.includes(i)!==t.includes(i)))
  if(ring===3){
   const j=sites[0]===114?44:49
   assert.ok(rows[0].ids.includes(j)&&others[0].ids.includes(j))
   assert.deepEqual([s,t].map(u=>sites.filter(i=>u.includes(i)).length),[3,3])
  }
  if(ring===4){
   assert.ok(s.includes(sites[3])&&t.includes(sites[3]))
   assert.ok(s.includes(sites[2])!==t.includes(sites[2]))
  }
  if(a<b)pairs[ring]++
 }
 assert.deepEqual(pairs.slice(2),[60,8,10])
 console.log('All 78 placement conflicts and 13 self-comparisons pass.')
 assert.equal(Object.keys(repeats).length,36)
 const seenRepeats=new Set()
 for(const [key,rows] of Object.entries(repeats)){
  const sizes=rows.map(r=>r.ids.length)
  assert.equal(sizes.reduce((a,b)=>a+b),34)
  assert.equal(rows.length,key.startsWith('W18')?2:/^W(0[6-9]|1[0-3])/.test(key)?4:3)
  assert.deepEqual(sizes,repeats[key.slice(0,3)].map(r=>r.ids.length))
  seenRepeats.add(rows.map(r=>r.ids.join(',')).join('/'))
  for(const [j,row] of rows.entries()){
   assert.equal(row.ring,j+2)
   assert.equal(row.ids.length,row.x.length)
   assert.equal(new Set(row.ids).size,row.ids.length)
   assert.ok(row.x.every((x,k)=>x>=43.99&&x<=356.01&&(!k||x-row.x[k-1]>=13)))
   if(j){
    assert.equal(row.parents.length,row.ids.length)
    assert.ok(row.parents.flat().every(i=>rows[j-1].ids.includes(i)))
   }
  }
 }
 assert.equal(seenRepeats.size,36)
 for(const [key,rows] of Object.entries(candidates)){
  assert.equal(conflicts[key].length,6)
  for(const [d,i] of conflicts[key])assert.ok(rows[d-2].ids.includes(i))
 }
 console.log('36 repeat diagrams, 18 reversal pairs and 13 five-corner conflicts pass.')
 assert.equal(Object.keys(tails).length,97)
 assert.equal(Object.keys(blocked).length,149)
 const tailSet=new Set()
 for(const rows of Object.values(tails)){
  assert.equal(rows.length,7)
  assert.equal(rows.reduce((n,r)=>n+r.ids.length,0),36)
  tailSet.add(rows.map(r=>r.ids.join(',')).join('/'))
  for(const [j,row] of rows.entries()){
   assert.equal(row.ring,j+2)
   assert.equal(row.ids.length,row.x.length)
   assert.ok(row.x.every((x,k)=>x>=43.99&&x<=356.01&&(!k||x-row.x[k-1]>=13)))
   if(j)assert.ok(row.parents.flat().every(i=>rows[j-1].ids.includes(i)))
  }
 }
 assert.equal(tailSet.size,97)
 // Rebuild each link from parent counts independently of the layout.
 const levels=[null,Array.from({length:36},(_,i)=>({parents:Array(1+i%2)}))]
 for(let d=1;d<=8;d++){
  const children=[]
  for(const [i,p] of levels[d].entries()){
   const n=4-p.parents.length
   p.kids=Array.from({length:n+1},(_,j)=>children.length+j)
   for(let j=0;j<n;j++)children.push({parents:j?[i]:[i-1,i]})
  }
  levels.push(children)
 }
 const linkOf=([d,i])=>{
  const p=levels[d][i]
  return [...p.parents.map(k=>[d-1,k]),[d,i+1],...p.kids.map(k=>[d+1,k]).reverse(),[d,i-1]]
 }
 for(const [key,[center,...corners]] of Object.entries(blocked)){
  if(triples[key])continue
  const diagram=tails[key]||repeats[key]
  const active=([d,i])=>d===1?(i%2?'110110110':'110111101')[2*Math.floor(i/2)%9]==='1':!!diagram[d-2]?.ids.includes(i)
  assert.ok(active(center)&&corners.length===4&&corners.every(active),key)
  const ring=linkOf(center).map(String)
  const ix=corners.map(v=>ring.indexOf(String(v)))
  assert.ok(ix.every(i=>i>=0)&&[1,-1].some(dir=>ix.every((i,j)=>i===(ix[0]+dir*j+7)%7)),key)
  for(const v of corners){
   const quiet=linkOf(v).filter(q=>String(q)!==String(center)&&!ring.includes(String(q)))
   assert.ok(quiet.length===4&&!quiet.some(active),key)
  }
 }
 for(let k=-26;k<=26;k++){
  const {turns,rays}=doubleTurn(k/100)
  for(const [j,v] of rays.entries()){
   assert.ok(Math.abs(Math.hypot(...v)-1)<1e-10)
   assert.ok(Math.abs(Math.hypot(...v.map((x,i)=>x-rays[(j+1)%7][i]))-1)<1e-10)
  }
  assert.ok(turns.every(t=>t>0&&t<180))
  assert.ok(Math.abs(turns.reduce((x,y)=>x+y)-720)<1e-9)
 }
 assert.equal(Object.keys(triples).length,16)
 for(const [key,rows] of Object.entries(triples)){
  assert.equal(rows.reduce((s,r)=>s+r.ids.length,0),37)
  const outside=new Set()
  for(const start of [0,4]){
   const [o,...group]=blocked[key].slice(start,start+4)
   const ring=linkOf(o)
   const a=ring.findIndex(q=>String(q)===String(group[2]))
   const five=Array.from({length:5},(_,j)=>ring[(a+j+6)%7])
   assert.deepEqual(five.slice(1,4),group.slice().reverse())
   for(const [j,v] of five.entries()){
    assert.ok(rows[v[0]-2].ids.includes(v[1]))
    const b=linkOf(v),k=b.findIndex(q=>String(q)===String(o))
    const extra=[...b,...b].slice(k+2,k+6)
    if(j===0||j===4){
     const near=linkOf(five[j===0?1:3]).map(String)
     if(near.includes(String(extra[0])))extra.pop()
     else extra.shift()
    }
    for(const q of extra){
     outside.add(String(q))
     assert.equal(rows[q[0]-2].ids.includes(q[1]),false)
    }
   }
  }
  assert.equal(outside.size,28)
 }
 console.log('16 double failures at 37 sites pass.')
 console.log('133 four-corner obstructions and 53 projected double turns pass.')
 for(const [key,parents] of Object.entries({G57:['S02','S07'],G59:['S03','S05']})){
  const rows=expansions[key]
  for(const [d,i] of grownConflicts)assert.ok(rows[d-2].ids.includes(i))
  for(const [d,lo,hi] of [[2,22,23],[2,37,38],[3,55,57],[3,94,96],[4,136,143],[4,238,245]]){
   assert.ok(rows[d-2].ids.every(j=>j<lo||j>hi))
  }
  assert.equal(rows.reduce((n,r)=>n+r.ids.length,0),+key.slice(1))
  for(const name of parents)for(const [j,r] of triples[name].entries())assert.ok(r.ids.every(i=>rows[j].ids.includes(i)))
  for(const [j,r] of rows.entries()){
   assert.ok(r.x.every((x,k)=>x>=43.99&&x<=356.01&&(!k||x-r.x[k-1]>=13)))
   if(j)assert.ok(r.parents.flat().every(i=>rows[j-1].ids.includes(i)))
  }
 }
 for(const key of ['H53','H53R']){
  const rows=expansions[key]
  assert.deepEqual(rows.map(r=>r.ids.length),[31,22])
  const [inner,outer]=rows
  for(const r of rows){
   assert.ok(r.x.every((x,i)=>x>=43.99&&x<=356.01&&(!i||x-r.x[i-1]>9.5)))
  }
  assert.deepEqual(outer.ids.filter((i,j)=>!outer.connected[j]),[outer.ids[0],outer.ids[11]])
  for(const start of [0,11]){
   const parents=outer.parents.slice(start,start+11)
   assert.deepEqual(parents.map(p=>p.length),[2,1,2,1,1,2,1,1,2,1,2])
   assert.equal(new Set(parents.flat()).size,6)
   assert.ok(parents.flat().every(i=>inner.ids.includes(i)))
  }
  for(let j=0;j<11;j++)assert.equal((outer.ids[j+11]-outer.ids[j]+117)%117,39)
 }
 console.log('Both exclusions and both 53-site diagrams with 2,3,3,2 gaps pass.')
 const nextCases=Object.entries(expansions).filter(([key])=>/^[JK]/.test(key))
 assert.equal(nextCases.length,20)
 const distinct=new Set()
 for(const [name,rows] of nextCases){
  const shallow=name.startsWith('K')
  assert.equal(rows.length,shallow?3:5)
  assert.equal(rows.reduce((n,r)=>n+r.ids.length,0),shallow?71:66)
  distinct.add(rows.map(r=>r.ids.join(',')).join('/'))
  for(const [j,row] of rows.entries()){
   assert.ok(row.x.every((x,k)=>x>=43.99&&x<=356.01&&(!k||x-row.x[k-1]>=8.8)),name)
   if(j)assert.ok(row.parents.flat().every(i=>rows[j-1].ids.includes(i)))
  }
  const runs=[]
  for(const linked of rows[1].connected){
   if(!linked)runs.push(0)
   runs[runs.length-1]++
  }
  if(shallow){
   assert.deepEqual(runs,[8,8,8])
   const chosen=new Set(rows[2].parents.flat().map(i=>Math.floor(rows[1].ids.indexOf(i)/8)))
   assert.deepEqual([...chosen],[name==='K71'?2:0])
  }else assert.equal(runs.filter(n=>n===11).length,2)
 }
 assert.equal(distinct.size,20)
 for(const [i,counts] of [[1,[18,22,24,11]],[2,[18,22,24,11]],[3,[17,22,25,11]],[4,[17,22,25,11]]]){
  const rows=expansions['L0'+i]
  assert.deepEqual(rows.map(r=>r.ids.length),counts)
  assert.ok(rows[3].connected.slice(1).every(Boolean))
  for(const [j,row] of rows.entries()){
   assert.ok(row.x.every((x,k)=>x>=43.99&&x<=356.01&&(!k||x-row.x[k-1]>=10)))
   if(j)assert.ok(row.parents.flat().every(i=>rows[j-1].ids.includes(i)))
  }
 }
 const patches=Object.entries(expansions).filter(([key])=>/^[JL]/.test(key))
 assert.equal(patches.length,22)
 const allRuns=patches.map(([,rows])=>terminalRuns(rows))
 assert.ok(allRuns.every(r=>r.length>0))
 assert.deepEqual([3,5,6].map(d=>allRuns.flat().filter(r=>r.ring===d).length),[36,4,12])
 const cut=piercing()
 for(const face of cut.faces)for(const [j,u] of face.entries())
  assert.ok(Math.abs(Math.hypot(...u.map((x,i)=>x-face[(j+1)%3][i]))-1)<1e-11)
 assert.ok(cut.a[2]<0&&cut.b[2]>0&&cut.t>0&&cut.t<1)
 assert.ok(cut.weights.every(w=>w>.049))
 assert.ok(cut.hit.every((x,k)=>Math.abs(x-cut.faces[1].reduce((v,f,i)=>v+cut.weights[i]*f[k],0))<1e-12))
 console.log('All 52 runs, 22 excluded sets, nine unit faces and a strict crossing pass.')
 const survivors=testedRuns[9].flatMap(r=>r.sites)
 assert.deepEqual(survivors,[13,14,15,16,17,18,19,20,28,29,30,31,32,33,34,35,45,46,47,48])
 assert.deepEqual(additions,[16,17,31,32])
 assert.equal((13+survivors.length)/(22+survivors.length),11/14)
 for(const {sites:[a,b],quiet:[x,y]} of clashes){
  assert.equal((b-a)%15,0)
  assert.ok(rejected.includes(a)&&rejected.includes(b)&&!rejected.includes(x)&&!rejected.includes(y))
  assert.equal(x-a,b-y)
  assert.equal(Math.abs(x-a),1)
  assert.ok(survivors.includes(x))
 }
 console.log('Two period counts and 1,028 choices of separated centers pass.')
 console.log('Nine steps, three forced runs and all ten run settings pass.')
 console.log('All 14 adjacency tests and 100 first-ring weight bounds pass.')
}

import {sheets as tipSheets,faces as tipFaces} from '../explore/tip-data.js'
import {balances as tipBalances,patch as tipPatch,pairedStar} from '../explore/tip-scene.js'
{
 const star=pairedStar()
 assert.equal(star.points.length,8)
 assert.equal(star.faces.length,7)
 assert.equal(star.colors.filter(c=>c[0]!==122).length,3)
 for(const f of star.faces)for(let j=0;j<3;j++)assert.ok(Math.abs(norm(difference(star.points[f[j]],star.points[f[(j+1)%3]]))-1)<1e-11)
 assert.equal(tipFaces.length,31)
 assert.deepEqual(Object.keys(tipSheets),['W','A','E','X','S'])
 for(const [name,sheet] of Object.entries(tipSheets)){
  assert.equal(sheet.points.length,24)
  assert.ok(sheet.joint.length===3&&Math.min(...sheet.joint)>(name==='S'?.4373:3.4))
  for(const f of tipFaces)for(let j=0;j<3;j++)assert.ok(Math.abs(norm(difference(sheet.points[f[j]],sheet.points[f[(j+1)%3]]))-1)<1e-11)
  for(let j=3;j<9;j++)assert.equal(tipPatch(name,j).colors.filter(c=>c[0]===255).length,7)
  for(let j=0;j<=100;j++){
   const {rows,payments,total,pooled,revised,relativeE,credit,pairScores}=tipBalances(name,j)
   const rho=(3-Math.sqrt(5))/2
   const cap=Math.max(...sheet.speeds)**(1-j/100)*Math.min(...sheet.speeds)**(j/100)
   const weight=i=>Math.min(cap,sheet.speeds[i])**.25
   const z=(i,k)=>Math.min(1,weight(k)/weight(i))
   const direct=sheet.terms[0].reduce((a,[k,v])=>k<3?a:a+z(0,k)*(v+(k===6?-2*rho:rho*(1-z(k,6)))),0)
   assert.ok(Math.abs(direct-revised)<1e-10&&Math.abs(direct+payments.reduce((a,b)=>a+b,0)-pooled)<1e-10)
   assert.ok(credit>=-1e-12&&Math.min(...sheet.flowMin)>1.615761&&pooled>=sheet.flowMin[0]-1e-9)
   if(name==='S'){
    assert.equal(relativeE<=1/42,j<=61)
    assert.ok(pairScores[0]>3.3&&pairScores[1]>3.3&&pairScores[2]>-2.39)
    const inbound=sheet.terms[6].find(([k])=>k===0)[1]
    assert.ok(Math.abs(pairScores.reduce((a,b)=>a+b,0)+inbound+Math.sqrt(5)-7-rows[6])<1e-10)
    assert.ok(revised+payments[2]>Math.max(.0001,.022*relativeE))
    assert.deepEqual(sheet.terms[6].filter(([k])=>k!==0&&sheet.speeds[k]>sheet.speeds[6]*256**4).map(([k])=>k).sort((a,b)=>a-b),[5,9,12,18,21])
    if(!j)assert.ok(Math.abs(pooled-sheet.flowMin[0])<1e-10&&revised>.917939)
    if(j===100)assert.ok(revised<0&&pooled>12&&credit===0)
   }
   assert.ok(total>=sheet.joint[0]-1e-9)
   if(name==='S'){
    assert.ok(sheet.joint[0]<.4374&&rows[0]<-.196)
    assert.ok(sheet.speeds[3]<sheet.speeds[0]*1e-15&&sheet.speeds[6]<sheet.speeds[0]*1e-15)
    if(!j)assert.ok(payments[0]+payments[2]<.002&&rows[0]+payments[1]>.47)
   }
   assert.ok(rows.every((r,k)=>Number.isFinite(r)&&r>sheet.lower[k]-1e-9))
   if(name==='A')assert.ok(Math.max(...rows.slice(3,6))<.976)
   if(name==='W')assert.ok(rows[3]<.213)
   if(name==='E'&&!j)assert.ok(rows[7]<.900)
   if(name==='X')assert.ok(rows[6]<.316)
  }
 }
 console.log('Five two-ring templates, 30 complete tip stars and 505 common cap settings pass.')
}
