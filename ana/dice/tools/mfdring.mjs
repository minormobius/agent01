// The ring test against Daganzo & Geroliminis (2008), pre-registered in ana/papers/p1/PREREG-MFD.md: a one-lane ring
// of N = 48 junctions 72 m apart (js/ring.js), cars placed evenly, warmed 10 min and measured 20 (the flow through the
// junctions, a lane, against the density). Three parts: `one` (a light at one junction only: the queue discharge qB
// that calibrates the theory's effective green), `lit` (a light at every junction, the 15 pre-registered densities),
// `unlit` (no lights, the control: q should be IDM's equilibrium flow at that spacing). The theory is mfd.js's; the
// comparison is the paper's (build.mjs). ACCEL=1 is the paper's crossing (the test was registered for it).
// node ana/dice/tools/mfdring.mjs [workers=4] [warm=600] [run=1200]
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ringNetwork, ringSim, measureRing } from '../js/ring.js';
import { IDM, idmEquilibrium } from '../js/dice.js';
import { save, accel, ACCEL } from './record.mjs';

// The worker gets its durations in the job payload, never from argv: until 2026-12-15 it parsed argv too, read the
// JSON string as warm (NaN, so `0 < NaN` skipped the warm-up) and fell back to the default run (astra, c-759bf305f6f7a).
const JOB = process.argv[2] === '--job';
const [W = 4, WARM = 600, RUN = 1200] = JOB ? [] : process.argv.slice(2, 5).map(Number);
for (const [n, v] of [['workers', W], ['warm', WARM], ['run', RUN]]) if (!JOB && !(Number.isFinite(v) && v >= 0)) throw new Error(`mfdring: ${n} must be a finite number, got ${v}`);
const DENS = [0.005, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.11, 0.12, 0.13, 0.14];
const ONE = [0.02, 0.05, 0.08, 0.11];
const jobs = [...ONE.map((k) => ({ part: 'one', k })), ...DENS.map((k) => ({ part: 'lit', k })), ...DENS.map((k) => ({ part: 'unlit', k }))]
  .map((j) => ({ ...j, warm: WARM, run: RUN }));

function run({ part, k, warm, run }) {
  if (!(Number.isFinite(warm) && Number.isFinite(run))) throw new Error(`mfdring job: warm ${warm}, run ${run} must be finite`);
  const net = accel(ringNetwork({ signals: part === 'unlit' ? false : part === 'one' ? [0] : true, oneLane: true }));
  const C = ringSim(net, Math.round(k * net.ring.N * net.ring.span));
  const m = measureRing(C, { warm, run });
  return { part, warm, run, warmTicks: m.warmTicks, runTicks: m.runTicks, k: m.k, kNominal: k, q: m.q, cars: m.cars, cycle: m.cycle, squeezed: C.stats.squeezed, idmEq: idmEquilibrium(1 / m.k - IDM.L).q };
}

if (JOB) { process.send(run(JSON.parse(process.argv[3]))); process.exit(0); }
if (!ACCEL) console.error('note: ACCEL is not set; the registered test is for ACCEL=1');
const out = []; let next = 0;
await new Promise((done) => {
  let live = 0;
  const go = () => {
    if (next >= jobs.length) { if (!live) done(); return; }
    const j = jobs[next++]; live++;
    const p = fork(fileURLToPath(import.meta.url), ['--job', JSON.stringify(j)], { env: process.env });
    p.on('message', (r) => { out.push(r); console.error(`${r.part} k ${r.k.toFixed(4)} q ${r.q.toFixed(4)}`); });
    p.on('exit', () => { live--; go(); });
  };
  for (let i = 0; i < W; i++) go();
});
const order = { one: 0, lit: 1, unlit: 2 };
out.sort((a, b) => order[a.part] - order[b.part] || a.k - b.k);
console.log('part   k (veh/m)  q (veh/s)  IDM eq    squeezed');
for (const r of out) console.log(`${r.part.padEnd(6)} ${r.k.toFixed(4).padStart(9)}  ${r.q.toFixed(4).padStart(9)}  ${r.idmEq.toFixed(4).padStart(7)}  ${String(r.squeezed).padStart(8)}`);
save(out, { warm: WARM, run: RUN });
