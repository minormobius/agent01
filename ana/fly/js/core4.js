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

import { network, DIAGS } from './traffic.js';

/** The plan's numbers. a: the BCC lattice constant, so the 8 near centres are a√3 out and the 6 far ones 2a. */
export const PLAN = {
  a: 112, jitter: 0.1,
  lam: [95, 42, 34],               // bid-rent decay length round the core, a near centre, a far one (m)
  weight: [1, 0.5, 0.34],          // a centre's peak value by order
  pitch: [40, [48, 56], [56, 72]], // block pitch by order (m): bigger blocks where land is cheaper (Muth)
  wall: 122, belt: 22,             // the old wall's radius and the fringe belt's thickness (m)
  arterial: 0.88,                  // roads above this quantile of grown flux are the high streets
  mu: 1.4, rounds: 4,              // Physarum's feedback exponent (μ > 1 merges parallel routes into arterials)
  unbuilt: 0.5,                    // a candidate diagonal's starting conductance: it has to be cleared before it is cheap
  avenue: 3,                       // the fewest grown diagonal roads in a line that make it an avenue
  tie: 5,                          // a tie's clearance: plots within this of its line are cleared (m)
  square: [22, 14, 10],            // the square at a centre, a ball, by order (m); the core's is CITY4's plaza
  civic: [10, 7, 5],               // the storeys of the civic buildings facing it, by order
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

/** The districts: the core and its 14 BCC neighbours (turned as a whole, each nudged), each with its own grid.
 *  The planner's one act: the core's grid is laid along the lattice of centres (its rows are Q's columns), so its 6
 *  axes point at the 6 far centres and its 8 body diagonals at the 8 near ones; and each near centre's grid is
 *  turned about the line to the core (by a random angle) so that one of its body diagonals points back along it.
 *  Those diagonals are the avenues (`planned`). The far centres' grids are free. */
export function centres(rnd) {
  const Q = rotation(rnd), QT = [0, 1, 2].map((i) => [Q[0][i], Q[1][i], Q[2][i]]);
  const D = [{ s: [0, 0, 0], R: QT, pitch: PLAN.pitch[0], order: 0, sq: PLAN.square[0] }];
  for (const n of KELVIN) {
    const j = [gauss(rnd), gauss(rnd), gauss(rnd)].map((x) => x * PLAN.jitter * PLAN.a * 0.5);
    const u = apply(Q, n.d), s = u.map((x, i) => x * n.dist * PLAN.a + j[i]);
    const [lo, hi] = PLAN.pitch[n.order], pitch = lo + Math.floor(rnd() * ((hi - lo) / 8 + 1)) * 8;
    let R = rotation(rnd), axis = null;
    if (n.order === 1) {
      // rows = Q's columns turned about u: grid diagonal sign(n.d) then maps to u, outward from the core
      const phi = 2 * Math.PI * rnd(), c = Math.cos(phi), sn = Math.sin(phi);
      const turn = (v) => { const ud = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return v.map((vi, i) => vi * c + x[i] * sn + u[i] * ud * (1 - c)); };
      R = QT.map(turn); axis = n.d.map(Math.sign);
    }
    D.push({ s, R, pitch, order: n.order, sq: PLAN.square[n.order], axis });
  }
  return D;
}

/** The planned avenues: in the core, the 4 lines along its grid's body diagonals through its central crossing (8
 *  rays, one to each near centre); in each near centre, the line along its diagonal toward the core, through its
 *  central crossing. Each runs crossing to crossing while both lie in its district. The two octant plots a segment
 *  passes through are cleared for it, and the block's other six plots set back from it. Returns { keys (for
 *  network's `diagonals`), rays [{ k, from, d, n }], cleared (Set of plot keys `k,a,b,c`), flank (Set of block keys) }. */
export function planned(t) {
  const keys = new Set(), rays = [], cleared = new Set(), flank = new Set(), h = t.C4.street / 2;
  const exists = (k, a, b, c) => {
    const A = t.D[k], q = [a, b, c].map((x) => x * A.pitch + h), p = [0, 1, 2].map((j) => A.s[j] + A.R[0][j] * q[0] + A.R[1][j] * q[1] + A.R[2][j] * q[2]);
    if (Math.hypot(...p) > t.C4.radius - 6) return false;
    let best = -1, bd = Infinity; for (let j = 0; j < t.D.length; j++) { const s = t.D[j].s, d = (p[0] - s[0]) ** 2 + (p[1] - s[1]) ** 2 + (p[2] - s[2]) ** 2; if (d < bd) { bd = d; best = j; } }
    return best === k;
  };
  const ray = (k, from, d) => {
    let n = 0, [a, b, c] = from;
    while (exists(k, a, b, c) && exists(k, a + d[0], b + d[1], c + d[2])) {
      // the network stores a diagonal under its canonical direction (DIAGS), from whichever end that makes it
      const canon = DIAGS.find((x) => x.every((v, i) => v === d[i])) ? [d, [a, b, c]] : [d.map((v) => -v), [a + d[0], b + d[1], c + d[2]]];
      keys.add(`${k},${canon[1].join(',')},${canon[0].join(',')}`);
      // the block between, and the octants of it the segment runs through: at its start end, and at its far end
      const blk = [a, b, c].map((x, i) => Math.min(x, x + d[i]));
      const o0 = d.map((v) => (v > 0 ? 0 : 1)), o1 = o0.map((o) => 1 - o);
      for (const o of [o0, o1]) cleared.add(`${k},${blk.map((x, i) => 2 * x + o[i]).join(',')}`);
      flank.add(`${k},${blk.join(',')}`);
      a += d[0]; b += d[1]; c += d[2]; n++;
    }
    if (n) rays.push({ k, from, d, n });
  };
  // the crossing nearest a centre: its seed is the grid's origin, and the crossings sit at h + P·index
  for (const [k, A] of t.D.entries()) {
    if (A.order === 0) for (const d of DIAGS) { ray(k, [0, 0, 0], d); ray(k, [0, 0, 0], d.map((v) => -v)); }
    if (A.order === 1) { ray(k, [0, 0, 0], A.axis.map((v) => -v)); ray(k, [0, 0, 0], A.axis); }
  }
  // the ties: the core's avenue toward each near centre meets that centre's avenue toward the core across the
  // border, joined by one straight road; every plot within PLAN.tie of it is cleared (a percée)
  const ties = [], end = (k, d) => { const r = rays.find((x) => x.k === k && x.d.every((v, i) => v === d[i])); return r ? d.map((v) => v * r.n) : [0, 0, 0]; };
  const node = (k, ijk) => { const A = t.D[k], q = ijk.map((x) => x * A.pitch + h); return [0, 1, 2].map((j) => A.s[j] + A.R[0][j] * q[0] + A.R[1][j] * q[1] + A.R[2][j] * q[2]); };
  for (const [k, A] of t.D.entries()) {
    if (A.order !== 1) continue;
    const a = end(0, A.axis), b = end(k, A.axis.map((v) => -v)), pa = node(0, a), pb = node(k, b);
    if (Math.hypot(...pb) > t.C4.radius - 6) continue;
    ties.push({ a: `0,${a.join(',')}`, b: `${k},${b.join(',')}`, pa, pb });
    const L = Math.hypot(...pb.map((x, i) => x - pa[i])), e = pb.map((x, i) => (x - pa[i]) / L);
    let u1 = Math.abs(e[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]; { const d = u1.reduce((s2, x, i) => s2 + x * e[i], 0); u1 = u1.map((x, i) => x - d * e[i]); const l = Math.hypot(...u1); u1 = u1.map((x) => x / l); }
    const u2 = [e[1] * u1[2] - e[2] * u1[1], e[2] * u1[0] - e[0] * u1[2], e[0] * u1[1] - e[1] * u1[0]];
    for (let x = 0; x <= L; x += 1) for (let ri = 0; ri <= 3; ri++) for (let ai = 0; ai < (ri ? 16 : 1); ai++) {
      const r = (ri / 3) * PLAN.tie, th = (2 * Math.PI * ai) / 16, p = [0, 1, 2].map((i) => pa[i] + e[i] * x + (u1[i] * Math.cos(th) + u2[i] * Math.sin(th)) * r);
      const key = plotKey(t, p); if (key) cleared.add(key);
    }
  }
  return { keys, rays, cleared, flank, ties };
}

/** The plot (`k,a,b,c`) holding local point p by plotAt's rules (nearest district, its grid's octant), or null on a
 *  street sheet. */
export function plotKey(t, p) {
  let i1 = 0, d1 = Infinity; for (let k = 0; k < t.D.length; k++) { const s = t.D[k].s, d = (p[0] - s[0]) ** 2 + (p[1] - s[1]) ** 2 + (p[2] - s[2]) ** 2; if (d < d1) { d1 = d; i1 = k; } }
  const A = t.D[i1], st = t.C4.street, P = A.pitch, half = (P - st) / 2, x = [p[0] - A.s[0], p[1] - A.s[1], p[2] - A.s[2]], ix = [];
  for (let j = 0; j < 3; j++) {
    const q = A.R[j][0] * x[0] + A.R[j][1] * x[1] + A.R[j][2] * x[2], c = Math.floor(q / P), f = q - c * P - st;
    if (f < 0) return null;
    ix.push(2 * c + (f >= half ? 1 : 0));
  }
  return `${i1},${ix.join(',')}`;
}

/** The centre whose square holds local point p (a ball round each centre), or −1. */
export function squareAt(D, p) {
  for (let k = 0; k < D.length; k++) { const A = D[k], d = (p[0] - A.s[0]) ** 2 + (p[1] - A.s[1]) ** 2 + (p[2] - A.s[2]) ** 2; if (d < A.sq * A.sq) return k; }
  return -1;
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
export function grow(t, C, { mu = PLAN.mu, rounds = PLAN.rounds, diagonals = null, ties = null, stride: st = 0 } = {}) {
  const net = network(t, C, undefined, { diagonals, ties }), nN = net.nodes.length, E = net.edges;
  // one road, two lanes: key lanes by their unordered node pair
  const roadOf = new Int32Array(E.length), pair = new Map();
  E.forEach((e, i) => { const k = e.from < e.to ? `${e.from},${e.to}` : `${e.to},${e.from}`; if (!pair.has(k)) pair.set(k, i); roadOf[i] = pair.get(k); });
  const V0 = net.nodes.map((n) => prior(t.D, n.p)), pop = V0.map((v) => 1 - 0.6 * v), pull = V0.map((v) => v * v);
  const cond = new Float64Array(E.length).fill(1), Q = new Float64Array(E.length);
  if (diagonals === 'all') E.forEach((e, i) => { if (e.diag) cond[i] = PLAN.unbuilt; });
  const stride = st || Math.max(1, Math.floor(nN / 140));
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
  const roads = []; for (let i = 0; i < E.length; i++) if (roadOf[i] === i && !E[i].diag) roads.push(Q[i]);
  roads.sort((a, b) => a - b);
  const cut = roads[Math.floor(PLAN.arterial * (roads.length - 1))], max = roads[roads.length - 1];
  const node = new Float64Array(nN);
  E.forEach((e, i) => { const f = Q[roadOf[i]] / max; if (f > node[e.from]) node[e.from] = f; if (f > node[e.to]) node[e.to] = f; });
  const keyOf = new Map(); net.nodes.forEach((n, i) => { if (n.ijk) keyOf.set(`${n.k},${n.ijk.join(',')}`, i); });
  return { net, flux: Q, roadOf, node, cut: cut / max, keyOf, max, cond };
}

/** Weigh a traffic network's roads by the grown conductance of the same road (matched by its ends' places), as
 *  conductance over the median, between 0.25 and 4 (a road it has no match for, a border link, weighs 1). */
export function weigh(net, g) {
  const key = (p) => p.map((x) => x.toFixed(1)).join(','), at = new Map();
  g.net.edges.forEach((e, i) => at.set(`${key(g.net.nodes[e.from].p)}|${key(g.net.nodes[e.to].p)}`, g.cond[g.roadOf[i]]));
  const cs = [...g.cond].filter((x, i) => g.roadOf[i] === i).sort((a, b) => a - b), med = cs[cs.length >> 1];
  let matched = 0;
  for (const e of net.edges) {
    const c = at.get(`${key(net.nodes[e.from].p)}|${key(net.nodes[e.to].p)}`);
    if (c === undefined) { e.w = 1; continue; }
    e.w = Math.min(4, Math.max(0.25, c / med)); matched++;
  }
  return matched;
}

/** The avenues Physarum chose: grown on the lattice with every diagonal offered (at PLAN.unbuilt), the diagonal roads
 *  whose flux passed the arterial cut, gathered into lines; a line with at least PLAN.avenue of them becomes an
 *  avenue, every road along it from its first chosen one to its last. Returns { keys (a Set for network's
 *  `diagonals`), lines [{ k, d, from, n }], cleared (Set of `k,c0,c1,c2` blocks the avenues cut through), offered,
 *  chosen }. */
export function avenues(t, C, opt = {}) {
  const g = grow(t, C, { diagonals: 'all', ...opt }), E = g.net.edges, lines = new Map();
  let offered = 0, chosen = 0;
  E.forEach((e, i) => {
    if (!e.diag || g.roadOf[i] !== i) return; offered++;
    if (g.flux[i] / g.max < g.cut) return; chosen++;
    const [k, a, b, c, dx, dy, dz] = e.diag.split(',').map(Number);
    const key = `${k},${dx},${dy},${dz},${a * dy - b * dx},${b * dz - c * dy}`;   // invariant along the line
    const tpar = a * dx;                                                         // position along it
    if (!lines.has(key)) lines.set(key, { k, d: [dx, dy, dz], ts: [], at: new Map() });
    const L = lines.get(key); L.ts.push(tpar); L.at.set(tpar, [a, b, c]);
  });
  const keys = new Set(), out = [], cleared = new Set();
  for (const L of lines.values()) {
    if (L.ts.length < PLAN.avenue) continue;
    const t0 = Math.min(...L.ts), t1 = Math.max(...L.ts), [a0, b0, c0] = L.at.get(t0), [dx, dy, dz] = L.d;
    let n = 0;
    for (let s = 0; s <= (t1 - t0) * dx; s++) {
      const a = a0 + s * dx, b = b0 + s * dy, c = c0 + s * dz;
      if (!g.keyOf.has(`${L.k},${a + dx},${b + dy},${c + dz}`) || !g.keyOf.has(`${L.k},${a},${b},${c}`)) break;
      keys.add(`${L.k},${a},${b},${c},${dx},${dy},${dz}`); n++;
      cleared.add(`${L.k},${Math.min(a, a + dx)},${Math.min(b, b + dy)},${Math.min(c, c + dz)}`);
    }
    if (n >= PLAN.avenue) out.push({ k: L.k, d: L.d, from: [a0, b0, c0], n });
  }
  return { keys, lines: out, cleared, offered, chosen };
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
  // an avenue was cut through: the plots it runs through are cleared, and the rest of their block steps back from it
  const P = t.plan, flanked = !!P && P.flank.has(`${k},${Math.floor(a / 2)},${Math.floor(b / 2)},${Math.floor(c / 2)}`);
  if (P && P.cleared.has(`${k},${a},${b},${c}`)) return null;
  // the fringe belt: where the old wall stood, parks and institutions, kept open
  if (r > PLAN.wall && r < PLAN.wall + PLAN.belt && hash(3) < 0.92) return null;
  // the civic ring: the plots facing a centre's square hold its town hall, church, market hall, library. They are
  // built when the town is founded there and listed, never rebuilt
  for (const A of t.D) {
    const d = Math.hypot(p[0] - A.s[0], p[1] - A.s[1], p[2] - A.s[2]);
    if (d < A.sq + 0.45 * A.pitch && hash(5) < 0.7) {
      const storeys = Math.max(2, Math.min(C.maxStoreys, Math.round(PLAN.civic[A.order] * (0.8 + 0.4 * hash(2)))));
      return { h: storeys * C.storey, storeys, style: 'civic', value: V, front: front || flanked, built: Math.round(founded(t.D, p)), setback: flanked ? 3 : 1.5, joined: false, ribbon: false, civic: t.D.indexOf(A) };
    }
  }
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
  const setback = flanked ? Math.max(3, style === 'villa' ? 4 : 0) : style === 'villa' ? 4 : style === 'village' ? 2.5 : joined ? 0.5 : 1.5;
  return { h: storeys * C.storey, storeys, style, value: V, front: front || flanked, built, setback, joined: joined && !flanked, ribbon: style === 'modern' || style === 'glass', avenue: flanked };
}

/** One model in 2D and 3D: N people, one to a crossing of a D-dimensional square lattice (spacing 1) filling a ball,
 *  gravity demand between every pair (T ∝ 1/(4 + d), d the network distance), and the same Physarum growth as the
 *  city's. Returns the measures CORE4.md §1 compares across dimensions: the mean trip (network distance, weighted by
 *  demand), the detour (network over straight), the busiest 5% of roads' share of flux, and the length of the
 *  smallest set of roads carrying `share` of the vehicle-distance (the arterial network). Deterministic. */
export function lattice(D, N, { mu = PLAN.mu, rounds = PLAN.rounds, origins = 120, share = 0.7 } = {}) {
  // the ball of lattice points holding N of them
  const R = Math.pow((N * (D === 2 ? 1 / Math.PI : 3 / (4 * Math.PI))), 1 / D) + 0.5, span = Math.ceil(R);
  const pts = [], index = new Map();
  const visit = (c) => { if (Math.hypot(...c) <= R) { index.set(c.join(','), pts.length); pts.push(c); } };
  if (D === 2) { for (let x = -span; x <= span; x++) for (let y = -span; y <= span; y++) visit([x, y]); }
  else { for (let x = -span; x <= span; x++) for (let y = -span; y <= span; y++) for (let z = -span; z <= span; z++) visit([x, y, z]); }
  const n = pts.length, out = pts.map(() => []), ends = [];
  pts.forEach((c, i) => { for (let a = 0; a < D; a++) { const nb = [...c]; nb[a]++; const j = index.get(nb.join(',')); if (j !== undefined) { out[i].push([ends.length, j]); out[j].push([ends.length, i]); ends.push([i, j]); } } });
  const m = ends.length, cond = new Float64Array(m).fill(1), Q = new Float64Array(m);
  const dist = new Float64Array(n), via = new Int32Array(n), from = new Int32Array(n);
  let trip = 0, tripW = 0, det = 0, detW = 0;
  const stride = Math.max(1, Math.floor(n / origins));
  for (let round = 0; round < rounds; round++) {
    Q.fill(0); const last = round === rounds - 1;
    for (let o = round % stride; o < n; o += stride) {
      dist.fill(Infinity); dist[o] = 0; via[o] = -1; const order = [], h = [[0, o]];
      while (h.length) {
        const top = h[0], lst = h.pop(); if (h.length) { h[0] = lst; let k = 0; for (;;) { const L = 2 * k + 1, Rr = L + 1; let mm = k; if (L < h.length && h[L][0] < h[mm][0]) mm = L; if (Rr < h.length && h[Rr][0] < h[mm][0]) mm = Rr; if (mm === k) break; [h[mm], h[k]] = [h[k], h[mm]]; k = mm; } }
        const [d, u] = top; if (d > dist[u]) continue; order.push(u);
        for (const [e, v] of out[u]) { const nd = d + 1 / cond[e]; if (nd < dist[v]) { dist[v] = nd; via[v] = e; from[v] = u; h.push([nd, v]); let k = h.length - 1; while (k > 0) { const pa = (k - 1) >> 1; if (h[pa][0] <= h[k][0]) break; [h[pa], h[k]] = [h[k], h[pa]]; k = pa; } } }
      }
      // network length (in metres of road, not cost) along the tree, for the trip and detour measures
      const len = new Float64Array(n); for (const u of order) if (u !== o) len[u] = len[from[u]] + 1;
      const sub = new Float64Array(n);
      for (let i = order.length - 1; i > 0; i--) {
        const d = order[i], T = 1 / (4 + len[d]); sub[d] += T;
        Q[via[d]] += sub[d]; sub[from[d]] += sub[d];
        if (last) { trip += T * len[d]; tripW += T; const st = Math.hypot(...pts[d].map((x, j) => x - pts[o][j])); det += T * len[d] / st; detW += T; }
      }
    }
    let mean = 0; for (let e = 0; e < m; e++) mean += Q[e]; mean /= m;
    if (!last) for (let e = 0; e < m; e++) cond[e] = Math.min(20, Math.max(0.05, 0.5 * cond[e] + 0.5 * Math.pow(Q[e] / mean, mu)));
  }
  const fs = [...Q].sort((a, b) => b - a), tot = fs.reduce((a, b) => a + b, 0);
  let acc = 0, art = 0; while (acc < share * tot) acc += fs[art++];
  return { D, N: n, R, trip: trip / tripW, detour: det / detW, top5: fs.slice(0, Math.round(0.05 * m)).reduce((a, b) => a + b, 0) / tot, arterial: art, roads: m };
}

/** The exponent of y against x by least squares on logs. */
export function slope(xs, ys) {
  const lx = xs.map(Math.log), ly = ys.map(Math.log), mx = lx.reduce((a, b) => a + b, 0) / lx.length, my = ly.reduce((a, b) => a + b, 0) / ly.length;
  let sxy = 0, sxx = 0; for (let i = 0; i < lx.length; i++) { sxy += (lx[i] - mx) * (ly[i] - my); sxx += (lx[i] - mx) ** 2; }
  return sxy / sxx;
}

/** The avenues as segments in the city's local frame: each planned ray (crossing to crossing) and each tie. */
export function avenueSegments(t) {
  if (t.avSegs) return t.avSegs;
  const out = [], h = t.C4.street / 2;
  const node = (k, ijk) => { const A = t.D[k], q = ijk.map((x) => x * A.pitch + h); return [0, 1, 2].map((j) => A.s[j] + A.R[0][j] * q[0] + A.R[1][j] * q[1] + A.R[2][j] * q[2]); };
  for (const r of t.plan.rays) out.push([node(r.k, r.from), node(r.k, r.from.map((x, i) => x + r.d[i] * r.n))]);
  for (const tie of t.plan.ties) out.push([tie.pa, tie.pb]);
  return (t.avSegs = out);
}
/** How far local point p is from the nearest avenue (m). */
export function avenueDist(t, p) {
  let best = Infinity;
  for (const [a, b] of avenueSegments(t)) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
    const tt = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / L2));
    best = Math.min(best, Math.hypot(p[0] - a[0] - ab[0] * tt, p[1] - a[1] - ab[1] * tt, p[2] - a[2] - ab[2] * tt));
  }
  return best;
}
