// DICE: a city of blocks and its traffic, in a 2D city (our world: four square blocks, strips for roads) or a 3D one
// (a 4D world's ground: eight cube blocks, the "dice", tubes for roads). No DOM. Theory: ../../drive/VEHICLE.md §9.
//
// The pieces, each a published model:
// - car following: the Intelligent Driver Model (Treiber, Hennecke & Helbing 2000);
// - lane changes: MOBIL's safety criterion (Kesting, Treiber & Helbing 2007), with lanes as cells of the road's
//   cross-section (lanes.js), moves to any neighbouring cell, edge or corner;
// - junctions: every movement through a junction is a chain of lane-sized voxels, and a car enters only when its chain
//   is free for the time it needs it: reservation-based intersection management (Dresser & Stone 2008). So whether
//   two movements conflict is decided by geometry, not by a rule: in 2D every crossing does, in 3D lanes laid out by
//   the free plan (lanes.js) don't. Signals are an optional layer on top: fixed-time, one phase per axis, cycle set by
//   hand or by Webster's formula (1958) from measured flows;
// - parking: the ring of each road's cross-section (lanes.js), slots along it; trips go from a parked car to a free
//   slot, by a shortest route with random ties.
import { crossSection, freePlan, PITCH } from './lanes.js';

export const IDM = { v0: 13.9, T: 1.2, s0: 2, a: 1.5, b: 2.0, L: 4.5, delta: 4 };
export const SLOT = 6;                  // m of kerb per parked car
export const TURN_V = 7;                // m/s, the speed a turning car slows to
const DT_LC = 3;                        // s between a car's lane changes
const B_SAFE = 4;                       // m/s², MOBIL's safe braking for the new follower
const CLEAR = 0.6;                      // s of clearance either side of a voxel reservation

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** IDM acceleration: speed v, gap to the leader (bumper to bumper), approach rate dv = v − v_leader. */
export function idm(v, gap, dv, v0 = IDM.v0) {
  const { T, s0, a, b, delta } = IDM, ss = s0 + Math.max(0, v * T + (v * dv) / (2 * Math.sqrt(a * b)));
  return a * (1 - Math.pow(Math.max(0, v) / v0, delta) - (gap > 0.01 ? (ss / gap) ** 2 : 1e4));
}
/** IDM's equilibrium: the speed at which a uniform stream of gap s holds still (bisection), and the flow it carries. */
export function idmEquilibrium(gap) {
  let lo = 0, hi = IDM.v0;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (idm(m, gap, 0) > 0) lo = m; else hi = m; }
  return { v: lo, q: lo / (gap + IDM.L) };
}

// ---- the city -------------------------------------------------------------------------------------------------------

/** Build a city. dim 2 or 3; K blocks a side (2: four squares or eight dice); B the block's side (m); n lane cells
 *  across a road (its width n·PITCH); mode 'signals' or 'reserve'; plan: in 3D, through cars keep to the free plan. */
export function makeCity({ dim = 3, K = 2, B = 60, n = 4, mode = 'signals', green = 18, lost = 4, webster = false, plan = true, demand = 1200, fill = 0.5, seed = 1 } = {}) {
  const W = n * PITCH, P = B + W, rnd = rng(seed);
  const cs = crossSection(n, dim), m = n - 2;
  const C = { dim, K, B, n, W, P, mode, green, lost, webster, plan, demand, rnd, t: 0, cars: [], active: new Set(), nodes: [], links: [], lanes: [], nextId: 1, stats: newStats() };
  // nodes: every crossing of grid lines, K + 1 a side
  const idxs = cart(Array(dim).fill(K + 1));
  for (const idx of idxs) C.nodes.push({ id: C.nodes.length, idx, lo: idx.map((i) => i * P), res: new Map(), queue: 0 });
  const nodeAt = (idx) => C.nodes[idx.reduce((s, v, k) => s * (K + 1) + v, 0)];
  C.nodeAt = nodeAt;
  // the cells of a road on each axis, with their roles: 0 parks, ±1 the direction of travel
  C.roles = [];
  for (let ax = 0; ax < dim; ax++) C.roles.push(cellRoles(dim, n, m, ax, plan));
  // links: between neighbouring nodes along each axis
  for (let ax = 0; ax < dim; ax++) for (const idx of idxs) {
    if (idx[ax] === K) continue;
    const to = idx.slice(); to[ax]++;
    const L = { id: C.links.length, axis: ax, from: nodeAt(idx).id, to: nodeAt(to).id, idx, lanes: {}, slots: [] };
    const oneWay = oneWayDir(dim, K, ax, idx);
    for (let ci = 0; ci < cs.cells.length; ci++) {
      let role = C.roles[ax][ci];
      if (role === 2) role = oneWay;                                               // a single core lane: one way
      if (role === 0) { L.slots.push({ cell: ci, spots: Array(Math.floor(B / SLOT)).fill(null) }); continue; }
      const lane = { id: C.lanes.length, link: L.id, cell: ci, dir: role, cars: [], plan: C.roles[ax].plan.has(ci) };
      C.lanes.push(lane); L.lanes[ci] = lane;
    }
    C.links.push(L);
  }
  C.cs = cs;
  // a link's lane in a given cell, either direction; cells' world coordinates
  C.linkFrom = new Map(); for (const L of C.links) { C.linkFrom.set(`${L.from}>${L.to}`, { link: L, dir: 1 }); C.linkFrom.set(`${L.to}>${L.from}`, { link: L, dir: -1 }); }
  C.signals = { phase: 0, t: 0, cycleGreen: Array(dim).fill(green) };
  // park cars at random through `fill` of the slots
  for (const L of C.links) for (const sl of L.slots) for (let j = 0; j < sl.spots.length; j++) if (rnd() < fill) {
    const car = { id: C.nextId++, state: 'parked', link: L.id, slot: [L.slots.indexOf(sl), j], since: 0 };
    sl.spots[j] = car.id; C.cars.push(car);
  }
  C.byId = new Map(C.cars.map((c) => [c.id, c]));
  C.movCache = new Map();
  return C;
}
/** One-way streets (a single lane): the boundary circulates round each layer and the streets inside alternate, as in
 *  Manhattan; in 3D the third axis's lines alternate up and down. Strongly connected (checked). */
export function oneWayDir(dim, K, ax, idx) {
  const side = (j, first) => (j === 0 ? first : j === K ? -first : j % 2 ? -first : first);
  if (ax === 0) return side(idx[1], 1);
  if (ax === 1) return side(idx[0], -1);
  return (idx[0] + idx[1]) % 2 ? -1 : 1;
}
function newStats() { return { trips: 0, tripTime: 0, tripDist: 0, stops: 0, nodeWait: 0, nodePass: 0, conflictsDenied: 0, arrivals: new Map(), log: [] }; }
function cart(dims) { let out = [[]]; for (const d of dims) out = out.flatMap((p) => Array.from({ length: d }, (_, i) => [...p, i])); return out; }

/** The roles of a road's cells on axis ax: 0 parks; ±1 travel direction; 2 a single core lane (one-way, by line).
 *  In 3D with the plan on, the free plan's cells (lanes.js) carry through traffic, split evenly between directions. */
export function cellRoles(dim, n, m, ax, plan) {
  const cs = crossSection(n, dim), roles = cs.cells.map((c) => (c.park ? 0 : null));
  roles.plan = new Set();
  const core = (c) => c.c.map((v) => v - 1);
  if (m <= 0) { cs.cells.forEach((c, i) => { roles[i] = 2; }); return roles; }      // n < 3: all lanes, no parking
  if (m === 1) { cs.cells.forEach((c, i) => { if (roles[i] === null) roles[i] = 2; }); return roles; }
  if (dim === 2) { cs.cells.forEach((c, i) => { if (roles[i] === null) roles[i] = core(c)[0] < m / 2 ? 1 : -1; }); return roles; }
  // 3D: split along the cross coordinate where the plan's cells spread more, at the middle of their spread
  const P = freePlan(m).filter((l) => l.axis === ax).map((l) => l.at);
  const spread = [0, 1].map((k) => new Set(P.map((p) => p[k])).size), k = spread[1] > spread[0] ? 1 : 0;
  const vals = [...new Set(P.map((p) => p[k]))].sort((a, b) => a - b), cut = vals.length > 1 ? vals[Math.floor(vals.length / 2)] : m / 2;
  cs.cells.forEach((c, i) => {
    if (roles[i] !== null) return;
    const q = core(c); roles[i] = q[k] < cut ? 1 : -1;
    if (plan && P.some((p) => p[0] === q[0] && p[1] === q[1])) roles.plan.add(i);
  });
  return roles;
}

// ---- geometry -------------------------------------------------------------------------------------------------------

/** World position of a point on a lane: s metres along its direction, and the cell's centre across. */
export function lanePoint(C, lane, s) {
  const L = C.links[lane.link], ax = L.axis, cell = C.cs.cells[lane.cell], p = [];
  const along = L.idx[ax] * C.P + C.W + (lane.dir > 0 ? s : C.B - s);
  let k = 0;
  for (let a = 0; a < C.dim; a++) p.push(a === ax ? along : L.idx[a] * C.P + (cell.c[k++] + 0.5) * PITCH);
  return p;
}
/** The cross-section coordinates of a link's cell as world axes: { axis: coordinate } */
function cellAxes(C, ax, ci) { const c = C.cs.cells[ci].c, o = {}; let k = 0; for (let a = 0; a < C.dim; a++) if (a !== ax) o[a] = c[k++]; return o; }
function cellIndex(C, ax, coords) { const c = []; for (let a = 0; a < C.dim; a++) if (a !== ax) c.push(coords[a]); return C.cs.cells.findIndex((x) => x.c.every((v, i) => v === c[i])); }

/** A movement through a junction: entering along axis a in direction s (±1) in cell ci, leaving along axis b in
 *  direction t in cell ce. Its chain of voxels: along a to the exit cell's coordinate on a, across to the exit cell's
 *  other coordinates, then along b out of the box. Voxels are indexed in world-axis order. */
export function movementPath(C, a, s, ci, b, t, ce) {
  const n = C.n, pos = Array(C.dim).fill(0), ent = cellAxes(C, a, ci), ex = cellAxes(C, b, ce), out = [];
  for (const k in ent) pos[k] = ent[k];
  pos[a] = s > 0 ? 0 : n - 1;
  const push = () => out.push(pos.reduce((acc, v) => acc * n + v, 0));
  const goal = a === b ? (s > 0 ? n - 1 : 0) : ex[a];
  push();
  while (pos[a] !== goal) { pos[a] += Math.sign(goal - pos[a]); push(); }
  if (a !== b) {
    for (let k = 0; k < C.dim; k++) if (k !== a && k !== b) while (pos[k] !== ex[k]) { pos[k] += Math.sign(ex[k] - pos[k]); push(); }
    const end = t > 0 ? n - 1 : 0;
    // step out of a's line onto b's: first cell along b already counted if pos[b] matches
    while (pos[b] !== end) { pos[b] += Math.sign(end - pos[b]); push(); }
  }
  return out;
}
/** The best exit cell for a movement from cell ci (entering a, s) onto axis b direction t: the shortest chain that
 *  crosses the fewest free-plan through voxels of other axes. Cached per (a, s, ci, b, t, roles). */
function bestExit(C, a, s, ci, b, t, outLink) {
  const key = `${a},${s},${ci},${b},${t},${outLink.id}`;
  if (C.movCache.has(key)) return C.movCache.get(key);
  let best = null;
  for (const ce in outLink.lanes) {
    const ln = outLink.lanes[ce]; if (ln.dir !== t) continue;
    const path = movementPath(C, a, s, ci, b, t, +ce), score = path.length + 10 * planHits(C, path, a, b);
    if (!best || score < best.score) best = { ce: +ce, path, score };
  }
  C.movCache.set(key, best);
  return best;
}
/** How many of a chain's voxels lie on another axis's free-plan lanes (where through traffic flows unstopped). */
function planHits(C, path, a, b) {
  if (C.dim !== 3 || !C.plan) return 0;
  if (!C.planVox) {
    C.planVox = [new Set(), new Set(), new Set()];
    for (let ax = 0; ax < 3; ax++) for (const ci of C.roles[ax].plan) for (const sgn of [1, -1]) for (const v of movementPath(C, ax, sgn, ci, ax, sgn, ci)) C.planVox[ax].add(v);
  }
  let h = 0; for (const v of path) for (let ax = 0; ax < 3; ax++) if (ax !== a && ax !== b && C.planVox[ax].has(v)) { h++; break; }
  return h;
}

// ---- signals --------------------------------------------------------------------------------------------------------

/** Which axis has green now (or −1 in the all-red between phases). */
export function greenAxis(C) {
  if (C.mode !== 'signals') return null;
  const g = C.signals.cycleGreen, Lp = C.lost / 1;
  let t = C.t % (g.reduce((s, x) => s + x, 0) + Lp * C.dim);
  for (let ax = 0; ax < C.dim; ax++) { if (t < g[ax]) return ax; t -= g[ax]; if (t < Lp) return -1; t -= Lp; }
  return -1;
}
export function greenLeft(C) {
  const g = C.signals.cycleGreen, Lp = C.lost;
  let t = C.t % (g.reduce((s, x) => s + x, 0) + Lp * C.dim);
  for (let ax = 0; ax < C.dim; ax++) { if (t < g[ax]) return g[ax] - t; t -= g[ax] + Lp; }
  return 0;
}
/** Webster's optimal cycle from flow ratios y (per phase, the critical lane's flow over saturation flow) and the lost
 *  time per cycle Ltot: C0 = (1.5 Ltot + 5)/(1 − Y), greens split in proportion to y. */
export function webster(y, Ltot) {
  const Y = Math.min(0.95, y.reduce((s, v) => s + v, 0)), C0 = Math.min(150, Math.max(30, (1.5 * Ltot + 5) / (1 - Y)));
  const g = C0 - Ltot, sum = y.reduce((s, v) => s + v, 0) || 1;
  return { C0, greens: y.map((v) => Math.max(6, (g * (v || sum / y.length)) / sum)) };
}
/** Webster's uniform delay per vehicle at a fixed-time signal: cycle c, green g, arrival rate q, saturation flow s. */
export const websterUniformDelay = (c, g, q, s) => (c * (1 - g / c) ** 2) / (2 * (1 - q / s));

// ---- reservations ---------------------------------------------------------------------------------------------------

function free(node, path, t0, v, t) {
  for (let k = 0; k < path.length; k++) {
    const a = t0 + (k * PITCH) / v - CLEAR, b = t0 + ((k + 1) * PITCH + IDM.L) / v + CLEAR, list = node.res.get(path[k]);
    if (list) for (const r of list) if (r[1] > t && r[0] < b && r[1] > a) return false;
  }
  return true;
}
function reserve(node, path, t0, v) {
  for (let k = 0; k < path.length; k++) {
    const a = t0 + (k * PITCH) / v - CLEAR, b = t0 + ((k + 1) * PITCH + IDM.L) / v + CLEAR;
    if (!node.res.has(path[k])) node.res.set(path[k], []);
    node.res.get(path[k]).push([a, b]);
  }
}
function prune(C) { for (const nd of C.nodes) for (const [k, list] of nd.res) { const keep = list.filter((r) => r[1] > C.t); if (keep.length) nd.res.set(k, keep); else nd.res.delete(k); } }

// ---- routes and trips -----------------------------------------------------------------------------------------------

/** Routes: fewest blocks, then fewest turns (as drivers choose), random among what is left. A state is (node, the
 *  axis the car arrived on; -1 for none). For each destination, `distTo` keeps the cost from every state to it, found
 *  once by Dijkstra on the reversed graph (a block costs 1000, a turn 1); a car then takes any next node that keeps to
 *  the least cost. One table per destination, so a decision is a few lookups instead of a search. */
const BLOCK = 1000, INF = 0x3fffffff;
function heapPush(h, c, s) { h.push([c, s]); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
function heapPop(h) { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; }
function edgeAxis(C, u, w) { return C.nodes[u].idx.findIndex((v, k) => v !== C.nodes[w].idx[k]); }
function distTo(C, b) {
  C.dist ??= new Map();
  let D = C.dist.get(b); if (D) return D;
  nextNodes(C, b);
  if (!C.radj) { C.radj = new Map(C.nodes.map((nd) => [nd.id, []])); for (const [u, ws] of C.adj) for (const w of ws) C.radj.get(w).push(u); }
  const S = C.nodes.length * 4; D = new Int32Array(S).fill(INF);
  const h = [];
  for (let k = 0; k < 4; k++) { D[b * 4 + k] = 0; heapPush(h, 0, b * 4 + k); }
  while (h.length) {
    const [c, st] = heapPop(h); if (c > D[st]) continue;
    const w = st >> 2, hw = (st & 3) - 1; if (hw < 0 && w !== b) continue; // nothing arrives "on no axis" but the start
    for (const u of C.radj.get(w)) {
      if (edgeAxis(C, u, w) !== hw && w !== b) continue;            // (u, h) → w arrives on edgeAxis(u, w)
      for (let hk = 0; hk < 4; hk++) { const hu = hk - 1, cu = c + BLOCK + (hu >= 0 && hu !== edgeAxis(C, u, w) ? 1 : 0), su = u * 4 + hk;
        if (u === b) continue;
        if (cu < D[su]) { D[su] = cu; heapPush(h, cu, su); } }
    }
  }
  C.dist.set(b, D); return D;
}
/** The next node on a least-cost route from a (arrived on axis `heading`) to b, or null when b can't be reached. */
function nextHop(C, a, b, heading = -1, rnd = C.rnd) {
  if (a === b) return b;
  const D = distTo(C, b), here = D[a * 4 + heading + 1]; if (here >= INF) return null;
  const opts = [];
  for (const w of nextNodes(C, a)) { const hw = edgeAxis(C, a, w), c = BLOCK + (heading >= 0 && hw !== heading ? 1 : 0) + (w === b ? 0 : D[w * 4 + hw + 1]); if (c === here) opts.push(w); }
  return opts.length ? opts[Math.floor(rnd() * opts.length)] : null;
}
/** A least-cost route from node a to node b as a list of node ids (ties broken the first way, so it leaves the
 *  simulation's random numbers alone), or null. For measuring. */
export function routeOf(C, a, b) {
  const path = [a]; let u = a, h = -1;
  while (u !== b) { const w = nextHop(C, u, b, h, () => 0); if (w === null || path.length > C.nodes.length * 4) return null; h = edgeAxis(C, u, w); path.push(w); u = w; }
  return path;
}
function nextNodes(C, u) {
  if (!C.adj) {
    C.adj = new Map(C.nodes.map((nd) => [nd.id, []]));
    for (const L of C.links) for (const dir of [1, -1]) if (Object.values(L.lanes).some((l) => l.dir === dir)) C.adj.get(dir > 0 ? L.from : L.to).push(dir > 0 ? L.to : L.from);
  }
  return C.adj.get(u);
}
export function stronglyConnected(C) { return C.nodes.every((b) => { const D = distTo(C, b.id); return C.nodes.every((a) => a === b || D[a.id * 4] < INF); }); }

/** Start a trip: a parked car leaves for a free slot elsewhere. Returns the car or null. */
function startTrip(C) {
  let car = null;
  for (let k = 0; k < 24 && !car; k++) { const c = C.cars[Math.floor(C.rnd() * C.cars.length)]; if (c.state === 'parked') car = c; }
  if (!car) { const parked = C.cars.filter((c) => c.state === 'parked'); if (!parked.length) return null; car = parked[Math.floor(C.rnd() * parked.length)]; }
  const dest = pickSlot(C, car.link); if (!dest) return null;
  car.dest = dest; car.state = 'leaving'; C.active.add(car); car.since = C.t; car.tripStart = C.t; car.dist = 0;
  return car;
}
function pickSlot(C, avoidLink) {
  for (let tries = 0; tries < 40; tries++) {
    const L = C.links[Math.floor(C.rnd() * C.links.length)]; if (L.id === avoidLink || !L.slots.length) continue;
    const si = Math.floor(C.rnd() * L.slots.length), sl = L.slots[si], j = Math.floor(C.rnd() * sl.spots.length);
    if (sl.spots[j] !== null) continue;
    const lane = accessLane(C, L, sl.cell); if (!lane) continue;
    sl.spots[j] = 'held';
    return { link: L.id, slot: [si, j], lane: lane.id };
  }
  return null;
}
/** A travel lane beside a parking cell (edge or corner), preferring an edge neighbour. */
function accessLane(C, L, cell) {
  const c = C.cs.cells[cell].c; let best = null;
  for (const ci in L.lanes) { const d = C.cs.cells[ci].c, ch = Math.max(...d.map((v, k) => Math.abs(v - c[k]))), sum = d.reduce((s, v, k) => s + Math.abs(v - c[k]), 0); if (ch === 1 && (!best || sum < best.sum)) best = { lane: L.lanes[ci], sum }; }
  return best && best.lane;
}
const slotS = (C, lane, j) => { const x = (j + 0.5) * SLOT; return lane.dir > 0 ? x : C.B - x; };

// ---- the step -------------------------------------------------------------------------------------------------------

export function step(C, dt = 0.2) {
  C.t += dt;
  // demand: Poisson trips
  let k = C.demand / 3600 * dt; while (k > 0) { if (C.rnd() < Math.min(1, k)) startTrip(C); k -= 1; }
  if (C.mode === 'signals' && C.webster && Math.floor(C.t / 300) !== Math.floor((C.t - dt) / 300)) retime(C);
  // cars leaving their slots
  for (const car of C.active) if (car.state === 'leaving') unpark(C, car);
  // lanes: order, lane changes, accelerations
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
    if (car.s >= C.B) enterNode(C, car, lane);
  }
  // cars inside junctions
  for (const car of C.active) if (car.state === 'node') moveInNode(C, car, dt);
  if (Math.floor(C.t) !== Math.floor(C.t - dt)) prune(C);
  return C;
}
function retime(C) {
  const sat = 1 / (IDM.T + (IDM.L + IDM.s0) / IDM.v0) * 0.9, y = Array(C.dim).fill(0);
  for (const a of C.stats.arrivals.values()) y[a.axis] = Math.max(y[a.axis], a.n / 300 / sat);
  const w = webster(y, C.lost * C.dim); C.signals.cycleGreen = w.greens; C.signals.C0 = w.C0;
  C.stats.arrivals = new Map();
}
function countArrival(C, car, lane) {
  const L = C.links[lane.link], key = `${lane.id}`;
  let a = C.stats.arrivals.get(key); if (!a) { a = { key, axis: L.axis, n: 0 }; C.stats.arrivals.set(key, a); }
  a.n++;
}

function unpark(C, car) {
  const L = C.links[car.link], sl = L.slots[car.slot[0]], lane = accessLane(C, L, sl.cell); if (!lane) return;
  const s = slotS(C, lane, car.slot[1]);
  if (!gapOK(C, lane, s, 0, null)) { if (C.t - car.since > 60) { abandon(C, car); } return; }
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
/** Decide where the car goes next: on its destination link, the slot; otherwise the next junction's movement. */
function planNext(C, car) {
  const lane = C.lanes[car.lane], L = C.links[lane.link], ahead = lane.dir > 0 ? L.to : L.from;
  car.parking = null;
  if (L.id === car.dest.link) {
    const dl = C.lanes[car.dest.lane];
    if (dl.dir === lane.dir) { car.parking = { s: slotS(C, dl, car.dest.slot[1]) }; if (car.parking.s > car.s + 3) { car.want = dl.cell; car.next = null; return; } car.parking = null; }
  }
  // route to the node at the start of the destination lane's direction
  const dl = C.lanes[car.dest.lane], DL = C.links[dl.link], entry = dl.dir > 0 ? DL.from : DL.to, beyond = dl.dir > 0 ? DL.to : DL.from;
  let after = ahead === entry ? beyond : nextHop(C, ahead, entry, L.axis);
  if (after === null) { car.next = null; return; }
  const back = lane.dir > 0 ? L.from : L.to;
  if (after === back) { const opts = nextNodes(C, ahead).filter((w) => w !== back); if (!opts.length) { car.next = null; return; } after = opts[Math.floor(C.rnd() * opts.length)]; }
  const out = C.linkFrom.get(`${ahead}>${after}`);
  if (!out || !Object.values(out.link.lanes).some((l) => l.dir === out.dir)) { car.next = null; return; }
  car.next = { node: ahead, link: out.link.id, dir: out.dir };
  // the cell to be in: the one whose movement crosses the fewest free-plan lanes, then the shortest
  let best = null;
  for (const ci in L.lanes) {
    const ln = L.lanes[ci]; if (ln.dir !== lane.dir) continue;
    const ex = bestExit(C, L.axis, lane.dir, +ci, out.link.axis, out.dir, out.link); if (!ex) continue;
    const score = ex.score + (L.axis === out.link.axis && C.plan && C.dim === 3 && !ln.plan ? 5 : 0);
    if (!best || score < best.score) best = { ci: +ci, score };
  }
  car.want = best ? best.ci : lane.cell;
}
function gapOK(C, lane, s, v, self) {
  let lead = null, fol = null;
  for (const o of lane.cars) { if (o === self) continue; if (o.s >= s && (!lead || o.s < lead.s)) lead = o; if (o.s < s && (!fol || o.s > fol.s)) fol = o; }
  if (lead && (lead.s - s - IDM.L < IDM.s0 || idm(v, lead.s - s - IDM.L, v - lead.v) < -B_SAFE)) return false;
  if (fol && fol.granted) return false;     // a car with a booking holds its speed to the line: never cut in ahead of it
  if (fol && (s - fol.s - IDM.L < IDM.s0 || idm(fol.v, s - fol.s - IDM.L, fol.v - v) < -B_SAFE)) return false;
  return true;
}
function laneChange(C, car, lane) {
  if (car.granted || car.want === undefined || car.want === lane.cell || C.t - car.lc < DT_LC || car.s > C.B - 6) return;
  const L = C.links[lane.link], here = C.cs.cells[lane.cell].c, goal = C.cs.cells[car.want].c;
  // one move to a neighbouring cell (edge or corner) of the same direction, closer to the goal
  let best = null;
  for (const ci in L.lanes) {
    const ln = L.lanes[ci]; if (ln.dir !== lane.dir || +ci === lane.cell) continue;
    const c = C.cs.cells[ci].c; if (Math.max(...c.map((v, k) => Math.abs(v - here[k]))) !== 1) continue;
    const d = Math.max(...c.map((v, k) => Math.abs(v - goal[k]))), d0 = Math.max(...here.map((v, k) => Math.abs(v - goal[k])));
    if (d < d0 && (!best || d < best.d)) best = { ln, d };
  }
  if (!best || !gapOK(C, best.ln, car.s, car.v, car)) return;
  lane.cars.splice(lane.cars.indexOf(car), 1); best.ln.cars.push(car); car.lane = best.ln.id; car.lc = C.t;
}
function accel(C, car, lane, lead) {
  let gap = lead ? lead.s - car.s - IDM.L : 1e4, dv = lead ? car.v - lead.v : 0, v0 = IDM.v0;
  const toEnd = C.B - car.s;
  if (car.parking && lane.cell === car.want) { const g = car.parking.s - car.s; if (g < gap) { gap = Math.max(0.01, g + IDM.s0); dv = car.v; } }
  else if (car.parking && car.s > car.parking.s - 2) { car.parking = null; replan(C, car); }
  if (car.next && C.links[car.next.link].axis !== C.links[lane.link].axis && toEnd < 40) v0 = TURN_V;
  // the junction: may it go? Only the first car in the lane asks, once it is within reach of the line
  if (!car.granted && !car.parking) {
    const reach = car.v * car.v / (2 * IDM.b) + 8;
    if (!lead && toEnd < reach) tryEnter(C, car, lane);
    if (!car.granted && toEnd < gap) { gap = Math.max(0.01, toEnd + IDM.s0 - 0.5); dv = car.v; }
  }
  if (car.granted) return 0;                  // hold speed to the line: the reservation assumes it
  return idm(car.v, gap, dv, v0);
}
function replan(C, car) { const nd = pickSlot(C, -1); if (nd) { const d = car.dest, sl = C.links[d.link].slots[d.slot[0]]; if (sl.spots[d.slot[1]] === 'held') sl.spots[d.slot[1]] = null; car.dest = nd; } planNext(C, car); }

function tryEnter(C, car, lane) {
  if (!car.next) { replan(C, car); if (!car.next) return; }
  const L = C.links[lane.link], node = C.nodes[car.next.node], out = C.links[car.next.link];
  const turn = out.axis !== L.axis;
  const v = Math.max(3, Math.min(car.v, turn ? TURN_V : IDM.v0)), t0 = C.t + (C.B - car.s) / v;
  const ex = bestExit(C, L.axis, lane.dir, lane.cell, out.axis, car.next.dir, out); if (!ex) return;
  const path = ex.path, tPass = ((path.length + 1) * PITCH + IDM.L) / v;
  if (!car.counted) { countArrival(C, car, lane); car.counted = true; car.arrive = C.t; }
  if (C.mode === 'signals') { const g = greenAxis(C); if (g !== L.axis || greenLeft(C) < t0 - C.t) return; }   // enter on green (amber rule); the all-red and the reservations clear the box
  // room to leave: the exit lane's last car must be clear of the box
  const outLane = out.lanes[ex.ce], last = outLane.cars.reduce((m, o) => (!m || o.s < m.s ? o : m), null);
  if (last && last.s < IDM.L + IDM.s0 + 2) return;
  if (!free(node, path, t0, v, C.t)) { C.stats.conflictsDenied++; return; }
  reserve(node, path, t0, v);
  car.granted = { node: node.id, path, v, t0, out: outLane.id };
  car.v = v;                                   // it holds this speed to the line and through the box
  C.stats.nodePass++; C.stats.nodeWait += C.t - car.arrive;
}
function enterNode(C, car, lane) {
  lane.cars.splice(lane.cars.indexOf(car), 1);
  const g = car.granted;
  if (!g) { car.s = C.B - 0.1; lane.cars.push(car); car.v = 0; return; }       // never: the line holds it
  car.state = 'node'; car.inNode = { node: g.node, path: g.path, u: 0, v: g.v, from: lane.id };
  car.lastLane = lane.id;
}
function moveInNode(C, car, dt) {
  const st = car.inNode; st.u += (car.v = st.v) * dt;
  if (st.u < (st.path.length) * PITCH) return;
  const outLane = C.lanes[car.granted.out];
  car.state = 'drive'; car.lane = outLane.id; car.s = Math.min(0, st.u - st.path.length * PITCH);
  const last = outLane.cars.reduce((m, o) => (!m || o.s < m.s ? o : m), null);
  if (last) car.s = Math.min(car.s, last.s - IDM.L - 0.5);
  car.granted = null; car.inNode = null; car.counted = false; car.lc = C.t;
  outLane.cars.push(car);
  planNext(C, car);
}

// ---- reading it -----------------------------------------------------------------------------------------------------

/** Where a car is in the world, for drawing (parked, on a lane, or in a junction). */
export function carPos(C, car) {
  if (car.state === 'parked' || car.state === 'leaving') {
    const L = C.links[car.link], sl = L.slots[car.slot[0]], c = C.cs.cells[sl.cell].c, p = []; let k = 0;
    for (let a = 0; a < C.dim; a++) p.push(a === L.axis ? L.idx[a] * C.P + C.W + (car.slot[1] + 0.5) * SLOT : L.idx[a] * C.P + (c[k++] + 0.5) * PITCH);
    return { p, axis: L.axis, dir: 1 };
  }
  if (car.state === 'node') {
    const st = car.inNode, nd = C.nodes[st.node], i = Math.min(st.path.length - 1, Math.floor(st.u / PITCH)), f = st.u / PITCH - i;
    const vox = (v) => { const c = []; for (let a = C.dim - 1; a >= 0; a--) { c[a] = v % C.n; v = Math.floor(v / C.n); } return c; };
    const a = vox(st.path[i]), b = vox(st.path[Math.min(i + 1, st.path.length - 1)]);
    return { p: a.map((x, k) => nd.lo[k] + (x + (b[k] - x) * f + 0.5) * PITCH), axis: b.findIndex((x, k) => x !== a[k]), dir: 1 };
  }
  const lane = C.lanes[car.lane];
  return { p: lanePoint(C, lane, car.s), axis: C.links[lane.link].axis, dir: lane.dir };
}
/** Headline numbers. */
export function summary(C) {
  const S = C.stats, moving = [...C.active].filter((c) => c.state === 'drive' || c.state === 'node'), slots = C.links.reduce((s, L) => s + L.slots.reduce((t, sl) => t + sl.spots.length, 0), 0);
  return {
    t: C.t, cars: C.cars.length, moving: moving.length, parked: C.cars.length - C.active.size, slots,
    trips: S.trips, tripsPerHour: S.log.filter((x) => x > C.t - 300).length / Math.min(300, Math.max(1, C.t)) * 3600, meanTrip: S.trips ? S.tripTime / S.trips : 0,
    meanSpeed: S.tripTime ? S.tripDist / S.tripTime : 0, meanWait: S.nodePass ? S.nodeWait / S.nodePass : 0,
    stops: S.stops, passes: S.nodePass, lanes: C.lanes.length, phase: greenAxis(C),
  };
}
