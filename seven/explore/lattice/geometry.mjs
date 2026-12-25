// Geometry and collision audit adapted from the Seven project, seven/fold.js at 71a4cb0.

export const EPS = 1e-9;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => mul(a, 1 / len(a));
const dist = (a, b) => len(sub(a, b));
export const V3 = { sub, add, mul, dot, cross, len, unit, dist };

// ── do two triangles interpenetrate? ─────────────────────────────────────────────────────────
// Triangles are given as three points each; `shared` is how many corners they have in common
// (0, 1 or 2), with the shared corners listed FIRST in both, in the same order. Two triangles that
// share an edge collide only if they are folded flat onto each other. Two that share a corner
// collide if the far edge of one passes through the other. Otherwise any contact is a collision.
function segTri(p, q, a, b, c, tol) {
  const n = cross(sub(b, a), sub(c, a)); const nl = len(n); if (nl < 1e-14) return null;
  const dp = dot(n, sub(p, a)) / nl, dq = dot(n, sub(q, a)) / nl;
  if ((dp > tol && dq > tol) || (dp < -tol && dq < -tol)) return null;
  if (Math.abs(dp) <= tol && Math.abs(dq) <= tol) return 'coplanar';
  const t = dp / (dp - dq); const x = add(p, mul(sub(q, p), t));
  // barycentric
  const v0 = sub(b, a), v1 = sub(c, a), v2 = sub(x, a);
  const d00 = dot(v0, v0), d01 = dot(v0, v1), d11 = dot(v1, v1), d20 = dot(v2, v0), d21 = dot(v2, v1);
  const den = d00 * d11 - d01 * d01; const v = (d11 * d20 - d01 * d21) / den, w = (d00 * d21 - d01 * d20) / den;
  if (v < -tol || w < -tol || v + w > 1 + tol) return null;
  return x;
}
function coplanarOverlap(A, B, tol) {
  // project to the plane of A; do the triangles share interior area?
  const n = unit(cross(sub(A[1], A[0]), sub(A[2], A[0])));
  const u = unit(sub(A[1], A[0])), w = cross(n, u);
  const P = (x) => [dot(sub(x, A[0]), u), dot(sub(x, A[0]), w)];
  let poly = B.map(P); const clip = A.map(P);
  for (let i = 0; i < 3 && poly.length; i++) {           // Sutherland–Hodgman
    const a = clip[i], b = clip[(i + 1) % 3]; const out = [];
    const side = (x) => (b[0] - a[0]) * (x[1] - a[1]) - (b[1] - a[1]) * (x[0] - a[0]);
    for (let j = 0; j < poly.length; j++) {
      const p = poly[j], q = poly[(j + 1) % poly.length]; const sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    poly = out;
  }
  let area = 0; for (let j = 0; j < poly.length; j++) { const p = poly[j], q = poly[(j + 1) % poly.length]; area += p[0] * q[1] - p[1] * q[0]; }
  return Math.abs(area) / 2 > Math.sqrt(tol);
}
export function trianglesCollide(A, B, shared = 0, tol = EPS) {
  const nA = cross(sub(A[1], A[0]), sub(A[2], A[0])), nB = cross(sub(B[1], B[0]), sub(B[2], B[0]));
  const coplanar = len(cross(nA, nB)) < 1e-9 * len(nA) * len(nB) && Math.abs(dot(unit(nA), sub(B[0], A[0]))) < tol &&
    Math.abs(dot(unit(nA), sub(B[1], A[0]))) < tol && Math.abs(dot(unit(nA), sub(B[2], A[0]))) < tol;
  if (coplanar) return coplanarOverlap(A, B, tol);
  if (shared === 2) return false;
  const near = (x, y) => dist(x, y) < 1e-6;
  const sharedPts = shared === 1 ? [A[0]] : [];
  const edges = (T) => [[T[0], T[1]], [T[1], T[2]], [T[2], T[0]]];
  for (const [T, U] of [[A, B], [B, A]]) for (const [p, q] of edges(T)) {
    const x = segTri(p, q, U[0], U[1], U[2], tol);
    if (!x || x === 'coplanar') continue;
    if (sharedPts.some((s) => near(s, x))) continue;
    return true;
  }
  return false;
}

// ── the sheet: vertices, triangles, and a grid to find near ones ─────────────────────────────
export class Fold {
  constructor() { this.P = []; this.T = []; this.fan = []; this.grid = new Map(); this.note = []; }
  cell(p) { return Math.floor(p[0]) + ',' + Math.floor(p[1]) + ',' + Math.floor(p[2]); }
  addVertex(p) { this.P.push(p); this.fan.push([]); return this.P.length - 1; }
  nearTriangles(a, b, c) {
    const P = this.P, out = new Set();
    const lo = [0, 1, 2].map((i) => Math.floor(Math.min(P[a][i], P[b][i], P[c][i]) - 0.01));
    const hi = [0, 1, 2].map((i) => Math.floor(Math.max(P[a][i], P[b][i], P[c][i]) + 0.01));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      const g = this.grid.get(x + ',' + y + ',' + z); if (g) for (const t of g) out.add(t);
    }
    return out;
  }
  // Which existing triangle, if any, would the triangle a,b,c cut through?
  blocker(a, b, c) {
    const P = this.P, A = [a, b, c];
    for (const ti of this.nearTriangles(a, b, c)) {
      const B = this.T[ti]; const common = A.filter((v) => B.includes(v));
      const rest = (T) => T.filter((v) => !common.includes(v));
      const TA = [...common, ...rest(A)].map((v) => P[v]), TB = [...common, ...rest(B)].map((v) => P[v]);
      if (common.length === 3) return ti;
      if (trianglesCollide(TA, TB, common.length)) return ti;
    }
    return -1;
  }
  addTriangle(a, b, c) {
    const ti = this.T.length; this.T.push([a, b, c]);
    const P = this.P;
    const lo = [0, 1, 2].map((i) => Math.floor(Math.min(P[a][i], P[b][i], P[c][i])));
    const hi = [0, 1, 2].map((i) => Math.floor(Math.max(P[a][i], P[b][i], P[c][i])));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      const k = x + ',' + y + ',' + z; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(ti);
    }
    return ti;
  }
}

// The point at unit distance from a and b whose triangle (a,b,·) is folded by `bend` away from flat
// relative to the triangle (a,b,c): bend 0 puts it in c's plane on the far side of the edge; a
// positive bend lifts it toward `up` (a unit vector, the side the sheet calls up at this edge).
export function hinge(a, b, c, bend, up) {
  const m = mul(add(a, b), 0.5), e = unit(sub(b, a));
  let out = sub(m, c); out = unit(sub(out, mul(e, dot(out, e))));        // in-plane, away from c
  let n = sub(up, mul(e, dot(up, e))); n = sub(n, mul(out, dot(n, out))); n = unit(n);
  const h = Math.sqrt(3) / 2;
  return add(m, add(mul(out, h * Math.cos(bend)), mul(n, h * Math.sin(bend))));
}
// The two points at unit distance from three given points (or [] if they are too far apart).
export function apexOver(a, b, c) {
  const ab = sub(b, a), ac = sub(c, a), n = cross(ab, ac); const n2 = dot(n, n); if (n2 < 1e-18) return [];
  // circumcentre of a,b,c
  const cc = add(a, mul(add(mul(cross(n, ab), dot(ac, ac)), mul(cross(ac, n), dot(ab, ab))), 1 / (2 * n2)));
  const r2 = dot(sub(cc, a), sub(cc, a)); if (r2 > 1 + 1e-12) return [];
  const h = Math.sqrt(Math.max(0, 1 - r2)), u = mul(n, 1 / Math.sqrt(n2));
  return [add(cc, mul(u, h)), add(cc, mul(u, -h))];
}
// triangles on each edge and at each vertex, whether each finished vertex is one ring of seven,
// and whether any two triangles cut through each other.
export function audit({ P, T }, { collisions = true } = {}) {
  const edge = new Map(), at = P.map(() => []); let badLen = 0;
  T.forEach((t, ti) => { for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; if (Math.abs(dist(P[a], P[b]) - 1) > 1e-7) badLen++; const k = a < b ? a + ',' + b : b + ',' + a; edge.set(k, (edge.get(k) || 0) + 1); at[a].push(ti); } });
  let over = 0, open = 0; for (const n of edge.values()) { if (n > 2) over++; if (n === 1) open++; }
  let finished = 0, wrong = 0;
  at.forEach((ts, v) => {
    if (ts.length > 7) wrong++;
    if (ts.length !== 7) return;
    const nb = new Map(); for (const ti of ts) { const [x, y] = T[ti].filter((u) => u !== v); (nb.get(x) || nb.set(x, []).get(x)).push(y); (nb.get(y) || nb.set(y, []).get(y)).push(x); }
    if (nb.size !== 7 || [...nb.values()].some((l) => l.length !== 2)) { if ([...nb.values()].every((l) => l.length <= 2) && nb.size === 8) return; wrong++; return; }
    let prev = null, cur = nb.keys().next().value, n = 0; const start = cur;
    do { const nxt = nb.get(cur).find((k) => k !== prev); prev = cur; cur = nxt; n++; } while (cur !== start && n < 9);
    if (n === 7) finished++; else wrong++;
  });
  let cuts = 0;
  if (collisions) {
    const F = new Fold(); F.P = P; F.T = []; F.fan = [];
    for (const t of T) { if (F.blocker(t[0], t[1], t[2]) >= 0) cuts++; F.addTriangle(t[0], t[1], t[2]); }
  }
  return { triangles: T.length, vertices: P.length, edges: edge.size, badLengths: badLen, edgesOverfull: over, openEdges: open, finished, wrongVertices: wrong, cuts };
}
