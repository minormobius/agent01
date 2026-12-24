// seven/knot.js: is a corner knotted?
//
// Seven unit triangles round a corner at the origin of four-dimensional space. Their outer
// corners are unit vectors u0..u6 with each one 60° from the next, and their outer edges trace a
// closed loop of seven great-circle arcs on the unit sphere S³ around the corner. The triangles
// meet only where they share an edge exactly when that loop does not cross itself. A loop on S³
// can be knotted, and S³ minus a point is ordinary space, so the question is one about a knot in
// ordinary space, answered here by its determinant: 1 for an unknotted loop, 3 for a trefoil.
// (In three dimensions the loop lies on an ordinary sphere, where no loop is knotted.)

const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const norm = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((x) => x / l); };
const gauss = (rand) => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
const gvec = (rand, n) => Array.from({ length: n }, () => gauss(rand));

// A random loop of k arcs of 60° on S³: k unit vectors, each at 60° from the next (or null if
// the random walk cannot be closed).
export function randomCorner(rand, k = 7) {
  const U = [[1, 0, 0, 0]];
  for (let i = 0; i < k - 2; i++) {
    const a = U[U.length - 1]; let r = gvec(rand, 4); const ra = dot(r, a); r = norm(r.map((x, j) => x - ra * a[j]));
    U.push(a.map((x, j) => 0.5 * x + Math.sqrt(0.75) * r[j]));
  }
  const a = U[U.length - 1], b = U[0], ab = dot(a, b);
  if (ab < -0.5 + 1e-3 || ab > 1 - 1e-6) return null;
  const alpha = 0.5 / (1 + ab), rad2 = 1 - alpha * alpha * (2 + 2 * ab); if (rad2 <= 1e-9) return null;
  const e2 = norm(b.map((x, j) => x - ab * a[j]));
  let r = gvec(rand, 4); const r1 = dot(r, a); r = r.map((x, j) => x - r1 * a[j]); const r2 = dot(r, e2); r = norm(r.map((x, j) => x - r2 * e2[j]));
  U.push(a.map((x, j) => alpha * (x + b[j]) + Math.sqrt(rad2) * r[j]));
  return U;
}
// How far the corner is from having unit equilateral triangles: the worst error in an angle's cosine.
export const cornerError = (U) => Math.max(...U.map((u, i) => Math.max(Math.abs(dot(u, u) - 1), Math.abs(dot(u, U[(i + 1) % U.length]) - 0.5))));

// The loop as m points per arc on S³.
export function loop(U, m = 24) {
  const out = [], k = U.length;
  for (let i = 0; i < k; i++) {
    const a = U[i], b = U[(i + 1) % k], w = Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
    for (let j = 0; j < m; j++) { const t = j / m, x = Math.sin((1 - t) * w) / Math.sin(w), y = Math.sin(t * w) / Math.sin(w); out.push(a.map((v, q) => x * v + y * b[q])); }
  }
  return out;
}
// The least distance between two arcs of the loop that are not neighbours. Zero would mean two
// triangles of the corner pass through each other.
export function clearance(U, m = 24) {
  const Q = loop(U, m), k = U.length; let best = Infinity;
  for (let i = 0; i < k; i++) for (let j = i + 2; j < k; j++) {
    if (i === 0 && j === k - 1) continue;
    for (let a = 0; a <= m; a++) for (let b = 0; b <= m; b++) {
      const p = Q[(i * m + a) % Q.length], q = Q[(j * m + b) % Q.length]; let d = 0; for (let c = 0; c < 4; c++) d += (p[c] - q[c]) ** 2;
      if (d < best) best = d;
    }
  }
  return Math.sqrt(best);
}
// S³ minus the point `pole`, flattened onto ordinary space.
export function stereo(Q, pole) {
  let v = pole.map((x, i) => x - (i === 3 ? 1 : 0)); const l = Math.sqrt(dot(v, v));
  if (l > 1e-12) { v = v.map((x) => x / l); Q = Q.map((q) => { const d = 2 * dot(q, v); return q.map((x, i) => x - d * v[i]); }); }
  return Q.map((q) => [q[0] / (1 - q[3]), q[1] / (1 - q[3]), q[2] / (1 - q[3])]);
}
function det(M) {
  const n = M.length; let d = 1; M = M.map((r) => r.slice());
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return 0;
    if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; d = -d; }
    d *= M[c][c];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; if (f) for (let q = c; q < n; q++) M[r][q] -= f * M[c][q]; }
  }
  return d;
}
// A closed polygon in ordinary space, looked at along `dir`: its crossings and its knot
// determinant (the size of the colouring matrix with one row and column removed). Returns null if
// the view is too close to degenerate to trust.
export function knotView(P, dir) {
  const n = P.length; dir = norm(dir);
  let a = Math.abs(dir[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  a = norm([dir[1] * a[2] - dir[2] * a[1], dir[2] * a[0] - dir[0] * a[2], dir[0] * a[1] - dir[1] * a[0]]);
  const b = [dir[1] * a[2] - dir[2] * a[1], dir[2] * a[0] - dir[0] * a[2], dir[0] * a[1] - dir[1] * a[0]];
  const X = P.map((p) => [dot(p, a), dot(p, b)]), H = P.map((p) => dot(p, dir)), cr = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const p1 = X[i], p2 = X[(i + 1) % n], q1 = X[j], q2 = X[(j + 1) % n];
    const r = [p2[0] - p1[0], p2[1] - p1[1]], s = [q2[0] - q1[0], q2[1] - q1[1]], den = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(den) < 1e-14) continue;
    const t = ((q1[0] - p1[0]) * s[1] - (q1[1] - p1[1]) * s[0]) / den, u = ((q1[0] - p1[0]) * r[1] - (q1[1] - p1[1]) * r[0]) / den;
    if (t <= -1e-9 || t >= 1 + 1e-9 || u <= -1e-9 || u >= 1 + 1e-9) continue;
    if (Math.min(t, u, 1 - t, 1 - u) < 1e-7) return null;
    const hi = H[i] + t * (H[(i + 1) % n] - H[i]), hj = H[j] + u * (H[(j + 1) % n] - H[j]);
    if (Math.abs(hi - hj) < 1e-9) return null;
    cr.push(hi < hj ? { under: i + t, over: j + u } : { under: j + u, over: i + t });
  }
  const c = cr.length; if (c < 3) return { crossings: c, determinant: 1 };
  cr.sort((x, y) => x.under - y.under);
  const arc = (x) => { let k = 0; while (k < c && cr[k].under < x) k++; return k % c; };     // arcs run from one undercrossing to the next
  const M = Array.from({ length: c }, () => new Array(c).fill(0));
  cr.forEach((x, row) => { M[row][arc(x.over)] += 2; M[row][row] -= 1; M[row][(row + 1) % c] -= 1; });
  return { crossings: c, determinant: Math.round(Math.abs(det(M.slice(1).map((r) => r.slice(1))))) };
}
// The verdict on a corner: its loop flattened from several poles and looked at from several
// sides. Every trustworthy view must agree on the determinant. Also the fewest crossings seen.
export function cornerKnot(U, rand, views = 12) {
  const Q = loop(U), dets = new Set(); let fewest = Infinity, used = 0;
  for (let i = 0; i < views * 4 && used < views; i++) {
    const pole = norm(gvec(rand, 4)); let near = Infinity; for (const q of Q) { let d = 0; for (let c = 0; c < 4; c++) d += (q[c] - pole[c]) ** 2; near = Math.min(near, d); }
    if (near < 0.04) continue;
    const v = knotView(stereo(Q, pole), gvec(rand, 3)); if (!v) continue;
    used++; dets.add(v.determinant); fewest = Math.min(fewest, v.crossings);
  }
  return { determinants: [...dets], determinant: dets.size === 1 ? [...dets][0] : null, fewestCrossings: fewest, views: used };
}
