// GROW's page: the growth stepped a few times a frame (as many as fit in 12 ms), every candidate tube drawn as thick as
// it has grown, depth-sorted on a 2D canvas; the centres of jobs as glows you drag in the plane of the screen; the plan
// cut to the city's road once the growth settles. The maths is grow.js and DICE's physarum.js.
import { S, W, P, ROAD, LATTICES, PAPER, landParts, makeLand, start, axisOf, plan } from './grow.js';

const $ = (id) => document.getElementById(id), cv = $('gl'), cx = cv.getContext('2d');
const AX = ['#ff8a4c', '#b48cff', '#38f2e0'], DIAG = '#cfd6e0', GOLD = '#ffd27a', AXN = ['east', 'north', 'ana'];
const H = new URLSearchParams(location.hash.slice(1));
const st = { seed: +(H.get('seed') || 1), key: LATTICES[H.get('k')] ? H.get('k') : '48', mu: 1, running: true, show: 'tubes', spin: true, cube: false, plan: null, since: 0, autoShown: false, speed: 30, acc: 0, last: 0 };
let parts, land, grow, axes, cam = { yaw: 0.65, pitch: 0.42, dist: 2.3 * S };

function newLand() { parts = landParts(st.seed); land = makeLand(parts); }
function restart() {
  grow = start(st.key, land, { mu: st.mu, seed: st.seed }); axes = axisOf(grow.cand);
  st.plan = null; st.since = 0; st.running = true; st.autoShown = false; setShow('tubes'); ui();
  history.replaceState(null, '', `#seed=${st.seed}&k=${st.key}`);
}
/** The demand changed (a centre moved, or μ): the tubes carry on from where they are. */
function regrow() { st.plan = null; st.since = grow.G.it; st.running = true; st.autoShown = false; if (st.show === 'streets') setShow('tubes'); ui(); }

// ---- the camera: yaw about ana (drawn up), pitch, perspective from dist ----
let Wd = 0, Ht = 0, F = 1;
function size() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); Wd = r.width; Ht = r.height; cx.setTransform(d, 0, 0, d, 0, 0); F = Math.min(Wd * 1.3, Ht * 1.1); }
const C0 = S / 2;
function proj(p) {
  const x = p[0] - C0, y = p[1] - C0, z = p[2] - C0, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const xr = x * cy - y * sy, yr = x * sy + y * cy, depth = yr * cp - z * sp, up = yr * sp + z * cp, k = F / (cam.dist + depth);
  return [Wd / 2 + xr * k, Ht * 0.53 - up * k, depth, k];
}
/** World directions of the screen's right and up (for dragging a centre in the plane of the screen). */
function screenAxes() {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  return { right: [cy, -sy, 0], up: [sy * sp, cy * sp, cp] };
}

// ---- drawing ----
const CUBE = (() => { const out = [], o = W / 2, L = 4 * P; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const a = o + i * P, b = o + j * P; out.push([[o, a, b], [o + L, a, b]], [[a, o, b], [a, o + L, b]], [[a, b, o], [a, b, o + L]]); } return out; })();
function draw() {
  cx.clearRect(0, 0, Wd, Ht);
  // thickness against the 97th percentile, so a few trunks don't flatten the rest
  const { cand, G } = grow, D = G.D, m = D.length, Dref = Math.max(1e-12, [...D].sort((a, b) => a - b)[Math.floor(0.97 * (m - 1))]);
  const pv = cand.verts.map(proj), streets = st.show === 'streets' && st.plan;
  // the box
  cx.strokeStyle = 'rgba(255,255,255,0.07)'; cx.lineWidth = 1;
  const B = [0, S], corner = (i) => proj([B[i & 1], B[(i >> 1) & 1], B[(i >> 2) & 1]]);
  for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) { const a = corner(i), c = corner(i | b); cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(c[0], c[1]); cx.stroke(); }
  if (st.cube) { cx.strokeStyle = 'rgba(255,210,122,0.16)'; cx.lineWidth = 1; for (const [a, b] of CUBE) { const p = proj(a), q = proj(b); cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke(); } }
  // the tubes, far first
  const order = [...Array(m).keys()].map((e) => [e, pv[cand.edges[e][0]][2] + pv[cand.edges[e][1]][2]]).sort((a, b) => b[1] - a[1]);
  cx.lineCap = 'round';
  for (const [e] of order) {
    const t = Math.min(1, D[e] / Dref), [i, j] = cand.edges[e], a = pv[i], b = pv[j], k = (a[3] + b[3]) / 2 / (F / cam.dist);
    if (t < 0.03) { if (streets) continue; cx.globalAlpha = 0.06; cx.lineWidth = 0.6; }
    else { cx.globalAlpha = streets ? 0.1 : 0.08 + 0.92 * t; cx.lineWidth = (0.4 + 7.5 * t ** 0.8) * k; }
    cx.strokeStyle = axes[e] >= 0 ? AX[axes[e]] : DIAG;
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  }
  cx.globalAlpha = 1;
  if (streets) {
    const { sk } = st.plan, ps = sk.verts.map(proj);
    const so = sk.edges.map(([i, j], n) => [n, ps[i][2] + ps[j][2]]).sort((a, b) => b[1] - a[1]);
    for (const [n] of so) {
      const [i, j] = sk.edges[n], a = sk.verts[i], b = sk.verts[j], d = a.map((v, q) => Math.abs(b[q] - v)), L = Math.hypot(...d), ax = d.findIndex((v) => v > 0.99 * L);
      const p = ps[i], q = ps[j], k = (p[3] + q[3]) / 2 / (F / cam.dist);
      cx.strokeStyle = ax >= 0 ? AX[ax] : DIAG; cx.lineWidth = 3.2 * k; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke();
    }
    // junctions: three or more streets
    const deg = new Array(sk.verts.length).fill(0); for (const [i, j] of sk.edges) { deg[i]++; deg[j]++; }
    cx.fillStyle = '#e9e4da'; for (let v = 0; v < ps.length; v++) if (deg[v] >= 3) { cx.beginPath(); cx.arc(ps[v][0], ps[v][1], 1.2 + 0.35 * deg[v], 0, 7); cx.fill(); }
  }
  // the sinks (gold) and the centres of jobs (glows with a handle)
  const count = new Map(); for (const s of G.sinks) count.set(s, (count.get(s) || 0) + 1);
  cx.fillStyle = GOLD; for (const [s, c] of count) { const p = pv[s]; cx.globalAlpha = 0.9; cx.beginPath(); cx.arc(p[0], p[1], 1.6 + 1.1 * Math.sqrt(c), 0, 7); cx.fill(); }
  cx.globalAlpha = 1;
  for (const [n, c] of parts.centres.entries()) {
    const p = proj(c.c), r = Math.max(14, 0.55 * c.r * p[3]), g = cx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    g.addColorStop(0, `rgba(255,102,184,${0.32 * Math.min(1.4, c.w)})`); g.addColorStop(1, 'rgba(255,102,184,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(p[0], p[1], r, 0, 7); cx.fill();
    cx.strokeStyle = drag && drag.centre === n ? GOLD : 'rgba(255,170,215,0.9)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(p[0], p[1], 9, 0, 7); cx.stroke();
  }
}

// ---- the panel ----
const fmt = (v) => (v < 1e-3 ? v.toExponential(1) : v.toFixed(4));
function ui() {
  const { G, cand } = grow, D = G.D;
  const Dref = [...D].sort((a, b) => a - b)[Math.floor(0.97 * (D.length - 1))], alive = D.reduce((s, d) => s + (d > 0.03 * Dref ? 1 : 0), 0);
  $('stepV').textContent = `step ${G.it}`; $('chV').textContent = Number.isFinite(G.change) ? `change ${fmt(G.change)}` : '';
  $('fill').style.width = `${Math.max(0, Math.min(1, Math.log10(1 / Math.max(G.change, 1e-9)) / 5)) * 100}%`;
  $('playB').textContent = st.running ? '❚❚' : '▶';
  const rows = [['lattice', `${LATTICES[st.key].name}: ${cand.verts.length} nodes, ${cand.edges.length} candidate streets`], ['land', `seed ${st.seed}: ${parts.centres.length} centre${parts.centres.length > 1 ? 's' : ''} of jobs, 64 sinks`],
    ['tubes alive', `${alive} of ${cand.edges.length} (drawn: D over 3% of the top 3%'s)`]];
  if (st.plan) { const p = st.plan; rows.push(['road', `${(p.road / 1000).toFixed(2)} km of ${(ROAD / 1000).toFixed(1)}`], ['streets', String(p.streets)], ['junctions', `${p.junctions} (three or more streets), ${p.bends} bends`], ['streets a junction', `${p.perJunction.toFixed(1)}, the largest ${p.largest}`], ['the grid', '125 junctions of six streets']); }
  else rows.push(['plan', st.running ? 'growing: cut when it settles or at 300 steps' : 'paused']);
  $('facts').innerHTML = rows.map(([a, b]) => `<i>${a}</i><span>${b}</span>`).join('');
  $('paperNote').innerHTML = `In <a href="../papers/p1/draft/paper#sec-8-3">paper 1</a>, plans grown on the ${LATTICES[st.key].name} at μ = 1 carried <b>×${PAPER[st.key].toFixed(2)}</b> of the realistic peak before locking (median over eight cities); the grid on the same road, <b>×${PAPER.cube.toFixed(2)}</b>. ${st.key === '48' ? 'Second of the designs without bridges, behind the grid.' : st.key === '72d' ? 'Straighter routes than the grid and fewer junctions, yet well under half its capacity: some of its junctions join a dozen streets.' : 'Junctions every 41 m of route: too little queue room between them.'}`;
  $('muV').textContent = st.mu.toFixed(2);
  $('legend').innerHTML = AXN.map((n, k) => `<span class="sw" style="background:${AX[k]}"></span>${n}`).join('<br>') + (LATTICES[st.key].diag ? `<br><span class="sw" style="background:${DIAG}"></span>diagonal` : '') + `<br><span class="sw" style="background:#ff66b8;border-radius:50%"></span>jobs<br><span class="sw" style="background:${GOLD};border-radius:50%"></span>sinks`;
  for (const b of document.querySelectorAll('#lat button')) b.classList.toggle('on', b.dataset.k === st.key);
}
function setShow(v) { st.show = v; for (const b of document.querySelectorAll('#show button')) b.classList.toggle('on', b.dataset.v === v); }
let toastT; function toast(s) { const t = $('toast'); t.textContent = s; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
function cut(auto) {
  toast('cutting the tubes to 21.6 km of road…');
  setTimeout(() => { st.plan = plan(grow.cand, grow.G.D); setShow('streets'); ui(); if (auto) toast(`${grow.G.change < 1e-5 ? 'settled' : 'stopped after 300 steps (still changing, as in the paper)'} at step ${grow.G.it}: ${st.plan.junctions} junctions on 21.6 km`); }, 30);
}

// ---- input: drag to turn, drag a glow to move a centre of jobs, pinch or wheel to zoom ----
let drag = null; const pts = new Map();
cv.addEventListener('pointerdown', (ev) => {
  cv.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, [ev.offsetX, ev.offsetY]);
  if (pts.size === 2) { const [a, b] = [...pts.values()]; drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), dist: cam.dist }; return; }
  const hit = parts.centres.map((c, n) => { const p = proj(c.c); return [n, Math.hypot(p[0] - ev.offsetX, p[1] - ev.offsetY)]; }).filter(([, d]) => d < 22).sort((a, b) => a[1] - b[1])[0];
  drag = hit ? { centre: hit[0], x: ev.offsetX, y: ev.offsetY } : { x: ev.offsetX, y: ev.offsetY };
  st.spin = false; $('spinB').classList.remove('on');
});
cv.addEventListener('pointermove', (ev) => {
  if (!pts.has(ev.pointerId) || !drag) return; pts.set(ev.pointerId, [ev.offsetX, ev.offsetY]);
  if (drag.pinch) { const [a, b] = [...pts.values()]; cam.dist = Math.max(0.9 * S, Math.min(5 * S, drag.dist * drag.pinch / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])))); return; }
  const dx = ev.offsetX - drag.x, dy = ev.offsetY - drag.y; drag.x = ev.offsetX; drag.y = ev.offsetY;
  if (drag.centre !== undefined) {
    const c = parts.centres[drag.centre], k = proj(c.c)[3], { right, up } = screenAxes();
    c.c = c.c.map((v, q) => Math.max(0, Math.min(S, v + (right[q] * dx - up[q] * dy) / k)));
    land = makeLand(parts); grow.G.setLand(land); regrow();
  } else { cam.yaw += dx * 0.008; cam.pitch = Math.max(-1.3, Math.min(1.3, cam.pitch + dy * 0.008)); }
});
const up = (ev) => { pts.delete(ev.pointerId); if (pts.size === 0) drag = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', (ev) => { ev.preventDefault(); cam.dist = Math.max(0.9 * S, Math.min(5 * S, cam.dist * Math.exp(ev.deltaY * 0.001))); }, { passive: false });

// ---- controls ----
for (const b of document.querySelectorAll('#lat button')) b.onclick = () => { st.key = b.dataset.k; restart(); };
for (const b of document.querySelectorAll('#show button')) b.onclick = () => { if (b.dataset.v === 'streets' && !st.plan) cut(false); else setShow(b.dataset.v); };
$('playB').onclick = () => { st.running = !st.running; ui(); };
$('restartB').onclick = restart;
$('landB').onclick = () => { st.seed++; newLand(); restart(); toast(`land seed ${st.seed}: ${parts.centres.length} centre${parts.centres.length > 1 ? 's' : ''} of jobs`); };
$('spinB').onclick = () => { st.spin = !st.spin; $('spinB').classList.toggle('on', st.spin); };
$('cutB').onclick = () => cut(false);
$('cubeB').onclick = () => { st.cube = !st.cube; $('cubeB').classList.toggle('on', st.cube); };
for (const b of document.querySelectorAll('#speed button')) b.onclick = () => { st.speed = b.dataset.s === 'max' ? Infinity : +b.dataset.s; for (const c of document.querySelectorAll('#speed button')) c.classList.toggle('on', c === b); };
$('mu').oninput = () => { st.mu = +$('mu').value; grow.G.mu = st.mu; regrow(); };
$('cap').onclick = () => $('cap').classList.toggle('min');
setTimeout(() => $('cap').classList.add('min'), 9000);
addEventListener('resize', size);

// ---- the loop: grow until no tube changes by 10⁻⁵ of itself, or 300 steps (physarum.js `grow`'s limit: the paper's plan), then cut ----
function frame() {
  if (st.running) {
    // st.speed steps a second (Infinity: as many as fit in 12 ms a frame)
    const G = grow.G, t0 = performance.now(), dt = Math.min(0.1, (t0 - (st.last || t0)) / 1000); st.acc = st.speed === Infinity ? 0 : Math.min(st.acc + dt * st.speed, 50);
    while ((st.speed === Infinity || st.acc >= 1) && !(G.it - st.since > 21 && G.change < 1e-5) && G.it - st.since < 300) { G.step(); st.acc--; if (performance.now() - t0 > 12) break; }
    if ((G.it - st.since > 21 && G.change < 1e-5) || G.it - st.since >= 300) { st.running = false; if (!st.autoShown) { st.autoShown = true; cut(true); } }
    ui();
  }
  st.last = performance.now();
  if (st.spin && !drag) cam.yaw += 0.0016;
  draw();
  requestAnimationFrame(frame);
}
size(); newLand(); restart(); requestAnimationFrame(frame);
// for the browser check (where each centre's handle is on screen, and the step): no effect on the page
window.__grow = { handles: () => parts.centres.map((c) => proj(c.c).slice(0, 2)), state: () => ({ it: grow.G.it, running: st.running, planned: !!st.plan, centres: parts.centres.map((c) => c.c.map(Math.round)) }) };
