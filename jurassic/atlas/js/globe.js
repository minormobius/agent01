// The globe: seen from far away (orthographic), north up, drawn in WebGL 2.
// Land and coasts are fixed to their plates on the card; only the plates' turns change.
import { GROUPS, spin, unit, polar } from './data.js';
import { rgb, sea, TODAY_SEA } from './time.js';
const R = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), calm = matchMedia('(prefers-reduced-motion: reduce)');
export const swift = (lon) => ((lon + 540) % 360 + 360) % 360 - 180;

const HEAD = (P) => `#version 300 es
precision highp float; uniform vec4 uQ[${P}]; uniform mat3 uM; uniform vec4 uS; /* centre, radius, device pixels */ uniform vec2 uR;
vec3 turn(vec4 q, vec3 v) { vec3 t = 2. * cross(q.yzw, v); return v + q.x * t + cross(q.yzw, t); }
vec4 put(vec2 p) { vec2 s = uS.xy + vec2(p.x, -p.y) * uS.z; return vec4(s / uR * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const DISC = [`#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`, `#version 300 es
precision highp float; uniform mat3 uM; uniform vec4 uS; uniform vec2 uR; uniform vec3 uSea; out vec4 o;
float rule(float v, float gap, float px) { float d = abs(fract(v / gap - .5) - .5) * gap; return 1. - smoothstep(.35, 1.15, d / px); }
void main() { vec2 p = (vec2(gl_FragCoord.x, uR.y - gl_FragCoord.y) - uS.xy) / uS.z; p.y = -p.y; float r = length(p), aa = 1.2 / uS.z;
  if (r > 1. + aa) { float s = exp(-(r - 1.) * uS.z / (9. * uS.w)) * .1; o = vec4(vec3(.16, .1, .15) * s, s); return; }
  float z = sqrt(max(0., 1. - r * r)); vec3 w = uM * vec3(p, z); float lat = degrees(asin(clamp(w.z, -1., 1.))), lon = degrees(atan(w.y, w.x)), l2 = mod(lon + 360., 360.);
  float dy = max(fwidth(lat), 1e-5), dx = max(min(fwidth(lon), fwidth(l2)), 1e-5), fade = smoothstep(.02, .3, z), pole = abs(lat) > 75.1 ? 90. : 15.;
  float g = max(rule(lat, 15., dy), rule(lon, pole, dx)) * .2 * fade; g = max(g, (1. - smoothstep(.5, 1.5, abs(lat) / dy)) * .42 * fade);
  vec3 c = uSea * mix(.8, 1.035, smoothstep(0., .55, z)); c = mix(c, vec3(.165, .102, .153), g * .55); c = mix(c, vec3(.165, .102, .153), (1. - smoothstep(.0, 1.6 * uS.w / uS.z, 1. - r)) * .6);
  float a = 1. - smoothstep(1. - aa, 1. + aa, r); o = vec4(c * a, a); }`];
const LAND = [(P) => HEAD(P) + `
layout(location=0) in vec3 aV; layout(location=1) in float aP; out float vZ;
void main() { vec3 v = turn(uQ[int(aP)], aV) * uM; vZ = v.z; gl_Position = put(v.xy); }`, `#version 300 es
precision highp float; in float vZ; uniform vec3 uInk; out vec4 o; void main() { if (vZ < 0.) discard; o = vec4(uInk * mix(.86, 1., smoothstep(0., .5, vZ)), 1.); }`];
const COAST = [(P) => HEAD(P) + `
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in float aP; layout(location=3) in float aO; uniform float uW; out float vZ; out float vE; flat out float vK;
void main() { vec4 q = uQ[int(aP)]; vec3 a = turn(q, aA), b = turn(q, aB); vK = 1.; if (aO > .5) { vec3 c = turn(uQ[int(aO) - 1], aA); vK = smoothstep(.012, .04, distance(a, c)); }
  a = a * uM; b = b * uM; float end = float(gl_VertexID >> 1), side = float(gl_VertexID & 1) * 2. - 1.; if (vK < .01 || (a.z < -.05 && b.z < -.05)) { gl_Position = vec4(2., 2., 0., 1.); return; }
  vec2 d = b.xy - a.xy; float l = length(d); d = l > 1e-6 ? d / l : vec2(1., 0.); vec3 v = mix(a, b, end); float w = uW + 1.; vZ = v.z; vE = side * w * .5; vec2 p = v.xy + (vec2(-d.y, d.x) * side + d * (end * 2. - 1.) * .5) * w * .5 / uS.z; gl_Position = put(p); }`, `#version 300 es
precision highp float; in float vZ; in float vE; flat in float vK; uniform vec4 uInk; uniform float uW; out vec4 o;
void main() { if (vZ < 0.) discard; float a = uInk.a * vK * (1. - smoothstep(uW * .5 - .5, uW * .5 + .5, abs(vE))) * smoothstep(0., .12, vZ); o = vec4(uInk.rgb * a, a); }`];
const DOTS = [(P) => HEAD(P) + `
layout(location=0) in vec3 aV; layout(location=1) in float aP; layout(location=2) in vec2 aD; uniform vec3 uC[6]; uniform float uDim; out vec3 vC; out float vR; flat out float vA;
void main() { vec3 v = turn(uQ[int(aP)], aV) * uM; if (aD.x < .4 || v.z < .02) { gl_Position = vec4(2., 2., 0., 1.); gl_PointSize = 1.; return; } vC = uC[int(aD.y)]; vR = aD.x * uS.w * .5; vA = smoothstep(.02, .2, v.z); gl_Position = put(v.xy); gl_PointSize = aD.x * uS.w + 4. * uS.w; }`, `#version 300 es
precision highp float; in vec3 vC; in float vR; flat in float vA; uniform vec4 uS; out vec4 o;
void main() { float d = length(gl_PointCoord - .5) * (vR * 2. + 4. * uS.w), e = vR + .9 * uS.w, a = (1. - smoothstep(e - .6, e + .6, d)) * vA; if (a <= 0.) discard; vec3 c = mix(vC, vec3(.992, .976, .965), smoothstep(vR - .6, vR + .6, d)); o = vec4(c * a, a) * (d < vR ? 1. : .92); }`];

export class Globe {
  constructor(canvas, E, F) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
    Object.assign(this, { canvas, gl, E, F, lon: -40, lat: 24, zoom: 1, fit: 200, cx: 0, cy: 0, box: null, t: 0, hooks: [], dirty: true, want: new Float32Array(F.places.length), size: new Float32Array(F.places.length), rests: false, fling: null, trip: null });
    const P = E.P, make = ([v, f]) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, typeof v === 'function' ? v(P) : v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); } gl.linkProgram(p); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
    this.pr = { disc: make(DISC), land: make(LAND), coast: make(COAST), dots: make(DOTS) };
    const buf = (data, kind = gl.ARRAY_BUFFER, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, use); return b; }, at = (i, b, n, type, stride = 0, off = 0, div = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, false, stride, off); gl.vertexAttribDivisor(i, div); }, vao = (f) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; };
    this.va = {
      none: gl.createVertexArray(), land: vao(() => { at(0, buf(E.xyz), 3, gl.FLOAT); at(1, buf(E.plateOf), 1, gl.UNSIGNED_BYTE); buf(E.tris, gl.ELEMENT_ARRAY_BUFFER); }),
      coast: vao(() => { const b = buf(E.ends); at(0, b, 3, gl.FLOAT, 24, 0, 1); at(1, b, 3, gl.FLOAT, 24, 12, 1); at(2, buf(E.coastPlate), 1, gl.UNSIGNED_BYTE, 0, 0, 1); at(3, buf(E.partner), 1, gl.UNSIGNED_BYTE, 0, 0, 1); }),
    };
    // busy places first, so quiet ones stay on top of them
    this.order = F.places.map((p) => p.i).sort((a, b) => F.places[b].rows.length - F.places[a].rows.length); this.dyn = new Float32Array(this.order.length * 2); this.dynBuf = buf(this.dyn, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
    this.va.dots = vao(() => { at(0, buf(Float32Array.from(this.order.flatMap((i) => F.places[i].v))), 3, gl.FLOAT); at(1, buf(Uint8Array.from(this.order.map((i) => F.places[i].plate))), 1, gl.UNSIGNED_BYTE); at(2, this.dynBuf, 2, gl.FLOAT); });
    this.colours = new Float32Array(GROUPS.flatMap((g) => rgb(g.c))); this.axes(); requestAnimationFrame((n) => this.frame(n));
  }

  // ------------------------------------------------------------- where you look
  axes() { const a = this.lon * R, b = this.lat * R, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b); this.e = [-sa, ca, 0]; this.n = [-sb * ca, -sb * sa, cb]; this.o = [cb * ca, cb * sa, sb]; }
  get k() { return this.fit * this.zoom; }
  project(v) { const d = (a) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2]; return [this.cx + d(this.e) * this.k, this.cy - d(this.n) * this.k, d(this.o)]; }
  under(x, y) { const a = (x - this.cx) / this.k, b = (this.cy - y) / this.k, r = a * a + b * b; if (r > 1) return null; const z = Math.sqrt(1 - r); return [0, 1, 2].map((i) => this.e[i] * a + this.n[i] * b + this.o[i] * z); }
  placeNow(i) { const p = this.F.places[i]; return spin(this.E.q(p.plate), p.v); }
  // drag the ball by a number of pixels
  roll(dx, dy) { const s = 1 / this.k / R; this.lat = clamp(this.lat + dy * s, -90, 90); this.lon = swift(this.lon - dx * s / Math.max(0.22, Math.cos(this.lat * R))); this.axes(); this.dirty = true; }
  // zoom about a point: whatever was under it stays under it
  scale(f, x = this.cx, y = this.cy, tox = x, toy = y) { const g = this.under(x, y); this.zoom = clamp(this.zoom * f, 1, 40); if (g) for (let i = 0; i < 4; i++) { const [a, b, z] = this.project(g); if (z < 0.1) break; this.roll(tox - a, toy - b); } else this.roll(tox - x, toy - y); this.dirty = true; }
  halt() { this.fling = this.trip = null; }
  // the part of the window the globe may use, sliding when a panel opens
  frameIn(b, now) { const fit = Math.min(b.w / 2 - 12, b.h / 2 - 8), to = { cx: b.x + b.w / 2, cy: b.y + b.h / 2, fit: Math.max(90, fit) }; this.box = b; if (now || calm.matches || !this.box0) { Object.assign(this, to); this.slide = null; } else this.slide = { from: { cx: this.cx, cy: this.cy, fit: this.fit }, to, k: 0 }; this.box0 = true; this.dirty = true; }
  fly(v, zoom = Math.max(this.zoom, 2.2), sec = 1) { const [lat, lon] = polar(v), d = Math.acos(clamp(v[0] * this.o[0] + v[1] * this.o[1] + v[2] * this.o[2], -1, 1)); this.fling = null; if (calm.matches) { Object.assign(this, { lat, lon, zoom }); this.axes(); this.dirty = true; return; } this.trip = { a: [this.lat, this.lon, Math.log(this.zoom)], b: [lat, this.lon + swift(lon - this.lon), Math.log(zoom)], dip: Math.min(1, d) * 0.5 * Math.max(0, Math.log(Math.max(this.zoom, zoom))), k: 0, sec: sec * (0.6 + Math.min(1, d) * 0.6) }; this.dirty = true; }
  // keep a moving plate in view while the clock runs
  follow(f) { this.chase = f; this.dirty = true; }
  show(see) { this.F.count(see); const { size } = this.F, lone = !!see.taxon; for (let i = 0; i < size.length; i++) this.want[i] = size[i] ? (lone ? 6.5 : 3.1) + 1.55 * Math.sqrt(size[i]) : 0; this.rests = false; this.dirty = true; }

  // ------------------------------------------------------------------ drawing
  resize() { const c = this.canvas, d = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); this.dpr = d; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.dirty = true; } }
  frame(now) {
    requestAnimationFrame((n) => this.frame(n)); const dt = Math.min(0.05, (now - (this.was || now)) / 1000); this.was = now;
    if (this.trip) { const q = this.trip; q.k = Math.min(1, q.k + dt / q.sec); const s = q.k * q.k * (3 - 2 * q.k), m = (i) => q.a[i] + (q.b[i] - q.a[i]) * s; this.lat = m(0); this.lon = swift(m(1)); this.zoom = Math.max(1, Math.exp(m(2) - q.dip * Math.sin(Math.PI * s))); this.axes(); this.dirty = true; if (q.k >= 1) this.trip = null; }
    else if (this.fling) { const f = this.fling; f.x *= Math.exp(-dt * 3.4); f.y *= Math.exp(-dt * 3.4); this.roll(f.x * dt, f.y * dt); if (Math.hypot(f.x, f.y) < 8) this.fling = null; }
    if (this.slide) { const q = this.slide; q.k = Math.min(1, q.k + dt / 0.38); const s = 1 - (1 - q.k) ** 3; for (const i in q.to) this[i] = q.from[i] + (q.to[i] - q.from[i]) * s; this.dirty = true; if (q.k >= 1) this.slide = null; }
    if (this.onTick) this.onTick(dt); if (this.chase && !this.trip) { const v = this.chase(), [lat, lon] = polar(v); if (Math.abs(lat - this.lat) + Math.abs(swift(lon - this.lon)) > 0.01) { const g = calm.matches ? 1 : 1 - Math.exp(-dt * 7); this.lat += (lat - this.lat) * g; this.lon = swift(this.lon + swift(lon - this.lon) * g); this.axes(); this.dirty = true; } }
    if (!this.rests) { let gap = 0; const g = calm.matches ? 1 : 1 - Math.exp(-dt * 11), { size, want } = this; for (let i = 0; i < size.length; i++) { const d = want[i] - size[i]; if (d) { size[i] = Math.abs(d) < 0.05 ? want[i] : size[i] + d * g; gap = Math.max(gap, Math.abs(d)); } } this.rests = gap < 0.05; this.dirty = this.fresh = true; }
    this.resize(); if (this.dirty && !document.hidden) { this.dirty = false; this.draw(); for (const h of this.hooks) h(); }
  }
  draw() {
    const { gl, E, pr, va, dpr } = this, W = this.canvas.width, H = this.canvas.height, M = [...this.e, ...this.n, ...this.o], tone = sea(this.t); E.set(this.t);
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const on = (p) => { gl.useProgram(p.p); gl.uniformMatrix3fv(p.u('uM'), false, M); gl.uniform4f(p.u('uS'), this.cx * dpr, this.cy * dpr, this.k * dpr, dpr); gl.uniform2f(p.u('uR'), W, H); const q = p.u('uQ[0]') || p.u('uQ'); if (q) gl.uniform4fv(q, E.now); return p; };
    let p = on(pr.disc); gl.uniform3fv(p.u('uSea'), tone); gl.bindVertexArray(va.none); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const line = (w, c, a) => { const q = on(pr.coast); gl.uniform1f(q.u('uW'), w * dpr); gl.uniform4f(q.u('uInk'), ...c, a); gl.bindVertexArray(va.coast); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, E.coastPlate.length); }, big = Math.min(3, this.zoom ** 0.6);
    line(7.5 * big, tone.map((v) => v + (1 - v) * 0.45), 1);
    p = on(pr.land); gl.uniform3f(p.u('uInk'), 0.984, 0.957, 0.925); gl.bindVertexArray(va.land); gl.drawElements(gl.TRIANGLES, E.tris.length, gl.UNSIGNED_SHORT, 0);
    line(1.05 + 0.15 * big, [0.36, 0.25, 0.33], 0.72);
    const f = this.spread = Math.min(2.1, (this.t > 1 ? 1.12 : 0.82) * this.zoom ** 0.32 * clamp(this.fit / 300, 0.94, 1.15)); for (let i = 0; i < this.order.length; i++) { const q = this.order[i]; this.dyn[i * 2] = this.size[q] * f; this.dyn[i * 2 + 1] = this.F.group[q]; } gl.bindBuffer(gl.ARRAY_BUFFER, this.dynBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.dyn);
    p = on(pr.dots); gl.uniform3fv(p.u('uC[0]') || p.u('uC'), this.colours); gl.bindVertexArray(va.dots); gl.drawArrays(gl.POINTS, 0, this.order.length); gl.bindVertexArray(null);
  }
  // the dot a finger meant: the nearest one, bigger ones reaching further
  pick(x, y, slack) { let best = -1, gap = 1; for (let i = 0; i < this.want.length; i++) { if (!this.want[i]) continue; const [a, b, z] = this.project(this.placeNow(i)); if (z < 0.05) continue; const d = Math.hypot(a - x, b - y) / (slack + this.want[i] * this.spread * 0.5); if (d < gap) { gap = d; best = i; } } return best; }
}
export { unit, TODAY_SEA };
