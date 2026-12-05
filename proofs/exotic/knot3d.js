// knot3d.js — knots as curves in space, for the exotic deck's figures. No DOM.
//
// A knot here is a closed curve in ℝ³ (or ℝ⁴). Look at it from any direction and you get a diagram:
// `diagram()` finds where the shadow crosses itself, which strand is nearer the eye, and writes the
// planar-diagram code that exotic.js's Khovanov engine takes. So the drawing on screen and the code
// the table is computed from are the same object, read off whatever view you have turned to.
//
// The selftest holds each curve's code, read from several views, to the Knot Atlas code in exotic.js
// (same Khovanov homology), and the 4D move to the facts CAD⁴'s "a knot that isn't" demonstrates.

const TAU = 2 * Math.PI;

// ---- curves. Chirality matches exotic.js's KNOTS (its 3₁ is the left-handed trefoil). -------------
// 5₂ and 6₁ are twist knots: m half-twists of two strands (a helix), their ends looped round and
// hooked through each other in a clasp. A spline through those control points makes the curve.
function catmull(C) {
  const n = C.length;
  return (t) => {
    const u = ((t / TAU) % 1 + 1) % 1 * n, k = Math.floor(u), s = u - k;
    const p0 = C[(k - 1 + n) % n], p1 = C[k], p2 = C[(k + 1) % n], p3 = C[(k + 2) % n];
    return [0, 1, 2].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * s + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * s * s + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * s * s * s));
  };
}
export function twistKnot(m, hand = -1, clasp = 1) {
  const C = [], N = 6 * m, strand = (k, ph) => { const y = -1 + (2 * k) / N, th = (Math.PI * m * (y + 1)) / 2 + ph; return [-1 + 0.3 * Math.cos(th), y, hand * 0.3 * Math.sin(th)]; };
  for (let k = 0; k <= N; k++) C.push(strand(k, 0));
  const top = [[-1.3, 1.45, 0], [-0.7, 1.95, 0], [0.5, 1.9, 0], [1.1, 1.2, 0], [1.1, 0.3, clasp * 0.3], [1.0, -0.3, 0], [0.7, -0.32, -clasp * 0.3], [0.35, -0.2, 0], [0.3, 0.6, 0], [0, 1.15, 0], [-0.6, 1.35, 0]];
  C.push(...(Math.cos(Math.PI * m) > 0 ? top.slice().reverse() : top));
  for (let k = N; k >= 0; k--) C.push(strand(k, Math.PI));
  C.push([-1.3, -1.45, 0], [-0.7, -1.95, 0], [0.5, -1.9, 0], [1.5, -1.2, 0], [1.55, 0, 0], [1.4, 0.32, 0], [1.1, 0.33, 0], [0.75, 0.25, 0], [0.7, -0.6, 0], [0.4, -1.15, 0], [-0.6, -1.35, 0]);
  return catmull(C);
}
// every curve centred and scaled to fit the unit ball, so the figures share one frame
function fit(f) {
  let c = [0, 0, 0], r = 0; const S = 720;
  for (let i = 0; i < S; i++) { const p = f((TAU * i) / S); c = c.map((v, k) => v + p[k] / S); }
  for (let i = 0; i < S; i++) { const p = f((TAU * i) / S); r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])); }
  return (t) => { const p = f(t); return [0, 1, 2].map((k) => (p[k] - c[k]) / r); };
}
export const CURVES = {
  unknot: fit((t) => [Math.cos(t), Math.sin(t), 0.25 * Math.sin(2 * t)]),
  '3_1': fit((t) => [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), Math.sin(3 * t)]),
  '4_1': fit((t) => { const r = 2 + Math.cos(2 * t); return [r * Math.cos(3 * t), r * Math.sin(3 * t), Math.sin(4 * t)]; }),
  '5_1': fit((t) => { const r = 2 + Math.cos(5 * t); return [r * Math.cos(2 * t), r * Math.sin(2 * t), Math.sin(5 * t)]; }),
  '5_2': fit(twistKnot(3)),
  '6_1': fit(twistKnot(4)),
};
// a mirror flips z, so each curve is the knot exotic.js's code names (held by the selftest)
export const MIRROR = { unknot: false, '3_1': true, '4_1': false, '5_1': false, '5_2': false, '6_1': false };
// a view showing the fewest crossings, found by a sweep (the selftest checks the count)
export const VIEW = { unknot: [0.5, -0.6], '3_1': [0, -0.48], '4_1': [0, -0.48], '5_1': [0, -0.36], '5_2': [0, 0], '6_1': [0, 0] };

/** M points of the curve, closed (the last joins the first). */
export function sample(id, M = 360) {
  const f = CURVES[id], s = MIRROR[id] ? -1 : 1, out = [];
  for (let i = 0; i < M; i++) { const p = f((TAU * i) / M); out.push([p[0], p[1], s * p[2], p[3] || 0]); }
  return out;
}

/** A curl (Reidemeister I) spliced in at point a of a closed polyline, in its own xy plane: the curve
 *  runs on, loops once beside itself and carries on. sign +1 or −1 picks which strand of the loop's
 *  crossing is on top. Use curlIn() to put it in the plane of a view. */
export function curl(pts, a, sign = 1, size = 0.09, side = 1) {
  const M = pts.length, span = 5, i0 = (a - span + M) % M, i1 = (a + span) % M;
  const p0 = pts[i0], p1 = pts[i1];
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, T = [dx / L, dy / L], N = [-side * T[1], side * T[0]];
  const loop = [], K = 40, A = 1.6 * size;
  for (let k = 1; k < K; k++) {
    const s = k / K, ang = TAU * s;
    const x = s * L + A * Math.sin(ang), y = size * (1 - Math.cos(ang));
    const z = p0[2] + (p1[2] - p0[2]) * s + sign * 0.06 * Math.sin(Math.PI * (2 * s - 1));
    loop.push([p0[0] + T[0] * x + N[0] * y, p0[1] + T[1] * x + N[1] * y, z, 0]);
  }
  const out = [];
  for (let i = 0; i < M; i++) {
    const inSpan = i0 < i1 ? i > i0 && i < i1 : i > i0 || i < i1;
    if (!inSpan) out.push(pts[i]);
    if (i === i0) out.push(...loop);
  }
  return out;
}
/** The inverse of view(): from screen coordinates back to the model's. */
export function unview(pts, yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return pts.map(([x1, y2, z2, w = 0]) => { const y = cp * y2 + sp * z2, z1 = -sp * y2 + cp * z2; return [cy * x1 - sy * z1, y, sy * x1 + cy * z1, w]; });
}
/** A curl flat to the view, where it shows as exactly one new crossing: spots are tried from the
 *  roomiest down, on either side of the strand. */
export function curlIn(pts, yaw, pitch, sign = 1) {
  const V = view(pts, yaw, pitch), n = diagram(V).crossings.length, M = V.length;
  const room = [];
  for (let a = 0; a < M; a += 6) { let d = Infinity; for (let b = 0; b < M; b++) { const g = Math.min(Math.abs(a - b), M - Math.abs(a - b)); if (g < M / 12) continue; d = Math.min(d, Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1])); } room.push([d, a]); }
  room.sort((p, q) => q[0] - p[0]);
  for (const [, a] of room.slice(0, 12)) for (const side of [1, -1]) {
    const C = curl(V, a, sign, 0.09, side);
    if (diagram(C).crossings.length === n + 1) return unview(C, yaw, pitch);
  }
  return unview(curl(V, room[0][1], sign), yaw, pitch);
}
/** The point where a curl has most room: farthest, in the shadow, from every other part of the curve. */
export function roomiest(pts) {
  const M = pts.length; let best = 0, bd = -1;
  for (let a = 0; a < M; a += 4) {
    let d = Infinity;
    for (let b = 0; b < M; b++) { const gap = Math.min(Math.abs(a - b), M - Math.abs(a - b)); if (gap < M / 12) continue; d = Math.min(d, Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1])); }
    if (d > bd) { bd = d; best = a; }
  }
  return best;
}

// ---- views ----------------------------------------------------------------------------------------
/** Turn by yaw (about the vertical) then pitch (about the horizontal). Returns [x right, y up, z toward the eye, w]. */
export function view(pts, yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return pts.map(([x, y, z, w = 0]) => { const x1 = cy * x + sy * z, z1 = -sy * x + cy * z; return [x1, cp * y - sp * z1, sp * y + cp * z1, w]; });
}

// ---- the diagram: crossings and the planar-diagram code -------------------------------------------
function hit(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-14) return null;
  const qx = c[0] - a[0], qy = c[1] - a[1], t = (qx * s[1] - qy * s[0]) / den, u = (qx * r[1] - qy * r[0]) / den;
  return t >= 0 && t < 1 && u >= 0 && u < 1 ? [t, u] : null;
}
/** Read a diagram off a viewed closed polyline (z toward the eye).
 *  crossings: [{ x, y, over: [seg, t], under: [seg, t], du, do, gap, legs, pd: [i, j, k, l] }]; pd: the code;
 *  pos: the 2n passes through crossings, in order along the curve (edge m ends at pass m mod 2n). */
export function diagram(P) {
  const M = P.length, X = [];
  // bucket segments on a grid so long curves stay fast
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const G = 24, cw = (x1 - x0) / G || 1, ch = (y1 - y0) / G || 1, grid = new Map();
  const cell = (x, y) => [Math.min(G - 1, Math.floor((x - x0) / cw)), Math.min(G - 1, Math.floor((y - y0) / ch))];
  for (let i = 0; i < M; i++) {
    const a = P[i], b = P[(i + 1) % M], [ax, ay] = cell(Math.min(a[0], b[0]), Math.min(a[1], b[1])), [bx, by] = cell(Math.max(a[0], b[0]), Math.max(a[1], b[1]));
    for (let gx = ax; gx <= bx; gx++) for (let gy = ay; gy <= by; gy++) { const k = gx * G + gy; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
  }
  const seen = new Set();
  const at = (s, t) => { const a = P[s], b = P[(s + 1) % M]; return a.map((v, k) => v + (b[k] - v) * t); };
  const dir = (s) => { const a = P[s], b = P[(s + 1) % M], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  for (const segs of grid.values()) for (let p = 0; p < segs.length; p++) for (let q = p + 1; q < segs.length; q++) {
    let i = segs[p], j = segs[q]; if (i > j) [i, j] = [j, i];
    if (j - i < 2 || (i === 0 && j === M - 1)) continue;
    const key = i * M + j; if (seen.has(key)) continue; seen.add(key);
    const h = hit(P[i], P[(i + 1) % M], P[j], P[(j + 1) % M]); if (!h) continue;
    const A = at(i, h[0]), B = at(j, h[1]), aOver = A[2] > B[2];
    X.push({ x: A[0], y: A[1], over: aOver ? [i, h[0]] : [j, h[1]], under: aOver ? [j, h[1]] : [i, h[0]], do: dir(aOver ? i : j), du: dir(aOver ? j : i), gap: Math.abs(A[2] - B[2]) });
  }
  const n = X.length;
  if (!n) return { crossings: [], pd: [], pos: [] };
  const ev = [];
  X.forEach((c, ci) => { ev.push({ s: c.over[0] + c.over[1], ci, over: true }); ev.push({ s: c.under[0] + c.under[1], ci, over: false }); });
  ev.sort((a, b) => a.s - b.s);
  const N = 2 * n, inE = (e) => (e === 0 ? N : e), outE = (e) => e + 1;
  const idx = X.map(() => ({}));
  ev.forEach((e, k) => { idx[e.ci][e.over ? 'o' : 'u'] = k; });
  const ang = (v) => Math.atan2(v[1], v[0]);
  X.forEach((c, ci) => {
    const u = idx[ci].u, o = idx[ci].o;
    // the four legs counterclockwise from the incoming under-strand: that order is the code
    const legs = [
      { e: inE(u), head: true, a: ang([-c.du[0], -c.du[1]]) }, { e: outE(u), head: false, a: ang(c.du) },
      { e: inE(o), head: true, a: ang([-c.do[0], -c.do[1]]) }, { e: outE(o), head: false, a: ang(c.do) },
    ];
    const base = legs[0].a, rel = (a) => ((a - base) % TAU + TAU) % TAU;
    legs.sort((p, q) => rel(p.a) - rel(q.a));
    c.legs = legs; c.pd = legs.map((l) => l.e);
  });
  return { crossings: X, pd: X.map((c) => c.pd), pos: ev };
}

// ---- smoothings: the circles of one corner of the cube of resolutions -----------------------------
/** Cut a small gap round each crossing and rejoin the ends the way bit c of `state` says (0: the
 *  0-smoothing, joining the code's edges (i, j) and (k, l); 1: (i, l) and (j, k)), so the picture is
 *  exactly the resolution exotic.js counts. Returns { edges: m → [[x, y]…], bridges, comp: edge → circle, count }. */
export function smoothing(P, D, state, gap = 0.07) {
  const M = P.length, n = D.crossings.length;
  if (!n) return { edges: { 0: [...P, P[0]].map((p) => [p[0], p[1]]) }, bridges: [], comp: { 0: 0 }, count: 1 };
  const N = 2 * n;
  const sAt = (s) => { const i = Math.floor(s) % M, t = s - Math.floor(s), a = P[i], b = P[(i + 1) % M]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const segLen = []; for (let i = 0; i < M; i++) { const a = P[i], b = P[(i + 1) % M]; segLen.push(Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9); }
  const step = (s, d) => { // move arc length d along the shadow from parameter s (d may be negative)
    let i = Math.floor(s), t = s - i; i = ((i % M) + M) % M;
    if (d >= 0) { let left = segLen[i] * (1 - t); while (d > left) { d -= left; i = (i + 1) % M; t = 0; left = segLen[i]; } return i + t + d / segLen[i]; }
    d = -d; let left = segLen[i] * t; while (d > left) { d -= left; i = (i - 1 + M) % M; t = 1; left = segLen[i]; } return i + t - d / segLen[i];
  };
  // each edge: the polyline from one pass to the next, trimmed by `gap` at both ends
  const edges = {};
  for (let m = 1; m <= N; m++) {
    const a = D.pos[m - 1].s, b = D.pos[m % N].s;
    const s0 = step(a, gap), s1 = step(b, -gap);
    let span = s1 - s0; if (span <= 0) span += M;
    const pts = [], K = Math.max(2, Math.ceil(span * 1.5));
    for (let k = 0; k <= K; k++) pts.push(sAt(((s0 + (span * k) / K) % M + M) % M));
    edges[m] = pts;
  }
  // at each crossing, bridge the trimmed ends its smoothing pairs (legs are counterclockwise from the
  // incoming under-strand, so legs 0–1 and 2–3 are the 0-smoothing, 0–3 and 1–2 the 1-smoothing)
  const parent = Array.from({ length: N + 1 }, (_, x) => x), find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  const end = (leg) => (leg.head ? edges[leg.e].at(-1) : edges[leg.e][0]);
  const bridges = [];
  D.crossings.forEach((c, ci) => {
    const L = c.legs, pairs = (state >> ci) & 1 ? [[0, 3], [1, 2]] : [[0, 1], [2, 3]];
    for (const [p, q] of pairs) { parent[find(L[p].e)] = find(L[q].e); bridges.push({ e: L[p].e, a: end(L[p]), b: end(L[q]), c: [c.x, c.y] }); }
  });
  const comp = {}, roots = new Map();
  for (let e = 1; e <= N; e++) { const r = find(e); if (!roots.has(r)) roots.set(r, roots.size); comp[e] = roots.get(r); }
  for (const b of bridges) b.comp = comp[b.e];
  return { edges, bridges, comp, count: roots.size };
}

// ---- the 4D move: lift one strand of a crossing into w, carry it through, set it down ------------
/** The crossing CAD⁴ moves: of the default view's crossings, the one whose strands are closest in
 *  height. t: the upper strand's parameter, tu: the lower's. */
export function moveSite(id = '3_1', M = 720) {
  const P = view(sample(id, M), ...VIEW[id]), D = diagram(P);
  let best = null;
  for (const c of D.crossings) if (!best || c.gap < best.gap) best = c;
  return { t: (TAU * (best.over[0] + best.over[1])) / M, tu: (TAU * (best.under[0] + best.under[1])) / M, view: VIEW[id] };
}
/** The curve mid-move, in model coordinates [x, y, z, w]. lift ∈ [0, 1] raises the strand near t into w
 *  (up to H); push ∈ [0, 1] carries it, along the view's line of sight, to the far side of the strand
 *  beneath. */
export function moved(id, site, lift, push, M = 360, H = 0.5) {
  const base = sample(id, M), V = view(base, ...site.view);
  const pt = (t) => view([(() => { const f = CURVES[id], p = f(t); return [p[0], p[1], (MIRROR[id] ? -1 : 1) * p[2]]; })()], ...site.view)[0];
  const zo = pt(site.t)[2], zu = pt(site.tu)[2], dz = 2 * (zu - zo); // reflect the upper strand's depth through the lower's
  const out = V.map((p, i) => {
    const t = (TAU * i) / M; let d = t - site.t; d = Math.atan2(Math.sin(d), Math.cos(d));
    const g = Math.exp(-((d / 0.42) ** 2));
    return [p[0], p[1], p[2] + g * push * dz, g * lift * H];
  });
  return unview(out, ...site.view);
}
/** Closest approach, in 4D, between the moving strand (within ±0.8 of its crossing) and the rest of the curve. */
export function clearance(P, site, M = P.length) {
  let d = Infinity;
  const near = (i) => { let x = (TAU * i) / M - site.t; x = Math.atan2(Math.sin(x), Math.cos(x)); return Math.abs(x) < 0.8; };
  for (let i = 0; i < M; i++) if (near(i)) for (let j = 0; j < M; j++) {
    if (near(j)) continue;
    let gap = Math.abs(i - j); gap = Math.min(gap, M - gap); if (gap < M / 10) continue;
    const a = P[i], b = P[j]; d = Math.min(d, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]));
  }
  return d;
}
