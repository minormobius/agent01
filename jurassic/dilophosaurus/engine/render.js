// The renderer: WebGL2, one shadow map, no dependencies. It draws what it is
// handed and decides nothing — game rules live in sim.js, poses in rig.js.

import * as SH from './shaders.js';
import { mat4, mul4, perspective, ortho, lookAt, clamp, lerp, smooth, norm, sub, add, mul, dot, cross, rng, mix3, noise2 } from './math.js';
import { SIZE, HALF, CELL, N, riverX, riverW, heightAt, duneness, across } from './world.js';

const ATT = { shadow: 6, height: 7 };

function program(gl, [vs, fs]) {
  const p = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); p['s' + t] = s; gl.attachShader(p, s); }
  gl.linkProgram(p); return p;
}
function finish(gl, p) {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader: ' + (gl.getShaderInfoLog(p['s' + gl.VERTEX_SHADER]) || '') + (gl.getShaderInfoLog(p['s' + gl.FRAGMENT_SHADER]) || '') + (gl.getProgramInfoLog(p) || ''));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

/** The year's light. t runs 0…1 from the start of the rains to the end of the dry. */
export function climate(t, out = {}) {
  const dry = smooth(0.42, 0.62, t) * smooth(1.02, 0.94, t), late = smooth(0.70, 0.96, t), rain = smooth(0.0, 0.10, t) * smooth(0.40, 0.26, t);
  const el = lerp(lerp(0.60, 0.80, smooth(0, 0.5, t)), 0.26, late), az = lerp(0.5, 2.5, t);
  out.sun = norm([Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)]);
  out.sunC = mul(mix3(mix3([3.5, 3.0, 2.45], [2.1, 2.1, 2.0], rain), [3.9, 2.35, 1.18], late), 1);
  out.skyZ = mix3(mix3([0.13, 0.27, 0.50], [0.26, 0.34, 0.40], rain), [0.17, 0.24, 0.40], late);
  out.skyH = mix3(mix3([0.52, 0.58, 0.60], [0.50, 0.55, 0.56], rain), [0.80, 0.50, 0.29], late);
  out.bounce = mix3([0.17, 0.10, 0.075], [0.22, 0.115, 0.07], late);
  out.fog = lerp(lerp(0.0011, 0.0022, rain), 0.0024, late); out.cloud = lerp(0.35, 0.95, rain) - 0.2 * dry;
  out.green = lerp(0.35, 1, smooth(0.05, 0.30, t)) * (1 - 0.75 * smooth(0.5, 0.85, t)); out.dry = smooth(0.40, 0.72, t) * smooth(1.0, 0.97, t);
  out.exposure = lerp(0.66, 0.78, rain); return out;
}

export class Renderer {
  constructor(canvas, opt = {}) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl; this.canvas = canvas; this.scale = opt.scale || 1; this.maxDpr = opt.maxDpr || 1.75; this.shadowSize = opt.shadow || 2048; this.dens = opt.density ?? 1;
    const P = { terrain: SH.TERRAIN, beast: SH.BEAST, plant: SH.PLANT, dBeast: SH.DEPTH_BEAST, dPlant: SH.DEPTH_PLANT, sky: SH.SKY, water: SH.WATER, print: SH.PRINT, puff: SH.PUFF };
    const raw = {}; for (const k in P) raw[k] = program(gl, P[k]); this.pr = {}; for (const k in raw) this.pr[k] = finish(gl, raw[k]);
    this.vp = mat4(); this.v = mat4(); this.pm = mat4(); this.svp = mat4(); this.sv = mat4(); this.sp = mat4(); this.inv = mat4();
    this.empty = gl.createVertexArray(); this.meshes = {}; this._shadowMap(); this._plants(); this._prints(); this._puffs();
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); this.ripples = new Float32Array(48); this.stats = {};
  }
  static async animals(url) {
    const r = await fetch(url); if (!r.ok) throw new Error('animals: ' + r.status);
    const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2);
    // some servers unpack .gz themselves, so look at the bytes, not the header
    return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
  }
  addAnimals(buf) {
    const gl = this.gl, n = new DataView(buf).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), base = 8 + n;
    for (const [k, m] of Object.entries(head)) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, base + m.v, m.verts * 24), gl.STATIC_DRAW);
      const A = (i, s, t, nrm, o, int) => { gl.enableVertexAttribArray(i); int ? gl.vertexAttribIPointer(i, s, t, 24, o) : gl.vertexAttribPointer(i, s, t, nrm, 24, o); };
      A(0, 3, gl.SHORT, true, 0); A(1, 4, gl.BYTE, true, 8); A(2, 4, gl.UNSIGNED_BYTE, false, 12, true); A(3, 4, gl.UNSIGNED_BYTE, true, 16); A(4, 4, gl.UNSIGNED_BYTE, true, 20);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, base + m.i, m.tris * 3 * (m.big ? 4 : 2)), gl.STATIC_DRAW);
      this.meshes[k] = { vao, n: m.tris * 3, t: m.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, R: m.R };
    }
    gl.bindVertexArray(null);
  }
  _shadowMap() {
    const gl = this.gl, S = this.shadowSize; this.sTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + ATT.shadow); gl.bindTexture(gl.TEXTURE_2D, this.sTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.sFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // ---------------------------------------------------------------- the land
  setWorld(W) {
    const gl = this.gl, H = W.H; this.W = W;
    // height texture for water and prints
    this.hTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + ATT.height); gl.bindTexture(gl.TEXTURE_2D, this.hTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, N, N, 0, gl.RED, gl.FLOAT, H); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    // vertex data: height, then packed normal + duneness + dampness
    const nk = new Uint8Array(N * N * 4), at = (i, j) => H[clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const n = norm([at(i - 1, j) - at(i + 1, j), 2 * CELL, at(i, j - 1) - at(i, j + 1)]), x = -HALF + i * CELL, z = -HALF + j * CELL, k = (j * N + i) * 4;
      nk[k] = (n[0] * .5 + .5) * 255; nk[k + 1] = (n[2] * .5 + .5) * 255; nk[k + 2] = duneness(x, z) * 255; nk[k + 3] = smooth(150, 18, Math.abs(across(x, z)) - riverW(z)) * 255;
    }
    const C = 32, idx = []; this.chunks = [];
    for (let cj = 0; cj < N - 1; cj += C) for (let ci = 0; ci < N - 1; ci += C) {
      const off = idx.length; let lo = 1e9, hi = -1e9;
      for (let j = cj; j < cj + C; j++) for (let i = ci; i < ci + C; i++) { const k = j * N + i; idx.push(k, k + N, k + 1, k + 1, k + N, k + N + 1); lo = Math.min(lo, H[k]); hi = Math.max(hi, H[k]); }
      this.chunks.push({ off: off * 4, n: idx.length - off, c: [-HALF + (ci + C / 2) * CELL, (lo + hi) / 2, -HALF + (cj + C / 2) * CELL], r: C * CELL * 0.72 + (hi - lo) / 2 });
    }
    this.tVao = this._vao([[0, H, 1, gl.FLOAT, false], [1, nk, 4, gl.UNSIGNED_BYTE, true]], new Uint32Array(idx));
    // the far country: rings of ever larger squares out to the haze
    const K = 27, M = 256, fv = [], fn = [], fi = [], per = (r, a) => { const s = (a % M) / M * 4, e = Math.floor(s), f = (s - e) * 2 - 1; return e === 0 ? [r * f, -r] : e === 1 ? [r, r * f] : e === 2 ? [-r * f, r] : [-r, -r * f]; };
    const farH = (x, z) => { const R = Math.hypot(x, z); let h = heightAt(x, z); const m = smooth(900, 2400, R) * smooth(500, -900, x); if (m > 0) { const q = noise2(x * 0.0011 + 5, z * 0.0011) * .6 + noise2(x * 0.0032, z * 0.0032) * .4; h += m * (170 * smooth(0.02, 0.12, q) + 90 * smooth(0.28, 0.36, q)); } return h; };
    for (let k = 0; k < K; k++) { const r = HALF * Math.pow(1.105, k); for (let a = 0; a < M; a++) { const [x, z] = per(r, a), e = r * .03; fv.push(x, farH(x, z) - (k === 0 ? 0.15 : 0), z); const n = norm([farH(x - e, z) - farH(x + e, z), 2 * e, farH(x, z - e) - farH(x, z + e)]); fn.push(n[0] * 127, n[1] * 127, n[2] * 127, duneness(x, z) * 127); } }
    for (let k = 0; k < K - 1; k++) for (let a = 0; a < M; a++) { const p = k * M + a, q = k * M + (a + 1) % M; fi.push(p, q, p + M, q, q + M, p + M); }
    this.fVao = this._vao([[0, new Float32Array(fv), 3, gl.FLOAT, false], [1, new Int8Array(fn), 4, gl.BYTE, true]], new Uint32Array(fi)); this.fN = fi.length;
    if (!this.pr.far) this.pr.far = finish(gl, program(gl, [SH.TERRAIN[0].replace('in float aH;', 'in vec3 aH;').replace(/void main[\s\S]*$/, 'void main(){ vW=aH; vN=aN.xyz; vK=vec2(aN.w,0.); gl_Position=uVP*vec4(vW,1.); }'), SH.TERRAIN[1]]));
    // the river as a ribbon
    const wv = [], wi = []; let c = 0; for (let z = -1100; z <= 1100; z += 11) { const x = riverX(z), w = riverW(z) + 40; wv.push(x - w, z, x + w, z); if (z > -1100) wi.push(c - 2, c, c - 1, c - 1, c, c + 1); c += 2; }
    this.wVao = this._vao([[0, new Float32Array(wv), 2, gl.FLOAT, false]], new Uint16Array(wi)); this.wN = wi.length;
  }
  _vao(attrs, idx) {
    const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v);
    for (const [i, data, size, type, nrm] of attrs) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, type, nrm, 0, 0); }
    if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); } gl.bindVertexArray(null); return v;
  }
  // -------------------------------------------------------------- vegetation
  _plants() {
    const gl = this.gl; this.pl = {};
    const mk = () => { const v = [], i = []; return { v, i, vert(p, n, u) { v.push(...p, ...n, ...u); return v.length / 10 - 1; } }; };
    const strip = (g, pts, w, kind, up, sway, curl = 0) => { // a ribbon along pts, `w` half-width, v = ±1
      const L = pts.length; let a, b; for (let k = 0; k < L; k++) { const t = norm(sub(pts[Math.min(k + 1, L - 1)], pts[Math.max(k - 1, 0)])), s = norm(cross(t, up)), n = norm(cross(s, t)), u = k / (L - 1), nn = norm(add(n, [0, 0.4, 0])); const c = g.vert(add(pts[k], mul(s, w)), nn, [u, 1, sway * u, kind]), d = g.vert(add(pts[k], mul(s, -w)), nn, [u, -1, sway * u, kind]); if (k) g.i.push(a, b, c, b, d, c); a = c; b = d; } };
    const tree = (whorls, per, seg, sides, both) => {
      const g = mk(), r = rng(7), H = 14; // trunk
      const rings = 5; for (let j = 0; j <= rings; j++) { const y = H * j / rings, R = lerp(0.30, 0.035, Math.pow(j / rings, 0.85)) + (j === 0 ? 0.09 : 0); for (let i = 0; i <= sides; i++) { const a = i / sides * 6.283; g.vert([Math.cos(a) * R, y, Math.sin(a) * R], [Math.cos(a), 0.05, Math.sin(a)], [i / sides, y, 0, 0]); } }
      for (let j = 0; j < rings; j++) for (let i = 0; i < sides; i++) { const a = j * (sides + 1) + i, b = a + sides + 1; g.i.push(a, b, a + 1, a + 1, b, b + 1); }
      for (let k = 0; k < whorls; k++) { const u = k / (whorls - 1), y = lerp(4.0, 13.7, Math.pow(u, 0.92)), L = lerp(3.5, 0.75, Math.pow(u, 1.15)) * (0.85 + .3 * r()); for (let i = 0; i < per; i++) { const a = i / per * 6.283 + k * 2.4 + r() * .5, l = L * (0.8 + r() * .4), droop = lerp(-0.42, 0.55, u), pts = []; for (let s = 0; s <= seg; s++) { const f = s / seg; pts.push([Math.cos(a) * l * f, y + l * (droop * f + 0.42 * f * f * (u < .8 ? 1 : 0)), Math.sin(a) * l * f]); } strip(g, pts, l * .30, 1, [0, 1, 0], 1); if (both) strip(g, pts, l * .19, 1, norm([-Math.sin(a), 0.15, Math.cos(a)]), 1); } }
      return g; };
    const fern = (fr) => { const g = mk(), r = rng(3); for (let i = 0; i < fr; i++) { const a = i / fr * 6.283 + r() * .5, L = .55 + r() * .35, up = .42 + r() * .3, pts = []; for (let s = 0; s <= 4; s++) { const f = s / 4; pts.push([Math.cos(a) * L * f, L * (up * 2.2 * f - (up * 1.4 + .35) * f * f), Math.sin(a) * L * f]); } strip(g, pts, L * .135, 2, [0, 1, 0], .45); } return g; };
    const tail = () => { const g = mk(), r = rng(5); for (let q = 0; q < 7; q++) { const x = (r() - .5) * .7, z = (r() - .5) * .7, h = .6 + r() * .6, lx = (r() - .5) * .16, lz = (r() - .5) * .16, b = g.v.length / 10; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const a = i / 3 * 6.283, R = j ? .006 : .018; g.vert([x + Math.cos(a) * R + lx * j, h * j - .02, z + Math.sin(a) * R + lz * j], [Math.cos(a), .2, Math.sin(a)], [j, 0, j * .5, 3]); } for (let i = 0; i < 3; i++) g.i.push(b + i, b + i + 4, b + i + 1, b + i + 1, b + i + 4, b + i + 5); } return g; };
    const fish = () => { const g = mk(); const ring = [[-.30, .01, .004], [-.2, .035, .015], [0, .07, .035], [.14, .055, .03], [.24, .012, .010]]; ring.forEach(([x, h, w]) => { for (let i = 0; i <= 6; i++) { const a = i / 6 * 6.283; g.vert([x, Math.sin(a) * h, Math.cos(a) * w], [0, Math.sin(a), Math.cos(a)], [x, 0, 0, 4]); } }); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = j * 7 + i; g.i.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); } const b = g.vert([-.28, 0, 0], [0, 0, 1], [0, 0, 0, 4]); g.vert([-.40, .08, 0], [0, 0, 1], [0, 0, 0, 4]); g.vert([-.40, -.07, 0], [0, 0, 1], [0, 0, 0, 4]); g.i.push(b, b + 1, b + 2, b, b + 2, b + 1); return g; };
    const ptero = () => { const g = mk(), T = (a, b, c) => { const n = [0, 1, 0]; const k = [a, b, c].map((p) => g.vert(p, n, [p[0], p[2], 0, 5])); g.i.push(k[0], k[1], k[2], k[0], k[2], k[1]); }; for (const s of [1, -1]) { T([.10, 0, 0], [.13, .02, .32 * s], [-.16, 0, .02 * s]); T([.13, .02, .32 * s], [-.02, .02, .80 * s], [-.16, 0, .02 * s]); T([-.10, 0, 0], [-.18, 0, .10 * s], [-.24, 0, .02 * s]); } T([.08, .035, .03], [.08, .035, -.03], [.42, .03, 0]); T([.10, -.03, 0], [.10, .05, 0], [.42, .02, 0]); T([-.12, .02, 0], [-.12, -.01, 0], [-.78, 0, 0]); T([.12, .03, .05], [.12, .03, -.05], [-.14, .02, 0]); return g; };
    const up = (name, g, cap) => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, s, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 40, o); });
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, cap * 32, gl.DYNAMIC_DRAW); [[3, 0], [4, 16]].forEach(([i, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i), gl.STATIC_DRAW); gl.bindVertexArray(null);
      this.pl[name] = { vao, ib, n: g.i.length, data: new Float32Array(cap * 8), cap, count: 0 };
    };
    up('tree', tree(11, 6, 3, 7, true), 260); up('treeFar', tree(6, 5, 2, 4, false), 620); up('fern', fern(11), 2600); up('fernFar', fern(5), 5200); up('tail', tail(), 420); up('fish', fish(), 90); up('ptero', ptero(), 24);
  }
  _fill(name, items) {
    const gl = this.gl, p = this.pl[name], d = p.data; let k = 0;
    for (const t of items) { if (k >= p.cap) break; const o = k++ * 8; d[o] = t.x; d[o + 1] = t.y; d[o + 2] = t.z; d[o + 3] = t.s; d[o + 4] = t.a; d[o + 5] = t.t || 0; d[o + 6] = t.log ? 1 : 0; d[o + 7] = 0; }
    p.count = k; if (k) { gl.bindBuffer(gl.ARRAY_BUFFER, p.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, k * 8); }
  }
  _prints() {
    const gl = this.gl; this.maxPrints = 700; this.prData = new Float32Array(this.maxPrints * 8); this.prN = 0; this.prHead = 0;
    const v = this.prVao = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.prBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.prBuf); gl.bufferData(gl.ARRAY_BUFFER, this.prData.byteLength, gl.DYNAMIC_DRAW); [[1, 0], [2, 16]].forEach(([i, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
  }
  /** Leave a print. type 0 theropod, 1 broad, 2 round, 3 body. */
  print(x, z, yaw, size, alpha, type = 0) { const o = this.prHead * 8, d = this.prData; d[o] = x; d[o + 1] = this.W.height(x, z); d[o + 2] = z; d[o + 3] = yaw; d[o + 4] = size; d[o + 5] = alpha; d[o + 6] = type; d[o + 7] = 0; this.prHead = (this.prHead + 1) % this.maxPrints; this.prN = Math.min(this.maxPrints, this.prN + 1); this.prDirty = true; }
  fadePrints(k) { for (let i = 0; i < this.prN; i++) this.prData[i * 8 + 5] *= k; this.prDirty = true; }
  _puffs() {
    const gl = this.gl; this.puffs = []; this.puffData = new Float32Array(420 * 8); this.puVao = gl.createVertexArray(); gl.bindVertexArray(this.puVao); this.puBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.puBuf); gl.bufferData(gl.ARRAY_BUFFER, this.puffData.byteLength, gl.DYNAMIC_DRAW);
    [[0, 0], [1, 16]].forEach(([i, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); }); gl.bindVertexArray(null);
  }
  puff(p, v, size, col, life, alpha = 0.5, grow = 1.5, g = 0) { if (this.puffs.length < 420) this.puffs.push({ p: p.slice(), v, size, col, life, t: 0, alpha, grow, g }); }
  ripple(x, z, amp = 1) { const R = this.ripples; let b = 0, m = 9; for (let i = 0; i < 12; i++) if (R[i * 4 + 3] < m) { m = R[i * 4 + 3]; b = i; } R[b * 4] = x; R[b * 4 + 1] = z; R[b * 4 + 2] = 0.1; R[b * 4 + 3] = amp; }

  resize() {
    const c = this.canvas, d = Math.min(self.devicePixelRatio || 1, this.maxDpr) * this.scale, w = Math.max(2, Math.round(c.clientWidth * d)), h = Math.max(2, Math.round(c.clientHeight * d));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  }
  _common(p, env) {
    const gl = this.gl, u = p.u; gl.useProgram(p.p);
    const v3 = (n, a) => u[n] && gl.uniform3f(u[n], a[0], a[1], a[2]), f = (n, a) => u[n] && gl.uniform1f(u[n], a);
    v3('uEye', this.eye); v3('uSun', env.sun); v3('uSunC', env.sunC); v3('uSkyZ', env.skyZ); v3('uSkyH', env.skyH); v3('uBounce', env.bounce); f('uFog', env.fog); f('uTime', env.time); f('uWater', env.water); f('uGreen', env.green); f('uDry', env.dry); f('uExposure', env.exposure);
    if (u.uShadow) { gl.uniform1i(u.uShadow, ATT.shadow); gl.uniformMatrix4fv(u.uShadowVP, false, this.svp); f('uShadowR', this.sR); v3('uShadowC', this.sC); }
    if (u.uHeight) gl.uniform1i(u.uHeight, ATT.height); f('uHalf', HALF); f('uCell', CELL); if (u.uN) gl.uniform1i(u.uN, N);
    if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, this.vp); return u;
  }
  _visible(c, r) { const m = this.vp; for (let i = 0; i < 5; i++) { const s = i & 1 ? -1 : 1, k = i >> 1; const a = m[3] + s * m[k], b = m[7] + s * m[4 + k], d = m[11] + s * m[8 + k], e = m[15] + s * m[12 + k]; if (a * c[0] + b * c[1] + d * c[2] + e < -r * Math.hypot(a, b, d)) return false; } return true; }

  /**
   * cam: { eye, at, fov }   env: climate() + { time, water }
   * beasts: [{ mesh, skin, pos, radius, detail, tint, flush, mud }]   extras: { fish, pteros }
   */
  draw(cam, env, beasts, extras = {}, dt = 0.016) {
    const gl = this.gl, W = this.W; this.resize(); const w = this.canvas.width, h = this.canvas.height; this.eye = cam.eye;
    perspective(this.pm, cam.fov, w / h, 0.2, 4200); lookAt(this.v, cam.eye, cam.at, cam.up || [0, 1, 0]); mul4(this.vp, this.pm, this.v);
    // shadow frustum around what the camera is looking at
    const R = this.sR = cam.shadowR || 46, f = norm(sub(cam.at, cam.eye)), focus = cam.focus || cam.at, tx = R * 2 / this.shadowSize;
    const c0 = this.sC = [focus[0] + f[0] * R * 0.35, W ? W.height(focus[0], focus[2]) : 0, focus[2] + f[2] * R * 0.35]; const S = env.sun;
    lookAt(this.sv, add(c0, mul(S, 90)), c0, Math.abs(S[1]) > .95 ? [1, 0, 0] : [0, 1, 0]); ortho(this.sp, -R, R, -R, R, 1, 180); mul4(this.svp, this.sp, this.sv);
    const qx = this.svp[12] * R, qy = this.svp[13] * R; this.sp[12] += (Math.round(qx / tx) * tx - qx) / R; this.sp[13] += (Math.round(qy / tx) * tx - qy) / R; mul4(this.svp, this.sp, this.sv);
    // choose vegetation
    const D = this.dens, near = [], far = [], fN = [], fF = [], tl = [], ex = cam.eye[0], ez = cam.eye[2], fx = f[0], fz = f[2], fl = Math.hypot(fx, fz) || 1, behind = (x, z, pad) => ((x - ex) * fx + (z - ez) * fz) / fl < -pad;
    for (const t of W.trees) { const d = Math.hypot(t.x - ex, t.z - ez); if (behind(t.x, t.z, d < 60 ? 26 : 8)) continue; (d < 62 * D ? near : far).push(t); }
    for (const t of W.logs) { const d = Math.hypot(t.x - ex, t.z - ez); if (d < 200 && !behind(t.x, t.z, 12)) far.push({ ...t, log: 1, s: t.s * .9 }); }
    const f1 = 20 * D, f2 = 74 * D; for (const t of W.ferns) { const dx = t.x - ex, dz = t.z - ez, d2 = dx * dx + dz * dz; if (d2 > f2 * f2 || behind(t.x, t.z, 2)) continue; const d = Math.sqrt(d2); if (d < f1) fN.push(t); else fF.push(d > f2 * .75 ? { ...t, s: t.s * (1 - (d - f2 * .75) / (f2 * .25)) } : t); }
    for (const t of W.tails) if (Math.hypot(t.x - ex, t.z - ez) < 70 * D && !behind(t.x, t.z, 2)) tl.push(t);
    this._fill('tree', near); this._fill('treeFar', far); this._fill('fern', fN); this._fill('fernFar', fF); this._fill('tail', tl); this._fill('fish', extras.fish || []); this._fill('ptero', extras.pteros || []);

    // ---- shadows
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sFbo); gl.viewport(0, 0, this.shadowSize, this.shadowSize); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.activeTexture(gl.TEXTURE0);
    const keep = this.vp; let u = this._common(this.pr.dBeast, env); gl.uniformMatrix4fv(u.uVP, false, this.svp);
    for (const b of beasts) { if (Math.hypot(b.pos[0] - c0[0], b.pos[2] - c0[2]) > R + b.radius) continue; const m = this.meshes[b.mesh]; gl.uniform4fv(u.uB, b.skin); gl.uniform1f(u.uR, m.R); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); }
    u = this._common(this.pr.dPlant, env); gl.uniformMatrix4fv(u.uVP, false, this.svp); for (const k of ['tree', 'treeFar']) this._inst(k);
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); this.vp = keep;

    // ---- world
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); gl.enable(gl.CULL_FACE);
    u = this._common(this.pr.beast, env); let drawn = 0;
    for (const b of beasts) {
      if (!this._visible(b.pos, b.radius)) continue; drawn++; const m = this.meshes[b.mesh]; gl.uniform4fv(u.uB, b.skin); gl.uniform1f(u.uR, m.R); gl.uniform1f(u.uFat, b.fat || 0); const t = b.tint || [1, 1, 1, 0]; gl.uniform4f(u.uTint, t[0], t[1], t[2], t[3]); gl.uniform1f(u.uFlush, b.flush || 0); gl.uniform1f(u.uDetail, b.detail || 1); gl.uniform1f(u.uMud, b.mud ?? 0.5); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, m.t, 0);
    }
    this._common(this.pr.terrain, env); gl.bindVertexArray(this.tVao); let ch = 0; for (const c of this.chunks) if (this._visible(c.c, c.r)) { gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, c.off); ch++; }
    this._common(this.pr.far, env); gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.fVao); gl.drawElements(gl.TRIANGLES, this.fN, gl.UNSIGNED_INT, 0);
    this._common(this.pr.plant, env); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); for (const k in this.pl) this._inst(k); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    // sky behind it all
    const inv = invert(this.inv, this.vp); u = this._common(this.pr.sky, env); gl.uniformMatrix4fv(u.uInv, false, inv); gl.uniform1f(u.uCloud, env.cloud); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS);
    // ---- blended
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (this.prN) { this._common(this.pr.print, env); gl.bindVertexArray(this.prVao); if (this.prDirty) { gl.bindBuffer(gl.ARRAY_BUFFER, this.prBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.prData, 0, this.prN * 8); this.prDirty = false; } gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.prN); }
    for (let i = 0; i < 12; i++) { const R4 = this.ripples; if (R4[i * 4 + 3] > 0) { R4[i * 4 + 2] += dt * 1.5; R4[i * 4 + 3] = Math.max(0, R4[i * 4 + 3] - dt * 0.75); } }
    u = this._common(this.pr.water, env); gl.uniform4fv(u.uRip, this.ripples); gl.bindVertexArray(this.wVao); gl.drawElements(gl.TRIANGLES, this.wN, gl.UNSIGNED_SHORT, 0);
    let np = 0; this.puffs = this.puffs.filter((q) => (q.t += dt) < q.life); for (const q of this.puffs) { q.v[1] -= q.g * dt; q.p = add(q.p, mul(q.v, dt)); if (!q.g) q.v = mul(q.v, Math.exp(-dt * 1.4)); const k = q.t / q.life, o = np++ * 8, d = this.puffData; d[o] = q.p[0]; d[o + 1] = q.p[1]; d[o + 2] = q.p[2]; d[o + 3] = q.size * (1 + q.grow * k); d[o + 4] = q.col[0]; d[o + 5] = q.col[1]; d[o + 6] = q.col[2]; d[o + 7] = q.alpha * Math.min(1, k * 8) * (1 - k); }
    if (np) { u = this._common(this.pr.puff, env); gl.uniform1f(u.uPx, h / Math.tan(cam.fov / 2)); gl.bindVertexArray(this.puVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.puBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.puffData, 0, np * 8); gl.drawArrays(gl.POINTS, 0, np); }
    gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
    this.stats = { drawn, chunks: ch, trees: near.length, treeFar: far.length, ferns: fN.length + fF.length, w, h };
  }
  _inst(k) { const p = this.pl[k], gl = this.gl; if (!p.count) return; gl.bindVertexArray(p.vao); gl.drawElementsInstanced(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0, p.count); }
  dispose() { const e = this.gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
}

function invert(o, m) {
  const a = m, b = new Float64Array(12); b[0] = a[0] * a[5] - a[1] * a[4]; b[1] = a[0] * a[6] - a[2] * a[4]; b[2] = a[0] * a[7] - a[3] * a[4]; b[3] = a[1] * a[6] - a[2] * a[5]; b[4] = a[1] * a[7] - a[3] * a[5]; b[5] = a[2] * a[7] - a[3] * a[6];
  b[6] = a[8] * a[13] - a[9] * a[12]; b[7] = a[8] * a[14] - a[10] * a[12]; b[8] = a[8] * a[15] - a[11] * a[12]; b[9] = a[9] * a[14] - a[10] * a[13]; b[10] = a[9] * a[15] - a[11] * a[13]; b[11] = a[10] * a[15] - a[11] * a[14];
  const d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
  o[0] = (a[5] * b[11] - a[6] * b[10] + a[7] * b[9]) * d; o[1] = (a[2] * b[10] - a[1] * b[11] - a[3] * b[9]) * d; o[2] = (a[13] * b[5] - a[14] * b[4] + a[15] * b[3]) * d; o[3] = (a[10] * b[4] - a[9] * b[5] - a[11] * b[3]) * d;
  o[4] = (a[6] * b[8] - a[4] * b[11] - a[7] * b[7]) * d; o[5] = (a[0] * b[11] - a[2] * b[8] + a[3] * b[7]) * d; o[6] = (a[14] * b[2] - a[12] * b[5] - a[15] * b[1]) * d; o[7] = (a[8] * b[5] - a[10] * b[2] + a[11] * b[1]) * d;
  o[8] = (a[4] * b[10] - a[5] * b[8] + a[7] * b[6]) * d; o[9] = (a[1] * b[8] - a[0] * b[10] - a[3] * b[6]) * d; o[10] = (a[12] * b[4] - a[13] * b[2] + a[15] * b[0]) * d; o[11] = (a[9] * b[2] - a[8] * b[4] - a[11] * b[0]) * d;
  o[12] = (a[5] * b[7] - a[4] * b[9] - a[6] * b[6]) * d; o[13] = (a[0] * b[9] - a[1] * b[7] + a[2] * b[6]) * d; o[14] = (a[13] * b[1] - a[12] * b[3] - a[14] * b[0]) * d; o[15] = (a[8] * b[3] - a[9] * b[1] + a[10] * b[0]) * d; return o;
}
