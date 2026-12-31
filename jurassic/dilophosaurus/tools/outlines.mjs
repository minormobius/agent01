#!/usr/bin/env node
// Side-view silhouettes of every animal, plus the joint positions of the walking
// Dilophosaurus that js/skeleton.js hangs its bones on. Written to js/outlines.js.
//   node tools/outlines.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Rig } from '../engine/rig.js';
const here = dirname(fileURLToPath(import.meta.url));
const buf = gunzipSync(readFileSync(join(here, '../engine/animals.bin.gz'))), n = buf.readUInt32LE(4), head = JSON.parse(buf.subarray(8, 8 + n).toString()), base = 8 + n;

function load(k) {
  const m = head[k], P = [], T = [];
  for (let i = 0; i < m.verts; i++) { const o = base + m.v + i * 24; P.push({ p: [0, 1, 2].map((c) => buf.readInt16LE(o + c * 2) / 32767 * m.R), b: [0, 1, 2, 3].map((c) => buf[o + 12 + c]), w: [0, 1, 2, 3].map((c) => buf[o + 16 + c] / 255) }); }
  for (let i = 0; i < m.tris * 3; i++) T.push(m.big ? buf.readUInt32LE(base + m.i + i * 4) : buf.readUInt16LE(base + m.i + i * 2)); return { P, T };
}
function silhouette(mesh, skin, cell) {
  const pts = mesh.P.map((v) => { let x = 0, y = 0; for (let i = 0; i < 4; i++) { const k = v.b[i] * 12, w = v.w[i]; if (!w) continue; x += w * (skin[k] * v.p[0] + skin[k + 1] * v.p[1] + skin[k + 2] * v.p[2] + skin[k + 3]); y += w * (skin[k + 4] * v.p[0] + skin[k + 5] * v.p[1] + skin[k + 6] * v.p[2] + skin[k + 7]); } return [x, y]; });
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 -= cell * 3; y0 -= cell * 3; const W = Math.ceil((x1 - x0) / cell) + 4, H = Math.ceil((y1 - y0) / cell) + 4, G = new Uint8Array(W * H);
  for (let i = 0; i < mesh.T.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => { const p = pts[mesh.T[i + k]]; return [(p[0] - x0) / cell, (p[1] - y0) / cell]; });
    const A = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(A) < 1e-9) continue;
    for (let y = Math.floor(Math.min(a[1], b[1], c[1])); y <= Math.max(a[1], b[1], c[1]) + 1; y++) for (let x = Math.floor(Math.min(a[0], b[0], c[0])); x <= Math.max(a[0], b[0], c[0]) + 1; x++) {
      const u = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / A, v = ((c[0] - b[0]) * (y - b[1]) - (c[1] - b[1]) * (x - b[0])) / A, w = 1 - u - v; if (u >= -0.02 && v >= -0.02 && w >= -0.02 && x >= 0 && y >= 0 && x < W && y < H) G[y * W + x] = 1;
    }
  }
  // trace every boundary, keep the ones that matter
  const next = new Map(), key = (x, y) => y * (W + 1) + x, g = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : G[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g(x, y)) { const E = (a, b, c, d) => { const k = key(a, b); (next.get(k) || next.set(k, []).get(k)).push([c, d]); }; if (!g(x, y - 1)) E(x, y, x + 1, y); if (!g(x + 1, y)) E(x + 1, y, x + 1, y + 1); if (!g(x, y + 1)) E(x + 1, y + 1, x, y + 1); if (!g(x - 1, y)) E(x, y + 1, x, y); }
  const loops = []; for (const [k0] of next) while (next.get(k0)?.length) { const L = []; let k = k0; for (;;) { const e = next.get(k); if (!e || !e.length) break; const q = e.pop(); L.push(q); k = key(...q); if (k === k0) break; } if (L.length > 40) loops.push(L); }
  return loops.map((L) => { // smooth the stair-steps, then thin
    let P = L.map(([x, y]) => [x0 + (x - 0.5) * cell, y0 + (y - 0.5) * cell]); for (let r = 0; r < 3; r++) P = P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
    const keep = rdp(P, cell * 0.45); return 'M' + keep.map((p) => (p[0] * 100).toFixed(1) + ' ' + (-p[1] * 100).toFixed(1)).join('L') + 'Z';
  }).join('');
}
function rdp(P, e) { const out = new Uint8Array(P.length); out[0] = 1; const mid = P.length >> 1; out[mid] = 1; const go = (a, b) => { let m = 0, mi = -1; const A = P[a], B = P[b % P.length], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1e-9; for (let i = a + 1; i < b; i++) { const d = Math.abs((P[i][0] - A[0]) * dy - (P[i][1] - A[1]) * dx) / l; if (d > m) { m = d; mi = i; } } if (m > e) { out[mi] = 1; go(a, mi); go(mi, b); } }; go(0, mid); go(mid, P.length); return P.filter((_, i) => out[i]); }

const O = {};
for (const [k, v, phase, cell] of [['dilophosaurus', 1.9, 0.42, 0.012], ['syntarsus', 1.4, 0.42, 0.006], ['scutellosaurus', 0.9, 0.42, 0.003], ['sarahsaurus', 1.2, 0.42, 0.01], ['kayentatherium', 0.7, 0.3, 0.003], ['calsoyasuchus', 0.4, 0.3, 0.005], ['kayentachelys', 0.2, 0.3, 0.002]]) {
  const r = new Rig(k, 1); r.t = 0; let x = -v * 4; for (let i = 0; i < 240; i++) { x += v / 60; r.pose({ x, z: 0, yaw: 0, v, yawRate: 0 }, 1 / 60, () => 0); }
  for (let i = 0; i < 600 && Math.abs(((r.gait.phase - phase + 1.5) % 1) - 0.5) > 0.012; i++) { x += v / 60; r.pose({ x, z: 0, yaw: 0, v, yawRate: 0 }, 1 / 60, () => 0); }
  const s = Float32Array.from(r.skin); for (let i = 0; i < 32; i++) s[i * 12 + 3] -= x; O[k] = { path: silhouette(load(k), s, cell) };
  if (k === 'dilophosaurus') { const J = {}; r.bones.forEach((b, i) => { const a = r.P[i], R = r.R[i], d = [0, 1, 2].map((c) => b.b[c] - b.a[c]); const e = [0, 1].map((c) => a[c] + R[0][c] * d[0] + R[1][c] * d[1] + R[2][c] * d[2]); J[b.name] = [a[0] - x, a[1], e[0] - x, e[1]].map((q) => +(q * 100).toFixed(1)); }); const h = r.index.head, jw = r.index.jaw; O[k].joints = J; O[k].headTilt = +Math.atan2(r.R[h][0][1], r.R[h][0][0]).toFixed(4); }
}
writeFileSync(join(here, '../js/outlines.js'), '// GENERATED by tools/outlines.mjs from the sculpted animals. Centimetres, y down.\nexport const OUTLINES = ' + JSON.stringify(O) + ';\n');
for (const k in O) console.log(k, O[k].path.length);
