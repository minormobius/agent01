// The renderer: WebGL2, no libraries. Hand it a camera, a light and lists of
// things; it draws one frame.
import { SKY, SURF, BED, BEAST, FRY, RAYS, SNOW, PUFF } from './shaders.js';
import { TAU, mul4, perspective, lookAt, invert, norm, lerp, rng } from './maths.js';

const RING = (rings, segs, far, near = 1.1) => { const v = [0, 0], t = []; for (let i = 0; i < rings; i++) { const r = near * Math.pow(far / near, i / (rings - 1)); for (let j = 0; j < segs; j++) v.push(r, (j + (i & 1) * .5) / segs * TAU); } for (let j = 0; j < segs; j++) t.push(0, 1 + (j + 1) % segs, 1 + j); for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) { const a = 1 + i * segs + j, b = 1 + i * segs + (j + 1) % segs, c = a + segs, d = b + segs; i & 1 ? t.push(a, b, d, a, d, c) : t.push(a, b, c, b, d, c); } return { v: new Float32Array(v), t: new Uint16Array(t) }; };
const MAXP = 520;

export class Renderer {
  constructor(canvas, { keep = false, maxDpr = 1.75, small = false } = {}) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: keep }); if (!gl) throw new Error('This needs WebGL2.');
    this.canvas = canvas; this.maxDpr = maxDpr; this.scale = 1; this.small = small; this.meshes = {}; this.puffs = []; this.ripples = []; this.P = {};
    for (const [n, s] of Object.entries({ SKY, SURF, BED, BEAST, FRY, RAYS, SNOW, PUFF })) this.P[n] = this._begin(s);
    for (const p of Object.values(this.P)) this._finish(p);
    this.surf = this._grid(RING(small ? 92 : 128, small ? 96 : 144, 9000)); this.bed = this._grid(RING(48, 72, 260)); this.empty = gl.createVertexArray();
    const R = rng(7), rays = new Float32Array(26 * 4).map(() => R()), snow = new Float32Array((small ? 380 : 700) * 4).map(() => R());
    this.rays = this._quad([[1, 4, rays]], new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1])); this.nRays = 26; this.snow = gl.createVertexArray(); gl.bindVertexArray(this.snow); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, snow, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); this.nSnow = snow.length / 4;
    this.pd = new Float32Array(MAXP * 10); this.pb = gl.createBuffer(); this.puff = gl.createVertexArray(); gl.bindVertexArray(this.puff); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferData(gl.ARRAY_BUFFER, this.pd.byteLength, gl.DYNAMIC_DRAW); [[1, 4, 0], [2, 4, 16], [3, 2, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(l, 1); });
    gl.bindVertexArray(null);
  }
  _begin([v, f]) { const gl = this.gl, mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(), a = mk(gl.VERTEX_SHADER, v), b = mk(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return { p, a, b, u: {} }; }
  _finish(P) { const gl = this.gl; if (!gl.getProgramParameter(P.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('shader: ' + (gl.getShaderInfoLog(P.a) || gl.getShaderInfoLog(P.b) || gl.getProgramInfoLog(P.p))); const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P.p, i); P.u[a.name.replace('[0]', '')] = gl.getUniformLocation(P.p, a.name); } }
  _grid({ v, t }) { const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW); gl.bindVertexArray(null); return { a, n: t.length }; }
  _quad(inst, q) { const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); for (const [l, n, d] of inst) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(l, 1); } return a; }

  static async animals(url) { const r = await fetch(url); if (!r.ok) throw new Error('animals ' + r.status); let b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 2); if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return b; }
  addAnimals(buf) {
    const gl = this.gl, dv = new DataView(buf), n = dv.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), o0 = 8 + n;
    for (const [name, m] of Object.entries(head)) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, o0 + m.v, m.verts * 24), gl.STATIC_DRAW);
      [[0, 3, gl.SHORT, true, 0], [1, 4, gl.BYTE, true, 8], [3, 4, gl.UNSIGNED_BYTE, true, 16], [4, 4, gl.UNSIGNED_BYTE, true, 20]].forEach(([l, c, t, nn, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, t, nn, 24, o); }); gl.enableVertexAttribArray(2); gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 24, 12);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, o0 + m.i, m.tris * 3 * (m.big ? 4 : 2)), gl.STATIC_DRAW);
      const inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); [[5, 4, 0], [6, 4, 16], [7, 2, 32]].forEach(([l, c, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(l, 1); });
      this.meshes[name] = { vao, inst, cap: 0, R: m.R, n: m.tris * 3, type: m.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
    } gl.bindVertexArray(null);
  }
  /** kind: 0 mist/spray/sparkle, 1 bubble, 2 murk (blood, ooze). g: fall, d: drag. */
  puffAt(p, v, s, c, life, { kind = 0, a = .8, grow = 1, g = 0, d = 1 } = {}) { if (this.puffs.length > MAXP - 160) this.puffs.shift(); this.puffs.push({ p: p.slice(), v: v.slice(), s, c, life, t: 0, kind, a, grow, g, d, r: Math.random() }); }
  ripple(x, z, a = 1) { this.ripples.push({ x, z, r: .2, a }); if (this.ripples.length > 10) this.ripples.shift(); }
  resize() { const c = this.canvas, d = Math.min(window.devicePixelRatio || 1, this.maxDpr) * this.scale, w = Math.max(2, Math.round(c.clientWidth * d)), h = Math.max(2, Math.round(c.clientHeight * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return [w, h]; }

  draw(cam, env, { beasts = [], fry = {}, clouds = [], shade = null, rays = true } = {}, dt = .016) {
    const gl = this.gl; if (gl.isContextLost()) return; const [w, h] = this.resize(), P = this.P, under = cam.eye[1] < 0, far = under ? 420 : 12000, near = Math.min(.12, .04 * (cam.size || 2));
    const view = lookAt(cam.eye, cam.at, cam.up || [0, 1, 0]), proj = perspective(cam.fov, w / h, under ? near : Math.max(near, .22), far), vp = this.vp = mul4(proj, view), inv = invert(vp), px = h / Math.tan(cam.fov / 2);
    const use = (Q) => { gl.useProgram(Q.p); const u = Q.u; gl.uniform3fv(u.uEye, cam.eye); gl.uniform3fv(u.uSun, env.sun); gl.uniform3fv(u.uSunC, env.sunC); gl.uniform3fv(u.uSkyZ, env.skyZ); gl.uniform3fv(u.uSkyH, env.skyH); gl.uniform1f(u.uTime, env.time); gl.uniform1f(u.uExposure, env.exposure); gl.uniform1f(u.uClear, env.clear); gl.uniform1f(u.uHaze, env.haze); gl.uniform1f(u.uNight, env.day); gl.uniformMatrix4fv(u.uVP, false, vp); return u; };
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); let u = use(P.SKY); gl.uniformMatrix4fv(u.uInv, false, inv); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    const F = [0, 1, 2, 3].map((i) => { const s = i & 1 ? -1 : 1, r = i >> 1, a = [0, 1, 2, 3].map((k) => vp[k * 4 + 3] + s * vp[k * 4 + r]), l = Math.hypot(a[0], a[1], a[2]); return a.map((x) => x / l); }), seen = (p, r) => F.every((f) => f[0] * p[0] + f[1] * p[1] + f[2] * p[2] + f[3] > -r);
    this.drawn = 0; u = use(P.BEAST);
    for (const b of beasts) { if (!seen(b.pos, b.radius)) continue; const m = this.meshes[b.mesh]; if (!m) continue; gl.uniform4fv(u.uB, b.skin); gl.uniform1f(u.uR, m.R); gl.uniform1f(u.uGrain, b.grain || 40); gl.uniform1f(u.uHurt, b.hurt || 0); gl.uniform4fv(u.uTint, b.tint || [0, 0, 0, 0]); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, m.type, 0); this.drawn++; }
    u = use(P.FRY); for (const [k, list] of Object.entries(fry)) { const m = this.meshes[k]; if (!m || !list.length) continue; const n = list.length / 10; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.inst); const d = this.fb && this.fb.length >= list.length ? this.fb : (this.fb = new Float32Array(Math.max(4000, list.length))); d.set(list); if (m.cap < n) { m.cap = Math.max(n, 64); gl.bufferData(gl.ARRAY_BUFFER, m.cap * 40, gl.DYNAMIC_DRAW); } gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, list.length); gl.uniform1f(u.uR, m.R); gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.type, 0, n); }
    if (under) { use(P.BED); gl.bindVertexArray(this.bed.a); gl.drawElements(gl.TRIANGLES, this.bed.n, gl.UNSIGNED_SHORT, 0); }
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); gl.depthMask(false);
    // ---- clouds, behind everything wet
    const order = clouds.map((c) => [c, (c[0] - cam.eye[0]) ** 2 + (c[1] - cam.eye[1]) ** 2 + (c[2] - cam.eye[2]) ** 2]).sort((a, b) => b[1] - a[1]).slice(0, 300), R = [view[0], view[4], view[8]], U = [view[1], view[5], view[9]];
    const quads = (n) => { const q = use(P.PUFF); gl.uniform3fv(q.uCR, R); gl.uniform3fv(q.uCU, U); gl.bindVertexArray(this.puff); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pd, 0, n * 10); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
    if (!under && order.length) { let n = 0; for (const [c, d2] of order) { const d = Math.sqrt(d2), a = c[5] * Math.min(1, Math.max(0, (d - 26) / 60)); if (a > .01) this.pd.set([c[0], c[1], c[2], c[3], c[6], 1, 1, a, 3, c[4]], 10 * n++); } if (n) quads(n); }
    // ---- the surface
    for (const r of this.ripples) { r.r += dt * (2.2 + 1.2 / (1 + r.r)); r.a *= Math.exp(-dt * .8); } this.ripples = this.ripples.filter((r) => r.a > .03); const rip = new Float32Array(40); this.ripples.forEach((r, i) => rip.set([r.x, r.z, r.r, r.a], i * 4));
    u = use(P.SURF); gl.uniform4fv(u.uRip, rip); gl.uniform4fv(u.uShade, shade || [0, 0, 1, 0]); gl.bindVertexArray(this.surf.a); gl.depthMask(true); gl.drawElements(gl.TRIANGLES, this.surf.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(false);
    if (under && rays) { use(P.RAYS); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(this.rays); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.nRays); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); }
    if (under) { u = use(P.SNOW); gl.uniform1f(u.uPx, px); gl.bindVertexArray(this.snow); gl.drawArrays(gl.POINTS, 0, this.nSnow); }
    let n = 0; for (const q of this.puffs) { q.t += dt; const k = Math.exp(-q.d * dt); q.v[0] *= k; q.v[2] *= k; q.v[1] = q.v[1] * k - q.g * dt; for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt; if (q.kind === 1 && q.p[1] > -.1 || q.kind === 0 && q.g > 5 && q.p[1] < -.4) q.t = q.life; } this.puffs = this.puffs.filter((q) => q.t < q.life);
    for (const q of this.puffs) { const f = q.t / q.life; this.pd.set([q.p[0], q.p[1], q.p[2], q.s * (1 + q.grow * f), q.c[0], q.c[1], q.c[2], q.a * (1 - f) * Math.min(1, q.t * 20), q.kind, q.r], 10 * n++); } if (n) quads(n);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
  }
  project(p) { const m = this.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15], q = Math.abs(w || 1); return { x: ((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / q * .5 + .5) * this.canvas.clientWidth, y: (.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / q * .5) * this.canvas.clientHeight, front: w > 0 }; }
  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}

/** The light through a day: f 0 dawn, .5 noon, 1 dusk. */
export function daylight(f, time, out = {}) {
  const el = .16 + .92 * Math.sin(Math.PI * Math.min(1, Math.max(0, f))), az = lerp(-1.9, 1.5, f), warm = Math.pow(1 - Math.sin(Math.PI * Math.min(1, Math.max(0, f))), 2.2);
  out.sun = norm([Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)]); const M = (a, b) => a.map((x, i) => lerp(x, b[i], warm));
  out.sunC = M([2.75, 2.55, 2.20], [2.5, 1.25, .55]); out.skyZ = M([.16, .36, .72], [.17, .24, .46]); out.skyH = M([.62, .78, .88], [.95, .62, .44]); out.exposure = lerp(.78, .86, warm); out.clear = 1; out.haze = .00019; out.day = 1; out.time = time; return out;
}
