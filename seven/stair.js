// The staircase sheet as the main page shows it: the periodic floor plan, the storeys over it, and ribbons cut from the
// endless sheet round one tunnel. No drawing here: page.js draws it and seven.selftest.mjs measures it.
//
// The sheet (circle/sheet.js) puts a corner at   base + eps t w + D_a(t),   where base is a corner of a surface B that
// repeats in three directions (24 corners to a repeat, every one on the D4 lattice, on two levels of w), t is an angle
// carried along edges by fixed 2 x 2 matrices, and D_a is a small loop. The formula does not stop at the eight layers
// in the data file: any walk on B can be followed, so a ribbon round a tunnel can be drawn for as many laps as wanted.
import { makeSheet } from './circle/sheet.js';

export function makeStair(D, th0 = 0.3) {
  const S = makeSheet(D), x = S.build(th0), V = S.V, nc = S.nc, P = D.P, r2 = Math.SQRT1_2;
  // ---- the floor plan: round each of the 24 base corners, its seven neighbours in order, as [class, period step]
  const next = Array.from({ length: V }, () => new Map());
  for (let i = 0; i < S.T.length; i += 3) for (let k = 0; k < 3; k++) next[S.T[i + k]].set(S.T[i + (k + 1) % 3], S.T[i + (k + 2) % 3]);
  const star = Array(nc).fill(null), home = new Int32Array(nc).fill(-1);
  for (let v = 0; v < V; v++) {
    const a = S.cls[v]; if (star[a] || next[v].size !== 7) continue;
    const ring = []; let b = next[v].keys().next().value;
    for (let j = 0; j < 7; j++) { ring.push(b); b = next[v].get(b); }
    if (b !== ring[0]) continue;
    star[a] = ring.map((u) => ({ b: S.cls[u], d: [P[u * 3] - P[v * 3], P[u * 3 + 1] - P[v * 3 + 1], P[u * 3 + 2] - P[v * 3 + 2]] }));
    home[a] = v;                                                    // the first finished corner of the sheet over this base corner
  }
  // where base corner a, moved by p periods, sits: four numbers
  const at = (a, p) => [0, 1, 2, 3].map((d) => (D.L[d * 3] * p[0] + D.L[d * 3 + 1] * p[1] + D.L[d * 3 + 2] * p[2]) * r2 + D.u[a * 4 + d]);
  const level = (a) => D.u[a * 4 + 3];
  // the 56 triangles of one repeat, each from the star of its lowest-numbered corner. Corners are [class, P], with P the
  // whole-number coordinates the data file uses for places (not periods)
  const cell = [];
  for (let a = 0; a < nc; a++) for (let j = 0; j < 7; j++) {
    const s = star[a][j], t = star[a][(j + 1) % 7], o = [0, 1, 2].map((c) => P[home[a] * 3 + c]);
    if (s.b > a && t.b > a) cell.push([[a, o], [s.b, o.map((q, c) => q + s.d[c])], [t.b, o.map((q, c) => q + t.d[c])]]);
  }
  // the three periods in those coordinates: solve L p = period
  const periods = (() => {
    const L = D.L, det = L[0] * (L[4] * L[8] - L[5] * L[7]) - L[1] * (L[3] * L[8] - L[5] * L[6]) + L[2] * (L[3] * L[7] - L[4] * L[6]);
    const inv = [L[4] * L[8] - L[5] * L[7], L[2] * L[7] - L[1] * L[8], L[1] * L[5] - L[2] * L[4], L[5] * L[6] - L[3] * L[8], L[0] * L[8] - L[2] * L[6], L[2] * L[3] - L[0] * L[5], L[3] * L[7] - L[4] * L[6], L[1] * L[6] - L[0] * L[7], L[0] * L[4] - L[1] * L[3]].map((q) => q / det);
    return [0, 1, 2].map((i) => [0, 1, 2].map((r) => Math.round(inv[r * 3] * D.lattice.p[i * 4] + inv[r * 3 + 1] * D.lattice.p[i * 4 + 1] + inv[r * 3 + 2] * D.lattice.p[i * 4 + 2])));
  })();
  // every triangle of B with all its corners within r of the point c along each of the three directions drawn (a cube)
  function block(r, c = [0, 0, 0]) {
    const out = [], n = Math.ceil(r / 1.2) + 2;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
      const sh = [0, 1, 2].map((q) => i * periods[0][q] + j * periods[1][q] + k * periods[2][q]);
      for (const tri of cell) {
        const q = tri.map(([a, d]) => at(a, [d[0] + sh[0], d[1] + sh[1], d[2] + sh[2]]));
        if (q.every((v) => [0, 1, 2].every((e) => Math.abs(v[e] - c[e]) <= r))) out.push(q);
      }
    }
    return out;
  }
  // ---- the storeys: how many corners of the first n layers lie over each place, and the worst edge
  const copies = [], off = [], count = new Int32Array(S.groups.length);
  for (let n = 0, v = 0; n < S.layers; n++) {
    for (; v < S.corners[n]; v++) count[S.groupOf[v]]++;
    copies.push(Int32Array.from(count));
    const [lo, hi] = S.lengths(S.edgeCount[n]); off.push(Math.max(1 - lo, hi - 1));
  }
  const most = copies.map((c) => c.reduce((m, q) => Math.max(m, q), 0));
  // ---- loops: closed walks of six edges on B that come back to the same place and are not the rim of a patch, one of
  // each up to the periods. The test is the product of the matrices round the walk: the identity for a rim, anything
  // else for a tunnel. (The periods are 4 along each of the data file's three place coordinates.)
  const Mof = (a, b) => { const o = (a * nc + b) * 4; return [S.M[o], S.M[o + 1], S.M[o + 2], S.M[o + 3]]; };
  const mul = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  function loops(len = 6) {
    const out = [], seen = new Set();
    for (let a0 = 0; a0 < nc; a0++) {
      const path = [];
      (function walk(a, p, M) {
        if (path.length && a === a0 && !p[0] && !p[1] && !p[2]) {
          const trace = Math.abs(M[0] + M[3]); if (Math.abs(trace - 2) < 1e-6) return;
          // one name for the loop whichever corner it was started from and whichever period it lies in: put each
          // corner in turn in the home repeat, and take the first name in dictionary order
          const abs = path.map(([c, q]) => [c, q.map((e, i) => e + P[home[a0] * 3 + i])]);
          const key = abs.map(([, o]) => { const sh = o.map((e) => Math.floor(e / 4) * 4); return abs.map(([c, q]) => c + ':' + q.map((e, i) => e - sh[i])).sort().join('|'); }).sort()[0];
          if (!seen.has(key)) { seen.add(key); out.push({ corners: path.map(([c, q]) => [c, q.slice()]), trace }); }
          return;
        }
        if (path.length >= len) return;
        const before = path.length ? path[path.length - 1] : null;
        path.push([a, p]);
        for (const s of star[a]) {
          const q = [p[0] + s.d[0], p[1] + s.d[1], p[2] + s.d[2]];
          if (before && s.b === before[0] && q[0] === before[1][0] && q[1] === before[1][1] && q[2] === before[1][2]) continue;
          walk(s.b, q, mul(Mof(a, s.b), M));
        }
        path.pop();
      })(a0, [0, 0, 0], [1, 0, 0, 1]);
    }
    return out;
  }
  // ---- a ribbon: the triangles round the corners of a loop (all of them, or those on one side of it), followed for `back` laps one way and `fwd` the other,
  // starting on the sheet's own corner over the loop's first corner. Returns corners (4 numbers each, the mean rise
  // held as in sheet.js), the height of each above its place on B, its lap, triangles as triples of corner numbers, the
  // walk itself as corner numbers, and the steps from each lap to the next (`rise`, `turn`).
  function ribbon(loop, back, fwd, side = 0) {
    const m = loop.corners.length, v0 = home[loop.corners[0][0]], shift = [0, 1, 2].map((c) => P[v0 * 3 + c] - loop.corners[0][1][c]);
    const pts = [], h = [], lap = [], tris = [], path = [], id = new Map();
    const corner = (a, p, t, l) => {
      const key = a + ':' + p + ':' + Math.round(t * 1e7);            // two corners over one place are told apart by their angle
      if (id.has(key)) return id.get(key);
      const q = at(a, [p[0] + shift[0], p[1] + shift[1], p[2] + shift[2]]), base = q[3];
      q[3] += S.eps * (t - th0); S.loop(a, t, q, 0);
      id.set(key, pts.length); pts.push(q); h.push(q[3] - base); lap.push(l);
      return pts.length - 1;
    };
    const ts = new Map([[0, S.t[v0]]]);
    for (let i = 1; i <= fwd * m; i++) ts.set(i, S.turn(loop.corners[(i - 1) % m][0], loop.corners[i % m][0], ts.get(i - 1)));
    for (let i = -1; i >= -back * m; i--) ts.set(i, S.turn(loop.corners[((i + 1) % m + m) % m][0], loop.corners[(i % m + m) % m][0], ts.get(i + 1)));
    for (let i = -back * m; i <= fwd * m; i++) {
      const k = (i % m + m) % m, [a, p] = loop.corners[k], t = ts.get(i), l = Math.floor(i / m), me = corner(a, p, t, l);
      const ring = star[a].map((s) => corner(s.b, [p[0] + s.d[0], p[1] + s.d[1], p[2] + s.d[2]], S.turn(a, s.b, t), l));
      const prev = i > -back * m ? corner(loop.corners[((i - 1) % m + m) % m][0], loop.corners[((i - 1) % m + m) % m][1], ts.get(i - 1), l) : -1;
      path.push(me);
      // side 1 or 2 keeps only the triangles on one side of the walk: from the way on round to the way back, or the rest
      const find = (q) => star[a].findIndex((s) => s.b === q[0] && s.d.every((e, c) => e === q[1][c] - p[c]));
      const jn = find(loop.corners[(k + 1) % m]), jp = find(loop.corners[(k + m - 1) % m]), left = (j) => ((j - jn) % 7 + 7) % 7 < ((jp - jn) % 7 + 7) % 7;
      for (let j = 0; j < 7; j++) {
        const b = ring[j], c = ring[(j + 1) % 7];
        if (b !== prev && c !== prev && (side === 0 || left(j) === (side === 1))) tris.push([me, b, c]);
      }
    }
    // from each return to the walk's first corner to the next: `rise` is the step in the fourth coordinate itself (the
    // angle's share and the correction's), `turn` is eps times the step of the angle alone, which is what the walk's matrix governs
    const rise = [], turn = [];
    for (let l = -back; l < fwd; l++) {
      rise.push(pts[path[(l + 1 + back) * m]][3] - pts[path[(l + back) * m]][3]);
      turn.push(S.eps * (ts.get((l + 1) * m) - ts.get(l * m)));
    }
    return { pts, h, lap, tris, path, rise, turn };
  }
  return { S, x, star, home, at, level, cell, periods, block, copies, most, off, loops, ribbon };
}
