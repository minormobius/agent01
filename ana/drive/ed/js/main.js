// DRIVERS ED⁴: the page. Design (the car cut by your slice, its footprint and steering geometry) and drive (lessons
// through gates on an open lot, by the sphere of orientation). The maths is car4.js; this draws it on a 2D canvas.
import * as C from './car4.js';

const $ = (id) => document.getElementById(id);
const S = {
  mode: 'design', layout: 'two', wheel: 'drum', car: null, phi: 0, w0: 0, xray: false, show: false, paused: false,
  lesson: 0, gates: [], gi: 0, t: 0, running: false, done: new Set(), trail: [], sphere: 'wind',
  orbit: { az: -2.35, el: 0.32, d: 9.5 }, globe: { az: 0.55, el: 0.38 }, foot: { az: -2.2, el: 0.5 },
  keys: {}, stick: [0, 0], held: false, goP: false, brakeP: false, last: 0, demoT: 0,
};
const view = $('view'), vx = view.getContext('2d'), map = $('map'), mx = map.getContext('2d'), stick = $('stick'), sx = stick.getContext('2d');
const TEAL = '#38f2e0', ROSE = '#ff66b8', GOLD = '#ffd27a';
let W = 0, H = 0, DPR = 1;

function fit() {
  DPR = Math.min(2, devicePixelRatio || 1);
  for (const c of [view, map, stick]) { const r = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(r.width * DPR)); c.height = Math.max(1, Math.round(r.height * DPR)); }
  W = view.width; H = view.height;
}
addEventListener('resize', fit);

// ---- setup ---------------------------------------------------------------------------------------------------------
const layoutS = $('layoutS');
for (const [k, L] of Object.entries(C.LAYOUTS)) { const o = document.createElement('option'); o.value = k; o.textContent = L.name; layoutS.append(o); }
function newCar() { S.car = C.makeCar(S.layout, S.wheel); S.trail = [[...S.car.h]]; }
function setLesson(i) {
  S.lesson = i; newCar(); S.gates = C.gatesOf(C.LESSONS[i], 1 + Math.floor(Math.random() * 1e6)); S.gi = 0; S.t = 0; S.running = false;
  $('brief').textContent = C.LESSONS[i].brief; caption();
  [...$('lessons').children].forEach((b, j) => { b.classList.toggle('on', j === i); b.classList.toggle('done', S.done.has(j)); });
}
C.LESSONS.forEach((L, i) => { const b = document.createElement('button'); b.textContent = L.name; b.onclick = () => setLesson(i); $('lessons').append(b); });
function setMode(m) {
  S.mode = m; $('body').classList.toggle('design', m === 'design');
  $('designB').classList.toggle('on', m === 'design'); $('driveB').classList.toggle('on', m === 'drive');
  $('lessonsS').hidden = m !== 'drive'; $('title').textContent = m === 'design' ? 'THE CAR' : 'DRIVING';
  S.show = false; $('showB').classList.remove('on');
  if (m === 'drive') setLesson(S.lesson); else newCar();
  caption();
}
function caption() {
  $('cap').innerHTML = S.mode === 'design'
    ? `Design a car for a 4D world. You see the slice through it that holds forward, up and your <b>lateral</b>; swing it, or slide it <b style="color:var(--ana)">ana</b>, and the wheels you see change. The stick steers the wheels; the sphere's place shows the car's footprint on the 3D ground.`
    : `<b>${C.LESSONS[S.lesson].name}</b>: ${C.LESSONS[S.lesson].brief}`;
  $('mapL').textContent = S.mode === 'design' ? 'footprint · drag to turn' : S.sphere === 'wind' ? 'windscreen · tap for globe' : 'globe · drag to turn, tap for windscreen';
}
const toast = (msg) => { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 3200); };

$('designB').onclick = () => setMode('design');
$('driveB').onclick = () => setMode('drive');
layoutS.onchange = () => { S.layout = layoutS.value; S.mode === 'drive' ? setLesson(S.lesson) : newCar(); };
$('drumB').onclick = () => { S.wheel = 'drum'; $('drumB').classList.add('on'); $('discB').classList.remove('on'); S.mode === 'drive' ? setLesson(S.lesson) : newCar(); };
$('discB').onclick = () => { S.wheel = 'disc'; $('discB').classList.add('on'); $('drumB').classList.remove('on'); S.mode === 'drive' ? setLesson(S.lesson) : newCar(); };
$('xrayB').onclick = () => { S.xray = !S.xray; $('xrayB').classList.toggle('on', S.xray); };
$('showB').onclick = () => { S.show = !S.show; $('showB').classList.toggle('on', S.show); if (S.show && S.mode === 'drive' && S.gi >= S.gates.length) setLesson(S.lesson); };
$('phiR').oninput = () => { S.phi = (+$('phiR').value * Math.PI) / 180; };
$('w0R').oninput = () => { S.w0 = +$('w0R').value; };
const swing = (d) => { S.phi = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, S.phi + d)); $('phiR').value = Math.round((S.phi * 180) / Math.PI); };
$('swL').onclick = () => swing(-Math.PI / 12); $('swR').onclick = () => swing(Math.PI / 12);
$('sqB').onclick = () => { S.phi = 0; S.w0 = 0; $('phiR').value = 0; $('w0R').value = 0; };
for (const [id, k] of [['goP', 'goP'], ['brakeP', 'brakeP']]) {
  const b = $(id); b.onpointerdown = (e) => { S[k] = true; b.setPointerCapture(e.pointerId); }; b.onpointerup = b.onpointercancel = () => { S[k] = false; };
}
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
  S.keys[e.key.toLowerCase()] = true;
  const k = e.key.toLowerCase();
  if (k === 'q') swing(-Math.PI / 24); if (k === 'e') swing(Math.PI / 24); if (k === 'x') $('sqB').onclick();
  if (k === 'g') toggleSphere(); if (k === 'p') S.paused = !S.paused;
  if (k.startsWith('arrow') || k === ' ') e.preventDefault();
});
addEventListener('keyup', (e) => { S.keys[e.key.toLowerCase()] = false; });

// the stick: drag it, it springs back
stick.onpointerdown = (e) => { S.held = true; stick.classList.add('live'); stick.setPointerCapture(e.pointerId); stickAt(e); };
stick.onpointermove = (e) => { if (S.held) stickAt(e); };
stick.onpointerup = stick.onpointercancel = () => { S.held = false; stick.classList.remove('live'); };
function stickAt(e) {
  const r = stick.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 2 - 1, y = -(((e.clientY - r.top) / r.height) * 2 - 1), m = Math.hypot(x, y) / 0.8;
  S.stick = m > 1 ? [x / 0.8 / m, y / 0.8 / m] : [x / 0.8, y / 0.8];
}
// orbit (design) and the globe / footprint drag
function dragger(el, get, tap) {
  let p = null, moved = 0;
  el.addEventListener('pointerdown', (e) => { p = [e.clientX, e.clientY]; moved = 0; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (!p) return; const o = get(); if (!o) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); p = [e.clientX, e.clientY];
    o.az -= dx * 0.01; o.el = Math.max(-1.45, Math.min(1.45, o.el + dy * 0.01));
  });
  el.addEventListener('pointerup', () => { if (p && moved < 6 && tap) tap(); p = null; });
  el.addEventListener('wheel', (e) => { const o = get(); if (o && o.d) { o.d = Math.max(4, Math.min(30, o.d * (1 + e.deltaY * 0.001))); e.preventDefault(); } }, { passive: false });
}
dragger(view, () => (S.mode === 'design' ? S.orbit : null));
dragger(map, () => (S.mode === 'design' ? S.foot : S.sphere === 'globe' ? S.globe : null), () => { if (S.mode === 'drive') toggleSphere(); });
function toggleSphere() { S.sphere = S.sphere === 'wind' ? 'globe' : 'wind'; caption(); }

// ---- the 3D view (slice coordinates: s forward, t lateral, u up; the car at the origin) -----------------------------
let cam = null;
function camera() {
  let eye, tgt;
  if (S.mode === 'design') {
    const o = S.orbit; tgt = [0, 0, 0.8];
    eye = [o.d * Math.cos(o.el) * Math.cos(o.az), o.d * Math.cos(o.el) * Math.sin(o.az), 0.8 + o.d * Math.sin(o.el)];
  } else { eye = [-9.5, 0, 3.6]; tgt = [6, 0, 1.1]; }
  const cf = C.unit(C.sub(tgt, eye)), cr = C.unit(C.cross(cf, [0, 0, 1])), cu = C.cross(cr, cf);
  cam = { eye, cf, cr, cu, f: H * 0.95 };
}
function proj(p) {
  const d = C.sub(p, cam.eye), z = C.dot(d, cam.cf);
  return [W / 2 + (C.dot(d, cam.cr) / z) * cam.f, H * 0.52 - (C.dot(d, cam.cu) / z) * cam.f, z];
}
const LIGHT = C.unit([-0.35, 0.45, 0.82]);
const rgb = (c, k) => `rgb(${c.map((x) => Math.round(Math.max(0, Math.min(1, x * k)) * 255)).join(',')})`;
const LOOK = { body: [0.98, 0.74, 0.2], cabin: [0.2, 0.27, 0.35], hub: [0.6, 0.61, 0.63], tread: [0.13, 0.13, 0.14], tread2: [0.24, 0.24, 0.25] };

function frameW() {   // the slice in the world: lateral l, its normal n, and the plane's origin
  const c = S.car, l = C.add(C.mul(c.r, Math.cos(S.phi)), C.mul(c.a, Math.sin(S.phi))), n = C.add(C.mul(c.r, -Math.sin(S.phi)), C.mul(c.a, Math.cos(S.phi)));
  return { l, n, o: C.add(c.p, C.mul(n, S.w0)) };
}
function drawScene() {
  camera();
  // sky and ground
  const hz = proj(C.add(cam.eye, C.mul(C.unit([cam.cf[0], cam.cf[1], 0]), 1e5)))[1];
  const sky = vx.createLinearGradient(0, 0, 0, Math.max(1, hz)); sky.addColorStop(0, '#2a3c5c'); sky.addColorStop(1, '#9fb4c8');
  vx.fillStyle = sky; vx.fillRect(0, 0, W, H);
  const gr = vx.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, '#5d6152'); gr.addColorStop(1, '#3b3f35');
  vx.fillStyle = gr; vx.fillRect(0, Math.max(0, hz), W, H);
  const F = frameW(), c = S.car;
  if (S.mode === 'design') groundGrid(1, 12, () => [0, 0]);
  else lotGrid(F);
  const polys = [];
  // the gates: 4D posts (a ball of ground × a height), cut by the slice
  if (S.mode === 'drive') S.gates.forEach((g, i) => {
    if (i < S.gi) return;
    const d = C.sub(g, F.o), off = C.dot(d, F.n); if (Math.abs(off) >= C.GATE_R) return;
    const rr = Math.sqrt(C.GATE_R ** 2 - off ** 2), cs = C.dot(d, c.h), ct = C.dot(d, F.l), N = 20, hgt = i === S.gi ? 6 : 4;
    const col = i === S.gi ? [1, 0.82, 0.4] : [0.85, 0.85, 0.88];
    for (let k = 0; k < N; k++) {
      const a0 = (k / N) * 2 * Math.PI, a1 = ((k + 1) / N) * 2 * Math.PI;
      const p0 = [cs + rr * Math.cos(a0), ct + rr * Math.sin(a0)], p1 = [cs + rr * Math.cos(a1), ct + rr * Math.sin(a1)];
      const am = (a0 + a1) / 2, nn = [Math.cos(am), Math.sin(am), 0];
      polys.push({ pts: [[...p0, 0], [...p1, 0], [...p1, hgt], [...p0, hgt]], n: nn, col, alpha: 0.55, glow: i === S.gi });
    }
  });
  // the car
  const parts = C.carParts(c, c.steer), cutP = C.cut(parts, S.phi, S.w0);
  // its shadow: the cut's outline dropped to the ground
  const sh = hull2(cutP.flatMap((p) => p.pts.map((q) => [q[0] + q[2] * 0.25, q[1] - q[2] * 0.2])));
  if (sh.length > 2) { vx.fillStyle = 'rgba(0,0,0,0.28)'; poly2(sh.map((q) => proj([q[0], q[1], 0.01]))); vx.fill(); }
  for (const p of cutP) {
    const col = p.look === 'wheel' ? (p.tread < 0 ? LOOK.hub : p.tread % 2 ? LOOK.tread : LOOK.tread2) : LOOK[p.look];
    polys.push({ pts: p.pts, n: p.n, col, alpha: 1 });
  }
  // painter's order, back faces dropped (every part is convex)
  const L = [];
  for (const p of polys) {
    const m = C.mul(p.pts.reduce(C.add), 1 / p.pts.length);
    if (C.dot(p.n, C.sub(m, cam.eye)) > 0 && p.alpha === 1) continue;
    const P = p.pts.map(proj); if (P.some((q) => q[2] < 0.25)) continue;
    L.push({ P, z: C.norm(C.sub(m, cam.eye)), k: 0.42 + 0.62 * Math.max(0, C.dot(p.n, LIGHT)), ...p });
  }
  L.sort((a, b) => b.z - a.z);
  for (const p of L) {
    vx.globalAlpha = p.alpha; vx.fillStyle = rgb(p.col, p.k * (p.glow ? 1.15 : 1)); poly2(p.P); vx.fill();
    if (p.alpha === 1) { vx.strokeStyle = 'rgba(0,0,0,0.25)'; vx.lineWidth = DPR * 0.6; vx.stroke(); }
  }
  vx.globalAlpha = 1;
  if (S.xray) xray(parts);
  if (S.mode === 'drive') gateMarker(F);
  if (S.mode === 'design') sliceLabels();
}
function poly2(P) { vx.beginPath(); P.forEach((q, i) => (i ? vx.lineTo(q[0], q[1]) : vx.moveTo(q[0], q[1]))); vx.closePath(); }
function hull2(pts) {
  if (pts.length < 3) return pts; pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function line3(a, b, style, w = 1) {
  const A = proj(a), B = proj(b); if (A[2] < 0.25 || B[2] < 0.25) return;
  vx.strokeStyle = style; vx.lineWidth = w * DPR; vx.beginPath(); vx.moveTo(A[0], A[1]); vx.lineTo(B[0], B[1]); vx.stroke();
}
function groundGrid(step, R) {
  for (let k = -R; k <= R; k++) {
    const a = k % 5 === 0 ? 0.32 : 0.14;
    line3([k * step, -R * step, 0], [k * step, R * step, 0], `rgba(255,255,255,${a})`);
    line3([-R * step, k * step, 0], [R * step, k * step, 0], `rgba(255,255,255,${a})`);
  }
}
// the lot: the three families of 10 m sheets of the 3D ground, where they cross your slice
function lotGrid(F) {
  const c = S.car, R = 150, cols = ['255,210,122', '233,228,218', '56,242,224'];
  for (let i = 0; i < 3; i++) {
    const a = c.h[i], b = F.l[i], m = Math.hypot(a, b); if (m < 0.08) continue;
    const k0 = Math.ceil((F.o[i] - R * m) / 10), k1 = Math.floor((F.o[i] + R * m) / 10);
    for (let k = k0; k <= k1; k++) {
      const q = (10 * k - F.o[i]) / (m * m), base = [a * q, b * q], dir = [-b / m, a / m], dist = Math.abs(q * m);
      const big = k % 5 === 0;
      vx.strokeStyle = `rgba(${cols[i]},${(big ? 0.5 : 0.22) * Math.max(0.15, 1 - dist / R)})`; vx.lineWidth = (big ? 1.6 : 1) * DPR;
      vx.beginPath(); let pen = false;
      for (let s = -R; s <= R; s += 5) {
        const P = proj([base[0] + dir[0] * s, base[1] + dir[1] * s, 0]);
        if (P[2] < 0.5) { pen = false; continue; }
        pen ? vx.lineTo(P[0], P[1]) : vx.moveTo(P[0], P[1]); pen = true;
      }
      vx.stroke();
    }
  }
}
// x-ray: every wheel's disc at its own centre, dropped straight into the slice (dashed where the slice misses it)
function xray(parts) {
  const c = Math.cos(S.phi), s = Math.sin(S.phi);
  vx.setLineDash([4 * DPR, 4 * DPR]);
  for (const w of C.wheelHeadings(S.car, S.car.steer)) {
    const off = -w.p[1] * s + w.p[2] * c - S.w0, col = off > 0.02 ? TEAL : off < -0.02 ? ROSE : GOLD;
    const P = []; for (let k = 0; k <= 24; k++) { const t = (k / 24) * 2 * Math.PI; P.push(proj([w.p[0] + C.RHO * Math.cos(t) * w.head[0], w.p[1] * c + w.p[2] * s + C.RHO * Math.cos(t) * (w.head[1] * c + w.head[2] * s), C.RHO + C.RHO * Math.sin(t)])); }
    if (P.some((q) => q[2] < 0.25)) continue;
    vx.strokeStyle = col; vx.lineWidth = 1.2 * DPR; vx.beginPath(); P.forEach((q, i) => (i ? vx.lineTo(q[0], q[1]) : vx.moveTo(q[0], q[1]))); vx.stroke();
    if (S.mode !== 'design') continue;
    const m = proj([w.p[0], w.p[1] * c + w.p[2] * s, 2 * C.RHO + 0.25]); m[1] += off > 0.02 ? -8 * DPR : off < -0.02 ? 6 * DPR : 0;
    vx.fillStyle = col; vx.font = `${10 * DPR}px ui-monospace, monospace`; vx.textAlign = 'center';
    vx.fillText(Math.abs(off) < 0.02 ? 'in the slice' : `${Math.abs(off).toFixed(2)} m ${off > 0 ? 'ana' : 'kata'}`, m[0], m[1]);
  }
  vx.setLineDash([]); vx.textAlign = 'left';
  void parts;
}
function sliceLabels() {
  const tag = (p, txt, col) => { const P = proj(p); if (P[2] < 0.25) return; vx.fillStyle = col; vx.font = `${11 * DPR}px ui-monospace, monospace`; vx.fillText(txt, P[0], P[1]); };
  line3([0, 0, 0.02], [3.2, 0, 0.02], 'rgba(255,210,122,0.9)', 2); tag([3.3, 0, 0.05], 'forward', GOLD);
  line3([0, 0, 0.02], [0, 2.2, 0.02], 'rgba(233,228,218,0.9)', 2);
  const lat = Math.abs(S.phi) < 0.01 ? 'right' : Math.abs(S.phi - Math.PI / 2) < 0.01 ? 'ana' : `right ${Math.round(90 - (S.phi * 180) / Math.PI)}° ${S.phi >= 0 ? 'ana' : 'kata'}`;
  tag([0, 2.35, 0.05], lat, '#e9e4da');
}
function gateMarker(F) {
  const g = S.gates[S.gi]; if (!g) return;
  const d = C.sub(g, F.o), off = C.dot(d, F.n), s = C.dot(d, S.car.h), t = C.dot(d, F.l);
  const a = proj([s, t, 0]), b = proj([s, t, 7]); if (a[2] < 0.5) return;
  const col = Math.abs(off) < C.GATE_R ? GOLD : off > 0 ? TEAL : ROSE;
  vx.setLineDash([5 * DPR, 4 * DPR]); vx.strokeStyle = col; vx.lineWidth = 1.5 * DPR; vx.beginPath(); vx.moveTo(a[0], a[1]); vx.lineTo(b[0], b[1]); vx.stroke(); vx.setLineDash([]);
  vx.fillStyle = col; vx.font = `600 ${11 * DPR}px ui-monospace, monospace`; vx.textAlign = 'center';
  vx.fillText(`gate ${S.gi + 1} · ${Math.round(C.norm(d))} m${Math.abs(off) >= C.GATE_R ? ` · ${Math.round(Math.abs(off))} m ${off > 0 ? 'ana' : 'kata'}` : ''}`, b[0], b[1] - 4 * DPR);
  vx.textAlign = 'left';
}

// ---- the sphere of orientation, and the footprint -------------------------------------------------------------------
function drawMap() {
  const w = map.width, h = map.height, cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 12 * DPR;
  mx.clearRect(0, 0, w, h);
  mx.font = `${9.5 * DPR}px ui-monospace, monospace`; mx.textAlign = 'center';
  if (S.mode === 'design') return footprint(cx, cy, R);
  const c = S.car;
  if (S.sphere === 'wind') {
    // the driver's whole sky: heading at the centre, right to the right, ana up, the rim directly behind
    const at = (d) => { const m = C.norm(d) || 1, f = C.dot(d, c.h) / m, x = C.dot(d, c.r) / m, y = C.dot(d, c.a) / m, off = Math.acos(Math.max(-1, Math.min(1, f))), r = (off / Math.PI) * R, k = Math.hypot(x, y) || 1; return [cx + (r * x) / k, cy - (r * y) / k, off]; };
    mx.strokeStyle = 'rgba(255,255,255,0.14)'; mx.lineWidth = DPR;
    for (const q of [0.25, 0.5, 0.75, 1]) { mx.beginPath(); mx.arc(cx, cy, R * q, 0, 7); mx.stroke(); }
    mx.beginPath(); mx.moveTo(cx - R, cy); mx.lineTo(cx + R, cy); mx.moveTo(cx, cy - R); mx.lineTo(cx, cy + R); mx.stroke();
    mx.fillStyle = 'rgba(233,228,218,0.5)'; mx.fillText('right', cx + R * 0.5, cy - 3 * DPR); mx.fillText('left', cx - R * 0.5, cy - 3 * DPR);
    mx.fillStyle = TEAL; mx.fillText('ana', cx + 12 * DPR, cy - R * 0.5); mx.fillStyle = ROSE; mx.fillText('kata', cx + 14 * DPR, cy + R * 0.5);
    mx.fillStyle = 'rgba(233,228,218,0.4)'; mx.fillText('behind', cx, cy + R + 9 * DPR);
    // the trail of headings
    mx.strokeStyle = 'rgba(255,210,122,0.45)'; mx.beginPath(); let prev = null;
    for (const d of S.trail) { const p = at(d); if (prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) < R * 0.5) mx.lineTo(p[0], p[1]); else mx.moveTo(p[0], p[1]); prev = p; }
    mx.stroke();
    axesDots(at);
    S.gates.forEach((g, i) => { if (i < S.gi) return; const p = at(C.sub(g, c.p)); dot(p[0], p[1], i === S.gi ? 6 : 3, i === S.gi ? GOLD : 'rgba(233,228,218,0.6)'); });
    // the stick, and where it is turning you
    const st = c.steer, m = Math.hypot(st[0], st[1]);
    if (m > 0.02) { mx.strokeStyle = GOLD; mx.lineWidth = 2 * DPR; mx.beginPath(); mx.moveTo(cx, cy); mx.lineTo(cx + st[0] * R * 0.3, cy - st[1] * R * 0.3); mx.stroke(); }
    dot(cx, cy, 4, '#fff');
  } else {
    const g = S.globe, V = [Math.cos(g.el) * Math.cos(g.az), Math.cos(g.el) * Math.sin(g.az), Math.sin(g.el)];
    const SR = C.unit(C.cross(V, [0, 0, 1])), SU = C.cross(SR, V);
    const at = (d) => { const u = C.unit(d); return [cx + C.dot(u, SR) * R, cy - C.dot(u, SU) * R, C.dot(u, V)]; };
    mx.fillStyle = 'rgba(255,255,255,0.04)'; mx.beginPath(); mx.arc(cx, cy, R, 0, 7); mx.fill();
    mx.strokeStyle = 'rgba(255,255,255,0.18)'; mx.lineWidth = DPR; mx.beginPath(); mx.arc(cx, cy, R, 0, 7); mx.stroke();
    for (const [e1, e2] of [[[1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1]]]) {
      for (const front of [false, true]) {
        mx.strokeStyle = front ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.08)'; mx.beginPath(); let pen = false;
        for (let k = 0; k <= 96; k++) { const t = (k / 96) * 2 * Math.PI, p = at(C.add(C.mul(e1, Math.cos(t)), C.mul(e2, Math.sin(t)))); if (p[2] >= 0 === front) { pen ? mx.lineTo(p[0], p[1]) : mx.moveTo(p[0], p[1]); pen = true; } else pen = false; }
        mx.stroke();
      }
    }
    mx.strokeStyle = 'rgba(255,210,122,0.75)'; mx.lineWidth = 1.5 * DPR; mx.beginPath();
    S.trail.forEach((d, i) => { const p = at(d); mx.globalAlpha = p[2] >= 0 ? 1 : 0.3; i ? mx.lineTo(p[0], p[1]) : mx.moveTo(p[0], p[1]); }); mx.stroke(); mx.globalAlpha = 1;
    axesDots(at);
    const gg = S.gates[S.gi]; if (gg) { const p = at(C.sub(gg, c.p)); dot(p[0], p[1], p[2] >= 0 ? 5 : 3, p[2] >= 0 ? GOLD : 'rgba(255,210,122,0.4)'); }
    const ph = at(c.h), tip = (v, col) => { const q = at(C.add(c.h, C.mul(v, 0.35))); mx.strokeStyle = col; mx.lineWidth = 2 * DPR; mx.beginPath(); mx.moveTo(ph[0], ph[1]); mx.lineTo(q[0], q[1]); mx.stroke(); };
    tip(c.r, '#fff'); tip(c.a, TEAL); dot(ph[0], ph[1], 5, ph[2] >= 0 ? '#fff' : 'rgba(255,255,255,0.4)');
  }
}
function dot(x, y, r, col) { mx.fillStyle = col; mx.beginPath(); mx.arc(x, y, r * DPR, 0, 7); mx.fill(); }
function axesDots(at) {
  for (const [v, name] of [[[1, 0, 0], '+x'], [[-1, 0, 0], '−x'], [[0, 1, 0], '+y'], [[0, -1, 0], '−y'], [[0, 0, 1], '+z'], [[0, 0, -1], '−z']]) {
    const p = at(v); if (p[2] < 0 && S.sphere === 'globe') continue;
    mx.fillStyle = 'rgba(233,228,218,0.55)'; mx.fillText(name, p[0], p[1] + 3 * DPR);
  }
}
// the footprint: the contacts on the 3D ground (car frame), the hull they span, the point under the centre of mass,
// the turn's axis, each wheel's heading (gold) against the one it should have (teal)
function footprint(cx, cy, R) {
  const o = S.foot, V = [Math.cos(o.el) * Math.cos(o.az), Math.cos(o.el) * Math.sin(o.az), Math.sin(o.el)];
  const SR = C.unit(C.cross(V, [0, 0, 1])), SU = C.cross(SR, V), k = R / 2.8;
  const at = (p) => [cx + C.dot(p, SR) * k, cy - C.dot(p, SU) * k];
  const st = stability(), car = S.car;
  mx.lineWidth = DPR;
  for (const [ax, col, name] of [[[1, 0, 0], GOLD, 'fwd'], [[0, 1, 0], '#e9e4da', 'right'], [[0, 0, 1], TEAL, 'ana']]) {
    const a = at(C.mul(ax, -2.6)), b = at(C.mul(ax, 2.6)); mx.strokeStyle = col; mx.globalAlpha = 0.35; mx.beginPath(); mx.moveTo(a[0], a[1]); mx.lineTo(b[0], b[1]); mx.stroke(); mx.globalAlpha = 1;
    mx.fillStyle = col; mx.fillText(name, b[0], b[1]);
  }
  mx.strokeStyle = st.tip > 0.14 ? 'rgba(56,242,224,0.55)' : 'rgba(255,106,74,0.7)';
  for (const [a, b] of hullEdges(st)) { const P = at(a), Q = at(b); mx.beginPath(); mx.moveTo(P[0], P[1]); mx.lineTo(Q[0], Q[1]); mx.stroke(); }
  for (const p of st.points) { const q = at(p); dot(q[0], q[1], 2.2, '#e9e4da'); }
  const ax = C.turnAxis(car);
  if (ax && Math.abs(ax.R) < 40) { const a = at(C.add(ax.c, C.mul(ax.w, -3))), b = at(C.add(ax.c, C.mul(ax.w, 3))); mx.strokeStyle = ROSE; mx.lineWidth = 2 * DPR; mx.beginPath(); mx.moveTo(a[0], a[1]); mx.lineTo(b[0], b[1]); mx.stroke(); mx.fillStyle = ROSE; mx.fillText('turn axis', b[0], b[1] - 4 * DPR); }
  for (const w of C.wheelHeadings(car)) {
    const p = at(w.p), q = at(C.add(w.p, C.mul(w.head, 0.9))), r = at(C.add(w.p, C.mul(w.ideal, 0.9)));
    mx.lineWidth = 2 * DPR; mx.strokeStyle = TEAL; mx.beginPath(); mx.moveTo(p[0], p[1]); mx.lineTo(r[0], r[1]); mx.stroke();
    mx.strokeStyle = GOLD; mx.beginPath(); mx.moveTo(p[0], p[1]); mx.lineTo(q[0], q[1]); mx.stroke();
  }
  const o0 = at([0, 0, 0]); dot(o0[0], o0[1], 3.5, st.tip > 0.14 ? TEAL : '#ff6a4a');
}
// the hull's true edges: those where two faces of different planes meet (coplanar triangles share only diagonals)
function hullEdges(st) {
  if (st.edges) return st.edges;
  const E = new Map(), key = (p) => p.map((x) => x.toFixed(4)).join();
  for (const f of st.faces) {
    const n = C.unit(C.cross(C.sub(f[1], f[0]), C.sub(f[2], f[0])));
    for (const [a, b] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]]) {
      const k = [key(a), key(b)].sort().join('|'); if (!E.has(k)) E.set(k, { a, b, ns: [] }); E.get(k).ns.push(n);
    }
  }
  return (st.edges = [...E.values()].filter((e) => e.ns.some((n) => e.ns.some((m) => Math.abs(C.dot(n, m)) < 0.999))).map((e) => [e.a, e.b]));
}
let stabCache = null;
function stability() { const key = S.layout + S.wheel + S.car.steer.join(); if (!stabCache || stabCache.key !== key) stabCache = { key, v: C.stability(S.car, S.car.steer) }; return stabCache.v; }

function drawStick() {
  const w = stick.width, h = stick.height, cx = w / 2, cy = h / 2, R = w * 0.4;
  sx.clearRect(0, 0, w, h);
  sx.strokeStyle = 'rgba(255,255,255,0.18)'; sx.lineWidth = DPR; sx.beginPath(); sx.moveTo(cx - R, cy); sx.lineTo(cx + R, cy); sx.moveTo(cx, cy - R); sx.lineTo(cx, cy + R); sx.stroke();
  sx.font = `${9 * DPR}px ui-monospace, monospace`; sx.textAlign = 'center';
  sx.fillStyle = TEAL; sx.fillText('ana', cx, cy - R - 2 * DPR + 10 * DPR); sx.fillStyle = ROSE; sx.fillText('kata', cx, cy + R - 2 * DPR);
  sx.fillStyle = 'rgba(233,228,218,0.6)'; sx.fillText('L', cx - R + 6 * DPR, cy - 3 * DPR); sx.fillText('R', cx + R - 6 * DPR, cy - 3 * DPR);
  const st = S.car.steer;
  sx.fillStyle = 'rgba(255,255,255,0.4)'; sx.beginPath(); sx.arc(cx + st[0] * R, cy - st[1] * R, 14 * DPR, 0, 7); sx.fill();
}

// ---- facts ---------------------------------------------------------------------------------------------------------
const deg = (x) => `${Math.round((x * 180) / Math.PI)}°`;
const vecWords = (v) => { const n = ['x', 'y', 'z']; return v.map((x, i) => (Math.abs(x) < 0.05 ? '' : `${x > 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}${n[i]}`)).filter(Boolean).join(' ') || '0'; };
function steerWords(st) {
  const m = Math.hypot(st[0], st[1]); if (m < 0.02) return 'straight';
  const a = Math.atan2(st[1], st[0]), names = ['right', 'right + ana', 'ana', 'left + ana', 'left', 'left + kata', 'kata', 'right + kata'];
  return `${deg(Math.min(1, m) * C.LOCK)} toward ${names[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]}`;
}
function facts() {
  const c = S.car, L = C.LAYOUTS[S.layout], g = C.geometry(c), st = stability(), rows = [];
  const inSlice = new Set(C.cut(C.carParts(c, c.steer), S.phi, S.w0).filter((p) => p.look === 'wheel').map((p) => p.part)).size;
  if (S.mode === 'design') {
    const wh = C.wheelHeadings(c, Math.hypot(...c.steer) > 0.02 ? c.steer : [1, 0]), worst = Math.max(...wh.map((w) => w.err));
    rows.push(['car', `${L.name}: ${L.note}`], ['wheels', `${L.wheels.length} ${S.wheel === 'drum' ? 'drums (a disc × a square: the axle is a plate)' : 'thin discs'}`],
      ['stands?', `<span class="${st.tip > 0.26 ? 'ok' : st.tip > 0.14 ? 'near' : 'bad'}">${st.verdict}</span>`],
      ['tips at', `${deg(st.tip)} of lean (${st.margin.toFixed(2)} m from the point under its weight to the edge of its footprint)`],
      ['contacts', `${st.points.length} corners; a footprint ${st.faces.length ? 'with volume' : 'with none'}`],
      ['wheelbase', `${g.base.toFixed(2)} m, fixed wheels in the plate x = ${g.x0.toFixed(2)}${g.scrubs ? ' (not one plate: they scrub)' : ''}`],
      ['tightest turn', `${g.rmin.toFixed(1)} m round, any way at all`],
      ['steer', steerWords(c.steer)],
      ['scrub', `${deg(worst)} worst wheel ${Math.hypot(...c.steer) > 0.02 ? 'now' : 'at full right lock'}: steering every wheel the same misses Ackermann where wheels spread across the turn, not along its axis`],
      ['in the slice', `${inSlice} of ${L.wheels.length} wheels`]);
  } else {
    const tw = C.twist(c), les = C.LESSONS[S.lesson];
    rows.push(['lesson', les.name], ['gate', `${Math.min(S.gi + 1, S.gates.length)} of ${S.gates.length}`], ['time', `${S.t.toFixed(1)} s`],
      ['speed', `${Math.round(Math.abs(c.v) * 3.6)} km/h${c.v < -0.1 ? ' (reverse)' : ''}`], ['steer', steerWords(c.steer)],
      ['heading', vecWords(c.h)], ['your right', vecWords(c.r)], ['your ana', vecWords(c.a)],
      ['twist', Number.isNaN(tw) ? '— (facing straight back)' : `${deg(tw)} of right toward ana, since the start`],
      ['in the slice', `${inSlice} of ${L.wheels.length} wheels`]);
    if (st.tip <= 0.14) rows.push(['!', '<span class="bad">this car falls over at a nudge; it is a bicycle</span>']);
  }
  $('facts').innerHTML = rows.map(([a, b]) => `<i>${a}</i><span>${b}</span>`).join('');
  $('phiV').textContent = deg(S.phi); $('w0V').textContent = `${S.w0.toFixed(2)} m`;
}

// ---- the loop ------------------------------------------------------------------------------------------------------
function controls(dt) {
  const k = S.keys, c = S.car;
  let tx = (k.arrowright || k.d ? 1 : 0) - (k.arrowleft || k.a ? 1 : 0), ty = (k.arrowup ? 1 : 0) - (k.arrowdown ? 1 : 0);
  const m = Math.hypot(tx, ty); if (m > 1) { tx /= m; ty /= m; }
  if (S.held) { /* the stick sets it */ } else if (tx || ty) { S.stick = S.stick.map((v, i) => v + Math.max(-dt * 2.5, Math.min(dt * 2.5, [tx, ty][i] - v))); }
  else S.stick = S.stick.map((v) => v - Math.sign(v) * Math.min(Math.abs(v), dt * 3));
  let go = k.w || S.goP ? 1 : 0, brake = k.s || k[' '] || S.brakeP ? 1 : 0, steer = S.stick;
  if (S.show) {
    if (S.mode === 'design') { S.demoT += dt; steer = [Math.cos(S.demoT * 0.8) * 0.9, Math.sin(S.demoT * 0.8) * 0.9]; S.stick = steer; }
    else if (S.gates[S.gi]) { const u = C.pilot(c, S.gates[S.gi]); steer = u.steer; go = u.go; brake = u.brake; S.stick = steer; }
  }
  return { go, brake, steer };
}
function frame(now) {
  const dt = Math.min(0.05, (now - (S.last || now)) / 1000); S.last = now;
  if (!S.paused) {
    const u = controls(dt), c = S.car;
    if (S.mode === 'design') c.steer = u.steer;
    else {
      const falls = stability().tip <= 0.14;
      if (falls && u.go && !S.warned) { toast('two thin discs: it falls over. Pick drums, or more wheels'); S.warned = true; }
      if (u.go && !S.running && S.gi < S.gates.length) S.running = true;
      for (let i = 0; i < 4; i++) C.step(c, dt / 4, { go: falls ? 0 : u.go, brake: u.brake, steer: u.steer });
      if (S.running) S.t += dt;
      const lastT = S.trail[S.trail.length - 1]; if (C.dot(lastT, c.h) < 0.9995) { S.trail.push([...c.h]); if (S.trail.length > 2000) S.trail.shift(); }
      const g = S.gates[S.gi];
      if (g && C.norm(C.sub(c.p, g)) < C.PASS_R) {
        S.gi++;
        if (S.gi === S.gates.length) {
          S.running = false; S.done.add(S.lesson);
          [...$('lessons').children][S.lesson].classList.add('done');
          const tw = C.twist(c);
          toast(C.LESSONS[S.lesson].twist ? `done in ${S.t.toFixed(1)} s. You face the way you started, twisted ${deg(tw)} about it: your right points ${vecWords(c.r)}` : `done in ${S.t.toFixed(1)} s`);
          S.show = false; $('showB').classList.remove('on');
        } else toast(`gate ${S.gi} ✓`);
      }
    }
  }
  if (W !== Math.round(view.getBoundingClientRect().width * DPR)) fit();
  drawScene(); drawMap(); drawStick();
  if (!(now - (frame.f || 0) < 150)) { facts(); frame.f = now; }
  requestAnimationFrame(frame);
}
fit(); newCar(); setMode('design'); facts();
requestAnimationFrame(frame);
