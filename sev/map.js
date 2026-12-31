// What the ant's world looks like to somebody who does not see the folding: the plane of constant negative curvature, tiled by equal triangles, seven at a corner.
// Points are [x, y, t] with t^2 - x^2 - y^2 = 1. The ant stands at [0, 0, 1] and looks along +y. Straight lines of the walk are straight here too, but for a small kink at each side.
const A = 2 * Math.PI / 7, SIDE = Math.acosh(Math.cos(A) / (1 - Math.cos(A))), in_ = (p, q) => p[0] * q[0] + p[1] * q[1] - p[2] * q[2];
const R = (() => { const c = Math.sqrt((1 + 2 * Math.cosh(SIDE)) / 3); return [Math.sqrt(c * c - 1), c]; })();       // distance from the middle of a triangle to its corners
const HOME = [0, 1, 2].map((k) => [R[0] * Math.cos(2 * Math.PI * k / 3), R[0] * Math.sin(2 * Math.PI * k / 3), R[1]]), FLAT = [0, 1, 2].map((k) => [Math.cos(2 * Math.PI * k / 3), Math.sin(2 * Math.PI * k / 3)]);
const norm = (p) => { const s = Math.sqrt(-in_(p, p)); return p.map((q) => q / s); };

// all triangles whose middle is nearer than t = reach, walking over creases: [{ t: triangle, h: its three corners }]
export function layout(ant, reach = 40) {
  const { ball, limit } = ant, w = ant.bary(), at = norm([0, 1, 2].map((j) => w[0] * HOME[0][j] + w[1] * HOME[1][j] + w[2] * HOME[2][j]));
  // move `at` to the middle, then turn the heading to +y
  const [a, b, t] = at, boost = (p) => { const s = a * p[0] + b * p[1], c = s / (1 + t) - p[2]; return [p[0] + a * c, p[1] + b * c, t * p[2] - s]; };
  const g = ant.d, e = [0, 1, 2].map((k) => ant.corner(ant.t, k)), u = [0, 1, 2].map((k) => (g[0] * e[k][0] + g[1] * e[k][1] + g[2] * e[k][2]) * 2 / 3), fx = u[0] * FLAT[0][0] + u[1] * FLAT[1][0] + u[2] * FLAT[2][0], fy = u[0] * FLAT[0][1] + u[1] * FLAT[1][1] + u[2] * FLAT[2][1];
  const s = Math.hypot(fx, fy) || 1, cx = fx / s, cy = fy / s, face = ant.up, turn = (p) => [face * (p[0] * cy - p[1] * cx), p[0] * cx + p[1] * cy, p[2]];      // from below, left and right change places
  const out = [{ t: ant.t, h: HOME.map((p) => turn(boost(p))) }], seen = new Set([ant.t]);
  for (let i = 0; i < out.length && out.length < 2600; i++) {
    const { t: tr, h } = out[i];
    for (let k = 0; k < 3; k++) {
      const q = ball.next[3 * tr + k]; if (q < 0 || q >= 3 * limit) continue; const j = (q / 3) | 0; if (seen.has(j)) continue;
      const p = h[k], r = h[(k + 1) % 3], c = h[(k + 2) % 3]; let m = [p[1] * r[2] - p[2] * r[1], p[2] * r[0] - p[0] * r[2], -(p[0] * r[1] - p[1] * r[0])]; const l = Math.sqrt(in_(m, m)); m = m.map((v) => v / l); const f = 2 * in_(c, m), o = c.map((v, y) => v - f * m[y]);
      if ((p[2] + r[2] + o[2]) / 3 > reach) continue; seen.add(j); const H = [0, 0, 0], y = q % 3; H[y] = r; H[(y + 1) % 3] = p; H[(y + 2) % 3] = o; out.push({ t: j, h: H });
    }
  }
  return out;
}
export const disc = (p) => [p[0] / (1 + p[2]), p[1] / (1 + p[2])];                              // to the unit disc
