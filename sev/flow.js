// Water on the ball. It cannot leave the sheet, so every edge of the sheet is a wall, and it runs downhill in pressure (no swirl of its own).
//
//   'both'    the origin triangle pushes it out over one side and takes it back over the other two.
//   'source'  it comes up in the origin triangle and drains over the open rim of the newest ring. 'sink' is the same backwards.
//
// Each triangle is a cell; what runs over a side is the drop in pressure between the two triangles, which is exact for equilateral ones however they are folded.
// Inside a triangle the velocity is then constant (nothing comes or goes), and what leaves one triangle over a side enters the next: streamlines are straight
// pieces that meet at the sides.
//
// For 'both' there is a shorter way. The sheet has no holes, so a stream function lives on its corners: what runs over a side is the difference of its values at the
// two ends. No swirl means that at a closed corner it is the mean of its seven neighbours, except at the two ends of the pushing side; walls mean that it is 0 at
// every corner that never closed. Streamlines are its contours. It has one peak and one pit, the ends of the pushing side, so every contour crosses that side.

const S3 = 1 / (2 * Math.sqrt(3) / 4);                                                         // one over twice the area
function cg(n, apply, b, tol, most, soften = (r, z) => z.set(r)) {
  const p = new Float64Array(n), r = Float64Array.from(b), z = new Float64Array(n + 1), q = new Float64Array(n); soften(r, z); const d = Float64Array.from(z); let rz = 0, rr = 0; for (let i = 0; i < n; i++) { rz += r[i] * z[i]; rr += r[i] * r[i]; } const goal = rr * tol * tol; let it = 0;
  while (rr > goal && it++ < most) { apply(d, q); let dq = 0; for (let i = 0; i < n; i++) dq += d[i] * q[i]; const a = rz / dq; rr = 0; for (let i = 0; i < n; i++) { p[i] += a * d[i]; r[i] -= a * q[i]; rr += r[i] * r[i]; } soften(r, z); let s = 0; for (let i = 0; i < n; i++) s += r[i] * z[i]; const c = s / rz; rz = s; for (let i = 0; i < n; i++) d[i] = z[i] + c * d[i]; }
  return { p, it, left: Math.sqrt(rr) };
}

export function solve(ball, kind, layers = ball.layers) {
  const { tri, next, ring, V } = ball, F = ball.upto[layers], over = new Float64Array(3 * F); let it, psi = null;
  if (kind === 'both') {
    // closed corners of the ball with this many layers, and their neighbours
    const at = new Int32Array(V).fill(-1), who = []; for (let v = 0; v < ball.start[layers]; v++) if (ball.deg[v] === 7) { at[v] = who.length; who.push(v); }
    const n = who.length, nb = new Int32Array(7 * n), num = new Uint8Array(n); for (let q = 0; q < 3 * F; q++) { const i = at[tri[q]]; if (i >= 0) nb[7 * i + num[i]++] = at[tri[q % 3 === 2 ? q - 2 : q + 1]]; }
    const b = new Float64Array(n); b[at[tri[0]]] = 1; const other = at[tri[1]]; if (other >= 0) b[other] = -1;
    const got = cg(n, (d, q) => { for (let i = 0; i < n; i++) { let s = 7 * d[i]; for (let k = 7 * i; k < 7 * i + 7; k++) if (nb[k] >= 0) s -= d[nb[k]]; q[i] = s; } }, b, 1e-15, 400);
    // far out the water is ten thousand million times slower and drowns in the rounding of the whole: go over the corners one by one until each is the mean of its neighbours
    for (let sweep = 0; sweep < 60; sweep++) for (let z = 0; z < n; z++) { const i = sweep & 1 ? z : n - 1 - z; let s = b[i]; for (let k = 7 * i; k < 7 * i + 7; k++) if (nb[k] >= 0) s += got.p[nb[k]]; got.p[i] = s / 7; }
    it = got.it; psi = new Float64Array(V); who.forEach((v, i) => { psi[v] = got.p[i]; }); for (let q = 0; q < 3 * F; q++) over[q] = psi[tri[q]] - psi[tri[q % 3 === 2 ? q - 2 : q + 1]];
  } else {
    const out = (q) => next[q] < 0 || next[q] >= 3 * F ? (ring[tri[q]] === layers && ring[tri[q % 3 === 2 ? q - 2 : q + 1]] === layers ? 2 : 0) : -1;   // an open side of the newest ring lets it out, half a step away
    const gate = new Int8Array(3 * F); for (let q = 0; q < 3 * F; q++) gate[q] = out(q);
    // nothing runs into a pocket with one way in: take triangles with a single open side away until there are none, and number the rest
    const ways = new Uint8Array(F), dry = new Uint8Array(F), q0 = []; for (let i = 0; i < F; i++) { for (let k = 3 * i; k < 3 * i + 3; k++) ways[i] += gate[k] !== 0; if (i && ways[i] < 2) { dry[i] = 1; q0.push(i); } }
    while (q0.length) { const i = q0.pop(); for (let k = 3 * i; k < 3 * i + 3; k++) if (gate[k] < 0) { const j = (next[k] / 3) | 0; if (!dry[j] && --ways[j] < 2 && j) { dry[j] = 1; q0.push(j); } } }
    const num = new Int32Array(F).fill(-1); let N = 0; for (let i = 0; i < F; i++) if (!dry[i]) num[i] = N++;
    // incomplete factors, with what they leave out put back on the diagonal: about a fifth of the rounds that plain conjugate gradients take
    const lo = new Int32Array(3 * N).fill(N), hi = new Int32Array(3 * N).fill(N), full = new Float64Array(N), D = new Float64Array(N), b = new Float64Array(N); b[0] = 1;
    for (let i = 0; i < F; i++) { const n = num[i]; if (n < 0) continue; let l = 3 * n, h = 3 * n; for (let k = 3 * i; k < 3 * i + 3; k++) { if (gate[k] > 0) full[n] += gate[k]; else if (gate[k] < 0) { const j = num[(next[k] / 3) | 0]; if (j < 0) continue; full[n]++; if (j < n) lo[l++] = j; else hi[h++] = j; } } }
    D.set(full); for (let i = 0; i < N; i++) { D[i] = 1 / D[i]; let later = 0; for (let k = 3 * i; k < 3 * i + 3; k++) later += hi[k] < N; for (let k = 3 * i; k < 3 * i + 3; k++) if (hi[k] < N) D[hi[k]] -= D[i] * (1 + 0.98 * (later - 1)); }
    const got = cg(N, (d, q) => { for (let i = 0, k = 0; i < N; i++, k += 3) q[i] = full[i] * d[i] - d[lo[k]] - d[lo[k + 1]] - d[lo[k + 2]] - d[hi[k]] - d[hi[k + 1]] - d[hi[k + 2]]; }, b, 1e-9, 3000,
      (r, z) => { for (let i = 0, k = 0; i < N; i++, k += 3) z[i] = (r[i] + z[lo[k]] + z[lo[k + 1]] + z[lo[k + 2]]) * D[i]; for (let i = N - 1, k = 3 * N - 3; i >= 0; i--, k -= 3) z[i] += (z[hi[k]] + z[hi[k + 1]] + z[hi[k + 2]]) * D[i]; });
    it = got.it; const sign = kind === 'sink' ? -1 : 1; for (let i = 0; i < F; i++) for (let k = 3 * i; k < 3 * i + 3; k++) { const n = num[i], j = gate[k] < 0 ? num[(next[k] / 3) | 0] : -1; over[k] = n < 0 || (gate[k] < 0 && j < 0) ? 0 : sign * (gate[k] < 0 ? got.p[n] - got.p[j] : gate[k] * got.p[n]); }
  }
  // velocity: v(x) = sum over the sides of (what leaves there) (x - corner across) / twice the area
  const v = new Float32Array(3 * F), speed = new Float32Array(F), x = ball.x;
  for (let i = 0; i < F; i++) { for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) { const c = 3 * tri[3 * i + (k + 2) % 3]; s += over[3 * i + k] * ((x[3 * tri[3 * i] + j] + x[3 * tri[3 * i + 1] + j] + x[3 * tri[3 * i + 2] + j]) / 3 - x[c + j]); } v[3 * i + j] = s * S3; } speed[i] = Math.hypot(v[3 * i], v[3 * i + 1], v[3 * i + 2]); }
  return { kind, layers, F, over, v, speed, psi, it, still: kind === 'both' ? 1e-20 : 1e-8 };     // slower than this is nothing but rounding
}

// One streamline from a point of triangle t given by weights w of its corners: a list of [triangle, x, y, z] where it crosses sides, at most `most` long.
// way = 1 downstream, -1 upstream. Ends at a wall, in still water, at the drain, or where it began (closed: true).
export function stream(ball, flow, t, w, most, way = 1, still = flow.still) {
  const { tri, next, x } = ball, { over, speed, F } = flow, pts = [], P = (t, w) => [0, 1, 2].map((j) => w[0] * x[3 * tri[3 * t] + j] + w[1] * x[3 * tri[3 * t + 1] + j] + w[2] * x[3 * tri[3 * t + 2] + j]);
  let at = P(t, w), len = 0; pts.push([t, ...at]); const t0 = t, w0 = w; let closed = false;
  for (let guard = 0; guard < 100000 && len < most; guard++) {
    if (!(speed[t] > still)) break;
    // in weights the velocity is linear: corner c loses what leaves over the side across from it. dw_c/dt = -(over across c) + w_c * (all that leaves), in units of the area
    const o = [over[3 * t + 1] * way, over[3 * t + 2] * way, over[3 * t] * way], sum = o[0] + o[1] + o[2]; if (sum < -1e-9) { const e = P(t, o.map((q) => q / sum)); len += Math.hypot(e[0] - at[0], e[1] - at[1], e[2] - at[2]); pts.push([t, ...e]); break; }   // more comes in than leaves: here it goes down the drain
    let d = o.map((q, c) => (Math.abs(sum) > 1e-9 ? w[c] * sum : 0) - q); const m = (d[0] + d[1] + d[2]) / 3; d = d.map((q) => q - m);
    let s = Infinity, c = -1; for (let k = 0; k < 3; k++) if (d[k] < 0) { const l = Math.max(0, w[k]) / -d[k]; if (l < s) { s = l; c = k; } } if (c < 0) break;
    if (t === t0 && pts.length > 2) { const u = [0, 1, 2].map((k) => w0[k] - w[k]), dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], l = (u[0] * d[0] + u[1] * d[1] + u[2] * d[2]) / dd, miss = Math.hypot(...u.map((q, k) => q - l * d[k])); if (l >= 0 && l <= s && miss < 1e-7) { pts.push([t, ...P(t, w0)]); closed = true; break; } }
    w = w.map((q, k) => (k === c ? 0 : Math.max(0, q + s * d[k]))); const z = w[0] + w[1] + w[2]; w = w.map((q) => q / z); const to = P(t, w); len += Math.hypot(to[0] - at[0], to[1] - at[1], to[2] - at[2]); at = to; pts.push([t, ...at]);
    const k = (c + 1) % 3, q = next[3 * t + k]; if (q < 0 || q >= 3 * F) break;               // side k runs from corner k to k+1, across from corner k+2 = c
    const j = (q / 3) | 0, l = q % 3, nw = [0, 0, 0]; nw[l] = w[(k + 1) % 3]; nw[(l + 1) % 3] = w[k]; t = j; w = nw;
  }
  return { pts, len, closed };
}
