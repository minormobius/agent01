// A body with no legs: where thirteen metres of snake is, given where its head went.
//
// On land a snake's whole body follows the path its head took. In water it does not:
// bends start small at the neck, grow towards the tail, and slide backwards past the
// body (Gray 1946; Jayne 2020). A very heavy snake also crawls dead straight. All of
// that is here, and so are the two kinds of coil: round itself, and round somebody.
//
// The body is N points from nose to tail tip, each with a radius and an "up". It is
// plain arithmetic, no DOM and no WebGL, so the selftest can measure it.
import { TAU, clamp, lerp, smooth, damp, norm, cross, sub, dot } from './maths.js';

export const N = 56;
/** Kilograms for a length in metres, and back. Fits Rivas's newborns (2 m, 5.4 kg) and Head et al.'s adult (12.8 m, 1,135 kg). */
export const kgOf = (L) => 5.4 * Math.pow(L / 2, 2.88), lengthOf = (kg) => 2 * Math.pow(kg / 5.4, 1 / 2.88);
/** Radius at u (0 nose, 1 tail tip) as a share of the thickest. The tail is only about 6% of the whole (Rivas 2023). */
export const girth = (u) => u < .012 ? lerp(.27, .345, u / .012) : u < .40 ? lerp(.345, 1, Math.pow(smooth(.0, .44, u), .8)) : u < .62 ? 1 : u < .93 ? lerp(1, .36, Math.pow((u - .62) / .31, 1.5)) : lerp(.36, .05, (u - .93) / .07);
export const stout = (L) => .0204 * L;
/** How long the head is, metres: babies are big-headed. The 40 cm skull belongs to a snake of about 14 m. */
export const headOf = (L) => .0315 * L * Math.pow(13 / Math.max(L, .5), .32);

export class Body {
  constructor(L, x, z, yaw, ground) {
    this.P = new Float32Array(N * 4); this.U = new Float32Array(N * 4); this.R = new Float32Array(N); this.dep = new Float32Array(N); this.sw = new Float32Array(N); this.q = new Float32Array(N * 3); this.D = 0; this.phase = Math.random() * 6; this.coil = 0; this.hold = 0; this.cock = 0; this.lift = 0; this.stir = 0; this.trail = []; this.L = L; this.t = Math.random() * 9;
    const bend = (Math.random() - .5) * 1.4 / L; let a = yaw, X = x, Z = z; const st = L / 90; for (let s = 0; s <= L * 1.1; s += st) { this.trail.push([X, Z, -s]); a += bend * st + .9 / L * Math.cos(s / L * 9) * st; X -= Math.cos(a) * st; Z += Math.sin(a) * st; } this.x = x; this.z = z;
    for (let i = 0; i < N; i++) { const p = this._at(i / (N - 1) * L); this.q[i * 3] = p[0]; this.q[i * 3 + 2] = p[1]; this.q[i * 3 + 1] = ground(p[0], p[1]); }
  }
  /** The trail s metres behind the head; h is a moving finger so a run of calls is cheap. */
  _at(s, h = { i: 0 }) { const T = this.trail, d = this.D - s; while (h.i < T.length - 2 && T[h.i + 1][2] > d) h.i++; const a = T[h.i], b = T[h.i + 1] || a, k = a[2] === b[2] ? 0 : clamp((a[2] - d) / (a[2] - b[2]), 0, 1.5); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] === a[0] && b[1] === a[1] ? 0 : Math.atan2(-(a[1] - b[1]), a[0] - b[0])]; }
  /** From here on follow the body as it lies, not the way it came. */
  relay() { const T = [], q = this.q; let s = 0; for (let i = 0; i < N; i++) { if (i) s += Math.hypot(q[i * 3] - q[i * 3 - 3], q[i * 3 + 2] - q[i * 3 - 1]); T.push([q[i * 3], q[i * 3 + 2], this.D - s]); } const l = T[N - 1], m = T[N - 2]; T.push([l[0] * 2 - m[0], l[1] * 2 - m[1], l[2] - (m[2] - l[2])]); this.trail = T; this.sw.fill(0); this.x = q[0]; this.z = q[2]; }
  /**
   * st: x, z, yaw, v; swim 0…1, dep (how deep the spine runs under the surface), water
   *     coil 0…1 (curled up), hold { x, y, z, r, yaw, t 0…1, press } (wrapped round something)
   *     cock 0…1 (drawn back to strike), lift 0…1 (head up), look, lumps [{ u, r }], flat
   * ground(x, z); trees: [{ x, z, r }] to lie against.
   */
  step(dt, st, ground, trees) {
    const L = this.L = st.L, ds = L / (N - 1), q = this.q, P = this.P, U = this.U, R0 = stout(L) * (st.fat ?? 1); this.t += dt;
    // ---- lay the trail: the head swings from side to side and everything behind goes where it went
    const mv = Math.hypot(st.x - this.x, st.z - this.z); this.D += mv; const heavy = smooth(3, 10, L), big = (1 - st.swim) * lerp(.050, .022, heavy) * L * clamp(st.v / (.05 * L + .1), .25, 1), lam = lerp(.36, .48, st.swim) * L, k = TAU / lam; this.phase += mv * k * lerp(1, 1.42, st.swim); this.stir = damp(this.stir, big, 1.6, dt);
    const fx = Math.cos(st.yaw), fz = -Math.sin(st.yaw), off = Math.sin(this.phase) * this.stir * smooth(0, .35, 1 - st.swim), hx = st.x - fz * off, hz = st.z + fx * off; if (mv > 0) { const T = this.trail; if (T.length < 2 || this.D - T[1][2] > L / 110) T.unshift([hx, hz, this.D]); else { T[0][0] = hx; T[0][1] = hz; T[0][2] = this.D; } while (T.length > 3 && T[T.length - 2][2] < this.D - L * 1.12) T.pop(); } this.x = st.x; this.z = st.z;
    const sh = mv / ds; if (sh > 0) for (const A of [this.dep, this.sw]) for (let i = N - 1; i > 0; i--) { const u = i - sh, a = Math.max(0, Math.floor(u)), f = clamp(u - a); A[i] = u <= 0 ? A[0] : A[a] + (A[Math.min(a + 1, N - 1)] - A[a]) * f; } this.dep[0] = st.dep || 0; this.sw[0] = st.swim; for (let i = 1; i < N; i++) { this.dep[i] = damp(this.dep[i], this.dep[0], .55, dt); this.sw[i] = damp(this.sw[i], this.sw[0], .5, dt); }
    this.coil = damp(this.coil, st.coil || 0, 1.5, dt); const H = st.hold, hold = this.hold = H ? H.t : Math.max(0, this.hold - dt * 1.2); if (H) this.H = { ...H }; this.cock = damp(this.cock, st.cock || 0, 3, dt); this.lift = damp(this.lift, st.lift || 0, 4, dt);
    // ---- radii, with whatever has been swallowed
    const lumps = st.lumps || []; for (let i = 0; i < N; i++) { const u = i / (N - 1); let r = girth(u) * R0; for (const b of lumps) { const w = b.w || .05, e = (u - b.u) / w; if (e > -3 && e < 3) { const g = Math.exp(-e * e), t = Math.max(r, b.r * 1.06); r = lerp(r, t, g); } } this.R[i] = r; }
    // ---- where each point wants to be
    const finger = { i: 0 }, amp = lerp(.045, .060, 1 - heavy) * L, idle = .25 + .75 * clamp(st.v / (.08 * L)), c0 = this.coil > .002 ? (this.c0 = this.c0 || [q[0], q[2]]) : (this.c0 = null), rc = stout(L), pit = rc * 1.42, r0 = rc * 1.7;
    for (let i = 0; i < N; i++) {
      const s = i * ds, u = i / (N - 1), p = this._at(s, finger), nx = Math.sin(p[2]), nz = Math.cos(p[2]); let w = Math.sin(this.phase - s * k * 1.0) * amp * this.sw[i] * lerp(.16, 1, Math.pow(u, .9)) * idle * smooth(0, .03, u); if (this.cock > .01) w += this.cock * .034 * L * Math.sin(s / (.15 * L) * TAU) * smooth(0, .03, u) * smooth(.32, .22, u);
      let x = p[0] + nx * w, z = p[1] + nz * w, g = ground(x, z) + this.R[i] * .84, y = Math.max(g, lerp(g, st.water - this.dep[i], this.sw[i] > .02 || st.water - this.dep[i] > g ? 1 : 0)), ux = 0, uy = 1, uz = 0;
      if (this.coil > .002) { const e = smooth(0, 1, this.coil * 1.7 - u * .7), rr = Math.sqrt(r0 * r0 + s * pit / Math.PI), th = TAU * (rr - r0) / pit * (this.turn || 1) + (this.a0 ?? (this.a0 = st.yaw)), X = c0[0] + Math.cos(th) * rr, Z = c0[1] - Math.sin(th) * rr, G = Math.max(ground(X, Z), st.water - rc * 1.2) + this.R[i] * .84 + rc * .95 * smooth(.55, 0, u); x = lerp(x, X, e); z = lerp(z, Z, e); y = lerp(y, G, e); } else this.a0 = undefined;
      if (hold > .002 && this.H) { const h = this.H, body = .58, t0 = .035, e = smooth(0, .10, hold * (body + .12) - u) * smooth(body + .10, body - .02, u); if (e > 0) { const ra = h.r * (1 - .10 * (h.press || 0)) + this.R[i] * .96, f1 = (s - t0 * L) / (ra * 1.03), f = Math.max(0, f1), lead = Math.min(0, f1), ax = Math.cos(h.yaw), az = -Math.sin(h.yaw), al = h.r * .9 - (f + lead) / TAU * this.R[i] * 2.05, cs = Math.cos(f + .5), sn = Math.sin(f + .5), C = cs - lead * sn * .9, D = sn + lead * cs * .9, X = h.x + ax * al - az * D * ra, Y = h.y + C * ra, Z = h.z + az * al + ax * D * ra; /* past the last loop the neck runs on straight */ x = lerp(x, X, e); y = lerp(y, Y, e); z = lerp(z, Z, e); ux = lerp(0, -az * sn, e); uy = lerp(1, cs, e); uz = lerp(0, ax * sn, e); } }
      q[i * 3] = x; q[i * 3 + 1] = y; q[i * 3 + 2] = z; U[i * 4] = ux; U[i * 4 + 1] = uy; U[i * 4 + 2] = uz;
    }
    // ---- the front end: a raised head
    if (this.lift > .004 && hold < .05) { const m = Math.min(N - 1, Math.round(.17 * N)); for (let i = 0; i < m; i++) { const e = 1 - i / m; q[i * 3 + 1] += this.lift * .050 * L * e * e; } }
    // ---- lie against trunks, not through them
    if (trees) for (const t of trees) for (let i = 1; i < N; i++) { const dx = q[i * 3] - t.x, dz = q[i * 3 + 2] - t.z, d = Math.hypot(dx, dz), m = t.r + this.R[i] * .9; if (d < m && d > 1e-4) { q[i * 3] += dx / d * (m - d); q[i * 3 + 2] += dz / d * (m - d); } }
    // ---- a body does not stretch
    for (let n = 0; n < 2; n++) for (let i = 1; i < N; i++) { const a = i * 3, b = a - 3, dx = q[a] - q[b], dy = q[a + 1] - q[b + 1], dz = q[a + 2] - q[b + 2], d = Math.hypot(dx, dy, dz) || 1e-6, m = ds / d; q[a] = q[b] + dx * m; q[a + 1] = q[b + 1] + dy * m; q[a + 2] = q[b + 2] + dz * m; }
    if (hold < .05) for (let i = 1; i < N; i++) { const a = i * 3, g = ground(q[a], q[a + 2]) + this.R[i] * .80; if (q[a + 1] < g) q[a + 1] = g; }
    if (hold < .05) for (let n = 0; n < 2; n++) for (let i = 1; i < N - 1; i++) q[i * 3 + 1] = q[i * 3 + 1] * .5 + (q[i * 3 - 2] + q[i * 3 + 4]) * .25;
    for (let i = 0; i < N; i++) { P[i * 4] = q[i * 3]; P[i * 4 + 1] = q[i * 3 + 1]; P[i * 4 + 2] = q[i * 3 + 2]; P[i * 4 + 3] = this.R[i]; const wet = P[i * 4 + 1] - ground(q[i * 3], q[i * 3 + 2]) > this.R[i] * 1.3; U[i * 4 + 3] = damp(U[i * 4 + 3] || 0, st.flat ?? (wet ? -.06 : .13), 3, dt); }
    return this;
  }
  /** The frame of the head: [position, forward, up]. */
  head(st = {}) { const q = this.q, U = this.U, lk = st.look || 0, pt = st.pitch || 0; let f = norm([q[0] - q[6], q[1] - q[7], q[2] - q[8]]), up = norm([U[0], U[1], U[2]]); if (lk) { const c = Math.cos(lk), s = Math.sin(lk); f = [c * f[0] + s * f[2], f[1], c * f[2] - s * f[0]]; } f = norm([f[0], f[1] + pt, f[2]]); const r = norm(cross(f, up)); up = cross(r, f); return [[q[0], q[1], q[2]], f, up, r]; }
  /** The lowest-effort answer to "how far is this point from the snake", metres, and where along it. */
  near(x, z, from = 0) { let m = 1e9, k = 0; for (let i = from; i < N; i += 2) { const d = Math.hypot(this.q[i * 3] - x, this.q[i * 3 + 2] - z) - this.R[i]; if (d < m) { m = d; k = i; } } return { d: m, u: k / (N - 1) }; }
}
export { dot, sub };
