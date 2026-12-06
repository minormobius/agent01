// WING⁴ / flow: a computed round wing's flow, looked at in a three-dimensional slice of the four-dimensional space.
// The slice is CAD⁴'s: a frame E of four orthonormal directions (three you see, one you cannot) and an offset along
// the unseen one; the pad twists it, the lever moves it. Lines follow the part of the velocity that lies in the slice.
// The field is wing4/field4.py's sampling of a disc4.py steady state: (ux, us, uy, p) on a stretched (x, s, y) grid,
// x along the stream, s the radius in the span plane (z, w), y through the thickness. No dependencies; WebGL2.

const TAG = "disc-a4-al10-Re100-t0.1-h0.05";
const $ = (id) => document.getElementById(id);

/* ---------- the field ---------- */
export async function loadField(base = "../data/", tag = TAG, fetcher = fetch) {
  const M = await (await fetcher(`${base}field-${tag}.json`)).json(), B = new Int16Array(await (await fetcher(`${base}field-${tag}.bin`)).arrayBuffer());
  return makeField(M, B);
}
export function makeField(M, B) {
  const X = Float64Array.from(M.x), S = Float64Array.from(M.s), Y = Float64Array.from(M.y), nx = X.length, ns = S.length, ny = Y.length, N = nx * ns * ny;
  const ch = [0, 1, 2, 3].map((c) => B.subarray(c * N, (c + 1) * N)), skin = B.subarray(4 * N), sc = [1 / M.vscale, 1 / M.vscale, 1 / M.vscale, 1 / M.pscale];
  const al = (M.alpha * Math.PI) / 180, ca = Math.cos(al), sa = Math.sin(al), a = M.a, tau = M.tau;
  const find = (A, v) => { let lo = 0, hi = A.length - 1; if (v <= A[0]) return [0, 0]; if (v >= A[hi]) return [hi - 1, 1]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= v) lo = m; else hi = m; } return [lo, (v - A[lo]) / (A[hi] - A[lo])]; };
  const out = new Float64Array(4);
  /** (ux, us, uy, p) at (x, s, y), trilinear. The returned array is reused. */
  function at(x, s, y) {
    const [i, fx] = find(X, x), [j, fs] = find(S, s), [k, fy] = find(Y, y);
    for (let c = 0; c < 4; c++) { const A = ch[c]; let v = 0;
      for (let dk = 0; dk < 2; dk++) for (let dj = 0; dj < 2; dj++) { const o = ((k + dk) * ns + j + dj) * nx + i, wgt = (dk ? fy : 1 - fy) * (dj ? fs : 1 - fs); v += wgt * (A[o] * (1 - fx) + A[o + 1] * fx); }
      out[c] = v * sc[c]; }
    return out;
  }
  const inBox = (x, s, y) => x >= X[0] && x <= X[nx - 1] && s <= S[ns - 1] && y >= Y[0] && y <= Y[ny - 1];
  const inWing = (x, s, y, grow = 0) => { const xb = x * ca - y * sa, yb = x * sa + y * ca; return s < a + grow && (xb / (0.5 + grow)) ** 2 + (yb / (0.5 * tau + grow)) ** 2 < 1; };
  /** the flow's velocity at a point of the four-dimensional space, [ux, uy, uz, uw] */
  function vel4(x, y, z, w) { const s = Math.hypot(z, w), f = at(x, s, y), q = s > 1e-9 ? f[1] / s : 0; return [f[0], f[2], q * z, q * w]; }
  /** pressure on the skin: theta round the section (0 at the trailing edge, a quarter turn at the top), s the radius */
  function skinP(theta, s) { const nt = M.skin.nt, SK = M.skin.s; let t = (theta / (2 * Math.PI)) * nt - 0.5; t = ((t % nt) + nt) % nt; const i0 = Math.floor(t), ft = t - i0, i1 = (i0 + 1) % nt, [j, fs] = find(SK, s);
    const g = (jj, ii) => skin[jj * nt + ii]; return ((g(j, i0) * (1 - ft) + g(j, i1) * ft) * (1 - fs) + (g(j + 1, i0) * (1 - ft) + g(j + 1, i1) * ft) * fs) / M.pscale; }
  /** the section's surface in the (x, y) plane at angle theta */
  const section = (theta) => { const xb = 0.5 * Math.cos(theta), yb = 0.5 * tau * Math.sin(theta); return [xb * ca + yb * sa, -xb * sa + yb * ca]; };
  return { M, X, S, Y, a, tau, alpha: al, at, vel4, inBox, inWing, skinP, section };
}


/* ---------- the slice: E[0..2] span what you see, E[3] is the direction you cannot; O = off * E[3] is its origin ---------- */
export const PRESETS = { along: { E: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], off: 0 }, across: { E: [[0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1], [1, 0, 0, 0]], off: 2 } };
const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
/** turn the frame by th in the plane of unit 4-vectors a and n (a toward n); returns a new, re-orthonormalised frame */
export function turn(E, a, n, th) { const c = Math.cos(th) - 1, s = Math.sin(th); const R = E.map((v) => { const va = dot4(v, a), vn = dot4(v, n); return v.map((x, i) => x + c * (va * a[i] + vn * n[i]) + s * (va * n[i] - vn * a[i])); });
  for (let i = 0; i < 4; i++) { for (let j = 0; j < i; j++) { const d = dot4(R[i], R[j]); R[i] = R[i].map((x, k) => x - d * R[j][k]); } const l = Math.hypot(...R[i]); R[i] = R[i].map((x) => x / l); } return R; }
export const lift = (E, off, q) => [0, 1, 2, 3].map((i) => off * E[3][i] + q[0] * E[0][i] + q[1] * E[1][i] + q[2] * E[2][i]);
/** the velocity's part in the slice at slice point q: [v0, v1, v2], then the part out of it, then whether the point is in the fluid */
export function sliceVel(F, E, off, q) { const p = lift(E, off, q), s = Math.hypot(p[2], p[3]); if (!F.inBox(p[0], s, p[1]) || F.inWing(p[0], s, p[1])) return null; const v = F.vel4(p[0], p[1], p[2], p[3]); return [dot4(v, E[0]), dot4(v, E[1]), dot4(v, E[2]), dot4(v, E[3])]; }

/** A line that follows the in-slice part of the velocity from q0, both ways: midpoint steps of length h, n each way.
    Each point is [q0, q1, q2, t]; t is the time a marker moving with that in-slice velocity would take. On a slice
    the flow does not leave (w = 0 through the wing's middle) it is a streamline. */
export function sliceLine(F, E, off, q0, { h = 0.04, n = 80 } = {}) {
  const walk = (dir) => { const out = []; let q = q0.slice(), t = 0;
    for (let k = 0; k < n; k++) { const v1 = sliceVel(F, E, off, q); if (!v1) break; const s1 = Math.hypot(v1[0], v1[1], v1[2]); if (s1 < 1e-4) break; const m = q.map((x, i) => x + (dir * 0.5 * h * v1[i]) / s1), v2 = sliceVel(F, E, off, m); if (!v2) break; const s2 = Math.hypot(v2[0], v2[1], v2[2]); if (s2 < 1e-4) break;
      q = q.map((x, i) => x + (dir * h * v2[i]) / s2); if (!sliceVel(F, E, off, q)) break; t += (dir * h) / s2; out.push([q[0], q[1], q[2], t]); } return out; };
  return walk(-1).reverse().concat([[q0[0], q0[1], q0[2], 0]], walk(1));
}

/* ---------- colour ---------- */
const PMAX = 0.3;                      // pressure (in rho U^2) at which the scale saturates; Cp = 2p
export function pcol(p) { const c = Math.max(-1, Math.min(1, p / PMAX)), m = Math.abs(c), n = [0.84, 0.82, 0.78], e = c < 0 ? [0.16, 0.56, 1.0] : [1.0, 0.33, 0.24]; return [n[0] + (e[0] - n[0]) * m, n[1] + (e[1] - n[1]) * m, n[2] + (e[2] - n[2]) * m, m]; }

/* ---------- the wing in the slice ----------
   The wing's skin is three-dimensional: a point of it is (theta round the section, a point (z, w) of the span disc).
   The slice is one linear equation on it, so what you see is the zero set of a function on that parameter volume,
   found by marching tetrahedra there. Any slice works the same way: a strip, a plate, or something between. */
const TETS = [[0, 1, 3, 7], [0, 1, 5, 7], [0, 2, 3, 7], [0, 2, 6, 7], [0, 4, 5, 7], [0, 4, 6, 7]];
function march(n0, n1, n2, per0, per2, vert, out) {
  const m0 = per0 ? n0 : n0 + 1, m1 = n1 + 1, m2 = per2 ? n2 : n2 + 1, N = m0 * m1 * m2, H = new Float32Array(N), V = new Float32Array(N * 7), id = (i, j, k) => ((i % m0) * m1 + j) * m2 + (k % m2), tmp = new Float32Array(8);
  for (let i = 0; i < m0; i++) for (let j = 0; j < m1; j++) for (let k = 0; k < m2; k++) { const o = id(i, j, k); vert(i, j, k, tmp); H[o] = tmp[0]; V.set(tmp.subarray(1, 8), o * 7); }
  const c = new Int32Array(8), emit = (a, b) => { const t = H[a] / (H[a] - H[b]), v = { p: [0, 0, 0], c: [0, 0, 0, 1] }; for (let q = 0; q < 3; q++) v.p[q] = V[a * 7 + q] + t * (V[b * 7 + q] - V[a * 7 + q]); for (let q = 0; q < 4; q++) v.c[q] = V[a * 7 + 3 + q] + t * (V[b * 7 + 3 + q] - V[a * 7 + 3 + q]); return v; };
  for (let i = 0; i < n0; i++) for (let j = 0; j < n1; j++) for (let k = 0; k < n2; k++) {
    let pos = 0; for (let b = 0; b < 8; b++) { c[b] = id(i + (b & 1), j + ((b >> 1) & 1), k + ((b >> 2) & 1)); if (H[c[b]] > 0) pos++; } if (pos === 0 || pos === 8) continue;
    for (const T of TETS) { const in_ = [], ou = []; for (const b of T) (H[c[b]] > 0 ? in_ : ou).push(c[b]);
      if (in_.length === 1 || in_.length === 3) { const [one, three] = in_.length === 1 ? [in_[0], ou] : [ou[0], in_]; out.push(emit(one, three[0]), emit(one, three[1]), emit(one, three[2])); }
      else if (in_.length === 2) { const A = emit(in_[0], ou[0]), B = emit(in_[0], ou[1]), C = emit(in_[1], ou[1]), D = emit(in_[1], ou[0]); out.push(A, B, C, A, C, D); } }
  }
}
export function wingInSlice(F, E, off, skin = true) {
  const a = F.a, tris = [], NTH = 64, NR = 22, NPH = 48, n = E[3], put = (o, x, y, z, w, col) => { const p = [x - off * n[0], y - off * n[1], z - off * n[2], w - off * n[3]]; o[0] = dot4(p, n); o[1] = dot4(p, E[0]); o[2] = dot4(p, E[1]); o[3] = dot4(p, E[2]); o[4] = col[0]; o[5] = col[1]; o[6] = col[2]; o[7] = 1; };
  const grey = [0.62, 0.64, 0.7], rim = [0.5, 0.52, 0.58], rad = (j) => a * Math.sin((0.5 * Math.PI * j) / NR);
  march(NTH, NR, NPH, true, true, (i, j, k, o) => { const th = (2 * Math.PI * i) / NTH, [x, y] = F.section(th), r = rad(j), ph = (2 * Math.PI * k) / NPH; put(o, x, y, r * Math.cos(ph), r * Math.sin(ph), skin ? pcol(F.skinP(th, Math.min(Math.max(r, 1e-3), a - 0.02))) : grey); }, tris);
  march(NTH, 3, NPH, true, true, (i, j, k, o) => { const th = (2 * Math.PI * i) / NTH, [x, y] = F.section(th), u = j / 3, ph = (2 * Math.PI * k) / NPH; put(o, u * x, u * y, a * Math.cos(ph), a * Math.sin(ph), rim); }, tris);   // the rim's flat face
  return tris;
}

/* ---------- what to draw for a slice and a window onto it ---------- */
/** the seed lattice and the step both follow the window: `extent` is the half-height of what you see, `target` its centre (slice coordinates) */
export function resolution(extent) { const d = 2 ** Math.round(Math.log2(extent / 4)); return { d, h: Math.max(0.012, Math.min(0.09, d / 14)), reach: 1.15 * extent }; }
export function buildScene(F, E, off, { target = [0, 0, 0], extent = 5, lines = true, skin = true, sheet = false } = {}) {
  const G = { lines: [], tris: wingInSlice(F, E, off, skin), sheet: [], res: resolution(extent) }, { d, h, reach } = G.res, ca = Math.cos(F.alpha), sa = Math.sin(F.alpha);
  if (lines) { const lo = target.map((t) => Math.ceil((t - reach) / d)), hi = target.map((t) => Math.floor((t + reach) / d)), speeds = [];
    for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) {
      const q = [(i + 0.5) * d, (j + 0.37) * d, (k + 0.5) * d]; if (Math.hypot(q[0] - target[0], q[1] - target[1], q[2] - target[2]) > reach) continue;
      const L = sliceLine(F, E, off, q, { h, n: Math.round((0.55 * reach) / h) }); if (L.length < 4) continue; const p = lift(E, off, q), above = p[0] * sa + p[1] * ca > 0;
      const len = (L.length - 1) * h, T = L[L.length - 1][3] - L[0][3]; if (T > 0) speeds.push(len / T); G.lines.push({ pts: L, col: above ? [1.0, 0.82, 0.48] : [0.44, 0.88, 1.0] }); }
    speeds.sort((x, y) => x - y); G.speed = speeds.length ? speeds[speeds.length >> 1] : 1; }
  if (sheet) { const N = 72, R = 1.1 * extent, at = (i, j) => { const q = [target[0] + R * ((2 * i) / N - 1), target[1] + R * ((2 * j) / N - 1), target[2]], p = lift(E, off, q), s = Math.hypot(p[2], p[3]); return { p: q, c: !F.inBox(p[0], s, p[1]) || F.inWing(p[0], s, p[1], 0.004) ? [0, 0, 0, 0] : pcol(F.at(p[0], s, p[1])[3]) }; };
    const P = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) P.push(at(i, j)); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * (N + 1) + i; G.sheet.push(P[o], P[o + 1], P[o + N + 2], P[o], P[o + N + 2], P[o + N + 1]); } }
  return G;
}

/* ---------- drawing ---------- */
const VS_LINE = `#version 300 es
in vec3 pos; in vec3 other; in float side; in float tt; in vec3 col; uniform mat4 mvp; uniform vec2 px; uniform float width; uniform float dist; uniform float extent; out float vt; out vec3 vc; out float fog;
void main(){ vec4 a = mvp*vec4(pos,1.), b = mvp*vec4(other,1.); vec2 d = (b.xy/b.w - a.xy/a.w)/px; float l = length(d); vec2 n = l > 1e-6 ? vec2(-d.y, d.x)/l : vec2(0.); a.xy += n*side*width*px*a.w; gl_Position = a; vt = tt; vc = col; fog = clamp((a.w - dist)/(1.3*extent), -1., 1.); }`;
const FS_LINE = `#version 300 es
precision mediump float; in float vt; in vec3 vc; in float fog; uniform float time; out vec4 o;
void main(){ float f = fract(vt - time); float d = smoothstep(0.0,0.08,f)*smoothstep(0.42,0.3,f); float far = 1. - 0.7*smoothstep(-0.2, 1., fog); o = vec4(mix(vc*0.6, vc, d), (0.26 + 0.74*d)*far); }`;
const VS_TRI = `#version 300 es
in vec3 pos; in vec4 col; uniform mat4 mvp; out vec4 vc; out vec3 vp; void main(){ gl_Position = mvp*vec4(pos,1.); vc = col; vp = pos; }`;
const FS_TRI = `#version 300 es
precision mediump float; in vec4 vc; in vec3 vp; uniform float solid; uniform vec3 eye; out vec4 o;
void main(){ if (solid > 0.5) { vec3 n = normalize(cross(dFdx(vp), dFdy(vp))); float l = 0.55 + 0.45*abs(dot(n, normalize(eye - vp))); o = vec4(vc.rgb*l, 1.); } else { if (vc.a < 0.02) discard; o = vec4(vc.rgb, 0.62*vc.a); } }`;

function mat4mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); }
function look(eye, c, up) { const z = norm(sub(eye, c)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]); }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const FOV = 0.7, TAN = Math.tan(FOV / 2);

export function start(F) {
  const cv = $("view"), gl = cv.getContext("webgl2", { antialias: true, alpha: false }); if (!gl) { $("status").textContent = "This page needs WebGL2."; return null; }
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const PL = prog(VS_LINE, FS_LINE), PT = prog(VS_TRI, FS_TRI);
  const mk = (p, layout, stride) => { const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); let off = 0; for (const [name, n] of layout) { const loc = gl.getAttribLocation(p, name); if (loc >= 0) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, off * 4); } off += n; } return { vao, buf, n: 0 }; };
  const GLn = mk(PL, [["pos", 3], ["other", 3], ["side", 1], ["tt", 1], ["col", 3]], 11), GT = mk(PT, [["pos", 3], ["col", 4]], 7), GS = mk(PT, [["pos", 3], ["col", 4]], 7);
  const fill = (g, arr, stride) => { gl.bindBuffer(gl.ARRAY_BUFFER, g.buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); g.n = arr.length / stride; };
  const triArr = (T) => { const A = new Float32Array(T.length * 7); for (let i = 0; i < T.length; i++) { A.set(T[i].p, i * 7); A.set(T[i].c, i * 7 + 3); } return A; };
  const S = { E: PRESETS.along.E.map((v) => v.slice()), off: 0, lines: true, skin: true, sheet: false, yaw: -0.75, pitch: 0.42, dist: 15, target: [2.2, 0, 0], spin: false, stats: {}, built: null, onChange: null };
  const extent = () => S.dist * TAN, camera = () => { const cp = Math.cos(S.pitch), sp = Math.sin(S.pitch), cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), back = [cp * sy, sp, cp * cy], r = norm(cross([0, 1, 0], back)), u = cross(back, r); return { back, r, u, eye: S.target.map((t, i) => t + S.dist * back[i]) }; };
  let wingDirty = true, flowDirty = true, flowAt = 0;
  /** the wing follows the slice at once; the lines and the pressure plane follow the slice and the window a moment after they stop moving */
  S.touch = (what) => { if (what !== "window") wingDirty = true; flowDirty = true; flowAt = performance.now() + (what === "now" ? 0 : 140); };
  function rebuildWing() { const T = wingInSlice(F, S.E, S.off, S.skin); fill(GT, triArr(T), 7); S.stats.tris = T.length / 3; wingDirty = false; }
  function rebuildFlow() {
    const G = buildScene(F, S.E, S.off, { target: S.target, extent: extent(), lines: S.lines, skin: false, sheet: S.sheet }); G.tris = null; let n = 0; for (const L of G.lines) n += L.pts.length - 1;
    const A = new Float32Array(n * 6 * 11), k = (G.speed || 1) / (0.22 * extent()); let o = 0;
    for (const L of G.lines) for (let i = 0; i + 1 < L.pts.length; i++) for (const [e, sd] of [[0, -1], [0, 1], [1, 1], [0, -1], [1, 1], [1, -1]]) { const p = L.pts[i + e], q = L.pts[i + 1 - e]; A[o] = p[0]; A[o + 1] = p[1]; A[o + 2] = p[2]; A[o + 3] = q[0]; A[o + 4] = q[1]; A[o + 5] = q[2]; A[o + 6] = e ? -sd : sd; A[o + 7] = p[3] * k; A[o + 8] = L.col[0]; A[o + 9] = L.col[1]; A[o + 10] = L.col[2]; o += 11; }
    fill(GLn, A, 11); fill(GS, triArr(G.sheet), 7); Object.assign(S.stats, { lines: G.lines.length, segments: n, sheet: G.sheet.length / 3, step: G.res.h, spacing: G.res.d, speed: G.speed }); S.built = { extent: extent(), target: S.target.slice() }; flowDirty = false; if (S.onChange) S.onChange();
  }
  const stick = { x: 0, y: 0 }, lever = { y: 0 }, keys = new Set(); let last = performance.now();
  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let tx = stick.x, ty = stick.y, ly = lever.y; if (keys.has("ArrowLeft")) tx -= 1; if (keys.has("ArrowRight")) tx += 1; if (keys.has("ArrowUp")) ty += 1; if (keys.has("ArrowDown")) ty -= 1; if (keys.has("q") || keys.has("[")) ly += 1; if (keys.has("e") || keys.has("]")) ly -= 1;
    if (tx || ty) { const c = camera(), l3 = (v) => [0, 1, 2, 3].map((i) => v[0] * S.E[0][i] + v[1] * S.E[1][i] + v[2] * S.E[2][i]); if (tx) S.E = turn(S.E, l3(c.r), S.E[3], tx * 1.0 * dt); if (ty) S.E = turn(S.E, l3(c.u), S.E[3], ty * 1.0 * dt); S.touch(); }
    if (ly) { S.off = Math.max(-8, Math.min(9, S.off + ly * 2.2 * dt)); S.touch(); }
    if (S.spin) S.yaw += 0.15 * dt;
    if (wingDirty) { rebuildWing(); if (S.onChange) S.onChange(); } if (flowDirty && now >= flowAt) rebuildFlow();
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = camera(), mvp = mat4mul(persp(FOV, W / H, S.dist * 0.02, S.dist * 12 + 40), look(c.eye, S.target, [0, 1, 0]));
    gl.viewport(0, 0, W, H); gl.clearColor(0.043, 0.051, 0.075, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
    gl.useProgram(PT); gl.uniformMatrix4fv(gl.getUniformLocation(PT, "mvp"), false, mvp); gl.uniform3fv(gl.getUniformLocation(PT, "eye"), c.eye); gl.uniform1f(gl.getUniformLocation(PT, "solid"), 1);
    gl.bindVertexArray(GT.vao); gl.drawArrays(gl.TRIANGLES, 0, GT.n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform1f(gl.getUniformLocation(PT, "solid"), 0); gl.bindVertexArray(GS.vao); gl.drawArrays(gl.TRIANGLES, 0, GS.n);
    gl.useProgram(PL); gl.uniformMatrix4fv(gl.getUniformLocation(PL, "mvp"), false, mvp); gl.uniform2f(gl.getUniformLocation(PL, "px"), 2 / W, 2 / H); gl.uniform1f(gl.getUniformLocation(PL, "width"), 1.1 * dpr); gl.uniform1f(gl.getUniformLocation(PL, "time"), (now / 1000) * 0.55); gl.uniform1f(gl.getUniformLocation(PL, "dist"), S.dist); gl.uniform1f(gl.getUniformLocation(PL, "extent"), extent());
    gl.bindVertexArray(GLn.vao); gl.drawArrays(gl.TRIANGLES, 0, GLn.n); gl.depthMask(true);
  }
  /* one finger (or the mouse) looks round; two fingers drag to pan and pinch to zoom; shift or the right button pans with a mouse; the wheel zooms */
  const pts = new Map(), zoomTo = (d) => { S.dist = Math.max(0.5, Math.min(45, d)); S.touch("window"); }, pan = (dx, dy) => { const c = camera(), k = (2 * extent()) / cv.clientHeight; S.target = S.target.map((t, i) => t - k * dx * c.r[i] + k * dy * c.u[i]); S.touch("window"); };
  cv.addEventListener("contextmenu", (e) => e.preventDefault());
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY, e.shiftKey || e.button === 2]); S.spin = false; if ($("spin")) $("spin").checked = false; });
  cv.addEventListener("pointermove", (e) => { const old = pts.get(e.pointerId); if (!old) return; const dx = e.clientX - old[0], dy = e.clientY - old[1];
    if (pts.size >= 2) { const other = [...pts.entries()].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(old[0] - other[0], old[1] - other[1]), d1 = Math.hypot(e.clientX - other[0], e.clientY - other[1]); if (d0 > 0 && d1 > 0) zoomTo((S.dist * d0) / d1); pan(dx / 2, dy / 2); }
    else if (old[2]) pan(dx, dy); else { S.yaw -= dx * 0.008; S.pitch = Math.max(-1.5, Math.min(1.5, S.pitch + dy * 0.008)); }
    old[0] = e.clientX; old[1] = e.clientY; });
  for (const ev of ["pointerup", "pointercancel"]) cv.addEventListener(ev, (e) => pts.delete(e.pointerId));
  cv.addEventListener("wheel", (e) => { e.preventDefault(); zoomTo(S.dist * Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  { // CAD⁴'s pad (twist the slice into the unseen direction, about what you see as across and up) and lever (move it along that direction)
    const pad = $("twist"), knob = $("twistKnob"), lv = $("ana"), lk = $("anaKnob");
    if (pad && lv) {
      const padMove = (e) => { const r = pad.getBoundingClientRect(); let x = ((e.clientX - r.left) / r.width) * 2 - 1, y = ((e.clientY - r.top) / r.height) * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = -y; knob.style.transform = `translate(${x * 30}px, ${y * 30}px)`; }, padEnd = () => { stick.x = stick.y = 0; knob.style.transform = ""; pad.classList.remove("live"); };
      pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture(e.pointerId); pad.classList.add("live"); padMove(e); }); pad.addEventListener("pointermove", (e) => { if (pad.classList.contains("live")) padMove(e); }); pad.addEventListener("pointerup", padEnd); pad.addEventListener("pointercancel", padEnd);
      const lvMove = (e) => { const r = lv.getBoundingClientRect(), y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)); lever.y = -y; lk.style.transform = `translateY(${y * 40}px)`; }, lvEnd = () => { lever.y = 0; lk.style.transform = ""; lv.classList.remove("live"); };
      lv.addEventListener("pointerdown", (e) => { lv.setPointerCapture(e.pointerId); lv.classList.add("live"); lvMove(e); }); lv.addEventListener("pointermove", (e) => { if (lv.classList.contains("live")) lvMove(e); }); lv.addEventListener("pointerup", lvEnd); lv.addEventListener("pointercancel", lvEnd);
    }
    addEventListener("keydown", (e) => { if (["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return; if (e.key.startsWith("Arrow")) e.preventDefault(); keys.add(e.key); }); addEventListener("keyup", (e) => keys.delete(e.key));
  }
  S.preset = (name) => { const P = PRESETS[name]; S.E = P.E.map((v) => v.slice()); S.off = P.off; S.target = name === "along" ? [2.2, 0, 0] : [0, 0, 0]; S.dist = 15; S.yaw = name === "along" ? -0.75 : 0.5; S.pitch = name === "along" ? 0.42 : 0.5; S.touch("now"); };
  const loop = (t) => { draw(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  return { S, extent };
}

if (typeof document !== "undefined" && $("view")) {
  loadField().then((F) => {
    const app = start(F); if (!app) return; const { S } = app, M = F.M; window.__flow = { F, app };
    $("status").textContent = `Round wing, radius ${M.a} chords, 10% section at ${M.alpha}°, chord Reynolds number ${M.Re}: lift coefficient ${M.CL.toFixed(3)}, drag ${M.CD.toFixed(3)}.`;
    const name = (v) => { const parts = []; "xyzw".split("").forEach((c, i) => { if (Math.abs(v[i]) > 0.02) parts.push(`${v[i] < 0 ? "−" : parts.length ? "+" : ""}${Math.abs(v[i]) > 0.995 ? "" : Math.abs(v[i]).toFixed(2) + " "}${c}`); }); return parts.join(" ").replace(/ \+/g, " + ").replace(/ −/g, " − "); };
    S.onChange = () => { const st = S.stats, out = Math.abs(S.E[3][0]);
      $("slice").textContent = `you cannot see: ${name(S.E[3])} · the slice sits at ${S.off.toFixed(2)} along it`;
      $("stream").textContent = out < 0.02 ? "the stream lies in your slice" : out > 0.98 ? "the stream runs straight through your slice: what is drawn is the flow across it" : `${Math.round(out * 100)}% of the stream runs out of your slice`;
      $("res").textContent = st.lines === undefined ? "" : `${st.lines} lines, ${st.spacing} chords apart, steps of ${st.step.toFixed(3)}`;
      $("gone").textContent = st.tris === 0 ? "This slice misses the wing." : ""; };
    $("presetAlong").addEventListener("click", () => S.preset("along")); $("presetAcross").addEventListener("click", () => S.preset("across"));
    for (const id of ["lines", "skin", "sheet", "spin"]) $(id).addEventListener("input", () => { S.lines = $("lines").checked; S.skin = $("skin").checked; S.sheet = $("sheet").checked; S.spin = $("spin").checked; S.touch("now"); });
  }).catch((e) => { $("status").textContent = "Could not load the flow: " + e.message; });
}
