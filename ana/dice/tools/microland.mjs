// The micro simulation on land-use trips: each junction design × a city of one centre and of four × three loads,
// 4 dice a side, 12 simulated minutes. Says whether the city keeps up (completed trips match demand and the number of
// cars on the road holds) or is locking up (the cars on the road keep climbing). Forked workers, one run each.
// node ana/dice/tools/microland.mjs [K=4] [minutes=12] [workers=4] [block=60] [n=4]
// n is the street tube's cells a side (4: 4 driving lanes a street; 6: 16). LOADS=0.5,1,2 sets the loads.
// The demand is 180 trips an hour for each 60 m cube of block (people ∝ block volume); PER_BLOCK=1 keeps it at 180 a
// block whatever its size, which isolates the longer roads from the extra people.
import { fork } from 'node:child_process';
import * as N from '../js/net.js';
import * as A from '../js/assign.js';
import { useLand } from '../js/landtrips.js';
import { gridNetwork } from '../js/grid.js';
import { ringNetwork } from '../js/rings.js';
import { rng } from '../js/dice.js';
import { save, accel } from './record.mjs';

const [K = 4, MINS = 12, W = 4, B = 60, n = 4] = process.argv.slice(2, 7).map(Number), P = B + 3 * n, PER = process.env.PER_BLOCK ? 1 : (B / 60) ** 3;
const DESIGNS = { 'six-way, lights': () => gridNetwork({ dim: 3, K, B, n, plan: false }), 'woodpile, lights': () => gridNetwork({ dim: 3, K, B, n, plan: false, junction: 'four' }),
  'crown': () => ringNetwork({ dim: 3, K, B, n, kind: 'crown' }), 'gap rings': () => ringNetwork({ dim: 3, K, B, n, kind: 'gap' }) };
const CENTRES = [1, 4], LOADS = process.env.LOADS ? process.env.LOADS.split(',').map(Number) : [0.5, 1, 1.5], PEAK = 180;   // 180 trips an hour a block: 1,200 people, 15% driving
const jobs = []; for (const d of Object.keys(DESIGNS)) for (const c of CENTRES) for (const l of LOADS) jobs.push([d, c, l]);

export function run([design, centres, load]) {
  const box = [[0, 0, 0], Array(3).fill(K * P + 12)]; let seed = 1, land;
  for (;; seed++) { land = A.sampleLand(rng(seed), box, 1.5 * P); if (land.centres.length === centres) break; }
  const C = N.makeSim(accel(DESIGNS[design]()), { mode: 'signals', seed: 5, fill: 0.5 }); useLand(C, land); C.demand = load * PEAK * PER * K ** 3;
  const act = []; let t4 = 0, trips4 = 0, time4 = 0;
  for (let m = 1; m <= MINS; m++) { for (let i = 0; i < 300; i++) N.step(C, 0.2); act.push(C.active.size); if (m === MINS - 4) { trips4 = C.stats.trips; time4 = C.stats.tripTime; t4 = C.t; } }
  const done = ((C.stats.trips - trips4) / (C.t - t4)) * 3600, grow = (act[act.length - 1] - act[act.length - 5]) / 4;
  return { design, centres, load, demand: C.demand, done, trip: (C.stats.tripTime - time4) / (C.stats.trips - trips4), active: act[act.length - 1], grow, seed };
}
if (process.env.MICRO_WORKER) { const w = +process.env.MICRO_WORKER - 1; for (let i = w; i < jobs.length; i += W) process.send(run(jobs[i])); process.exit(0); }
const out = []; let alive = W;
for (let w = 1; w <= W; w++) { const ch = fork(process.argv[1], process.argv.slice(2), { env: { ...process.env, MICRO_WORKER: String(w) } }); ch.on('message', (m) => out.push(m)); ch.on('exit', () => { if (--alive === 0) report(); }); }
function report() {
  save(out, { K, MINS, B, n, per: PER, peak: PEAK });
  console.log(`| design | centres | load | demand /h | completed /h | trip | cars on the road | change a minute | verdict |\n|---|---|---|---|---|---|---|---|---|`);
  for (const [d, c, l] of jobs) { const r = out.find((x) => x.design === d && x.centres === c && x.load === l);
    const steady = r.done > 0.9 * r.demand && r.grow < 0.02 * r.active + 0.1 * r.demand / 60;   // the floor: a few cars a minute is noise when few are out
    console.log(`| ${d} | ${c} | ×${l} | ${r.demand.toFixed(0)} | ${r.done.toFixed(0)} | ${r.trip.toFixed(0)} s | ${r.active} | ${r.grow >= 0 ? '+' : ''}${r.grow.toFixed(0)} | ${steady ? 'steady' : 'locking'} |`); }
}
