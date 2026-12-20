// The viewer for the sheet on 24 circles. It holds no mathematics: sheet.js builds the sheet, this draws it.
//
// The slice (frame, twistSlice, squareUp), the twist pad, the ana/kata lever and padDrag follow kata.mino.mobi's
// TENTACLE (kata/tentacle/js/main.js), copied because a page cannot import across surfaces. kata draws only what lies in
// your slice. A surface meets a slice in curves, which is too little to read, so here the slice's contents are gold and
// the rest of the sheet is drawn as its shadow in the slice, coloured by side as kata's inset does.
import { makeSheet } from "./sheet.js";

const $ = (id) => document.getElementById(id), glc = $("gl"), ov = $("ov");
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = (v) => { const m = Math.hypot(...v); return v.map((x) => x / m); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// two sheets: over a base surface whose corners are points of the D4 lattice (the default), or over the curved one
// found by Newton's method (?base=curved)
const q = new URLSearchParams(location.search), curved = q.get("base") === "curved";
const { CIRCLE } = await import(curved ? "./data.js" : "./data-d4.js");
const S = makeSheet(CIRCLE);
const coarse = matchMedia("(pointer: coarse)").matches;
const sel = { th: +(q.get("a") || 0.3), layers: Math.max(1, Math.min(S.layers, +(q.get("n") || 5))), exact: q.get("exact") !== "0", loops: q.get("loops") !== "0", hue: q.get("hue") === "1", reach: Infinity, play: q.get("play") === "1", dirty: true };

/* ------------------------------------------------------------------ the slice (kata's conventions) and the camera */
const frame = { E: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], N: [0, 0, 0, 1], off: 0 };
function twistSlice(dir3, ang) { // tip the slice's direction dir3 (its own coordinates) toward N
  const u = unit([0, 1, 2, 3].map((k) => dir3[0] * frame.E[0][k] + dir3[1] * frame.E[1][k] + dir3[2] * frame.E[2][k])), N = frame.N, c = Math.cos(ang) - 1, s = Math.sin(ang);
  const rot = (x) => { const a = dot(x, u), b = dot(x, N); return x.map((v, k) => v + c * (a * u[k] + b * N[k]) + s * (a * N[k] - b * u[k])); };
  frame.E = frame.E.map(rot); frame.N = rot(N);
  const B = [...frame.E, frame.N]; for (let i = 0; i < 4; i++) { for (let j = 0; j < i; j++) B[i] = add(B[i], B[j], -dot(B[i], B[j])); B[i] = unit(B[i]); } frame.E = B.slice(0, 3); frame.N = B[3];
}
const squareUp = () => Object.assign(frame, { E: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], N: [0, 0, 0, 1], off: 0 });
// w upright: the slice holds x, w and z, and y is the direction left out
const wUp = () => Object.assign(frame, { E: [[1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]], N: [0, -1, 0, 0], off: 0 });
const centre = () => [S.x[0], S.x[1], S.x[2], S.x[3]];
// your slice passes through the centre corner when the lever is at rest, so the lever reads as a distance from it
let O = [0, 0, 0, 0];
const view = { az: 0.6, el: 0.32, dist: 7, target: [0, 0, 0] };
function camera() { const { az, el, dist } = view, off = [-dist * Math.cos(el) * Math.sin(az), dist * Math.sin(el), -dist * Math.cos(el) * Math.cos(az)], eye = add(view.target, off), F = unit(off.map((x) => -x)), R = unit([F[2], 0, -F[0]]); return { eye, F, R, U: cross(F, R) }; }

/* ------------------------------------------------------------------ GL */
const gl = glc.getContext("webgl2", { antialias: true, alpha: false });
const VS = `#version 300 es
precision highp float;
in vec4 aP;
in float aT;
uniform vec4 uO, uE0, uE1, uE2, uN;
uniform mat4 uVP;
uniform float uSize;
uniform vec2 uPt;
out vec3 vY;
out float vN;
out float vT;
void main() {
  vec4 d = aP - uO;
  vY = vec3(dot(d, uE0), dot(d, uE1), dot(d, uE2));
  vN = dot(d, uN);
  vT = aT;
  gl_Position = uVP * vec4(vY, 1.0);
  gl_PointSize = clamp(uSize / gl_Position.w, uPt.x, uPt.y);
}`;
// a line segment as a quad a few pixels wide: one instance a segment (its two ends), four corners
const VL = `#version 300 es
precision highp float;
in vec4 aA;
in float aTA;
in vec4 aB;
in float aTB;
in vec2 aQ;
uniform vec4 uO, uE0, uE1, uE2, uN;
uniform mat4 uVP;
uniform vec2 uWide;
out vec3 vY;
out float vN;
out float vT;
void main() {
  vec4 da = aA - uO, db = aB - uO;
  vec3 ya = vec3(dot(da, uE0), dot(da, uE1), dot(da, uE2)), yb = vec3(dot(db, uE0), dot(db, uE1), dot(db, uE2));
  vec4 ca = uVP * vec4(ya, 1.0), cb = uVP * vec4(yb, 1.0);
  vec2 dir = (cb.xy / cb.w - ca.xy / ca.w) / uWide;
  float len = length(dir);
  vec2 perp = len > 1e-6 ? vec2(-dir.y, dir.x) / len : vec2(0.0, 1.0);
  vec4 c = mix(ca, cb, aQ.x);
  c.xy += perp * uWide * aQ.y * c.w;
  vY = mix(ya, yb, aQ.x);
  vN = mix(dot(da, uN), dot(db, uN), aQ.x);
  vT = mix(aTA, aTB, aQ.x);
  gl_Position = c;
}`;
const FS = `#version 300 es
precision highp float;
in vec3 vY;
in float vN;
in float vT;
uniform int uKind;
uniform int uHue;
uniform float uReach;
uniform vec3 uLight;
out vec4 o;
vec3 wheel(float h) { return 0.56 + 0.44 * cos(6.2831853 * (h + vec3(0.0, 0.33, 0.67))); }
void main() {
  if (abs(vN) > uReach) discard;
  if (uKind >= 3) { vec2 p = gl_PointCoord * 2.0 - 1.0; if (dot(p, p) > 1.0) discard; }
  float a = clamp(abs(vN) / 0.45, 0.0, 1.0);
  vec3 side = mix(vec3(0.5, 0.5, 0.55), vN > 0.0 ? vec3(0.1, 0.72, 0.68) : vec3(0.85, 0.27, 0.56), a);
  vec3 col = uHue == 1 ? 0.8 * wheel(vT / 3.14159265) : side;
  if (uKind == 0) {
    vec3 n = normalize(cross(dFdx(vY), dFdy(vY)));
    col *= 0.38 + 0.62 * abs(dot(n, uLight));
    col *= mix(1.0, 0.6, smoothstep(0.6, 3.0, abs(vN)));
    // what lies in your slice: a gold line a few pixels wide where the triangle passes through it
    float g = 1.0 - smoothstep(1.2, 2.6, abs(vN) / max(fwidth(vN), 1e-7));
    col = mix(col, vec3(1.0, 0.82, 0.48), g);
  } else if (uKind == 1) {
    col *= 0.16;
  } else if (uKind == 2) {
    col = mix(col, vec3(1.0), 0.8);
  } else if (uKind == 3) {
    col = vec3(1.0);
  } else {
    col = vec3(1.0, 0.82, 0.48);
  }
  o = vec4(col, 1.0);
}`;
function shader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
function program(vs, attrs) {
  const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, FS));
  attrs.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (const n of ["uO", "uE0", "uE1", "uE2", "uN", "uVP", "uSize", "uPt", "uWide", "uKind", "uHue", "uReach", "uLight"]) u[n] = gl.getUniformLocation(p, n);
  return { p, u };
}
const prog = program(VS, ["aP", "aT"]), progL = program(VL, ["aA", "aTA", "aB", "aTB", "aQ"]);
// the sheet: one position and one angle for each corner; triangles, edges and beads all index it
const sheetVAO = gl.createVertexArray(), posB = gl.createBuffer(), angB = gl.createBuffer(), triI = gl.createBuffer();
const pos32 = new Float32Array(S.V * 4), ang32 = new Float32Array(S.V);
gl.bindVertexArray(sheetVAO);
gl.bindBuffer(gl.ARRAY_BUFFER, posB); gl.bufferData(gl.ARRAY_BUFFER, pos32, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
gl.bindBuffer(gl.ARRAY_BUFFER, angB); gl.bufferData(gl.ARRAY_BUFFER, ang32, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, S.T, gl.STATIC_DRAW);
// edges and loops: segments, ten floats each (one end's place and angle, then the other's), drawn as instanced quads
const quadB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
function segments() {
  const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  [[0, 4, 0], [1, 1, 16], [2, 4, 20], [3, 1, 36]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(i, 1); });
  gl.bindBuffer(gl.ARRAY_BUFFER, quadB); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 0, 0);
  return { vao, buf, data: new Float32Array(1 << 14), n: 0, send() { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.subarray(0, this.n * 10), gl.DYNAMIC_DRAW); },
    room(n) { if (n * 10 > this.data.length) this.data = new Float32Array(n * 10 + 4096); } };
}
const edgeS = segments(), loopS = segments();
gl.bindVertexArray(null);

/* ------------------------------------------------------------------ the sheet at the ring's angle */
// each of the 24 loops sampled round once, for drawing them (the corners themselves use the full series)
const NS = 96, table = new Float64Array(S.nc * NS * 4);
for (let a = 0; a < S.nc; a++) for (let i = 0; i < NS; i++) S.loop(a, (Math.PI * i) / NS, table, (a * NS + i) * 4);
const info = { lo: 1, hi: 1, cut: 0, nv: 0, near: Infinity };
function rebuild() {
  const nv = S.corners[sel.layers - 1], ne = S.edgeCount[sel.layers - 1];
  S.build(sel.th, { nv, correct: sel.exact });
  [info.lo, info.hi] = S.lengths(ne); info.nv = nv; info.near = S.closest(nv)[0];
  for (let i = 0; i < nv * 4; i++) pos32[i] = S.x[i];
  for (let v = 0; v < nv; v++) ang32[v] = S.t[v];
  gl.bindBuffer(gl.ARRAY_BUFFER, posB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos32, 0, nv * 4);
  gl.bindBuffer(gl.ARRAY_BUFFER, angB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ang32, 0, nv);
  edgeS.room(ne); edgeS.n = ne;
  for (let i = 0, o = 0; i < ne; i++) for (let e = 0; e < 2; e++) { const v = S.edges[2 * i + e]; edgeS.data[o++] = S.x[v * 4]; edgeS.data[o++] = S.x[v * 4 + 1]; edgeS.data[o++] = S.x[v * 4 + 2]; edgeS.data[o++] = S.x[v * 4 + 3]; edgeS.data[o++] = S.t[v]; }
  edgeS.send();
  loopS.n = 0;
  if (sel.loops && sel.exact) {
    // over each point of the base surface, its loop from half a turn before its lowest corner to half a turn after its highest
    const G = S.groups.length, lo = new Float64Array(G).fill(Infinity), hi = new Float64Array(G).fill(-Infinity), step = Math.PI / 40;
    for (let v = 0; v < nv; v++) { const g = S.groupOf[v]; if (S.t[v] < lo[g]) lo[g] = S.t[v]; if (S.t[v] > hi[g]) hi[g] = S.t[v]; }
    let n = 0; for (let g = 0; g < G; g++) if (hi[g] >= lo[g]) n += Math.ceil((hi[g] - lo[g] + Math.PI) / step);
    loopS.room(n); const L = loopS.data; let o = 0;
    const put = (v0, a, tt) => { const f = ((tt / Math.PI) % 1 + 1) % 1 * NS, i = Math.floor(f) % NS, j = (i + 1) % NS, k = f - Math.floor(f), b = v0 * 4, r = (a * NS + i) * 4, s = (a * NS + j) * 4;
      for (let d = 0; d < 4; d++) L[o + d] = S.base[b + d] + table[r + d] * (1 - k) + table[s + d] * k; L[o + 3] += S.eps * (tt - sel.th); L[o + 4] = tt; o += 5; };
    for (let g = 0; g < G; g++) if (hi[g] >= lo[g]) {
      const v0 = S.groups[g], a = S.cls[v0], m = Math.ceil((hi[g] - lo[g] + Math.PI) / step), t0 = lo[g] - Math.PI / 2, dt = (hi[g] - lo[g] + Math.PI) / m;
      for (let i = 0; i < m; i++) { put(v0, a, t0 + i * dt); put(v0, a, t0 + (i + 1) * dt); }
    }
    loopS.n = o / 10; loopS.send();
  }
  sel.dirty = false;
}

/* ------------------------------------------------------------------ controls */
const mark = () => {
  $("playB").classList.toggle("on", sel.play); $("loopB").classList.toggle("on", sel.loops); $("fixB").classList.toggle("on", sel.exact); $("layN").textContent = sel.layers;
  $("hueB").textContent = sel.hue ? "colour: angle" : "colour: side"; $("slabB").textContent = "shadow: " + (sel.reach === Infinity ? "all" : sel.reach.toFixed(2));
  $("reachV").textContent = sel.reach === Infinity ? "all" : sel.reach.toFixed(2); $("nearB").classList.toggle("on", view.dist < 2.5);
};
const setLayers = (n) => { sel.layers = Math.max(1, Math.min(S.layers, n)); sel.dirty = true; if (view.dist >= 2.5) view.dist = homeDist(); mark(); };
const homeDist = () => (2.6 + 1.25 * sel.layers) * Math.max(1, 0.85 * innerHeight / innerWidth);
$("playB").onclick = () => { sel.play = !sel.play; mark(); };
$("lessB").onclick = () => setLayers(sel.layers - 1); $("moreB").onclick = () => setLayers(sel.layers + 1);
$("wupB").onclick = wUp; $("squareB").onclick = squareUp; $("tipB").onclick = () => tipped();
$("nearB").onclick = () => { view.dist = view.dist < 2.5 ? homeDist() : 1.5; mark(); };
$("slabB").onclick = () => { sel.reach = sel.reach === Infinity ? 0.5 : sel.reach > 0.2 ? 0.12 : Infinity; $("reachR").value = sel.reach === Infinity ? 100 : Math.round(Math.sqrt(sel.reach / 3) * 100); mark(); };
$("reachR").oninput = (e) => { const v = +e.target.value; sel.reach = v >= 100 ? Infinity : Math.max(0.02, 3 * (v / 100) ** 2); mark(); };
$("loopB").onclick = () => { sel.loops = !sel.loops; sel.dirty = true; mark(); };
$("hueB").onclick = () => { sel.hue = !sel.hue; mark(); };
$("fixB").onclick = () => { sel.exact = !sel.exact; sel.dirty = true; mark(); };
$("gearB").onclick = () => { $("panel").hidden = !$("panel").hidden; };
$("baseB").textContent = curved ? "base: curved" : "base: lattice";
$("baseB").onclick = () => { const u = new URLSearchParams(location.search); if (curved) u.delete("base"); else u.set("base", "curved"); u.set("a", sel.th.toFixed(4)); u.set("n", sel.layers); location.search = u.toString(); };
$("cap").innerHTML = "<b>Seven triangles at every corner, in four dimensions.</b> Every corner sits on a wavy white line that runs along w, and its place on the line is an angle. <b>Drag round the ring</b> to turn the angle at the centre: every corner moves along its line, the sheet flexes, and every edge stays 1 (the number at the bottom is measured as you turn). The waves repeat, so once round the ring the sheet is back where it started. The <b>pad</b> twists your slice into w; <b>?</b> says more.";
$("cap").onclick = () => $("cap").classList.toggle("min");

const pads = { tw: [0, 0], an: 0 };
function padDrag(el, onMove, onEnd) {
  let id = null;
  el.addEventListener("pointerdown", (e) => { id = e.pointerId; try { el.setPointerCapture(id); } catch (err) { /* fine */ } el.classList.add("live"); onMove(e, true); });
  el.addEventListener("pointermove", (e) => { if (e.pointerId === id) onMove(e, false); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(ev, (e) => { if (e.pointerId !== id) return; id = null; el.classList.remove("live"); onEnd(); });
}
padDrag($("twist"), (e) => { const r = $("twist").getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = -(e.clientY - r.top - r.height / 2) / (r.height / 2), m = Math.hypot(dx, dy), k = m > 1 ? 1 / m : 1; pads.tw = [dx * k, dy * k]; $("twistKnob").style.transform = `translate(${dx * k * r.width / 2}px, ${-dy * k * r.height / 2}px)`; }, () => { pads.tw = [0, 0]; $("twistKnob").style.transform = ""; });
padDrag($("ana"), (e) => { const r = $("ana").getBoundingClientRect(), dy = Math.max(-1, Math.min(1, -(e.clientY - r.top - r.height / 2) / (r.height / 2))); pads.an = dy; $("anaKnob").style.transform = `translateY(${-dy * r.height / 2 * 0.8}px)`; }, () => { pads.an = 0; $("anaKnob").style.transform = ""; });
// the ring: the finger's angle about its middle, followed round. The loops have period pi in the angle, so the ring
// shows twice the angle: once round the ring is once round the circle of sheets.
let dialAt = 0;
padDrag($("dial"), (e, first) => {
  const r = $("dial").getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
  if (!first) { let d = a - dialAt; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); sel.th += d / 2; sel.dirty = true; }
  dialAt = a; sel.play = false; mark();
}, () => {});
const keys = new Set();
document.addEventListener("keydown", (e) => { const k = e.key.toLowerCase(); if (k === "z") { squareUp(); return; } if (k === " ") { e.preventDefault(); $("playB").onclick(); return; } if ("ijklrfad".includes(k) && k.length === 1) keys.add(k); });
document.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => keys.clear());
const drags = new Map(); let pinch = 0;
const span2 = () => { const [a, b] = [...drags.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
glc.addEventListener("pointerdown", (e) => { try { glc.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } drags.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (drags.size === 2) pinch = span2(); });
glc.addEventListener("pointermove", (e) => {
  const g = drags.get(e.pointerId); if (!g) return;
  if (drags.size === 1) { view.az -= (e.clientX - g.x) * 0.007; view.el = Math.max(-1.45, Math.min(1.45, view.el + (e.clientY - g.y) * 0.007)); }
  g.x = e.clientX; g.y = e.clientY;
  if (drags.size === 2) { const s = span2(); if (pinch > 0 && s > 0) { view.dist = Math.max(0.25, Math.min(40, view.dist * pinch / s)); mark(); } pinch = s; }
});
for (const ev of ["pointerup", "pointercancel"]) glc.addEventListener(ev, (e) => drags.delete(e.pointerId));
glc.addEventListener("wheel", (e) => { view.dist = Math.max(0.25, Math.min(40, view.dist * Math.exp(e.deltaY * 0.001))); mark(); e.preventDefault(); }, { passive: false });
for (const ev of ["contextmenu", "selectstart"]) document.addEventListener(ev, (e) => e.preventDefault());

/* ------------------------------------------------------------------ the loop */
const TAN = 0.6, FIXED = +q.get("dt") ? 1 / +q.get("dt") : 0;
let last = performance.now();
function draw(now) {
  requestAnimationFrame(draw);
  const dt = FIXED || Math.min(0.1, (now - last) / 1000); last = now;
  // the slice: pad and lever, keys (kata's); the ring: keys, or by itself
  const kv = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0), cam = camera(), tx = pads.tw[0] + kv("l", "j"), ty = pads.tw[1] + kv("i", "k"), an = pads.an + kv("r", "f"), r = (40 * Math.PI) / 180;
  if (tx) twistSlice(cam.R, tx * r * dt); if (ty) twistSlice(cam.U, ty * r * dt); if (an) frame.off = Math.max(-6, Math.min(6, frame.off + an * 1.2 * dt));
  const turnBy = (sel.play ? 0.22 : 0) + 0.6 * kv("d", "a"); if (turnBy) { sel.th += turnBy * dt; sel.dirty = true; }
  if (sel.dirty) rebuild();
  O = add(centre(), frame.N, frame.off);
  const dpr = Math.min(coarse ? 1.5 : 2, devicePixelRatio || 1), cw = Math.round(glc.clientWidth * dpr), ch = Math.round(glc.clientHeight * dpr);
  if (glc.width !== cw || glc.height !== ch) { glc.width = cw; glc.height = ch; }
  // the camera looks at the centre corner, which sits at the slice's origin
  const near = view.dist * 0.04, far = view.dist + 60, asp = cw / ch, f = 1 / TAN, { eye, F, R, U: Up } = cam;
  const VP = new Float32Array(16), Pm = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
  const Vm = [R[0], Up[0], -F[0], 0, R[1], Up[1], -F[1], 0, R[2], Up[2], -F[2], 0, -dot(R, eye), -dot(Up, eye), dot(F, eye), 1];
  for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) { let s = 0; for (let k = 0; k < 4; k++) s += Pm[k * 4 + rr] * Vm[c * 4 + k]; VP[c * 4 + rr] = s; }
  gl.viewport(0, 0, cw, ch); gl.clearColor(0.027, 0.031, 0.047, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  const nt = S.triangles[sel.layers - 1], light = unit(add(add(F, Up, -0.5), R, -0.35));
  for (const { p, u } of [prog, progL]) {
    gl.useProgram(p); gl.uniform4fv(u.uO, O); gl.uniform4fv(u.uE0, frame.E[0]); gl.uniform4fv(u.uE1, frame.E[1]); gl.uniform4fv(u.uE2, frame.E[2]); gl.uniform4fv(u.uN, frame.N);
    gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1i(u.uHue, sel.hue ? 1 : 0); gl.uniform1f(u.uReach, sel.reach === Infinity ? 1e9 : sel.reach); gl.uniform3fv(u.uLight, light);
  }
  gl.useProgram(prog.p); gl.bindVertexArray(sheetVAO);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); gl.uniform1i(prog.u.uKind, 0); gl.drawElements(gl.TRIANGLES, nt * 3, gl.UNSIGNED_INT, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
  if (sel.loops) {
    // the corners as beads (a fixed size in the sheet, within limits on the screen); the centre corner larger and gold, like the ring's knob
    gl.uniform1f(prog.u.uSize, ch * 0.03); gl.uniform2f(prog.u.uPt, 2.5 * dpr, 7 * dpr); gl.uniform1i(prog.u.uKind, 3); gl.drawArrays(gl.POINTS, 0, info.nv);
    gl.uniform2f(prog.u.uPt, 7 * dpr, 11 * dpr); gl.uniform1i(prog.u.uKind, 4); gl.drawArrays(gl.POINTS, 0, 1);
  }
  gl.useProgram(progL.p);
  const wide = (px) => gl.uniform2f(progL.u.uWide, (px * dpr) / cw, (px * dpr) / ch);
  gl.bindVertexArray(edgeS.vao); gl.uniform1i(progL.u.uKind, 1); wide(0.6); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, edgeS.n);
  if (loopS.n) { gl.bindVertexArray(loopS.vao); gl.uniform1i(progL.u.uKind, 2); wide(0.9); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, loopS.n); }
  gl.bindVertexArray(null);
  overlay();
}
function overlay() {
  const g = ov.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1), w = ov.clientWidth, h = ov.clientHeight;
  if (ov.width !== Math.round(w * dpr) || ov.height !== Math.round(h * dpr)) { ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.font = "11px ui-monospace, Menlo, monospace";
  // how many triangles your slice passes through
  const nt = S.triangles[sel.layers - 1]; let cut = 0;
  const side = new Int8Array(info.nv); for (let v = 0; v < info.nv; v++) { let s = 0; for (let d = 0; d < 4; d++) s += (S.x[v * 4 + d] - O[d]) * frame.N[d]; side[v] = s > 0 ? 1 : -1; }
  for (let i = 0; i < nt * 3; i += 3) { const s = side[S.T[i]] + side[S.T[i + 1]] + side[S.T[i + 2]]; if (s !== 3 && s !== -3) cut++; }
  info.cut = cut;
  const dev = (x) => { const d = Math.abs(x - 1); return d < 1e-12 ? "0" : d.toExponential(1).replace("e-", "e\u2212"); };
  const lines = [
    `${sel.layers} layer${sel.layers === 1 ? "" : "s"} · ${nt.toLocaleString("en")} triangles · seven at each of ${sel.layers > 1 ? S.corners[sel.layers - 2].toLocaleString("en") : 1} corner${sel.layers > 1 ? "s" : ""}`,
    (sel.exact ? `every edge within ${dev(Math.abs(info.lo - 1) > Math.abs(info.hi - 1) ? info.lo : info.hi)} of 1` : `without the correction: edges from ${info.lo.toFixed(3)} to ${info.hi.toFixed(3)}`) +
      (info.near < Infinity ? ` · closest two storeys ${info.near < 1e-3 ? info.near.toExponential(1).replace("e-", "e\u2212") : info.near.toFixed(3)} apart` : ""),
    `your slice cuts ${cut.toLocaleString("en")} triangle${cut === 1 ? "" : "s"} · ${frame.off >= 0 ? "+" : "\u2212"}${Math.abs(frame.off).toFixed(2)} ana of the centre · angle ${(((sel.th / Math.PI) % 1 + 1) % 1).toFixed(3)} of a turn`,
  ];
  const wrapped = lines.flatMap((l) => (g.measureText(l).width < w - 24 ? [l] : l.split(" · ")));
  g.fillStyle = "rgba(7,8,12,0.62)"; g.fillRect(6, h - 148 - 15 * wrapped.length, Math.max(...wrapped.map((l) => g.measureText(l).width)) + 14, 15 * wrapped.length + 8);
  g.fillStyle = "rgba(233,228,218,0.9)"; wrapped.forEach((l, i) => g.fillText(l, 12, h - 148 - 15 * (wrapped.length - 1 - i)));
  // the pads, and the ring between them
  const tw = $("twist"), an = $("ana"), dl = $("dial"), cx = w / 2, cy = h - 72, R = 58;
  tw.style.left = "14px"; tw.style.top = `${h - 122}px`; an.style.left = `${w - 58}px`; an.style.top = `${h - 138}px`; dl.style.left = `${cx - R}px`; dl.style.top = `${cy - R}px`;
  // on the ring: the angles of the corners of the first four layers as faint dots (each edge's rule carries the angle
  // across, so they travel at different speeds), and the centre corner's in gold
  const at = (t, rad) => [cx + rad * Math.cos(2 * t - Math.PI / 2), cy + rad * Math.sin(2 * t - Math.PI / 2)];
  g.fillStyle = "rgba(233,228,218,0.5)"; const nd = Math.min(info.nv, S.corners[Math.min(3, S.layers - 1)]);
  for (let v = 1; v < nd; v++) { const [x, y] = at(S.t[v], R - 9 - 5 * ((v * 0.618034) % 1 - 0.5)); g.fillRect(x - 1, y - 1, 2, 2); }
  const [kx, ky] = at(sel.th, R - 9); g.fillStyle = "#ffd27a"; g.beginPath(); g.arc(kx, ky, 7, 0, 7); g.fill();
  g.strokeStyle = "rgba(255,210,122,0.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(kx, ky); g.stroke();
}

if (matchMedia("(orientation: portrait)").matches) $("cap").classList.add("min");
// to begin with, the slice is tipped 35 degrees into w, so heights along w show as heights on the screen
const tipped = () => { squareUp(); twistSlice([0, 1, 0], (35 * Math.PI) / 180); };
if (q.get("frame") === "wup") wUp(); else if (q.get("frame") !== "square") tipped();
view.dist = +(q.get("dist") || homeDist()); mark();
requestAnimationFrame(draw);
window.CIRCLE4 = { S, sel, frame, view, info, twistSlice, squareUp, wUp, rebuild, curved };
