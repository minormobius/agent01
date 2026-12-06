// four.js — the recipe's pieces as real shapes in four-space, cut by a 3D slice. No DOM.
//
// Coordinates are (x, y, z, w): x, y, z are the drawn 3-space and w is ana/kata. `scene(t, w0)` returns
// what the slice w = w0 contains at assembly time t ∈ [0, 1], as 3D polylines and triangles with a
// colour key. Every piece is an honest embedding in ℝ⁴ of the paper's piece (recipe.js transcribes
// the paper; this file only gives the pieces positions):
//
//   the core O     fiber × base: the fiber (a disc with holes p, q, y) lies in x, z; the base (a pair of
//                  pants: a disc with holes B and C) lies in y, w. Over each base point the holes sit where
//                  recipe.js's braid puts them, so going round B half-twists p, q and round C fully twists
//                  q, y. A slice w = w0 cuts the base in vertical intervals, so it shows a stack of fibers:
//                  a solid with three tunnels that turn as you go up, broken where the slice meets B or C.
//   knot bars      S¹ × H(K), H(K) a ball minus two parallel strands of a long knot: H(K) spun round a
//                  plane, (a, b, c) → (a, b, ρ cos φ, ρ sin φ) with ρ = r₀ + c. A slice cuts every circle
//                  of the spin twice, so a bar shows up as two copies.
//   handle bar     S¹ × (Σ₁,₁ × I): a thickened punctured torus (a solid figure eight), spun the same way.
//   cable bar      (cable seam) × I: the mapping torus of a half-turn of a disc with two holes, which is a
//                  solid torus with one tunnel winding twice round it, times an interval of w.
//   caps           T² × D²: points within an ellipse of a torus T² in 3-space, counting w: a slice shows
//                  a torus shell whose thickness shrinks to nothing at the disc's edge.
//
// What is NOT honest, and the page says so: the pieces are placed side by side, not glued. X itself is a
// closed 4-manifold and cannot sit inside ℝ⁴ at all (no more than a sphere fits flat in a plane), so the
// docking shows which seams meet by colour, and the final relaxing onto a round ball is schematic.
import * as R from './recipe.js';
import { sample } from './knot3d.js';

const TAU = 2 * Math.PI;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const seg = (t, a, b) => ease((t - a) / (b - a));

// ---- the core ------------------------------------------------------------------------------------------
export const FK = 0.36;            // fiber scale: the paper's fiber coordinates → x, z
export const YS = 0.9;             // base y → drawn y
export const HOLE = 0.2;           // the fiber holes' radius, fiber units
export const BASE = { B: [-0.5, 0], C: [0.5, 0], r: 0.2 }; // base holes in (y, w); the base disc has radius 1
const S0 = (75 * Math.PI) / 180;   // half-width of the sector round each base hole where the braid rests
const lapFrac = (a) => Math.min(1, Math.max(0, (a - S0) / (TAU - 2 * S0)));
const mod = (a) => ((a % TAU) + TAU) % TAU;

/** How far round the braid the fiber over base point (by, bw) is: { loop: 'B'|'C', t }. Left of the
 *  middle the angle round B counts (from the direction of the middle), right of it the angle round C;
 *  near the middle both are at rest, so the two halves meet continuously. */
export function lapAt(by, bw) {
  if (by < 0) return { loop: 'B', t: lapFrac(mod(Math.atan2(bw, by - BASE.B[0]))) };
  return { loop: 'C', t: lapFrac(mod(Math.atan2(-bw, -(by - BASE.C[0])))) };
}
/** The holes of the fiber over (by, bw), in fiber units: { p, q, y } (labels as recipe.js has them). */
export function holesOver(by, bw) { const { loop, t } = lapAt(by, bw); return R.holesAt(loop, t); }

/** Where the slice w = w0 cuts the base: intervals [y1, y2] with what bounds each end
 *  ('A' the outer circle, 'B' or 'C' a hole). */
export function baseSlice(w0) {
  if (Math.abs(w0) >= 1) return [];
  const Y = Math.sqrt(1 - w0 * w0);
  let cuts = [[-Y, 'A']];
  for (const k of ['B', 'C']) if (Math.abs(w0) < BASE.r) { const h = Math.sqrt(BASE.r ** 2 - w0 ** 2); cuts.push([BASE[k][0] - h, k], [BASE[k][0] + h, k]); }
  cuts.push([Y, 'A']);
  const out = [];
  for (let i = 0; i + 1 < cuts.length; i += 2) if (cuts[i + 1][0] > cuts[i][0] + 1e-9) out.push({ y1: cuts[i][0], end1: cuts[i][1], y2: cuts[i + 1][0], end2: cuts[i + 1][1] });
  return out;
}

const circ = (c, r, n = 20) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((TAU * i) / n), c[1] + r * Math.sin((TAU * i) / n)]);
const ell = (c, a, b, rot, n = 32) => Array.from({ length: n }, (_, i) => { const u = (TAU * i) / n, x = a * Math.cos(u), z = b * Math.sin(u); return [c[0] + x * Math.cos(rot) - z * Math.sin(rot), c[1] + x * Math.sin(rot) + z * Math.cos(rot)]; });
const at = (f, by) => [f[0] * FK, by * YS, f[1] * FK];
// a flat region bounded by a closed loop (fiber units), as a fan of triangles from its centre
const fan = (loop, c, by) => loop.map((p, i) => [at(c, by), at(p, by), at(loop[(i + 1) % loop.length], by)]);

/** The rotating disc of the twist at B or C (the paper's figure: solid ellipse round p, q; dashed
 *  round q, y), as it sits in the fiber over a point where the lap is t. */
export function rotatingDisc(loop, t) {
  const H = R.holesAt(loop, t), [a, b] = loop === 'B' ? ['p', 'q'] : ['q', 'y'];
  const c = [(H[a][0] + H[b][0]) / 2, (H[a][1] + H[b][1]) / 2], rot = Math.atan2(H[b][1] - H[a][1], H[b][0] - H[a][0]);
  return { c, a: 0.89, b: loop === 'B' ? 0.56 : 0.67, rot };
}

/** The core's slice: walls, tunnels, ends and rims. Seams and slots are named as in recipe.js. */
export function coreSlice(w0) {
  const out = [], NU = 30;
  const outer = ell([0, 0], R.OUTER[0], R.OUTER[1], 0, NU);
  for (const iv of baseSlice(w0)) {
    const n = Math.max(3, Math.round(((iv.y2 - iv.y1) / 2) * 26)), ys = Array.from({ length: n + 1 }, (_, i) => iv.y1 + ((iv.y2 - iv.y1) * i) / n);
    // seam 2: the outer wall (the hole z, carried along)
    const tris = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < NU; j++) {
      const a = at(outer[j], ys[i]), b = at(outer[(j + 1) % NU], ys[i]), c = at(outer[(j + 1) % NU], ys[i + 1]), d = at(outer[j], ys[i + 1]);
      tris.push([a, b, c], [a, c, d]);
    }
    out.push({ kind: 'tris', tris, key: 'seam2', alpha: 0.28 });
    // seams 0 and 1: the tunnels left by the holes, followed continuously up the stack
    const H0 = holesOver(ys[0], w0), track = { p: [H0.p], q: [H0.q], y: [H0.y] };
    for (let i = 1; i <= n; i++) {
      const H = holesOver(ys[i], w0), pts = [H.p, H.q, H.y], used = new Set();
      for (const k of ['y', 'p', 'q']) {
        const last = track[k][track[k].length - 1];
        let best = -1, bd = Infinity;
        pts.forEach((p, m) => { if (used.has(m)) return; const d = Math.hypot(p[0] - last[0], p[1] - last[1]); if (d < bd) { bd = d; best = m; } });
        used.add(best); track[k].push(pts[best]);
      }
    }
    for (const k of ['p', 'q', 'y']) out.push({ kind: 'tube', pts: track[k].map((f, i) => at(f, ys[i])), key: k === 'y' ? 'seam1' : 'seam0', width: 2 * HOLE * FK, open: true });
    // the two ends: a disc with holes, belonging to the seam over the base boundary it meets
    for (const [by, end] of [[iv.y1, iv.end1], [iv.y2, iv.end2]]) {
      const H = holesOver(by, w0);
      if (end === 'A') {
        out.push({ kind: 'tris', tris: fan(outer, [0, 0], by), key: 'seam3', alpha: 0.4 });
        for (const h of ['p', 'q']) out.push({ kind: 'rim', pts: circ(H[h], HOLE).map((f) => at(f, by)), slot: '0,3' });
        out.push({ kind: 'rim', pts: circ(H.y, HOLE).map((f) => at(f, by)), slot: '1,3' });
        out.push({ kind: 'rim', pts: outer.map((f) => at(f, by)), slot: '2,3' });
      } else {
        const { t } = lapAt(by, w0), D = rotatingDisc(end, t), disc = ell(D.c, D.a, D.b, D.rot, 28);
        const [stat, rot] = end === 'B' ? [4, 6] : [5, 7];
        out.push({ kind: 'tris', tris: fan(outer, [0, 0], by), key: 'seam' + stat, alpha: 0.4 });
        out.push({ kind: 'tris', tris: fan(disc, D.c, by + (by < BASE[end][0] ? -0.004 : 0.004)), key: 'seam' + rot, alpha: 0.55 });
        out.push({ kind: 'rim', pts: outer.map((f) => at(f, by)), slot: `2,${stat}` });
        out.push({ kind: 'rim', pts: disc.map((f) => at(f, by)), slot: `${stat},${rot}` });
        if (end === 'B') {
          for (const h of ['p', 'q']) out.push({ kind: 'rim', pts: circ(H[h], HOLE).map((f) => at(f, by)), slot: '0,6' });
          out.push({ kind: 'rim', pts: circ(H.y, HOLE).map((f) => at(f, by)), slot: '1,4' });
        } else {
          out.push({ kind: 'rim', pts: circ(H.p, HOLE).map((f) => at(f, by)), slot: '0,5' });
          out.push({ kind: 'rim', pts: circ(H.y, HOLE).map((f) => at(f, by)), slot: '1,7' });
          // the corner the paper fills: where q's tunnel meets the rotating disc over C, a solid torus goes in
          out.push({ kind: 'tris', tris: fan(circ(H.q, HOLE * 1.15, 16), H.q, by + (by < BASE.C[0] ? -0.006 : 0.006)), key: 'corner', alpha: 0.95 });
        }
      }
    }
  }
  return out;
}

// ---- spun pieces: S¹ × H --------------------------------------------------------------------------------
/** Cut a spun 3-dimensional piece. Local points (a, b, c) sit at (X + a, Y + b, ρ cos φ, Wc + ρ sin φ) with
 *  ρ = r0 + c. The slice keeps the circle points with ρ sin φ = δ: z = ±√(ρ² − δ²), two copies. */
function spinPoint([a, b, c], o, s) {
  const rho = o.r0 + c, d = o.w0 - o.Wc;
  if (rho * rho < d * d) return null;
  return [o.X + a, o.Y + b, s * Math.sqrt(rho * rho - d * d)];
}
function spinLines(lines, o) {
  const out = [];
  for (const s of [1, -1]) for (const L of lines) {
    let cur = [];
    for (const p of L) { const q = spinPoint(p, o, s); if (q) cur.push(q); else { if (cur.length > 1) out.push(cur); cur = []; } }
    if (cur.length > 1) out.push(cur);
  }
  return out;
}
function spinTris(tris, o) {
  const out = [];
  for (const s of [1, -1]) for (const T of tris) { const q = T.map((p) => spinPoint(p, o, s)); if (q.every(Boolean)) out.push(q); }
  return out;
}
function sphereTris(r, nu = 14, nv = 8) {
  const P = (i, j) => { const th = (Math.PI * i) / nv, ph = (TAU * j) / nu; return [r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)]; };
  const out = []; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) out.push([P(i, j), P(i + 1, j), P(i + 1, j + 1)], [P(i, j), P(i + 1, j + 1), P(i, j + 1)]);
  return out;
}
/** A torus as triangles: centre c, axis 'y' (lying flat) or 'z' (facing the viewer), radii R and r. */
export function torusTris(c, R0, r, axis = 'y', nu = 24, nv = 10) {
  const P = (i, j) => { const u = (TAU * i) / nu, v = (TAU * j) / nv, s = R0 + r * Math.cos(v); return axis === 'y' ? [c[0] + s * Math.cos(u), c[1] + r * Math.sin(v), c[2] + s * Math.sin(u)] : [c[0] + s * Math.cos(u), c[1] + s * Math.sin(u), c[2] + r * Math.sin(v)]; };
  const out = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) out.push([P(i, j), P(i + 1, j), P(i + 1, j + 1)], [P(i, j), P(i + 1, j + 1), P(i, j + 1)]);
  return out;
}

/** H(K): the ball's boundary sphere and the two strands of the long knot (the closed knot cut open at
 *  its rightmost point, with both ends run out to the sphere). Local units; ball radius RB. */
export const RB = 0.3;
export function knotBarLocal(id = '3_1') {
  const P0 = sample(id, 180), m = P0.reduce((s, p) => Math.max(s, Math.hypot(p[0], p[1], p[2])), 0), P = P0.map((p) => [(p[0] / m) * 0.2, (p[1] / m) * 0.2, (p[2] / m) * 0.2, 0]);
  const strands = R.parallelStrands(P, 0.03);
  let i0 = 0; P.forEach((p, i) => { if (p[0] > P[i0][0]) i0 = i; });
  const M = P.length, open = (S) => { const L = []; for (let k = 6; k <= M - 6; k++) L.push(S[(i0 + k) % M].slice(0, 3)); const out = (p) => [Math.sqrt(Math.max(0, RB * RB - p[1] * p[1] - p[2] * p[2])) * 0.98, p[1], p[2]]; return [out(L[0]), ...L, out(L[L.length - 1])]; };
  return { shell: sphereTris(RB), strands: strands.map(open) };
}
/** Σ₁,₁ × I, a solid figure eight (a handlebody of genus two), as the boundaries of two solid tori. */
export function handleLocal() { return { shell: [...torusTris([-0.1, 0, 0], 0.13, 0.065, 'z', 18, 8), ...torusTris([0.1, 0, 0], 0.13, 0.065, 'z', 18, 8)] }; }
/** The cable seam: a solid torus (axis z) with the tunnel a half-turning pair of holes traces, a curve
 *  winding twice round the long way and once round the core, and the core itself (the exceptional fiber). */
export function cableLocal() {
  const R0 = 0.22, r = 0.11, tunnel = Array.from({ length: 121 }, (_, i) => { const u = (2 * TAU * i) / 120, v = u / 2, s = R0 + 0.055 * Math.cos(v); return [s * Math.cos(u), s * Math.sin(u), 0.055 * Math.sin(v)]; });
  return { shell: torusTris([0, 0, 0], R0, r, 'z', 22, 10), tunnel, core: Array.from({ length: 49 }, (_, i) => [R0 * Math.cos((TAU * i) / 48), R0 * Math.sin((TAU * i) / 48), 0]) };
}

// ---- the pieces and where they go ------------------------------------------------------------------------
export const BARS4 = [
  { id: '03', key: 'bar03', kind: 'knot', knot: '3_1', home: [0, 1.32], from: [0.2, 2.6], wFrom: 1.5, seams: [0, 3] },
  { id: '12', key: 'bar12', kind: 'knot', knot: '4_1', home: [0, -1.32], from: [-0.2, -2.6], wFrom: -1.5, seams: [1, 2] },
  { id: '45', key: 'bar45', kind: 'handle', home: [-1.2, 0], from: [-2.6, 0.3], wFrom: 1.5, seams: [4, 5] },
  { id: '67', key: 'bar67', kind: 'cable', home: [1.2, 0], from: [2.6, -0.3], wFrom: -1.5, seams: [6, 7] },
];
export const CAPS4 = [0, 1, 2, 3].map((j) => ({ j, home: [[-1.05, 1.05], [1.05, 1.05], [1.05, -1.05], [-1.05, -1.05]][j], wFrom: j % 2 ? 1.6 : -1.6 }));
export const CAP = { R: 0.17, r: 0.075, thick: 0.06, wHalf: 0.55 }; // T² core radii; D²: thick in space, wHalf in w
export const BAR_SPIN = 0.36, CABLE_WHALF = 0.4;
export const TIMES = { bars: (k) => [0.06 + 0.08 * k, 0.2 + 0.08 * k], caps: (j) => [0.46 + 0.06 * j, 0.58 + 0.06 * j], closed: 0.8, relax: [0.82, 1] };

const knotCache = new Map();
/** One bar's slice, at offset (X, Y) and w-centre Wc. */
export function barSlice(bar, X, Y, Wc, w0) {
  const out = [];
  if (bar.kind === 'cable') {
    if (Math.abs(w0 - Wc) > CABLE_WHALF) return out;
    const L = cableLocal(), mv = (p) => [X + p[0], Y + p[1], p[2]];
    out.push({ kind: 'tris', tris: L.shell.map((T) => T.map(mv)), key: bar.key, alpha: 0.3 });
    out.push({ kind: 'tube', pts: L.tunnel.map(mv), key: bar.key, width: 0.05, open: true });
    out.push({ kind: 'tube', pts: L.core.map(mv), key: bar.key, width: 0.014, flat: true });
    return out;
  }
  const o = { X, Y, Wc, w0, r0: BAR_SPIN };
  if (bar.kind === 'knot') {
    if (!knotCache.has(bar.knot)) knotCache.set(bar.knot, knotBarLocal(bar.knot));
    const L = knotCache.get(bar.knot);
    const sh = spinTris(L.shell, o); if (sh.length) out.push({ kind: 'tris', tris: sh, key: bar.key, alpha: 0.22 });
    for (const P of spinLines(L.strands, o)) out.push({ kind: 'tube', pts: P, key: bar.key, width: 0.035, open: true });
  } else {
    const sh = spinTris(handleLocal().shell, o); if (sh.length) out.push({ kind: 'tris', tris: sh, key: bar.key, alpha: 0.5 });
  }
  return out;
}
/** One cap's slice: T² × D² cut at w0 is the torus shell of half-thickness thick·√(1 − (δ/wHalf)²). */
export function capSlice(X, Y, Wc, w0, key = 'cap') {
  const d = (w0 - Wc) / CAP.wHalf; if (Math.abs(d) >= 1) return [];
  const h = CAP.thick * Math.sqrt(1 - d * d);
  return [{ kind: 'tris', tris: torusTris([X, Y, 0], CAP.R, Math.min(CAP.r + h, CAP.r * 1.8), 'y', 22, 9), key, alpha: 0.85 }, { kind: 'tube', pts: Array.from({ length: 41 }, (_, i) => [X + CAP.R * Math.cos((TAU * i) / 40), Y, CAP.R * Math.sin((TAU * i) / 40)]), key, width: 0.012, flat: true, alpha: 0.7 }];
}

/** The whole scene: { items, lit: { seam → bar key }, glow: { slot → true }, present: [names], stage, relax }. */
export function scene(t, w0) {
  const items = [...coreSlice(w0)], lit = {}, glow = {}, present = [];
  if (items.length) present.push('core');
  BARS4.forEach((b, k) => {
    const [a0, a1] = TIMES.bars(k), u = seg(t, a0, a1);
    if (t < a0) return;
    const X = b.from[0] + (b.home[0] - b.from[0]) * u, Y = b.from[1] + (b.home[1] - b.from[1]) * u, Wc = b.wFrom * (1 - u);
    const s = barSlice(b, X, Y, Wc, w0); if (s.length) present.push('bar ' + b.id);
    items.push(...s);
    if (u >= 1) for (const m of b.seams) lit[m] = b.key;
  });
  CAPS4.forEach((c) => {
    const [a0, a1] = TIMES.caps(c.j), u = seg(t, a0, a1);
    if (t < a0) return;
    const X = c.home[0] * (1 + 1.3 * (1 - u)), Y = c.home[1] * (1 + 1.3 * (1 - u)), Wc = c.wFrom * (1 - u);
    const s = capSlice(X, Y, Wc, w0); if (s.length) present.push('cap ' + c.j);
    items.push(...s);
    if (u >= 1) for (const [i, j] of R.CIRCUITS[c.j].slots) glow[i + ',' + j] = true;
  });
  const relax = seg(t, TIMES.relax[0], TIMES.relax[1]);
  const stage = t < 0.06 ? 'the core: a disc with three holes, carried round a pair of pants'
    : t < TIMES.bars(3)[1] ? 'four bars fly in, each onto a pair of seams'
    : t < TIMES.caps(0)[0] ? 'what is left exposed: four circuits of slots'
    : t < TIMES.caps(3)[1] ? 'four caps T² × D² close the circuits'
    : t < TIMES.relax[0] ? 'closed up: a homotopy 4-sphere'
    : 'relaxed onto the round 4-sphere (schematic)';
  return { items, lit, glow, present, stage, relax };
}

/** Relaxing, schematically: every drawn point is pulled radially into the slice of a round 4-ball of
 *  radius RS(w0) (half of S⁴; the other half is its mirror, as on slide 2). Not a homeomorphism of X. */
export const BALL = 1.25;
export const ballRadius = (w0) => Math.sqrt(Math.max(0, BALL * BALL - w0 * w0)) * 0.95;
export function squish(p, u, w0, Rmax = 1.75) {
  if (u <= 0) return p;
  const s = Math.hypot(p[0], p[1], p[2]) || 1e-9, Rs = ballRadius(w0), k = (Rs * Math.tanh(1.6 * s)) / Math.tanh(1.6 * Rmax) / s;
  return p.map((v) => v * (1 + (k - 1) * u));
}
