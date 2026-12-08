// STEER⁴: the page. The steering mechanism drawn in the 3D ground (forward x, right y, ana z), seen from up.
import * as T from './steer.js';
import { LOCK, RHO, add, sub, mul, unit, cross, dot, norm } from './car4.js';

const $ = (id) => document.getElementById(id);
const view = $('view'), vx = view.getContext('2d'), stick = $('stick'), sx = stick.getContext('2d'), polar = $('polar'), px = polar.getContext('2d');
const GOLD = '#ffd27a', TEAL = '#38f2e0', ROSE = '#ff66b8', BONE = '#e9e4da', STEEL = '#8d96a8';
const S = { layout: 'box', joint: 'cv', wheel: 'disc', ack: 1, stick: [0, 0], held: false, show: false, t: 0, orbit: { az: -2.5, el: 0.42, d: 9 }, keys: {}, last: 0, R: null, sol: null, sw: null };
let W = 0, H = 0, DPR = 1;
function fit() { DPR = Math.min(2, devicePixelRatio || 1); for (const c of [view, stick, polar]) { const r = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(r.width * DPR)); c.height = Math.max(1, Math.round(r.height * DPR)); } W = view.width; H = view.height; S.swDirty = true; }
addEventListener('resize', fit);

function rebuild() { S.R = T.rig(S.layout, { ack: S.ack, joint: S.joint, wheel: S.wheel }); S.sol = null; S.sw = T.sweep(S.R, 0.8, 48); S.swDirty = true; }
const seg = (a, b, on) => { $(a).classList.toggle('on', on); $(b).classList.toggle('on', !on); };
$('layoutS').onchange = () => { S.layout = $('layoutS').value; if (S.layout === 'two' && S.wheel === 'disc') { S.wheel = 'drum'; seg('drumB', 'discB', true); } rebuild(); };
$('cvB').onclick = () => { S.joint = 'cv'; seg('cvB', 'gimbalB', true); rebuild(); };
$('gimbalB').onclick = () => { S.joint = 'gimbal'; seg('gimbalB', 'cvB', true); rebuild(); };
$('discB').onclick = () => { S.wheel = 'disc'; seg('discB', 'drumB', true); rebuild(); };
$('drumB').onclick = () => { S.wheel = 'drum'; seg('drumB', 'discB', true); rebuild(); };
$('showB').onclick = () => { S.show = !S.show; $('showB').classList.toggle('on', S.show); };
$('ackR').oninput = () => { S.ack = +$('ackR').value; $('ackV').textContent = `${Math.round(S.ack * 100)}%`; rebuild(); };

stick.onpointerdown = (e) => { S.held = true; S.show = false; $('showB').classList.remove('on'); stick.classList.add('live'); stick.setPointerCapture(e.pointerId); stickAt(e); };
stick.onpointermove = (e) => { if (S.held) stickAt(e); };
stick.onpointerup = stick.onpointercancel = () => { S.held = false; stick.classList.remove('live'); };
function stickAt(e) { const r = stick.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 2 - 1, y = -(((e.clientY - r.top) / r.height) * 2 - 1), m = Math.hypot(x, y) / 0.8; S.stick = m > 1 ? [x / 0.8 / m, y / 0.8 / m] : [x / 0.8, y / 0.8]; }
addEventListener('keydown', (e) => { S.keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) { e.preventDefault(); S.show = false; $('showB').classList.remove('on'); } });
addEventListener('keyup', (e) => { S.keys[e.key.toLowerCase()] = false; });
{ let p = null; view.addEventListener('pointerdown', (e) => { p = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', (e) => { if (!p) return; S.orbit.az -= (e.clientX - p[0]) * 0.01; S.orbit.el = Math.max(-1.4, Math.min(1.4, S.orbit.el + (e.clientY - p[1]) * 0.01)); p = [e.clientX, e.clientY]; });
  view.addEventListener('pointerup', () => { p = null; });
  view.addEventListener('wheel', (e) => { S.orbit.d = Math.max(3.5, Math.min(25, S.orbit.d * (1 + e.deltaY * 0.001))); e.preventDefault(); }, { passive: false }); }

// ---- the view: x forward, y right, z ana; ana is up on the screen ------------------------------------------------
let cam;
function camera() {
  const o = S.orbit, tgt = [0.2, 0, 0], eye = add(tgt, [o.d * Math.cos(o.el) * Math.cos(o.az), o.d * Math.cos(o.el) * Math.sin(o.az), o.d * Math.sin(o.el)]);
  const cf = unit(sub(tgt, eye)), cr = unit(cross(cf, [0, 0, 1])), cu = cross(cr, cf);
  cam = { eye, cf, cr, cu, f: Math.min(W, H) * 1.25 };
}
const proj = (p) => { const d = sub(p, cam.eye), z = dot(d, cam.cf); return [W / 2 + (dot(d, cam.cr) / z) * cam.f, H * 0.55 - (dot(d, cam.cu) / z) * cam.f, z]; };
const LIGHT = unit([0.3, -0.4, 0.85]);
const rgbK = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255]; return `rgb(${c.map((x) => Math.min(255, Math.round(x * k))).join(',')})`; };
let items;   // depth-sorted drawables
const addLine = (a, b, col, w = 2, dash = null, alpha = 1) => items.push({ z: (dot(sub(a, cam.eye), cam.cf) + dot(sub(b, cam.eye), cam.cf)) / 2 - 0.01, draw: () => { const A = proj(a), B = proj(b); if (A[2] < 0.2 || B[2] < 0.2) return; vx.globalAlpha = alpha; vx.strokeStyle = col; vx.lineWidth = w * DPR; vx.setLineDash(dash ? dash.map((x) => x * DPR) : []); vx.beginPath(); vx.moveTo(A[0], A[1]); vx.lineTo(B[0], B[1]); vx.stroke(); vx.setLineDash([]); vx.globalAlpha = 1; } });
const addBall = (c, r, col) => items.push({ z: dot(sub(c, cam.eye), cam.cf), draw: () => { const P = proj(c); if (P[2] < 0.2) return; const rr = (r / P[2]) * cam.f; const g = vx.createRadialGradient(P[0] - rr * 0.3, P[1] - rr * 0.3, rr * 0.1, P[0], P[1], rr); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, rgbK(col, 0.35)); vx.fillStyle = g; vx.beginPath(); vx.arc(P[0], P[1], rr, 0, 7); vx.fill(); } });
const addText = (p, txt, col) => items.push({ z: -1e9, draw: () => { const P = proj(p); if (P[2] < 0.2) return; vx.font = `${10.5 * DPR}px ui-monospace, monospace`; vx.fillStyle = col; vx.fillText(txt, P[0] + 5 * DPR, P[1] - 4 * DPR); } });
function addBox(c, axes, half, col, alpha = 1) {
  const V = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) V.push(add(c, add(add(mul(axes[0], i * half[0]), mul(axes[1], j * half[1])), mul(axes[2], k * half[2]))));
  const F = [[0, 1, 3, 2, 0, -1], [4, 6, 7, 5, 0, 1], [0, 4, 5, 1, 1, -1], [2, 3, 7, 6, 1, 1], [0, 2, 6, 4, 2, -1], [1, 5, 7, 3, 2, 1]];
  for (const [a, b, cc, d, ax, sg] of F) {
    const n = mul(axes[ax], sg), m = mul(add(add(V[a], V[b]), add(V[cc], V[d])), 0.25);
    if (dot(n, sub(m, cam.eye)) > 0) continue;
    const k = 0.5 + 0.6 * Math.max(0, dot(n, LIGHT));
    items.push({ z: dot(sub(m, cam.eye), cam.cf), draw: () => { const P = [V[a], V[b], V[cc], V[d]].map(proj); if (P.some((q) => q[2] < 0.2)) return; vx.globalAlpha = alpha; vx.fillStyle = rgbK(col, k); vx.beginPath(); P.forEach((q, i) => (i ? vx.lineTo(q[0], q[1]) : vx.moveTo(q[0], q[1]))); vx.closePath(); vx.fill(); vx.strokeStyle = 'rgba(0,0,0,0.35)'; vx.lineWidth = 0.7 * DPR; vx.stroke(); vx.globalAlpha = 1; } });
  }
}
function addRing(c, e1, e2, r, col, w = 2) { const N = 28; for (let i = 0; i < N; i++) { const t0 = (i / N) * 2 * Math.PI, t1 = ((i + 1) / N) * 2 * Math.PI; addLine(add(c, add(mul(e1, r * Math.cos(t0)), mul(e2, r * Math.sin(t0)))), add(c, add(mul(e1, r * Math.cos(t1)), mul(e2, r * Math.sin(t1)))), col, w); } }
function addGear(c, e1, e2, r, ang, col) { addRing(c, e1, e2, r, col, 2); for (let i = 0; i < 12; i++) { const t = ang + (i / 12) * 2 * Math.PI, d = add(mul(e1, Math.cos(t)), mul(e2, Math.sin(t))); addLine(add(c, mul(d, r)), add(c, mul(d, r * 1.22)), col, 2.5); } for (let i = 0; i < 3; i++) { const t = ang + (i / 3) * 2 * Math.PI; addLine(c, add(c, mul(add(mul(e1, Math.cos(t)), mul(e2, Math.sin(t))), r)), col, 1.5); } }

function draw() {
  camera(); items = [];
  vx.fillStyle = '#0b0d13'; vx.fillRect(0, 0, W, H);
  const R = S.R, d = T.plateFor(S.stick);
  S.sol = T.solve(R, d, S.sol); const ft = T.fit(R, S.sol, S.stick);
  // the ground's three directions, and the chassis (faint)
  for (const [ax, col, name] of [[[1, 0, 0], GOLD, 'forward'], [[0, 1, 0], BONE, 'right'], [[0, 0, 1], TEAL, 'ana']]) { addLine(mul(ax, -3.2), mul(ax, 3.2), col, 1, [3, 5], 0.35); addText(mul(ax, 3.3), name, col); }
  const box = [[-2.25, -0.82, -0.82], [2.25, 0.82, 0.82]];
  for (const i of [0, 1]) for (const j of [0, 1]) { addLine([box[0][0], box[i][1], box[j][2]], [box[1][0], box[i][1], box[j][2]], '#ffffff', 1, null, 0.12); addLine([box[i][0], box[0][1], box[j][2]], [box[i][0], box[1][1], box[j][2]], '#ffffff', 1, null, 0.12); addLine([box[i][0], box[j][1], box[0][2]], [box[i][0], box[j][1], box[1][2]], '#ffffff', 1, null, 0.12); }
  // the wheels: each one's footprint in the ground (a box: 2ρ along its heading, its width across)
  for (const w of R.fixed) addBox(w.p, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [RHO, R.half[0], R.half[1]], '#3a3d44');
  S.sol.forEach((w, i) => {
    addBox(w.p, w.K, [RHO, R.half[0], R.half[1]], '#2c2f36');
    addLine(w.p, add(w.p, mul(w.head, 1.1)), GOLD, 2.5);
    addLine(w.p, add(w.p, mul(ft.wheels[i].ideal, 1.1)), TEAL, 1.5, [4, 3]);
    // the joint
    if (R.joint === 'gimbal') {
      const al = w.q[0], R1 = [-Math.sin(al), Math.cos(al), 0];
      addLine(add(w.p, [0, 0, -0.42]), add(w.p, [0, 0, 0.42]), TEAL, 3);             // outer pin, along ana, in the chassis
      addRing(w.p, [Math.cos(al), Math.sin(al), 0], [0, 0, 1], 0.3, TEAL, 1.5);       // the ring it carries
      addLine(add(w.p, mul(R1, -0.36)), add(w.p, mul(R1, 0.36)), BONE, 3);             // inner pin, along the ring's right
    } else addBall(w.p, 0.16, '#c9ced8');
    // the arm, fixed to the knuckle, its end in the plate's slot
    addLine(w.p, w.end, GOLD, 4); addBall(w.end, 0.06, GOLD);
  });
  // tie plates: one for the arms reaching back, one for those reaching forward; slots run fore and aft
  const groups = [-1, 1].map((sg) => S.sol.filter((w) => Math.sign(w.a0[0]) === sg)).filter((g) => g.length);
  for (const g of groups) {
    const x = g.reduce((s, w) => s + w.end0[0], 0) / g.length, ys = g.map((w) => w.end0[1]), zs = g.map((w) => w.end0[2]);
    const y0 = Math.min(...ys) - 0.25 + d[0], y1 = Math.max(...ys) + 0.25 + d[0], z0 = Math.min(...zs) - 0.25 + d[1], z1 = Math.max(...zs) + 0.25 + d[1];
    const C = [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]];
    for (let i = 0; i < 4; i++) addLine(C[i], C[(i + 1) % 4], STEEL, 3);
    for (const w of g) { const s0 = [x, w.end0[1] + d[0], w.end0[2] + d[1]]; addLine(add(s0, [-0.18, 0, 0]), add(s0, [0.18, 0, 0]), STEEL, 5, null, 0.8); }
    // the racks: one along right under the plate, one along ana beside it; each driven by its pinion
    const ry = [x, (y0 + y1) / 2, z0 - 0.22], rz = [x, y1 + 0.22, (z0 + z1) / 2];
    addBox(ry, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.05, (y1 - y0) / 2 + 0.25, 0.04], '#e9e4da'); addLine(ry, [x, ry[1], z0], BONE, 2);
    addBox(rz, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.05, 0.04, (z1 - z0) / 2 + 0.25], '#38f2e0'); addLine(rz, [x, y1, rz[2]], TEAL, 2);
    const pr = 0.12;
    addGear([x, 0, z0 - 0.22 - 0.05 - pr * 1.1], [0, 1, 0], [0, 0, 1], pr, -d[0] / pr, BONE);
    addGear([x, y1 - d[0] + 0.22 + 0.05 + pr * 1.1, 0], [0, 1, 0], [0, 0, 1], pr, d[1] / pr, TEAL);
    addText([x, (y0 + y1) / 2, z1 + 0.05], g[0].a0[0] < 0 ? 'tie plate' : 'tie plate (rear)', STEEL);
    addText([x, y1 + 0.3, z1 + 0.3], 'rack: ana', TEAL); addText([x, y0 - 0.2, z0 - 0.4], 'rack: right', BONE);
  }
  // the stick, geared to the pinions
  const sb = [-0.6, 0, 0], tip = add(sb, [0.0, S.stick[0] * 0.35, S.stick[1] * 0.35]);
  addBall(sb, 0.09, '#777'); addLine(sb, add(tip, [-0.35, 0, 0]), GOLD, 5); addBall(add(tip, [-0.35, 0, 0]), 0.08, GOLD); addText(add(tip, [-0.35, 0, 0.1]), 'stick', GOLD);
  for (const g of groups) { const x = g.reduce((s, w) => s + w.end0[0], 0) / g.length; addLine(sb, [x, 0, -0.9], '#888', 1, [2, 4], 0.5); }
  // the turn's axis
  if (Number.isFinite(ft.R) && ft.R < 30) { const u = [0, Math.cos(ft.psi), Math.sin(ft.psi)], w = [0, -u[2], u[1]], c = [R.x0, ft.R * u[1], ft.R * u[2]]; addLine(add(c, mul(w, -3.5)), add(c, mul(w, 3.5)), ROSE, 2.5); addText(add(c, mul(w, 3.6)), `turn axis, ${ft.R.toFixed(1)} m out`, ROSE); }
  items.sort((a, b) => b.z - a.z); for (const it of items) it.draw();
  return { d, ft };
}

function drawStick() {
  const w = stick.width, h = stick.height, cx = w / 2, cy = h / 2, R = w * 0.4;
  sx.clearRect(0, 0, w, h); sx.strokeStyle = 'rgba(255,255,255,0.18)'; sx.lineWidth = DPR; sx.beginPath(); sx.moveTo(cx - R, cy); sx.lineTo(cx + R, cy); sx.moveTo(cx, cy - R); sx.lineTo(cx, cy + R); sx.stroke();
  sx.font = `${9 * DPR}px ui-monospace, monospace`; sx.textAlign = 'center'; sx.fillStyle = TEAL; sx.fillText('ana', cx, cy - R + 8 * DPR); sx.fillStyle = ROSE; sx.fillText('kata', cx, cy + R - 2 * DPR);
  sx.fillStyle = 'rgba(255,255,255,0.4)'; sx.beginPath(); sx.arc(cx + S.stick[0] * R, cy - S.stick[1] * R, 14 * DPR, 0, 7); sx.fill();
}
function drawPolar() {
  if (!S.swDirty) return; S.swDirty = false;
  const w = polar.width, h = polar.height, cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 18 * DPR, sw = S.sw;
  const top = Math.max(4, ...sw.map((s) => s.worst * 57.3), ...sw.map((s) => s.twist * 57.3));
  const scale = Math.ceil(top / 2) * 2;
  px.clearRect(0, 0, w, h); px.font = `${9.5 * DPR}px ui-monospace, monospace`; px.textAlign = 'center';
  px.strokeStyle = 'rgba(255,255,255,0.12)'; px.lineWidth = DPR;
  for (let k = 1; k <= 4; k++) { px.beginPath(); px.arc(cx, cy, (R * k) / 4, 0, 7); px.stroke(); }
  px.fillStyle = 'rgba(233,228,218,0.45)'; for (let k = 1; k <= 4; k++) px.fillText(`${((scale * k) / 4).toFixed(scale < 8 ? 1 : 0)}°`, cx + 3 * DPR, cy - (R * k) / 4 + 10 * DPR);
  px.fillStyle = BONE; px.fillText('right', cx + R + 2 * DPR, cy + 12 * DPR); px.fillText('left', cx - R, cy + 12 * DPR); px.fillStyle = TEAL; px.fillText('ana', cx, cy - R - 5 * DPR); px.fillStyle = ROSE; px.fillText('kata', cx, cy + R + 13 * DPR);
  for (const [key, col] of [['worst', GOLD], ['twist', ROSE]]) {
    px.strokeStyle = col; px.lineWidth = 2 * DPR; px.beginPath();
    sw.forEach((s, i) => { const r = ((s[key] * 57.3) / scale) * R, x = cx + r * Math.cos(s.dir), y = cy - r * Math.sin(s.dir); i ? px.lineTo(x, y) : px.moveTo(x, y); }); px.closePath(); px.stroke();
  }
  const mx = (k) => Math.max(...sw.map((s) => s[k])), mn = (k) => Math.min(...sw.map((s) => s[k]));
  $('sweepT').innerHTML = [['Ackermann', `${(mn('worst') * 57.3).toFixed(1)}–${(mx('worst') * 57.3).toFixed(1)}° worst wheel (gold)`], ['twist', `${(mx('twist') * 57.3).toFixed(1)}° most (rose)`], ['scrub drag', `${(mn('drag') * 100).toFixed(1)}–${(mx('drag') * 100).toFixed(1)}% of the weight`]].map(([a, b]) => `<i>${a}</i><span>${b}</span>`).join('');
}
const deg = (x) => `${(x * 57.2958).toFixed(1)}°`;
function facts(d, ft) {
  const R = S.R, c = T.cost(R, S.sol, ft), m = Math.min(1, Math.hypot(...S.stick)), dir = Math.atan2(S.stick[1], S.stick[0]);
  const names = ['right', 'right + ana', 'ana', 'left + ana', 'left', 'left + kata', 'kata', 'right + kata'];
  const rows = [
    ['stick', m < 0.02 ? 'centred' : `${Math.round(m * 100)}% toward ${names[((Math.round(dir / (Math.PI / 4)) % 8) + 8) % 8]}`],
    ['racks', `right ${(d[0] * 1000).toFixed(0)} mm, ana ${(d[1] * 1000).toFixed(0)} mm (the plate moves against the stick)`],
    ['wheels', S.sol.map((w) => `${deg(Math.acos(Math.min(1, w.head[0])))}`).join(' · ') + ' of lock'],
    ['the turn', Number.isFinite(ft.R) ? `about a line ${ft.R.toFixed(1)} m out, toward ${names[((Math.round(ft.psi / (Math.PI / 4)) % 8) + 8) % 8]}` : 'straight on'],
    ['Ackermann', `worst wheel ${deg(ft.worst)} off the turn`],
    ['twist', R.joint === 'gimbal' ? `${S.sol.map((w) => deg(Math.abs(w.twist))).join(' · ')} about each heading` : '0: the CV joint swings without twisting'],
    ['scrub drag', `${(c.dragShare * 100).toFixed(2)}% of the weight (off-heading slide + patch width across the turn)`],
    ['steering effort', `${c.swivel.toFixed(0)} N·m to swivel one steered ${S.wheel} at a standstill`],
    ['linkage closes', `to ${Math.max(...S.sol.map((w) => w.closure)).toExponential(0)} m`],
  ];
  $('facts').innerHTML = rows.map(([a, b]) => `<i>${a}</i><span>${b}</span>`).join('');
}
function frame(now) {
  const dt = Math.min(0.05, (now - (S.last || now)) / 1000); S.last = now;
  const k = S.keys; let tx = (k.arrowright ? 1 : 0) - (k.arrowleft ? 1 : 0), ty = (k.arrowup ? 1 : 0) - (k.arrowdown ? 1 : 0);
  if (S.show) { S.t += dt * 0.6; S.stick = [0.85 * Math.cos(S.t), 0.85 * Math.sin(S.t)]; }
  else if (!S.held) { if (tx || ty) { const m = Math.hypot(tx, ty); tx /= m; ty /= m; S.stick = S.stick.map((v, i) => v + Math.max(-dt * 2, Math.min(dt * 2, [tx, ty][i] - v))); } else S.stick = S.stick.map((v) => v - Math.sign(v) * Math.min(Math.abs(v), dt * 2.5)); }
  if (W !== Math.round(view.getBoundingClientRect().width * DPR)) fit();
  const { d, ft } = draw(); drawStick(); drawPolar();
  if (!(now - (frame.f || 0) < 120)) { facts(d, ft); frame.f = now; }
  requestAnimationFrame(frame);
}
fit(); rebuild(); requestAnimationFrame(frame);
void LOCK; void norm;
