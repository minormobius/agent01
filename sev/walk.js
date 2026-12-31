// An ant on the ball. It stands on one face of one triangle and walks straight: over a crease it keeps its angle to the crease, over an edge of the sheet it
// goes round to the other face. With seven triangles at a corner two ants that set off side by side part for good.
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, s, b, t) => [a[0] * s + b[0] * t, a[1] * s + b[1] * t, a[2] * s + b[2] * t];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const spin = (v, axis, angle) => { const c = Math.cos(angle), s = Math.sin(angle), k = cross(axis, v), d = dot(axis, v) * (1 - c); return [v[0] * c + k[0] * s + axis[0] * d, v[1] * c + k[1] * s + axis[1] * d, v[2] * c + k[2] * s + axis[2] * d]; };

export class Ant {
  constructor(ball) { this.ball = ball; this.limit = ball.F; this.put(0); }
  corner(t, k) { const { x, tri } = this.ball, v = 3 * tri[3 * t + k]; return [x[v], x[v + 1], x[v + 2]]; }
  n(t = this.t) { const n = this.ball.normal; return [n[3 * t], n[3 * t + 1], n[3 * t + 2]]; }
  over(t, k) { const q = this.ball.next[3 * t + k]; return q >= 0 && q < 3 * this.limit ? q : -1; }
  // side k of triangle t: a point on it, its direction, and the direction out of the triangle in its plane
  side(t, k) { const a = this.corner(t, k), e = unit(mix(this.corner(t, (k + 1) % 3), 1, a, -1)); return { a, e, out: cross(e, this.n(t)) }; }
  put(t, p = null, up = 1, dir = null) {
    this.t = t; this.up = up; const [a, b, c] = [0, 1, 2].map((k) => this.corner(t, k)); this.p = p || [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3);
    const n = this.n(), d = dir ? mix(dir, 1, n, -dot(dir, n)) : mix(b, 1, this.p, -1); this.d = unit(Math.hypot(...d) > 1e-6 ? d : mix(b, 1, a, -1)); return this;
  }
  bary() { const w = [0, 1, 2].map((k) => { const s = this.side(this.t, (k + 1) % 3); return Math.max(0, dot(mix(s.a, 1, this.p, -1), s.out)); }), sum = w[0] + w[1] + w[2]; return w.map((q) => q / sum); }   // weight of corner k: how far the side across from it is
  turn(angle) { this.d = unit(spin(this.d, this.n(), angle * this.up)); }                      // seen from above the ant, left is positive
  // walks `far` along the sheet; crossed(kind, side) hears of every crease and rim
  walk(far, crossed = null) {
    for (let guard = 0; far > 0 && guard < 64; guard++) {
      let s = Infinity, k = -1, S = null; for (let j = 0; j < 3; j++) { const q = this.side(this.t, j), v = dot(this.d, q.out); if (v <= 1e-9) continue; const l = Math.max(0, dot(mix(q.a, 1, this.p, -1), q.out)) / v; if (l < s) { s = l; k = j; S = q; } }
      if (s >= far || k < 0) { this.p = mix(this.p, 1, this.d, far); break; }
      this.p = mix(this.p, 1, this.d, s); far -= s; const q = this.over(this.t, k), along = dot(this.d, S.e), out = dot(this.d, S.out);
      if (q < 0) { this.up = -this.up; this.d = unit(mix(S.e, along, S.out, -out)); if (crossed) crossed('rim', this); }
      else { const j = (q / 3) | 0, Q = this.side(j, q % 3); this.t = j; this.d = unit(mix(S.e, along, Q.out, -out)); if (crossed) crossed('crease', this); }
      const n = this.n(), a = this.corner(this.t, 0); this.p = mix(this.p, 1, n, -dot(mix(this.p, 1, a, -1), n));          // stay in the plane
    }
    return this;
  }
  // Where the ant's head points: up and ahead turn gradually near a crease, half of the way on the crease itself, so nothing jumps when it is crossed.
  frame(soft = 0.14) {
    let w = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const S = this.side(this.t, k), l = dot(mix(S.a, 1, this.p, -1), S.out); if (l >= soft) continue; const u = Math.max(0, l / soft), share = 0.5 * (1 - u) * (1 - u) * (1 + 2 * u), q = this.over(this.t, k);
      let angle; if (q < 0) angle = -this.up * Math.PI; else { const j = (q / 3) | 0, in_ = this.side(j, q % 3).out, n = this.n(); angle = Math.atan2(-dot(in_, n), -dot(in_, S.out)); }
      w = mix(w, 1, cross(S.out, this.n()), share * angle);                                    // turns `out` towards the normal by angle
    }
    const a = Math.hypot(...w), n = this.n(), up = [n[0] * this.up, n[1] * this.up, n[2] * this.up]; if (a < 1e-9) return { up, ahead: this.d };
    const axis = [w[0] / a, w[1] / a, w[2] / a]; return { up: spin(up, axis, a), ahead: spin(this.d, axis, a) };
  }
}

// How many triangles away from triangle `from` each triangle is, walking over creases only.
export function steps(ball, from = 0, limit = ball.F) {
  const far = new Int32Array(ball.F).fill(-1), q = new Int32Array(limit); let n = 1; q[0] = from; far[from] = 0;
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const j = ball.next[3 * q[i] + k]; if (j < 0) continue; const t = (j / 3) | 0; if (t < limit && far[t] < 0) { far[t] = far[q[i]] + 1; q[n++] = t; } }
  return far;
}
