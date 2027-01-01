// The Dilophosaurus game's small maths kit, plus what an animal with no feet on
// the ground needs: a frame from yaw, pitch and roll.
export * from '../../dilophosaurus/engine/math.js';
/** 3×3, row-major, taking (forward, up, right) to the world. Yaw turns left from +x; pitch lifts the nose; roll drops the right side. */
export function attitude(yaw, pitch, roll = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const f = [cy * cp, sp, -sy * cp], r0 = [sy, 0, cy], u0 = [r0[1] * f[2] - r0[2] * f[1], r0[2] * f[0] - r0[0] * f[2], r0[0] * f[1] - r0[1] * f[0]];
  const r = [0, 1, 2].map((i) => r0[i] * cr - u0[i] * sr), u = [0, 1, 2].map((i) => u0[i] * cr + r0[i] * sr);
  return [f[0], u[0], r[0], f[1], u[1], r[1], f[2], u[2], r[2]];
}
export const m3 = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
export const v3 = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
/** Turn about the long axis (roll), the upright (yaw) and the crosswise axis (pitch). */
export const about = {
  x: (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
  y: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
  z: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
};
import { mul4 as M4, perspective as PR, lookAt as LA } from '../../dilophosaurus/engine/math.js';
export const mul4 = (a, b) => M4(new Float32Array(16), a, b);
export const perspective = (f, a, n, r) => PR(new Float32Array(16), f, a, n, r);
export const lookAt = (e, a, u) => LA(new Float32Array(16), e, a, u);
export function invert(m) {
  const o = new Float32Array(16), [a, b, c, d, e, f, g, h, i, j, k, l, n, p, q, r] = m, A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g, G = i * p - j * n, H = i * q - k * n, I = i * r - l * n, J = j * q - k * p, K = j * r - l * p, L = k * r - l * q, z = 1 / (A * L - B * K + C * J + D * I - E * H + F * G);
  o.set([f * L - g * K + h * J, c * K - b * L - d * J, p * F - q * E + r * D, k * E - j * F - l * D, g * I - e * L - h * H, a * L - c * I + d * H, q * C - n * F - r * B, i * F - k * C + l * B, e * K - f * I + h * G, b * I - a * K - d * G, n * E - p * C + r * A, j * C - i * E - l * A, f * H - e * J - g * G, a * J - b * H + c * G, p * B - n * D - q * A, i * D - j * B + k * A].map((x) => x * z)); return o;
}
