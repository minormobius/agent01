// WING⁴ / flow: a computed round wing's flow, looked at in three-dimensional slices of the four-dimensional space.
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

/** A streamline of the four-dimensional flow from p0 = [x, y, z, w]: midpoint steps of fixed length h, the time carried along. */
export function streamline(F, p0, { h = 0.04, max = 700 } = {}) {
  const pts = [[...p0, 0]]; let [x, y, z, w] = p0, t = 0;
  for (let n = 0; n < max; n++) {
    const v1 = F.vel4(x, y, z, w), s1 = Math.hypot(...v1); if (s1 < 1e-3) break;
    const k = (0.5 * h) / s1, v2 = F.vel4(x + k * v1[0], y + k * v1[1], z + k * v1[2], w + k * v1[3]), s2 = Math.hypot(...v2); if (s2 < 1e-3) break;
    const dt = h / s2; x += dt * v2[0]; y += dt * v2[1]; z += dt * v2[2]; w += dt * v2[3]; t += dt;
    if (!F.inBox(x, Math.hypot(z, w), y) || F.inWing(x, Math.hypot(z, w), y)) break; pts.push([x, y, z, w, t]);
  }
  return pts;
}
/** A field line of the flow ACROSS the stream at one station x0, in the half-plane (s, y). Not a path any fluid takes. */
export function crossline(F, x0, s0, y0, { h = 0.03, max = 500, dir = 1 } = {}) {
  const pts = [[s0, y0, 0]]; let s = s0, y = y0, t = 0; const v = (s, y) => { const f = F.at(x0, Math.abs(s), y); return [s < 0 ? -f[1] : f[1], f[2]]; };
  for (let n = 0; n < max; n++) {
    const v1 = v(s, y), q1 = Math.hypot(...v1); if (q1 < 2e-4) break; const k = (dir * 0.5 * h) / q1, v2 = v(s + k * v1[0], y + k * v1[1]), q2 = Math.hypot(...v2); if (q2 < 2e-4) break;
    const dt = h / q2; s += dir * dt * v2[0]; y += dir * dt * v2[1]; t += dt; if (s < 0.02 || !F.inBox(x0, s, y) || F.inWing(x0, s, y)) break; pts.push([s, y, t]);
  }
  return pts;
}

/* ---------- colour ---------- */
const PMAX = 0.3;                      // pressure (in rho U^2) at which the scale saturates; Cp = 2p
export function pcol(p) { const c = Math.max(-1, Math.min(1, p / PMAX)), m = Math.abs(c), n = [0.84, 0.82, 0.78], e = c < 0 ? [0.16, 0.56, 1.0] : [1.0, 0.33, 0.24]; return [n[0] + (e[0] - n[0]) * m, n[1] + (e[1] - n[1]) * m, n[2] + (e[2] - n[2]) * m, m]; }

/* ---------- geometry for the two views ---------- */
// view "along": the slice w = w0, drawn in (x, y, z). view "across": the slice x = x0, drawn in (z, y, w).
export function buildAlong(F, w0, opt) {
  const a = F.a, lines = [], tris = [], sheet = [];
  if (opt.lines) {
    const zmax = a + 1.6, rows = [[0.16, [1.0, 0.82, 0.48]], [-0.22, [0.44, 0.88, 1.0]]];
    for (const [dy, col] of rows) for (let z = -zmax; z <= zmax + 1e-9; z += 0.4) {
      const y0 = dy - Math.tan(F.alpha) * 0 + 0.0, L = streamline(F, [-2.9, y0, z, w0]); if (L.length < 2) continue;
      lines.push({ pts: L.map((p) => [p[0], p[1], p[2]]), t: L.map((p) => p[4]), col, fade: L.map((p) => Math.min(1, Math.abs(p[3] - w0) / 0.6)) });
    }
  }
  if (Math.abs(w0) < a) {               // the wing in this slice: a strip of half-width sqrt(a^2 - w0^2)
    const NT = 48, rings = [Math.abs(w0) + 1e-4]; for (const s of F.M.skin.s) if (s > Math.abs(w0) + 0.02) rings.push(s); rings[rings.length - 1] = a;
    for (const sg of [1, -1]) {
      for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < NT; i++) {
        const quad = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([ii, jj]) => { const th = (2 * Math.PI * ii) / NT, s = rings[jj], [x, y] = F.section(th); return { p: [x, y, sg * Math.sqrt(Math.max(0, s * s - w0 * w0))], c: opt.skin ? pcol(F.skinP(th, Math.min(s, a - 0.02))) : [0.62, 0.64, 0.7, 1] }; });
        tris.push(quad[0], quad[1], quad[2], quad[0], quad[2], quad[3]);
      }
      const ze = sg * Math.sqrt(a * a - w0 * w0);     // the rim's flat face
      for (let i = 0; i < NT; i++) { const [x1, y1] = F.section((2 * Math.PI * i) / NT), [x2, y2] = F.section((2 * Math.PI * (i + 1)) / NT), g = [0.5, 0.52, 0.58, 1]; tris.push({ p: [0, 0, ze], c: g }, { p: [x1, y1, ze], c: g }, { p: [x2, y2, ze], c: g }); }
    }
  }
  if (opt.sheet) {                      // pressure on the plane z = z0 of this slice: the section diagram
    const z0 = opt.sheetZ, s = Math.hypot(z0, w0), X = F.X, Y = F.Y, P = (i, k) => { const x = X[i], y = Y[k]; return { p: [x, y, z0], c: F.inWing(x, s, y, 0.004) ? [0, 0, 0, 0] : pcol(F.at(x, s, y)[3]) }; };
    for (let k = 0; k + 1 < Y.length; k++) for (let i = 0; i + 1 < X.length; i++) { const q = [P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1)]; sheet.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  }
  return { lines, tris, sheet, centre: [2.2, 0, 0], span: 7.5 };
}
export function buildAcross(F, x0, opt) {
  const a = F.a, lines = [], tris = [], sheet = [], NA = 48;
  // where the station cuts the section: two points of the ellipse, or none
  const A = 0.5 * Math.cos(F.alpha), B = 0.5 * F.tau * Math.sin(F.alpha), R = Math.hypot(A, B), cut = Math.abs(x0) < R ? [Math.atan2(B, A) + Math.acos(x0 / R), Math.atan2(B, A) - Math.acos(x0 / R)] : null;
  if (cut) {
    const ys = cut.map((th) => F.section(th)[1]), SK = F.M.skin.s.slice(); SK[0] = 0; SK[SK.length - 1] = a;
    cut.forEach((th, side) => { for (let j = 0; j + 1 < SK.length; j++) for (let i = 0; i < NA; i++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([ii, jj]) => { const ph = (2 * Math.PI * ii) / NA, s = SK[jj]; return { p: [s * Math.cos(ph), ys[side], s * Math.sin(ph)], c: opt.skin ? pcol(F.skinP(th, Math.min(Math.max(s, 1e-3), a - 0.02))) : [0.62, 0.64, 0.7, 1] }; });
      tris.push(q[0], q[1], q[2], q[0], q[2], q[3]); } });
    for (let i = 0; i < NA; i++) { const p1 = (2 * Math.PI * i) / NA, p2 = (2 * Math.PI * (i + 1)) / NA, g = [0.5, 0.52, 0.58, 1], P = (ph, y) => ({ p: [a * Math.cos(ph), y, a * Math.sin(ph)], c: g }); tris.push(P(p1, ys[0]), P(p2, ys[0]), P(p2, ys[1]), P(p1, ys[0]), P(p2, ys[1]), P(p1, ys[1])); }
  }
  if (opt.lines) {                       // field lines of the cross-flow in one half-plane, then carried round the span plane
    const half = [], yc = -Math.tan(F.alpha) * Math.max(0, x0) * 0.35;
    for (const [s0, y0, col] of [[a - 0.15, yc + 0.22, [1.0, 0.82, 0.48]], [a - 0.5, yc + 0.34, [1.0, 0.82, 0.48]], [a - 1.0, yc + 0.5, [1.0, 0.7, 0.55]], [a - 1.7, yc + 0.7, [1.0, 0.6, 0.62]], [a - 2.6, yc + 0.9, [1.0, 0.53, 0.78]]]) {
      const f = crossline(F, x0, s0, y0, { dir: 1 }), b = crossline(F, x0, s0, y0, { dir: -1 }), L = b.slice(1).reverse().map((p) => [p[0], p[1], -p[2]]).concat(f); if (L.length > 3) half.push({ L, col }); }
    const NM = 10; for (let m = 0; m < NM; m++) { const ph = (Math.PI * 2 * m) / NM, c = Math.cos(ph), s_ = Math.sin(ph); for (const { L, col } of half) lines.push({ pts: L.map((p) => [p[0] * c, p[1], p[0] * s_]), t: L.map((p) => p[2] * 0.12), col }); }
  }
  if (!cut) { const ring = [], yr = F.section(0)[1]; for (let i = 0; i <= 96; i++) { const ph = (2 * Math.PI * i) / 96; ring.push([a * Math.cos(ph), yr, a * Math.sin(ph)]); } lines.push({ pts: ring, t: ring.map(() => 0.4), col: [0.6, 0.62, 0.7] }); }   // where the rim was, at the trailing edge's height
  if (opt.sheet) {                       // pressure on the plane w = 0 of this volume
    const S = F.S, Y = F.Y, P = (j, k, sg) => { const s = S[j], y = Y[k]; return { p: [sg * s, y, 0], c: F.inWing(x0, s, y, 0.004) ? [0, 0, 0, 0] : pcol(F.at(x0, s, y)[3]) }; };
    for (const sg of [1, -1]) for (let k = 0; k + 1 < Y.length; k++) for (let j = 0; j + 1 < S.length; j++) { const q = [P(j, k, sg), P(j + 1, k, sg), P(j + 1, k + 1, sg), P(j, k + 1, sg)]; sheet.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  }
  return { lines, tris, sheet, centre: [0, 0, 0], span: 7.5 };
}

/* ---------- drawing ---------- */
const VS_LINE = `#version 300 es
in vec3 pos; in vec3 other; in float side; in float tt; in vec4 col; uniform mat4 mvp; uniform vec2 px; uniform float width; out float vt; out vec4 vc;
void main(){ vec4 a = mvp*vec4(pos,1.), b = mvp*vec4(other,1.); vec2 d = (b.xy/b.w - a.xy/a.w)/px; float l = length(d); vec2 n = l > 1e-6 ? vec2(-d.y, d.x)/l : vec2(0.); a.xy += n*side*width*px*a.w; gl_Position = a; vt = tt; vc = col; }`;
const FS_LINE = `#version 300 es
precision mediump float; in float vt; in vec4 vc; uniform float time; out vec4 o;
void main(){ float f = fract(vt/1.6 - time); float d = smoothstep(0.0,0.08,f)*smoothstep(0.42,0.3,f); o = vec4(mix(vc.rgb*0.6, vc.rgb, d), (0.28 + 0.72*d)*vc.a); }`;
const VS_TRI = `#version 300 es
in vec3 pos; in vec4 col; uniform mat4 mvp; out vec4 vc; out vec3 vp; void main(){ gl_Position = mvp*vec4(pos,1.); vc = col; vp = pos; }`;
const FS_TRI = `#version 300 es
precision mediump float; in vec4 vc; in vec3 vp; uniform float solid; uniform vec3 eye; out vec4 o;
void main(){ if (solid > 0.5) { vec3 n = normalize(cross(dFdx(vp), dFdy(vp))); float l = 0.55 + 0.45*abs(dot(n, normalize(eye - vp))); o = vec4(vc.rgb*l, 1.); } else { if (vc.a < 0.02) discard; o = vec4(vc.rgb, 0.62*vc.a); } }`;

function mat4mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); }
function look(eye, c, up) { const z = norm(sub(eye, c)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]); }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export function start(F) {
  const cv = $("view"), gl = cv.getContext("webgl2", { antialias: true, alpha: false }); if (!gl) { $("status").textContent = "This page needs WebGL2."; return null; }
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const PL = prog(VS_LINE, FS_LINE), PT = prog(VS_TRI, FS_TRI);
  const mk = (p, layout, stride) => { const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); let off = 0; for (const [name, n] of layout) { const loc = gl.getAttribLocation(p, name); if (loc >= 0) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, off * 4); } off += n; } return { vao, buf, n: 0 }; };
  const GLn = mk(PL, [["pos", 3], ["other", 3], ["side", 1], ["tt", 1], ["col", 4]], 12), GT = mk(PT, [["pos", 3], ["col", 4]], 7), GS = mk(PT, [["pos", 3], ["col", 4]], 7);
  const fill = (g, arr, stride) => { gl.bindBuffer(gl.ARRAY_BUFFER, g.buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); g.n = arr.length / stride; };
  const triArr = (T) => { const A = new Float32Array(T.length * 7); T.forEach((v, i) => { A.set(v.p, i * 7); A.set(v.c, i * 7 + 3); }); return A; };
  const S = { view: "along", w0: 0, x0: 2, lines: true, skin: true, sheet: false, sheetZ: 0, yaw: -0.75, pitch: 0.42, dist: 15, centre: [2.2, 0, 0], spin: false, stats: {} };
  function rebuild() {
    const G = S.view === "along" ? buildAlong(F, S.w0, S) : buildAcross(F, S.x0, S); S.centre = G.centre;
    let n = 0; for (const L of G.lines) n += L.pts.length - 1; const A = new Float32Array(n * 6 * 12); let o = 0;
    for (const L of G.lines) for (let i = 0; i + 1 < L.pts.length; i++) { const al = (j) => 1 - 0.85 * (L.fade ? L.fade[j] : 0);
      for (const [e, sd] of [[0, -1], [0, 1], [1, 1], [0, -1], [1, 1], [1, -1]]) { const p = L.pts[i + e], q = L.pts[i + 1 - e]; A.set(p, o); A.set(q, o + 3); A[o + 6] = e ? -sd : sd; A[o + 7] = L.t[i + e]; A.set(L.col, o + 8); A[o + 11] = al(i + e); o += 12; } }
    fill(GLn, A, 12); fill(GT, triArr(G.tris), 7); fill(GS, triArr(G.sheet), 7); S.stats = { lines: G.lines.length, segments: n, tris: G.tris.length / 3, sheet: G.sheet.length / 3 };
  }
  function draw(time) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    if (S.spin) S.yaw += 0.0025;
    const c = S.centre, eye = [c[0] + S.dist * Math.cos(S.pitch) * Math.sin(S.yaw), c[1] + S.dist * Math.sin(S.pitch), c[2] + S.dist * Math.cos(S.pitch) * Math.cos(S.yaw)], mvp = mat4mul(persp(0.7, W / H, 0.1, 200), look(eye, c, [0, 1, 0]));
    gl.viewport(0, 0, W, H); gl.clearColor(0.043, 0.051, 0.075, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
    gl.useProgram(PT); gl.uniformMatrix4fv(gl.getUniformLocation(PT, "mvp"), false, mvp); gl.uniform3fv(gl.getUniformLocation(PT, "eye"), eye); gl.uniform1f(gl.getUniformLocation(PT, "solid"), 1);
    gl.bindVertexArray(GT.vao); gl.drawArrays(gl.TRIANGLES, 0, GT.n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform1f(gl.getUniformLocation(PT, "solid"), 0); gl.bindVertexArray(GS.vao); gl.drawArrays(gl.TRIANGLES, 0, GS.n);
    gl.useProgram(PL); gl.uniformMatrix4fv(gl.getUniformLocation(PL, "mvp"), false, mvp); gl.uniform2f(gl.getUniformLocation(PL, "px"), 2 / W, 2 / H); gl.uniform1f(gl.getUniformLocation(PL, "width"), 1.1 * dpr); gl.uniform1f(gl.getUniformLocation(PL, "time"), (time / 1000) * 0.6);
    gl.bindVertexArray(GLn.vao); gl.drawArrays(gl.TRIANGLES, 0, GLn.n); gl.depthMask(true);
  }
  let drag = null; const pts = new Map();
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; S.spin = false; if ($("spin")) $("spin").checked = false; });
  cv.addEventListener("pointermove", (e) => { if (!pts.has(e.pointerId)) return; const old = pts.get(e.pointerId); if (pts.size === 2) { const other = [...pts.entries()].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(old[0] - other[0], old[1] - other[1]), d1 = Math.hypot(e.clientX - other[0], e.clientY - other[1]); if (d0 > 0) S.dist = Math.max(3, Math.min(40, (S.dist * d0) / d1)); } else { S.yaw -= (e.clientX - old[0]) * 0.008; S.pitch = Math.max(-1.5, Math.min(1.5, S.pitch + (e.clientY - old[1]) * 0.008)); } pts.set(e.pointerId, [e.clientX, e.clientY]); });
  for (const ev of ["pointerup", "pointercancel"]) cv.addEventListener(ev, (e) => pts.delete(e.pointerId));
  cv.addEventListener("wheel", (e) => { e.preventDefault(); S.dist = Math.max(3, Math.min(40, S.dist * Math.exp(e.deltaY * 0.001))); }, { passive: false });
  const loop = (t) => { draw(t); requestAnimationFrame(loop); }; rebuild(); requestAnimationFrame(loop);
  return { S, rebuild, draw };
}

if (typeof document !== "undefined" && $("view")) {
  loadField().then((F) => {
    const app = start(F); if (!app) return; const { S, rebuild } = app, M = F.M; window.__flow = { F, app };
    $("status").textContent = `Round wing, radius ${M.a} chords, 10% section at ${M.alpha}°, chord Reynolds number ${M.Re}: lift coefficient ${M.CL.toFixed(3)}, drag ${M.CD.toFixed(3)}.`;
    const sync = () => {
      S.view = $("mode").value; const along = S.view === "along"; $("cut").min = along ? 0 : -2.5; $("cut").max = along ? M.a + 1 : 8; if (sync.last !== S.view) { $("cut").value = along ? 0 : 2; sync.last = S.view; S.yaw = along ? -0.75 : 0.5; S.pitch = along ? 0.42 : 0.5; }
      const v = +$("cut").value; if (along) S.w0 = v; else S.x0 = v; $("cutname").textContent = along ? "slice at w =" : "station x ="; $("cutv").textContent = v.toFixed(2);
      S.lines = $("lines").checked; S.skin = $("skin").checked; S.sheet = $("sheet").checked; S.sheetZ = +$("sheetz").value; $("sheetzv").textContent = S.sheetZ.toFixed(1); $("sheetzwrap").style.display = along ? "" : "none"; S.spin = $("spin").checked;
      $("what-along").style.display = along ? "" : "none"; $("what-across").style.display = along ? "none" : ""; rebuild();
      $("gone").textContent = along && Math.abs(S.w0) >= M.a ? "This slice misses the wing: it passes outside the rim." : !along && Math.abs(S.x0) > 0.5 ? (S.x0 > 0 ? "Behind the wing: only its wake is in this volume." : "Ahead of the wing.") : "";
    };
    for (const id of ["mode", "cut", "lines", "skin", "sheet", "sheetz", "spin"]) $(id).addEventListener("input", sync); $("sheetz").max = M.a + 1; $("sheetz").min = -(M.a + 1); sync();
  }).catch((e) => { $("status").textContent = "Could not load the flow: " + e.message; });
}
