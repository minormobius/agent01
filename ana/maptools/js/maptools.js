// MAP TOOLS: the maths of looking at and handling a 3D map (no DOM). A camera that orbits a chosen point and glides
// to a new one, rays from the screen and what they hit, section planes and slabs, and the numbers for measuring.
// The 3D map of a 4D city is its ground, so these are ordinary 3D tools: east x, north y, ana z up the screen.
// Shared across ana's widgets (DICE first); the renderer that draws boxes with these clips is boxes.js.

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => mul(a, 1 / (len(a) || 1));
export const lerp = (a, b, t) => add(a, mul(sub(b, a), t));

// ---- the camera -----------------------------------------------------------------------------------------------------

/** An orbit camera: it looks at `target` from distance `d`, azimuth `az` (from east toward north) and elevation `el`
 *  (toward ana). `fov` is the vertical field of view. Up is +z unless looking straight along it. */
export function camera(o = {}) { return { target: [0, 0, 0], az: -2.2, el: 0.55, d: 100, fov: 0.75, ...o }; }

/** Eye position and the camera's frame (forward, right, up) for a camera. */
export function frame(cam) {
  const ce = Math.cos(cam.el), off = [cam.d * ce * Math.cos(cam.az), cam.d * ce * Math.sin(cam.az), cam.d * Math.sin(cam.el)];
  const eye = add(cam.target, off), f = unit(mul(off, -1));
  // the world's up is z; looking straight up or down, take "up" on the screen from the azimuth instead
  let r = cross(f, [0, 0, 1]); if (len(r) < 1e-6) r = [Math.sin(cam.az), -Math.cos(cam.az), 0];
  r = unit(r); const u = cross(r, f);
  return { eye, f, r, u };
}

/** Near and far planes that hold a scene of radius `ext` about the target. */
export function depthRange(cam, ext) { const far = cam.d + 2 * ext + 1; return [Math.max(0.05, Math.min(cam.d * 0.02, far * 1e-4 + 0.05)), far]; }

/** The view-projection matrix (column-major, for WebGL) of a camera on a W × H screen. */
export function viewProj(cam, W, H, ext) {
  const { eye, f, r, u } = frame(cam), [n, fa] = depthRange(cam, ext), t = 1 / Math.tan(cam.fov / 2), a = W / H;
  // view: rows r, u, −f; then a standard perspective
  const V = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1];
  const P = [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0];
  const M = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) { let s = 0; for (let k = 0; k < 4; k++) s += P[k * 4 + rr] * V[c * 4 + k]; M[c * 4 + rr] = s; }
  return M;
}

/** A world point on the screen: [x, y] in pixels from the top left, and its depth along the view (≤ 0: behind). */
export function project(cam, p, W, H) {
  const { eye, f, r, u } = frame(cam), d = sub(p, eye), z = dot(d, f), k = H / 2 / Math.tan(cam.fov / 2);
  return [W / 2 + (dot(d, r) / z) * k, H / 2 - (dot(d, u) / z) * k, z];
}

/** The ray from the eye through screen pixel (x, y): { o, d } with d a unit vector. */
export function ray(cam, x, y, W, H) {
  const { eye, f, r, u } = frame(cam), k = H / 2 / Math.tan(cam.fov / 2);
  return { o: eye, d: unit(add(f, add(mul(r, (x - W / 2) / k), mul(u, -(y - H / 2) / k)))) };
}

/** Turning and zooming. */
export function orbit(cam, dx, dy) { cam.az -= dx * 0.008; cam.el = Math.max(-1.5, Math.min(1.5, cam.el + dy * 0.008)); }
export function zoom(cam, k, lo = 1, hi = 1e6) { cam.d = Math.max(lo, Math.min(hi, cam.d * k)); }
/** Pan: move the target across the screen by (dx, dy) pixels, keeping what's under the target where it is. */
export function pan(cam, dx, dy, H) { const { r, u } = frame(cam), s = (2 * cam.d * Math.tan(cam.fov / 2)) / H; cam.target = add(cam.target, add(mul(r, -dx * s), mul(u, dy * s))); }

/** The azimuth and elevation that look along `n` (from the side n points to, toward −n). */
export function lookAlong(n) { const m = unit(n); return { az: Math.atan2(m[1], m[0]), el: Math.asin(Math.max(-1, Math.min(1, m[2]))) * 0.9999 }; }

/** A glide: from the camera now to `to` (any of target, d, az, el) over `T` seconds, eased. Step it with `glideAt`. */
export function glide(cam, to, T = 0.6) {
  const from = { target: cam.target.slice(), d: cam.d, az: cam.az, el: cam.el };
  // turn the short way round
  let az = to.az ?? from.az; while (az - from.az > Math.PI) az -= 2 * Math.PI; while (az - from.az < -Math.PI) az += 2 * Math.PI;
  return { from, to: { target: (to.target ?? from.target).slice(), d: to.d ?? from.d, az, el: to.el ?? from.el }, T, t: 0 };
}
/** Advance a glide by dt seconds and pose the camera; returns true while it is still moving. */
export function glideAt(cam, g, dt) {
  g.t = Math.min(g.T, g.t + dt); const x = g.t / g.T, e = x * x * (3 - 2 * x);
  cam.target = lerp(g.from.target, g.to.target, e);
  cam.d = g.from.d * Math.pow(g.to.d / g.from.d, e);
  cam.az = g.from.az + (g.to.az - g.from.az) * e; cam.el = g.from.el + (g.to.el - g.from.el) * e;
  return g.t < g.T;
}

// ---- sections -------------------------------------------------------------------------------------------------------

/** A section: the plane n·p = c through a point, with what it keeps.
 *  mode 'plane' keeps n·p ≤ c (so point n toward what you want cut away); 'slab' keeps |n·p − c| ≤ h; 'off' keeps all. */
export function section(mode, n, point, h = 10) { const m = unit(n); return { mode, n: m, c: dot(m, point), h }; }
export function keeps(sec, p) {
  if (!sec || sec.mode === 'off') return true;
  const s = dot(sec.n, p) - sec.c;
  return sec.mode === 'slab' ? Math.abs(s) <= sec.h : s <= 0;
}
/** Where a box [lo, hi] stands to a section: 1 wholly kept, 0 cut by it, −1 wholly removed. */
export function boxKeeps(sec, lo, hi) {
  if (!sec || sec.mode === 'off') return 1;
  const c = mul(add(lo, hi), 0.5), e = mul(sub(hi, lo), 0.5), s = dot(sec.n, c) - sec.c, rad = Math.abs(sec.n[0]) * e[0] + Math.abs(sec.n[1]) * e[1] + Math.abs(sec.n[2]) * e[2];
  if (sec.mode === 'slab') { if (s - rad > sec.h || s + rad < -sec.h) return -1; return Math.abs(s) + rad <= sec.h ? 1 : 0; }
  if (s - rad > 0) return -1; return s + rad <= 0 ? 1 : 0;
}
/** The interval of ray parameters t the section keeps along o + t d ([t0, t1], possibly empty: t0 > t1). */
export function keptSpan(sec, o, d) {
  if (!sec || sec.mode === 'off') return [-Infinity, Infinity];
  const a = dot(sec.n, o) - sec.c, b = dot(sec.n, d);
  const half = (lim, sign) => {             // sign·(a + b t) ≤ lim
    const A = sign * a, B = sign * b;
    if (Math.abs(B) < 1e-12) return A <= lim ? [-Infinity, Infinity] : [Infinity, -Infinity];
    const t = (lim - A) / B; return B > 0 ? [-Infinity, t] : [t, Infinity];
  };
  if (sec.mode === 'plane') return half(0, 1);
  const p = half(sec.h, 1), q = half(sec.h, -1); return [Math.max(p[0], q[0]), Math.min(p[1], q[1])];
}
/** The corners of where a section's plane (or a slab's middle) cuts the box [lo, hi], in order round the polygon. */
export function planeInBox(sec, lo, hi, off = 0) {
  const c = sec.c + off, V = [];
  for (let i = 0; i < 8; i++) V.push([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
  const pts = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const x = i ^ j; if (x !== 1 && x !== 2 && x !== 4) continue;       // the 12 edges
    const a = dot(sec.n, V[i]) - c, b = dot(sec.n, V[j]) - c;
    if ((a < 0) !== (b < 0) || a === 0) { const t = a / (a - b); if (isFinite(t)) pts.push(lerp(V[i], V[j], t)); }
  }
  if (pts.length < 3) return [];
  const m = mul(pts.reduce(add, [0, 0, 0]), 1 / pts.length), e1 = unit(sub(pts[0], m)), e2 = cross(sec.n, e1);
  return pts.map((p) => [p, Math.atan2(dot(sub(p, m), e2), dot(sub(p, m), e1))]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
}

// ---- picking --------------------------------------------------------------------------------------------------------

/** The ray's entry into the box [lo, hi] within the parameter span [t0, t1] (slab method), or null. */
export function rayBox(o, d, lo, hi, t0 = 0, t1 = Infinity) {
  for (let k = 0; k < 3; k++) {
    if (Math.abs(d[k]) < 1e-12) { if (o[k] < lo[k] || o[k] > hi[k]) return null; continue; }
    let a = (lo[k] - o[k]) / d[k], b = (hi[k] - o[k]) / d[k]; if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return null;
  }
  return t0;
}
/** The nearest of `items` ({ lo, hi, ... }) the ray hits in the part a section keeps. Returns { item, t, p } or null.
 *  `pad` fattens every box (thin things are hard to tap). */
export function pick(rayIn, items, sec = null, pad = 0) {
  const { o, d } = rayIn, [k0, k1] = keptSpan(sec, o, d); let best = null;
  if (k0 > k1) return null;
  for (const it of items) {
    const lo = pad ? sub(it.lo, [pad, pad, pad]) : it.lo, hi = pad ? add(it.hi, [pad, pad, pad]) : it.hi;
    const t = rayBox(o, d, lo, hi, Math.max(0, k0), k1);
    if (t !== null && (!best || t < best.t - 1e-9 || (Math.abs(t - best.t) < 1e-9 && (it.prio || 0) > (best.item.prio || 0)))) best = { item: it, t };
  }
  if (best) best.p = add(o, mul(d, best.t));
  return best;
}

// ---- measuring ------------------------------------------------------------------------------------------------------

/** A path's length, and its turns (a change of direction by more than `tol` radians at a corner). */
export function pathStats(pts, tol = 0.05) {
  let L = 0, turns = 0;
  for (let i = 1; i < pts.length; i++) L += len(sub(pts[i], pts[i - 1]));
  for (let i = 1; i + 1 < pts.length; i++) { const a = unit(sub(pts[i], pts[i - 1])), b = unit(sub(pts[i + 1], pts[i])); if (Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) > tol) turns++; }
  return { length: L, turns };
}
