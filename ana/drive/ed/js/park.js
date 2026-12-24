// PARK: twisting a 4D car in place. No DOM. Theory and the research log: ../../PARKING.md.
//
// The car is the kinematic model of car4.js reduced to what matters here: a frame (h, r, a) in the 3D ground, a
// signed arc length s (negative = reverse), and a stick u = (u1, u2), |u| ≤ 1, that turns the heading toward
// u1·r + u2·a at curvature |u|/R. All lengths are in units of R, the tightest turn (κ = 1).
//
// The question: the shortest drive that ends where it began, facing the way it began, with right turned toward ana
// by a given angle θ. Rotating about the heading is the one motion no wheel makes (VEHICLE.md §7), so it has to be
// earned from holonomy.
import { add, sub, mul, dot, norm, unit, cross, turnIn } from './car4.js';

export const start = () => ({ p: [0, 0, 0], h: [1, 0, 0], r: [0, 1, 0], a: [0, 0, 1] });

/** Drive arc length ds (signed) with the stick u held: an exact circular arc (a straight line if u = 0). */
export function drive(S, ds, u) {
  const m = Math.hypot(u[0], u[1]);
  if (m < 1e-12 || ds === 0) return { ...S, p: add(S.p, mul(S.h, ds)) };
  const R = 1 / m, th = ds / R, uw = add(mul(S.r, u[0] / m), mul(S.a, u[1] / m)), h0 = S.h;
  return {
    p: add(S.p, add(mul(h0, R * Math.sin(th)), mul(uw, R * (1 - Math.cos(th))))),
    h: turnIn(S.h, h0, uw, th), r: turnIn(S.r, h0, uw, th), a: turnIn(S.a, h0, uw, th),
  };
}
/** Run a list of segments [{ds, u}] from the start; returns the end state and the arc length driven. */
export function run(segs, S = start()) {
  let L = 0;
  for (const g of segs) { S = drive(S, g.ds, g.u); L += Math.abs(g.ds); }
  return { S, L };
}
/** How far the frame has turned about the heading, right toward ana (radians), for an end state facing the start's
 *  heading; and how far it is from closing (position and heading). */
export function twistAt(S, S0 = start()) {
  return { twist: Math.atan2(dot(S.r, S0.a), dot(S.r, S0.r)), gap: norm(sub(S.p, S0.p)), off: norm(sub(S.h, S0.h)) };
}

/** Steer the heading along a given curve on the sphere of headings: H(σ) by arc length σ ∈ [0, ℓ], at full lock, with
 *  the gear for each piece given by gear(σ) = ±1. Each step aims the heading straight (along a great circle) at the
 *  curve's next sample and lands on it, so the drive follows the geodesic polygon through n samples exactly and never
 *  drifts. Reversing, the heading turns against the stick, so the stick is flipped. Returns the segments. */
export function follow(H, ell, gear, n = 4000) {
  const segs = [];
  let S = start();
  for (let i = 0; i < n; i++) {
    const T = H(((i + 1) / n) * ell), g = gear(((i + 0.5) / n) * ell);
    const dh = sub(T, mul(S.h, dot(S.h, T))), ang = Math.atan2(norm(dh), dot(S.h, T));
    const u = [dot(dh, S.r), dot(dh, S.a)], m = Math.hypot(u[0], u[1]) || 1;
    const seg = { ds: g * ang, u: [(u[0] / m) * g, (u[1] / m) * g] };
    segs.push(seg); S = drive(S, seg.ds, seg.u);
  }
  return segs;
}

/** The cap manoeuvre. The heading goes once round the circle on the sphere that encloses a cap of area |θ| about the
 *  start heading, at full lock, in gears + − + − by quarter. Holonomy: the frame comes back turned by the cap's area.
 *  The quarters cancel the displacement exactly (∫ gear·H dσ = 0 by symmetry), so the car ends where it began.
 *  Length ℓ = 2π sin ρ with 2π(1 − cos ρ) = |θ|, i.e. ℓ = √(|θ|(4π − |θ|)). */
export function capManoeuvre(theta, n = 4000) {
  const c = 1 - Math.abs(theta) / (2 * Math.PI), rho = Math.acos(c), sr = Math.sin(rho), ell = 2 * Math.PI * sr;
  const dir = theta >= 0 ? 1 : -1;    // which way round: sets the sign of the twist
  // the start heading lies on the circle's rim: the cap is centred off it, at angle ρ
  const ctr = [c, -sr, 0], e1 = [sr, c, 0], e2 = [0, 0, 1];        // centre, and a frame with H(0) = [1, 0, 0]
  const Hr = (s) => { const f = dir * s / sr; return add(mul(ctr, c), mul(add(mul(e1, Math.cos(f)), mul(e2, Math.sin(f))), sr)); };
  const gear = (s) => (Math.floor((4 * s) / ell) % 2 === 0 ? 1 : -1);
  return { segs: follow(Hr, ell, gear, n), ell, rho };
}
/** The bound: no drive shorter than this twists the car by θ and returns it (see PARKING.md, claim P1). */
export const bound = (theta) => { const t = Math.abs(theta); return Math.sqrt(Math.min(t * (4 * Math.PI - t), 4 * Math.PI * Math.PI - t * t)); };

/** Signed area enclosed by a closed polygon on the unit sphere (to its left), by summing the spherical triangles from
 *  the first vertex (Van Oosterom–Strackee). */
export function sphereArea(P) {
  let A = 0;
  for (let i = 1; i + 1 < P.length; i++) {
    const a = P[0], b = P[i], c = P[i + 1];
    A += 2 * Math.atan2(dot(a, cross(b, c)), 1 + dot(a, b) + dot(b, c) + dot(c, a));
  }
  return A;
}

// ---- forward only -----------------------------------------------------------------------------------------------
// With no reverse, the drive's displacement is ∫ H dσ, so the heading curve must have its centroid at the origin
// (Fenchel: length ≥ 2π). The shortest forward drive that twists by θ is the shortest closed curve on the sphere with
// centroid 0 and enclosed area ≡ θ (mod 2π). Near the equator, write the curve as latitude f(φ):
//   length  ∫ √(cos²f + f'²) dφ,   centroid_z ∫ sin f · √(…) dφ,   area to the north 2π − ∫ sin f dφ.
// Centroid zero kills the area's first order, so θ comes at third order in f while length grows at second:
// the conjecture is ℓ − 2π ∝ θ^(2/3) (PARKING.md, P2). `forwardCurve` evaluates a Fourier latitude profile.
export function forwardCurve(coef, N = 2048) {
  // coef: [[k, a_k, b_k], ...]; f(φ) = Σ a_k cos kφ + b_k sin kφ, plus a constant solved for centroid_z = 0
  const fOf = (phi, c0) => coef.reduce((s, [k, a, b]) => s + a * Math.cos(k * phi) + b * Math.sin(k * phi), c0);
  const pts = (c0) => Array.from({ length: N }, (_, i) => { const ph = (i / N) * 2 * Math.PI, f = fOf(ph, c0); return [Math.cos(f) * Math.cos(ph), Math.cos(f) * Math.sin(ph), Math.sin(f)]; });
  const measure = (P) => {
    let L = 0; const C = [0, 0, 0];
    for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N], d = norm(sub(b, a)); L += d; for (let j = 0; j < 3; j++) C[j] += ((a[j] + b[j]) / 2) * d; }
    return { L, C };
  };
  // solve the constant for centroid_z = 0 (secant)
  let x0 = 0, x1 = 1e-3, y0 = measure(pts(x0)).C[2], y1 = measure(pts(x1)).C[2];
  for (let it = 0; it < 40 && Math.abs(y1) > 1e-15; it++) { const x2 = x1 - (y1 * (x1 - x0)) / (y1 - y0 || 1e-30); x0 = x1; y0 = y1; x1 = x2; y1 = measure(pts(x1)).C[2]; }
  const P = pts(x1), { L, C } = measure(P);
  // the area to the left of the eastward curve (the northern region), by triangles fanned from the pole
  let A = 0; for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; A += 2 * Math.atan2(dot([0, 0, 1], cross(a, b)), 1 + dot([0, 0, 1], a) + dot(a, b) + dot(b, [0, 0, 1])); }
  return { L, centroid: C, area: A, twist: A - 2 * Math.PI, c0: x1, P };
}

/** The best forward-only shape found (PARKING.md, P2): a direction in the space of latitude profiles (modes 2, 4, 6,
 *  cos and sin), found by search at θ = 0.1. Even modes only, so the curve is symmetric under a half turn and its
 *  centroid's equatorial part vanishes; the constant term zeroes the rest. */
export const FORWARD_DIR = { modes: [[2, 'c'], [2, 's'], [4, 'c'], [4, 's'], [6, 'c'], [6, 's']], d: [0.32, 0.87, 0.27, -0.23, -0.13, -0.07] };
export function forwardAlong(e, N = 2048, dir = FORWARD_DIR) {
  const m = {};
  dir.modes.forEach(([k, t], i) => { m[k] ??= [k, 0, 0]; m[k][t === 'c' ? 1 : 2] += e * dir.d[i]; });
  return forwardCurve(Object.values(m), N);
}
/** Drive a closed polygon of headings (forward), starting from its first point turned onto the start heading. */
export function driveCurve(pts, n = 20000, gear = () => 1) {
  const p0 = unit(pts[0]), t = sub(pts[1], pts[pts.length - 1]), y0 = unit(sub(t, mul(p0, dot(t, p0)))), z0 = cross(p0, y0);
  const Q = pts.map((v) => [dot(v, p0), dot(v, y0), dot(v, z0)]); Q.push(Q[0]);
  const cum = [0]; for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + norm(sub(Q[i], Q[i - 1])));
  const ell = cum[cum.length - 1];
  let j = 0;
  const H = (s) => {
    s = Math.min(Math.max(s, 0), ell - 1e-12);
    while (j > 0 && cum[j] > s) j--; while (cum[j + 1] <= s) j++;
    const f = (s - cum[j]) / (cum[j + 1] - cum[j]); return unit(add(mul(Q[j], 1 - f), mul(Q[j + 1], f)));
  };
  return { segs: follow(H, ell, gear, n), ell };
}
