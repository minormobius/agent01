// Run the long wave checks separately so both suites fit the preflight time limit.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {patternScene} from '../explore/paths.js'
import {regrow} from '../explore/rings.js'
import {detail} from '../explore/wave.js'
import {legal,changePatch,chooseSheet} from '../explore/mix.js'
import {unitFaces} from './unit-faces.mjs'

const read=url=>readFileSync(new URL('../explore/'+url,import.meta.url),'utf8')
const difference=(a,b)=>a.map((v,j)=>v-b[j])
const norm=v=>Math.hypot(...v)
const patterns=JSON.parse(read('patterns.json')),rim=JSON.parse(read('rim.json'))
const twins=JSON.parse(read('twins.json'))
const catalogue=JSON.parse(read('catalogue.json')),mix=JSON.parse(read('mix.json'))
const fullMix=catalogue.groups.map(g=>g.variants.length-1),none=fullMix.map(()=>0)

import {near326,far326,sites326,read326,corridor326} from '../explore/r326.js'
const extra=JSON.parse(read('r326.json'))
const replaced326=new Set([...near326,...far326]),prior=extra.ids.map(v=>mix.ids.indexOf(v))
assert.deepEqual(extra.ids.filter((v,i)=>prior[i]<0),[1403])
assert.deepEqual(chooseSheet(catalogue,fullMix,extra,twins),extra)
assert.equal(sites326(extra,'gaps').length,16)
const route326=sites326(extra,'route')
assert.equal(route326.length,12)
assert.deepEqual([route326[0],route326[5],route326[11]].map(i=>extra.ids[i]),[326,0,764])
const strip326=corridor326({T:extra.T,stable:extra.ids},route326)
for(const [i,v] of route326.slice(1).entries()){
 assert.equal(strip326.T.filter(t=>t.includes(v)&&t.includes(route326[i])).length,2)
}
let ball326=new Set([route326[0]])
for(let i=0;i<11;i++){
 assert.ok(!ball326.has(route326[11]))
 ball326=new Set(extra.T.filter(t=>t.some(v=>ball326.has(v))).flat())
}
assert.ok(ball326.has(route326[11]))
assert.equal(extra.T.filter(t=>t.includes(extra.ids.indexOf(326))).length,7)
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),before=regrow(src,rim,mix)
 const {P,T,active}=regrow(src,rim,extra)
 const levels=fullMix.reduce((a,m,i)=>changePatch(catalogue,a,i,(i*7+k)%(m+1)),none)
 const composite=chooseSheet(catalogue,levels,extra,twins)
 const edited=regrow(src,rim,composite)
 assert.equal(T.length,2208)
 assert.equal(active.length,810)
 assert.equal(composite.holes[326],undefined)
 assert.equal(Object.keys(composite.holes).length,43-levels.reduce((s,p,i)=>s+catalogue.groups[i].gains[p].length,0))
 const changed=new Set()
 for(const [m,frame] of P.entries()){
  assert.equal(frame.length,1609)
  unitFaces(frame,T)
  unitFaces(edited.P[m],edited.T)
  for(const [i,old] of prior.entries())if(old>=0){
   const d=norm(difference(frame[i],before.P[m][old]))
   if(d>1e-10)changed.add(extra.ids[i])
   if(extra.ids[i]===764)assert.ok(d>.70)
   if(extra.ids[i]===865)assert.ok(d>1.70)
  }
  assert.ok(!read326(extra,frame,'fit').includes('NaN'))
  for(const old of [true,false]){
   const sheet=detail({P:frame,stable:P[60]},before,extra,mix,m,'pinch',old)
   unitFaces(sheet.P,sheet.T)
  }
 }
 assert.deepEqual(changed,replaced326)
}
console.log('R326, 369 stars, 11 refitted sites and both sides of the crossing on nine paths.')

import {pairLevels,maxLevels,cost} from '../explore/two-waves.js'
const duet=JSON.parse(read('two-waves.json')),book=JSON.parse(read('wave-choices.json'))
const high=maxLevels(book)
assert.equal(Object.values(book.counts).reduce((a,b)=>a+b,0),15482880)
assert.equal(book.counts[371],1)
assert.equal(book.conflicts.length,5)
assert.deepEqual(book.waves.map(layers=>layers.map(step=>step.length)),[[1,1],[1,4,3,3,2,1]])
assert.deepEqual(book.waves.map(layers=>layers[0][0]),[1231,560])
const upgraded=levels=>chooseSheet(book,levels,duet,twins)
assert.deepEqual(upgraded(high),duet)
for(const [[i,u],[j,v]] of book.conflicts){
 const broken=high.slice()
 broken[i]=u;broken[j]=v
 assert.ok(!legal(book,broken))
 assert.throws(()=>upgraded(broken))
}
const variants=[]
for(let a=0;a<3;a++)for(let b=0;b<3;b++){
 const doc=upgraded(pairLevels(high,a,b)),gains=Number(a===2)+Number(b===2)
 assert.equal(doc.ids.length,1609+gains)
 assert.equal(doc.T.length,2208+2*gains)
 assert.equal(cost(doc),16-gains)
 assert.ok(!doc.holes[326])
 for(const [v,step] of [[468,a],[450,b]]){
  assert.equal(doc.T.filter(t=>t.includes(v)).length,step===2?7:5)
 }
 if(!a&&!b)for(const key of ['keep','ids','T','holes'])assert.deepEqual(doc[key],extra[key])
 variants.push(doc)
}
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),before=regrow(src,rim,extra)
 const {P,T,active}=regrow(src,rim,duet)
 const trial=regrow(src,rim,variants[k])
 assert.equal(active.length,810)
 const changed=new Set(),prior=duet.ids.map(v=>extra.ids.indexOf(v))
 for(const [m,frame] of P.entries()){
  unitFaces(frame,T)
  unitFaces(trial.P[m],trial.T)
  for(const [i,old] of prior.entries())if(old!==-1){
   const d=norm(difference(frame[i],before.P[m][old]))
   if(d>1e-10)changed.add(duet.ids[i])
  }
  for(const mode of ['near468','far450'])for(const old of [true,false]){
   const small=detail({P:frame,stable:P[60]},before,duet,extra,m,mode,old)
   unitFaces(small.P,small.T)
  }
 }
 assert.equal(changed.size,26)
 for(const v of book.waves.flat(2))assert.ok(changed.has(v))
 assert.deepEqual([...changed].filter(v=>v<617),[344,560,561,562])
}
console.log('Two repairs, nine stage combinations, four contact views and 371 stars on all paths.')

import {closureLevels,remaining} from '../explore/return-fold.js'
const returns=JSON.parse(read('return-fold.json')),levels=JSON.parse(read('return-choices.json'))
const highest=maxLevels(levels)
assert.equal(Object.values(levels.counts).reduce((a,b)=>a+b,0),36864000)
assert.equal(levels.counts[373],1)
assert.equal(levels.counts[372],19)
assert.equal(levels.conflicts.length,7)
assert.deepEqual(levels.waves.map(chain=>chain.map(g=>g.length)),[[1,3,4,5,5,2,1],[1,1,1,5,4,3,1,1]])
const joinedSheet=selection=>chooseSheet(levels,selection,returns,twins)
assert.deepEqual(joinedSheet(highest),returns)
for(const [[i,u],[j,v]] of levels.conflicts){
 const bad=highest.slice()
 bad[i]=u;bad[j]=v
 assert.throws(()=>joinedSheet(bad))
}
const joinedStages=[]
for(let a=0;a<=1;a++)for(let b=0;b<=2;b++){
 const doc=joinedSheet(closureLevels(highest,a,b)),gains=a+Number(b===2)
 assert.equal(doc.ids.length,1611+gains)
 assert.equal(doc.T.length,2212+2*gains)
 assert.equal(remaining(doc),13-a)
 for(const v of [326,450,468])assert.equal(doc.T.filter(t=>t.includes(v)).length,7)
 for(const [v,closed] of [[560,a],[415,b===2]]){
  assert.equal(doc.T.filter(t=>t.includes(v)).length,closed?7:5)
 }
 if(!a&&!b)for(const key of ['keep','ids','T','holes'])assert.deepEqual(doc[key],duet[key])
 joinedStages.push(doc)
}
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),before=regrow(src,rim,duet)
 const {P,T,active}=regrow(src,rim,returns)
 const trial=regrow(src,rim,joinedStages[k%6])
 assert.equal(active.length,811)
 const changed=new Set(),prior=returns.ids.map(v=>duet.ids.indexOf(v))
 for(const [m,frame] of P.entries()){
  unitFaces(frame,T)
  unitFaces(trial.P[m],trial.T)
  for(const [i,old] of prior.entries())if(old!==-1){
   const d=norm(difference(frame[i],before.P[m][old]))
   if(d>1e-10)changed.add(returns.ids[i])
  }
  for(const old of [true,false]){
   const small=detail({P:frame,stable:P[60]},before,returns,duet,m,'fold415',old)
   unitFaces(small.P,small.T)
  }
 }
 assert.equal(changed.size,41)
 assert.deepEqual([...changed].filter(v=>v<617),[258,343,344,421,422,559,560,561])
 for(const chain of levels.waves)for(const v of chain.flat().slice(1))assert.ok(changed.has(v))
}
console.log('R560 and R415, 373 stars, six stage combinations and both traces on nine paths.')

import {passLevels} from '../explore/double-pass.js'
import {passGap} from '../explore/wave.js'
const pass=JSON.parse(read('double-pass.json')),passBook=JSON.parse(read('pass-choices.json'))
const fullPass=maxLevels(passBook)
assert.equal(Object.values(passBook.counts).reduce((a,b)=>a+b,0),143769600)
assert.equal(passBook.counts[375],1)
assert.equal(passBook.counts[374],23)
assert.equal(passBook.conflicts.length,9)
assert.deepEqual(passBook.waves.map(g=>g.length),[1,3,4,8,7,9,1,1,1,5,4,2,1,1])
const passSheet=selection=>chooseSheet(passBook,selection,pass,twins)
assert.deepEqual(passSheet(fullPass),pass)
assert.deepEqual(Object.keys(pass.holes).map(Number),[247,295,403,483,534,535,561,562,565,582])
for(const [[i,u],[j,v]] of passBook.conflicts){
 const bad=fullPass.slice()
 bad[i]=u;bad[j]=v
 assert.throws(()=>passSheet(bad))
}
const passStages=[]
for(let a=0;a<=2;a++)for(let b=0;b<=2;b++){
 const doc=passSheet(passLevels(fullPass,a,b)),gains=Number(a===2)+Number(b===2)
 assert.equal(doc.ids.length,1613+gains)
 assert.equal(doc.T.length,2216+2*gains)
 for(const v of [326,450,468,560,415,409])assert.equal(doc.T.filter(t=>t.includes(v)).length,7)
 for(const [v,closed] of [[469,a===2],[566,b===2]]){
  assert.equal(doc.T.filter(t=>t.includes(v)).length,closed?7:5)
 }
 if(!a&&!b)for(const key of ['keep','ids','T','holes'])assert.deepEqual(doc[key],returns[key])
 passStages.push(doc)
}
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),before=regrow(src,rim,returns)
 const {P,T,active}=regrow(src,rim,pass)
 const trial=regrow(src,rim,passStages[k])
 assert.equal(active.length,812)
 const changed=new Set(),prior=pass.ids.map(v=>returns.ids.indexOf(v))
 for(const [m,frame] of P.entries()){
  unitFaces(frame,T)
  unitFaces(trial.P[m],trial.T)
  for(const [i,old] of prior.entries())if(old!==-1){
   const d=norm(difference(frame[i],before.P[m][old]))
   if(d>1e-10)changed.add(pass.ids[i])
  }
  for(const mode of ['jump469','jump566','pass409'])for(const old of [true,false]){
   const small=detail({P:frame,stable:P[60]},before,pass,returns,m,mode,old)
   unitFaces(small.P,small.T)
   if(mode==='pass409'){
    const d=passGap(small.P,small.T)
    if(!old)assert.ok(d>.002)
    else if([14,24,35].includes(m))assert.ok(d<0)
    else if([0,13,37,40,80,120].includes(m))assert.ok(d>0)
   }
  }
 }
 assert.equal(changed.size,87)
 assert.deepEqual([...changed].filter(v=>v<232),[212,213])
 for(const v of passBook.waves.flat().slice(1))assert.ok(changed.has(v))
}
console.log('R469 and R566, 375 stars, nine stage combinations and the two R409 crossings on nine paths.')

import {tipLevels} from '../explore/four-tips.js'
const joined=JSON.parse(read('four-tips.json')),tipBook=JSON.parse(read('tip-choices.json'))
const allTips=maxLevels(tipBook)
const withTips=mask=>chooseSheet(tipBook,tipLevels(allTips,mask),joined,twins)
assert.equal(Object.values(tipBook.counts).reduce((a,b)=>a+b,0),488816640)
assert.equal(tipBook.counts[377],1)
assert.equal(tipBook.counts[376],25)
assert.equal(tipBook.conflicts.length,13)
assert.deepEqual(withTips(15),joined)
assert.deepEqual(Object.keys(joined.holes).map(Number),[295,483,534,535,561,562,565,582])
for(const [[i,u],[j,v]] of tipBook.conflicts){
 const bad=allTips.slice()
 bad[i]=u;bad[j]=v
 assert.throws(()=>chooseSheet(tipBook,bad,joined,twins))
}
for(const [mask,base] of [[null,returns],[12,pass]]){
 const doc=withTips(mask)
 for(const key of ['keep','ids','T','holes'])assert.deepEqual(doc[key],base[key])
}
for(let mask=0;mask<16;mask++){
 const doc=withTips(mask)
 const n=[0,1,2,3].filter(i=>mask&(1<<i)).length
 assert.equal(doc.ids.length,1613+n)
 assert.equal(doc.T.length,2216+2*n)
 for(const [i,v] of [247,403,469,566].entries()){
  assert.equal(doc.T.filter(t=>t.includes(v)).length,mask&(1<<i)?7:5)
 }
 for(const v of [326,450,468,560,415,409,402,404])assert.equal(doc.T.filter(t=>t.includes(v)).length,7)
}
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),before=regrow(src,rim,pass)
 const {P,T,active}=regrow(src,rim,joined)
 const trial=regrow(src,rim,withTips(k%2?13:14))
 assert.equal(active.length,814)
 const changed=new Set(),prior=joined.ids.map(v=>pass.ids.indexOf(v))
 for(const [m,frame] of P.entries()){
  unitFaces(frame,T)
  unitFaces(trial.P[m],trial.T)
  for(const [i,old] of prior.entries())if(old!==-1&&norm(difference(frame[i],before.P[m][old]))>1e-10)changed.add(joined.ids[i])
 }
 assert.equal(changed.size,23)
 assert.deepEqual([...changed].filter(v=>v<617),[246,247,401,402,403,404])
 for(const tip of [1067,1068]){
  assert.deepEqual(tipBook.corner[tip][0],[tip])
  assert.deepEqual(new Set(tipBook.corner[tip].flat().slice(1)),changed)
 }
}
console.log('Four closures, all 16 tip subsets, both R657 traces and 377 stars on nine paths.')

const sixFit=JSON.parse(read('six-tips.json')),sixBook=JSON.parse(read('six-choices.json'))
const sixHigh=maxLevels(sixBook)
const sixSheet=mask=>chooseSheet(sixBook,tipLevels(sixHigh,mask),sixFit,twins)
assert.equal(Object.values(sixBook.counts).reduce((a,b)=>a+b,0),1075396608)
assert.equal(sixBook.counts[379],1)
assert.equal(sixBook.counts[378],26)
assert.deepEqual(sixSheet(63),sixFit)
assert.deepEqual(Object.keys(sixFit.holes).map(Number),[295,483,534,535,565,582])
for(const [mask,base] of [[null,returns],[12,pass],[15,joined]]){
 const doc=sixSheet(mask)
 for(const key of ['keep','ids','T','holes'])assert.deepEqual(doc[key],base[key])
}
for(let mask=0;mask<64;mask++){
 const doc=sixSheet(mask)
 const n=[0,1,2,3,4,5].filter(i=>mask&(1<<i)).length
 assert.equal(doc.ids.length,1613+n)
 assert.equal(doc.T.length,2216+2*n)
 for(const [i,v] of [247,403,469,566,561,562].entries()){
  assert.equal(doc.T.filter(t=>t.includes(v)).length,mask&(1<<i)?7:5)
 }
 for(const v of [326,450,468,560,415,409,402,404])assert.equal(doc.T.filter(t=>t.includes(v)).length,7)
}
for(let k=0;k<9;k++){
 const src=patternScene(patterns,k),before=regrow(src,rim,joined)
 const {P,T,active}=regrow(src,rim,sixFit)
 const trial=regrow(src,rim,sixSheet(k%2?31:47))
 assert.equal(active.length,814)
 const changed=new Set(),prior=sixFit.ids.map(v=>joined.ids.indexOf(v))
 for(const [m,frame] of P.entries()){
  unitFaces(frame,T)
  unitFaces(trial.P[m],trial.T)
  for(const [i,old] of prior.entries())if(old!==-1&&norm(difference(frame[i],before.P[m][old]))>1e-10)changed.add(sixFit.ids[i])
 }
 assert.equal(changed.size,23)
 assert.deepEqual([...changed].filter(v=>v<617),[344,345,560,561,562,563])
 for(const tip of [1481,1483]){
  assert.deepEqual(sixBook.bank[tip][0],[tip])
  assert.deepEqual(new Set(sixBook.bank[tip].flat().slice(1)),changed)
  for(const v of sixBook.bank[tip].flat()){
   const i=sixFit.ids.indexOf(v)
   for(const m of [40,80,120])assert.deepEqual(P[m][i],P[0][i])
   const excursion=Math.max(...P.map(frame=>norm(difference(P[0][i],frame[i]))))
   assert.ok(excursion<1e-6)
   if(v===1487)assert.ok(excursion>2.4e-7&&excursion<2.5e-7)
  }
 }
}
console.log('All 64 tip selections, both R561 and R562 traces, and the motion between marks on nine paths.')
