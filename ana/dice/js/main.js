// DICE: the page. The city's ground drawn from up (east x, north y, ana z: ana is the screen's vertical), the chosen
// road's cross-section, the facts, and the two fronts run side by side.
import * as D from './dice.js';
import { PITCH } from './lanes.js';

const $ = (id) => document.getElementById(id);
const view = $('view'), vx = view.getContext('2d'), xs = $('xs'), xx = xs.getContext('2d');
const GOLD = '#ffd27a', ICE = '#6fe0ff', GREEN = '#3ee08f', RED = '#ff4a3a', BLOCK = '#3c4250', PARK = '#6c7280';
const S = { dim: 3, mode: 'signals', n: 4, B: 60, rate: 0.5, green: 18, webster: false, plan: true, speed: 4, paused: false, seed: 1, orbit: { az: -2.2, el: 0.55, d: 1 }, sel: 0, acc: 0, last: 0, C: null };
let W = 0, H = 0, DPR = 1;
function fit() { DPR = Math.min(2, devicePixelRatio || 1); for (const c of [view, xs]) { const r = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(r.width * DPR)); c.height = Math.max(1, Math.round(r.height * DPR)); } W = view.width; H = view.height; }
addEventListener('resize', fit);

function build() {
  S.C = D.makeCity({ dim: S.dim, K: 2, B: S.B, n: S.n, mode: S.mode, green: S.green, webster: S.webster, plan: S.plan, seed: S.seed });
  S.C.demand = S.rate * S.C.cars.length;
  S.sel = Math.min(S.sel, S.C.links.length - 1);
  S.ext = 2 * S.C.P + S.C.W;
  S.orbit.d = S.ext * (S.dim === 3 ? 2.7 : 1.9);
  if (S.dim === 2) S.orbit.el = Math.max(S.orbit.el, 0.9);
  cityNote();
}
function cityNote() {
  const C = S.C, cs = C.cs, lanesWay = cs.travel / (cs.travel > 1 ? 2 : 1);
  $('cityNote').textContent = S.dim === 3
    ? `Tubes ${C.W} m square: ${cs.n} × ${cs.n} cells, ${cs.park} parking rows round ${cs.travel} lane${cs.travel > 1 ? 's' : ''} (${cs.travel > 1 ? `${lanesWay} each way` : 'one way'}). ${C.nodes.length} junctions of up to six roads, ${C.links.length} blocks of street, ${C.cars.length} cars.`
    : `Streets ${C.W} m wide: ${cs.n} cells across, ${cs.park} parking rows beside ${cs.travel} lane${cs.travel > 1 ? 's' : ''}. ${C.nodes.length} junctions of up to four roads, ${C.links.length} blocks of street, ${C.cars.length} cars.`;
}
const seg = (ids, on) => ids.forEach((id) => $(id).classList.toggle('on', id === on));
$('d3B').onclick = () => { S.dim = 3; seg(['d3B', 'd2B'], 'd3B'); build(); };
$('d2B').onclick = () => { S.dim = 2; seg(['d3B', 'd2B'], 'd2B'); build(); };
$('sigB').onclick = () => { S.mode = 'signals'; seg(['sigB', 'resB'], 'sigB'); S.C.mode = 'signals'; };
$('resB').onclick = () => { S.mode = 'reserve'; seg(['sigB', 'resB'], 'resB'); S.C.mode = 'reserve'; };
for (const [id, v] of [['x1B', 1], ['x4B', 4], ['x16B', 16]]) $(id).onclick = () => { S.speed = v; seg(['x1B', 'x4B', 'x16B'], id); };
$('pauseB').onclick = () => { S.paused = !S.paused; $('pauseB').classList.toggle('on', S.paused); $('pauseB').textContent = S.paused ? 'play' : 'pause'; };
$('nR').oninput = () => { S.n = +$('nR').value; $('nV').textContent = S.n; build(); };
$('bR').oninput = () => { S.B = +$('bR').value; $('bV').textContent = `${S.B} m`; build(); };
$('rR').oninput = () => { S.rate = +$('rR').value; $('rV').textContent = `${S.rate} /car/h`; S.C.demand = S.rate * S.C.cars.length; };
$('gR').oninput = () => { S.green = +$('gR').value; $('gV').textContent = `${S.green} s`; S.C.green = S.green; if (!S.webster) S.C.signals.cycleGreen = Array(S.dim).fill(S.green); };
$('webB').onclick = () => { S.webster = !S.webster; $('webB').classList.toggle('on', S.webster); S.C.webster = S.webster; if (!S.webster) S.C.signals.cycleGreen = Array(S.dim).fill(S.green); };
$('planB').onclick = () => { S.plan = !S.plan; $('planB').classList.toggle('on', S.plan); build(); };
$('restartB').onclick = () => { S.seed++; build(); };
$('nextB').onclick = () => { S.sel = (S.sel + 1) % S.C.links.length; };
$('cap').onclick = () => $('cap').classList.toggle('min');
if (innerWidth < 560) $('cap').classList.add('min');

// orbit, zoom, pick
{
  let p = null, moved = 0, pinch = null; const ptrs = new Map();
  view.addEventListener('pointerdown', (e) => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); p = [e.clientX, e.clientY]; moved = 0; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) S.orbit.d = clampD(S.orbit.d * pinch / d); pinch = d; return; }
    if (!p) return; moved += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]);
    S.orbit.az -= (e.clientX - p[0]) * 0.008; S.orbit.el = Math.max(-1.45, Math.min(1.45, S.orbit.el + (e.clientY - p[1]) * 0.008)); p = [e.clientX, e.clientY];
  });
  const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (p && moved < 6) pick(e); p = null; };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', (e) => { S.orbit.d = clampD(S.orbit.d * (1 + e.deltaY * 0.001)); e.preventDefault(); }, { passive: false });
}
const clampD = (d) => Math.max(S.ext * 0.4, Math.min(S.ext * 5, d));
function pick(e) {
  const r = view.getBoundingClientRect(), x = (e.clientX - r.left) * DPR, y = (e.clientY - r.top) * DPR;
  let best = null;
  for (const L of S.C.links) { const P = proj(linkMid(L)); if (P[2] < 1) continue; const d = Math.hypot(P[0] - x, P[1] - y); if (!best || d < best.d) best = { d, id: L.id }; }
  if (best && best.d < 60 * DPR) S.sel = best.id;
}
function linkMid(L) { const C = S.C, p = []; for (let a = 0; a < C.dim; a++) p.push(a === L.axis ? L.idx[a] * C.P + C.W + C.B / 2 : L.idx[a] * C.P + C.W / 2); return to3(p); }
const to3 = (p) => [p[0], p[1], p[2] ?? 0];

// ---- the 3D view ----------------------------------------------------------------------------------------------------
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map((x) => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => mul(a, 1 / Math.hypot(...a));
let cam;
function camera() {
  const o = S.orbit, c = S.ext / 2, tgt = [c, c, S.dim === 3 ? c : 0];
  const eye = add(tgt, [o.d * Math.cos(o.el) * Math.cos(o.az), o.d * Math.cos(o.el) * Math.sin(o.az), o.d * Math.sin(o.el)]);
  const cf = unit(sub(tgt, eye)), cr = unit(cross(cf, [0, 0, 1])), cu = cross(cr, cf);
  cam = { eye, cf, cr, cu, f: Math.min(W, H) * 1.3 };
}
const proj = (p) => { const d = sub(p, cam.eye), z = dot(d, cam.cf); return [W / 2 + (dot(d, cam.cr) / z) * cam.f, H * 0.52 - (dot(d, cam.cu) / z) * cam.f, z]; };
const LIGHT = unit([0.3, -0.4, 0.85]);
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const css = (c, k = 1, a = 1) => `rgba(${c.map((x) => Math.min(255, Math.round(x * k))).join(',')},${a})`;
let items;
const depth = (p) => dot(sub(p, cam.eye), cam.cf);
const line = (a, b, col, w = 1, alpha = 1) => items.push({ z: (depth(a) + depth(b)) / 2, draw: () => { const A = proj(a), B = proj(b); if (A[2] < 1 || B[2] < 1) return; vx.globalAlpha = alpha; vx.strokeStyle = col; vx.lineWidth = w * DPR; vx.beginPath(); vx.moveTo(A[0], A[1]); vx.lineTo(B[0], B[1]); vx.stroke(); vx.globalAlpha = 1; } });
const dotAt = (p, r, col, alpha = 1) => items.push({ z: depth(p), draw: () => { const P = proj(p); if (P[2] < 1) return; const s = Math.max(1, (r / P[2]) * cam.f); vx.globalAlpha = alpha; vx.fillStyle = col; vx.fillRect(P[0] - s / 2, P[1] - s / 2, s, s); vx.globalAlpha = 1; } });
function box(lo, hi, col, alpha = 1, edge = true) {
  const c = rgb(col), V = []; for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) V.push([i ? hi[0] : lo[0], j ? hi[1] : lo[1], k ? hi[2] : lo[2]]);
  const F = [[0, 1, 3, 2, [-1, 0, 0]], [4, 6, 7, 5, [1, 0, 0]], [0, 4, 5, 1, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [0, 0, -1]], [1, 5, 7, 3, [0, 0, 1]]];
  for (const [a, b, cc, d, n] of F) {
    const m = mul(add(add(V[a], V[b]), add(V[cc], V[d])), 0.25);
    if (dot(n, sub(m, cam.eye)) > 0) continue;
    const k = 0.55 + 0.55 * Math.max(0, dot(n, LIGHT));
    items.push({ z: depth(m), draw: () => { const P = [V[a], V[b], V[cc], V[d]].map(proj); if (P.some((q) => q[2] < 1)) return; vx.fillStyle = css(c, k, alpha); vx.beginPath(); P.forEach((q, i) => (i ? vx.lineTo(q[0], q[1]) : vx.moveTo(q[0], q[1]))); vx.closePath(); vx.fill(); if (edge) { vx.strokeStyle = 'rgba(0,0,0,0.3)'; vx.lineWidth = 0.6 * DPR; vx.stroke(); } } });
  }
}
function wire(lo, hi, col, w = 1, alpha = 1) {
  const V = (i, j, k) => [i ? hi[0] : lo[0], j ? hi[1] : lo[1], k ? hi[2] : lo[2]];
  for (const [a, b] of [[[0, 0, 0], [1, 0, 0]], [[0, 1, 0], [1, 1, 0]], [[0, 0, 1], [1, 0, 1]], [[0, 1, 1], [1, 1, 1]], [[0, 0, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0]], [[0, 0, 1], [0, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[0, 0, 0], [0, 0, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]]]) line(V(...a), V(...b), col, w, alpha);
}
const flat = (lo, hi) => [to3(lo), to3(hi).map((v, i) => (i === 2 && S.dim === 2 ? 0.4 : v))];
const speedCol = (v) => { const f = Math.max(0, Math.min(1, v / D.IDM.v0)), a = rgb(RED), b = rgb(GOLD); return css(a.map((x, i) => x + (b[i] - x) * f)); };

function drawCity() {
  const C = S.C; items = [];
  // blocks
  for (const idx of cart(Array(C.dim).fill(C.K))) { const lo = idx.map((i) => i * C.P + C.W), hi = lo.map((v) => v + C.B); const [a, b] = flat(lo, hi); box(a, b, BLOCK, S.dim === 3 ? 0.42 : 1); }
  // the chosen road
  const L = C.links[S.sel];
  { const lo = [], hi = []; for (let a = 0; a < C.dim; a++) { lo.push(a === L.axis ? L.idx[a] * C.P + C.W : L.idx[a] * C.P); hi.push(a === L.axis ? L.idx[a] * C.P + C.W + C.B : L.idx[a] * C.P + C.W); } const [a, b] = flat(lo, hi); wire(a, b, GOLD, 1.6, 0.9); }
  // junctions: their boxes, the green axis, the voxels booked now
  const g = D.greenAxis(C);
  for (const nd of C.nodes) {
    const lo = nd.lo, hi = lo.map((v) => v + C.W), [a, b] = flat(lo, hi), c = mul(add(a, b), 0.5);
    wire(a, b, '#5a6070', 0.7, 0.6);
    if (C.mode === 'signals') for (let ax = 0; ax < C.dim; ax++) { const d = [0, 0, 0]; d[ax] = C.W * 0.62; line(sub(c, d), add(c, d), ax === g ? GREEN : RED, ax === g ? 2.4 : 1.2, ax === g ? 1 : 0.55); }
    else for (const [v, list] of nd.res) if (list.some((r) => r[0] <= C.t && r[1] >= C.t)) {
      const q = []; let x = v; for (let k = C.dim - 1; k >= 0; k--) { q[k] = x % C.n; x = Math.floor(x / C.n); }
      dotAt(to3(q.map((t, k) => lo[k] + (t + 0.5) * PITCH)), PITCH * 0.7, ICE, 0.35);
    }
  }
  // cars
  for (const car of C.cars) {
    const { p, axis } = D.carPos(C, car), P = to3(p);
    if (car.state === 'parked' || car.state === 'leaving') { dotAt(P, 1.8, PARK, 0.75); continue; }
    const h = [1.2, 1.2, S.dim === 3 ? 1.2 : 0.75]; h[axis >= 0 ? axis : 0] = 2.25;
    const lo = sub(P, h), hi = add(P, h); if (S.dim === 2) { lo[2] = 0; hi[2] = 1.5; }
    box(lo, hi, hexOf(speedCol(car.v)), 1, false);
  }
  // axes
  const o = [-C.W * 0.6, -C.W * 0.6, 0], len = C.P * 0.6;
  for (const [ax, name, col] of [[0, 'east', '#c8c2b6'], [1, 'north', '#c8c2b6'], [2, 'ana', '#38f2e0']].slice(0, S.dim === 3 ? 3 : 2)) { const d = [0, 0, 0]; d[ax] = len; line(o, add(o, d), col, 1.4); items.push({ z: -1e9, draw: () => { const P = proj(add(o, mul(d, 1.08))); vx.font = `${10.5 * DPR}px ui-monospace, monospace`; vx.fillStyle = col; vx.fillText(name, P[0], P[1]); } }); }
  vx.fillStyle = '#07080c'; vx.fillRect(0, 0, W, H);
  items.sort((a, b) => b.z - a.z); for (const it of items) it.draw();
}
const hexOf = (rgba) => { const m = rgba.match(/\d+/g).map(Number); return '#' + m.slice(0, 3).map((x) => x.toString(16).padStart(2, '0')).join(''); };
function cart(dims) { let out = [[]]; for (const d of dims) out = out.flatMap((p) => Array.from({ length: d }, (_, i) => [...p, i])); return out; }

// ---- the cross-section ----------------------------------------------------------------------------------------------
const AX = ['east', 'north', 'ana'];
function drawXS() {
  const C = S.C, L = C.links[S.sel], n = C.n, w = xs.width, h = xs.height, other = [0, 1, 2].slice(0, C.dim).filter((a) => a !== L.axis);
  xx.fillStyle = '#0b0d12'; xx.fillRect(0, 0, w, h);
  const rows = C.dim === 3 ? n : 1, cell = Math.min((w - 20 * DPR) / n, (h - 20 * DPR) / (C.dim === 3 ? n : 3)), ox = (w - cell * n) / 2, oy = (h - cell * rows) / 2;
  let occ = 0, tot = 0, lanes = 0;
  C.cs.cells.forEach((cc, ci) => {
    const c = cc.c, x = ox + c[0] * cell, y = oy + (C.dim === 3 ? (n - 1 - c[1]) * cell : 0);
    const lane = L.lanes[ci], sl = L.slots.find((s) => s.cell === ci);
    if (sl) { const f = sl.spots.filter((v) => v !== null).length / sl.spots.length; occ += f * sl.spots.length; tot += sl.spots.length; xx.fillStyle = css(rgb(PARK), 0.35 + 0.65 * f); }
    else if (lane) { lanes++; xx.fillStyle = css(rgb(lane.dir > 0 ? GOLD : ICE), 0.32); }
    xx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    if (lane && lane.plan) { xx.strokeStyle = GOLD; xx.lineWidth = 1.5 * DPR; xx.strokeRect(x + 2.5, y + 2.5, cell - 5, cell - 5); }
    if (lane) {
      xx.fillStyle = lane.dir > 0 ? GOLD : ICE; xx.font = `${Math.max(8, cell * 0.26)}px ui-monospace, monospace`; xx.textAlign = 'center'; xx.textBaseline = 'middle';
      xx.fillText(lane.dir > 0 ? '+' : '−', x + cell / 2, y + cell * 0.3);
      const k = lane.cars.length; for (let i = 0; i < Math.min(k, 9); i++) { xx.fillStyle = speedCol(lane.cars[i].v); xx.fillRect(x + cell * (0.2 + (i % 3) * 0.22), y + cell * (0.5 + Math.floor(i / 3) * 0.15), cell * 0.14, cell * 0.11); }
    }
  });
  xx.textAlign = 'left'; xx.textBaseline = 'alphabetic';
  xx.fillStyle = '#9a958c'; xx.font = `${9 * DPR}px ui-monospace, monospace`;
  xx.fillText(`${AX[other[0]]} →`, ox, h - 4 * DPR);
  if (C.dim === 3) { xx.save(); xx.translate(10 * DPR, oy + cell * n); xx.rotate(-Math.PI / 2); xx.fillStyle = '#38f2e0'; xx.fillText(`${AX[other[1]]} →`, 0, 0); xx.restore(); }
  $('xsT').textContent = `ROAD ${S.sel + 1}/${C.links.length}: ${AX[L.axis].toUpperCase()}–${{ east: 'WEST', north: 'SOUTH', ana: 'KATA' }[AX[L.axis]]}`;
  $('xsNote').textContent = `${lanes} lane${lanes === 1 ? '' : 's'}, ${tot} spaces (${tot ? Math.round((100 * occ) / tot) : 0}% full). + runs ${AX[L.axis]}, − back.${C.dim === 3 && C.plan ? ' Gold rim: the free plan.' : ''}`;
}

// ---- facts ----------------------------------------------------------------------------------------------------------
function facts() {
  const C = S.C, s = D.summary(C), mm = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const sig = C.mode === 'signals' ? (() => { const g = C.signals.cycleGreen, cyc = g.reduce((a, b) => a + b, 0) + C.lost * C.dim; return `${C.dim} phases, ${cyc.toFixed(0)} s cycle (${g.map((x) => x.toFixed(0)).join(' / ')} s green)`; })() : 'none: cars book the junction’s voxels';
  const rows = [
    ['time', mm(s.t)], ['moving', `${s.moving} cars`], ['parked', `${s.parked} of ${s.slots} spaces`],
    ['trips', `${s.tripsPerHour.toFixed(0)} an hour (last 5 min)`], ['a trip takes', s.trips ? `${s.meanTrip.toFixed(0)} s on average` : '—'],
    ['average speed', s.trips ? `${(s.meanSpeed * 3.6).toFixed(1)} km/h` : '—'], ['wait at a junction', s.passes ? `${s.meanWait.toFixed(1)} s` : '—'],
    ['lights', sig], ['refused bookings', `${C.stats.conflictsDenied}`],
  ];
  $('facts').innerHTML = rows.map(([a, b]) => `<i>${a}</i><span>${b}</span>`).join('');
}

// ---- two fronts -----------------------------------------------------------------------------------------------------
$('battleB').onclick = async () => {
  const btn = $('battleB'); if (btn.disabled) return; btn.disabled = true; btn.textContent = 'running…';
  const cols = [];
  for (const dim of [2, 3]) for (const mode of ['signals', 'reserve']) {
    const C = D.makeCity({ dim, K: 2, B: S.B, n: S.n, mode, green: S.green, webster: S.webster, plan: S.plan, seed: 7 }); C.demand = S.rate * C.cars.length;
    let st = 0, dr = 0;
    for (let i = 0; i < 15 * 300; i++) { D.step(C, 0.2); if (i > 1500) for (const c of C.cars) if (c.state === 'drive' && !c.parking) { dr++; if (c.v < 0.5) st++; } if (i % 300 === 299) await new Promise((r) => setTimeout(r, 0)); }
    const s = D.summary(C); cols.push({ name: `${dim}D ${mode === 'signals' ? 'lights' : 'no lights'}`, cars: C.cars.length, tph: s.tripsPerHour, trip: s.meanTrip, speed: s.meanSpeed * 3.6, wait: s.meanWait, stand: (100 * st) / Math.max(1, dr) });
    btn.textContent = `running… ${cols.length}/4`;
  }
  const row = (label, f) => `<tr><td>${label}</td>${cols.map((c) => `<td>${f(c)}</td>`).join('')}</tr>`;
  $('battle').innerHTML = `<tr><th></th>${cols.map((c) => `<th>${c.name}</th>`).join('')}</tr>` + row('cars', (c) => c.cars) + row('trips / h', (c) => c.tph.toFixed(0)) + row('trip, s', (c) => c.trip.toFixed(0)) + row('speed, km/h', (c) => c.speed.toFixed(1)) + row('junction wait, s', (c) => c.wait.toFixed(1)) + row('standing, %', (c) => c.stand.toFixed(1));
  btn.disabled = false; btn.textContent = 'run the battle';
};

// ---- loop -----------------------------------------------------------------------------------------------------------
let fc = 0;
function frame(t) {
  const dt = Math.min(0.1, (t - (S.last || t)) / 1000); S.last = t;
  if (!S.paused) { S.acc += dt * S.speed; let k = 0; while (S.acc >= 0.2 && k++ < 40) { D.step(S.C, 0.2); S.acc -= 0.2; } if (k >= 40) S.acc = 0; }
  if (W) { camera(); drawCity(); if (fc % 3 === 0) drawXS(); if (fc % 15 === 0) facts(); }
  fc++; requestAnimationFrame(frame);
}
fit(); build(); requestAnimationFrame(frame);
