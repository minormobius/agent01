// PATTERNS: cities that are not cubes, as networks for net.js. No DOM.
//
// A pattern is first a skeleton: junction centres and the straight streets between them. Three are built here:
//
// - **Kelvin's foam**: the Voronoi cells of the body-centred cubic lattice are truncated octahedra, and the streets are
//   their edges, where three blocks meet. Every junction is four-way, its streets at 90° and 120° to each other (a
//   square's corner and two hexagons'): flat-faced cells, not yet Plateau's tetrahedral 109.47°, which the curved,
//   relaxed foam reaches. With lattice constant a (two blocks to an a³), edges are a√2/4 long, and in units of
//   a/4 the vertices are the points s + (0, ±1, ±2) permuted, s the lattice sites: all exact integers.
// - **Diamond**: the diamond lattice's bonds as streets. Four-way and exactly tetrahedral (every pair at 109.47°), but with no blocks in the foam
//   sense: the space between the streets is the other diamond labyrinth, one connected sponge. Fewer junctions and
//   longer streets than Kelvin for the same road per volume.
// - **Voronoi**: random block centres, their Voronoi cells as blocks, relaxed by Lloyd's method (each centre moved
//   to its cell's centroid, by sampling). Zero steps is Poisson–Voronoi; many steps tend toward Kelvin's cells (BCC is
//   the best 3D quantiser; Barnes & Sloane 1983) without reaching them.
//
// Then `patternNetwork` turns a skeleton into a street network: each street a straight tube from one junction to the
// next, its cross-section frame chosen across it, and set back from each junction centre far enough that the tubes
// meeting there do not overlap (the half-diagonal of the tube over tan of half the tightest angle between them).
// Junctions are crossed on net.js's curve movements. Junctions closer than a tube's width plus a car are merged into
// one (Voronoi's short edges); a street still too short to stand back as far as its angles ask stands back as far as
// leaves room for a car, and its tube grazes its neighbour's inside the junction (`net.clamped` counts those streets). A junction of three or more streets gets two-phase lights: its
// streets in two groups, each group's opposite-most pair together; a bend of two streets gets none.
import { crossSection, PITCH } from './lanes.js';
import { cellRoles, rng } from './dice.js';
import { curveMovement } from './net.js';

const add = (a, b) => a.map((v, k) => v + b[k]), sub = (a, b) => a.map((v, k) => v - b[k]), mul = (a, s) => a.map((v) => v * s);
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0), norm = (a) => Math.hypot(...a), unitv = (a) => mul(a, 1 / norm(a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function perms(v) { const out = new Set(); const p = (a, rest) => { if (!rest.length) return out.add(a.join(',')); rest.forEach((x, i) => p([...a, x], rest.filter((_, j) => j !== i))); }; p([], v); return [...out].map((s) => s.split(',').map(Number)); }

// ---- skeletons ------------------------------------------------------------------------------------------------------

/** Skeleton from integer points (units q m) and the squared length of an edge: points within `size` m, edges between
 *  points that far apart. Returns { verts: [[x, y, z] m], edges: [[i, j]] }. */
function latticeSkeleton(points, d2, q, size, margin) {
  const key = (p) => p.join(','), idx = new Map(), verts = [];
  for (const p of points) { const m = mul(p, q); if (m.every((v) => v >= margin && v <= size - margin) && !idx.has(key(p))) { idx.set(key(p), verts.length); verts.push(p); } }
  const r = Math.ceil(Math.sqrt(d2)), edges = [];
  verts.forEach((p, i) => {
    for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) {
      if (x * x + y * y + z * z !== d2) continue;
      const j = idx.get(key([p[0] + x, p[1] + y, p[2] + z])); if (j !== undefined && j > i) edges.push([i, j]);
    }
  });
  return { verts: verts.map((p) => mul(p, q)), edges };
}
/** Kelvin's foam with lattice constant a, filling a cube `size` m a side (`margin` m kept clear at the faces). */
export function kelvinSkeleton(a, size, margin = 0) {
  const q = a / 4, N = Math.ceil(size / a) + 1, pts = [], off = perms([0, 1, 2]).flatMap((p) => {
    const out = []; for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) out.push([p[0] * sx, p[1] * sy, p[2] * sz]); return out; });
  for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) for (let k = -1; k <= N; k++) for (const c of [[0, 0, 0], [2, 2, 2]]) {
    const s = [4 * i + c[0], 4 * j + c[1], 4 * k + c[2]]; for (const o of off) pts.push(add(s, o));
  }
  return { kind: 'kelvin', a, ...latticeSkeleton(pts, 2, q, size, margin) };
}
/** The diamond lattice with cubic constant a: FCC points and FCC + (a/4)(1, 1, 1), bonds a√3/4 long. */
export function diamondSkeleton(a, size, margin = 0) {
  const q = a / 4, N = Math.ceil(size / a) + 1, pts = [];
  for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) for (let k = -1; k <= N; k++) for (const c of [[0, 0, 0], [0, 2, 2], [2, 0, 2], [2, 2, 0]]) {
    const s = [4 * i + c[0], 4 * j + c[1], 4 * k + c[2]]; pts.push(s, add(s, [1, 1, 1]));
  }
  return { kind: 'diamond', a, ...latticeSkeleton(pts, 3, q, size, margin) };
}

/** Lloyd's relaxation by sampling: each site moves to the mean of the samples nearest it. In place. */
export function lloyd(sites, size, steps, rnd, samples = 60 * sites.length) {
  for (let s = 0; s < steps; s++) {
    const sum = sites.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < samples; i++) {
      const p = [rnd() * size, rnd() * size, rnd() * size]; let best = 0, bd = Infinity;
      for (let j = 0; j < sites.length; j++) { const d = (p[0] - sites[j][0]) ** 2 + (p[1] - sites[j][1]) ** 2 + (p[2] - sites[j][2]) ** 2; if (d < bd) { bd = d; best = j; } }
      const t = sum[best]; t[0] += p[0]; t[1] += p[1]; t[2] += p[2]; t[3]++;
    }
    sites.forEach((x, j) => { if (sum[j][3]) for (let k = 0; k < 3; k++) x[k] = sum[j][k] / sum[j][3]; });
  }
  return sites;
}
/** The Voronoi diagram of `sites` inside the cube [0, size]³: its vertices inside the cube (each where four cells
 *  meet) and its edges (where three meet), both away from the cube's faces. Each cell starts as the cube and is clipped
 *  by its neighbours' bisector planes, nearest first, until no farther site can reach it (a site d away cuts nothing
 *  nearer than d/2). A vertex carries the three planes that make it; where a plane cuts the cell, each edge it crosses
 *  (two vertices sharing two planes) gives a new vertex. Random sites are in general position, so every vertex is
 *  simple. */
export function voronoiSkeleton(sites, size, margin = 0) {
  const n = sites.length, vmap = new Map(), verts = [], vsets = [], eps = 1e-9 * size;
  const order = sites.map((s, i) => sites.map((t, j) => [j, (t[0] - s[0]) ** 2 + (t[1] - s[1]) ** 2 + (t[2] - s[2]) ** 2]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]));
  for (let i = 0; i < n; i++) {
    const s = sites[i];
    // the cube: faces −1..−6 (x = size, x = 0, y = size, …)
    let cell = [];
    for (const x of [0, size]) for (const y of [0, size]) for (const z of [0, size]) cell.push({ p: [x, y, z], ids: [x ? -1 : -2, y ? -3 : -4, z ? -5 : -6] });
    for (const [j, d2] of order[i]) {
      let far = 0; for (const v of cell) far = Math.max(far, (v.p[0] - s[0]) ** 2 + (v.p[1] - s[1]) ** 2 + (v.p[2] - s[2]) ** 2);
      if (d2 / 4 > far) break;
      const t = sites[j], nrm = sub(t, s), d = (dot(t, t) - dot(s, s)) / 2, side = cell.map((v) => dot(nrm, v.p) - d);
      if (side.every((x) => x <= eps)) continue;
      const next = cell.filter((_, k) => side[k] <= eps);
      for (let a = 0; a < cell.length; a++) if (side[a] > eps) for (let b = 0; b < cell.length; b++) if (side[b] <= eps) {
        const shared = cell[a].ids.filter((x) => cell[b].ids.includes(x)); if (shared.length !== 2) continue;
        const f = side[b] / (side[b] - side[a]);
        next.push({ p: add(cell[b].p, mul(sub(cell[a].p, cell[b].p), f)), ids: [...shared, j] });
      }
      cell = next;
    }
    for (const v of cell) {
      if (v.ids.some((x) => x < 0)) continue;                               // on the cube's face: not a junction of the city
      if (v.p.some((x) => x < margin || x > size - margin)) continue;
      const ids = [i, ...v.ids], key = ids.slice().sort((p, q) => p - q).join(',');
      if (!vmap.has(key)) { vmap.set(key, verts.length); verts.push(v.p); vsets.push(new Set(ids)); }
    }
  }
  // an edge joins two vertices whose four cells share three
  const byTriple = new Map(), edges = [];
  vsets.forEach((S, v) => { const ids = [...S].sort((p, q) => p - q); for (let k = 0; k < 4; k++) { const t = ids.filter((_, j) => j !== k).join(','); if (!byTriple.has(t)) byTriple.set(t, []); byTriple.get(t).push(v); } });
  for (const list of byTriple.values()) if (list.length === 2) edges.push(list);
  return { kind: 'voronoi', verts, edges };
}
/** Random sites in the cube, `per` m³ a site, relaxed `steps` times. */
export function voronoiCity(size, volPerBlock, steps, rnd, margin = 0) {
  const n = Math.max(4, Math.round(size ** 3 / volPerBlock)), sites = [];
  for (let i = 0; i < n; i++) sites.push([rnd() * size, rnd() * size, rnd() * size]);
  lloyd(sites, size, steps, rnd);
  return { ...voronoiSkeleton(sites, size, margin), sites, steps };
}

// ---- skeleton → network ---------------------------------------------------------------------------------------------

/** Clean a skeleton: contract edges shorter than `minLen` (and any listed in the Set `contract`), drop dead ends (repeatedly), keep the largest connected
 *  piece. Returns a new { verts, edges }. */
export function tidy(sk, minLen = 0, contract = null) {
  let verts = sk.verts.map((v) => v.slice()), edges = sk.edges.map((e) => e.slice());
  // contract short edges (or those listed in `contract`): union-find, the merged junction at the mean
  const par = verts.map((_, i) => i), find = (x) => (par[x] === x ? x : (par[x] = find(par[x])));
  edges.forEach(([i, j], k) => { if (norm(sub(verts[i], verts[j])) < minLen || (contract && contract.has(k))) par[find(i)] = find(j); });
  const groups = new Map(); verts.forEach((v, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); });
  const newIdx = new Map(), nv = [];
  for (const [r, g] of groups) { newIdx.set(r, nv.length); nv.push(mul(g.reduce((s, i) => add(s, verts[i]), [0, 0, 0]), 1 / g.length)); }
  const seen = new Set(); let ne = [];
  for (const [i, j] of edges) { const a = newIdx.get(find(i)), b = newIdx.get(find(j)); if (a === b) continue; const k = a < b ? `${a},${b}` : `${b},${a}`; if (!seen.has(k)) { seen.add(k); ne.push([a, b]); } }
  verts = nv; edges = ne;
  // dead ends
  for (;;) {
    const deg = verts.map(() => 0); for (const [i, j] of edges) { deg[i]++; deg[j]++; }
    const keep = edges.filter(([i, j]) => deg[i] > 1 && deg[j] > 1); if (keep.length === edges.length) break; edges = keep;
  }
  // the largest connected piece
  const adj = verts.map(() => []); for (const [i, j] of edges) { adj[i].push(j); adj[j].push(i); }
  const comp = verts.map(() => -1); let best = -1, bestN = 0;
  for (let s = 0; s < verts.length; s++) if (comp[s] < 0 && adj[s].length) {
    const st = [s]; comp[s] = s; let c = 0; while (st.length) { const x = st.pop(); c++; for (const y of adj[x]) if (comp[y] < 0) { comp[y] = s; st.push(y); } }
    if (c > bestN) { bestN = c; best = s; }
  }
  const map = new Map(), out = [];
  verts.forEach((v, i) => { if (comp[i] === best) { map.set(i, out.length); out.push(v); } });
  return { verts: out, edges: edges.filter(([i]) => comp[i] === best).map(([i, j]) => [map.get(i), map.get(j)]) };
}

/** Road length (m) and junctions of a skeleton, per m³ of the box it fills. */
export function density(sk, vol) { return { road: sk.edges.reduce((s, [i, j]) => s + norm(sub(sk.verts[i], sk.verts[j])), 0) / vol, junctions: sk.verts.length / vol }; }

/** A street network on a skeleton. n: the tube's cells a side (as the grid's). */
export function patternNetwork(sk, { n = 4, minStreet = 6, v0 } = {}) {
  const dim = 3, W = n * PITCH, cs = crossSection(n, dim), roles = cellRoles(dim, n, n - 2, 0, false);
  const half = (W / 2) * Math.SQRT2 + 0.5;        // the tube's half-diagonal, and room to spare
  // how far each street must stand back from each of its junctions: its tightest angle with another street there.
  // back[k] = [at its from end, at its to end]
  const setback = (skv, ske) => {
    const inc = skv.map(() => []); ske.forEach(([i, j], e) => { inc[i].push([e, 0, unitv(sub(skv[j], skv[i]))]); inc[j].push([e, 1, unitv(sub(skv[i], skv[j]))]); });
    const back = ske.map(() => [W / 2, W / 2]);
    for (const list of inc) for (const [e, end, d] of list) {
      let worst = Math.PI; for (const [f, , g] of list) if (f !== e) worst = Math.min(worst, Math.acos(Math.max(-1, Math.min(1, dot(d, g)))));
      back[e][end] = Math.min(1.5 * W, Math.max(W / 2, half / Math.tan(worst / 2)));
    }
    return back;
  };
  // merge junctions closer than a tube's width plus a car (one place, not two), until none are; then each street
  // stands back as far as its angles ask, or as far as its length allows, keeping room for a car (clamped ends graze)
  let s = tidy(sk);
  for (let pass = 0; pass < 50; pass++) { const t = tidy(s, W + minStreet); if (t.verts.length === s.verts.length) break; s = t; }
  const back = setback(s.verts, s.edges);
  let clamped = 0;
  s.edges.forEach(([i, j], k) => {
    const room = norm(sub(s.verts[i], s.verts[j])) - minStreet, want = back[k][0] + back[k][1];
    if (want > room) { clamped++; const f = Math.max(room, 0) / want; back[k][0] *= f; back[k][1] *= f; }
  });
  const net = { kind: 'pattern', pattern: sk.kind, dim, n, cs, W, plan: false, nodes: [], links: [], unit: 0, clamped };
  for (const p of s.verts) net.nodes.push({ id: net.nodes.length, pos: p, zo: p.map((v) => Math.floor(v) - 64), line: new Map(), free: -1, phases: [] });
  for (const [k, [i, j]] of s.edges.entries()) {
    const A = s.verts[i], Bv = s.verts[j], span = norm(sub(Bv, A)), u = unitv(sub(Bv, A));
    const ax = [0, 1, 2].reduce((b, k) => (Math.abs(u[k]) < Math.abs(u[b]) ? k : b), 0), w = [0, 0, 0]; w[ax] = 1;
    const e1 = unitv(sub(w, mul(u, dot(w, u)))), e2 = cross(u, e1);
    const o = sub(add(A, mul(u, back[k][0])), mul(add(e1, e2), W / 2));
    const L = { id: net.links.length, from: i, to: j, len: span - back[k][0] - back[k][1], span, o, u, e: [e1, e2], roles: roles.slice(), plan: new Set() };
    if (v0) L.v0 = v0;
    net.links.push(L); net.nodes[i].line.set(L.id, L.id); net.nodes[j].line.set(L.id, L.id);
  }
  net.unit = net.links.reduce((t, L) => t + L.span, 0) / net.links.length;
  // lights: two phases at a junction of three or more, the most nearly opposite streets together
  for (const nd of net.nodes) {
    const ids = [...nd.line.keys()]; if (ids.length < 3) continue;
    const dir = (id) => { const L = net.links[id]; return L.from === nd.id ? L.u : mul(L.u, -1); };
    let best = null;
    if (ids.length > 12) {     // too many to search: greedily, each street with the group it points most against
      const g = [[ids[0]], []];
      for (const id of ids.slice(1)) { const s0 = g[0].reduce((t, x) => t + dot(dir(id), dir(x)), 0), s1 = g[1].reduce((t, x) => t + dot(dir(id), dir(x)), 0); (s0 <= s1 ? g[0] : g[1]).push(id); }
      nd.phases = g.filter((x) => x.length); continue;
    }
    for (let mask = 1; mask < (1 << ids.length) - 1; mask++) {
      const g = [ids.filter((_, k) => mask >> k & 1), ids.filter((_, k) => !(mask >> k & 1))];
      if (g[0].length !== Math.floor(ids.length / 2) && g[0].length !== Math.ceil(ids.length / 2)) continue;
      const score = g.reduce((t, grp) => { let m = 0; for (let x = 0; x < grp.length; x++) for (let y = x + 1; y < grp.length; y++) m += dot(dir(grp[x]), dir(grp[y])); return t + m; }, 0);
      if (!best || score < best.score) best = { score, g };
    }
    nd.phases = best.g;
  }
  net.movement = (C, nd, ic, ci, oc, ce) => curveMovement(C, nd, ic, ci, oc, ce);
  net.preview = (C, nd, ic, ci, oc, ce) => curveMovement(C, nd, ic, ci, oc, ce, { r: 0, h: 1.5, step: 0.5 });
  return net;
}

// ---- a city on the grid's road budget --------------------------------------------------------------------------------

/** Scale a pattern until its network's road (the sum of its streets' spans) is `target` m, keeping the closest of a few
 *  tries (a lattice cut by the cube's faces jumps). make(scale) → skeleton; road ∝ scale^(−power). */
export function matchRoad(make, target, scale, power, { n = 4, tries = 8, tol = 0.02 } = {}) {
  const road = (net) => net.links.reduce((t, L) => t + L.span, 0);
  let best = null;
  for (let i = 0; i < tries; i++) {
    const net = patternNetwork(make(scale), { n }), r = road(net); net.scale = scale; net.road = r;
    if (!best || Math.abs(r / target - 1) < Math.abs(best.road / target - 1)) best = net;
    if (Math.abs(r / target - 1) < tol) break; scale *= Math.min(2, Math.max(0.5, (r / target) ** (1 / power)));
  }
  return best;
}
/** A pattern city in the cube a grid of K blocks a side fills (K·P + W, P = B + W), with the grid's road: 3K(K + 1)²
 *  streets of P. kind: 'kelvin', 'diamond' or 'voronoi' (relaxed by `relax` Lloyd steps, from random sites by `seed`). */
export function patternCity({ kind, K = 4, B = 60, n = 4, relax = 12, seed = 3, tries = 8 } = {}) {
  const W = n * PITCH, P = B + W, S = K * P + W, target = 3 * K * (K + 1) ** 2 * P, o = { n, tries };
  let net;
  if (kind === 'kelvin') net = matchRoad((a) => kelvinSkeleton(a, S), target, 1.68 * P, 2, o);
  else if (kind === 'diamond') net = matchRoad((a) => diamondSkeleton(a, S), target, 1.52 * P, 2, o);
  else if (kind === 'voronoi') {
    // the sites and their relaxation are drawn once; scaling only spreads them (the cube's size is fixed, so the count changes)
    net = matchRoad((v) => voronoiCity(S, v, relax, rng(seed)), target, (relax ? 0.48 : 0.58) * P ** 3, 2 / 3, o);
    net.relax = relax;
  } else throw new Error(`no pattern ${kind}`);
  Object.assign(net, { K, B, P, S, target });
  return net;
}
