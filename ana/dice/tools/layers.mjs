// Does a highway layer free the ground's streets? (LAYERS.md, step 2.) The designs that lock at the realistic peak
// for want of storage, and the grid for reference, each with no highway and with highway layers of a few spacings
// (js/layers.js addHighways), on the same land, at three loads, in the micro simulation (trips from land, 12
// simulated minutes, the steady test of tools/patterns.mjs). Micro only: the fast model has no yields at ramps yet.
// node ana/dice/tools/layers.mjs [K=4] [minutes=12] [workers=4]
// SPACINGS='0,150,100' (0: no highway), ONLY='a|b', LOADS='0.5,1,1.5'.
import { fork } from 'node:child_process';
import * as N from '../js/net.js';
import * as A from '../js/assign.js';
import * as T from '../js/patterns.js';
import * as LY from '../js/layers.js';
import { useLand } from '../js/landtrips.js';
import { gridNetwork } from '../js/grid.js';
import { rng } from '../js/dice.js';
import { save, accel } from './record.mjs';

const [K = 4, MINS = 12, W = 4] = process.argv.slice(2, 5).map(Number), B = 60, n = 4, Wd = 3 * n, P = B + Wd, S = K * P + Wd;
const CENTRES = [1, 4], LOADS = process.env.LOADS ? process.env.LOADS.split(',').map(Number) : [0.5, 1, 1.5], PEAK = 180;
const SPACINGS = process.env.SPACINGS ? process.env.SPACINGS.split(',').map(Number) : [0, 150, 100];
const GROUNDS = {
  'grid, six-way': () => gridNetwork({ dim: 3, K, B, n, plan: false }),
  'diamond, lights': () => T.patternCity({ kind: 'diamond', K, B, n }),
  'Kelvin, rings': () => T.patternCity({ kind: 'kelvin', K, B, n, junction: 'rings' }),
  'diamond, rings': () => T.patternCity({ kind: 'diamond', K, B, n, junction: 'rings' }),
  'Voronoi random, rings': () => T.patternCity({ kind: 'voronoi', K, B, n, relax: 0, seed: 3, junction: 'rings' }),
};
if (process.env.ONLY) for (const k of Object.keys(GROUNDS)) if (!process.env.ONLY.split('|').includes(k)) delete GROUNDS[k];
// BUDGET=1: the highway and its ramps come out of the ground's road (patterns only: the grid cannot shrink), so the city
// has the grid's road in all. The ground is built twice: once to measure the highway it gets, once on what is left.
const BUDGET = process.env.BUDGET === '1';
const PAT = { 'diamond, lights': { kind: 'diamond' }, 'Kelvin, rings': { kind: 'kelvin', junction: 'rings' }, 'diamond, rings': { kind: 'diamond', junction: 'rings' }, 'Voronoi random, rings': { kind: 'voronoi', relax: 0, seed: 3, junction: 'rings' } };
if (BUDGET) delete GROUNDS['grid, six-way'];
const build = (g, sp) => {
  const net = GROUNDS[g](); if (!sp) return net;
  LY.addHighways(net, { spacing: sp }); if (!BUDGET) return net;
  const extra = net.highway.road + net.highway.rampRoad, net2 = T.patternCity({ K, B, n, ...PAT[g], road: net.target - extra });
  LY.addHighways(net2, { spacing: sp }); net2.groundRoad = net2.skRoad; return net2;
};
const jobs = []; for (const g of Object.keys(GROUNDS)) for (const sp of SPACINGS) for (const c of CENTRES) for (const l of LOADS) jobs.push([g, sp, c, l]);

function landFor(centres) {
  const box = [[0, 0, 0], Array(3).fill(S)];
  for (let seed = 1; ; seed++) { const land = A.sampleLand(rng(seed), box, 1.5 * P); if (land.centres.length === centres) return land; }
}
function run([g, sp, centres, load]) {
  const land = landFor(centres), demand = load * PEAK * K ** 3;
  const net = accel(build(g, sp)), C = N.makeSim(net, { mode: 'signals', seed: 5, fill: 0.5 }); useLand(C, land); C.demand = demand;
  const act = []; let t4 = 0, trips4 = 0, time4 = 0, hwCars = 0, samples = 0;
  for (let m = 1; m <= MINS; m++) {
    for (let i = 0; i < 300; i++) N.step(C, 0.2);
    act.push(C.active.size); if (m === MINS - 4) { trips4 = C.stats.trips; time4 = C.stats.tripTime; t4 = C.t; }
    if (m > MINS - 4) { samples++; for (const car of C.active) if (car.state === 'drive' && C.links[C.lanes[car.lane].link].layer > 0) hwCars++; }
  }
  const done = ((C.stats.trips - trips4) / (C.t - t4)) * 3600, grow = (act[act.length - 1] - act[act.length - 5]) / 4, active = act[act.length - 1];
  // where the waiting is: cars stopped on links leading into ramp feet, into highway nodes, into the rest
  const wait = { ramp: 0, ground: 0 };
  for (const car of C.active) if (car.state === 'drive' && car.v < 0.5) { const L = C.links[C.lanes[car.lane].link], lane = C.lanes[car.lane], nd = C.nodes[lane.dir > 0 ? L.to : L.from]; if (nd.rampFoot || nd.highway || L.ramp) wait.ramp++; else wait.ground++; }
  return { g, sp, centres, load, demand, done, trip: (C.stats.tripTime - time4) / (C.stats.trips - trips4), active, grow, onHighway: samples ? hwCars / samples : 0, wait,
    steady: done > 0.9 * demand && grow < 0.02 * active + 0.1 * demand / 60, hw: net.highway ? { road: net.highway.road, ramps: net.highway.ramps, rampRoad: net.highway.rampRoad, ground: net.skRoad } : null };
}
if (process.env.LAY_WORKER) { const w = +process.env.LAY_WORKER - 1; for (let i = w; i < jobs.length; i += W) process.send(run(jobs[i])); process.exit(0); }
else if (process.argv[1].endsWith('layers.mjs')) {
  const out = []; let alive = W;
  for (let w = 1; w <= W; w++) { const ch = fork(process.argv[1], process.argv.slice(2), { env: { ...process.env, LAY_WORKER: String(w) } }); ch.on('message', (m) => { out.push(m); console.error(`${out.length}/${jobs.length}`); }); ch.on('exit', () => { if (--alive === 0) report(); }); }
  function report() {
    save(out, { K, MINS });
    console.log(`A cube of city ${S} m a side. Demand ${LOADS.map((l) => `×${l} = ${(l * PEAK * K ** 3).toFixed(0)}`).join(', ')} trips an hour.\n`);
    console.log(`${BUDGET ? 'The highway and ramps come out of the ground\'s road.\n\n' : ''}| ground | highway | ramps | highway + ramps | ground road |\n|---|---|---|---|---|`);
    for (const g of Object.keys(GROUNDS)) for (const sp of SPACINGS) { const r = out.find((x) => x.g === g && x.sp === sp); if (sp) console.log(`| ${g} | every ${sp} m | ${r.hw.ramps} | ${(r.hw.road / 1000).toFixed(1)} + ${(r.hw.rampRoad / 1000).toFixed(1)} km | ${r.hw.ground ? (r.hw.ground / 1000).toFixed(1) + ' km' : '—'} |`); }
    console.log(`\n| ground | highway | centres | ${LOADS.map((l) => `×${l}`).join(' | ')} |\n|---|---|---|${LOADS.map(() => '---').join('|')}|`);
    for (const g of Object.keys(GROUNDS)) for (const sp of SPACINGS) for (const c of CENTRES) {
      const cells = LOADS.map((l) => { const r = out.find((x) => x.g === g && x.sp === sp && x.centres === c && x.load === l);
        return `${r.steady ? `steady, ${r.trip.toFixed(0)} s` : `locking: ${r.done.toFixed(0)} done`}${sp ? `; ${r.onHighway.toFixed(0)} up, stopped ${r.wait.ramp} at ramps / ${r.wait.ground}` : ''}`; });
      console.log(`| ${g} | ${sp ? `every ${sp} m` : 'none'} | ${c} | ${cells.join(' | ')} |`);
    }
  }
}
