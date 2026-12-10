// Four-way against six-way junctions, with lights, as the city grows: the wait at the line, and the whole trip.
// node ana/dice/tools/fourway.mjs [K…]   (~5 min for 3 6 9). The numbers in SCALE.md and README.md come from here.
import * as D from '../js/dice.js';
const Ks = process.argv.slice(2).map(Number); if (!Ks.length) Ks.push(3, 6, 9);
const run = (K, junction) => {
  const a = { wait: 0, pass: 0, tw: 0, tp: 0, trips: 0, tt: 0, td: 0 };
  for (const seed of [5, 6, 7]) {
    const C = D.makeCity({ dim: 3, K, junction, mode: 'signals', seed }); C.demand = 0.3 * C.cars.length;
    for (let i = 0; i < 20 * 300; i++) D.step(C, 0.2);
    const S = C.stats; a.wait += S.nodeWait; a.pass += S.nodePass; a.tw += S.thruWait; a.tp += S.thruPass; a.trips += S.trips; a.tt += S.tripTime; a.td += S.tripDist;
  }
  return { wait: a.wait / a.pass, thru: a.tp ? a.tw / a.tp : null, thruShare: a.tp / a.pass, trip: a.tt / a.trips, dist: a.td / a.trips, trips: a.trips };
};
console.log('| dice a side | six-way: wait at a light, trip | four-way: wait, through traffic, trip | four-way against six |');
console.log('|---|---|---|---|');
for (const K of Ks) {
  const six = run(K, 'six'), four = run(K, 'four');
  console.log(`| ${K} | ${six.wait.toFixed(1)} s, ${six.trip.toFixed(0)} s (${six.dist.toFixed(0)} m) | ${four.wait.toFixed(1)} s, ${four.thru.toFixed(1)} s (${(100 * four.thruShare).toFixed(0)}% of crossings), ${four.trip.toFixed(0)} s (${four.dist.toFixed(0)} m) | trip ${four.trip > six.trip ? '+' : ''}${((100 * (four.trip - six.trip)) / six.trip).toFixed(0)}% |`);
}
