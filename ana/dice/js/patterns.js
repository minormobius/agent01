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
import { curvedLink } from './rings.js';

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
/** The cubic lattice, spacing a, junction centres from `off` (the grid's: W/2) to the far face: the grid as a pattern,
 *  so it runs through the same network builder as the others (curved junctions, two-phase lights, bridges). */
export function cubeSkeleton(a, size, off = 0) {
  const N = Math.floor((size - off) / a + 1e-9), idx = (i, j, k) => (i * (N + 1) + j) * (N + 1) + k, verts = [], edges = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let k = 0; k <= N; k++) verts.push([off + i * a, off + j * a, off + k * a]);
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let k = 0; k <= N; k++) { if (i < N) edges.push([idx(i, j, k), idx(i + 1, j, k)]); if (j < N) edges.push([idx(i, j, k), idx(i, j + 1, k)]); if (k < N) edges.push([idx(i, j, k), idx(i, j, k + 1)]); }
  return { kind: 'cube', a, verts, edges };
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
export function patternNetwork(sk, { n = 4, minStreet = 6, v0, junction = 'lights', Rmin = 8, Rmax = 40, trim = 3, minArc = 6, ringV0 = 9, maxRing = 16, bridges = null, ringSites = null } = {}) {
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
  const planRoad = s.edges.reduce((t, [i, j]) => t + norm(sub(s.verts[i], s.verts[j])), 0);   // before any gyratory
  let back, clamped;
  const setbacks = () => {
    back = setback(s.verts, s.edges); clamped = 0;
    s.edges.forEach(([i, j], k) => {
      const room = norm(sub(s.verts[i], s.verts[j])) - minStreet, want = back[k][0] + back[k][1];
      if (want > room) { clamped++; const f = Math.max(room, 0) / want; back[k][0] *= f; back[k][1] *= f; }
    });
  };
  setbacks();
  // roundabouts: a ring at each junction of three or more streets, through their mouths R out (see ringPlan), as small
  // as leaves minArc of ring between mouths; a junction whose ring would not fit (too sharp an angle, or a street left
  // without room for a car) keeps its lights
  let ring = s.verts.map(() => null);
  if (junction === 'rings') {
    // a street too short to hold a car between the two rings its ends would need is swallowed: its two junctions
    // become one larger roundabout (a gyratory, as cities do with tangled junctions), up to maxRing streets. Each pass
    // plans every ring, then contracts the shortest such streets, each junction merged at most once a pass.
    const plans = () => {
      const inc = s.verts.map(() => []); s.edges.forEach(([i, j], k) => { inc[i].push(k); inc[j].push(k); });
      return s.verts.map((c, v) => (inc[v].length >= 3 ? ringPlan(c, inc[v].map((k) => { const [i, j] = s.edges[k]; return unitv(sub(s.verts[i === v ? j : i], c)); }), { Rmin, Rmax, trim, minArc }) : null));
    };
    for (let pass = 0; pass < 40; pass++) {
      const pl = plans(), deg = s.verts.map(() => 0); for (const [i, j] of s.edges) { deg[i]++; deg[j]++; }
      const short = s.edges.map(([i, j], k) => [k, norm(sub(s.verts[i], s.verts[j])) - (pl[i] ? pl[i].R + trim : back[k][0]) - (pl[j] ? pl[j].R + trim : back[k][1])])
        .filter(([k, room]) => room < minStreet && pl[s.edges[k][0]] && pl[s.edges[k][1]]).sort((x, y) => x[1] - y[1]);
      const used = new Set(), contract = new Set();
      for (const [k] of short) { const [i, j] = s.edges[k]; if (used.has(i) || used.has(j) || deg[i] + deg[j] - 2 > maxRing) continue; used.add(i); used.add(j); contract.add(k); }
      if (!contract.size) break;
      s = tidy(s, 0, contract); setbacks();
    }
    ring = plans();
  }
  // a retrofit: rings only at the junctions named (vertex indices of the tidied skeleton, which are stable: no
  // gyratory merges here), lights everywhere else
  if (junction !== 'rings' && ringSites && ringSites.length) {
    const inc = s.verts.map(() => []); s.edges.forEach(([i, j], k) => { inc[i].push(k); inc[j].push(k); });
    for (const v of ringSites) if (inc[v] && inc[v].length >= 3) ring[v] = ringPlan(s.verts[v], inc[v].map((k) => { const [i, j] = s.edges[k]; return unitv(sub(s.verts[i === v ? j : i], s.verts[v])); }), { Rmin, Rmax, trim, minArc });
  }
  if (ring.some(Boolean)) {
    for (let pass = 0; pass < 100; pass++) {
      let changed = false;
      s.edges.forEach(([i, j], k) => {
        const a = ring[i] ? ring[i].R + trim : back[k][0], b = ring[j] ? ring[j].R + trim : back[k][1];
        if (norm(sub(s.verts[i], s.verts[j])) - a - b >= minStreet) return;
        const drop = ring[i] && ring[j] ? (ring[i].R >= ring[j].R ? i : j) : ring[i] ? i : ring[j] ? j : -1;
        if (drop >= 0) { ring[drop] = null; changed = true; }
      });
      if (!changed) break;
    }
  }
  // bridges: at a bridge site the streets pass through in pairs, most nearly opposite first, each pair a bend of its own
  // that meets nothing (in a 3D ground two tubes pass each other); with an odd count the last three keep a junction.
  // bridges = { fraction, seed, mode: 'random' | 'even' (no two bridges neighbours while that is possible) }, of the
  // junctions of four or more streets. The geometry is unchanged: only who meets whom.
  const groups = new Map();       // bridged vertex → [[edge, edge], …, [leftover edges]]
  if (bridges && (bridges.fraction > 0 || (bridges.sites && bridges.sites.length))) {
    const inc = s.verts.map(() => []); s.edges.forEach(([i, j], k) => { inc[i].push(k); inc[j].push(k); });
    const nbr = s.verts.map(() => new Set()); for (const [i, j] of s.edges) { nbr[i].add(j); nbr[j].add(i); }
    const cand = s.verts.map((_, v) => v).filter((v) => inc[v].length >= 4), rnd = rng(bridges.seed ?? 1);
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
    const want = bridges.sites ? 0 : Math.round(bridges.fraction * cand.length), pick = new Set(bridges.sites ? bridges.sites.filter((v) => inc[v] && inc[v].length >= 4) : []);
    if (bridges.mode === 'even') for (const v of cand) { if (pick.size >= want) break; if (![...nbr[v]].some((w) => pick.has(w))) pick.add(v); }
    for (const v of cand) { if (pick.size >= want) break; pick.add(v); }
    for (const v of pick) {
      const dir = (k) => { const [i, j] = s.edges[k]; return unitv(sub(s.verts[i === v ? j : i], s.verts[v])); };
      let left = inc[v].slice(); const gs = [];
      while (left.length > 3 || left.length === 2) {
        let best = null; for (let x = 0; x < left.length; x++) for (let y = x + 1; y < left.length; y++) { const c = dot(dir(left[x]), dir(left[y])); if (!best || c < best.c) best = { c, x, y }; }
        gs.push([left[best.x], left[best.y]]); left = left.filter((_, i) => i !== best.x && i !== best.y);
      }
      if (left.length) gs.push(left);
      groups.set(v, gs); ring[v] = null;
    }
  }
  const rings = ring.filter(Boolean).length, fallback = junction === 'rings' ? s.verts.filter((_, v) => !ring[v] && s.edges.filter(([i, j]) => i === v || j === v).length >= 3).length : 0;
  const net = { kind: 'pattern', pattern: sk.kind, junctions: junction, accelerate: rings > 0, dim, n, cs, W, plan: false, nodes: [], links: [], unit: 0, clamped, rings, fallback, bridged: groups.size, bridgeSites: bridges ? s.verts.filter((_, v) => s.edges.filter(([i, j]) => i === v || j === v).length >= 4).length : 0 };
  const newNode = (pos, extra = {}) => { const nd = { id: net.nodes.length, pos, zo: pos.map((v) => Math.floor(v) - 64), line: new Map(), free: -1, phases: [], ...extra }; net.nodes.push(nd); return nd; };
  // a junction is its centre node (lights, or a bend), or its ring: one mouth node per street, ring arcs between them
  const centreOf = s.verts.map((p, v) => (ring[v] || groups.has(v) ? null : newNode(p, { junction: v })));
  const groupOf = new Map();       // `${v},${edge}` → its node at a bridge site
  for (const [v, gs] of groups) for (const g of gs) { const nd = newNode(s.verts[v], { junction: v, bridge: g.length === 2 }); for (const k of g) groupOf.set(`${v},${k}`, nd); }
  const endNode = (v, k) => (ring[v] ? mouthOf.get(`${v},${k}`) : groups.has(v) ? groupOf.get(`${v},${k}`) : centreOf[v]);
  const mouthOf = new Map();       // `${v},${edge}` → mouth node
  const ringRoles = cs.cells.map((c) => (c.park ? null : 1));
  s.verts.forEach((c, v) => {
    const rp = ring[v]; if (!rp) return;
    const mouths = rp.order.map((q, i) => { const nd = newNode(rp.p(rp.theta[i]), { junction: v, mouth: true }); return nd; });
    const incE = s.edges.map((e, k) => [e, k]).filter(([[a, b]]) => a === v || b === v).map(([, k]) => k);
    rp.order.forEach((q, i) => mouthOf.set(`${v},${incE[q]}`, mouths[i]));
    for (let i = 0; i < mouths.length; i++) {
      const a = mouths[i], b = mouths[(i + 1) % mouths.length], t0 = rp.theta[i], t1 = i + 1 === mouths.length ? rp.theta[0] + 2 * Math.PI : rp.theta[i + 1];
      const cl = curvedLink(rp.p, t0, t1, trim, c, W, dim, 120);
      const L = { id: net.links.length, ring: true, junction: v, from: a.id, to: b.id, len: cl.len, span: cl.total, frameAt: cl.frameAt, u: cl.frameAt(0).u, roles: ringRoles, plan: new Set(), v0: ringV0 };
      net.links.push(L); a.line.set(L.id, 'ring'); b.line.set(L.id, 'ring');
    }
  });
  for (const [k, [i, j]] of s.edges.entries()) {
    const A = s.verts[i], Bv = s.verts[j], span = norm(sub(Bv, A)), u = unitv(sub(Bv, A));
    const ax = [0, 1, 2].reduce((b, k) => (Math.abs(u[k]) < Math.abs(u[b]) ? k : b), 0), w = [0, 0, 0]; w[ax] = 1;
    const e1 = unitv(sub(w, mul(u, dot(w, u)))), e2 = cross(u, e1);
    const sa = ring[i] ? ring[i].R + trim : back[k][0], sb = ring[j] ? ring[j].R + trim : back[k][1];
    const na = endNode(i, k), nb = endNode(j, k);
    const o = sub(add(A, mul(u, sa)), mul(add(e1, e2), W / 2));
    // span: between the street's own end nodes (a mouth stands R out from its junction's centre)
    const L = { id: net.links.length, from: na.id, to: nb.id, len: span - sa - sb, span: span - (ring[i] ? ring[i].R : 0) - (ring[j] ? ring[j].R : 0), o, u, e: [e1, e2], roles: roles.slice(), plan: new Set() };
    if (v0) L.v0 = v0;
    net.links.push(L); na.line.set(L.id, ring[i] ? 'road' : L.id); nb.line.set(L.id, ring[j] ? 'road' : L.id);
  }
  // giving way: at a mouth, the street's arriving code yields to the ring's
  for (const nd of net.nodes) if (nd.mouth) {
    const ringIn = net.links.find((L) => L.ring && L.to === nd.id), road = net.links.find((L) => !L.ring && (L.from === nd.id || L.to === nd.id));
    nd.yields = new Map([[2 * road.id + (road.to === nd.id ? 1 : 0), [2 * ringIn.id + 1]]]);
  }
  net.skRoad = planRoad;   // the street plan's streets centre to centre (before gyratories swallow any): the road budget
  net.unit = net.links.reduce((t, L) => t + L.span, 0) / net.links.length;
  // lights: two phases at a junction of three or more, the most nearly opposite streets together
  for (const nd of net.nodes) {
    if (nd.mouth) continue;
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

/** A roundabout's ring through the mouths of streets leaving centre c in unit directions dirs: the mouths ordered
 *  round the shortest closed tour on the sphere (exhaustively up to 8 streets, else nearest neighbour then 2-opt),
 *  and the ring a smooth closed curve on the sphere of radius R through them: on each arc the great circle, bent by a
 *  Hermite term so the tangent at every mouth is the mean of the arcs meeting there, then put back on the sphere. R is
 *  as small as leaves minArc of ring (after trimming) on the shortest arc, at least Rmin; null when that exceeds Rmax
 *  or two mouths in a row are nearly opposite. Returns { R, order, theta, p(θ) }, mouth i at θ = 2πi/k. The crown of
 *  rings.js is one case: six axes, toured alternately up and down. */
export function ringPlan(c, dirs, { Rmin = 10, Rmax = 22, trim = 4, minArc = 8 } = {}) {
  const k = dirs.length, ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
  const tourLen = (o) => o.reduce((t, x, i) => t + ang(dirs[x], dirs[o[(i + 1) % k]]), 0);
  let order;
  if (k <= 8) { let best = null; const rest = [...Array(k).keys()].slice(1), perm = (a, r) => { if (!r.length) { const L = tourLen(a); if (!best || L < best.L - 1e-12) best = { L, o: a }; return; } r.forEach((x, i) => perm([...a, x], r.filter((_, j) => j !== i))); }; perm([0], rest); order = best.o; }
  else {
    order = [0]; const left = new Set([...Array(k).keys()].slice(1));
    while (left.size) { const last = dirs[order[order.length - 1]]; let b = -1; for (const x of left) if (b < 0 || ang(last, dirs[x]) < ang(last, dirs[b])) b = x; order.push(b); left.delete(b); }
    for (let improved = true; improved;) { improved = false; for (let i = 1; i < k - 1; i++) for (let j = i + 1; j < k; j++) { const o = [...order.slice(0, i), ...order.slice(i, j + 1).reverse(), ...order.slice(j + 1)]; if (tourLen(o) < tourLen(order) - 1e-9) { order = o; improved = true; } } }
  }
  const D = order.map((x) => dirs[x]), phi = D.map((d, i) => ang(d, D[(i + 1) % k]));
  if (Math.max(...phi) > 2.9) return null;
  const R = Math.max(Rmin, (minArc + 2 * trim) / Math.min(...phi));
  if (R > Rmax) return null;
  // directions of each arc at its start and end, and the mean at each mouth
  const startDir = D.map((d, i) => unitv(sub(D[(i + 1) % k], mul(d, dot(d, D[(i + 1) % k]))))), endDir = D.map((d, i) => { const e = D[(i + 1) % k]; return mul(unitv(sub(d, mul(e, dot(d, e)))), -1); });
  const tan = D.map((_, i) => unitv(add(startDir[i], endDir[(i + k - 1) % k])));
  const step = (2 * Math.PI) / k, theta = D.map((_, i) => i * step);
  const p = (t) => {
    let x = ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), i = Math.min(k - 1, Math.floor(x / step)); const sArc = x / step - i, j = (i + 1) % k, f = phi[i];
    const sl = add(mul(D[i], Math.sin((1 - sArc) * f) / Math.sin(f)), mul(D[j], Math.sin(sArc * f) / Math.sin(f)));
    const h10 = sArc ** 3 - 2 * sArc ** 2 + sArc, h11 = sArc ** 3 - sArc ** 2;
    const q = add(sl, add(mul(sub(mul(tan[i], f), mul(startDir[i], f)), h10), mul(sub(mul(tan[j], f), mul(endDir[i], f)), h11)));
    return add(c, mul(unitv(q), R));
  };
  return { R, order, theta, p };
}

// ---- a city on the grid's road budget --------------------------------------------------------------------------------

/** Scale a pattern until its network's road (its streets centre to centre, `skRoad`) is `target` m, keeping the closest of a few
 *  tries (a lattice cut by the cube's faces jumps). make(scale) → skeleton; road ∝ scale^(−power). */
export function matchRoad(make, target, scale, power, { n = 4, tries = 8, tol = 0.02, junction = 'lights', ringOpts = {}, bridges = null } = {}) {
  let best = null;
  for (let i = 0; i < tries; i++) {
    const net = patternNetwork(make(scale), { n, bridges }), r = net.skRoad; net.scale = scale; net.road = r;
    if (!best || Math.abs(r / target - 1) < Math.abs(best.road / target - 1)) best = net;
    if (Math.abs(r / target - 1) < tol) break; scale *= Math.min(2, Math.max(0.5, (r / target) ** (1 / power)));
  }
  // matched on lights (cheap), then the rings, if asked for, laid on the same skeleton: the street plan and its road
  // are the same, only the junctions differ (a gyratory swallowing a short street is how those junctions are built)
  if (junction !== 'lights') { const net = patternNetwork(make(best.scale), { n, junction, bridges, ...ringOpts }); net.scale = best.scale; net.road = net.skRoad; return net; }
  return best;
}
/** A pattern city in the cube a grid of K blocks a side fills (K·P + W, P = B + W), with the grid's road: 3K(K + 1)²
 *  streets of P (or `road` m, given). kind: 'cube' (the grid's lattice: exact at the grid's road), 'kelvin', 'diamond' or 'voronoi' (relaxed by `relax` Lloyd steps, from random sites by `seed`). */
export function patternCity({ kind, K = 4, B = 60, n = 4, relax = 12, seed = 3, tries = 8, junction = 'lights', ringOpts = {}, road, bridges = null } = {}) {
  const W = n * PITCH, P = B + W, S = K * P + W, target = road ?? 3 * K * (K + 1) ** 2 * P, o = { n, tries, junction, ringOpts, bridges };
  let net;
  if (kind === 'cube') { net = patternNetwork(cubeSkeleton(P * Math.sqrt(3 * K * (K + 1) ** 2 * P / target), S, W / 2), { n, junction, bridges, ...ringOpts }); net.road = net.skRoad; }
  else if (kind === 'kelvin') net = matchRoad((a) => kelvinSkeleton(a, S), target, 1.68 * P, 2, o);
  else if (kind === 'diamond') net = matchRoad((a) => diamondSkeleton(a, S), target, 1.52 * P, 2, o);
  else if (kind === 'voronoi') {
    // the sites and their relaxation are drawn once; scaling only spreads them (the cube's size is fixed, so the count changes)
    net = matchRoad((v) => voronoiCity(S, v, relax, rng(seed)), target, (relax ? 0.48 : 0.58) * P ** 3, 2 / 3, o);
    net.relax = relax;
  } else throw new Error(`no pattern ${kind}`);
  Object.assign(net, { K, B, P, S, target });
  return net;
}
