/* Paper 1's numbers. text/paper.md carries {{tokens}}; this fills each from the data and writes draft/paper.md, which
   page.mjs renders. Nothing in draft/ is edited by hand.
     data/capacity.json   the runs of ana/dice/tools/capacity.mjs (section 8.1)
     data/runs/retrofit-a1.json  section 8.2: retrofit.mjs with the pull-away rule everywhere (table 8's first rows)
     data/runs/retrofit-a0.json  the same under the steady crossing, where a roundabout switches the rule on (its control)
     data/runs/*.json     the raw runs of every other table (rerun.mjs; runs.mjs formats them and states their claims)
     data/recorded.json   the model's constants and a few values recorded by hand (AUDIT.md names each)
     data/mfd-theory.json Appendix A's theory (mfdtheory.mjs, from data/runs/mfdring.json; refused if that run changed)
     figures/2.svg        capacity against conflict spacing (figures/make.mjs, from data/capacity.json)
     figures/a1.svg       the ring test against the theory (figures/make.mjs, from data/mfd-theory.json)
   node ana/papers/p1/build.mjs           write draft/paper.md and figures/2.svg
   node ana/papers/p1/build.mjs --check   exit 1 if either differs from what the data gives */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { capacityFigure, mfdFigure } from './figures/make.mjs';
import { fromRuns } from './runs.mjs';
import * as D from '../../dice/js/dice.js';
import { GAP, PLAN_T } from '../../dice/js/net.js';
import { PITCH } from '../../dice/js/lanes.js';
import * as MFD from '../../dice/js/mfd.js';
import { physarumCity, candidates } from '../../dice/js/physarum.js';
import { cubeSkeleton } from '../../dice/js/patterns.js';
import { sampleLand } from '../../dice/js/assign.js';

const HERE = dirname(fileURLToPath(import.meta.url)), J = (f) => JSON.parse(readFileSync(join(HERE, 'data', f), 'utf8'));
const RUN = (f) => (existsSync(join(HERE, 'data/runs', f)) ? JSON.parse(readFileSync(join(HERE, 'data/runs', f), 'utf8')) : null);
// Section 8: the like-for-like runs (data/runs/, ACCEL=1) once they are in, else the first runs (data/*.json)
const CAPRUN = RUN('capacity.json'), CAPHI = RUN('capacity-hi.json'), RFRUN = RUN('retrofit-a1.json'), RF0RUN = RUN('retrofit-a0.json');
// a search's floor (every test failed) and ceiling (every test passed): the value it reports is then only a bound
const bounds = (run) => ({ floor: run.lo * (run.hi / run.lo) ** (1 / 2 ** (run.steps + 1)), ceil: run.hi * (run.lo / run.hi) ** (1 / 2 ** (run.steps + 1)) });
const tagged = (run) => { const B = bounds(run); return run.results.filter((r) => !r.failed).map((r) => ({ ...r, cap: r.capacity, floor: r.capacity < B.floor * 1.001, ceil: r.capacity > B.ceil / 1.001 })); };
// the cube sustained the main search's ceiling, so its unbridged and 25% rows come from a second search set higher
// (capacity-hi), the same test and seeds; every other row is the main run's
const HIKEYS = CAPHI ? new Set(CAPHI.results.map((r) => `${r.d}|${r.f}|${r.mode}`)) : new Set();
export const CAP = CAPRUN ? [...tagged(CAPRUN).filter((r) => r.dim === 3 && !HIKEYS.has(`${r.d}|${r.f}|${r.mode}`)), ...(CAPHI ? tagged(CAPHI) : [])] : J('capacity.json').runs.map((r) => ({ ...r, floor: r.cap < 0.26 }));
export const FLAT = CAPRUN ? tagged(CAPRUN).filter((r) => r.dim === 2) : [];
const CAPROWS = CAP;
// the order at other sizes (section 8.1): 3 and 5 a side, unbridged and half bridged
const KRUNS = Object.fromEntries([3, 5].map((k) => [k, RUN(`capacity-k${k}.json`)]).filter(([, r]) => r).map(([k, r]) => [k, tagged(r)]));
// Section 8.3: street plans grown by Physarum on the cube's road (rerun.mjs `physarum`), the main run's search
const PHYSRUN = RUN('physarum.json'), PHYS = PHYSRUN ? tagged(PHYSRUN) : [];
const PHKEY = { 'physarum@1@48': '48', 'physarum@1': '36', 'physarum@1@72d': '72d' };
const PHNAME = { 'physarum@1@48': 'grown, 48 m lattice', 'physarum@1': 'grown, 36 m lattice', 'physarum@1@72d': 'grown, 72 m lattice + diagonals' };
/** The grown designs' rows (capacityRows over the physarum run), best first. */
export const physRows = () => (PHYS.length ? capacityRows(PHYS).sort((a, b) => b.cap - a.cap) : []);
/** Figure 9's plans (land seed 1, as capacity.mjs builds them): the most streets any junction joins. */
// The cube's streets among the candidates: on 72 m + diagonals they are exactly the axis edges; on 36 m each is two edges.
const gridAmong = () => { const W = 4 * PITCH, P = 60 + W, S = 4 * P + W, key = (p, q) => [p, q].map((v) => v.map((x) => x.toFixed(3)).join(',')).sort().join('|');
  const cube = cubeSkeleton(P, S, W / 2), streets = new Set(cube.edges.map(([i, j]) => key(cube.verts[i], cube.verts[j])));
  const c72 = candidates(72, S, W / 2, true), axis72 = c72.edges.filter((e, n) => c72.partner[n] < 0), len72 = axis72.reduce((s, [i, j]) => s + Math.hypot(...[0, 1, 2].map((d) => c72.verts[i][d] - c72.verts[j][d])), 0);
  const set72 = new Set(axis72.map(([i, j]) => key(c72.verts[i], c72.verts[j])));
  const c36 = candidates(36, S, W / 2, false), set36 = new Set(c36.edges.map(([i, j]) => key(c36.verts[i], c36.verts[j])));
  const halves = cube.edges.every(([i, j]) => { const a = cube.verts[i], b = cube.verts[j], m = a.map((x, d) => (x + b[d]) / 2); return set36.has(key(a, m)) && set36.has(key(m, b)); });
  return { streets: streets.size, axis72: set72.size, same72: set72.size === streets.size && [...streets].every((k) => set72.has(k)), len72, halves };
};
const physMaxDegree = (a, diag, seed = 1) => { const K = 4, P = 60 + 4 * PITCH, S = K * P + 4 * PITCH;
  const net = physarumCity({ K, mu: 1, a, diag, land: sampleLand(D.rng(seed), [[0, 0, 0], [S, S, S]], 1.5 * P), seed });
  return Math.max(...net.nodes.map((nd) => nd.line.size)); };
const CAPMETA = CAPRUN ? { lo: CAPRUN.lo, hi: CAPRUN.hi, steps: CAPRUN.steps, mins: CAPRUN.MINS, seeds: Math.max(...CAP.map((r) => r.seed)) } : { lo: 0.25, hi: 2.5, steps: 5, mins: 10, seeds: 3 };
export const CAPFLOOR = CAPMETA.lo * (CAPMETA.hi / CAPMETA.lo) ** (1 / 2 ** (CAPMETA.steps + 1));   // every test failed
const RF = RFRUN.results, RF0 = RF0RUN.results;
const REC = J('recorded.json');
/** Appendix A: the ring test (data/runs/mfdring.json) against Daganzo & Geroliminis's theory (data/mfd-theory.json,
 *  which mfdtheory.mjs makes from that run: refused if the run has changed since). */
export function ringTest() {
  const MT = J('mfd-theory.json'), rb = readFileSync(join(HERE, MT.from.file));
  if (createHash('sha256').update(rb).digest('hex') !== MT.from.sha256) throw new Error('data/mfd-theory.json was made from another mfdring.json: node ana/papers/p1/mfdtheory.mjs');
  const run = JSON.parse(rb), P = MT.params, rows = MT.rows, rel = (a, b) => a / b - 1;
  const ring = rows.reduce((m, r) => (r.q > m.q ? r : m)), inT = rows.filter((r) => r.T >= 0.2 * MT.Tmax.q);
  const rms = (f) => Math.sqrt(mean(inT.map((r) => f(r) ** 2)));
  const cong = rows.filter((r) => r.kNominal >= 0.08 && r.kNominal <= 0.12).map((r) => rel(r.q, r.Qidm)), free = rows.filter((r) => r.kNominal <= 0.04).map((r) => rel(r.q, r.T));
  const ctl = rows.map((r) => rel(r.unlit, r.idmEq)), worst = ctl.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a));
  const C = MFD.cuts(P), fine = (f) => Array.from({ length: 301 }, (_, i) => (i / 300) * 0.15).map((k) => [k, f(k)]);
  const E = fine((k) => (k <= 0 ? 0 : k >= P.kappa ? 0 : D.idmEquilibrium(1 / k - D.IDM.L).q));
  const lone = rows[0], green = REC.values.green_s, arr = MT.lone.idmArrive;
  if (!(arr[arr.length - 1] > green)) throw new Error('mfd-theory.json: lone.idmArrive too short to count the lights in a full green');
  const idmG = 1 + arr.filter((t) => t <= green).length;   // lights an IDM car from rest passes while they stay green
  return { MT, run, P, rows, ring, inT, rmsT: rms((r) => rel(r.q, r.T)), rmsI: rms((r) => rel(r.q, r.Qidm)), capErr: rel(ring.q, MT.Tmax.q), capErrI: rel(ring.q, MT.Imax.q), cong, free, ctl, worst,
    squeezed: run.results.reduce((a, r) => a + r.squeezed, 0), runs: run.results.length, loneV: lone.q / lone.k, idmG,
    curves: { T: fine((k) => MFD.approxMFD(P, k, C).q), I: rows.map((r) => [r.k, r.Qidm]), E } };
}
/** How far an IDM car from rest on open road goes before it reaches 99% of v0 (m). */
export function reach99() { const I = D.IDM, dt = 0.001; let v = 0, x = 0; while (v < 0.99 * I.v0) { v += I.a * (1 - (v / I.v0) ** I.delta) * dt; x += v * dt; } return x; }
const median = (a) => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => Math.sqrt(a.reduce((x, y) => x + (y - mean(a)) ** 2, 0) / Math.max(1, a.length - 1));
const x2 = (v) => `×${v.toFixed(2)}`, pct = (v) => `${Math.round(100 * v)}%`;
/** Seeds of the unbridged cube whose verdicts disagree between the two searches: a load passed in one, a lower one
 *  failed in the other (near the threshold a verdict is not monotone in the load). */
function nonMonotone() {
  if (!CAPRUN || !CAPHI) return [];
  const one = (run, s) => run.results.find((r) => r.d === 'cube' && r.f === 0 && r.seed === s), out = [];
  for (const a of CAPRUN.results.filter((r) => r.d === 'cube' && r.f === 0)) {
    const b = one(CAPHI, a.seed); if (!b) continue;
    for (const [x, y, passIn, failIn] of [[a, b, 'main', 'second'], [b, a, 'second', 'main']]) {
      const pass = Math.max(...x.tests.filter((t) => t[1]).map((t) => t[0])), fail = Math.min(...y.tests.filter((t) => !t[1]).map((t) => t[0]));
      if (pass > fail) out.push({ seed: a.seed, pass, fail, passIn, failIn, capThere: b.capacity });
    }
  }
  return out;
}
const NAME = { cube: 'cube', diamond: 'diamond', kelvin: 'Kelvin', 'flat@8': 'flat, 8 × 8' };

/** Section 8.1: per design, fraction and arrangement, over seeds: capacity's median (`cap`; one test failed by a
 *  passing jam can pull one seed far down, so not the mean) and range, the route measures' means. */
export function capacityRows(CAP = CAPROWS) {
  const keys = [...new Set(CAP.map((r) => `${r.d}|${r.f}|${r.mode}`))];
  const order = (k) => { const [d, f, m] = k.split('|'); return ['cube', 'diamond', 'kelvin'].indexOf(d) * 10 + +f * 10 + (m === 'even' ? 1 : 0); };
  return keys.sort((a, b) => order(a) - order(b)).map((k) => {
    const rs = CAP.filter((r) => `${r.d}|${r.f}|${r.mode}` === k), [d, f, mode] = k.split('|');
    return { d, f: +f, mode, n: rs.length, cap: (CAPRUN ? median : mean)(rs.map((r) => r.cap)), mean: mean(rs.map((r) => r.cap)), sd: sd(rs.map((r) => r.cap)), lo: Math.min(...rs.map((r) => r.cap)), hi: Math.max(...rs.map((r) => r.cap)),
      floorAll: rs.every((r) => r.floor), loFloor: rs.some((r) => r.floor), hiCeil: rs.some((r) => r.ceil), medCeil: 2 * rs.filter((r) => r.ceil).length >= rs.length,
      spacing: mean(rs.map((r) => r.perConflict)), conflicts: mean(rs.map((r) => r.conflicts)), detour: mean(rs.map((r) => r.detour)) };
  });
}
const row = (d, f, mode = 'random') => capacityRows().find((r) => r.d === d && r.f === f && r.mode === mode);
/** The pooled correlations over every run, and the partial one with detour held fixed. */
export function correlations() {
  const x = CAP.map((r) => Math.log(r.perConflict)), z = CAP.map((r) => Math.log(r.detour)), y = CAP.map((r) => Math.log(r.cap));
  const corr = (a, b) => { const ma = mean(a), mb = mean(b); let s = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb); };
  const rxy = corr(x, y), rzy = corr(z, y), rxz = corr(x, z);
  return { n: CAP.length, sp: rxy, det: rzy, partial: (rxy - rzy * rxz) / Math.sqrt((1 - rzy ** 2) * (1 - rxz ** 2)) };
}
/** Section 8.2: median capacity after each round, per design, retrofit and pick (RF: the pull-away rule everywhere;
    RF0: the steady crossing). */
export function retrofitCells(runs = RF) {
  const out = {};
  for (const r of runs) { const k = `${r.d}.${r.kind}.${r.pick}`; (out[k] ||= []).push(r); }
  return Object.fromEntries(Object.entries(out).map(([k, rs]) => [k, rs[0].rounds.map((_, i) => ({ count: rs[0].rounds[i].count, cap: median(rs.map((r) => r.rounds[i].capacity)), seeds: rs.map((r) => r.rounds[i].capacity) }))]));
}
function tableMd(head, rows) { return [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n'); }

export function tokens() {
  const t = {};
  for (const [k, v] of Object.entries(REC.values)) t[`v.${k}`] = typeof v === 'number' ? v.toLocaleString('en-US') : String(v);
  // §2.2: what share of the core each axis gets, signals (the whole core for its green, three phases, lost time at each
  // change) against the free plan (⌊m²/4⌋ of m² lanes, all the time, m = 4)
  const V = REC.values, cyc = 3 * (V.green_s + V.lost_s), sig = V.green_s / cyc, free = Math.floor(16 / 4) / 16;
  t['core.cycle'] = String(cyc); t['core.signal'] = pct(sig); t['core.free'] = pct(free); t['core.ratio'] = pct(free / sig);
  for (const d of ['cube', 'diamond', 'kelvin']) for (const f of [0, 0.25, 0.5]) { const r = row(d, f), p = Math.round(f * 100);
    t[`cap.${d}.${p}`] = (r.medCeil ? 'at least ' : '') + x2(r.cap); t[`sp.${d}.${p}`] = r.spacing.toFixed(0); t[`range.${d}.${p}`] = `${r.loFloor ? 'at most ' : ''}${x2(r.lo)} to ${r.hiCeil ? 'at least ' : ''}${x2(r.hi)}`; t[`det.${d}.${p}`] = r.detour.toFixed(2); t[`conf.${d}.${p}`] = r.conflicts.toFixed(1); }
  const c0 = row('cube', 0), c50 = row('cube', 0.5);
  const route = (r) => mean(CAP.filter((x) => x.d === r.d && x.f === r.f && x.mode === r.mode).map((x) => x.perConflict * (x.conflicts + 1)));
  t['route.cube.50'] = pct(route(c50) / route(c0) - 1); t['drop.cube.50'] = pct(1 - c50.cap / c0.cap);
  if (FLAT.length) { const fr = capacityRows(FLAT)[0];
    t['flat.cap'] = x2(fr.cap); t['flat.range'] = `${x2(fr.lo)} to ${x2(fr.hi)}`; t['flat.ratio'] = (c0.medCeil ? 'at least ' : '') + (c0.cap / fr.cap).toFixed(1); t['flat.conf'] = fr.conflicts.toFixed(1);
    t['flat.route'] = mean(FLAT.map((x) => x.perConflict * (x.conflicts + 1))).toFixed(0); t['flat.cuberoute'] = route(c0).toFixed(0); t['flat.K'] = String(FLAT[0].Kd);
    // per kilometre of road: the flat city has less than half the cube's
    const cubeRoad = CAP.find((x) => x.d === 'cube' && x.f === 0).road, flatRoad = FLAT[0].road;
    t['flat.road'] = (flatRoad / 1000).toFixed(1); t['cube.road'] = (cubeRoad / 1000).toFixed(1);
    t['flat.perroad'] = ((c0.cap / cubeRoad) / (fr.cap / flatRoad)).toFixed(2); }
  if (PHYS.length) { const P = physRows(), words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
    for (const r of P) { const k = PHKEY[r.d], rs = PHYS.filter((x) => x.d === r.d);
      t[`ph.${k}.cap`] = x2(r.cap); t[`ph.${k}.range`] = `${r.loFloor ? 'at most ' : ''}${x2(r.lo)} to ${x2(r.hi)}`; t[`ph.${k}.sp`] = r.spacing.toFixed(0);
      t[`ph.${k}.conf`] = r.conflicts.toFixed(1); t[`ph.${k}.det`] = r.detour.toFixed(2);
      t[`ph.${k}.junc`] = `${Math.min(...rs.map((x) => x.junctions))}–${Math.max(...rs.map((x) => x.junctions))}`; }
    t['ph.best'] = x2(P[0].cap); t['ph.bestName'] = PHNAME[P[0].d].replace('grown, ', 'the '); t['ph.ratio'] = (c0.cap / P[0].cap).toFixed(1);
    t['ph.seeds'] = words[Math.max(...PHYS.map((r) => r.seed))] ?? String(Math.max(...PHYS.map((r) => r.seed)));
    t['ph.cube.junc'] = String(CAP.find((x) => x.d === 'cube' && x.f === 0).junctions ?? 125);
    t['ph.deg72d'] = String(physMaxDegree(72, true)); t['ph.deg72dMax'] = String(Math.max(...Array.from({ length: Math.max(...PHYS.map((r) => r.seed)) }, (_, i) => physMaxDegree(72, true, i + 1)))); t['ph.deg48'] = String(physMaxDegree(48, false));
    t['ph.road'] = `${(Math.min(...PHYS.map((r) => r.road)) / 1000).toFixed(2)}–${(Math.max(...PHYS.map((r) => r.road)) / 1000).toFixed(2)} km`; }
  for (const [k, rs] of Object.entries(KRUNS)) for (const r of capacityRows(rs)) t[`k${k}.${r.d}.${Math.round(r.f * 100)}`] = (r.medCeil ? 'at least ' : '') + x2(r.cap);
  if (CAPRUN) { t['cap.ceil'] = x2(bounds(CAPRUN).ceil);
    // the main search's highest trial, and how many unbridged cube seeds passed it (every test) or failed only it
    const top = CAPRUN.hi * (CAPRUN.lo / CAPRUN.hi) ** (1 / 2 ** CAPRUN.steps), c0s = tagged(CAPRUN).filter((r) => r.d === 'cube' && r.f === 0 && r.dim === 3);
    const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
    t['cap.top'] = x2(top); t['cap.ceilN'] = words[c0s.filter((r) => r.ceil).length]; t['cap.topFail'] = words[c0s.filter((r) => !r.ceil && r.capacity > Math.sqrt(top * CAPRUN.hi * (CAPRUN.lo / CAPRUN.hi) ** (1 / 2 ** (CAPRUN.steps - 1))) / 1.001).length]; }
  const nm = nonMonotone(), nm0 = nm.find((x) => x.passIn === 'main') ?? nm[0];
  if (nm0) Object.assign(t, { 'caphi.nm.n': ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][new Set(nm.map((x) => x.seed)).size], 'caphi.nm.seed': String(nm0.seed), 'caphi.nm.pass': x2(nm0.pass), 'caphi.nm.fail': x2(nm0.fail),
    'caphi.nm.passIn': nm0.passIn, 'caphi.nm.failIn': nm0.failIn, 'caphi.nm.cap': x2(nm0.capThere) });
  if (CAPHI) Object.assign(t, { 'caphi.lo': x2(CAPHI.lo), 'caphi.hi': x2(CAPHI.hi), 'caphi.rows': [...HIKEYS].map((k) => `${Math.round(100 * +k.split('|')[1])}%`).join(' and ').replace(/^0%/, 'unbridged') });
  const cr = correlations(); t['corr.n'] = String(cr.n); t['corr.sp'] = cr.sp.toFixed(2); t['corr.det'] = cr.det.toFixed(2); t['corr.partial'] = cr.partial.toFixed(2);
  const rc = retrofitCells(), rc0 = retrofitCells(RF0);
  for (const [k, cells] of Object.entries(rc)) for (const c of cells) t[`rf.${k}.${c.count}`] = x2(c.cap);
  for (const [k, cells] of Object.entries(rc0)) for (const c of cells) t[`rf0.${k}.${c.count}`] = x2(c.cap);
  t['rf.seeds'] = String(RF.filter((r) => r.d === 'cube' && r.kind === 'bridge' && r.pick === 'need').length);
  // tables
  // the tables: from the raw runs (runs.mjs)
  const FR = fromRuns(); Object.assign(t, FR.tokens);
  Object.assign(t, { 'cap.lo': x2(CAPMETA.lo), 'cap.hi': x2(CAPMETA.hi), 'cap.steps': String(CAPMETA.steps), 'cap.mins': String(CAPMETA.mins), 'cap.seeds': String(CAPMETA.seeds), 'cap.floor': x2(CAPFLOOR) });
  // a lane's capacity: the peak of IDM's equilibrium flow (cars an hour), and the gap and speed it peaks at
  const lp = lanePeak(); t['lane.peak'] = Math.round(lp.q).toLocaleString('en-US'); t['lane.gap'] = lp.gap.toFixed(1); t['lane.v'] = lp.v.toFixed(1); t['lane.kmh'] = (lp.v * 3.6).toFixed(0);
  const wl = websterLowFlow(); t['webster.worst'] = pct(wl.worst);
  t['webster.detail'] = `${wl.d2.wait.toFixed(1)} s against ${wl.d2.web.toFixed(1)} s with two phases, ${wl.d3.wait.toFixed(1)} s against ${wl.d3.web.toFixed(1)} s with three`;
  const A = ringTest(), sg = (v) => `${v >= 0 ? '+' : '−'}${Math.abs(100 * v).toFixed(Math.abs(v) < 0.1 ? 1 : 0)}%`, f4 = (v) => v.toFixed(4);
  const cv = A.MT.conv.find((c) => c.k === 0.07), cvAt = (dt) => cv.ctm.find((x) => x.dt === dt);
  Object.assign(t, { 'mfd.qB': f4(A.P.qB), 'mfd.G': A.P.G.toFixed(1), 'mfd.w': A.P.w.toFixed(2), 'mfd.C': String(A.P.C), 'mfd.qm': f4(A.P.qm), 'mfd.kappa': A.P.kappa.toFixed(4),
    'mfd.one': ((o) => (new Set(o.map((x) => f4(x.q))).size === 1 ? `${f4(o[0].q)} cars/s at all ${['no', 'one', 'two', 'three', 'four', 'five', 'six'][o.length] ?? o.length} densities tried (k = ${o[0].k} to ${o[o.length - 1].k})` : `${o.map((x) => f4(x.q)).join(', ')} cars/s at k = ${o.map((x) => x.k).join(', ')}`))(A.MT.one), 'mfd.oneK': A.MT.one.map((o) => o.k).join(', '),
    'mfd.ring': f4(A.ring.q), 'mfd.ringK': A.ring.kNominal.toFixed(2), 'mfd.Tcap': f4(A.MT.Tmax.q), 'mfd.TcapK': A.MT.Tmax.k.toFixed(3), 'mfd.capErr': sg(A.capErr), 'mfd.Icap': f4(A.MT.Imax.q), 'mfd.capErrI': sg(A.capErrI),
    'mfd.rmsT': `${(100 * A.rmsT).toFixed(1)}%`, 'mfd.rmsI': `${(100 * A.rmsI).toFixed(1)}%`, 'mfd.nT': String(A.inT.length),
    'mfd.cong': `${sg(Math.min(...A.cong))} to ${sg(Math.max(...A.cong))}`, 'mfd.free': `${sg(Math.max(...A.free))} to ${sg(Math.min(...A.free))}`,
    'mfd.ctl': sg(A.worst), 'mfd.old.capErr': '18%', 'mfd.old.G': '18.0', 'mfd.runs': String(A.runs), 'mfd.squeezed': String(A.squeezed), 'mfd.dt': String(A.P.dt),
    'mfd.ctm.coarse': sg(cvAt(0.1).Q / cv.T - 1), 'mfd.ctm.fine': ((v) => `${v >= 0 ? '+' : '−'}${Math.abs(100 * v).toFixed(2)}%`)(cvAt(0.025).Q / cv.T - 1), 'mfd.ctmI.drop': sg(cvAt(0.025).Qidm / cvAt(0.1).Qidm - 1),
    'mfd.lone.theory': String(A.MT.lone.theory), 'mfd.lone.idm': String(A.MT.lone.idm), 'mfd.lone.vT': A.MT.lone.vTheory.toFixed(2), 'mfd.lone.vI': A.MT.lone.vIdm.toFixed(2), 'mfd.lone.ring': A.loneV.toFixed(2), 'mfd.lone.idmG': String(A.idmG), 'mfd.lone.gap': sg(A.loneV / A.MT.lone.vTheory - 1),
    'mfd.l': String(A.P.l), 'mfd.reach99': String(Math.round(reach99() / 2) * 2), 'mfd.lone.arrive': A.MT.lone.idmArrive.map((x) => x.toFixed(1)).join(', ') });
  t['table:mfd'] = tableMd(['k (cars/m)', 'ring, lights', 'T (cuts)', 'ring/T − 1', 'Q, IDM\'s curve', 'ring/Q − 1', 'ring, no lights', 'against IDM'],
    A.rows.map((r) => [r.kNominal.toFixed(3), f4(r.q), f4(r.T), sg(r.q / r.T - 1), f4(r.Qidm), sg(r.q / r.Qidm - 1), f4(r.unlit), sg(r.unlit / r.idmEq - 1)]));
  t['ledger.n'] = String(FR.claims.length + claims8().length + claimsA().length);   // the claims the ledger holds (its other checks are the build's)
  if (FR.missing.length) throw new Error(`no run for table ${FR.missing.join(', ')}: node ana/papers/p1/rerun.mjs`);
  for (const [k, r] of Object.entries(FR.tables)) t[`table:${k}`] = tableMd(r.head, r.rows);
  t['table:capacity'] = tableMd(['design', 'bridged', CAPRUN ? `capacity, median (range over ${CAPMETA.seeds} seeds)` : 'capacity', 'm per junction', 'junctions a trip', 'detour'],
    [...capacityRows(), ...(FLAT.length ? capacityRows(FLAT) : [])].map((r) => [NAME[r.d], r.d.startsWith('flat') ? '—' : r.f ? `${Math.round(r.f * 100)}% ${r.mode === 'even' ? 'even' : 'random'}` : 'none',
      r.floorAll ? `≤ ${x2(r.cap)}` : CAPRUN ? `${r.medCeil ? '≥ ' : ''}${x2(r.cap)} (${r.lo.toFixed(2) === r.hi.toFixed(2) ? 'every seed' : `${r.loFloor ? '≤ ' : ''}${r.lo.toFixed(2)}–${r.hiCeil ? '≥ ' : ''}${r.hi.toFixed(2)}`})` : `${x2(r.cap)} ± ${r.sd.toFixed(2)}`, `${r.spacing.toFixed(0)} m`, r.conflicts.toFixed(1), r.detour.toFixed(2)]));
  if (PHYS.length) {
    const base = [...capacityRows().filter((r) => r.f === 0 && r.mode === 'random'), ...(FLAT.length ? capacityRows(FLAT) : [])], all = [...base, ...physRows()].sort((a, b) => b.cap - a.cap);
    t['table:grown'] = tableMd(['design', `capacity, median (range over ${CAPMETA.seeds} seeds)`, 'm per junction', 'junctions a trip', 'detour'],
      all.map((r) => [NAME[r.d] ?? PHNAME[r.d], `${r.medCeil ? '≥ ' : ''}${x2(r.cap)} (${r.loFloor ? '≤ ' : ''}${r.lo.toFixed(2)}–${r.hiCeil ? '≥ ' : ''}${r.hi.toFixed(2)})`, `${r.spacing.toFixed(0)} m`, r.conflicts.toFixed(1), r.detour.toFixed(2)]));
  }
  const counts = rc['cube.bridge.need'].map((c) => c.count);
  const rfRows = [];
  for (const [rule, cells] of [['pull away', rc], ['steady', rc0]]) for (const d of ['cube', 'diamond']) for (const kind of ['bridge', 'ring']) {
    const need = cells[`${d}.${kind}.need`], rnd = cells[`${d}.${kind}.random`];
    rfRows.push([`${NAME[d]}, ${kind === 'bridge' ? 'bridges' : 'roundabouts'}`, rule, x2(need[0].cap), ...counts.slice(1).map((c, i) => `${x2(need[i + 1].cap)} / ${x2(rnd[i + 1].cap)}`)]);
  }
  // the junction maps (live/bake.mjs): one figure of panels each; a panel is a picture that wakes into the live view
  const jd = join(HERE, 'live/data'), panels = readdirSync(jd).map((f) => JSON.parse(readFileSync(join(jd, f), 'utf8')));
  for (const n of [...new Set(panels.map((p) => p.figure))]) {
    const ps = panels.filter((p) => p.figure === n).sort((a, b) => a.panel - b.panel), cols = ps.length === 4 ? 2 : Math.min(3, ps.length);
    const html = ps.map((p, i) => `<div class="pan"><img src="../figures/j-${p.id}.webp" alt="${p.label}" width="1000" height="1000" loading="lazy" data-live="../live/?s=${p.id}&amp;embed"><span>(${'abcd'[i]}) ${p.label}</span></div>`).join('');
    t[`jfig:${n}`] = `<figure id="fig-${n}" class="jfig">\n<div class="pans" style="--cols:${cols}${ps.length === 1 ? ';max-width:55%;margin:0 auto' : ''}">${html}</div>\n<figcaption>\n`;
  }
  t['/jfig'] = '\n<span class="tap">Tap a panel to turn it.</span></figcaption>\n</figure>';
  t['table:retrofit'] = tableMd(['design, retrofit', 'crossing', 'none', ...counts.slice(1).map((c) => `worst ${c} / random ${c}`)], rfRows);
  return t;
}
export function fill(src, t = tokens()) {
  return src.replace(/\{\{([^}]+)\}\}/g, (m, k) => { if (!(k in t)) throw new Error(`no token ${k}`); return t[k]; });
}
/** Webster's uniform delay against the wait measured at low flow, as the dice selftest measures it (2D and 3D cities,
 *  four seeds of 20 minutes): the measured wait, the formula's, and the worse of the two misfits. */
export function websterLowFlow() {
  const at = (dim, demand) => { let w = 0, p = 0, C; for (const seed of [5, 6, 7, 8]) { C = D.makeCity({ dim, mode: 'signals', demand, seed }); for (let i = 0; i < 20 * 300; i++) D.step(C, 0.2); w += C.stats.nodeWait; p += C.stats.nodePass; }
    const cyc = C.signals.cycleGreen.reduce((a, b) => a + b, 0) + C.lost * dim; return { wait: w / p, web: D.websterUniformDelay(cyc, C.signals.cycleGreen[0], 0, 1) }; };
  const a = at(2, 60), b = at(3, 200); return { d2: a, d3: b, worst: Math.max(Math.abs(1 - a.wait / a.web), Math.abs(1 - b.wait / b.web)) };
}
/** The peak of IDM's equilibrium flow q(s) = v(s)/(s + L), by golden section over the gap s. */
export function lanePeak() {
  const q = (g) => D.idmEquilibrium(g).q; let a = 1, b = 120; const r = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 80; i++) { const c = b - r * (b - a), d = a + r * (b - a); if (q(c) > q(d)) b = d; else a = c; }
  const gap = (a + b) / 2; return { gap, v: D.idmEquilibrium(gap).v, q: q(gap) * 3600 };
}
/** The model constants the text quotes from recorded.json, against the engine's own. */
export function constants() {
  const V = REC.values, I = D.IDM;
  const pairs = [['idm_v0', I.v0], ['idm_T', I.T], ['idm_s0', I.s0], ['idm_a', I.a], ['idm_b', I.b], ['idm_L', I.L], ['idm_delta', I.delta], ['turn_v', D.TURN_V], ['gap_tc', GAP.tc], ['gap_after', GAP.after], ['b_safe', D.B_SAFE], ['mobil_p', D.MOBIL.p], ['mobil_th', D.MOBIL.th], ['plan_t', PLAN_T], ['pitch_m', PITCH], ['tube_m', 4 * PITCH]];
  return pairs.map(([k, v]) => ({ k, recorded: V[k], engine: v, same: V[k] === v }));
}
/** Section 8's claims, each as the text states it, held to the data by test/paper.selftest.mjs. */
export function claims8() {
  const R = capacityRows(), rc = retrofitCells(), cr = correlations(), D = ['cube', 'diamond', 'kelvin'];
  const cap = (d, f, m = 'random') => R.find((r) => r.d === d && r.f === f && r.mode === m);
  const rc0 = retrofitCells(RF0), counts = rc['cube.bridge.need'].map((c) => c.count).slice(1);
  const at = (k, n, cells = rc) => cells[k].find((c) => c.count === n), both = [['pull away', rc], ['steady', rc0]];
  // need against random at each count: + if the worst-first pick has the higher median, − if lower, = if equal
  const signs = (cells, d, kind) => counts.map((n) => { const a = at(`${d}.${kind}.need`, n, cells).cap, b = at(`${d}.${kind}.random`, n, cells).cap; return Math.abs(a - b) < 1e-6 ? '=' : a > b ? '+' : '−'; }).join('');
  const row = (cells, d, kind) => `${d} ${kind} ${counts.map((n) => `${at(`${d}.${kind}.need`, n, cells).cap.toFixed(2)}/${at(`${d}.${kind}.random`, n, cells).cap.toFixed(2)}`).join(' ')}`;
  const ringCaps = (cells, d) => ['need', 'random'].flatMap((p) => cells[`${d}.ring.${p}`].slice(1).map((c) => c.cap));
  const PH = physRows(), ph = (k) => PH.find((r) => PHKEY[r.d] === k), others = [cap('diamond', 0), cap('kelvin', 0), ...(FLAT.length ? capacityRows(FLAT) : [])];
  const phClaims = PH.length ? [
    { id: 'ph.second', text: 'the best grown plan comes second of the unbridged designs: below the cube, above the flat city, the diamond lattice and Kelvin\'s foam (medians)', holds: PH[0].cap < cap('cube', 0).cap && others.every((r) => PH[0].cap > r.cap), value: `${PH[0].d} ${PH[0].cap.toFixed(2)}; cube ${cap('cube', 0).cap.toFixed(2)}; ${others.map((r) => `${r.d} ${r.cap.toFixed(2)}`).join(', ')}` },
    { id: 'ph.spacing', text: 'on the plain lattices spacing orders the grown plans: the 36 m lattice\'s routes have closer junctions and less capacity than the 48 m lattice\'s, both below the cube', holds: ph('36').spacing < ph('48').spacing && ph('36').cap < ph('48').cap && ph('48').spacing < cap('cube', 0).spacing, value: `36: ${ph('36').spacing.toFixed(0)} m ${ph('36').cap.toFixed(2)}; 48: ${ph('48').spacing.toFixed(0)} m ${ph('48').cap.toFixed(2)}; cube ${cap('cube', 0).spacing.toFixed(0)} m` },
    { id: 'ph.diag', text: 'the diagonal plan has wider spacing, fewer junctions a trip and a smaller detour than the cube, and less capacity', holds: ph('72d').spacing > cap('cube', 0).spacing && ph('72d').conflicts < cap('cube', 0).conflicts && ph('72d').detour < cap('cube', 0).detour && ph('72d').cap < cap('cube', 0).cap, value: `72d ${ph('72d').spacing.toFixed(0)} m, ${ph('72d').conflicts.toFixed(1)}, ${ph('72d').detour.toFixed(2)}, ${ph('72d').cap.toFixed(2)}; cube ${cap('cube', 0).spacing.toFixed(0)} m, ${cap('cube', 0).conflicts.toFixed(1)}, ${cap('cube', 0).detour.toFixed(2)}, ${cap('cube', 0).cap.toFixed(2)}` },
    { id: 'ph.cubefirst', text: 'the cube carries the most of every design on its road, grown or patterned, bridged or not (medians)', holds: [...R, ...others, ...PH].every((r) => r === cap('cube', 0) || r.cap < cap('cube', 0).cap), value: `cube ${cap('cube', 0).cap.toFixed(2)}; next ${Math.max(...[...R, ...others, ...PH].filter((r) => r !== cap('cube', 0)).map((r) => r.cap)).toFixed(2)}` },
    (() => { const g = gridAmong(); return { id: 'ph.gridin', text: 'the cube\'s streets were among the candidates: on the 72 m lattice they are exactly its axis edges, the whole road, and on the 36 m lattice each is two of its edges', holds: g.same72 && Math.abs(g.len72 - 21600) < 1e-6 && g.halves, value: `${g.streets} streets; 72 m axis edges ${g.axis72}, ${g.len72.toFixed(0)} m, same set ${g.same72}; 36 m halves ${g.halves}` }; })(),
    { id: 'ph.road', text: 'every grown plan spends the cube\'s road to within 2%', holds: PHYS.every((r) => Math.abs(r.road / 21600 - 1) <= 0.02), value: `${Math.min(...PHYS.map((r) => r.road)).toFixed(0)}–${Math.max(...PHYS.map((r) => r.road)).toFixed(0)} m` },
  ] : [];
  return [
    ...phClaims,
    { id: 'cap.bridges', text: 'bridges cost capacity in every design (25% and 50% below none)', holds: D.every((d) => cap(d, 0.25).cap < cap(d, 0).cap && cap(d, 0.5).cap < cap(d, 0).cap), value: D.map((d) => `${d} ${[0, 0.25, 0.5].map((f) => cap(d, f).cap.toFixed(2)).join('→')}`).join('; ') },
    { id: 'cap.spacing', text: 'bridges widen the conflict spacing in every design', holds: D.every((d) => cap(d, 0).spacing < cap(d, 0.25).spacing && cap(d, 0.25).spacing < cap(d, 0.5).spacing), value: D.map((d) => [0, 0.25, 0.5].map((f) => cap(d, f).spacing.toFixed(0)).join('→')).join('; ') },
    { id: 'cap.across', text: 'across designs, wider spacing goes with more capacity (unbridged)', holds: cap('cube', 0).spacing > cap('diamond', 0).spacing && cap('cube', 0).cap > cap('diamond', 0).cap && cap('cube', 0).cap > cap('kelvin', 0).cap, value: D.map((d) => `${cap(d, 0).spacing.toFixed(0)} m ${cap(d, 0).cap.toFixed(2)}`).join('; ') },
    { id: 'cap.nonmono', text: 'near the threshold a verdict is not monotone in the load: a cube seed passed a load in one search and failed a lower one in the other', holds: nonMonotone().length > 0, value: nonMonotone().map((x) => `seed ${x.seed} passed ${x.pass.toFixed(2)} (${x.passIn}), failed ${x.fail.toFixed(2)} (${x.failIn})`).join('; ') },
    { id: 'cap.even', text: 'placing bridges evenly made no measurable difference (each median inside the other\'s range)', holds: D.every((d) => { const a = cap(d, 0.5), b = cap(d, 0.5, 'even'); return CAPRUN ? a.cap >= b.lo && a.cap <= b.hi && b.cap >= a.lo && b.cap <= a.hi : Math.abs(a.cap - b.cap) <= a.sd + b.sd + 0.02; }), value: D.map((d) => `${cap(d, 0.5).cap.toFixed(2)} vs ${cap(d, 0.5, 'even').cap.toFixed(2)}`).join('; ') },
    ...(FLAT.length ? [(() => { const fr = capacityRows(FLAT)[0], c = cap('cube', 0); return { id: 'cap.flat', text: 'the cube carries more per block than its blocks laid flat, every seed of it above every flat seed', holds: c.lo > fr.hi, value: `cube ${c.cap.toFixed(2)} (${c.lo.toFixed(2)}–${c.hi.toFixed(2)}), flat ${fr.cap.toFixed(2)} (${fr.lo.toFixed(2)}–${fr.hi.toFixed(2)})` }; })()] : []),
    ...(FLAT.length ? [(() => { const fr = capacityRows(FLAT)[0], c = cap('cube', 0), cr = CAP.find((x) => x.d === 'cube' && x.f === 0).road, fl = FLAT[0].road, k = (c.cap / cr) / (fr.cap / fl);
      return { id: 'cap.flat.road', text: 'per kilometre of road neither city clearly carries more: the cube\'s seed range per km overlaps the flat city\'s', holds: c.lo / cr < fr.hi / fl && fr.lo / fl < c.hi / cr, value: `cube/flat per km ${k.toFixed(2)} (road ${(cr / 1000).toFixed(1)} vs ${(fl / 1000).toFixed(1)} km); per km cube ${(c.lo / cr * 1000).toFixed(3)}–${(c.hi / cr * 1000).toFixed(3)}, flat ${(fr.lo / fl * 1000).toFixed(3)}–${(fr.hi / fl * 1000).toFixed(3)}` }; })()] : []),
    ...Object.entries(KRUNS).map(([k, rs]) => { const R2 = capacityRows(rs), c2 = (d, f) => R2.find((r) => r.d === d && r.f === f);
      return { id: `cap.order.k${k}`, text: `at ${k} a side the cube still carries the most, and half bridging still costs every design`, holds: c2('cube', 0).cap > c2('diamond', 0).cap && c2('cube', 0).cap > c2('kelvin', 0).cap && D.every((d) => c2(d, 0.5).cap < c2(d, 0).cap), value: D.map((d) => `${d} ${c2(d, 0).cap.toFixed(2)}→${c2(d, 0.5).cap.toFixed(2)}`).join('; ') }; }),
    { id: 'cap.simpson', text: 'the pooled correlation is positive while it falls within every design', holds: cr.sp > 0 && cr.partial > 0, value: `pooled ${cr.sp.toFixed(2)}, partial ${cr.partial.toFixed(2)}` },
    { id: 'rf.bridge.cube', text: 'on the cube, bridging the worst junctions never beats bridging as many at random (medians), under either crossing rule', holds: both.every(([, c]) => !signs(c, 'cube', 'bridge').includes('+')), value: both.map(([r, c]) => `${r}: ${row(c, 'cube', 'bridge')}`).join('; ') },
    { id: 'rf.bridge.diamond', text: 'on the diamond, bridging the worst beats random at some counts and loses at others, under each rule, and at different counts under the two', holds: both.every(([, c]) => { const g = signs(c, 'diamond', 'bridge'); return g.includes('+') && g.includes('−'); }) && signs(rc, 'diamond', 'bridge') !== signs(rc0, 'diamond', 'bridge'), value: both.map(([r, c]) => `${r}: ${signs(c, 'diamond', 'bridge')} ${row(c, 'diamond', 'bridge')}`).join('; ') },
    { id: 'rf.bridge.first2', text: 'the first two bridges raise the cube\'s median under both rules, picked either way', holds: both.every(([, c]) => ['need', 'random'].every((p) => at(`cube.bridge.${p}`, 2, c).cap > at(`cube.bridge.${p}`, 0, c).cap)), value: both.map(([r, c]) => `${r}: ${at('cube.bridge.need', 0, c).cap.toFixed(2)} → ${at('cube.bridge.need', 2, c).cap.toFixed(2)}/${at('cube.bridge.random', 2, c).cap.toFixed(2)}`).join('; ') },
    { id: 'rf.ring.mixed', text: 'with the rule everywhere, roundabouts at the worst junctions beat random at some counts and lose at others, on both designs', holds: ['cube', 'diamond'].every((d) => { const g = signs(rc, d, 'ring'); return g.includes('+') && g.includes('−'); }), value: ['cube', 'diamond'].map((d) => `${signs(rc, d, 'ring')} ${row(rc, d, 'ring')}`).join('; ') },
    { id: 'rf.ring.none', text: 'with the rule everywhere, no roundabout retrofit raises either design\'s median above none', holds: ['cube', 'diamond'].every((d) => Math.max(...ringCaps(rc, d)) <= at(`${d}.ring.need`, 0).cap + 1e-6), value: ['cube', 'diamond'].map((d) => `${d} none ${at(`${d}.ring.need`, 0).cap.toFixed(2)}, best ${Math.max(...ringCaps(rc, d)).toFixed(2)}`).join('; ') },
    { id: 'rf.ring.first2', text: 'the first two roundabouts at the cube\'s worst junctions lower its median under both rules', holds: both.every(([, c]) => at('cube.ring.need', 2, c).cap < at('cube.ring.need', 0, c).cap), value: both.map(([r, c]) => `${r}: ${at('cube.ring.need', 0, c).cap.toFixed(2)} → ${at('cube.ring.need', 2, c).cap.toFixed(2)}`).join('; ') },
    { id: 'rf.ring.steady', text: 'under the steady crossing, where a roundabout switches the pull-away rule on, roundabouts appear to raise the diamond above none', holds: Math.max(...ringCaps(rc0, 'diamond')) > at('diamond.ring.need', 0, rc0).cap, value: `none ${at('diamond.ring.need', 0, rc0).cap.toFixed(2)}, best ${Math.max(...ringCaps(rc0, 'diamond')).toFixed(2)}` },
    { id: 'rf.rule', text: 'the pull-away rule alone, no retrofit, raises the diamond\'s median and not the cube\'s', holds: at('diamond.ring.need', 0).cap > at('diamond.ring.need', 0, rc0).cap && at('cube.ring.need', 0).cap <= at('cube.ring.need', 0, rc0).cap, value: ['cube', 'diamond'].map((d) => `${d} ${at(`${d}.ring.need`, 0, rc0).cap.toFixed(2)} → ${at(`${d}.ring.need`, 0).cap.toFixed(2)}`).join('; ') },
    { id: 'rf.rings24', text: 'the same 24 random rings on the diamond, the rule on in both runs, give medians on opposite sides of the rule alone', holds: (at('diamond.ring.random', 24).cap - at('diamond.ring.need', 0).cap) * (at('diamond.ring.random', 24, rc0).cap - at('diamond.ring.need', 0).cap) < 0, value: `${at('diamond.ring.random', 24).cap.toFixed(2)} and ${at('diamond.ring.random', 24, rc0).cap.toFixed(2)} against ${at('diamond.ring.need', 0).cap.toFixed(2)}` },
  ];
}
/** Appendix A's claims, each as the text states it. */
export function claimsA() {
  const A = ringTest(), gap = (x, c) => Math.abs(x.Q / c.T - 1), ok = (c) => c.ctm.every((x, i, a) => !i || gap(x, c) < gap(a[i - 1], c)) && gap(c.ctm[c.ctm.length - 1], c) < 0.005;
  return [
    { id: 'mfd.squeezed', text: 'no car was set down closer than s0 in any of the ring runs', holds: A.squeezed === 0, value: `${A.squeezed} in ${A.runs} runs` },
    { id: 'mfd.control', text: 'without lights the ring carries IDM\'s equilibrium flow within 10% at every density (registered criterion 3 passes)', holds: A.ctl.every((v) => Math.abs(v) <= 0.1), value: `worst ${(100 * A.worst).toFixed(1)}%` },
    { id: 'mfd.capacity', text: 'the ring\'s capacity is within 10% of the theory\'s (criterion 1 passes, after the warm-up the first run skipped)', holds: Math.abs(A.capErr) <= 0.1, value: `${A.ring.q.toFixed(4)} vs ${A.MT.Tmax.q.toFixed(4)}` },
    { id: 'mfd.shape', text: 'the RMS misfit against the triangle\'s theory is over 15% (criterion 2 fails)', holds: A.rmsT > 0.15, value: `${(100 * A.rmsT).toFixed(1)}%` },
    { id: 'mfd.free', text: 'on the free side (k ≤ 0.04) the ring carries less than the theory at every density', holds: A.free.every((v) => v < 0), value: A.free.map((v) => v.toFixed(3)).join(' ') },
    { id: 'mfd.cong', text: 'from k = 0.08 to 0.12 the ring runs more than 10% above the kinematic-wave diagram with IDM\'s curve', holds: A.cong.every((v) => v > 0.1), value: A.cong.map((v) => v.toFixed(3)).join(' ') },
    { id: 'mfd.warm', text: 'every ring run warmed and measured for the registered durations (600 s, 1200 s)', holds: A.run.results.every((r) => r.warm === 600 && r.run === 1200 && r.warmTicks >= 3000 && r.runTicks >= 6000), value: [...new Set(A.run.results.map((r) => `${r.warmTicks}/${r.runTicks}`))].join(' ') },
    { id: 'mfd.lone', text: 'an IDM car from rest passes as many lights a cycle as the theory\'s car while the lights stay green, and the ring\'s sparsest run averages within 5% of the theory\'s speed', holds: A.idmG === A.MT.lone.theory && Math.abs(A.loneV / A.MT.lone.vTheory - 1) < 0.05, value: `lights ${A.idmG} vs ${A.MT.lone.theory} (${A.MT.lone.idm} in G alone); ${A.loneV.toFixed(2)} vs theory ${A.MT.lone.vTheory.toFixed(2)} m/s` },
    { id: 'mfd.ctm', text: 'the CTM closes on the cuts as its step shrinks, to within 0.5% at the finest step', holds: A.MT.conv.every(ok), value: A.MT.conv.map((c) => `${c.k}: ${c.ctm.map((x) => x.Q.toFixed(4)).join('→')} (T ${c.T.toFixed(4)})`).join('; ') },
  ];
}
/** Where every number came from: each data file's bytes and sha256, and for a run its tool, arguments, environment,
 *  commit and whether the tree was clean (record.mjs). Files from before record.mjs say so. */
export function provenance() {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  const files = walk(join(HERE, 'data')).filter((f) => f.endsWith('.json')).sort().map((f) => {
    const b = readFileSync(f), d = JSON.parse(b), rec = { file: relative(HERE, f), bytes: b.length, sha256: createHash('sha256').update(b).digest('hex') };
    if (d.tool) Object.assign(rec, { madeBy: `${Object.entries(d.env).map(([k, v]) => `${k}=${v} `).join('')}node ana/dice/tools/${d.tool} ${d.argv.join(' ')}`, commit: d.commit, dirty: d.dirty, node: d.node, started: d.started, finished: d.finished, records: d.results.length });
    else if (d.source) Object.assign(rec, { madeBy: `ana/dice/tools/${d.source === 'accel' ? 'retrofit.mjs, KINDS=accel' : d.source + '.mjs'} (before record.mjs: no commit or arguments recorded)`, records: d.runs.length });
    else if (d.madeBy) Object.assign(rec, { madeBy: d.madeBy, from: d.from });
    else rec.madeBy = 'by hand: the model constants and a few recorded values (AUDIT.md names each)';
    return rec; });
  return { about: 'Generated by build.mjs: every file in data/, hashed. Check with build.mjs --check.', files };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = '<!-- Generated by ana/papers/p1/build.mjs from text/paper.md and data/: do not edit. -->\n' + fill(readFileSync(join(HERE, 'text/paper.md'), 'utf8'));
  const fig = capacityFigure(capacityRows().filter((r) => r.mode === 'random'));
  const audit = '<!-- Generated by ana/papers/p1/build.mjs from audit.src.md and data/: do not edit. -->\n' + fill(readFileSync(join(HERE, 'audit.src.md'), 'utf8'));
  const A = ringTest(), figA = mfdFigure({ rows: A.rows, ...A.curves });
  const files = [[join(HERE, 'draft/paper.md'), out], [join(HERE, 'AUDIT.md'), audit], [join(HERE, 'figures/2.svg'), fig], [join(HERE, 'figures/a1.svg'), figA], [join(HERE, 'provenance.json'), JSON.stringify(provenance(), null, 1) + '\n']];
  if (process.argv.includes('--check')) { const bad = files.filter(([f, s]) => !existsSync(f) || readFileSync(f, 'utf8') !== s); if (bad.length) { console.error(`papers/p1 stale: ${bad.map(([f]) => f).join(', ')}`); process.exit(1); } console.log('papers/p1: current'); }
  else { mkdirSync(join(HERE, 'draft'), { recursive: true }); for (const [f, s] of files) { writeFileSync(f, s); console.log(`wrote ${f.slice(HERE.length + 1)}`); } }
}
