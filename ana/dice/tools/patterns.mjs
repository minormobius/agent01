// Street patterns that are not cubes, against the cube grid, on the same land and the same road budget. Each pattern
// (js/patterns.js) is scaled until its streets add up to the grid's road length in the same cube of city, so the
// comparison is between ways of spending the same road. Then, for a city of one centre and of four at three loads, the
// micro simulation (trips from land, 12 simulated minutes) and the fast model (gravity + equilibrium) on the same land.
// node ana/dice/tools/patterns.mjs [K=4] [minutes=12] [workers=4] [voronoi seed=3]
// MATCH=street instead gives the lattices the grid's spacing between junction centres (72 m), so less road in all;
// ONLY='a|b' runs only the named designs.
import { fork } from 'node:child_process';
import * as N from '../js/net.js';
import * as A from '../js/assign.js';
import * as T from '../js/patterns.js';
import { useLand } from '../js/landtrips.js';
import { gridNetwork } from '../js/grid.js';
import { rng } from '../js/dice.js';
import { save, accel } from './record.mjs';

const [K = 4, MINS = 12, W = 4, VSEED = 3] = process.argv.slice(2, 6).map(Number), B = 60, n = 4, Wd = 3 * n, P = B + Wd, S = K * P + Wd;
const CENTRES = [1, 4], LOADS = process.env.LOADS ? process.env.LOADS.split(',').map(Number) : [0.5, 1, 1.5], PEAK = 180, BETA = 1 / 120;
const STREET = process.env.MATCH === 'street';
const road = (net) => net.links.reduce((t, L) => t + L.span, 0);
const target = road(gridNetwork({ dim: 3, K, B, n, plan: false }));
export const DESIGNS = {
  'grid, six-way': () => gridNetwork({ dim: 3, K, B, n, plan: false }),
  'grid, woodpile': () => gridNetwork({ dim: 3, K, B, n, plan: false, junction: 'four' }),
  'Kelvin foam': () => (STREET ? T.patternNetwork(T.kelvinSkeleton((4 * P) / Math.SQRT2, S), { n }) : T.patternCity({ kind: 'kelvin', K, B, n })),
  'diamond': () => (STREET ? T.patternNetwork(T.diamondSkeleton((4 * P) / Math.sqrt(3), S), { n }) : T.patternCity({ kind: 'diamond', K, B, n })),
  'Voronoi, random': () => T.patternCity({ kind: 'voronoi', K, B, n, relax: 0, seed: VSEED }),
  'Voronoi, relaxed': () => T.patternCity({ kind: 'voronoi', K, B, n, relax: 12, seed: VSEED }),
  'Kelvin, rings': () => T.patternCity({ kind: 'kelvin', K, B, n, junction: 'rings' }),
  'diamond, rings': () => T.patternCity({ kind: 'diamond', K, B, n, junction: 'rings' }),
  'Voronoi random, rings': () => T.patternCity({ kind: 'voronoi', K, B, n, relax: 0, seed: VSEED, junction: 'rings' }),
  'Voronoi relaxed, rings': () => T.patternCity({ kind: 'voronoi', K, B, n, relax: 12, seed: VSEED, junction: 'rings' }),
};
if (process.env.ONLY) for (const k of Object.keys(DESIGNS)) if (!process.env.ONLY.split('|').includes(k)) delete DESIGNS[k];
const jobs = []; for (const d of Object.keys(DESIGNS)) for (const c of CENTRES) for (const l of LOADS) jobs.push([d, c, l]);

function landFor(centres) {
  const box = [[0, 0, 0], Array(3).fill(S)];
  for (let seed = 1; ; seed++) { const land = A.sampleLand(rng(seed), box, 1.5 * P); if (land.centres.length === centres) return land; }
}
function shape(net) {
  // a roundabout is one junction (its mouths are nodes); road is the streets centre to centre where the net says so
  const streets = net.links.filter((L) => !L.ring), lens = streets.map((L) => L.len).sort((a, b) => a - b);
  const deg = new Map(); for (const L of streets) for (const x of [L.from, L.to]) { const v = net.nodes[x].junction ?? x; deg.set(v, (deg.get(v) || 0) + 1); }
  const d = [...deg.values()];
  return { junctions: deg.size, lit: net.nodes.filter((nd) => nd.phases.length >= 2).length, rings: net.rings || 0, streets: streets.length, road: net.skRoad ?? road(net), street: lens[lens.length >> 1], meanDeg: d.reduce((a, b) => a + b, 0) / d.length };
}
function run([design, centres, load]) {
  const land = landFor(centres), demand = load * PEAK * K ** 3;
  // the fast model
  const G = A.fromNet(DESIGNS[design]()), { H, J } = A.landOnZones(G, land.homes, land.jobs), Ht = H.reduce((a, b) => a + b), Jt = J.reduce((a, b) => a + b);
  const e = A.equilibrium(G, { P: H.map((h) => (h / Ht) * demand), A: J.map((j) => (j / Jt) * demand), beta: BETA }, { iters: 60 });
  // the micro simulation
  const net = accel(DESIGNS[design]()), C = N.makeSim(net, { mode: 'signals', seed: 5, fill: 0.5 }); useLand(C, land); C.demand = demand;
  const act = []; let t4 = 0, trips4 = 0, time4 = 0;
  for (let m = 1; m <= MINS; m++) { for (let i = 0; i < 300; i++) N.step(C, 0.2); act.push(C.active.size); if (m === MINS - 4) { trips4 = C.stats.trips; time4 = C.stats.tripTime; t4 = C.t; } }
  const done = ((C.stats.trips - trips4) / (C.t - t4)) * 3600, grow = (act[act.length - 1] - act[act.length - 5]) / 4, active = act[act.length - 1];
  return { design, centres, load, demand, fast: e.meanTime, gap: e.gap, done, trip: (C.stats.tripTime - time4) / (C.stats.trips - trips4), active, grow,
    steady: done > 0.9 * demand && grow < 0.02 * active + 0.1 * demand / 60, shape: shape(net) };
}
if (process.env.PAT_WORKER) { const w = +process.env.PAT_WORKER - 1; for (let i = w; i < jobs.length; i += W) process.send(run(jobs[i])); process.exit(0); }
else if (process.argv[1].endsWith('patterns.mjs')) {
  const out = []; let alive = W;
  for (let w = 1; w <= W; w++) { const ch = fork(process.argv[1], process.argv.slice(2), { env: { ...process.env, PAT_WORKER: String(w) } }); ch.on('message', (m) => { out.push(m); console.error(`${out.length}/${jobs.length}`); }); ch.on('exit', () => { if (--alive === 0) report(); }); }
  function report() {
    save(out, { K, MINS });
    console.log(STREET ? `A cube of city ${S} m a side; junction centres 72 m apart in every pattern.\n` : `A cube of city ${S} m a side; each pattern's road scaled to the grid's ${(target / 1000).toFixed(1)} km.\n`);
    console.log('| pattern | junctions (lit, rings) | streets | road | street, median | streets a junction |\n|---|---|---|---|---|---|');
    for (const d of Object.keys(DESIGNS)) { const s = out.find((r) => r.design === d).shape; console.log(`| ${d} | ${s.junctions} (${s.lit}, ${s.rings}) | ${s.streets} | ${(s.road / 1000).toFixed(1)} km | ${s.street.toFixed(0)} m | ${s.meanDeg.toFixed(2)} |`); }
    console.log(`\nMicro simulation (fast model's commute in brackets). Demand ${LOADS.map((l) => `×${l} = ${(l * PEAK * K ** 3).toFixed(0)}`).join(', ')} trips an hour.\n`);
    console.log(`| pattern | centres | ${LOADS.map((l) => `×${l}`).join(' | ')} |\n|---|---|${LOADS.map(() => '---').join('|')}|`);
    for (const d of Object.keys(DESIGNS)) for (const c of CENTRES) {
      const cells = LOADS.map((l) => { const r = out.find((x) => x.design === d && x.centres === c && x.load === l); return `${r.steady ? `steady, ${r.trip.toFixed(0)} s` : `locking: ${r.done.toFixed(0)} done`} (${r.fast.toFixed(0)} s)`; });
      console.log(`| ${d} | ${c} | ${cells.join(' | ')} |`);
    }
  }
}
