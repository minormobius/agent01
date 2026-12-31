// The ball: 202,888 unit triangles, seven at every closed corner. Reads what build/bake.cpp wrote and works out who touches whom. No drawing here.
// Corners go ring by ring, triangles in the order they grew, so the ball with n layers is always the first `upto[n]` triangles.

export async function load(url, progress = () => {}) {
  const res = await fetch(url); if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const total = +res.headers.get('content-length') || 2041280; let got = 0;
  const seen = res.body.pipeThrough(new TransformStream({ transform(chunk, out) { got += chunk.length; progress(Math.min(1, got / total)); out.enqueue(chunk); } }));
  const bytes = new Uint8Array(await new Response(seen).arrayBuffer());
  // some servers undo the gzip on the way: look at the bytes, not at the name
  const raw = bytes[0] === 0x1f && bytes[1] === 0x8b ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : bytes.buffer;
  return parse(raw);
}

export function parse(buf) {
  const head = new Int32Array(buf, 0, 4), [magic, V, F, R] = head; if (magic !== 0x31564553) throw new Error('not a ball');
  const start = new Uint32Array(buf, 16, R + 1).slice(), s = new Float32Array(buf, 20 + 4 * R, 1)[0], B = new Uint8Array(buf); let o = 24 + 4 * R;
  const x = new Float32Array(3 * V);
  for (let k = 0; k < 3; k++, o += 3 * V) for (let v = 0; v < V; v++) x[3 * v + k] = ((B[o + v] | B[o + V + v] << 8 | B[o + 2 * V + v] << 16) << 8 >> 8) / s;
  const tri = new Int32Array(3 * F), back = (z) => (z & 1 ? -(z + 1) / 2 : z / 2);
  for (let k = 0; k < 3; k++, o += 3 * F) for (let i = 0; i < F; i++) { const d = back(B[o + i] | B[o + F + i] << 8 | B[o + 2 * F + i] << 16); tri[3 * i + k] = k ? tri[3 * i] + d : (i ? tri[3 * i - 3] : 0) + d; }
  const shade = new Uint8Array(buf, o, 3 * F).slice();

  const ring = new Uint8Array(V); for (let r = 0; r < R; r++) ring.fill(r, start[r], start[r + 1]);
  const deg = new Uint8Array(V); for (const v of tri) deg[v]++;
  // triangles at each corner, then who lies over each side: side k of triangle i runs from its corner k to corner k+1; next[3i+k] is 3j+l, or -1 at an edge of the sheet
  const first = new Uint32Array(V + 1); for (let v = 0; v < V; v++) first[v + 1] = first[v] + deg[v];
  const at = new Uint32Array(3 * F), fill = first.slice(); for (let q = 0; q < 3 * F; q++) at[fill[tri[q]]++] = q;
  const next = new Int32Array(3 * F).fill(-1), up = (q) => (q % 3 === 2 ? q - 2 : q + 1);
  for (let q = 0; q < 3 * F; q++) { const a = tri[q], b = tri[up(q)]; for (let i = first[b]; i < first[b + 1]; i++) if (tri[up(at[i])] === a) next[q] = at[i]; }
  const upto = new Uint32Array(R); for (let i = 0; i < F; i++) upto[ring[tri[3 * i]] + 1]++; for (let r = 1; r < R; r++) upto[r] += upto[r - 1];
  const normal = new Float32Array(3 * F), P = (v, k) => x[3 * v + k];
  for (let i = 0; i < F; i++) {
    const a = tri[3 * i], b = tri[3 * i + 1], c = tri[3 * i + 2], u = [0, 1, 2].map((k) => P(b, k) - P(a, k)), w = [0, 1, 2].map((k) => P(c, k) - P(a, k));
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); for (let k = 0; k < 3; k++) normal[3 * i + k] = n[k] / l;
  }
  let radius = 0; for (let v = 0; v < V; v++) radius = Math.max(radius, Math.hypot(x[3 * v], x[3 * v + 1], x[3 * v + 2]));
  // ring by ring: corners that are there, and those that never get their seven
  const rings = []; for (let r = 0; r < R; r++) { let left = 0; for (let v = start[r]; v < start[r + 1]; v++) left += deg[v] < 7; rings.push({ there: start[r + 1] - start[r], left: r < R - 1 ? left : null }); }
  return { V, F, R, layers: R - 1, start, x, tri, shade, ring, deg, first, at, next, upto, normal, radius, rings };
}

// ---- rays: which triangle does one meet first? Cells of side 1.
export function makeGrid(ball) {
  const { x, tri, F } = ball, G = 2 * Math.ceil(ball.radius) + 2, h = G / 2, clamp = (u) => Math.max(0, Math.min(G - 1, Math.floor(u) + h)), count = new Uint32Array(G * G * G + 1);
  const each = (i, f) => {
    const [a, b, c] = [3 * tri[3 * i], 3 * tri[3 * i + 1], 3 * tri[3 * i + 2]], lo = [0, 0, 0], hi = [0, 0, 0];
    for (let k = 0; k < 3; k++) { lo[k] = clamp(Math.min(x[a + k], x[b + k], x[c + k])); hi[k] = clamp(Math.max(x[a + k], x[b + k], x[c + k])); }
    for (let X = lo[0]; X <= hi[0]; X++) for (let Y = lo[1]; Y <= hi[1]; Y++) for (let Z = lo[2]; Z <= hi[2]; Z++) f((X * G + Y) * G + Z);
  };
  for (let i = 0; i < F; i++) each(i, (c) => { count[c + 1]++; }); for (let c = 0; c < G * G * G; c++) count[c + 1] += count[c];
  const list = new Uint32Array(count[G * G * G]), fill = count.slice(); for (let i = 0; i < F; i++) each(i, (c) => { list[fill[c]++] = i; });
  // nearest triangle along p + s d, s < reach, among the first `limit`, not `own`; `ok(point)` can turn a hit down
  return function ray(p, d, reach, limit = F, own = -1, ok = null) {
    let best = reach, who = -1, s = 0, last = -1, [px, py, pz] = p; const [dx, dy, dz] = d;
    while (s < best) {
      const qx = px + s * dx, qy = py + s * dy, qz = pz + s * dz;
      if (Math.abs(qx) < h && Math.abs(qy) < h && Math.abs(qz) < h) {
        const c = (clamp(qx) * G + clamp(qy)) * G + clamp(qz);
        if (c !== last) {
          last = c;
          for (let j = count[c]; j < count[c + 1]; j++) {
            const i = list[j]; if (i >= limit || i === own) continue;
            const a = 3 * tri[3 * i], b = 3 * tri[3 * i + 1], e = 3 * tri[3 * i + 2];
            const ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2], vx = x[e] - x[a], vy = x[e + 1] - x[a + 1], vz = x[e + 2] - x[a + 2];
            const wx = dy * vz - dz * vy, wy = dz * vx - dx * vz, wz = dx * vy - dy * vx, z = ux * wx + uy * wy + uz * wz; if (Math.abs(z) < 1e-12) continue;
            const tx = px - x[a], ty = py - x[a + 1], tz = pz - x[a + 2], m = (tx * wx + ty * wy + tz * wz) / z; if (m < 0 || m > 1) continue;
            const kx = ty * uz - tz * uy, ky = tz * ux - tx * uz, kz = tx * uy - ty * ux, n = (dx * kx + dy * ky + dz * kz) / z; if (n < 0 || m + n > 1) continue;
            const t = (vx * kx + vy * ky + vz * kz) / z; if (t > 1e-6 && t < best && (!ok || ok([px + t * dx, py + t * dy, pz + t * dz]))) { best = t; who = i; }
          }
        }
      }
      let step = 1e9; for (const [a, b] of [[qx, dx], [qy, dy], [qz, dz]]) if (b > 1e-9) step = Math.min(step, (Math.floor(a) + 1 - a) / b); else if (b < -1e-9) step = Math.min(step, (Math.floor(a) - a) / b);
      s += Math.max(step, 0) + 1e-6;
    }
    return { who, s: best };
  };
}
