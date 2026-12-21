// Junction designs judged over many cities: each sampled city (random centres of jobs, homes around them) is put on
// every design's roads, its trips spread by the gravity model and routed to equilibrium (js/assign.js), at a
// realistic peak load and at five times that. Reports, per design: mean commute, access time, the worst 10% of
// cities, how often it is the best, and its regret (its commute minus the best design's in the same city).
// node ana/dice/tools/robust.mjs [K=5] [cities=120] [workers=4] [out.json]   (~30 min at the defaults on 4 cores)
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import * as A from '../js/assign.js';
import { gridNetwork } from '../js/grid.js';
import { ringNetwork } from '../js/rings.js';
import { rng, IDM } from '../js/dice.js';
import { PITCH } from '../js/lanes.js';
import { save } from './record.mjs';

const [K = 5, N = 120, W = 4] = process.argv.slice(2, 5).map(Number), OUT = process.argv[5];
export const DESIGNS = {
  'six-way, lights': (K) => gridNetwork({ dim: 3, K, n: 4, plan: false }),
  'four-way woodpile, lights': (K) => gridNetwork({ dim: 3, K, n: 4, plan: false, junction: 'four' }),
  'crown roundabouts': (K) => ringNetwork({ dim: 3, K, kind: 'crown' }),
  'flat rings, third street through': (K) => ringNetwork({ dim: 3, K, kind: 'gap' }),
};
// the people: a 60 m cube block of 3.6 m storeys at 50 m² a person holds 1,200; 15% drive in the peak hour
const B = 60, Wd = 4 * PITCH, P = B + Wd, PEOPLE = (B ** 3 / 3.6) / 50, PEAK = 0.15, BETA = 1 / 120, LEVELS = [1, 5];

function city(seed, Gs) {
  const box = [[0, 0, 0], Array(3).fill(K * P + Wd)], out = { seed, runs: {} };
  for (const [name, G] of Object.entries(Gs)) for (const lvl of LEVELS) {
    const land = A.sampleLand(rng(seed), box, 1.5 * P), { H, J } = A.landOnZones(G, land.homes, land.jobs);
    const trips = lvl * PEOPLE * PEAK * K ** 3, Ht = H.reduce((a, b) => a + b), Jt = J.reduce((a, b) => a + b);
    const e = A.equilibrium(G, { P: H.map((h) => (h / Ht) * trips), A: J.map((j) => (j / Jt) * trips), beta: BETA }, { iters: lvl > 1 ? 80 : 40 });
    out.centres = land.centres.length;
    (out.runs[lvl] ??= {})[name] = { commute: e.meanTime, access: A.accessTime(e.cost, H, J, BETA), gap: e.gap };
  }
  return out;
}

if (process.argv[1].endsWith('robust.mjs') && process.env.ROBUST_WORKER) {
  const w = +process.env.ROBUST_WORKER - 1, Gs = Object.fromEntries(Object.entries(DESIGNS).map(([k, f]) => [k, A.fromNet(f(K))]));
  for (let s = 1 + w; s <= N; s += W) process.send(city(s, Gs));
  process.exit(0);
} else if (process.argv[1].endsWith('robust.mjs')) {
  const results = []; let alive = W; const t0 = Date.now();
  for (let w = 1; w <= W; w++) {
    const ch = fork(process.argv[1], process.argv.slice(2), { env: { ...process.env, ROBUST_WORKER: String(w) } });
    ch.on('message', (m) => { results.push(m); if (results.length % 10 === 0) console.error(`${results.length}/${N} cities, ${((Date.now() - t0) / 60000).toFixed(1)} min`); });
    ch.on('exit', () => { if (--alive === 0) report(); });
  }
  function report() {
    results.sort((a, b) => a.seed - b.seed);
    if (OUT) writeFileSync(OUT, JSON.stringify({ K, N, PEOPLE, PEAK, BETA, results }));
    save(results, { K, N, PEOPLE, PEAK, BETA });
    const names = Object.keys(DESIGNS);
    for (const lvl of LEVELS) {
      console.log(`\n${lvl === 1 ? 'Realistic peak' : `${lvl}× the peak`}: ${(lvl * PEOPLE * PEAK * K ** 3).toFixed(0)} trips an hour, ${K} dice a side, ${results.length} cities`);
      console.log('| design | commute, mean | worst 10% of cities | access time | best in | regret, mean | regret, worst | equilibrium gap, worst |');
      console.log('|---|---|---|---|---|---|---|---|');
      for (const nm of names) {
        const xs = results.map((r) => r.runs[lvl][nm]), c = xs.map((x) => x.commute).sort((a, b) => a - b), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
        const worst10 = mean(c.slice(Math.floor(c.length * 0.9))), reg = results.map((r) => r.runs[lvl][nm].commute - Math.min(...names.map((m) => r.runs[lvl][m].commute)));
        const best = results.filter((r) => names.every((m) => r.runs[lvl][m].commute >= r.runs[lvl][nm].commute)).length;
        console.log(`| ${nm} | ${mean(c).toFixed(0)} s | ${worst10.toFixed(0)} s | ${mean(xs.map((x) => x.access)).toFixed(0)} s | ${best} of ${results.length} | ${mean(reg).toFixed(1)} s | ${Math.max(...reg).toFixed(0)} s | ${(100 * Math.max(...xs.map((x) => x.gap))).toFixed(1)}% |`);
      }
    }
  }
}
