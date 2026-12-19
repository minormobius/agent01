// seven/fold.js — seven unit triangles at every vertex, in ordinary space (no lattice).
//
// Two things live here. `icosaOcta()` builds the one classical surface that goes on forever: icosahedra
// joined by octahedra on a diamond lattice. `grow()` is a rule-following folder: it finishes one
// vertex at a time, laying each new triangle at a fixed fold angle, and stops at the first triangle
// that would cut through another one or at the first vertex whose ring cannot be closed.
//
// Lengths are in triangle edges. Arithmetic is double precision; EPS is the tolerance for "touching".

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

// ── the folder: grow by a rule until something gives ─────────────────────────────────────────
//
// Vertices are finished in the order they were made. A vertex that already has k triangles needs
// 7 − k more. All but the last two are laid one after another at the rule's fold angle; the last
// two are then forced (the new corner must be one edge from three known points, which leaves two
// mirror-image places), and the rule picks one. When there is a fold still free and the forced
// pair cannot reach, the free fold is turned to the nearest angle at which it can.
//
//   rule 'zigzag'  folds alternate up, down, up, down round each vertex
//   rule 'cup'     every fold goes the same way
//   rule 'twos'    up, up, down, down
//
// Stops with .end = { why: 'cut', triangle, through }   the next triangle passes through another
//                  { why: 'gap', vertex, angle }         two triangles are left to lay and the gap is too wide for them
//                  { why: 'limit' }                      reached maxTriangles without either
export function grow({ theta = 0.6, rule = 'zigzag', maxTriangles = 2000, dodge = false } = {}) {
  const F = new Fold(), P = F.P;
  const h = Math.sqrt(3) / 2;
  F.addVertex([0, 0, 0]); F.addVertex([1, 0, 0]); F.addVertex([0.5, h, 0]);
  const closed = [false, false, false];
  const link = (a, b, c) => {                       // triangle a,b,c counter-clockwise seen from "up"
    for (const [v, x, y] of [[a, b, c], [b, c, a], [c, a, b]]) {
      const f = F.fan[v];
      if (!f.length) f.push(x, y);
      else if (f[f.length - 1] === x && f[0] === y) closed[v] = true;
      else if (f[f.length - 1] === x) f.push(y);
      else if (f[0] === y) f.unshift(x);
      else throw new Error('fan broken at ' + v);
    }
    return F.addTriangle(a, b, c);
  };
  link(0, 1, 2);
  const normal = (a, b, c) => unit(cross(sub(P[b], P[a]), sub(P[c], P[a])));
  const count = (v) => closed[v] ? 7 : F.fan[v].length - 1;
  const foldSign = (v) => {                         // the fold at the last spoke that has triangles on both sides
    const f = F.fan[v]; if (f.length < 3) return 0;
    const k = f.length - 1; return Math.sign(dot(sub(P[f[k]], P[v]), normal(v, f[k - 2], f[k - 1]))) || 0;
  };
  const tryLay = (a, b, c) => {
    const hit = F.blocker(a, b, c);
    if (hit >= 0) { F.end = { why: 'cut', triangle: [a, b, c], through: hit }; F.ghost = [a, b, c]; return false; }
    link(a, b, c); return true;
  };
  let finished = 0;
  outer: for (let v = 0; v < P.length; v++) {
    closed[v] = closed[v] || false;
    let need = 7 - count(v), j = 0;
    let sign = rule === 'cup' ? 1 : (-(foldSign(v)) || 1);
    const nextSign = () => { j++; if (rule === 'cup') return 1; if (rule === 'twos') return (j % 4 === 1 || j % 4 === 2) ? sign : -sign; const s = sign; sign = -sign; return s; };
    while (need > 2) {
      const f = F.fan[v], k = f.length - 1, s = nextSign();
      let bend = s * theta;
      const up = normal(v, f[k - 1], f[k]);
      if (need === 3) {
        // the forced pair must be able to bridge from the new corner back to f[0]: at most √3 apart
        const ok = (b) => dist(hinge(P[v], P[f[k]], P[f[k - 1]], b, up), P[f[0]]) <= Math.sqrt(3) - 1e-6;
        if (!ok(bend)) {
          let best = null;
          for (let d = 0.01; d <= Math.PI; d += 0.01) { if (ok(bend + d)) { best = bend + d; break; } if (ok(bend - d)) { best = bend - d; break; } }
          if (best === null) { F.end = { why: 'gap', vertex: v, angle: null }; break outer; }
          bend = best; F.note.push(v);
        }
      }
      let x = hinge(P[v], P[f[k]], P[f[k - 1]], bend, up);
      let xi = F.addVertex(x); closed.push(false);
      if (dodge && F.blocker(v, f[k], xi) >= 0) {       // the rule's place is taken: try the mirror fold
        const y = hinge(P[v], P[f[k]], P[f[k - 1]], -bend, up);
        P[xi] = y; if (F.blocker(v, f[k], xi) >= 0) P[xi] = x; else { x = y; F.dodged = (F.dodged || 0) + 1; }
      }
      if (!tryLay(v, f[k], xi)) break outer;
      if (F.T.length >= maxTriangles) { F.end = { why: 'limit' }; break outer; }
      need--;
    }
    if (need === 2) {
      const f = F.fan[v], k = f.length - 1;
      const sols = apexOver(P[v], P[f[k]], P[f[0]]);
      if (!sols.length) {
        const a = sub(P[f[k]], P[v]), b = sub(P[f[0]], P[v]);
        F.end = { why: 'gap', vertex: v, angle: Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) }; break outer;
      }
      const up = normal(v, f[k - 1], f[k]), s = nextSign();
      const side = (x) => Math.sign(dot(sub(x, P[v]), up)) || 1;
      let x = side(sols[0]) === s ? sols[0] : sols[1];
      const xi = F.addVertex(x); closed.push(false);
      if (dodge && (F.blocker(v, f[k], xi) >= 0 || F.blocker(v, xi, f[0]) >= 0)) {
        const y = x === sols[0] ? sols[1] : sols[0];
        P[xi] = y; if (F.blocker(v, f[k], xi) >= 0 || F.blocker(v, xi, f[0]) >= 0) P[xi] = x; else { x = y; F.dodged = (F.dodged || 0) + 1; }
      }
      if (!tryLay(v, f[k], xi)) break outer;
      if (!tryLay(v, xi, f[0])) break outer;
    } else if (need === 1) {
      const f = F.fan[v];
      if (Math.abs(dist(P[f[f.length - 1]], P[f[0]]) - 1) > 1e-7) { F.end = { why: 'gap', vertex: v, angle: null }; break outer; }
      if (!tryLay(v, f[f.length - 1], f[0])) break outer;
    }
    finished++;
    if (F.T.length >= maxTriangles) { F.end = { why: 'limit' }; break; }
  }
  F.finished = finished; F.closed = closed;
  if (!F.end) F.end = { why: 'limit' };
  return F;
}

// ── the surface that goes on forever ─────────────────────────────────────────────────────────
// Icosahedra at the sites of a diamond lattice. From each, four faces are removed, pointing to
// its four neighbours; the twelve corners of an icosahedron are exactly the corners of those four
// faces. Each removed face is the mouth of a tunnel: an octahedron with two opposite faces
// removed, joining it to the matching face of the next icosahedron. Every corner then has four
// icosahedron triangles and three tunnel triangles: seven. Listed among the pseudo-Platonic
// polyhedra as {3,7}; one repeating unit is two icosahedra and four tunnels, 56 triangles.
//
// icosaOcta(n) returns the triangles of every icosahedron whose lattice coordinates lie in [-n, n]³,
// with their tunnels, as { P: points, T: [a,b,c] index triples, kind: 'I' | 'O' per triangle }.
export function icosaOcta(n = 1) {
  const phi = (1 + Math.sqrt(5)) / 2, V = [];
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) V.push([0, s1 / 2, s2 * phi / 2], [s1 / 2, s2 * phi / 2, 0], [s2 * phi / 2, 0, s1 / 2]);
  const faces = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
    if (Math.abs(dist(V[i], V[j]) - 1) < 1e-9 && Math.abs(dist(V[j], V[k]) - 1) < 1e-9 && Math.abs(dist(V[i], V[k]) - 1) < 1e-9) faces.push([i, j, k]);
  const tet = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(unit);
  const centre = (f) => mul(add(add(V[f[0]], V[f[1]]), V[f[2]]), 1 / 3);
  const rIco = len(centre(faces[0])), rOct = 1 / Math.sqrt(6);
  const mouth = (sign) => tet.map((t) => faces.find((f) => dist(unit(centre(f)), mul(t, sign)) < 1e-9));
  const mouthsA = mouth(1), mouthsB = mouth(-1);
  const d = tet.map((t) => mul(t, 2 * (rIco + rOct)));                 // from an A site to its four B neighbours
  const basis = [sub(d[1], d[0]), sub(d[2], d[0]), sub(d[3], d[0])];
  const P = [], T = [], kind = [], index = new Map();
  const id = (p) => { const k = p.map((x) => Math.round(x * 1e6)).join(','); if (!index.has(k)) { index.set(k, P.length); P.push(p); } return index.get(k); };
  const seen = new Set();
  const tri = (a, b, c, kd) => { const t = [id(a), id(b), id(c)], k = t.slice().sort((x, y) => x - y).join(','); if (seen.has(k)) return; seen.add(k); T.push(t); kind.push(kd); };
  for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (let c = -n; c <= n; c++) {
    const L = add(add(mul(basis[0], a), mul(basis[1], b)), mul(basis[2], c));
    for (const [cen, mouths] of [[L, mouthsA], [add(L, d[0]), mouthsB]]) {
      for (const f of faces) if (!mouths.includes(f)) tri(add(V[f[0]], cen), add(V[f[1]], cen), add(V[f[2]], cen), 'I');
    }
    mouthsA.forEach((f, k) => {                                         // the four tunnels out of the A site
      const Pm = f.map((i) => add(V[i], L)), mid = add(L, mul(d[k], 0.5)), Qm = Pm.map((p) => sub(mul(mid, 2), p));
      for (const [x, y, z] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) { tri(Pm[x], Pm[y], Qm[z], 'O'); tri(Qm[x], Qm[y], Pm[z], 'O'); }
    });
  }
  return { P, T, kind, basis, period: basis.map(len) };
}

// An independent verdict on any triangle soup with shared vertex indices: edge lengths, how many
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
