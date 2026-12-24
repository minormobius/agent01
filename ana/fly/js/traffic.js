// Traffic for FLY's native 4D city (no DOM). The city's streets are sheets on three axes of each district's grid,
// so two sheets cross in a line, and those lines are the roads: a cubic lattice in the 3D ground, three axes, six
// ways out of every crossing. A turn always lies in one sheet (the one holding both roads), so every turn is a 2D
// turn, which is what a 2D driving policy could later make; the one 4D event is the third axis at a crossing.
//
// The districts' grids are turned against each other, so their lattices don't meet. Between two districts runs a
// border sheet (the bisector of their seeds, 10 m thick), and links cross it: a district's road runs on to the
// border's middle plane, along that plane to where the other district's road comes out, and on into it. The
// crossings on the border have no lights.
//
// The traffic is deterministic: IDM car-following on each lane, three-phase lights (one green axis at a time), a
// seeded choice of exit at each crossing. Coordinates are the city's local (u, v, w), metres from its core, the same
// frame as fly.js's buildingAt. One car can be driven (`drive`): by hand (throttle and brake, lights ignored, the
// exit chosen by its driver) or on autopilot (IDM and lights, the exit from a route).
//
// Driving on the right has no meaning on a line in 3D ground: the plane across a road is 2D, and has no "right".
// The rule here: a lane is offset from the road's centre line along the diagonal between the road's two cross axes,
// plus for one direction and minus for the other. So the plane holding the road and that diagonal holds both lanes
// whole, and it is the plane DRIVE shows by default (ana/drive/).

export const CAR = { length: 4.5, width: 2, height: 1.5, lane: 1.8 };
export const IDM = { v0: 13, a: 1.4, b: 2, T: 1.2, s0: 2.5 };
export const LIGHT = { green: 9, clear: 2, amber: 2.5 };  // each axis: green (its last 2.5 s amber), then all-red; cycle 3 × 11 s
export const STOP = 8;                                    // a car's centre stops this far before the crossing's centre
export const HAND = { accel: 3.2, brake: 8, top: 24, drag: 0.012 };   // a driven car
const CELL = 8;                                           // the spatial hash's cell, metres
const MIN_LINK = 12;                                      // the shortest piece of a link
export const DIAGS = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]];   // the four body diagonals of a grid (each both ways)

function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => mul(a, 1 / Math.hypot(...a));

/** The road lattice of a native city `t` (fly.js's buildCity4: t.D districts with seed s, rotation R, pitch), given
 *  its rules C (fly.js's CITY4) and `open(p)`, true where the ground at local p is not a plot (for the links). A node
 *  sits where three street sheets cross (or, with `free`, on a border, unlit); an edge is one lane of a road, with
 *  its frame `fr` = [along, the lane's offset direction, the third]. Returns { nodes, edges, D }. */
export function network(t, C, open = () => true, { diagonals = null, ties = null } = {}) {
  const nodes = [], edges = [], index = new Map(), h = C.street / 2;
  const at = (A, a, b, c) => { const P = A.pitch, q = [a * P + h, b * P + h, c * P + h]; return [0, 1, 2].map((j) => A.s[j] + A.R[0][j] * q[0] + A.R[1][j] * q[1] + A.R[2][j] * q[2]); };
  const nearest = (p) => { let best = -1, bd = Infinity; for (let j = 0; j < t.D.length; j++) { const s = t.D[j].s, d = (p[0] - s[0]) ** 2 + (p[1] - s[1]) ** 2 + (p[2] - s[2]) ** 2; if (d < bd) { bd = d; best = j; } } return best; };
  t.D.forEach((A, k) => {
    const span = Math.ceil((C.radius + 300) / A.pitch);
    for (let a = -span; a <= span; a++) for (let b = -span; b <= span; b++) for (let c = -span; c <= span; c++) {
      const p = at(A, a, b, c); if (Math.hypot(...p) > C.radius - 6 || nearest(p) !== k) continue;
      index.set(`${k},${a},${b},${c}`, nodes.length); nodes.push({ p, k, ijk: [a, b, c], out: [], phase: 0 });
    }
  });
  // one road, two lanes: e is the canonical direction, o the lane diagonal; the reverse lane flips both
  const road = (from, to, ax, k, e, o) => {
    const len = Math.hypot(...sub(nodes[to].p, nodes[from].p));
    for (const [f, g, dir] of [[from, to, 1], [to, from, -1]]) {
      const ee = mul(e, dir), oo = mul(o, dir);
      nodes[f].out.push(edges.length);
      edges.push({ from: f, to: g, ax, dir, k, len, e: ee, o: mul(oo, CAR.lane), fr: [ee, oo, cross(ee, oo)], cars: [] });
    }
  };
  const diag = (A, ax) => unit(add(A.R[(ax + 1) % 3], A.R[(ax + 2) % 3]));
  for (const [key, id] of index) {
    const [k, a, b, c] = key.split(',').map(Number);
    for (let ax = 0; ax < 3; ax++) {
      const nb = [a, b, c]; nb[ax]++; const j = index.get(`${k},${nb.join(',')}`); if (j === undefined) continue;
      road(id, j, ax, k, t.D[k].R[ax], diag(t.D[k], ax));
    }
  }
  // diagonal avenues (CORE⁴): a road along a body diagonal of a district's grid, from crossing to crossing through
  // the blocks between (cleared for it). `diagonals` is 'all' (every candidate, for growing) or a Set of keys
  // `k,a,b,c,dx,dy,dz`. Axis 3: a crossing an avenue passes through gets a fourth phase in its lights.
  if (diagonals) {
    for (const [key, id] of index) {
      const [k, a, b, c] = key.split(',').map(Number), R = t.D[k].R;
      for (const [dx, dy, dz] of DIAGS) {
        const dkey = `${k},${a},${b},${c},${dx},${dy},${dz}`;
        if (diagonals !== 'all' && !diagonals.has(dkey)) continue;
        const j = index.get(`${k},${a + dx},${b + dy},${c + dz}`); if (j === undefined) continue;
        const e = unit(add(add(mul(R[0], dx), mul(R[1], dy)), mul(R[2], dz))), o = unit(sub(mul(R[0], dx), mul(R[1], dy)));
        const first = edges.length; road(id, j, 3, k, e, o); edges[first].diag = edges[first + 1].diag = dkey;
        if (diagonals !== 'all') nodes[id].ph = nodes[j].ph = 4;
      }
    }
  }
  // ties (CORE⁴): straight roads joining two districts' avenues across the border between them
  if (ties) for (const tie of ties) {
    const i = index.get(tie.a), j = index.get(tie.b); if (i === undefined || j === undefined) continue;
    const e = unit(sub(nodes[j].p, nodes[i].p)); let o = cross(e, Math.abs(e[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]); o = unit(o);
    const first = edges.length; road(i, j, 3, nodes[i].k, e, o); edges[first].diag = edges[first + 1].diag = `tie:${tie.a}:${tie.b}`;
    nodes[i].ph = nodes[j].ph = 4;
  }
  // the links across border sheets. A stub: a road that leaves its district's lattice, run on to the border's
  // middle plane. Two stubs reaching the same border are joined along that plane.
  const clear = (a, b, s1, s2) => {
    const n = Math.max(1, Math.ceil(Math.hypot(...sub(b, a)))), ok = (p) => open(p) && Math.hypot(...p) < C.radius - 4;
    for (let i = 0; i <= n; i++) { const p = add(a, mul(sub(b, a), i / n)); if (!ok(p)) return false; for (const s of [s1, s2]) for (const d of [-2.8, 2.8]) if (!ok(add(p, mul(s, d)))) return false; }
    return true;
  };
  const stubs = [];
  for (const [key, id] of index) {
    const [k, a, b, c] = key.split(',').map(Number), A = t.D[k], p = nodes[id].p;
    for (let ax = 0; ax < 3; ax++) for (const dir of [1, -1]) {
      const nb = [a, b, c]; nb[ax] += dir; if (index.has(`${k},${nb.join(',')}`)) continue;
      const d = mul(A.R[ax], dir); let tb = Infinity, kb = -1;
      for (let j = 0; j < t.D.length; j++) {
        if (j === k) continue;
        const m = sub(t.D[j].s, A.s), rhs = (dot(t.D[j].s, t.D[j].s) - dot(A.s, A.s)) / 2, dm = dot(d, m); if (dm <= 1e-9) continue;
        const tt = (rhs - dot(p, m)) / dm; if (tt > 0 && tt < tb) { tb = tt; kb = j; }
      }
      if (kb < 0 || tb < MIN_LINK || tb > A.pitch * 1.5) continue;
      const q = add(p, mul(d, tb)); if (Math.hypot(...q) > C.radius - 10) continue;
      const s1 = A.R[(ax + 1) % 3], s2 = A.R[(ax + 2) % 3];
      if (!clear(p, q, s1, s2)) continue;
      stubs.push({ node: id, k, kb, ax, dir, q, used: false });
    }
  }
  const cand = [];
  for (let i = 0; i < stubs.length; i++) for (let j = i + 1; j < stubs.length; j++) {
    const a = stubs[i], b = stubs[j]; if (a.k !== b.kb || b.k !== a.kb) continue;
    const d = Math.hypot(...sub(a.q, b.q)); if (d < MIN_LINK || d > 80) continue;
    cand.push({ i, j, d });
  }
  cand.sort((x, y) => x.d - y.d);
  const perPair = new Map(); let links = 0;
  for (const { i, j, d } of cand) {
    const a = stubs[i], b = stubs[j]; if (a.used || b.used) continue;
    const pair = Math.min(a.k, b.k) * 100 + Math.max(a.k, b.k); if ((perPair.get(pair) || 0) >= 8) continue;
    const n = unit(sub(t.D[b.k].s, t.D[a.k].s)), e = mul(sub(b.q, a.q), 1 / d), o = unit(cross(n, e));
    if (!clear(a.q, b.q, o, n)) continue;
    a.used = b.used = true; perPair.set(pair, (perPair.get(pair) || 0) + 1); links++;
    const ha = nodes.length; nodes.push({ p: a.q, k: a.k, ijk: null, out: [], phase: 0, free: true });
    const hb = nodes.length; nodes.push({ p: b.q, k: b.k, ijk: null, out: [], phase: 0, free: true });
    for (const [s, hn] of [[a, ha], [b, hb]]) {
      const A = t.D[s.k], dvec = mul(A.R[s.ax], s.dir);
      road(s.node, hn, s.ax, s.k, dvec, mul(diag(A, s.ax), s.dir));
    }
    road(ha, hb, -1, a.k, e, o);
  }
  return { nodes, edges, D: t.D, links };
}

/** A traffic state on a network: n cars spread over the lanes, standing, at least 10 m apart. */
export function traffic(net, n, seed = 1) {
  const rnd = mulberry(seed * 7919 + 13), cars = [], tr = { net, cars, t: 0, rnd, hash: new Map() };
  const usable = [];
  net.edges.forEach((e, i) => { if (e.len >= 2 * STOP + 4 && net.nodes[e.to].out.length > 0) usable.push(i); });
  for (let tries = 0; cars.length < n && tries < n * 40; tries++) {
    const ei = usable[Math.floor(rnd() * usable.length)], e = net.edges[ei], s = STOP + rnd() * (e.len - 2 * STOP);
    if (e.cars.some((c) => Math.abs(c.s - s) < 10)) continue;
    const car = { id: cars.length, e: ei, s, v: 0, a: 0, next: -1, prev: -1 };
    car.next = pickExit(tr, car, ei); cars.push(car); e.cars.push(car);
  }
  for (const e of net.edges) e.cars.sort((a, b) => b.s - a.s);
  // each crossing's lights start at a seeded offset, so the city doesn't turn green all at once
  for (const nd of net.nodes) nd.phase = rnd() * 3 * (LIGHT.green + LIGHT.clear);
  rehash(tr);
  return tr;
}
/** The exits from the end of edge ei: every road out of its crossing except straight back (unless that's all). */
export function exits(net, ei) {
  const e = net.edges[ei], outs = net.nodes[e.to].out.filter((o) => net.edges[o].to !== e.from);
  return outs.length ? outs : net.nodes[e.to].out;
}
function pickExit(tr, c, ei) {
  if (c.choose) { const x = c.choose(tr, c, ei); if (x >= 0) return x; }
  // each road's weight `w` is how much the city's trips use it (CORE⁴'s grown conductance, 1 if unknown): drivers
  // take a road in proportion, so the traffic runs on the high streets the city grew round
  const pool = exits(tr.net, ei); let tot = 0;
  for (const x of pool) tot += tr.net.edges[x].w ?? 1;
  let r = tr.rnd() * tot;
  for (const x of pool) { r -= tr.net.edges[x].w ?? 1; if (r < 0) return x; }
  return pool[pool.length - 1];
}
/** Which axis has green at a crossing at time t (−1: all red, clearing). A border crossing is always green. */
export function green(node, t) {
  if (node.free) return -2;
  const n = node.ph || 3, cyc = LIGHT.green + LIGHT.clear, x = (((t + node.phase) % (n * cyc)) + n * cyc) % (n * cyc), ax = Math.floor(x / cyc);
  return x - ax * cyc < LIGHT.green ? ax : -1;
}
/** What a driver coming in along axis ax sees: 'green', 'amber' (the last seconds of green) or 'red'. */
export function light(node, t, ax) {
  if (node.free) return 'green';
  const n = node.ph || 3, cyc = LIGHT.green + LIGHT.clear, x = (((t + node.phase) % (n * cyc)) + n * cyc) % (n * cyc), g = Math.floor(x / cyc), f = x - g * cyc;
  if (g !== ax || f >= LIGHT.green) return 'red';
  return f >= LIGHT.green - LIGHT.amber ? 'amber' : 'green';
}
const mayGo = (node, t, ax) => node.free || green(node, t) === ax;

const idm = (v, gap, dv) => { const ss = IDM.s0 + Math.max(0, v * IDM.T + (v * dv) / (2 * Math.sqrt(IDM.a * IDM.b))); return IDM.a * (1 - (v / IDM.v0) ** 4 - (ss / Math.max(0.1, gap)) ** 2); };

/** Advance the traffic by dt seconds (call with dt ≤ 0.1). */
export function step(tr, dt) {
  const { edges, nodes } = tr.net, t = tr.t;
  for (const e of edges) {
    const cs = e.cars, node = nodes[e.to];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i], hand = c.ctl && c.ctl.mode === 'hand';
      if (hand) { const k = c.ctl; c.a = HAND.accel * (k.throttle || 0) * (1 - (c.v / HAND.top) ** 2) - HAND.brake * (k.brake || 0) - HAND.drag * c.v * c.v - 0.15; continue; }
      let gap, dv;
      if (i > 0) { gap = cs[i - 1].s - c.s - CAR.length; dv = c.v - cs[i - 1].v; }
      else {
        // the front car: the stop line if the light isn't green for this axis or the exit's entrance is full;
        // else the last car on its exit, through the crossing
        const nx = edges[c.next], last = nx.cars[nx.cars.length - 1], toNode = e.len - c.s;
        const blocked = last && last.s < CAR.length + IDM.s0 + 1;
        // past the stop line a car commits and clears the crossing
        const committed = toNode < STOP - 0.01;
        if (!committed && (!mayGo(node, t, e.ax) || blocked)) { gap = toNode - STOP; dv = c.v; }
        else if (last) { gap = toNode + last.s - CAR.length; dv = c.v - last.v; }
        else { gap = 1e3; dv = 0; }
      }
      c.a = idm(c.v, gap, dv);
      if (c.ctl && c.ctl.hold) c.a = Math.min(c.a, -HAND.brake);
    }
  }
  const moved = [];
  for (const e of edges) {
    for (let i = 0; i < e.cars.length; i++) {
      const c = e.cars[i]; c.v = Math.max(0, c.v + c.a * dt); let s = c.s + c.v * dt;
      if (i > 0) { const lim = e.cars[i - 1].s - CAR.length - 0.5; if (s > lim) { s = lim; if (c.ctl) { c.bump = tr.t; c.v = Math.min(c.v, e.cars[i - 1].v); } } }   // never into the car ahead
      else if (s >= e.len) {
        // never into the last car on the exit, nor past a crossing you can't yet enter
        const nx = edges[c.next], last = nx.cars[nx.cars.length - 1];
        if (last) { const lim = e.len + last.s - CAR.length - 0.5; if (s > lim) { s = Math.max(c.s, lim); if (c.ctl) c.bump = tr.t; c.v = Math.min(c.v, last.v); } }
      }
      c.s = Math.max(c.s, s);
      if (c.s >= e.len) moved.push(c);
    }
  }
  for (const c of moved) {
    const e = edges[c.e]; e.cars.splice(e.cars.indexOf(c), 1);
    if (c.ctl && c.ctl.mode === 'hand' && !mayGo(nodes[e.to], t, e.ax)) c.reds = (c.reds || 0) + 1;
    const ni = c.next, nx = edges[ni]; c.inAx = e.ax; c.prev = c.e; c.e = ni; c.s -= e.len; c.next = pickExit(tr, c, ni);
    const last = nx.cars[nx.cars.length - 1]; if (last) c.s = Math.min(c.s, last.s - CAR.length - 0.5);
    nx.cars.push(c);
    if (c.arrive) c.arrive(tr, c);
  }
  tr.t += dt;
  rehash(tr);
}

/** A car's centre and frame in the city's (u, v, w): position, along (unit, its heading), the lane's offset axis. */
export function pose(tr, c) {
  const e = tr.net.edges[c.e], a = tr.net.nodes[e.from].p;
  return { p: [0, 1, 2].map((j) => a[j] + e.e[j] * c.s + e.o[j]), along: e.e, k: e.k, ax: e.ax };
}
// the spatial hash: each car in every cell its box touches
function rehash(tr) {
  const H = tr.hash; H.clear();
  const r = CAR.length / 2 + 1;
  for (const c of tr.cars) {
    const { p } = pose(tr, c); c.p = p;
    for (let i = Math.floor((p[0] - r) / CELL); i <= Math.floor((p[0] + r) / CELL); i++)
      for (let j = Math.floor((p[1] - r) / CELL); j <= Math.floor((p[1] + r) / CELL); j++)
        for (let k = Math.floor((p[2] - r) / CELL); k <= Math.floor((p[2] + r) / CELL); k++) {
          const key = ((i + 512) * 1024 + (j + 512)) * 1024 + (k + 512); let l = H.get(key); if (!l) H.set(key, (l = [])); l.push(c);
        }
  }
}
/** The car at (u, v, w), if any: { car, q } with q the point in the car's own frame (along, the lane diagonal, the
 *  third). A car is a box 4.5 m along, 2 m across each way (in 4D a car's footprint on the 3D ground is a box). */
export function carAt(tr, u, v, w) {
  const l = tr.hash.get(((Math.floor(u / CELL) + 512) * 1024 + (Math.floor(v / CELL) + 512)) * 1024 + (Math.floor(w / CELL) + 512)); if (!l) return null;
  for (const c of l) {
    const fr = tr.net.edges[c.e].fr, d0 = u - c.p[0], d1 = v - c.p[1], d2 = w - c.p[2];
    const qa = fr[0][0] * d0 + fr[0][1] * d1 + fr[0][2] * d2; if (Math.abs(qa) > CAR.length / 2) continue;
    const q1 = fr[1][0] * d0 + fr[1][1] * d1 + fr[1][2] * d2; if (Math.abs(q1) > CAR.width / 2) continue;
    const q2 = fr[2][0] * d0 + fr[2][1] * d1 + fr[2][2] * d2; if (Math.abs(q2) > CAR.width / 2) continue;
    return { car: c, q: [qa, q1, q2] };
  }
  return null;
}

/** The shortest route (by length) from the end of edge `from` to node `goal`: the edges to take, in order, each
 *  one an exit of the one before. [] if from already ends there; null if goal can't be reached. */
export function route(net, from, goal) {
  if (net.edges[from].to === goal) return [];
  const E = net.edges.length, dist = new Float64Array(E).fill(Infinity), prev = new Int32Array(E).fill(-1), done = new Uint8Array(E);
  const heap = []; const push = (d, i) => { heap.push([d, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  // the cost of a road: its length, less on a busy one (a driver takes the high street when it isn't far round)
  const cost = (x) => net.edges[x].len / Math.sqrt(net.edges[x].w ?? 1);
  for (const x of exits(net, from)) { dist[x] = cost(x); prev[x] = -1; push(dist[x], x); }
  while (heap.length) {
    const [d, i] = pop(); if (done[i]) continue; done[i] = 1;
    if (net.edges[i].to === goal) { const out = []; for (let k = i; k >= 0; k = prev[k]) out.push(k); return out.reverse(); }
    for (const x of exits(net, i)) { const nd = d + cost(x); if (nd < dist[x]) { dist[x] = nd; prev[x] = i; push(nd, x); } }
  }
  return null;
}

/** Make car c the driven one: ctl = { mode: 'hand' | 'auto', throttle, brake } (the caller sets throttle and brake
 *  each frame). By hand its exit is `c.want` (an edge id, set by the driver) or straight on; on autopilot it follows
 *  `c.plan`, a list of edges from route(). */
export function drive(tr, c, mode = 'auto') {
  c.ctl = { mode, throttle: 0, brake: 0 };
  c.choose = (tr2, car, ei) => {
    const ex = exits(tr2.net, ei), e = tr2.net.edges[ei];
    if (car.ctl.mode === 'auto' && car.plan && car.plan.length) {
      const i = car.plan.indexOf(ei);
      if (i >= 0 && i + 1 < car.plan.length) return car.plan[i + 1];
      if (i < 0 && ex.includes(car.plan[0])) return car.plan[0];
    }
    if (car.ctl.mode === 'hand' && car.want >= 0 && ex.includes(car.want) && car.wantFrom === ei) return car.want;
    let best = ex[0], bd = -2; for (const x of ex) { const d = dot(tr2.net.edges[x].e, e.e); if (d > bd) { bd = d; best = x; } }
    return best;
  };
  c.next = c.choose(tr, c, c.e);
  return c;
}
/** Re-choose a driven car's exit now (after its driver changed `want`, or its plan), if it hasn't committed. */
export function rechoose(tr, c) {
  const e = tr.net.edges[c.e]; if (e.len - c.s < STOP - 0.5 && c.v > 1) return false;
  c.next = c.choose(tr, c, c.e); return true;
}
