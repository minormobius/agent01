// Capacity, and what sets it. For each design × bridge fraction × seed: the most demand the city sustains (bisection
// on the load, each test a micro simulation with trips from land and the steady test of tools/steady.mjs), and, on
// the routes cars take, the distance between conflict points (junctions of three or more streets; a bridge's bends
// are not), the route length and its detour over the straight line. The question (README, *What sets capacity*):
// does capacity follow the storage between conflict points, whatever the pattern?
// node ana/dice/tools/capacity.mjs [K=4] [minutes=10] [workers=4] [seeds=3]
// DESIGNS='cube|diamond|kelvin' (also 'flat', our world's grid at the same K, and 'flat@8', at 8 a side: the cube's 64
// blocks laid flat; a flat city's load ×1 is 180 trips an hour a block, as the cube's, and it is never bridged; also
// 'physarum' or 'physarum@<mu>[@<spacing>[d]]', a street plan grown by js/physarum.js on the cube's road, from each seed's
// land, or uniform demand with PHYS_DEMAND=uniform; mu defaults to PHYS_MU or 1, spacing to P/2, d offers face diagonals;
// never bridged), FRACTIONS='0,0.25,0.5', EVEN=1 (also 0.5 placed evenly), JUNCTION=lights|rings, STEPS=5.
import { fork } from 'node:child_process';
import * as N from '../js/net.js';
import * as A from '../js/assign.js';
import * as T from '../js/patterns.js';
import * as Ph from '../js/physarum.js';
import { gridNetwork } from '../js/grid.js';
import { useLand } from '../js/landtrips.js';
import { rng } from '../js/dice.js';
import { save, accel } from './record.mjs';
import { steadyRun } from './steady.mjs';

const [K = 4, MINS = 10, W = 4, SEEDS = 3] = process.argv.slice(2, 6).map(Number), B = 60, n = 4, Wd = 3 * n, P = B + Wd, S = K * P + Wd, PEAK = 180 * K ** 3;
/** A design's ground: 'flat' and 'flat@k' are our world's grid (k a side, default K); the rest fill a cube K a side. */
const ground = (d) => d.startsWith('flat') ? { dim: 2, K: +(d.split('@')[1] || K) } : { dim: 3, K };
const peakOf = (d) => { const g = ground(d); return 180 * g.K ** g.dim; }, sideOf = (d) => ground(d).K * P + Wd;
const DESIGNS = (process.env.DESIGNS || 'cube|diamond|kelvin').split('|'), FRACTIONS = (process.env.FRACTIONS || '0,0.25,0.5').split(',').map(Number);
const JUNCTION = process.env.JUNCTION || 'lights', STEPS = +(process.env.STEPS || 5), LO = +(process.env.LO || 0.25), HI = +(process.env.HI || 2.5);
const configs = [];
const unbridged = (d) => d.startsWith('flat') || d.startsWith('physarum');
for (const d of DESIGNS) for (const f of FRACTIONS) if (!(f && unbridged(d))) for (let seed = 1; seed <= SEEDS; seed++) configs.push({ d, f, mode: 'random', seed });
if (process.env.EVEN === '1') for (const d of DESIGNS.filter((x) => !unbridged(x))) for (let seed = 1; seed <= SEEDS; seed++) configs.push({ d, f: 0.5, mode: 'even', seed });

/** A Physarum city: 'physarum@<mu>@<spacing>[d]' (see the header), grown from `land` unless PHYS_DEMAND=uniform. */
export function physarum(d, land, seed) {
  const [, mu = process.env.PHYS_MU || 1, a] = d.split('@');
  return Ph.physarumCity({ K, B, n, mu: +mu, a: a ? parseFloat(a) : undefined, diag: !!a && a.endsWith('d'), land: process.env.PHYS_DEMAND === 'uniform' ? null : land, seed, junction: JUNCTION });
}
/** The city for a config: bridge seeds redrawn (seed, seed + 100, …) until it reaches everywhere. */
function city({ d, f, mode, seed }, land) {
  if (d.startsWith('physarum')) { const net = accel(physarum(d, land, seed)), C = N.makeSim(net, { mode: 'signals', seed: 5 + seed, fill: 0.5 }); return N.stronglyConnected(C) ? { net, redraws: 0 } : null; }
  for (let t = 0; t < 10; t++) {
    const g = ground(d), net = accel(g.dim === 2 ? Object.assign(gridNetwork({ dim: 2, K: g.K, B, n }), { skRoad: 2 * g.K * (g.K + 1) * P })
      : T.patternCity({ kind: d, K, B, n, junction: JUNCTION, bridges: f ? { fraction: f, seed: seed + 100 * t, mode } : null }));
    const C = N.makeSim(net, { mode: 'signals', seed: 5 + seed, fill: 0.5 });
    if (N.stronglyConnected(C)) return { net, redraws: t };
  }
  return null;
}
/** On the routes cars take (200 trips, ends at junctions with parking drawn by the land's homes and jobs): metres per conflict point, route length, detour. */
export function routes(net, land, seed) {
  const C = N.makeSim(net, { mode: 'signals', seed: 5 + seed, fill: 0.5 }); useLand(C, land);
  const rnd = rng(77 + seed), linkOf = new Map(); for (const L of C.links) { linkOf.set(`${L.from},${L.to}`, L); linkOf.set(`${L.to},${L.from}`, L); }
  const ends = C.nodes.filter((nd) => [...nd.line.keys()].some((id) => C.links[id].roles.some((r) => r === 0))), hw = ends.map((nd) => land.homes(nd.pos)), jw = ends.map((nd) => land.jobs(nd.pos));
  const pickBy = (w) => { const t = rnd() * w.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < w.length; i++) { acc += w[i]; if (acc >= t) return i; } return w.length - 1; };
  let dist = 0, segs = 0, straight = 0, conflicts = 0, trips = 0;
  for (let k = 0; k < 200; k++) {
    const a = ends[pickBy(hw)].id, b = ends[pickBy(jw)].id;
    if (a === b) continue; const r = N.routeOf(C, a, b); if (!r) continue;
    let d = 0, c = 0; for (let i = 1; i < r.length; i++) { d += linkOf.get(`${r[i - 1]},${r[i]}`).span; if (i < r.length - 1 && C.nodes[r[i]].line.size >= 3) c++; }
    dist += d; conflicts += c; segs += c + 1; straight += Math.hypot(...C.nodes[a].pos.map((v, i) => v - C.nodes[b].pos[i])); trips++;
  }
  return { perConflict: dist / segs, route: dist / trips, detour: dist / straight, conflicts: conflicts / trips };
}
/** Does the city sustain this load? The steady test of tools/steady.mjs (the slope of the cars on the road). */
function sustains(net, land, load, seed, peak = PEAK) {
  const C = N.makeSim(net, { mode: 'signals', seed: 5 + seed, fill: 0.5 }); useLand(C, land); C.demand = load * peak;
  return steadyRun(C, MINS).ok;
}
function run(cfg) {
  const t0 = Date.now(), g = ground(cfg.d), land = A.sampleLand(rng(cfg.seed), [Array(g.dim).fill(0), Array(g.dim).fill(sideOf(cfg.d))], 1.5 * P), built = city(cfg, land);
  if (!built) return { ...cfg, failed: 'never connected' };
  const { net, redraws } = built;
  // bisection in log load between LO (assumed sustained) and HI (assumed not)
  let lo = LO, hi = HI; const tests = [];
  for (let s = 0; s < STEPS; s++) { const mid = Math.sqrt(lo * hi), ok = sustains(net, land, mid, cfg.seed, peakOf(cfg.d)); tests.push([mid, ok]); if (ok) lo = mid; else hi = mid; }
  return { ...cfg, dim: g.dim, Kd: g.K, peak: peakOf(cfg.d), redraws, capacity: Math.sqrt(lo * hi), lo, hi, tests, ...routes(net, land, cfg.seed), bridged: net.bridged, sites: net.bridgeSites, road: net.skRoad, lanes: net.links[0].roles.filter((r) => r === 1).length, junctions: net.nodes.filter((nd) => nd.line.size >= 3).length, phys: net.phys, seconds: (Date.now() - t0) / 1000 };
}
if (process.env.CAP_WORKER) { const w = +process.env.CAP_WORKER - 1; for (let i = w; i < configs.length; i += W) process.send(run(configs[i])); process.exit(0); }
else if (process.argv[1].endsWith('capacity.mjs')) {
  const out = []; let alive = W;
  for (let w = 1; w <= W; w++) { const ch = fork(process.argv[1], process.argv.slice(2), { env: { ...process.env, CAP_WORKER: String(w) } }); ch.on('message', (m) => { out.push(m); console.error(`${out.length}/${configs.length}`); }); ch.on('exit', () => { if (--alive === 0) report(); }); }
  function report() {
    save(out, { K, MINS, steps: STEPS, lo: LO, hi: HI, peak: PEAK, physDemand: process.env.PHYS_DEMAND || 'land', physMu: process.env.PHYS_MU || null });
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => Math.sqrt(a.reduce((x, y) => x + (y - mean(a)) ** 2, 0) / Math.max(1, a.length - 1));
    console.log(`A cube of city ${S} m a side, ${JUNCTION}; load ×1 = ${PEAK} trips an hour. Capacity by ${STEPS} bisection steps between ×${LO} and ×${HI} (±${((Math.pow(HI / LO, 1 / 2 ** STEPS) - 1) * 50).toFixed(0)}%), ${MINS}-minute tests.\n`);
    console.log('| design | bridges | capacity, mean ± sd (seeds) | m per conflict | conflicts a trip | route | detour |\n|---|---|---|---|---|---|---|');
    const keys = [...new Set(out.map((r) => `${r.d}|${r.f}|${r.mode}`))];
    for (const k of keys) {
      const rs = out.filter((r) => `${r.d}|${r.f}|${r.mode}` === k && !r.failed), [d, f, mode] = k.split('|');
      if (!rs.length) { console.log(`| ${d} | ${f} ${mode} | never connected | | | | |`); continue; }
      const c = rs.map((r) => r.capacity);
      console.log(`| ${d} | ${+f ? `${(+f * 100).toFixed(0)}% ${mode}` : 'none'} | ×${mean(c).toFixed(2)} ± ${sd(c).toFixed(2)} (${c.map((x) => x.toFixed(2)).join(', ')}) | ${mean(rs.map((r) => r.perConflict)).toFixed(0)} m | ${mean(rs.map((r) => r.conflicts)).toFixed(1)} | ${mean(rs.map((r) => r.route)).toFixed(0)} m | ${mean(rs.map((r) => r.detour)).toFixed(2)} |`);
    }
    // the collapse: log capacity against log metres per conflict, and against the detour, over every run
    const ok = out.filter((r) => !r.failed), x = ok.map((r) => Math.log(r.perConflict)), z = ok.map((r) => Math.log(r.detour)), y = ok.map((r) => Math.log(r.capacity));
    const corr = (a, b) => { const ma = mean(a), mb = mean(b); let s = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb); };
    const rxy = corr(x, y), rzy = corr(z, y), rxz = corr(x, z), partial = (rxy - rzy * rxz) / Math.sqrt((1 - rzy ** 2) * (1 - rxz ** 2));
    console.log(`\nOver all ${ok.length} runs: corr(log capacity, log m per conflict) = ${rxy.toFixed(2)}; corr(log capacity, log detour) = ${rzy.toFixed(2)}; the first with detour held fixed = ${partial.toFixed(2)}.`);
    console.log('\nruns: ' + JSON.stringify(ok.map((r) => ({ d: r.d, f: r.f, mode: r.mode, seed: r.seed, cap: +r.capacity.toFixed(3), perConflict: +r.perConflict.toFixed(1), detour: +r.detour.toFixed(3), conflicts: +r.conflicts.toFixed(2), redraws: r.redraws }))));
  }
}
