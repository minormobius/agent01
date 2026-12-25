// Run against a patched copy: copy house/api/{play,jams}.mjs to a scratch dir, apply play-ride.patch, point these imports there.
import h from '../../house/api/play.mjs';
for (const u of ['track/garden/5','track/jazz/5?ride=2.5','track/jazz/5?ride=1','track/jazz/5?ride=3.5','track/jazz/5?ride=1.75','track/electronica/5','track/garden/4294967295']) {
  const [p, q=''] = u.split('?'); const r = await h(null, { path: p, params: new URLSearchParams(q) }); const j = await r.json();
  console.log(r.status, u, j.phrases?.[0]?.notes.length ?? j.error); }
for (const u of ['track/jazz/5?ride=pluck','track/jazz/5?ride=off','track/jazz/5?ride=9','track/jazz/5?ride=abc','track/electronica/5?ride=2']) {
  const [p, q=''] = u.split('?'); const r = await h(null, { path: p, params: new URLSearchParams(q) }); const j = await r.json();
  console.log(r.status, u, j.phrases?.[0]?.notes.filter(n=>n.part==='ride').map(n=>n.instrument)[0] ?? j.phrases?.[0]?.notes.length ?? j.error); }
// swing equality vs jams at ride values
import { genre } from '../../house/api/jams.mjs'; import { passage } from '../../house/api/play.mjs';
let bad=0; for (let s=1;s<=500;s++) for (const ride of [1,1.75,3.5]) { const r=await h(null,{path:'track/jazz/'+s,params:new URLSearchParams('ride='+ride)}); const B=(await r.json()).phrases[0]; const A=genre('jazz',s,ride);
 const ka=Object.values(A.parts).flatMap(p=>p.notes.map(n=>`${+n.at.toFixed(4)}|${n.midi}`)).sort(), kb=B.notes.map(n=>`${+n.t.toFixed(4)}|${n.midi}`).sort(); if (ka.join()!==kb.join()) bad++; }
console.log('jazz swing via patched route vs jams genre, 500 seeds x 3 rides, mismatches:', bad);
