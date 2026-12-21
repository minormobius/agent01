// Four-way against six-way junctions, with lights, as the city grows: the wait at the line, and the whole trip.
// 'four' is the woodpile (roads axed: ana everywhere, layers alternating north and east); 'through' keeps every road
// and lets one axis pass each junction straight through, for comparison. 'flat' is our world's grid, K a side, the same
// streets and lights (two phases, as the woodpile has), for the wait at a light.
// node ana/dice/tools/fourway.mjs [K…]   (~8 min for 3 6 9). The numbers in SCALE.md and README.md come from here.
import * as D from '../js/dice.js';
import { save } from './record.mjs';
const Ks = process.argv.slice(2).map(Number); if (!Ks.length) Ks.push(3, 6, 9);
const records = [];
const run = (K, junction) => {
  const a = { wait: 0, pass: 0, trips: 0, tt: 0, td: 0, cars: 0, km: 0 };
  for (const seed of [5, 6, 7]) {
    const C = junction === 'flat' ? D.makeCity({ dim: 2, K, mode: 'signals', seed }) : D.makeCity({ dim: 3, K, junction, mode: 'signals', seed }); C.demand = 0.3 * C.cars.length;
    for (let i = 0; i < 20 * 300; i++) D.step(C, 0.2);
    const S = C.stats; a.wait += S.nodeWait; a.pass += S.nodePass; a.trips += S.trips; a.tt += S.tripTime; a.td += S.tripDist; a.cars += C.cars.length; a.km += C.links.length * C.P / 1000;
  }
  const r = { K, junction, wait: a.wait / a.pass, trip: a.tt / a.trips, dist: a.td / a.trips, cars: a.cars / 3, km: a.km / 3, trips: a.trips, seeds: [5, 6, 7] }; records.push(r); return r;
};
const pc = (x, y) => `${x > y ? '+' : '−'}${Math.abs((100 * (x - y)) / y).toFixed(0)}%`;
console.log('| dice a side | six-way: wait at a light, trip | four-way (woodpile): wait, trip | four-way trip against six | pass-through: wait, trip | flat: wait, trip |');
console.log('|---|---|---|---|---|---|');
for (const K of Ks) {
  const six = run(K, 'six'), four = run(K, 'four'), thr = run(K, 'through'), flat = run(K, 'flat'), f = (r) => `${r.wait.toFixed(1)} s, ${r.trip.toFixed(0)} s (${r.dist.toFixed(0)} m)`;
  console.log(`| ${K} | ${f(six)} | ${f(four)} | ${pc(four.trip, six.trip)} (road ${four.km.toFixed(1)} km against ${six.km.toFixed(1)}) | ${f(thr)} | ${f(flat)} |`);
}
save(records, { minutes: 20 });
