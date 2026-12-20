// The sheet on 24 circles, rebuilt from data.js at any start angle. No drawing here: main.js draws it and
// ../seven.selftest.mjs measures it.
//
// The base is a periodic seven-around surface in R^4 with 24 corners per period. Each of the 24 carries a closed loop
// D_a: circle -> R^4. A corner v of the never-rejoining sheet lies over a base corner a = cls[v] and has an angle t(v);
// it sits at   base(v) + eps t(v) w + D_a(t(v)).   Along an edge of the sheet the angle is carried by a fixed 2 x 2
// matrix of determinant 1, acting on directions in the plane: t(child) = turn(M, t(parent)). The matrices multiply to
// the identity round every triangle, so t does not depend on the path, and the loops were solved for (lab/circle.py)
// so that every edge has length 1 at every angle.
//
// Every matrix sends t + pi to turn(t) + pi and the loops have period pi, so adding pi to the start angle moves the
// whole sheet by eps pi along w and changes nothing else: the family of sheets is a circle.

export function turn(m, o, t) {                       // the angle of M (cos t, sin t), continuous in t; m holds 2 x 2 matrices, o is the offset
  const c = Math.cos(t), s = Math.sin(t), x = m[o] * c + m[o + 1] * s, y = m[o + 2] * c + m[o + 3] * s;
  return t + Math.atan2(c * y - s * x, c * x + s * y);
}

export function makeSheet(D) {
  const V = D.par.length, nc = D.nc, K = D.K, W = 2 * K + 1, q = D.q, eps = D.eps, r2 = Math.SQRT1_2;
  const par = Int32Array.from(D.par), cls = Uint8Array.from(D.cls), T = Uint32Array.from(D.T), C = Float64Array.from(D.C);
  const M = new Float64Array(nc * nc * 4);
  for (const [a, b, ...m] of D.M) M.set(m, (a * nc + b) * 4);
  // where each corner sits on the base surface: L P + u
  const base = new Float64Array(V * 4);
  for (let v = 0; v < V; v++) for (let d = 0; d < 4; d++)
    base[v * 4 + d] = (D.L[d * 3] * D.P[v * 3] + D.L[d * 3 + 1] * D.P[v * 3 + 1] + D.L[d * 3 + 2] * D.P[v * 3 + 2]) * r2 + D.u[cls[v] * 4 + d];
  // edges in order of the layer they first appear in (triangles are sorted by layer), and how many each layer count has
  const seen = new Map(), E = [], edgeCount = [];
  let li = 0;
  for (let i = 0; i < T.length; i += 3) {
    while (li < D.triangles.length && i >= 3 * D.triangles[li]) { edgeCount.push(E.length / 2); li++; }
    for (let k = 0; k < 3; k++) {
      const a = T[i + k], b = T[i + (k + 1) % 3], key = a < b ? a * V + b : b * V + a;
      if (!seen.has(key)) { seen.set(key, 1); E.push(a, b); }
    }
  }
  edgeCount.push(E.length / 2);
  const edges = Uint32Array.from(E);
  // corners over one point of the base surface (same lattice point): they share a loop
  const groupOf = new Int32Array(V), groups = [], gkey = new Map();
  for (let v = 0; v < V; v++) {
    const k = D.P[v * 3] + "," + D.P[v * 3 + 1] + "," + D.P[v * 3 + 2];
    if (!gkey.has(k)) { gkey.set(k, groups.length); groups.push(v); }
    groupOf[v] = gkey.get(k);
  }

  const t = new Float64Array(V), x = new Float64Array(V * 4);
  // the loop of base corner a at angle th, added to out[o..o+3] (k times)
  function loop(a, th, out, o, k = 1) {
    const c1 = Math.cos(q * th), s1 = Math.sin(q * th), r = a * 4 * W;
    let c = 1, s = 0, d0 = C[r], d1 = C[r + W], d2 = C[r + 2 * W], d3 = C[r + 3 * W];
    for (let j = 1; j <= K; j++) {
      const cn = c * c1 - s * s1; s = s * c1 + c * s1; c = cn;
      d0 += C[r + j] * c + C[r + K + j] * s; d1 += C[r + W + j] * c + C[r + W + K + j] * s;
      d2 += C[r + 2 * W + j] * c + C[r + 2 * W + K + j] * s; d3 += C[r + 3 * W + j] * c + C[r + 3 * W + K + j] * s;
    }
    out[o] += k * d0; out[o + 1] += k * d1; out[o + 2] += k * d2; out[o + 3] += k * d3;
  }
  // angles and positions of the first nv corners for start angle th0.
  //   correct: add the loops (without them the edges are off 1 by a few per cent)
  //   hold:    take the mean rise eps th0 off w, so a full turn (th0 + pi) brings the sheet back exactly
  function build(th0, { nv = V, correct = true, hold = true } = {}) {
    t[0] = th0;
    for (let v = 1; v < nv; v++) t[v] = turn(M, (cls[par[v]] * nc + cls[v]) * 4, t[par[v]]);
    for (let v = 0; v < nv; v++) {
      const o = v * 4; x[o] = base[o]; x[o + 1] = base[o + 1]; x[o + 2] = base[o + 2]; x[o + 3] = base[o + 3] + eps * t[v];
      if (correct) loop(cls[v], t[v], x, o);
    }
    if (hold) for (let v = 0; v < nv; v++) x[v * 4 + 3] -= eps * th0;
    return x;
  }
  // shortest and longest edge among the first ne edges
  function lengths(ne = edges.length / 2) {
    let lo = Infinity, hi = 0;
    for (let i = 0; i < ne; i++) {
      const a = edges[2 * i] * 4, b = edges[2 * i + 1] * 4, l = Math.hypot(x[a] - x[b], x[a + 1] - x[b + 1], x[a + 2] - x[b + 2], x[a + 3] - x[b + 3]);
      if (l < lo) lo = l; if (l > hi) hi = l;
    }
    return [lo, hi];
  }
  // the closest two corners that lie over one point of the base surface, among the first nv: [distance, difference of angle].
  // Storeys over one place are in order of angle; when two angles meet, the two corners are the same point.
  const byGroup = groups.map(() => []);
  for (let v = 0; v < V; v++) byGroup[groupOf[v]].push(v);
  function closest(nv = V) {
    let best = Infinity, dt = Infinity; const l = [];
    for (const g of byGroup) {
      l.length = 0; for (const v of g) { if (v >= nv) break; l.push(v); }
      if (l.length < 2) continue;
      l.sort((a, b) => t[a] - t[b]);
      for (let i = 1; i < l.length; i++) {
        const a = l[i] * 4, b = l[i - 1] * 4, d = Math.hypot(x[a] - x[b], x[a + 1] - x[b + 1], x[a + 2] - x[b + 2], x[a + 3] - x[b + 3]);
        if (d < best) { best = d; dt = t[l[i]] - t[l[i - 1]]; }
      }
    }
    return [best, dt];
  }
  return { V, nc, K, q, eps, par, cls, T, edges, edgeCount, base, groupOf, groups, t, x, M, closest, lattice: D.lattice || null, turn: (a, b, th) => turn(M, (a * nc + b) * 4, th), loop, build, lengths,
    triangles: D.triangles, corners: D.corners, layers: D.layers };
}
