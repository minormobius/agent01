// NET: DICE's traffic on any street network, not only the grid. No DOM. The grid's own engine (dice.js) is the
// reference: the same models (IDM, MOBIL's safety, reservations, fixed-time lights, parking on the tube's sheath,
// Poisson trips), written over a general description, and the selftest runs the cubic and square grids through both
// and asks for the same numbers to the last digit.
//
// A network (built by grid.js, or later by Kelvin's foam and Voronoi):
// - nodes: { id, pos, line: Map(link id → line id), free (the line id that passes straight through, or −1),
//   phases (arrays of line ids, in signal order), zo (zone origin), planZones (Map line → Set of zone ids) };
// - links: { id, from, to, len (m of street between the junctions), span (m centre to centre, for routes), o (where
//   the street starts, at the corner of its cross-section), u (unit along), e (unit vectors across, one per cross
//   coordinate), roles (per lane cell: 0 parks, ±1 the way it runs, null unused), plan (Set of cells on the free
//   plan), and optionally v0 (its speed limit) and frameAt(along) → { o, u, e } for a curved street (a ring);
// - movement(net, node, inCode, ci, outCode, ce): the way a car crosses a junction from cell ci of the street it
//   arrives on to cell ce of the one it leaves by: { zones: { z, a, b } (typed arrays: zone ids, and the stretch of the
//   way, in m, on which the car is in each), len, pts (a polyline, for drawing) }. `packZones` makes the arrays.
//
// A move along a link is a code: 2·link + (1 if from → to). A car arriving at a node by code h may leave by code w if
// w ≠ h ^ 1 (no U-turns) and the node's through line allows it (canMove). Routes are by states (node, arriving code).
//
// Giving way: a node may list, for an arriving code, the codes it yields to (`yields`: Map code → [codes]), as a
// roundabout's entries yield to its ring. A yielding car goes only if no car with priority will reach the node within
// the critical gap of it (`GAP`): gap acceptance. Measured as a roundabout is measured in the field, the entry capacity
// follows gap-acceptance theory (Cowan's M3, Troutbeck's formula; the selftest holds it to that).
//
// Junctions: a movement books its zones for the time it is in them (Dresser & Stone's reservations, with zones of any
// shape in place of square tiles). Two movements conflict where they share a zone; conflictTable lists that for a node,
// and phasesByColouring groups a node's lines into signal phases that never conflict. On the grid, zones are the lane
// voxels and the grid builder hands them over directly; elsewhere `curveMovement` lays a smooth curve from lane to lane
// and rasterises the car's swept body (half-width 1.2 m) into half-metre cubes.
import { crossSection, PITCH } from './lanes.js';
import { IDM, SLOT, TURN_V, DT_LC, B_SAFE, CLEAR, MOBIL, OK_SLACK, rng, idm, webster } from './dice.js';

const INF = 0x3fffffff, COS_STRAIGHT = Math.cos((10 * Math.PI) / 180);
/** Gap acceptance: a yielding car needs a gap of `tc` s between cars with priority (the critical gap) round the moment
 *  it reaches the line: at least `after` s since the last went by, `tc − after` s before the next comes. */
export const GAP = { tc: 5.2, after: 1.0 };       // tc: the HCM 2010 single-lane critical headway, 5.19 s
export const PLAN_H = 0.5, PLAN_T = 20;   // a planned crossing: m between its samples, s it may take at most
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);

// ---- the simulation -------------------------------------------------------------------------------------------------

/** Put traffic on a network. Options as dice.js's makeCity (the geometry options belong to the network's builder). */
export function makeSim(net, { mode = 'signals', green = 18, lost = 4, webster: wb = false, demand = 1200, fill = 0.5, seed = 1 } = {}) {
  const rnd = rng(seed), cs = net.cs;
  const C = { net, dim: net.dim, n: net.n, cs, mode, green, lost, webster: wb, demand, rnd, t: 0, cars: [], active: new Set(),
    nodes: net.nodes, links: net.links, lanes: [], nextId: 1, stats: newStats(), movCache: new Map(), unitCost: 1000 };
  for (const nd of C.nodes) { nd.res = new Map(); nd.queue = 0; nd.greens = null; }
  for (const L of C.links) {
    L.lanes = {}; L.slots = []; L.cost = Math.round(((1000 * L.span) / net.unit) * (net.timeCost ? IDM.v0 / (L.v0 || IDM.v0) : 1));   // timeCost: by time at the limit (a city with a faster road)
    for (let ci = 0; ci < cs.cells.length; ci++) {
      const role = L.roles[ci];
      if (role === null || role === undefined) continue;
      if (role === 0) { L.slots.push({ cell: ci, spots: Array(Math.floor(L.len / SLOT)).fill(null) }); continue; }
      const lane = { id: C.lanes.length, link: L.id, cell: ci, dir: role, cars: [], plan: L.plan.has(ci) };
      C.lanes.push(lane); L.lanes[ci] = lane;
    }
  }
  // states: (node, none) then (node, each code arriving there)
  const arr = C.nodes.map(() => []);
  for (const L of C.links) { arr[L.to].push(2 * L.id + 1); arr[L.from].push(2 * L.id); }
  C.stNode = []; C.stCode = []; let S = 0;
  for (const nd of C.nodes) {
    nd.base = S; C.stNode[S] = nd.id; C.stCode[S] = -1; S++; nd.st = new Map();
    for (const c of arr[nd.id]) { nd.st.set(c, S); C.stNode[S] = nd.id; C.stCode[S] = c; S++; }
  }
  C.nStates = S;
  for (const L of C.links) for (const sl of L.slots) for (let j = 0; j < sl.spots.length; j++) if (rnd() < fill) {
    const car = { id: C.nextId++, state: 'parked', link: L.id, slot: [L.slots.indexOf(sl), j], since: 0 };
    sl.spots[j] = car.id; C.cars.push(car);
  }
  C.byId = new Map(C.cars.map((c) => [c.id, c]));
  C.signals = { phase: 0 };
  return C;
}
function newStats() { return { squeezed: 0, late: 0, gapsRefused: 0, thruPass: 0, thruWait: 0, trips: 0, tripTime: 0, tripDist: 0, stops: 0, nodeWait: 0, nodePass: 0, conflictsDenied: 0, arrivals: new Map(), log: [] }; }

// ---- geometry -------------------------------------------------------------------------------------------------------

/** A point on a link: `along` m from where the street starts, in the middle of cell ci. */
export function linkPoint(C, L, along, ci) {
  const c = C.cs.cells[ci].c;
  let p, e;
  if (L.frameAt) { const F = L.frameAt(along); p = F.o.slice(); e = F.e; } else { p = L.o.map((v, k) => v + L.u[k] * along); e = L.e; }
  for (let j = 0; j < c.length; j++) for (let k = 0; k < p.length; k++) p[k] += e[j][k] * (c[j] + 0.5) * PITCH;
  return p;
}
/** The street's direction `along` m in (its tangent, for a curved one). */
export const linkDir = (L, along) => (L.frameAt ? L.frameAt(along).u : L.u);
export function lanePoint(C, lane, s) { const L = C.links[lane.link]; return linkPoint(C, L, lane.dir > 0 ? s : L.len - s, lane.cell); }
/** The unit direction of a move by code: as it arrives at its node (end = true) or as it leaves its first one. */
export function dirOf(C, code, end = false) {
  const key = 2 * code + (end ? 1 : 0); C.dirs ??= new Map();
  let d = C.dirs.get(key); if (d) return d;
  const L = C.links[code >> 1], fwd = code & 1, u = linkDir(L, fwd === (end ? 1 : 0) ? L.len : 0);
  d = fwd ? u : u.map((v) => -v); C.dirs.set(key, d); return d;
}
/** Does a car turn going from code h to code w (more than 10° off straight)? */
export const isTurn = (C, h, w) => dot(dirOf(C, h, true), dirOf(C, w)) < COS_STRAIGHT;
const lineOf = (C, nd, code) => nd.line.get(code >> 1);

/** Zones as typed arrays, from a list of { z, a, b }. */
export function packZones(list) {
  const n = list.length, z = new Int32Array(n), a = new Float64Array(n), b = new Float64Array(n);
  list.forEach((e, i) => { z[i] = e.z; a[i] = e.a; b[i] = e.b; });
  return { z, a, b, n };
}
/** The movement a car makes through node nd, from cell ci arriving by inCode to cell ce leaving by outCode. Not kept:
 *  bestExit keeps the one cars use. */
export function movement(C, nd, inCode, ci, outCode, ce) { return C.net.movement(C, nd, inCode, ci, outCode, ce); }
/** The best way through: the exit cell whose movement is shortest and crosses the fewest free-plan zones of other
 *  lines (dice.js's bestExit, in general). */
function bestExit(C, nd, inCode, ci, outCode) {
  const key = `b${inCode},${ci},${outCode}`;
  if (C.movCache.has(key)) return C.movCache.get(key);
  const OL = C.links[outCode >> 1], odir = outCode & 1 ? 1 : -1, li = lineOf(C, nd, inCode), lo = lineOf(C, nd, outCode);
  let best = null;
  for (const ce in OL.lanes) {
    if (OL.lanes[ce].dir !== odir) continue;
    // a network may offer a cheap preview to score by (curves: the centre line only), built in full for the winner
    const mv = C.net.preview ? C.net.preview(C, nd, inCode, ci, outCode, +ce) : movement(C, nd, inCode, ci, outCode, +ce), score = mv.len / PITCH + 10 * planHits(nd, mv, li, lo);
    if (!best || score < best.score) best = { ce: +ce, mv, score };
  }
  if (best && C.net.preview) best.mv = movement(C, nd, inCode, ci, outCode, best.ce);
  C.movCache.set(key, best);
  return best;
}
function planHits(nd, mv, li, lo) {
  if (!nd.planZones || !nd.planZones.size) return 0;
  let h = 0; const Z = mv.zones.z;
  for (let i = 0; i < Z.length; i++) for (const [line, set] of nd.planZones) if (line !== li && line !== lo && set.has(Z[i])) { h++; break; }
  return h;
}

// ---- the conflict table and phases ----------------------------------------------------------------------------------

/** Every movement cars use at a node (each lane, each allowed way out, by its best exit cell), and which pairs
 *  conflict: they share a zone. */
export function conflictTable(C, nd) {
  const ins = [...nd.st.keys()], outs = out(C, nd.id).map(([, c]) => c), moves = [];
  for (const ic of ins) {
    const L = C.links[ic >> 1], d = ic & 1 ? 1 : -1;
    for (const ci in L.lanes) { if (L.lanes[ci].dir !== d) continue;
      for (const oc of outs) { if (!canMove(C, nd.id, ic, oc)) continue; const ex = bestExit(C, nd, ic, +ci, oc); if (ex) moves.push({ inCode: ic, ci: +ci, outCode: oc, line: lineOf(C, nd, ic), mv: ex.mv, set: new Set(ex.mv.zones.z) }); } }
  }
  const pairs = [];
  for (let i = 0; i < moves.length; i++) for (let j = i + 1; j < moves.length; j++) {
    const [s, t] = moves[i].set.size < moves[j].set.size ? [moves[i].set, moves[j].set] : [moves[j].set, moves[i].set];
    for (const z of s) if (t.has(z)) { pairs.push([i, j]); break; }
  }
  return { moves, pairs };
}
/** Does this movement (lane in, way out) share no zone with any movement from another lane at the node? Cached. */
function alone(C, nd, inCode, ci, outCode) {
  const net = C.net; net.aloneCache ??= new Map(); let m = net.aloneCache.get(nd.id);   // the network's, not the run's: it never changes
  if (!m) { const { moves, pairs } = conflictTable(C, nd); const hit = new Set();
    for (const [i, j] of pairs) if (moves[i].inCode !== moves[j].inCode || moves[i].ci !== moves[j].ci) { hit.add(i); hit.add(j); }
    m = new Map(moves.map((mv, i) => [`${mv.inCode}|${mv.ci}|${mv.outCode}`, !hit.has(i)])); net.aloneCache.set(nd.id, m); }
  return m.get(`${inCode}|${ci}|${outCode}`) === true;
}
/** Signal phases by colouring: a node's lines (but its through line, which runs free), greedily, so that no two lines
 *  in one phase have movements that conflict. */
export function phasesByColouring(C, nd) {
  const { moves, pairs } = conflictTable(C, nd), lines = [...new Set(moves.map((m) => m.line))].filter((l) => l !== nd.free);
  const clash = new Set(pairs.map(([i, j]) => `${moves[i].line}|${moves[j].line}`).filter((k) => { const [a, b] = k.split('|'); return a !== b; }));
  const conf = (a, b) => clash.has(`${a}|${b}`) || clash.has(`${b}|${a}`), phases = [];
  for (const l of lines) { const p = phases.find((ph) => ph.every((m) => !conf(l, m))); if (p) p.push(l); else phases.push([l]); }
  return phases;
}

// ---- signals --------------------------------------------------------------------------------------------------------

/** A node's lights now: the phase index (−1 between phases), its lines, seconds of green left, the cycle. All
 *  junctions start their cycles together. */
export function signalAt(C, nd = C.nodes[0]) {
  const A = nd.phases, g = nd.greens || A.map(() => C.green), cycle = g.reduce((s, x) => s + x, 0) + C.lost * A.length;
  let t = C.t % cycle;
  for (let i = 0; i < A.length; i++) { if (t < g[i]) return { phase: i, lines: A[i], left: g[i] - t, cycle, phases: A, greens: g }; t -= g[i]; if (t < C.lost) return { phase: -1, lines: [], left: 0, cycle, phases: A, greens: g }; t -= C.lost; }
  return { phase: -1, lines: [], left: 0, cycle, phases: A, greens: g };
}
/** Webster, each junction by its own flows: per phase, the busiest approach lane's flow over the saturation flow. */
function retime(C) {
  const sat = 1 / (IDM.T + (IDM.L + IDM.s0) / IDM.v0) * 0.9, y = new Map();
  for (const a of C.stats.arrivals.values()) {
    const nd = C.nodes[a.node], i = nd.phases.findIndex((p) => p.includes(a.line)); if (i < 0) continue;
    if (!y.has(nd.id)) y.set(nd.id, Array(nd.phases.length).fill(0));
    const row = y.get(nd.id); row[i] = Math.max(row[i], a.n / 300 / sat);
  }
  for (const nd of C.nodes) if (nd.phases.length) { const w = webster(y.get(nd.id) || Array(nd.phases.length).fill(0), C.lost * nd.phases.length); nd.greens = w.greens; nd.C0 = w.C0; }
  C.stats.arrivals = new Map();
}
function countArrival(C, car, lane, nd) {
  const key = `${lane.id}`;
  let a = C.stats.arrivals.get(key); if (!a) { a = { key, node: nd.id, line: lineOf(C, nd, 2 * lane.link + (lane.dir > 0 ? 1 : 0)), n: 0 }; C.stats.arrivals.set(key, a); }
  a.n++;
}

// ---- reservations ---------------------------------------------------------------------------------------------------

/** Seconds for a car crossing a junction to cover x m: at a steady v (the grid's model), or from v accelerating at a
 *  up to vmax (networks with `accelerate`: a car taking a gap from a standstill pulls away, it doesn't crawl). */
export function crossTime(k, x) {
  if (k.traj) { const T = k.traj, i = x / PLAN_H, j = Math.floor(i); if (j >= T.length - 1) return T[T.length - 1] + (x - (T.length - 1) * PLAN_H) / Math.max(k.vEnd, 0.5); return T[j] + (T[j + 1] - T[j]) * (i - j); }
  if (!k.a) return x / k.v;
  const t1 = (k.vmax - k.v) / k.a, x1 = k.v * t1 + (k.a * t1 * t1) / 2;
  return x <= x1 ? (Math.sqrt(k.v * k.v + 2 * k.a * x) - k.v) / k.a : t1 + (x - x1) / k.vmax;
}
function free(node, Z, t0, k, t, from) {
  for (let i = 0; i < Z.n; i++) {
    const list = node.res.get(Z.z[i]); if (!list) continue;
    const a = t0 + crossTime(k, k.off ? k.off + Z.a[i] : Z.a[i]) - CLEAR, b = t0 + crossTime(k, k.off ? k.off + Z.b[i] + IDM.L : Z.b[i] + IDM.L) + CLEAR;
    for (const r of list) if (r[1] > t && r[0] < b && r[1] > a && !(k.traj && r[2] === from)) return false;   // a planned run follows the car ahead from its own lane (IDM), not by booking
  }
  return true;
}
function reserve(node, Z, t0, k, from, car) {
  for (let i = 0; i < Z.n; i++) {
    const a = t0 + crossTime(k, k.off ? k.off + Z.a[i] : Z.a[i]) - CLEAR, b = t0 + crossTime(k, k.off ? k.off + Z.b[i] + IDM.L : Z.b[i] + IDM.L) + CLEAR;
    let list = node.res.get(Z.z[i]); if (!list) node.res.set(Z.z[i], (list = []));
    list.push(k.traj ? [a, b, from, car, car.granted, k.off + Z.b[i] + IDM.L] : [a, b, from]);
  }
}
/** Has the car of a planned booking left the zone (its tail past the zone's end), or the junction? */
const cleared = (C, r) => { const o = r[3], g = r[4]; if (o.granted !== g) return true; return pathPos(C, o) >= r[5]; };
/** How far a booked car is along its planned run (from where it stood when booked). */
const pathPos = (C, o) => o.granted.k.off + (o.state === 'node' ? o.inNode.u : -(C.links[o.granted.from].len - o.s));
function prune(C) { for (const nd of C.nodes) for (const [k, list] of nd.res) { const keep = list.filter((r) => r[1] > C.t || (r[3] && !cleared(C, r))); if (keep.length) nd.res.set(k, keep); else nd.res.delete(k); } }

// ---- routes ---------------------------------------------------------------------------------------------------------
// Least cost: a link costs 1000 × its length over the network's mean, a turn 1 (so among equal lengths, fewest turns),
// random among what is left. One table per destination node, by Dijkstra on the reversed graph over (node, arrival).

function heapPush(h, c, s) { h.push([c, s]); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
function heapPop(h) { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; }
/** The moves out of node u: [next node, code], for every link with lanes running that way. */
export function out(C, u) {
  if (!C.outs) {
    C.outs = new Map(C.nodes.map((nd) => [nd.id, []]));
    for (const L of C.links) for (const dir of [1, -1]) if (Object.values(L.lanes).some((l) => l.dir === dir)) C.outs.get(dir > 0 ? L.from : L.to).push([dir > 0 ? L.to : L.from, 2 * L.id + (dir > 0 ? 1 : 0)]);
  }
  return C.outs.get(u);
}
const st = (C, u, h) => (h < 0 ? C.nodes[u].base : C.nodes[u].st.get(h));
const turnCost = (C, hu, hw) => (hu >= 0 && isTurn(C, hu, hw) ? 1 : 0);
const cost = (C, hw) => C.links[hw >> 1].cost;
/** May a car that arrived at node u by code hu (−1: none) leave by code hw? No U-turns; a through line goes straight
 *  on, and nothing turns onto it. */
export function canMove(C, u, hu, hw) {
  if (hu < 0) return true;
  if (hw === (hu ^ 1)) return false;
  const nd = C.nodes[u], ex = nd.free; if (ex === undefined || ex < 0) return true;
  if (lineOf(C, nd, hu) === ex) return lineOf(C, nd, hw) === ex;
  return lineOf(C, nd, hw) !== ex;
}
export function distTo(C, b) {
  C.dist ??= new Map();
  let D = C.dist.get(b); if (D) return D;
  if (!C.rout) { C.rout = new Map(C.nodes.map((nd) => [nd.id, []])); for (const nd of C.nodes) for (const [w, c] of out(C, nd.id)) C.rout.get(w).push([nd.id, c]); }
  D = new Int32Array(C.nStates).fill(INF);
  const h = [], nb = C.nodes[b];
  D[nb.base] = 0; heapPush(h, 0, nb.base); for (const s of nb.st.values()) { D[s] = 0; heapPush(h, 0, s); }
  while (h.length) {
    const [c, s] = heapPop(h); if (c > D[s]) continue;
    const w = C.stNode[s], hw = C.stCode[s]; if (hw < 0) continue;
    for (const [u, code] of C.rout.get(w)) {
      if (code !== hw || u === b) continue;
      const nu = C.nodes[u];
      for (const [hu, su] of [[-1, nu.base], ...nu.st]) {
        if (!canMove(C, u, hu, hw)) continue;
        const cu = c + cost(C, hw) + turnCost(C, hu, hw); if (cu < D[su]) { D[su] = cu; heapPush(h, cu, su); }
      }
    }
  }
  C.dist.set(b, D); return D;
}
/** The next move [node, code] on a least-cost route from a (arrived by `heading`) to b, or null. */
function nextHop(C, a, b, heading = -1, rnd = C.rnd) {
  if (a === b) return null;
  const D = distTo(C, b), here = D[st(C, a, heading)]; if (here >= INF) return null;
  const opts = [];
  for (const o of out(C, a)) { if (!canMove(C, a, heading, o[1])) continue; if (cost(C, o[1]) + turnCost(C, heading, o[1]) + D[st(C, o[0], o[1])] === here) opts.push(o); }
  return opts.length ? opts[Math.floor(rnd() * opts.length)] : null;
}
/** The exact way from node a (arrived by ha) to node b, arriving able to leave by code `goal`: steps { n: node, c: the
 *  code it was reached by }, from a to b, or null. For the last few links. */
export function exactPath(C, a, ha, b, goal) {
  if (a === b && canMove(C, a, ha, goal)) return [{ n: a, c: ha }];
  const s0 = st(C, a, ha), best = new Map([[s0, 0]]), prev = new Map(), h = [[0, s0]];
  for (let pops = 0; h.length && pops < 50000; pops++) {
    const [c, s] = heapPop(h); if (c > best.get(s)) continue;
    const u = C.stNode[s], hu = C.stCode[s];
    if (u === b && s !== s0 && canMove(C, b, hu, goal)) { const path = [{ n: u, c: hu }]; let x = s; while (prev.has(x)) { x = prev.get(x); path.unshift({ n: C.stNode[x], c: C.stCode[x] }); } return path; }
    for (const [w, hw] of out(C, u)) { if (!canMove(C, u, hu, hw)) continue; const sw = st(C, w, hw), cw = c + cost(C, hw) + turnCost(C, hu, hw);
      if (!best.has(sw) || cw < best.get(sw)) { best.set(sw, cw); prev.set(sw, s); heapPush(h, cw, sw); } }
  }
  return null;
}
/** A least-cost route from node a to node b as node ids (ties broken the first way), or null. For measuring. */
export function routeOf(C, a, b) {
  const path = [a]; let u = a, h = -1;
  while (u !== b) { const o = nextHop(C, u, b, h, () => 0); if (!o || path.length > C.nodes.length * 4) return null; h = o[1]; path.push(o[0]); u = o[0]; }
  return path;
}
/** Every node reachable from every node, from every way of arriving there. */
export function stronglyConnected(C) {
  const arrive = C.nodes.map(() => new Set([-1])); for (const nd of C.nodes) for (const [w, c] of out(C, nd.id)) arrive[w].add(c);
  return C.nodes.every((b) => { const D = distTo(C, b.id); return C.nodes.every((a) => a === b || [...arrive[a.id]].every((h) => D[st(C, a.id, h)] < INF)); });
}

// ---- trips ----------------------------------------------------------------------------------------------------------

function startTrip(C) {
  if (C.trips) return C.trips.start(C);
  let car = null;
  for (let k = 0; k < 24 && !car; k++) { const c = C.cars[Math.floor(C.rnd() * C.cars.length)]; if (c.state === 'parked') car = c; }
  if (!car) { const parked = C.cars.filter((c) => c.state === 'parked'); if (!parked.length) return null; car = parked[Math.floor(C.rnd() * parked.length)]; }
  const dest = pickSlot(C, car.link); if (!dest) return null;
  car.dest = dest; car.state = 'leaving'; car.path = null; C.active.add(car); car.since = C.t; car.tripStart = C.t; car.dist = 0;
  return car;
}
/** A free parking space somewhere random (or, with `onLink`, on that street), held for the car. */
export function pickSlot(C, avoidLink, onLink = -1) {
  for (let tries = 0; tries < 40; tries++) {
    const L = onLink >= 0 ? C.links[onLink] : C.links[Math.floor(C.rnd() * C.links.length)]; if (L.id === avoidLink || !L.slots.length) continue;
    const si = Math.floor(C.rnd() * L.slots.length), sl = L.slots[si], j = Math.floor(C.rnd() * sl.spots.length);
    if (sl.spots[j] !== null) continue;
    const lane = accessLane(C, L, sl.cell); if (!lane) continue;
    if (slotS(C, lane, j) < 4) continue;   // too near the end a car comes in from: it could never pull in
    sl.spots[j] = 'held';
    return { link: L.id, slot: [si, j], lane: lane.id };
  }
  return null;
}
function accessLane(C, L, cell) {
  const c = C.cs.cells[cell].c; let best = null;
  for (const ci in L.lanes) { const d = C.cs.cells[ci].c, ch = Math.max(...d.map((v, k) => Math.abs(v - c[k]))), sum = d.reduce((s, v, k) => s + Math.abs(v - c[k]), 0); if (ch === 1 && (!best || sum < best.sum)) best = { lane: L.lanes[ci], sum }; }
  return best && best.lane;
}
const slotS = (C, lane, j) => { const x = (j + 0.5) * SLOT; return lane.dir > 0 ? x : C.links[lane.link].len - x; };

/** Put a car on a lane, s m along, bound for a slot ({ link, slot: [row, index], lane }): for benches that feed a
 *  junction directly. The slot is held for it. Returns the car. */
export function addCar(C, lane, s, dest) {
  const car = { id: C.nextId++, state: 'drive', lane: lane.id, s, v: 0, lc: C.t, dest, path: null, tripStart: C.t, dist: 0, link: lane.link, slot: null };
  C.links[dest.link].slots[dest.slot[0]].spots[dest.slot[1]] = 'held';
  C.cars.push(car); C.byId.set(car.id, car); C.active.add(car); planNext(C, car); lane.cars.push(car);
  return car;
}

// ---- the step -------------------------------------------------------------------------------------------------------

export function step(C, dt = 0.2) {
  C.t += dt;
  let k = C.demand / 3600 * dt; while (k > 0) { if (C.rnd() < Math.min(1, k)) startTrip(C); k -= 1; }
  if (C.mode === 'signals' && C.webster && Math.floor(C.t / 300) !== Math.floor((C.t - dt) / 300)) retime(C);
  if (C.net.accelerate) offPlan(C);
  for (const car of C.active) if (car.state === 'leaving') unpark(C, car);
  for (const lane of C.lanes) lane.cars.sort((a, b) => b.s - a.s);
  for (const lane of C.lanes) for (const car of lane.cars.slice()) laneChange(C, car, lane);
  for (const lane of C.lanes) lane.cars.sort((a, b) => b.s - a.s);
  const acc = new Map();
  for (const lane of C.lanes) for (let i = 0; i < lane.cars.length; i++) acc.set(lane.cars[i], accel(C, lane.cars[i], lane, i ? lane.cars[i - 1] : null));
  for (const [car, a] of acc) {
    const v1 = Math.max(0, car.v + a * dt), ds = Math.max(0, (car.v + v1) / 2 * dt);
    if (car.v > 2 && v1 < 0.3) C.stats.stops++;
    car.v = v1; car.s += ds; car.dist += ds;
    const lane = C.lanes[car.lane];
    if (car.parking && car.s >= car.parking.s - 0.5 && car.v < 0.5) { park(C, car, lane); continue; }
    if (car.s >= C.links[lane.link].len) enterNode(C, car, lane);
  }
  for (const car of C.active) if (car.state === 'node') moveInNode(C, car, dt);
  if (Math.floor(C.t) !== Math.floor(C.t - dt)) prune(C);
  return C;
}
function unpark(C, car) {
  const L = C.links[car.link], sl = L.slots[car.slot[0]], lane = accessLane(C, L, sl.cell); if (!lane) return;
  const s = slotS(C, lane, car.slot[1]);
  if (!gapOK(C, lane, s, 0, null)) { if (C.t - car.since > 60) abandon(C, car); return; }
  sl.spots[car.slot[1]] = null;
  Object.assign(car, { state: 'drive', lane: lane.id, s, v: 0, lc: C.t });
  planNext(C, car);
  lane.cars.push(car);
}
function abandon(C, car) { const d = car.dest, sl = C.links[d.link].slots[d.slot[0]]; if (sl.spots[d.slot[1]] === 'held') sl.spots[d.slot[1]] = null; car.state = 'parked'; car.dest = null; C.active.delete(car); }
function park(C, car, lane) {
  lane.cars.splice(lane.cars.indexOf(car), 1);
  const d = car.dest, sl = C.links[d.link].slots[d.slot[0]];
  sl.spots[d.slot[1]] = car.id;
  C.stats.trips++; C.stats.tripTime += C.t - car.tripStart; C.stats.tripDist += car.dist; C.stats.log.push(C.t);
  if (C.stats.log.length > 4000) C.stats.log.splice(0, 1000);
  C.active.delete(car);
  Object.assign(car, { state: 'parked', link: d.link, slot: d.slot, dest: null, parking: null, since: C.t, route: null });
}
function planNext(C, car) {
  const lane = C.lanes[car.lane], L = C.links[lane.link], ahead = lane.dir > 0 ? L.to : L.from;
  car.parking = null;
  if (L.id === car.dest.link) {
    const dl = C.lanes[car.dest.lane];
    if (dl.dir === lane.dir) { car.parking = { s: slotS(C, dl, car.dest.slot[1]) }; if (car.parking.s > car.s + 3) { car.want = dl.cell; car.ok = null; car.next = null; return; } car.parking = null;
      // its space is already behind it: find another rather than going round to try again
      const nd = (C.trips ? C.trips.slotFor(C, car, L.id) : pickSlot(C, L.id)); if (nd) { const d = car.dest, sl = C.links[d.link].slots[d.slot[0]]; if (sl.spots[d.slot[1]] === 'held') sl.spots[d.slot[1]] = null; car.dest = nd; car.path = null; return planNext(C, car); } }
  }
  const dl = C.lanes[car.dest.lane], DL = C.links[dl.link], entry = dl.dir > 0 ? DL.from : DL.to;
  const hcode = 2 * L.id + (lane.dir > 0 ? 1 : 0), goal = 2 * DL.id + (dl.dir > 0 ? 1 : 0);
  if (!(car.path && car.path[0].n === ahead && car.path[car.path.length - 1].n === entry)) {
    car.path = null;
    const left = ahead === entry ? 0 : distTo(C, entry)[st(C, ahead, hcode)];
    if (left <= 3 * C.unitCost + 3) car.path = exactPath(C, ahead, hcode, entry, goal);
  }
  let oc;
  if (car.path) { oc = car.path.length > 1 ? car.path[1].c : goal; car.path = car.path.slice(1); if (!car.path.length) car.path = null; }
  else { const o = nextHop(C, ahead, entry, hcode); oc = o ? o[1] : null; }
  if (oc === null) { car.next = null; return; }
  const OL = C.links[oc >> 1], odir = oc & 1 ? 1 : -1;
  if (!Object.values(OL.lanes).some((l) => l.dir === odir)) { car.next = null; return; }
  car.next = { node: ahead, link: OL.id, dir: odir, code: oc };
  const nd = C.nodes[ahead], straight = !isTurn(C, hcode, oc);
  let best = null; const scores = [];
  for (const ci in L.lanes) {
    const ln = L.lanes[ci]; if (ln.dir !== lane.dir) continue;
    const ex = bestExit(C, nd, hcode, +ci, oc); if (!ex) continue;
    const score = ex.score + (straight && C.net.plan && !ln.plan ? 5 : 0);
    scores.push([+ci, score]); if (!best || score < best.score) best = { ci: +ci, score };
  }
  car.want = best ? best.ci : lane.cell;
  car.ok = best ? scores.filter(([, sc]) => sc <= best.score + OK_SLACK).map(([ci]) => ci) : null;
}
function gapOK(C, lane, s, v, self) {
  let lead = null, fol = null;
  for (const o of lane.cars) { if (o === self) continue; if (o.s >= s && (!lead || o.s < lead.s)) lead = o; if (o.s < s && (!fol || o.s > fol.s)) fol = o; }
  if (lead && (lead.s - s - IDM.L < IDM.s0 || idm(v, lead.s - s - IDM.L, v - lead.v) < -B_SAFE)) return false;
  if (fol && fol.granted) return false;
  if (fol && (s - fol.s - IDM.L < IDM.s0 || idm(fol.v, s - fol.s - IDM.L, fol.v - v) < -B_SAFE)) return false;
  return true;
}
function laneChange(C, car, lane) {
  const L = C.links[lane.link];
  if (car.granted || car.want === undefined || C.t - car.lc < DT_LC || car.s > L.len - 6) return;
  const here = C.cs.cells[lane.cell].c;
  if (car.want !== lane.cell && !(car.ok && car.ok.includes(lane.cell))) {
    // mandatory: this lane cannot make the next move (as well): one move to a neighbouring cell (edge or corner) of
    // the same direction, closer to the one it wants
    const goal = C.cs.cells[car.want].c;
    let best = null;
    for (const ci in L.lanes) {
      const ln = L.lanes[ci]; if (ln.dir !== lane.dir || +ci === lane.cell) continue;
      const c = C.cs.cells[ci].c; if (Math.max(...c.map((v, k) => Math.abs(v - here[k]))) !== 1) continue;
      const d = Math.max(...c.map((v, k) => Math.abs(v - goal[k]))), d0 = Math.max(...here.map((v, k) => Math.abs(v - goal[k])));
      if (d < d0 && (!best || d < best.d)) best = { ln, d };
    }
    if (!best || !gapOK(C, best.ln, car.s, car.v, car)) return;
    lane.cars.splice(lane.cars.indexOf(car), 1); best.ln.cars.push(car); car.lane = best.ln.id; car.lc = C.t;
    return;
  }
  // discretionary: MOBIL's incentive (Kesting, Treiber & Helbing 2007), symmetric, among the neighbouring lanes that
  // make the next move as well: go if the car gains more than the threshold, counting p of what its old and new
  // followers gain or lose; MOBIL's safety test is gapOK
  if (!car.ok || car.ok.length < 2 || car.parking) return;
  const cur = around(lane, car.s, car), ac = accTo(car.v, car.s, cur.lead);
  let best = null;
  for (const ci in L.lanes) {
    const ln = L.lanes[ci]; if (ln.dir !== lane.dir || +ci === lane.cell || !car.ok.includes(+ci)) continue;
    const c = C.cs.cells[ci].c; if (Math.max(...c.map((v, k) => Math.abs(v - here[k]))) !== 1) continue;
    const nw = around(ln, car.s, car);
    let gain = accTo(car.v, car.s, nw.lead) - ac;
    if (nw.fol) gain += MOBIL.p * (accTo(nw.fol.v, nw.fol.s, car) - accTo(nw.fol.v, nw.fol.s, nw.lead));
    if (cur.fol) gain += MOBIL.p * (accTo(cur.fol.v, cur.fol.s, cur.lead) - accTo(cur.fol.v, cur.fol.s, car));
    if (gain > MOBIL.th && (!best || gain > best.gain)) best = { ln, gain };
  }
  if (!best || !gapOK(C, best.ln, car.s, car.v, car)) return;
  lane.cars.splice(lane.cars.indexOf(car), 1); best.ln.cars.push(car); car.lane = best.ln.id; car.lc = C.t;
}
/** The cars just ahead of and behind position s on a lane (not counting `self`). */
function around(lane, s, self) {
  let lead = null, fol = null;
  for (const o of lane.cars) { if (o === self) continue; if (o.s >= s && (!lead || o.s < lead.s)) lead = o; if (o.s < s && (!fol || o.s > fol.s)) fol = o; }
  return { lead, fol };
}
/** IDM's acceleration behind `lead` on the lane (free road if none): what MOBIL weighs. */
const accTo = (v, s, lead) => (lead ? idm(v, lead.s - s - IDM.L, v - lead.v) : idm(v, 1e4, 0));
function accel(C, car, lane, lead) {
  let gap = lead ? lead.s - car.s - IDM.L : 1e4, dv = lead ? car.v - lead.v : 0, v0 = C.links[lane.link].v0 || IDM.v0;
  const toEnd = C.links[lane.link].len - car.s;
  if (car.parking && lane.cell === car.want) { const g = car.parking.s - car.s; if (g < gap) { gap = Math.max(0.01, g + IDM.s0); dv = car.v; } }
  else if (car.parking && car.s > car.parking.s - 2) { car.parking = null; replan(C, car); }
  if (car.next && isTurn(C, 2 * lane.link + (lane.dir > 0 ? 1 : 0), car.next.code) && toEnd < 40) v0 = TURN_V;
  if (!car.granted && !car.parking) {
    // within reach of the line: its braking distance and 8 m (the grid's); or (accelerate) as far out as IDM would start
    // braking for the line, s0 + vT + v²/2√(ab), so a car never slows for a junction it could already have booked
    const reach = C.net.accelerate ? IDM.s0 + car.v * IDM.T + car.v * car.v / (2 * Math.sqrt(IDM.a * IDM.b)) + 8 : car.v * car.v / (2 * IDM.b) + 8;
    if (!lead && toEnd < reach) tryEnter(C, car, lane);
    if (!car.granted && toEnd < gap) { gap = Math.max(0.01, toEnd + IDM.s0 - 0.5); dv = car.v; }
  }
  if (car.granted && car.granted.k.a) return bookedAccel(C, car, car.v, lead);
  if (car.granted) return 0;   // a booked car holds its speed
  const nv = car.next && C.links[car.next.link].v0;          // slowing for a slower street ahead
  if (nv && toEnd < 40) v0 = Math.min(v0, nv);
  return idm(car.v, gap, dv, v0);
}
function replan(C, car) { const nd = C.trips ? C.trips.slotFor(C, car) : pickSlot(C, -1); if (nd) { const d = car.dest, sl = C.links[d.link].slots[d.slot[0]]; if (sl.spots[d.slot[1]] === 'held') sl.spots[d.slot[1]] = null; car.dest = nd; car.path = null; } planNext(C, car); }

function tryEnter(C, car, lane) {
  car.held = false;   // set again below if its plan cannot clear: then it waits on the lane it is bound for
  if (!car.next) { replan(C, car); if (!car.next) return; }
  const L = C.links[lane.link], node = C.nodes[car.next.node], inCode = 2 * L.id + (lane.dir > 0 ? 1 : 0);
  const turn = isTurn(C, inCode, car.next.code), lim = Math.min(L.v0 || IDM.v0, C.links[car.next.link].v0 || IDM.v0);
  const vmaxIn = Math.max(IDM.v0, lim), v = Math.max(3, Math.min(car.v, turn ? TURN_V : vmaxIn, lim));   // vmaxIn: a faster road keeps its speed through
  // the crossing's kinematics: the grid's steady speed held from here, or (accelerate) pulling away from where it is,
  // timed from now with the distance still to the line added to every zone's stretch
  const acc = C.net.accelerate, d = L.len - car.s;
  const k = acc ? { v: car.v, a: IDM.a, vmax: Math.max(car.v, Math.min(turn ? TURN_V : vmaxIn, lim)), off: d } : { v, a: 0 };
  const t0 = acc ? C.t : C.t + d / v, tLine = acc ? C.t + crossTime(k, d) : t0;
  const ex = bestExit(C, node, inCode, lane.cell, car.next.code); if (!ex) return;
  if (!car.counted) { countArrival(C, car, lane, node); car.counted = true; car.arrive = C.t; }
  const line = lineOf(C, node, inCode);
  if (C.mode === 'signals' && line !== node.free && node.phases.length) { const sg = signalAt(C, node); if (sg.phase < 0 || !sg.lines.includes(line) || sg.left < tLine - C.t) return; }
  const pri = node.yields && node.yields.get(inCode);
  if (pri && !gapFree(C, node, pri, tLine)) { C.stats.gapsRefused++; return; }
  const outLane = C.links[car.next.link].lanes[ex.ce], last = outLane.cars.reduce((m, o) => (!m || o.s < m.s ? o : m), null);
  if (acc) { k.traj = crossPlan(C, car, k, outLane, d + ex.mv.len, alone(C, node, inCode, lane.cell, car.next.code)); if (!k.traj) return;
    // the planned run may reach the line later than a free pull-away would: the light and the gap, again
    const tl = C.t + crossTime(k, d);
    if (C.mode === 'signals' && line !== node.free && node.phases.length && signalAt(C, node).left < tl - C.t) return;
    if (pri && !gapFree(C, node, pri, tl)) { C.stats.gapsRefused++; return; } }
  else if (last && last.s < IDM.L + IDM.s0 + 2) return;
  if (!free(node, ex.mv.zones, t0, k, C.t, lane.id)) { C.stats.conflictsDenied++; return; }
  car.granted = { node: node.id, mv: ex.mv, v, k, t0, out: outLane.id, from: L.id, tOut: acc ? C.t + crossTime(k, d + ex.mv.len) : undefined };
  reserve(node, ex.mv.zones, t0, k, lane.id, car);
  C.into ??= new Map(); if (!C.into.has(car.next.link)) C.into.set(car.next.link, new Set()); C.into.get(car.next.link).add(car);
  if (!acc) car.v = v;
  C.stats.nodePass++; C.stats.nodeWait += C.t - car.arrive;
  if (line === node.free && !turn) { C.stats.thruPass++; C.stats.thruWait += C.t - car.arrive; }
}
/** The crossing planned (networks with `accelerate`): the car's own run from where it stands, through the junction
 *  and until its tail is out (len + a car length), by IDM behind the car ahead of it on the way: on the lane out, held
 *  at its present speed, or booked
 *  onto that lane before it, along that car's own plan (a car just let in from a standstill is about to move), or at
 *  its present speed if that takes it further (a plan made behind a slow car ends slow, and a queue projected from
 *  plans made in it never discharged: the ring at k = 0.05 held a jam that plain IDM dissolves); and in either case no
 *  further than its place in the lane's queue (the first car not booked through its own junction stops at its line,
 *  each behind it L + s0 further back). Without that, cars entered behind a queue that then stopped, and blocked the
 *  junction: a Kelvin city at 1.5 times the peak locked. Returns the times at every PLAN_H m, or null if the car could not clear in PLAN_T s
 *  (it must not stop in the junction: don't block the box), unless the movement shares no zone with any other lane's
 *  (`alone`): then it can block no one, and is booked by the plan as far as it got (a ring with no cross traffic at
 *  near-jam density otherwise locked solid). Every zone is booked by these times, and the car then
 *  drives by IDM; if the car ahead slows, it runs late, and its zones are kept clear by `orderAhead`.
 *  History: first a free pull-away was booked and the room to leave checked separately; in a queue the car was set
 *  down 0.5 m from the one ahead (the ring test against Daganzo & Geroliminis, PREREG-MFD.md). */
/** Is the car at the head of `lane` waiting, through a chain of cars each waiting on the lane it is bound for (its plan
 *  could not clear, or it is booked and not yet gone), on `car` itself? Then none of them can go first. Without this a
 *  small roundabout whose every stretch held a car standing at its line locked for good (Kelvin and diamond ring cities,
 *  after the exit clamp). */
function waitCycle(C, car, lane) {
  const front = (ln) => ln.cars.reduce((m, o) => (!m || o.s > m.s ? o : m), null);
  let x = front(lane);
  for (let i = 0; i < 24 && x; i++) { if (x === car) return true; const nx = x.granted ? x.granted.out : x.held ? x.heldOut : null; if (nx == null) return false; x = front(C.lanes[nx]); }
  return false;
}
function crossPlan(C, car, k, outLane, len, alone) {
  const Lo = C.links[outLane.link], end = len + IDM.L;
  // the car ahead, as where it will be t s from now: one on the lane out at its present speed (stopping at its line if it
  // is the front car and holds no booking); one booked onto that lane before, along its own plan from where it is
  // and no further than its place in the lane's queue allows: the first car without a booking through its own junction
  // stops at its line, and each behind it a car length and s0 behind the one before (the lane stores so many)
  const ahead = [];
  // unless the cars on the lane out are waiting, link by link, on this one: then none can go first, and (as drivers on a
  // full roundabout do) they move together, each pulling away at IDM's acceleration up to the lane's limit
  const cyc = waitCycle(C, car, outLane), vmx = Lo.v0 || IDM.v0;
  const pull = (x0, v) => (t) => { const t1 = Math.max(0, (vmx - v) / IDM.a); return t <= t1 ? x0 + v * t + (IDM.a * t * t) / 2 : x0 + v * t1 + (IDM.a * t1 * t1) / 2 + vmx * (t - t1); };
  for (const o of outLane.cars) if (o !== car) { const vo = Math.max(0, o.v), x0 = len + o.s; ahead.push(cyc ? { x0, o, cyc, f: pull(x0, vo) } : { x0, o, f: (t) => x0 + vo * t }); }
  const coming = C.into && C.into.get(Lo.id);
  if (coming) for (const o of coming) { if (o === car || !o.granted || o.granted.out !== outLane.id) continue;
    const g = o.granted, x0 = len + (o.state === 'node' ? o.inNode.u - g.mv.len : -(C.links[g.from].len - o.s + g.mv.len)), vo = Math.max(0, o.v);
    if (g.k.traj) { const p0 = pathPos(C, o), t0 = crossTime(g.k, p0); ahead.push({ x0, o, f: (t) => x0 + Math.max(planAt(g.k, t0 + t) - p0, vo * t) }); }
    else ahead.push({ x0, o, f: (t) => x0 + vo * t }); }
  ahead.sort((p, q) => q.x0 - p.x0);
  let lx = Infinity, at = null, cap = Infinity; const need = IDM.L + IDM.s0;
  for (const e of ahead) {
    if (cap === Infinity && !e.cyc && !(e.o.granted && e.o.state === 'drive' && C.lanes[e.o.lane] === outLane)) cap = len + Lo.len - 0.1; else if (cap !== Infinity) cap -= need;
    if (e.x0 > 0 && e.x0 < lx) { const c = cap, f = e.f; lx = e.x0; at = (t) => Math.min(f(t), c); }
  }
  const T = [0]; let t = 0, x = 0, v = Math.max(0, car.v);
  const h = 0.1;
  while (x < end) {
    if (t > PLAN_T) { if (!alone) { car.held = true; car.heldOut = outLane.id; return null; } break; }   // a car that can block no one may queue in the junction
    let a = v < k.vmax ? k.a : 0;
    if (at) { const ldr = at(t), vl = (at(t + h) - ldr) / h; a = Math.min(a, idm(v, Math.max(0.01, ldr - IDM.L - x), v - vl, k.vmax)); }
    const v1 = Math.max(0, Math.min(k.vmax, v + a * h)), x1 = x + (v + v1) / 2 * h;
    while (T.length * PLAN_H <= x1) { const xi = T.length * PLAN_H; T.push(t + (x1 > x ? (xi - x) / (x1 - x) * h : h)); }
    x = x1; v = v1; t += h;
  }
  k.vEnd = v;
  return Float64Array.from(T);
}
/** The nodes where some car booked through is more than half the clearance behind its plan (networks with accelerate). */
function offPlan(C) {
  C.offPlan = null;
  for (const car of C.active) { const g = car.granted; if (!g || !g.k.traj) continue;
    if (C.t - (g.t0 + crossTime(g.k, pathPos(C, car))) > CLEAR / 2) (C.offPlan ??= new Set()).add(g.node); }
}
/** Where a planned run has the car t s after its booking began (the inverse of crossTime). */
function planAt(k, t) {
  const T = k.traj, n = T.length;
  if (t >= T[n - 1]) return (n - 1) * PLAN_H + (t - T[n - 1]) * Math.max(k.vEnd, 0.5);
  if (t <= 0) return 0;
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; }
  return (lo + (T[hi] > T[lo] ? (t - T[lo]) / (T[hi] - T[lo]) : 0)) * PLAN_H;
}
/** How far ahead along its crossing a booked car (a planned run) may go: short of the first zone it is about to enter
 *  that a car booked into it earlier (an earlier window) has not yet left. Every wait runs back in booked time, so
 *  none goes round in a circle; a car running late keeps its zones, and one running early waits its turn. Cars from
 *  its own lane in, or bound for its lane out, are followed by IDM instead. null if nothing is in the way. */
function orderAhead(C, car) {
  const g = car.granted, Z = g.mv.zones, node = C.nodes[g.node], k = g.k, from = car.state === 'node' ? car.inNode.from : car.lane;
  // while every car booked here keeps to its plan within half the clearance, and this one is not early, the windows
  // (padded by CLEAR either side) already keep two cars a whole clearance apart in every zone: nothing to look for
  if (!(C.offPlan && C.offPlan.has(g.node)) && C.t - (g.t0 + crossTime(k, pathPos(C, car))) > -CLEAR / 2) return null;
  const u = car.state === 'node' ? car.inNode.u : -(C.links[g.from].len - car.s), look = 2 + car.v * 1.5 + (car.v * car.v) / (2 * IDM.b);
  const ord = Z.order || (Z.order = Uint32Array.from({ length: Z.n }, (_, i) => i).sort((x, y) => Z.a[x] - Z.a[y]));
  let lo = 0, hi = Z.n; while (lo < hi) { const m = (lo + hi) >> 1; if (Z.a[ord[m]] <= u) lo = m + 1; else hi = m; }
  for (let j = lo; j < Z.n; j++) {
    const i = ord[j]; if (Z.a[i] - u > look) break;
    const list = node.res.get(Z.z[i]); if (!list) continue;
    const mine = g.t0 + crossTime(k, k.off + Z.a[i]) - CLEAR;
    for (const r of list) {
      if (r[0] >= mine || !r[3] || r[3] === car || r[2] === from || cleared(C, r) || r[4].out === g.out) continue;
      return Z.a[i] - u;
    }
  }
  return null;
}
/** When do cars with priority reach node nd by the codes `pri`? Those crossing it now (a moment ago), those on the
 *  link itself, and those already booked onto it through the node before (in it, or still on their way to it). */
function priorityArrivals(C, nd, pri) {
  const out = [], links = new Set(pri.map((c) => c >> 1));
  // those crossing the node now, from a priority street: they reached the line a moment ago
  for (const car of C.active) if (car.state === 'node' && car.inNode.node === nd.id && links.has(C.lanes[car.inNode.from].link)) out.push(C.t - car.inNode.u / Math.max(car.inNode.v, 2));
  for (const code of pri) {
    const L = C.links[code >> 1], d = code & 1 ? 1 : -1;
    // the earliest each could arrive: pulling away at IDM's acceleration up to the street's limit
    const vmax = L.v0 || IDM.v0, soonest = (x, v) => crossTime({ v: Math.max(v, 0.5), a: IDM.a, vmax: Math.max(vmax, v) }, Math.max(0, x));
    // a lane whose front car stands at its line, held because the lane it is bound for is full, sends no one until that
    // car goes (and is counted again once it is booked): it is waiting, not coming. Counting it as about to arrive kept
    // every entry behind it shut, and ring cities locked from the exits back (the space itself is kept by the zones)
    const held = new Set();
    for (const ci in L.lanes) { const ln = L.lanes[ci]; if (ln.dir !== d) continue; const fr = ln.cars.reduce((m, o) => (!m || o.s > m.s ? o : m), null);
      if (fr && fr.held && !fr.granted && fr.v < 0.1) { held.add(ln.id); continue; }
      for (const car of ln.cars) out.push(C.t + soonest(L.len - car.s, car.v)); }
    const coming = C.into && C.into.get(L.id); if (!coming) continue;
    for (const car of coming) {
      const g = car.granted; if (!g || C.lanes[g.out].link !== L.id || held.has(g.out)) continue;
      const rest = car.state === 'node' ? g.mv.len - car.inNode.u : C.links[g.from].len - car.s + g.mv.len;
      out.push(C.t + soonest(rest + L.len, car.v));
    }
  }
  return out;
}
/** Gap acceptance: the yielding car needs a gap of GAP.tc s round its arrival t0, GAP.after s of it behind (no car
 *  with priority in (t0 − after, t0 + tc − after)). */
function gapFree(C, nd, pri, t0) {
  for (const t of priorityArrivals(C, nd, pri)) if (t > t0 - GAP.after && t < t0 + GAP.tc - GAP.after) return false;
  return true;
}
export { priorityArrivals };
function enterNode(C, car, lane) {
  lane.cars.splice(lane.cars.indexOf(car), 1);
  const g = car.granted;
  if (!g) { car.s = C.links[lane.link].len - 0.1; lane.cars.push(car); car.v = 0; return; }
  car.state = 'node'; car.inNode = { node: g.node, mv: g.mv, u: 0, v: car.v, from: lane.id };
  car.lastLane = lane.id;
}
/** The gap from a car in a junction to the car ahead of it bound for the same lane out (the last car on that lane, or
 *  one crossing ahead of it), and that car's speed; null if none within 200 m. */
function nodeLeader(C, car) {
  const g = car.granted, outLane = C.lanes[g.out];
  const me = car.state === 'node' ? car.inNode.u - g.mv.len : -(C.links[g.from].len - car.s + g.mv.len);   // positions along the lane out
  let best = null;
  for (const o of outLane.cars) { const gap = o.s - IDM.L - me; if (!best || gap < best.gap) best = { gap, v: o.v }; }
  const coming = C.into && C.into.get(outLane.link);
  if (coming) for (const o of coming) { if (o === car || !o.granted || o.granted.out !== g.out) continue;
    const pos = o.state === 'node' ? o.inNode.u - o.granted.mv.len : -(C.links[o.granted.from].len - o.s + o.granted.mv.len); if (pos <= me) continue; const gap = pos - IDM.L - me; if (!best || gap < best.gap) best = { gap, v: o.v }; }
  // and the car ahead of it from the same lane in, still crossing (their paths share the start)
  const from = car.state === 'node' ? car.inNode.from : car.lane, mine = car.state === 'node' ? car.inNode.u : -(C.links[g.from].len - car.s);
  for (const o of C.active) { if (o === car || o.state !== 'node' || o.inNode.from !== from || o.inNode.node !== g.node || o.inNode.u <= mine) continue;
    const gap = o.inNode.u - IDM.L - mine; if (!best || gap < best.gap) best = { gap, v: o.v }; }
  return best && best.gap < 200 ? best : null;
}
/** A booked car (networks with `accelerate`) drives its crossing by IDM: behind the car ahead on its lane, the car ahead
 *  of it bound for the same lane out, and short of any late car's zone (a standing obstacle). On time, this is the run
 *  it booked. */
function bookedAccel(C, car, v, lead) {
  const k = car.granted.k; let a = v < k.vmax ? k.a : 0;
  if (lead) a = Math.min(a, idm(v, Math.max(0.01, lead.s - car.s - IDM.L), v - lead.v, k.vmax));
  const ld = nodeLeader(C, car); if (ld) a = Math.min(a, idm(v, Math.max(0.01, ld.gap), v - ld.v, k.vmax));
  const f = k.traj ? orderAhead(C, car) : null; if (f !== null) a = Math.min(a, idm(v, Math.max(0.01, f - 0.5), v, k.vmax));
  return a;
}
function moveInNode(C, car, dt) {
  const st = car.inNode, k = car.granted.k;
  if (k.a) {
    // pulling away as booked, but following the car ahead (the junction is road): never closer than IDM allows. A car
    // held back runs late on its booking; that is counted (stats.late) when it leaves
    const a = bookedAccel(C, car, st.v, null);
    const v1 = Math.max(0, Math.min(k.vmax, st.v + a * dt)); st.u += ((st.v + v1) / 2) * dt; car.v = st.v = v1;
  } else st.u += (car.v = st.v) * dt;
  if (st.u < st.mv.len) return;
  const outLane = C.lanes[car.granted.out];
  car.state = 'drive'; car.lane = outLane.id; car.s = Math.min(0, st.u - st.mv.len);
  const last = outLane.cars.reduce((m, o) => (!m || o.s < m.s ? o : m), null);
  if (last && car.s > last.s - IDM.L - IDM.s0) { C.stats.squeezed++; car.s = last.s - IDM.L - IDM.s0; car.v = Math.min(car.v, last.v); }   // never, if roomAhead is right: counted
  if (car.granted.tOut !== undefined && C.t > car.granted.tOut + CLEAR) C.stats.late++;
  if (C.into) C.into.get(outLane.link)?.delete(car);
  car.granted = null; car.inNode = null; car.counted = false; car.lc = C.t;
  outLane.cars.push(car);
  planNext(C, car);
}

// ---- reading it -----------------------------------------------------------------------------------------------------

/** A point along a polyline at arc length u, and the direction there. */
export function alongPolyline(pts, u) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = b.map((v, k) => v - a[k]), l = Math.hypot(...d);
    if (u <= l || i === pts.length - 1) { const f = l ? Math.min(1, Math.max(0, u / l)) : 0; return { p: a.map((v, k) => v + d[k] * f), d: l ? d.map((v) => v / l) : d }; }
    u -= l;
  }
  return { p: pts[0].slice(), d: pts[0].map(() => 0) };
}
/** Where a car is, and which way it points. */
export function carPos(C, car) {
  if (car.state === 'parked' || car.state === 'leaving') {
    const L = C.links[car.link], sl = L.slots[car.slot[0]];
    return { p: linkPoint(C, L, (car.slot[1] + 0.5) * SLOT, sl.cell), d: L.u };
  }
  if (car.state === 'node') return alongPolyline(car.inNode.mv.pts, car.inNode.u);
  const lane = C.lanes[car.lane];
  const L = C.links[lane.link], u = linkDir(L, lane.dir > 0 ? car.s : L.len - car.s);
  return { p: lanePoint(C, lane, car.s), d: lane.dir > 0 ? u : u.map((v) => -v) };
}
export function summary(C) {
  const S = C.stats, moving = [...C.active].filter((c) => c.state === 'drive' || c.state === 'node'), slots = C.links.reduce((s, L) => s + L.slots.reduce((t, sl) => t + sl.spots.length, 0), 0);
  return {
    t: C.t, cars: C.cars.length, moving: moving.length, parked: C.cars.length - C.active.size, slots,
    trips: S.trips, tripsPerHour: S.log.filter((x) => x > C.t - 300).length / Math.min(300, Math.max(1, C.t)) * 3600, meanTrip: S.trips ? S.tripTime / S.trips : 0,
    meanSpeed: S.tripTime ? S.tripDist / S.tripTime : 0, meanWait: S.nodePass ? S.nodeWait / S.nodePass : 0,
    stops: S.stops, passes: S.nodePass, lanes: C.lanes.length, phase: signalAt(C).phase,
  };
}

// ---- junctions for any geometry -------------------------------------------------------------------------------------

/** A movement for any network: a cubic Hermite curve from the end of the arriving lane to the start of the leaving one,
 *  tangent to both, and the zones its car sweeps: cubes of side h (from the node's zone origin `zo`) within r of the
 *  curve (r = half a car's width). Each zone's stretch is where the curve's point first and last comes within r. */
export function curveMovement(C, nd, inCode, ci, outCode, ce, { h = 0.5, r = 1.2, step = 0.1 } = {}) {
  const L = C.links[inCode >> 1], OL = C.links[outCode >> 1];
  const P0 = linkPoint(C, L, inCode & 1 ? L.len : 0, ci), P1 = linkPoint(C, OL, outCode & 1 ? 0 : OL.len, ce);
  const d0 = dirOf(C, inCode, true), d1 = dirOf(C, outCode), chord = Math.hypot(...P1.map((v, k) => v - P0[k]));
  const at = (t) => { const t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2; return P0.map((v, k) => a * v + b * chord * d0[k] + c * P1[k] + d * chord * d1[k]); };
  const N = Math.max(8, Math.ceil(chord / step)), pts = [P0], arc = [0];
  for (let i = 1; i <= N; i++) { const p = at(i / N), q = pts[i - 1]; pts.push(p); arc.push(arc[i - 1] + Math.hypot(...p.map((v, k) => v - q[k]))); }
  const dim = P0.length, o = nd.zo, zones = new Map(), B = 512;
  for (let i = 0; i <= N; i++) {
    const p = pts[i], lo = p.map((v, k) => Math.floor((v - r - o[k]) / h)), hi = p.map((v, k) => Math.floor((v + r - o[k]) / h));
    const visit = (k, idx) => {
      if (k === dim) {
        let d2 = 0; for (let j = 0; j < dim; j++) { const x0 = o[j] + idx[j] * h, q = Math.max(x0, Math.min(x0 + h, p[j])); d2 += (q - p[j]) ** 2; }
        if (d2 > r * r) return;
        const z = idx.reduce((s, v) => s * B + v + B / 2, 0), e = zones.get(z);
        if (e) e.b = arc[i]; else zones.set(z, { z, a: arc[i], b: arc[i] });
        return;
      }
      for (let x = lo[k]; x <= hi[k]; x++) { idx[k] = x; visit(k + 1, idx); }
    };
    visit(0, []);
  }
  const keep = pts.filter((_, i) => i % 5 === 0 || i === N);
  return { zones: packZones([...zones.values()]), len: arc[N], pts: keep };
}
