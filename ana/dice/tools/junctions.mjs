// Every junction design in the 3D city, side by side, as the city grows: lights on the six-way grid, no lights (junctions
// booked by reservation), the woodpile (four-way by axing roads, with lights), and roundabouts: the crown at every
// junction, or flat rings with the third axis through the gap. Same demand per car (0.3 trips an hour), 3 seeds of 20
// minutes. node ana/dice/tools/junctions.mjs [K…]   The table in README.md and SCALE.md comes from here.
import * as D from '../js/dice.js';
import * as N from '../js/net.js';
import { ringNetwork } from '../js/rings.js';
const Ks = process.argv.slice(2).map(Number); if (!Ks.length) Ks.push(3, 6);
const designs0 = [
  ['six-way, lights', (seed, K) => D.makeCity({ dim: 3, K, mode: 'signals', seed }), D.step],
  ['six-way, no lights', (seed, K) => D.makeCity({ dim: 3, K, mode: 'reserve', seed }), D.step],
  ['four-way woodpile, lights', (seed, K) => D.makeCity({ dim: 3, K, junction: 'four', mode: 'signals', seed }), D.step],
  ['crown roundabouts', (seed, K) => N.makeSim(ringNetwork({ dim: 3, K, kind: 'crown' }), { seed }), N.step],
  ['flat rings, third axis through the gap', (seed, K) => N.makeSim(ringNetwork({ dim: 3, K, kind: 'gap' }), { seed }), N.step],
];
const designs = process.env.ONLY ? designs0.filter(([n]) => n.includes(process.env.ONLY)) : designs0;
console.log('| dice a side | design | wait at a junction | trip | distance | speed | road |');
console.log('|---|---|---|---|---|---|---|');
for (const K of Ks) for (const [name, make, step] of designs) {
  const a = { w: 0, p: 0, tr: 0, tt: 0, td: 0, km: 0 };
  for (const seed of [5, 6, 7]) {
    const C = make(seed, K); C.demand = 0.3 * C.cars.length;
    for (let i = 0; i < 20 * 300; i++) step(C, 0.2);
    const S = C.stats; a.w += S.nodeWait; a.p += S.nodePass; a.tr += S.trips; a.tt += S.tripTime; a.td += S.tripDist;
    a.km += C.links.reduce((s, L) => s + (L.len ?? C.B), 0) / 1000;
  }
  console.log(`| ${K} | ${name} | ${(a.w / a.p).toFixed(1)} s | ${(a.tt / a.tr).toFixed(0)} s | ${(a.td / a.tr).toFixed(0)} m | ${(3.6 * a.td / a.tt).toFixed(0)} km/h | ${(a.km / 3).toFixed(1)} km |`);
}
