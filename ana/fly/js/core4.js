// CORE⁴: the native city's plan from its theory (../CORE4.md). No DOM, deterministic.
//
// The ground of a 4D planet is three-dimensional, so a city on it is a ball and everything a planner knows about
// discs has to be carried up one dimension. Four results drive this file:
//   1. Centres sit on the body-centred cubic lattice. Christaller's hexagons are the best covering of the plane; the
//      best lattice covering of space is BCC, whose Voronoi cell is Kelvin's truncated octahedron (8 hexagons, 6
//      squares). So the core has 14 neighbouring centres, not 6: 8 near ones across the hexagons and 6 farther ones
//      across the squares. `centres` lays them; each becomes a district with its own grid.
//   2. Land value is bid-rent from every centre at once (Harris and Ullman's nuclei), combined as a probabilistic
//      "or" so no point is worth more than the core.
//   3. Arterials are grown, not drawn. Trips from every part of the city to the centres are routed on the road
//      lattice, and roads get cheaper where they carry flux (Physarum: conductance follows flow). The superlevel set
//      of the grown flux is the high street, and plots fronting it are worth more. `grow`.
//   4. Buildings have histories (Conzen; packages/morph's waves). Each plot is first built when the town reaches it,
//      in that era's style, and rebuilt by later waves with probability rising as value^1.6 (the rent gap). Where
//      growth stalled at the old wall, a shell of parks and institutions survives (the fringe belt). `lot`.
// Heights follow value up to BRUT⁴'s cap: a column under a 3D floor carries eight times a 2D floor's load per bay.

import { network } from './traffic.js';

/** The plan's numbers. a: the BCC lattice constant, so the 8 near centres are a√3 out and the 6 far ones 2a. */
export const PLAN = {
  a: 112, jitter: 0.1,
  lam: [95, 42, 34],               // bid-rent decay length round the core, a near centre, a far one (m)
  weight: [1, 0.5, 0.34],          // a centre's peak value by order
  pitch: [40, [48, 56], [56, 72]], // block pitch by order (m): bigger blocks where land is cheaper (Muth)
  wall: 122, belt: 22,             // the old wall's radius and the fringe belt's thickness (m)
  arterial: 0.88,                  // roads above this quantile of grown flux are the high streets
  mu: 1.4, rounds: 4,              // Physarum's feedback exponent (μ > 1 merges parallel routes into arterials)
};

/** The 14 BCC neighbours of a centre, as unit directions with their order (1: across a hexagon, 2: a square). */
export const KELVIN = (() => {
  const out = [], s = 1 / Math.sqrt(3);
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) out.push({ d: [x * s, y * s, z * s], order: 1, dist: Math.sqrt(3) });
  for (let a = 0; a < 3; a++) for (const sg of [1, -1]) { const d = [0, 0, 0]; d[a] = sg; out.push({ d, order: 2, dist: 2 }); }
  return out;
})();

const gauss = (r) => { let u = 0; for (let k = 0; k < 6; k++) u += r(); return u - 3; };
function rotation(rnd) {
  let q = [gauss(rnd), gauss(rnd), gauss(rnd), gauss(rnd)]; const l = Math.hypot(...q); q = q.map((x) => x / l);
  const [a, b, c, d] = q;
  return [[a * a + b * b - c * c - d * d, 2 * (b * c - a * d), 2 * (b * d + a * c)], [2 * (b * c + a * d), a * a - b * b + c * c - d * d, 2 * (c * d - a * b)], [2 * (b * d - a * c), 2 * (c * d + a * b), a * a - b * b - c * c + d * d]];
}
const apply = (R, v) => [0, 1, 2].map((i) => R[i][0] * v[0] + R[i][1] * v[1] + R[i][2] * v[2]);

/** The districts: the core and its 14 BCC neighbours (turned as a whole, each nudged), each with its own grid. */
export function centres(rnd) {
  const Q = rotation(rnd), D = [{ s: [0, 0, 0], R: rotation(rnd), pitch: PLAN.pitch[0], order: 0 }];
  for (const n of KELVIN) {
    const j = [gauss(rnd), gauss(rnd), gauss(rnd)].map((x) => x * PLAN.jitter * PLAN.a * 0.5);
    const s = apply(Q, n.d).map((x, i) => x * n.dist * PLAN.a + j[i]);
    const [lo, hi] = PLAN.pitch[n.order];
    D.push({ s, R: rotation(rnd), pitch: lo + Math.floor(rnd() * ((hi - lo) / 8 + 1)) * 8, order: n.order });
  }
  return D;
}

/** Land value before the arterials, in [0, 1]: bid-rent round every centre, combined as 1 − Π(1 − wₖ e^(−dₖ/λₖ)). */
export function prior(D, p) {
  let keep = 1;
  for (const A of D) { const d = Math.hypot(p[0] - A.s[0], p[1] - A.s[1], p[2] - A.s[2]); keep *= 1 - PLAN.weight[A.order] * Math.exp(-d / PLAN.lam[A.order]); }
  return 1 - keep;
}

/** Grow the arterials: Physarum on the road lattice under gravity demand from every node to the centres. Returns
 *  { net, flux (per road, by the road's first lane index), node (node → its busiest road's flux, 0..1), cut (the
 *  arterial threshold), keyOf }. */
export function grow(t, C, { mu = PLAN.mu, rounds = PLAN.rounds } = {}) {
  const net = network(t, C), nN = net.nodes.length, E = net.edges;
  // one road, two lanes: key lanes by their unordered node pair
  const roadOf = new Int32Array(E.length), pair = new Map();
  E.forEach((e, i) => { const k = e.from < e.to ? `${e.from},${e.to}` : `${e.to},${e.from}`; if (!pair.has(k)) pair.set(k, i); roadOf[i] = pair.get(k); });
  const V0 = net.nodes.map((n) => prior(t.D, n.p)), pop = V0.map((v) => 1 - 0.6 * v), pull = V0.map((v) => v * v);
  const cond = new Float64Array(E.length).fill(1), Q = new Float64Array(E.length);
  const stride = Math.max(1, Math.floor(nN / 140));
  const dist = new Float64Array(nN), via = new Int32Array(nN), order = [];
  for (let round = 0; round < rounds; round++) {
    Q.fill(0);
    for (let o = round % stride; o < nN; o += stride) {
      // Dijkstra from o (cost = length / conductance)
      dist.fill(Infinity); via.fill(-1); dist[o] = 0; order.length = 0;
      const h = [[0, o]];
      while (h.length) {
        // binary heap pop
        const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let k = 0; for (;;) { const L = 2 * k + 1, Rr = L + 1; let m = k; if (L < h.length && h[L][0] < h[m][0]) m = L; if (Rr < h.length && h[Rr][0] < h[m][0]) m = Rr; if (m === k) break; [h[m], h[k]] = [h[k], h[m]]; k = m; } }
        const [d, u] = top; if (d > dist[u]) continue; order.push(u);
        for (const ei of net.nodes[u].out) {
          const e = E[ei], nd = d + e.len / cond[roadOf[ei]];
          if (nd < dist[e.to]) { dist[e.to] = nd; via[e.to] = ei; h.push([nd, e.to]); let k = h.length - 1; while (k > 0) { const pa = (k - 1) >> 1; if (h[pa][0] <= h[k][0]) break; [h[pa], h[k]] = [h[k], h[pa]]; k = pa; } }
        }
      }
      // gravity demand o → d, pushed back up the shortest-path tree
      const sub = new Float64Array(nN);
      for (let i = order.length - 1; i > 0; i--) {
        const d = order[i]; sub[d] += (pop[o] * pull[d]) / (40 + dist[d]);
        const ei = via[d]; Q[roadOf[ei]] += sub[d]; sub[E[ei].from] += sub[d];
      }
    }
    // conductance follows flux
    let mean = 0, n = 0; for (let i = 0; i < E.length; i++) if (roadOf[i] === i) { mean += Q[i]; n++; } mean /= n;
    for (let i = 0; i < E.length; i++) if (roadOf[i] === i) cond[i] = Math.min(20, Math.max(0.05, 0.5 * cond[i] + 0.5 * Math.pow(Q[i] / mean, mu)));
  }
  const roads = []; for (let i = 0; i < E.length; i++) if (roadOf[i] === i) roads.push(Q[i]);
  roads.sort((a, b) => a - b);
  const cut = roads[Math.floor(PLAN.arterial * (roads.length - 1))], max = roads[roads.length - 1];
  const node = new Float64Array(nN);
  E.forEach((e, i) => { const f = Q[roadOf[i]] / max; if (f > node[e.from]) node[e.from] = f; if (f > node[e.to]) node[e.to] = f; });
  const keyOf = new Map(); net.nodes.forEach((n, i) => { if (n.ijk) keyOf.set(`${n.k},${n.ijk.join(',')}`, i); });
  return { net, flux: Q, roadOf, node, cut: cut / max, keyOf };
}

// the waves of rebuilding (packages/morph's WAVES): a plot standing 45 years is rebuilt with probability p · value^1.6
const WAVES = [{ year: 1780, style: 'georgian', p: 0.5 }, { year: 1870, style: 'haussmann', p: 0.6 }, { year: 1960, style: 'modern', p: 0.75 }, { year: 2010, style: 'glass', p: 0.8 }];
const CAP = { village: 3, villa: 3, medieval: 5, georgian: 5, haussmann: 8, modern: 26, glass: 26 };

/** The year the town reached p: the old town first, each satellite's village core early, the land between last. */
export function founded(D, p) {
  let reach = Math.hypot(...p) / 320;
  for (const A of D) if (A.order) reach = Math.min(reach, 0.25 + Math.hypot(p[0] - A.s[0], p[1] - A.s[1], p[2] - A.s[2]) / 160);
  return 1450 + 560 * Math.pow(Math.min(1, reach), 1.15);
}

/** One plot's building, or null: { h, storeys, style (a name), value, front (fronts an arterial), built (year),
 *  setback, joined, ribbon, park }. k: district; a, b, c: the plot's octant indices (2 × block + octant); p: its
 *  centre; hash(i): the plot's i-th uniform draw. */
export function lot(t, k, a, b, c, p, hash) {
  const r = Math.hypot(...p), C = t.C4;
  if (r > C.radius - 8) return null;
  // the corner where the plot's three street sheets cross: its road node
  const nodeIx = (x) => Math.floor(x / 2) + (x & 1);
  const g = t.grown, ni = g ? g.keyOf.get(`${k},${nodeIx(a)},${nodeIx(b)},${nodeIx(c)}`) : undefined;
  const F = ni === undefined ? 0 : g.node[ni], front = ni !== undefined && F >= g.cut;
  const V = 1 - (1 - prior(t.D, p)) * (1 - 0.3 * Math.sqrt(F));
  // the fringe belt: where the old wall stood, parks and institutions, kept open
  if (r > PLAN.wall && r < PLAN.wall + PLAN.belt && hash(3) < 0.92) return null;
  if (hash(1) > 0.3 + 0.68 * Math.pow(V, 0.4)) return null;                          // emptier where land is cheap
  // the burgage cycle
  const Y = founded(t.D, p), core = r < PLAN.wall;
  let style = Y < 1700 ? (core ? 'medieval' : 'village') : Y < 1830 ? 'georgian' : Y < 1905 ? 'haussmann' : V < 0.3 ? 'villa' : 'modern', built = Math.round(Y);
  WAVES.forEach((w, i) => {
    if (w.year < built + 45) return;
    const resist = style === 'village' || style === 'villa' ? 0.3 : style === 'medieval' ? 0.35 : 1;   // cheap land holds out; the old town is listed
    if (hash(10 + i) < w.p * resist * Math.pow(Math.min(1, V / 0.5), 1.6)) { style = w.style; built = w.year; }
  });
  const storeys = Math.max(1, Math.min(CAP[style], C.maxStoreys, Math.round((1 + 27 * Math.pow(V, 1.15)) * (0.7 + 0.6 * hash(2)))));
  const joined = style === 'medieval' || style === 'georgian' || style === 'haussmann' || (style === 'glass' && V > 0.5);
  const setback = style === 'villa' ? 4 : style === 'village' ? 2.5 : joined ? 0.5 : 1.5;
  return { h: storeys * C.storey, storeys, style, value: V, front, built, setback, joined, ribbon: style === 'modern' || style === 'glass' };
}
