// Traffic for FLY's native 4D city (no DOM). The city's streets are sheets on three axes of each district's grid,
// so two sheets cross in a line, and those lines are the roads: a cubic lattice in the 3D ground, three axes, six
// ways out of every crossing. A turn always lies in one sheet (the one holding both roads), so every turn is a 2D
// turn, which is what a 2D driving policy could later make; the one 4D event is the third axis at a crossing.
//
// The traffic here is deterministic: IDM car-following on each lane, three-phase lights (one green axis at a time),
// a random but seeded choice of exit at each crossing. Coordinates are the city's local (u, v, w), metres from its
// core, the same frame as fly.js's buildingAt.
//
// Driving on the right has no meaning on a line in 3D ground: the plane across a road is 2D, and has no "right".
// The rule here: a lane is offset from the road's centre line along the next axis round (0 → 1 → 2 → 0), plus
// for one direction and minus for the other.

export const CAR = { length: 4.5, width: 2, height: 1.5, lane: 1.8 };
export const IDM = { v0: 13, a: 1.4, b: 2, T: 1.2, s0: 2.5 };
export const LIGHT = { green: 9, clear: 2 };             // each axis: green, then all-red clearance; cycle 3 × 11 s
const STOP = 3;                                          // a stop line this far before the crossing's centre
const CELL = 8;                                          // the spatial hash's cell, metres

function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** The road lattice of a native city `t` (fly.js's buildCity4: t.D districts with seed s, rotation R, pitch), given
 *  its rules C (fly.js's CITY4). A node sits where three street sheets cross; an edge joins two nodes one pitch
 *  apart along an axis, both in the same district and inside the city. Returns { nodes, edges } with directed
 *  edges (two per road). */
export function network(t, C) {
  const nodes = [], edges = [], index = new Map();
  t.D.forEach((A, k) => {
    const P = A.pitch, h = C.street / 2, span = Math.ceil((C.radius + 300) / P);
    const at = (a, b, c) => { const q = [a * P + h, b * P + h, c * P + h]; return [0, 1, 2].map((j) => A.s[j] + A.R[0][j] * q[0] + A.R[1][j] * q[1] + A.R[2][j] * q[2]); };
    const inside = (p) => { if (Math.hypot(...p) > C.radius - 6) return false; let best = -1, bd = Infinity; for (let j = 0; j < t.D.length; j++) { const s = t.D[j].s, d = (p[0] - s[0]) ** 2 + (p[1] - s[1]) ** 2 + (p[2] - s[2]) ** 2; if (d < bd) { bd = d; best = j; } } return best === k; };
    for (let a = -span; a <= span; a++) for (let b = -span; b <= span; b++) for (let c = -span; c <= span; c++) {
      const p = at(a, b, c); if (!inside(p)) continue;
      index.set(`${k},${a},${b},${c}`, nodes.length); nodes.push({ p, k, ijk: [a, b, c], out: [] });
    }
  });
  for (const [key, id] of index) {
    const [k, a, b, c] = key.split(',').map(Number);
    for (let ax = 0; ax < 3; ax++) {
      const nb = [a, b, c]; nb[ax]++; const j = index.get(`${k},${nb.join(',')}`); if (j === undefined) continue;
      for (const [from, to, dir] of [[id, j, 1], [j, id, -1]]) {
        const A = t.D[k], e = A.R[ax].map((x) => x * dir), o = A.R[(ax + 1) % 3].map((x) => x * dir * CAR.lane);
        nodes[from].out.push(edges.length);
        edges.push({ from, to, ax, dir, k, len: A.pitch, e, o, cars: [] });
      }
    }
  }
  for (const n of nodes) n.phase = 0;
  return { nodes, edges, D: t.D };
}

/** A traffic state on a network: n cars spread over the lanes, standing, at least 10 m apart. */
export function traffic(net, n, seed = 1) {
  const rnd = mulberry(seed * 7919 + 13), cars = [], tr = { net, cars, t: 0, rnd, hash: new Map() };
  const usable = net.edges.filter((e) => net.nodes[e.to].out.length > 0);
  for (let tries = 0; cars.length < n && tries < n * 40; tries++) {
    const ei = net.edges.indexOf(usable[Math.floor(rnd() * usable.length)]), e = net.edges[ei], s = STOP + rnd() * (e.len - 2 * STOP);
    if (e.cars.some((c) => Math.abs(c.s - s) < 10)) continue;
    const car = { id: cars.length, e: ei, s, v: 0, next: -1 };
    car.next = pickExit(tr, ei); cars.push(car); e.cars.push(car);
  }
  for (const e of net.edges) e.cars.sort((a, b) => b.s - a.s);
  // each crossing's lights start at a seeded offset, so the city doesn't turn green all at once
  for (const nd of net.nodes) nd.phase = rnd() * 3 * (LIGHT.green + LIGHT.clear);
  rehash(tr);
  return tr;
}
function pickExit(tr, ei) {
  const e = tr.net.edges[ei], outs = tr.net.nodes[e.to].out.filter((o) => tr.net.edges[o].to !== e.from);
  const pool = outs.length ? outs : tr.net.nodes[e.to].out;
  return pool[Math.floor(tr.rnd() * pool.length)];
}
/** Which axis has green at a crossing at time t (−1: all red, clearing). */
export function green(node, t) {
  const cyc = LIGHT.green + LIGHT.clear, x = (((t + node.phase) % (3 * cyc)) + 3 * cyc) % (3 * cyc), ax = Math.floor(x / cyc);
  return x - ax * cyc < LIGHT.green ? ax : -1;
}

const idm = (v, gap, dv) => { const ss = IDM.s0 + Math.max(0, v * IDM.T + (v * dv) / (2 * Math.sqrt(IDM.a * IDM.b))); return IDM.a * (1 - (v / IDM.v0) ** 4 - (ss / Math.max(0.1, gap)) ** 2); };

/** Advance the traffic by dt seconds (call with dt ≤ 0.1). */
export function step(tr, dt) {
  const { edges, nodes } = tr.net, t = tr.t;
  for (const e of edges) {
    const cs = e.cars, node = nodes[e.to];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i]; let gap, dv;
      if (i > 0) { gap = cs[i - 1].s - c.s - CAR.length; dv = c.v - cs[i - 1].v; }
      else {
        // the front car: the stop line if the light isn't green for this axis or the exit's entrance is full;
        // else the last car on its exit, through the crossing
        const nx = edges[c.next], last = nx.cars[nx.cars.length - 1], toNode = e.len - c.s;
        const blocked = last && last.s < CAR.length + IDM.s0 + 1;
        // past the stop line a car commits and clears the crossing
        const committed = toNode < STOP - 0.01;
        if (!committed && (green(node, t) !== e.ax || blocked)) { gap = toNode - STOP; dv = c.v; }
        else if (last) { gap = toNode + last.s - CAR.length; dv = c.v - last.v; }
        else { gap = 1e3; dv = 0; }
      }
      c.a = idm(c.v, gap, dv);
    }
  }
  const moved = [];
  for (const e of edges) {
    for (let i = 0; i < e.cars.length; i++) {
      const c = e.cars[i]; c.v = Math.max(0, c.v + c.a * dt); let s = c.s + c.v * dt;
      if (i > 0) s = Math.min(s, e.cars[i - 1].s - CAR.length - 0.5);           // never into the car ahead
      c.s = Math.max(c.s, s);
      if (c.s >= e.len) moved.push(c);
    }
  }
  for (const c of moved) {
    const e = edges[c.e]; e.cars.splice(e.cars.indexOf(c), 1);
    const ni = c.next, nx = edges[ni]; c.inAx = e.ax; c.e = ni; c.s -= e.len; c.next = pickExit(tr, ni);
    const last = nx.cars[nx.cars.length - 1]; if (last) c.s = Math.min(c.s, last.s - CAR.length - 0.5);
    nx.cars.push(c);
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
/** The car at (u, v, w), if any: { car, q } with q the point in the car's own axes (along, then the other two). */
export function carAt(tr, u, v, w) {
  const l = tr.hash.get(((Math.floor(u / CELL) + 512) * 1024 + (Math.floor(v / CELL) + 512)) * 1024 + (Math.floor(w / CELL) + 512)); if (!l) return null;
  for (const c of l) {
    const e = tr.net.edges[c.e], R = tr.net.D[e.k].R, d0 = u - c.p[0], d1 = v - c.p[1], d2 = w - c.p[2];
    const qa = R[e.ax][0] * d0 + R[e.ax][1] * d1 + R[e.ax][2] * d2; if (Math.abs(qa) > CAR.length / 2) continue;
    const b1 = R[(e.ax + 1) % 3], b2 = R[(e.ax + 2) % 3];
    const q1 = b1[0] * d0 + b1[1] * d1 + b1[2] * d2; if (Math.abs(q1) > CAR.width / 2) continue;
    const q2 = b2[0] * d0 + b2[1] * d1 + b2[2] * d2; if (Math.abs(q2) > CAR.width / 2) continue;
    return { car: c, q: [qa, q1, q2] };
  }
  return null;
}
