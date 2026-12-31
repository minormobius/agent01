// The page: draws the ball, grows it, walks the ant and shows the water. The mathematics is in ball.js, walk.js, flow.js and map.js.
import { load, makeGrid } from './ball.js'; import { Ant, steps, spin } from './walk.js'; import { lines, scale, FLOATS } from './lines.js'; import { layout, disc } from './map.js'; import * as GLSL from './shaders.js';
const $ = (id) => document.getElementById(id), num = (n) => n.toLocaleString('en-US'), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add = (a, b, s = 1) => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((q) => q / l); };
const SKY = [0.047, 0.039, 0.059];
const S = { tab: 'grow', grow: 1, playing: false, cut: 0, cut2: 35, onlyLeft: false, water: 'both', cruise: false, mode: null, zoom: 1, antView: 0, idle: 9 };
let ball, ray, ant, gl, sheet, ribbon, sheetVAO, flowBuf, flowOf = null, waterV, nearV, trackV, reach, far = null;

// ---------------------------------------------------------------- start
const fail = (e) => { console.error(e); $('loadText').textContent = String(e.message || e); $('load').classList.remove('gone'); };
(async () => {
  gl = $('gl').getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('This page needs WebGL 2, and this browser does not offer it.');
  ball = await load('./ball.bin.gz', (p) => { $('bar').style.width = `${Math.round(p * 100)}%`; });
  reach = [0.6]; for (let r = 0, m = 0; r < ball.R; r++) { for (let v = ball.start[r]; v < ball.start[r + 1]; v++) m = Math.max(m, Math.hypot(ball.x[3 * v], ball.x[3 * v + 1], ball.x[3 * v + 2])); reach[r] = m; }
  ray = makeGrid(ball); ant = new Ant(ball); build(); bars(); controls(); fromHash(); $('load').classList.add('gone'); setTimeout(() => $('load').remove(), 600); requestAnimationFrame(frame);
  window.sev = { S, ball, ant: () => ant, cam, tick: antTick, strips: () => [waterV.n, nearV.n, trackV.n], flow: () => flowOf, near };                                               // for the browser test
})().catch(fail);

function build() {
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  sheet = prog(GLSL.SHEET_V, GLSL.SHEET_F); ribbon = prog(GLSL.RIBBON_V, GLSL.RIBBON_F);
  const { F, tri, x, ring, deg, next, shade } = ball, pos = new Float32Array(9 * F), info = new Uint8Array(4 * F);
  for (let i = 0; i < F; i++) {
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) pos[9 * i + 3 * k + j] = x[3 * tri[3 * i + k] + j]; const [m, a, b] = [tri[3 * i], tri[3 * i + 1], tri[3 * i + 2]], r = ring[m]; let h = Math.imul(m ^ (m >>> 7), 2654435761) >>> 24;
    info[4 * i] = r; info[4 * i + 1] = (ring[a] > r) | (deg[a] === 7) << 1 | (ring[b] > r) << 2 | (deg[b] === 7) << 3 | (next[3 * i] < 0) << 4 | (next[3 * i + 1] < 0) << 5 | (next[3 * i + 2] < 0) << 6; info[4 * i + 2] = h;
  }
  sheetVAO = gl.createVertexArray(); gl.bindVertexArray(sheetVAO); const buf = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }, on = (l) => { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); };
  buf(pos); for (let k = 0; k < 3; k++) { on(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 36, 12 * k); } buf(shade); on(3); gl.vertexAttribIPointer(3, 3, gl.UNSIGNED_BYTE, 3, 0); buf(info); on(4); gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, 4, 0); flowBuf = buf(new Uint8Array(F)); on(5); gl.vertexAttribPointer(5, 1, gl.UNSIGNED_BYTE, true, 1, 0);
  waterV = strip(); nearV = strip(); trackV = strip(); gl.enable(gl.DEPTH_TEST);
}
function strip() { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [l, n, o] of [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36]]) { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 4 * FLOATS, o); } return { v, b, n: 0, set(data) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); this.n = data.length / FLOATS; } }; }

// ---------------------------------------------------------------- water
let worker = null, asked = 0, wanted = '', thinking = false;
function water(kind = S.water, layers = shown()) {
  const key = kind + layers; if (wanted === key) return; wanted = key; thinking = true; flowOf = null; waterV.set(new Float32Array(0)); nearV.set(new Float32Array(0));
  if (!worker) { worker = new Worker(new URL('./water.js', import.meta.url), { type: 'module' }); worker.onerror = (e) => { thinking = false; $('waterNote').textContent = `The water did not come up: ${e.message || 'the solver could not start'}`; };
    worker.onmessage = ({ data }) => { if (data.id !== asked) return; thinking = false; flowOf = data.flow; waterV.set(data.lines); const k = scale(flowOf), c = new Uint8Array(ball.F); for (let i = 0; i < flowOf.F; i++) c[i] = 255 * k(flowOf.speed[i]); gl.bindBuffer(gl.ARRAY_BUFFER, flowBuf); gl.bufferData(gl.ARRAY_BUFFER, c, gl.STATIC_DRAW); near.at = null; words(); }; worker.postMessage({ ball }); }
  worker.postMessage({ kind, layers, id: ++asked });
}
// round the ant the lines lie close together; they are laid again as it moves on
const near = { at: null };
function nearLines() {
  if (!flowOf || ant.limit > flowOf.F) return; if (near.at && Math.hypot(...add(ant.p, near.at, -1)) < 1.1) return; near.at = ant.p.slice();
  const seen = new Set([ant.t]), q = [ant.t]; for (let i = 0; i < q.length && q.length < 700; i++) for (let k = 0; k < 3; k++) { const j = ball.next[3 * q[i] + k]; if (j < 0) continue; const t = (j / 3) | 0; if (t < flowOf.F && !seen.has(t)) { seen.add(t); q.push(t); } }
  nearV.set(lines(ball, flowOf, { count: q.length * 3, long: 5, seed: ant.t + 1, among: q }));
}

// ---------------------------------------------------------------- camera: B turns the ball, the ant brings its own
const cam = { lag: 0, yaw: 0, X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1], look: 0, eye: null, up: null, ahead: null, h: 0.06 };
function turnBall(dx, dy) { const r = (v, a, t) => { const c = Math.cos(t), s = Math.sin(t), k = cross(a, v), d = dot(a, v) * (1 - c); return [0, 1, 2].map((i) => v[i] * c + k[i] * s + a[i] * d); }; const { X, Y } = cam; cam.X = unit(r(cam.X, Y, -dx)); cam.Z = unit(r(cam.Z, Y, -dx)); cam.Y = unit(r(cam.Y, cam.X, -dy)); cam.Z = unit(cross(cam.X, cam.Y)); void X; }
turnBall(0.5, 0.35);
const shown = () => clamp(Math.round(S.grow), 1, 20), size = () => { const g = clamp(S.grow, 0, 20), r = Math.floor(g); return reach[r] + (reach[Math.min(20, r + 1)] - reach[r]) * (g - r); };
const cutOf = () => { const c = S.tab === 'water' ? S.cut2 : S.cut; return S.antView > 0.02 || c <= 0 ? null : size() * (1.02 - 2.04 * c / 100); };
function view(w, h) {
  const R = size(), fov = 0.62, narrow = Math.min(1, w / h), d = Math.pow(R, 0.55) * Math.pow(reach[20], 0.45) / Math.sin(fov / 2) / narrow * 1.04 / S.zoom, a = S.antView, ease = a * a * (3 - 2 * a);
  let eye = cam.Z.map((q) => q * d), ahead = cam.Z.map((q) => -q), up = cam.Y, f = 1 / Math.tan(fov / 2), near = Math.max(0.05, d - R * 1.1), farZ = d + R * 1.1;
  if (a > 0) { const t = 1 - Math.pow(1 - ease, 3); eye = eye.map((q, i) => q + (cam.eye[i] - q) * t); const to = cam.lookAt || cam.ahead; ahead = unit(add(ahead.map((q) => q * (1 - ease)), to, ease)); up = unit(add(up.map((q) => q * (1 - ease)), cam.up, ease)); const g = 1 / Math.tan((narrow < 1 ? 1.45 : 1.15) / 2); f += (g - f) * ease; near = a >= 1 ? 0.0025 : 0.02; farZ = a >= 1 ? 45 : d + R; }
  const z = ahead.map((q) => -q), x = unit(cross(up, z)), y = cross(z, x), A = w / h, c = (farZ + near) / (near - farZ), e = 2 * farZ * near / (near - farZ), T = (v) => -dot(v, eye);
  const row = [x.map((q) => q * f / A), y.map((q) => q * f), z.map((q) => q * c), z.map((q) => -q)], last = [T(x) * f / A, T(y) * f, T(z) * c + e, -T(z)], m = new Float32Array(16); for (let r = 0; r < 4; r++) { for (let k = 0; k < 3; k++) m[4 * k + r] = row[r][k]; m[12 + r] = last[r]; }
  return { m, eye, x, y, ahead, f, A, key: unit(add(add(cam.Z.map((q) => q * 0.55), cam.Y, 0.75), cam.X, -0.5)) };
}

// ---------------------------------------------------------------- the ant
const keys = new Set(), stick = { x: 0, y: 0 }; let track = [], lastMark = null;
function drop(t, p = null, up = 1, dir = null) { ant.limit = ball.upto[shown()]; ant.put(t, p, up, dir); cam.eye = null; cam.yaw = 0; track = []; lastMark = null; near.at = null; S.mode = null; paint(); }
function mark() { if (lastMark && Math.hypot(...add(ant.p, lastMark, -1)) < 1e-3) return; const n = ant.n(); if (lastMark && track.length < 400000) track.push(...lastMark, ...ant.p, ...n, 0, 1, 0, 1); lastMark = ant.p.slice(); }
function antTick(dt) {
  let go = (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - stick.y, turn = (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0) - (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - stick.x; if ((go || turn) && S.mode) { S.mode = null; paint(); } if (S.cruise || S.mode) go = go || 1; go = clamp(go, -1, 1);
  // the rider goes exactly where the water goes: straight through a triangle, then the way of the next one
  const drift = () => { if (S.mode !== 'ride' || !flowOf) return; const v = flowOf.v.subarray(3 * ant.t, 3 * ant.t + 3); if (flowOf.speed[ant.t] > flowOf.still) ant.d = unit(v); }, met = (what) => { mark(); if (S.mode === 'ride' && ((flowOf.kind === 'sink' && ant.t === 0) || (flowOf.kind === 'source' && what === 'rim'))) { S.mode = null; paint(); say(ant.t === 0 ? 'down the drain: home' : 'here it runs off the rim'); } else drift(); };
  if (S.mode === 'ride') { if (flowOf) drift(); else go = 0; }
  if (S.mode === 'home') { if (!far || far.limit !== ant.limit) { far = { d: steps(ball, 0, ant.limit), limit: ant.limit }; } if (ant.t === 0) { S.mode = null; S.cruise = false; go = 0; paint(); say('home'); } else { let best = -1, b = 1e9; for (let k = 0; k < 3; k++) { const q = ant.over(ant.t, k); if (q >= 0 && far.d[(q / 3) | 0] < b) { b = far.d[(q / 3) | 0]; best = k; } } const a = ant.corner(ant.t, best), c = ant.corner(ant.t, (best + 1) % 3); steer(add(add(a.map((q) => q / 2), c, 0.5), ant.p, -1), dt, 14); } }
  ant.turn(turn * dt * 2.1); const pace = 0.62 * Math.sqrt(clamp(cam.h, 0.015, 0.2) / 0.09) * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2.2 : 1) * (S.mode ? 1.5 : 1) * clamp(1.15 - cam.lag / 0.9, 0.12, 1);                       // slower while the head is still coming round
  if (go) { mark(); if (go < 0) ant.turn(Math.PI); ant.walk(Math.abs(go) * pace * dt, met); if (go < 0) ant.turn(Math.PI); mark(); }
  // head: over the ground by as much as the ceiling allows
  const f = ant.frame(), hit = ray(add(ant.p, f.up, 1e-4), f.up, 0.45, ant.limit, ant.t), h = clamp(hit.s * 0.42, 0.006, 0.15), k = 1 - Math.exp(-dt * 12), kh = 1 - Math.exp(-dt * (h < cam.h ? 16 : 5));
  if (!cam.eye) { cam.up = f.up; cam.ahead = f.ahead; cam.over = f.up; cam.h = h; } cam.h += (h - cam.h) * kh; { const w = Math.acos(clamp(dot(cam.over, f.up), -1, 1)), x = cross(cam.over, f.up); if (w > 1e-6) cam.over = unit(spin(cam.over, Math.hypot(...x) < 1e-4 ? unit(cross(f.up, f.ahead)) : unit(x), Math.min(w * k * 1.5, 9 * dt))); }
  // the view follows by one turn about one axis, never faster than 260 degrees a second
  const b0 = [cam.ahead, cross(cam.up, cam.ahead), cam.up], b1 = [f.ahead, cross(f.up, f.ahead), f.up], M = (i, j) => b0[0][j] * b1[0][i] + b0[1][j] * b1[1][i] + b0[2][j] * b1[2][i], turned = Math.acos(clamp((M(0, 0) + M(1, 1) + M(2, 2) - 1) / 2, -1, 1)); cam.lag = turned;
  if (turned > 1e-6) { let ax = [M(2, 1) - M(1, 2), M(0, 2) - M(2, 0), M(1, 0) - M(0, 1)]; ax = Math.hypot(...ax) < 1e-5 ? unit(cam.ahead) : unit(ax); const by = Math.min(turned * k, 4.6 * dt); cam.up = unit(spin(cam.up, ax, by)); cam.ahead = spin(cam.ahead, ax, by); cam.ahead = unit(add(cam.ahead, cam.up, -dot(cam.ahead, cam.up))); }
  if (!S.mode) { ant.turn(cam.yaw * Math.min(1, 6 * dt)); cam.yaw *= 1 - Math.min(1, 6 * dt); } else if (S.idle > 2) cam.yaw *= 1 - dt;                     // looking aside while something else steers
  const flat = spin(cam.ahead, cam.up, cam.yaw), l = clamp(cam.look - 0.16, -1.45, 1.45); cam.lookAt = add(flat.map((q) => q * Math.cos(l)), cam.up, Math.sin(l)); cam.eye = add(ant.p, cam.over, cam.h);
}
function steer(v, dt, rate) { const n = ant.n(), side = cross(n, ant.d), a = Math.atan2(dot(v, side), dot(v, ant.d)); ant.turn(ant.up * a * Math.min(1, dt * rate)); }

// ---------------------------------------------------------------- picture
let last = 0, slow = 0, crisp = 1, ticks = 0;
function frame(now) {
  const dt = Math.min(0.06, (now - last) / 1000 || 0.016), real = now - last; last = now; ticks++; S.idle += dt;
  if (ticks > 20 && !document.hidden && real < 400) { slow = slow * 0.95 + real * 0.05; if (slow > 42 && crisp > 0.5) { crisp *= 0.8; slow = 20; } }          // a slow machine gets fewer pixels
  if (S.playing) { S.grow = Math.min(20, S.grow + dt * (S.grow < 6 ? 1.4 : 0.62)); if (S.grow >= 20) { S.playing = false; say('drag to turn it, slide the cut to open it'); } if (S.tab === 'grow') words(); }
  const inside = S.tab === 'ant'; S.antView = clamp(S.antView + (inside ? 1 : -1) * dt / (calm ? 0.01 : 1.5), 0, 1); if (inside) antTick(dt); else if (S.idle > 2.5 && !calm) turnBall(dt * 0.12, 0);
  const c = $('gl'), dpr = Math.min(2, devicePixelRatio || 1) * crisp, w = Math.max(1, Math.round(c.clientWidth * dpr)), h = Math.max(1, Math.round(c.clientHeight * dpr)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  draw(w, h); if (inside && ticks % 3 === 0) { drawMap(); if (ticks % 9 === 0) words(); } requestAnimationFrame(frame);
}
function draw(w, h) {
  const V = view(w, h), R = size(), cut = cutOf(), inside = S.antView > 0.5; gl.viewport(0, 0, w, h); gl.clearColor(...SKY, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const common = (P) => { gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uView, false, V.m); gl.uniform3fv(P.u.uEye, V.eye); if (cut === null) gl.uniform4f(P.u.uCut, 0, 0, 0, 99); else gl.uniform4f(P.u.uCut, ...cam.Z, cut); gl.uniform1f(P.u.uSlab, 1e9); gl.uniform1f(P.u.uFog, inside ? 0.16 : 0); gl.uniform3fv(P.u.uSky, SKY); { const d = Math.hypot(...V.eye); gl.uniform2f(P.u.uDeep, cut === null ? d - R : d - cut, cut === null ? 2 * R : R + cut); } gl.uniform1f(P.u.uAnt, inside ? 1 : 0); };
  const wet = S.tab === 'water' || (S.tab === 'ant' && S.mode === 'ride'); common(sheet); gl.uniform1f(sheet.u.uGrow, S.grow); gl.uniform1i(sheet.u.uLook, S.tab === 'grow' && S.onlyLeft ? 2 : wet && flowOf ? 1 : 0); gl.uniform1f(sheet.u.uDots, wet ? 0.45 : 1); gl.uniform1f(sheet.u.uRadius, R); gl.uniform3fv(sheet.u.uKey, V.key);
  const bare = S.tab === 'water' && !inside && flowOf;                                      // seen from outside, the water is drawn without the sheet, only the gold triangle stays
  gl.bindVertexArray(sheetVAO); gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, bare ? 1 : ball.upto[Math.min(20, Math.ceil(S.grow))]);
  const strips = []; if (wet && flowOf) { if (inside) { nearLines(); strips.push([nearV, clamp(cam.h * 0.2, 0.003, 0.022), clamp(cam.h * 0.03, 0.0004, 0.002), -1]); } else strips.push([waterV, 0.055, 0, -1]); } if (track.length && !wet) { if (ticks % 6 === 0) trackV.set(new Float32Array(track)); strips.push([trackV, inside ? 0.012 : 0.09, inside ? 0.0015 : 0.02, 1]); }
  if (strips.length) { common(ribbon); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.uniform1f(ribbon.u.uTime, performance.now() / 1000 * 0.75); gl.uniform2f(ribbon.u.uPixel, 1.6 * 2 / h / V.f, 0); for (const [s, wide, lift, plain] of strips) { gl.uniform1f(ribbon.u.uWide, wide); gl.uniform1f(ribbon.u.uLift, lift); if (plain < 0) gl.uniform3f(ribbon.u.uPlain, -1, 0, 0); else gl.uniform3f(ribbon.u.uPlain, 0.75, 0.55, 0.16); gl.bindVertexArray(s.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.n); } gl.depthMask(true); gl.disable(gl.BLEND); }
  // where the ant is, seen from outside
  const pin = $('pin'), show = S.antView === 0 && track.length > 0; pin.hidden = !show; if (show) { const m = V.m, p = ant.p, q = [0, 1, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); pin.style.transform = `translate(${(q[0] / q[2] * 0.5 + 0.5) * $('gl').clientWidth}px,${(0.5 - q[1] / q[2] * 0.5) * $('gl').clientHeight}px)`; }
}
const ringColour = (r) => { const m = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t); if (r < 7) return m([41, 107, 133], [92, 189, 199], r / 6); const t = (r - 7) / 12; return t < 0.5 ? m([153, 87, 133], [219, 133, 97], 2 * t) : m([219, 133, 97], [247, 224, 173], 2 * t - 1); };
function drawMap() {
  const c = $('map'), k = Math.min(2, devicePixelRatio || 1), n = Math.round(c.clientWidth * k); if (!n) return; if (c.width !== n) c.width = c.height = n; const g = c.getContext('2d'), h = n / 2, P = (p) => { const [x, y] = disc(p); return [h + x * h, h - y * h]; }; g.clearRect(0, 0, n, n); g.lineWidth = 0.6 * k; g.strokeStyle = '#0c0a0f';
  for (const { t, h: H } of layout(ant, 36)) { const [a, b, d] = H.map(P), q = t === 0 ? [255, 219, 107] : ringColour(ball.ring[ball.tri[3 * t]]); g.fillStyle = `rgb(${q.map(Math.round)})`; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...d); g.closePath(); g.fill(); g.stroke(); H.forEach((p, i) => { const v = ball.tri[3 * t + i]; if (ball.deg[v] < 7 && ball.ring[v] < shown() && p[2] < 9) { const [x, y] = P(p); g.fillStyle = '#ff3b5c'; g.beginPath(); g.arc(x, y, Math.max(0.8, 2.6 / p[2]) * k, 0, 7); g.fill(); } }); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(h, h - 7 * k); g.lineTo(h + 4.5 * k, h + 5 * k); g.lineTo(h, h + 2.4 * k); g.lineTo(h - 4.5 * k, h + 5 * k); g.fill();
}

// ---------------------------------------------------------------- words
function words() {
  const n = shown(), T = $('title'), R = $('read');
  if (S.tab === 'grow') { const r = ball.rings[Math.min(20, Math.floor(S.grow))]; T.textContent = `${n} ${n === 1 ? 'layer' : 'layers'}`; const i = clamp(Math.ceil(S.grow) - 1, 0, 19), q = ball.rings[i]; void r;
    R.innerHTML = `<b>${num(ball.upto[n])}</b> triangles<br>` + (q.left ? `${num(q.there)} corners asked for seven<br><span class="left">${num(q.left)} left behind (${Math.round(100 * q.left / q.there)}%)</span>` : `all ${num(q.there)} ${q.there === 1 ? 'corner has its' : 'corners have their'} seven`);
    $('growNote').textContent = n <= 7 ? 'Bars: how much of each ring is left behind. Up to seven layers nobody is, and nobody has built eight like that.' : 'Bars: how much of each ring is left behind. Each closed corner brings about three new ones, but a ball only has room for its surface, so about two in three stop.'; for (const b of $('bars').children) { b.classList.toggle('on', +b.dataset.n <= n); b.classList.toggle('at', +b.dataset.n === n); } $('play').textContent = S.playing ? 'stop' : S.grow >= 20 ? 'grow again' : 'grow on'; }
  if (S.tab === 'ant') { const w = ant.bary(), k = w.indexOf(Math.max(...w)), v = ball.tri[3 * ant.t + k], ring = ball.ring[v], air = Math.hypot(...ant.p); T.textContent = ant.t === 0 ? 'home' : `ring ${ring}`; R.innerHTML = `${ant.up > 0 ? 'upper' : 'lower'} face<br>home: <b>${ring}</b> ${ring === 1 ? 'edge' : 'edges'} on foot, <b>${air.toFixed(1)}</b> straight through${ball.deg[v] < 7 && ring < n ? '<br><span class="left">this corner was left behind</span>' : ''}`; }
  if (S.tab === 'water') { T.textContent = { both: 'out and back', source: 'only out', sink: 'only back' }[S.water]; if (thinking) { R.textContent = 'solving…'; } else if (flowOf) { const s = (r) => { const q = Array.from(flowOf.speed.subarray(ball.upto[r], ball.upto[r + 1])).sort((a, b) => a - b); return q[q.length >> 1]; }, k = s(0) / s(n - 1), p = Math.round(Math.log10(k)); R.innerHTML = n > 1 ? `ring ${n - 1} runs <b>${k < 1e4 ? num(Math.round(k)) : `10<sup>${p}</sup>`}</b> times slower than home` : ''; }
    $('waterNote').textContent = { both: 'The gold triangle pushes water out over one side and takes it back over the other two. The edges are walls, so every line is a loop, and every loop, however far it strays, comes through that one side.', source: 'Water comes up in the gold triangle and drains over the open rim of the last ring. Pockets with one way in stay still, so the lines show the ways out.', sink: 'The same backwards: it comes in all round the rim and finds its way to the gold triangle. Whatever drifts here ends at home.' }[S.water]; }
  if (S.tab === 'about') { T.textContent = 'the triangle ball'; R.textContent = ''; }
}
let hush = 0; function say(t) { $('hint').textContent = t; $('hint').classList.remove('gone'); clearTimeout(hush); hush = setTimeout(() => $('hint').classList.add('gone'), 5000); }

// ---------------------------------------------------------------- controls
function bars() { $('bars').innerHTML = [...Array(20)].map((_, i) => { const q = ball.rings[i + 1 < 20 ? i : 19], s = q.left / q.there; return `<button data-n="${i + 1}" aria-label="${i + 1} layers, ${Math.round(100 * s)}% of the ring left behind"><i><b style="height:${(100 * s).toFixed(1)}%"></b></i><span>${i + 1}</span></button>`; }).join(''); }
const paint = () => { for (const b of document.querySelectorAll('[data-water]')) b.setAttribute('aria-pressed', b.dataset.water === S.water); $('left').setAttribute('aria-pressed', S.onlyLeft); $('cruise').setAttribute('aria-pressed', S.cruise); $('ride').setAttribute('aria-pressed', S.mode === 'ride'); $('home').setAttribute('aria-pressed', S.mode === 'home'); };
function tab(t) {
  S.tab = t; for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-selected', b.dataset.tab === t); for (const p of document.querySelectorAll('.pane')) p.hidden = p.id !== `p-${t}`;
  const inside = t === 'ant'; $('map').hidden = !inside; document.body.classList.toggle('inside', inside); $('stick').hidden = !inside; if (t !== 'grow') { S.playing = false; S.grow = shown(); } if (inside) { const n = ball.upto[shown()]; if (ant.limit !== n || ant.t >= n) { if (ant.t >= n) drop(0); ant.limit = n; } $('gl').focus({ preventScroll: true }); if (!drop.said) { drop.said = true; say('stick or arrow keys to walk, drag to look round'); } } if (t === 'water') water();
  if (t === 'grow') say('drag to turn, pinch or wheel to come closer, tap to land there as the ant'); paint(); words(); hash();
}
const hash = () => history.replaceState(null, '', `#${S.tab}${S.tab === 'water' ? `/${S.water}` : ''}${S.tab !== 'about' && shown() !== 20 && !S.playing ? `/${shown()}` : ''}`);
function fromHash() {
  const [t, ...q] = location.hash.slice(1).split('/'), n = +q.find((s) => /^\d+$/.test(s)) || 0, w = q.find((s) => ['both', 'source', 'sink'].includes(s)); if (w) S.water = w; S.grow = n ? clamp(n, 1, 20) : 20; const known = ['grow', 'ant', 'water', 'about'].includes(t); if (!known && !calm) { S.grow = 1; S.playing = true; } outside(); tab(known ? t : 'grow'); if (S.playing) words();
}
// a place on the outside to begin: the outermost triangle that looks out
function outside() { const n = ball.upto[shown()]; let best = 0, b = -1; for (let i = 0; i < n; i += 7) { const p = [0, 1, 2].map((k) => ball.x[3 * ball.tri[3 * i] + k]), r = Math.hypot(...p), c = Math.abs(dot(unit(p), ball.normal.subarray(3 * i, 3 * i + 3))) * r + (i * 0.6180339) % 1; if (c > b) { b = c; best = i; } } const out = dot(ball.x.subarray(3 * ball.tri[3 * best], 3 * ball.tri[3 * best] + 3), ball.normal.subarray(3 * best, 3 * best + 3)) > 0; drop(best, null, out ? 1 : -1); }
function controls() {
  document.querySelector('nav').addEventListener('click', (e) => { const t = e.target.dataset.tab; if (t) tab(t); });
  $('bars').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.playing = false; S.grow = +b.dataset.n; words(); hash(); });
  $('play').onclick = () => { if (S.playing) S.playing = false; else { if (S.grow >= 20) S.grow = 1; S.playing = true; } words(); }; $('left').onclick = () => { S.onlyLeft = !S.onlyLeft; paint(); };
  $('cut').oninput = (e) => { S.cut = +e.target.value; S.idle = 0; }; $('cut2').oninput = (e) => { S.cut2 = +e.target.value; S.idle = 0; };
  for (const b of document.querySelectorAll('[data-water]')) b.onclick = () => { S.water = b.dataset.water; water(); paint(); words(); hash(); };
  $('board').onclick = () => { tab('ant'); S.mode = 'ride'; paint(); }; $('ride').onclick = () => { S.mode = S.mode === 'ride' ? null : 'ride'; if (S.mode) water(); paint(); }; $('home').onclick = () => { S.mode = S.mode === 'home' ? null : 'home'; paint(); }; $('cruise').onclick = () => { S.cruise = !S.cruise; paint(); };
  $('under').onclick = () => { ant.up = -ant.up; cam.eye = null; words(); }; $('lost').onclick = () => { drop(Math.floor(Math.random() * ball.upto[shown()]), null, Math.random() < 0.5 ? 1 : -1); ant.turn(Math.random() * 6.3); words(); };
  // fingers and mouse on the picture
  const c = $('gl'), pts = new Map(); let pinch = 0, moved = 0;
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = pts.size > 1 ? 99 : 0; pinch = 0; S.idle = 0; });
  c.addEventListener('pointermove', (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); S.idle = 0;
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && S.tab !== 'ant') S.zoom = clamp(S.zoom * d / pinch, 0.6, 14); pinch = d; return; }
    if (S.tab === 'ant') { if (S.mode) cam.yaw += dx * 0.005; else ant.turn(dx * 0.005); cam.look = clamp(cam.look + dy * 0.005, -1.2, 1.5); } else turnBall(dx * 0.006 / Math.sqrt(S.zoom), dy * 0.006 / Math.sqrt(S.zoom)); });
  const up = (e) => { if (pts.delete(e.pointerId) && e.type === 'pointerup' && moved < 6 && S.tab !== 'ant') land(e); pinch = 0; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', (e) => { e.preventDefault(); if (S.tab !== 'ant') S.zoom = clamp(S.zoom * Math.exp(-e.deltaY * 0.0012), 0.6, 14); S.idle = 0; }, { passive: false });
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return; if (/^(Arrow|Key[WASD]$|Shift)/.test(e.code)) { keys.add(e.code); if (S.tab === 'ant' && e.code.startsWith('Arrow')) e.preventDefault(); } if (e.code === 'Space' && S.tab === 'ant' && !e.target.matches('button')) { $('cruise').click(); e.preventDefault(); } }); addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const s = $('stick'), knob = s.firstElementChild, move = (e) => { const r = s.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; stick.x = Math.abs(x) < 0.12 ? 0 : x; stick.y = Math.abs(y) < 0.12 ? 0 : y; knob.style.transform = `translate(${x * 2.1}rem,${y * 2.1}rem)`; }, end = () => { stick.x = stick.y = 0; knob.style.transform = ''; };
  s.addEventListener('pointerdown', (e) => { s.setPointerCapture(e.pointerId); move(e); }); s.addEventListener('pointermove', (e) => { if (s.hasPointerCapture(e.pointerId)) move(e); }); s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
  $('gl').addEventListener('webglcontextlost', () => fail(new Error('The browser took the graphics away. Reload to carry on.')));
}
// a tap on the ball puts the ant there
function land(e) {
  const c = $('gl'), r = c.getBoundingClientRect(), V = view(r.width, r.height), x = ((e.clientX - r.left) / r.width * 2 - 1) * V.A / V.f, y = (1 - (e.clientY - r.top) / r.height * 2) / V.f, d = unit(add(add(V.ahead, V.x, x), V.y, y)), cut = cutOf(), R = size() + 1, b = dot(V.eye, d), q = b * b - dot(V.eye, V.eye) + R * R; if (q < 0) return; const from = Math.max(0, -b - Math.sqrt(q)), p = add(V.eye, d, from);
  const hit = ray(p, d, 2 * R, ball.upto[shown()], -1, cut === null ? null : (h) => dot(h, cam.Z) < cut); if (hit.who < 0) return; const n = ball.normal.subarray(3 * hit.who, 3 * hit.who + 3); drop(hit.who, add(p, d, hit.s), dot(n, d) < 0 ? 1 : -1, V.y); tab('ant');
}
