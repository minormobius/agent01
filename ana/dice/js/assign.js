// ASSIGN: the fast traffic model, for asking a road network about many cities at once. No DOM.
//
// The micro simulation (net.js) follows every car and takes seconds a city. Judging a road network over hundreds of
// possible cities needs milliseconds a city, so this is the planner's model instead: trips from land use, spread by
// a gravity model, and routed to user equilibrium (Wardrop: nobody can save time by changing route alone). Every
// part is the textbook one:
//
// - links: free-flow time × the BPR curve, 1 + 0.15 (q/capacity)⁴, capacity 1,800 cars an hour a lane;
// - lights: the HCM delay at a fixed-time signal (Webster's uniform term + the incremental term over a 15-minute
//   peak), each approach by the share of the cycle its phase is green;
// - roundabout entries: capacity from gap acceptance against the flow circulating past the entry,
//   c = 3600/t_f · e^(−q_c (t_c − t_f/2)/3600) a lane, with t_c and t_f as net.js's gap acceptance measures them
//   (selftest 10), and the HCM roundabout delay;
// - distribution: a doubly-constrained gravity model, T_ij ∝ P_i A_j e^(−β c_ij), recomputed from the current
//   times at every iteration, so destinations respond to congestion as routes do (the combined model: where people
//   go depends on how long it takes, and how long it takes depends on where people go);
// - the equilibrium by the method of successive averages (MSA), which needs no line search and copes with a
//   roundabout's delay depending on other links' flows.
//
// Zones are the road links: each street's land (homes, jobs) reaches the network at both ends of the street,
// half its length away, so the zones are the same streets whatever the junctions are. No route passes through a zone.
import { IDM } from './dice.js';

export const SAT = 1800;            // cars an hour a lane, saturation flow
export const RING_GAP = { tc: 4.4, tf: 2.7 };   // as measured on net.js's single-lane ring (selftest 10)
const T_PEAK = 0.25;                // h, the HCM analysis period

/** Delay at a fixed-time signal, s: q cars an hour on an approach of saturation flow s, green share lam, cycle C s. */
export function signalDelay(q, s, lam, C) {
  const c = s * lam, x = q / c;
  const d1 = (0.5 * C * (1 - lam) ** 2) / (1 - Math.min(1, x) * lam);
  const d2 = 900 * T_PEAK * (x - 1 + Math.sqrt((x - 1) ** 2 + (4 * x) / (c * T_PEAK)));
  return d1 + d2;
}
/** A roundabout entry's capacity, cars an hour, against q_c circulating, `lanes` entry lanes. */
export const entryCapacity = (qc, lanes = 1) => lanes * (3600 / RING_GAP.tf) * Math.exp((-qc * (RING_GAP.tc - RING_GAP.tf / 2)) / 3600);
/** The HCM roundabout entry delay, s. */
export function entryDelay(q, c) {
  const x = q / c, h = 3600 / c;
  return h + 900 * T_PEAK * (x - 1 + Math.sqrt((x - 1) ** 2 + (h * x) / (450 * T_PEAK))) + 5 * Math.min(x, 1);
}

/** A graph for the model from a net.js network (grid, rings or a pattern). Arcs are directed links with a free-flow time, a
 *  capacity and the delay at the node they reach. Options: green and lost time of the lights. */
export function fromNet(net, { green = 18, lost = 4 } = {}) {
  const arcs = [], ring = net.kind === 'rings';
  const lanesOf = (L, d) => L.roles.filter((r) => r === d).length;
  const arcOf = new Map();
  for (const L of net.links) for (const d of [1, -1]) {
    const lanes = lanesOf(L, d); if (!lanes) continue;
    const v = L.v0 || IDM.v0, cross = ring ? 8 : L.span - L.len, a = { id: arcs.length, link: L.id, ring: !!L.ring, from: d > 0 ? L.from : L.to, to: d > 0 ? L.to : L.from, lanes, cap: lanes * SAT, t0: (L.len + cross) / v, len: L.len + cross, delay: null };
    arcs.push(a); arcOf.set(`${L.id}${d}`, a);
  }
  for (const a of arcs) {
    const nd = net.nodes[a.to], L = net.links[a.link];
    // per node, so one network may mix them (a pattern city's rings with lights where a ring would not fit)
    if (nd.mouth) {
      if (a.ring) continue;
      const out = net.links.find((Lk) => Lk.ring && Lk.from === nd.id);
      a.delay = { kind: 'yield', next: arcOf.get(`${out.id}1`).id, lanes: a.lanes };
    } else if (!ring && nd.phases.length >= 2 && nd.line.get(L.id) !== nd.free) {
      const C = nd.phases.length * (green + lost), lam = green / C;
      a.delay = { kind: 'signal', lam, C, s: a.lanes * SAT };
    }
  }
  // zones: one per street, a node joined to both its ends by connectors half the street long (free-flow, no delay)
  const roads = net.links.filter((L) => !L.ring), n0 = net.nodes.length, zones = [];
  for (const L of roads) {
    const z = n0 + zones.length, t = L.len / 2 / (L.v0 || IDM.v0); zones.push(z);
    for (const nd of [L.from, L.to]) for (const [f, to] of [[z, nd], [nd, z]]) arcs.push({ id: arcs.length, from: f, to, lanes: 1, cap: Infinity, t0: t, delay: null, connector: true });
  }
  const n = n0 + zones.length, out = Array.from({ length: n }, () => []);
  for (const a of arcs) out[a.from].push(a.id);
  return { n, arcs, out, roads, zones, firstZone: n0, net };
}

/** A small graph by hand: arcs [from, to, t(q) as { t0, b } meaning t0 + b·q]. For checks such as Braess's. */
export function linearGraph(n, list) {
  const arcs = list.map(([from, to, t0, b], id) => ({ id, from, to, t0, b, cap: Infinity, lanes: 1, delay: null, linear: true }));
  const out = Array.from({ length: n }, () => []); for (const a of arcs) out[a.from].push(a.id);
  return { n, arcs, out, zones: [...Array(n).keys()], firstZone: n };
}

/** The time on every arc at flows q (cars an hour). */
export function arcTimes(G, q) {
  const t = new Float64Array(G.arcs.length);
  for (const a of G.arcs) {
    if (a.linear) { t[a.id] = a.t0 + a.b * q[a.id]; continue; }
    let x = a.t0 * (1 + 0.15 * (q[a.id] / a.cap) ** 4);
    const d = a.delay;
    if (d?.kind === 'signal') x += signalDelay(q[a.id], d.s, d.lam, d.C);
    else if (d?.kind === 'yield') { const qc = Math.max(0, q[d.next] - q[a.id]); x += entryDelay(q[a.id], entryCapacity(qc, d.lanes)); }
    t[a.id] = x;
  }
  return t;
}

/** Shortest paths from node s (Dijkstra, a binary heap in typed arrays): times and the arc each node was reached
 *  by. Zones (nodes from G.firstZone on) are ends only: nothing passes through one but the trip that starts there. */
function tree(G, s, t) {
  const n = G.n, dist = new Float64Array(n).fill(Infinity), via = new Int32Array(n).fill(-1), order = new Int32Array(n), done = new Uint8Array(n);
  const cap = G.arcs.length + n + 1, hk = G._hk && G._hk.length >= cap ? G._hk : (G._hk = new Float64Array(cap)), hv = G._hv && G._hv.length >= cap ? G._hv : (G._hv = new Int32Array(cap));
  if (!G.csr) { const st = new Int32Array(n + 1); for (const a of G.arcs) st[a.from + 1]++; for (let i = 0; i < n; i++) st[i + 1] += st[i];
    const fill = st.slice(0, n), arc = new Int32Array(G.arcs.length), to = new Int32Array(G.arcs.length); for (const a of G.arcs) { const k = fill[a.from]++; arc[k] = a.id; to[k] = a.to; } G.csr = { st, arc, to }; }
  const { st, arc, to: toA } = G.csr;
  let hn = 0, no = 0;
  const push = (k, v) => { let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
  dist[s] = 0; push(0, s);
  while (hn) {
    const d = hk[0], u = hv[0], lk = hk[--hn], lv = hv[hn];
    let i = 0; for (;;) { const l = 2 * i + 1; if (l >= hn) break; const m = l + 1 < hn && hk[l + 1] < hk[l] ? l + 1 : l; if (hk[m] >= lk) break; hk[i] = hk[m]; hv[i] = hv[m]; i = m; }
    hk[i] = lk; hv[i] = lv;
    if (done[u]) continue; done[u] = 1; order[no++] = u;
    if (u >= G.firstZone && u !== s) continue;
    for (let k = st[u], e = st[u + 1]; k < e; k++) { const ai = arc[k], to = toA[k], nd = d + t[ai]; if (nd < dist[to]) { dist[to] = nd; via[to] = ai; push(nd, to); } }
  }
  return { dist, via, order: order.subarray(0, no) };
}

/** Doubly-constrained gravity: T_ij = a_i b_j P_i A_j f(c_ij), i ≠ j, rows summing to P, columns to A. */
export function gravity(P, A, cost, beta, iters = 30, warm = null) {
  const n = P.length, T = new Float64Array(n * n), a = warm?.a ?? new Float64Array(n).fill(1), b = warm?.b ?? new Float64Array(n).fill(1);
  if (warm) { warm.a = a; warm.b = b; }
  const f = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) f[i * n + j] = i === j || !isFinite(cost[i * n + j]) ? 0 : Math.exp(-beta * cost[i * n + j]);
  for (let it = 0; it < iters; it++) {
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += b[j] * A[j] * f[i * n + j]; a[i] = s > 0 ? 1 / s : 0; }
    for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < n; i++) s += a[i] * P[i] * f[i * n + j]; b[j] = s > 0 ? 1 / s : 0; }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) T[i * n + j] = a[i] * b[j] * P[i] * A[j] * f[i * n + j];
  return T;
}

/** User equilibrium by MSA. demand: { od } (fixed, Z×Z over G.zones, cars an hour) or { P, A, beta } (gravity,
 *  recomputed from the current times each iteration). Returns flows, times, the OD used, zone-to-zone times and the
 *  relative gap (how far from equilibrium: 0 is exact). */
export function equilibrium(G, demand, { iters = 60, tol = 1e-3 } = {}) {
  const Z = G.zones, n = Z.length, m = G.arcs.length;
  let q = new Float64Array(m), t, od = demand.od, cost = new Float64Array(n * n), trees; const warm = {};
  const solve = () => { trees = []; for (let s = 0; s < n; s++) { const tr = tree(G, Z[s], t); trees.push(tr); for (let j = 0; j < n; j++) cost[s * n + j] = tr.dist[Z[j]]; } };
  for (let k = 1; k <= iters; k++) {
    t = arcTimes(G, q); solve();
    if (demand.P) od = gravity(demand.P, demand.A, cost, demand.beta, k === 1 ? 30 : 6, warm);
    if (k > 3 && relGap(q, t, od, cost) < tol) break;
    const aon = new Float64Array(m);
    for (let s = 0; s < n; s++) {
      const { via, order } = trees[s], load = new Float64Array(G.n);
      for (let j = 0; j < n; j++) load[Z[j]] = od[s * n + j];
      for (let i = order.length - 1; i > 0; i--) { const u = order[i], ai = via[u]; if (ai < 0 || !load[u]) continue; aon[ai] += load[u]; load[G.arcs[ai].from] += load[u]; }
    }
    for (let i = 0; i < m; i++) q[i] += (aon[i] - q[i]) / k;
  }
  t = arcTimes(G, q); solve();
  if (demand.P) od = gravity(demand.P, demand.A, cost, demand.beta);
  let tq = 0, min = 0, trips = 0;
  for (let i = 0; i < m; i++) tq += q[i] * t[i];
  for (let i = 0; i < n * n; i++) if (od[i]) { min += od[i] * cost[i]; trips += od[i]; }
  return { q, t, od, cost, trips, meanTime: min / trips, gap: (tq - min) / tq };
}

function relGap(q, t, od, cost) { let tq = 0, min = 0; for (let i = 0; i < q.length; i++) tq += q[i] * t[i]; for (let i = 0; i < od.length; i++) if (od[i]) min += od[i] * cost[i]; return tq ? (tq - min) / tq : 0; }

/** Land on the zones: homes and jobs per street, from fields over space (functions of a point) at its middle. */
export function landOnZones(G, homes, jobs) {
  const net = G.net, mids = G.roads.map((L) => { const a = net.nodes[L.from].pos, b = net.nodes[L.to].pos; return a.map((v, k) => (v + b[k]) / 2); });
  return { H: Float64Array.from(mids, homes), J: Float64Array.from(mids, jobs), mids };
}

/** Access time, s: for each home, the logsum over jobs, −(1/β) ln Σ_j (J_j/ΣJ) e^(−β c_ij), the gravity model's own
 *  measure of how near the jobs are (it is the mean time if every job is equally far, and falls as more jobs come
 *  near); averaged over homes. Lower is better. */
export function accessTime(cost, H, J, beta) {
  const n = H.length, Jt = J.reduce((s, v) => s + v, 0), Ht = H.reduce((s, v) => s + v, 0); let acc = 0;
  for (let i = 0; i < n; i++) { if (!H[i]) continue; let s = 0; for (let j = 0; j < n; j++) if (j !== i) s += (J[j] / Jt) * Math.exp(-beta * cost[i * n + j]); acc += H[i] * (-Math.log(s) / beta); }
  return acc / Ht;
}

/** Accessibility: the share of all jobs a home reaches within tau s, averaged over homes. */
export function accessibility(cost, H, J, tau) {
  const n = H.length, Jt = J.reduce((s, v) => s + v, 0), Ht = H.reduce((s, v) => s + v, 0); let acc = 0;
  for (let i = 0; i < n; i++) { if (!H[i]) continue; let r = J[i]; for (let j = 0; j < n; j++) if (j !== i && cost[i * n + j] <= tau) r += J[j]; acc += (H[i] * r) / Jt; }
  return acc / Ht;
}

/** A random city's land: 1 to 4 centres of jobs (Gaussian, strength and spread random), homes thinning where jobs
 *  crowd, and noise that is a fixed function of position (so every design, whatever streets it keeps, stands on the
 *  same land). box: [lo, hi] corners; rnd: a uniform generator; scale: the centres' typical spread, m. */
export function sampleLand(rnd, box, scale) {
  const nC = 1 + Math.floor(rnd() * 4), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const C = Array.from({ length: nC }, () => ({ c: box[0].map((lo, k) => lo + rnd() * (box[1][k] - lo)), w: Math.exp(0.5 * gauss()), r: scale * (0.6 + 1.4 * rnd()) }));
  const salt = Math.floor(rnd() * 2 ** 31);
  const noise = (p, k) => { let h = salt ^ (k * 0x9e3779b1); for (const v of p) h = Math.imul(h ^ Math.round(v * 4), 0x85ebca6b) ^ (h >>> 13); h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35); h ^= h >>> 16;
    const u1 = ((h >>> 0) + 0.5) / 2 ** 32, h2 = Math.imul(h ^ 0x27d4eb2f, 0x165667b1) >>> 0, u2 = (h2 + 0.5) / 2 ** 32; return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); };
  const field = (p) => C.reduce((s, k) => s + k.w * Math.exp(-p.reduce((t, v, i) => t + (v - k.c[i]) ** 2, 0) / (2 * k.r * k.r)), 0);
  const top = Math.max(...C.map((k) => field(k.c)));
  return { centres: C, jobs: (p) => (0.03 + field(p) / top) * Math.exp(0.3 * noise(p, 1)), homes: (p) => (1 - 0.8 * (field(p) / top)) * Math.exp(0.3 * noise(p, 2)) };
}
