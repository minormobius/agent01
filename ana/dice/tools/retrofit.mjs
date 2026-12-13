// Retrofit by need. A grown city cannot re-plan its streets; it fixes the junctions that fail. Each round runs the city
// a little past its capacity, finds the junctions where most cars stand queued, and retrofits the worst of them (a
// bridge: its streets pass through in most-opposite pairs; or a ring: a roundabout in place of the lights), then
// measures capacity again. The control does the same number of retrofits at junctions drawn at random.
// The question (README, *Retrofit by need*): bridges at random cost capacity in every design; do bridges where they are
// needed buy it?
// node ana/dice/tools/retrofit.mjs [K=4] [minutes=10] [workers=4] [seeds=2]
// DESIGNS='cube|diamond', KINDS='bridge|ring' (or 'accel': the rings' control, see build), COUNTS='2,8,24' or 'none' (retrofits done after each round), RANDOM=1 (the control).
import { fork } from 'node:child_process';
import * as N from '../js/net.js';
import * as A from '../js/assign.js';
import * as T from '../js/patterns.js';
import { useLand } from '../js/landtrips.js';
import { rng } from '../js/dice.js';
import { save, accel } from './record.mjs';

const [K = 4, MINS = 10, W = 4, SEEDS = 2] = process.argv.slice(2, 6).map(Number), B = 60, n = 4, Wd = 3 * n, P = B + Wd, S = K * P + Wd, PEAK = 180 * K ** 3;
const DESIGNS = (process.env.DESIGNS || 'cube|diamond').split('|'), KINDS = (process.env.KINDS || 'bridge|ring').split('|');
const COUNTS = process.env.COUNTS === 'none' ? [] : (process.env.COUNTS || '2,8,24').split(',').map(Number), PROBE = 1.15;
const configs = [];
for (const d of DESIGNS) for (const kind of KINDS) for (const pick of process.env.RANDOM === '0' ? ['need'] : ['need', 'random']) for (let seed = 1; seed <= SEEDS; seed++) configs.push({ d, kind, pick, seed });

/** The skeleton maker at the scale that spends the grid's road (patternCity's own matching), and a builder for a set of sites. */
function maker(d) {
  const target = 3 * K * (K + 1) ** 2 * P;
  if (d === 'cube') return () => T.cubeSkeleton(P, S, Wd / 2);
  const scale = T.patternCity({ kind: d, K, B, n }).scale;
  return d === 'kelvin' ? () => T.kelvinSkeleton(scale, S) : d === 'diamond' ? () => T.diamondSkeleton(scale, S) : (() => { throw new Error(d); })();
}
// kind 'accel' is the control for rings: no ring, but granted cars pull away from where they stand (net.accelerate), which
// any ring switches on for the whole city
const build = (make, kind, sites) => accel(kind === 'accel' ? Object.assign(T.patternNetwork(make(), { n }), { accelerate: true }) : T.patternNetwork(make(), kind === 'bridge' ? { n, bridges: sites.length ? { sites } : null } : { n, ringSites: sites }));
const sim = (net, land, seed, demand) => { const C = N.makeSim(net, { mode: 'signals', seed: 5 + seed, fill: 0.5 }); useLand(C, land); if (demand) C.demand = demand; return C; };

/** Steady over the last 4 minutes; given up at minute 6 once plainly locking (as tools/capacity.mjs). */
function sustains(net, land, load, seed) {
  const demand = load * PEAK, C = sim(net, land, seed, demand), act = []; let t4 = 0, trips4 = 0, t2 = 0, trips2 = 0;
  for (let m = 1; m <= MINS; m++) {
    for (let i = 0; i < 300; i++) N.step(C, 0.2);
    act.push(C.active.size);
    if (m === 2) { t2 = C.t; trips2 = C.stats.trips; }
    if (m === 6 && ((C.stats.trips - trips2) / (C.t - t2)) * 3600 < 0.5 * demand) { if (process.env.RF_DEBUG) console.error("test", load.toFixed(2), "early", act.join(",")); return false; }
    if (m === MINS - 4) { trips4 = C.stats.trips; t4 = C.t; }
  }
  const done = ((C.stats.trips - trips4) / (C.t - t4)) * 3600, grow = (act[act.length - 1] - act[act.length - 5]) / 4;
  if (process.env.RF_DEBUG) console.error("test", load.toFixed(2), done.toFixed(0), (0.9 * demand).toFixed(0), grow, act.join(","));
  return done > 0.9 * demand && grow < 0.02 * act[act.length - 1] + 0.1 * demand / 60;
}
function capacity(net, land, seed, lo, hi, steps) {
  for (let s = 0; s < steps; s++) { const mid = Math.sqrt(lo * hi); if (sustains(net, land, mid, seed)) lo = mid; else hi = mid; }
  return Math.sqrt(lo * hi);
}
/** Where the cars stand: per skeleton junction, cars stopped on lanes heading into it, summed over samples every 10 s. */
function queues(net, land, seed, load) {
  const C = sim(net, land, seed, load * PEAK), q = new Map();
  for (let i = 0; i < MINS * 300; i++) {
    N.step(C, 0.2); if (i % 50) continue;
    for (const car of C.active) {
      if (car.state !== 'drive' || car.v >= 0.5) continue;
      const lane = C.lanes[car.lane], L = C.links[lane.link], nd = C.nodes[lane.dir > 0 ? L.to : L.from];
      if (nd.junction === undefined || nd.bridge) continue; q.set(nd.junction, (q.get(nd.junction) || 0) + 1);
    }
  }
  return q;
}
/** Metres per conflict point and detour on 200 routes (as tools/capacity.mjs). */
function routes(net, land, seed) {
  const C = sim(net, land, seed), rnd = rng(77 + seed), linkOf = new Map(); for (const L of C.links) { linkOf.set(`${L.from},${L.to}`, L); linkOf.set(`${L.to},${L.from}`, L); }
  const ends = C.nodes.filter((nd) => [...nd.line.keys()].some((id) => C.links[id].roles.some((r) => r === 0))), hw = ends.map((nd) => land.homes(nd.pos)), jw = ends.map((nd) => land.jobs(nd.pos));
  const pickBy = (w) => { const t = rnd() * w.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < w.length; i++) { acc += w[i]; if (acc >= t) return i; } return w.length - 1; };
  let dist = 0, segs = 0, straight = 0, trips = 0;
  for (let k = 0; k < 200; k++) {
    const a = ends[pickBy(hw)].id, b = ends[pickBy(jw)].id; if (a === b) continue; const r = N.routeOf(C, a, b); if (!r) continue;
    let d = 0, c = 0; for (let i = 1; i < r.length; i++) { d += linkOf.get(`${r[i - 1]},${r[i]}`).span; if (i < r.length - 1 && C.nodes[r[i]].line.size >= 3) c++; }
    dist += d; segs += c + 1; straight += Math.hypot(...C.nodes[a].pos.map((v, i) => v - C.nodes[b].pos[i])); trips++;
  }
  return { perConflict: dist / segs, detour: dist / straight };
}
function run({ d, kind, pick, seed }) {
  const land = A.sampleLand(rng(seed), [[0, 0, 0], Array(3).fill(S)], 1.5 * P), make = maker(d), rnd = rng(500 + seed);
  let sites = [], net = build(make, kind, sites);
  const sk = T.patternNetwork(make(), { n }), deg = new Map(); for (const L of sk.links) for (const id of [L.from, L.to]) { const v = sk.nodes[id].junction; deg.set(v, (deg.get(v) || 0) + 1); }
  const eligible = [...deg.keys()].filter((v) => deg.get(v) >= (kind === 'bridge' ? 4 : 3));
  let cap = capacity(net, land, seed, 0.25, 2.5, 5);
  const rounds = [{ count: 0, capacity: cap, ...routes(net, land, seed), rings: net.rings, bridged: net.bridged }];
  for (const count of COUNTS) {
    // candidates, worst first: by measured queue (need) or at random (the control)
    const done = new Set(sites); let order;
    if (pick === 'need') { const q = queues(net, land, seed, PROBE * cap); order = eligible.filter((v) => !done.has(v)).sort((a, b) => (q.get(b) || 0) - (q.get(a) || 0)); }
    else { order = eligible.filter((v) => !done.has(v)); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } }
    // take them in turn, skipping any that would cut the city apart or where no ring fits
    for (const v of order) {
      if (sites.length >= count) break;
      const trial = build(make, kind, [...sites, v]);
      if (kind === 'ring' && trial.rings <= net.rings) continue;
      if (!N.stronglyConnected(N.makeSim(trial, { mode: 'signals', seed: 1, fill: 0.5 }))) continue;
      sites.push(v); net = trial;
    }
    cap = capacity(net, land, seed, cap / 1.8, cap * 1.8, 4);
    rounds.push({ count: sites.length, capacity: cap, ...routes(net, land, seed), rings: net.rings, bridged: net.bridged });
  }
  return { d, kind, pick, seed, eligible: eligible.length, rounds, sites };
}
if (process.env.RF_WORKER) { const w = +process.env.RF_WORKER - 1; for (let i = w; i < configs.length; i += W) process.send(run(configs[i])); process.exit(0); }
else if (process.argv[1].endsWith('retrofit.mjs')) {
  const out = []; let alive = W;
  for (let w = 1; w <= W; w++) { const ch = fork(process.argv[1], process.argv.slice(2), { env: { ...process.env, RF_WORKER: String(w) } }); ch.on('message', (m) => { out.push(m); console.error(`${out.length}/${configs.length}`); }); ch.on('exit', () => { if (--alive === 0) report(); }); }
  function report() {
    save(out, { K, MINS, probe: PROBE, peak: PEAK });
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    console.log(`A cube of city ${S} m a side, lights; load ×1 = ${PEAK} trips an hour; ${MINS}-minute tests; queues measured at ×${PROBE} the current capacity.\n`);
    console.log(`| design | retrofit | picked | ${['none', ...COUNTS].map((c) => `${c}`).join(' | ')} |\n|---|---|---|${['none', ...COUNTS].map(() => '---').join('|')}|`);
    for (const d of DESIGNS) for (const kind of KINDS) for (const pick of ['need', 'random']) {
      const rs = out.filter((r) => r.d === d && r.kind === kind && r.pick === pick); if (!rs.length) continue;
      const cells = rs[0].rounds.map((_, i) => `×${mean(rs.map((r) => r.rounds[i].capacity)).toFixed(2)} (${rs.map((r) => r.rounds[i].capacity.toFixed(2)).join(', ')}; ${mean(rs.map((r) => r.rounds[i].perConflict)).toFixed(0)} m, ${mean(rs.map((r) => r.rounds[i].detour)).toFixed(2)})`);
      console.log(`| ${d} (${rs[0].eligible} sites) | ${kind} | ${pick} | ${cells.join(' | ')} |`);
    }
    console.log('\nEach cell: mean capacity (per seed; metres per conflict, detour). Columns: retrofits done.');
    console.log('\nruns: ' + JSON.stringify(out));
  }
}
