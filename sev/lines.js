// Streamlines as ribbons. Each piece: from, to, the normal of its triangle, way along the line, length of the line, a number to set lines apart, strength 0..1. 13 floats.
import { stream } from './flow.js';
export const FLOATS = 13;
// speeds run over many powers of ten: strength is the logarithm, from the weakest to the strongest of the picture
export function scale(flow, among = null) { const s = (among ? among.map((t) => flow.speed[t]) : Array.from(flow.speed.subarray(0, flow.F))).filter((q) => q > flow.still).sort((a, b) => a - b), lo = Math.log10(s[Math.floor(s.length * 0.03)] || 1e-20), hi = Math.log10(s[s.length - 1] || 1); return (q) => (q > flow.still ? Math.max(0.02, Math.min(1, (Math.log10(q) - lo) / Math.max(hi - lo, 0.5))) : 0); }
// One line through each seed [triangle, weights], half of `long` up and half down; strength + 2 marks the long ones from home.
export function trace(ball, flow, seeds, long, strength, tags, mark = 0) {
  const out = [], m = ball.normal;
  seeds.forEach(([t, w], n) => {
    if (!(flow.speed[t] > flow.still)) return; const on = stream(ball, flow, t, w, long / 2, 1), back = on.closed ? { pts: [] } : stream(ball, flow, t, w, long / 2, -1); back.pts.reverse();
    const L = [back.pts, on.pts].reduce((s, p) => s + p.slice(1).reduce((q, c, i) => q + Math.hypot(c[1] - p[i][1], c[2] - p[i][2], c[3] - p[i][3]), 0), 0); if (L < 0.2) return;
    // upstream points were found walking back: the piece between two of them lies in the triangle of the later one of that walk, which is now the earlier one
    let s = 0; const put = (p, q, t) => { const l = Math.hypot(q[1] - p[1], q[2] - p[2], q[3] - p[3]); if (l < 1e-6) return; out.push(p[1], p[2], p[3], q[1], q[2], q[3], m[3 * t], m[3 * t + 1], m[3 * t + 2], s, L, tags(n), mark + strength(flow.speed[t])); s += l; };
    for (let i = 0; i + 1 < back.pts.length; i++) put(back.pts[i], back.pts[i + 1], back.pts[i][0]); for (let i = 0; i + 1 < on.pts.length; i++) put(on.pts[i], on.pts[i + 1], on.pts[i + 1][0]);
  });
  return out;
}
const random = (seed) => { let r = seed; return () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648); };
export function lines(ball, flow, { count = 1000, long = 6, seed = 1, among = null, strength = scale(flow, among) }) {
  const rnd = random(seed), N = among ? among.length : flow.F, seeds = []; for (let j = 0; j < count; j++) { const i = Math.min(N - 1, Math.floor((j + rnd()) * N / count)); let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } seeds.push([among ? among[i] : i, [1 - a - b, a, b]]); }
  return new Float32Array(trace(ball, flow, seeds, long, strength, (n) => (n * 0.7548777) % 1));
}
// Whole ways from home. For 'both' the seeds lie on the pushing side, ever closer to its still point, where the loops that stray furthest cross it.
export function ways(ball, flow, count = 44) {
  const seeds = []; if (flow.kind === 'both') { const a = flow.psi[ball.tri[0]], b = flow.psi[ball.tri[1]], zero = a / (a - b); for (let j = 0; j < count; j++) { const q = 10 ** (-9.5 * ((j >> 1) + 0.5) / (count / 2)), u = j & 1 ? zero + (1 - zero) * q : zero - zero * q; seeds.push([0, [1 - u - 5e-13, u - 5e-13, 1e-12]]); } }
  else for (let j = 0; j < count; j++) { const u = (j + 0.5) / count * 3, k = Math.floor(u), f = u - k, w = [0.1, 0.1, 0.1]; w[k] += 0.7 * (1 - f); w[(k + 1) % 3] += 0.7 * f; seeds.push([0, w]); }
  return new Float32Array(trace(ball, flow, seeds, flow.kind === 'both' ? 240 : 400, scale(flow), (n) => (n * 0.618034) % 1, 2));
}
