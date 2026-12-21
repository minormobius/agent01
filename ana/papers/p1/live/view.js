// The live junction map: a baked scene (data/<id>.json, from scenes.js) drawn as depth-sorted lines on a 2D canvas.
// ?s=<id> picks the scene; &embed hides the picker (the paper's tap-to-wake window); &still draws one fixed pose with
// no spin (the paper's pictures are taken this way, by ../figures/shoot.cjs) and sets window.READY.
const Q = new URLSearchParams(location.search), STILL = Q.has('still'), EMBED = Q.has('embed');
const IDS = ['six-plan', 'six-phase', 'four', 'woodpile', 'through', 'crown', 'gap', 'kelvin', 'diamond', 'voronoi', 'diamond-rings', 'ramp', 'cube-lit', 'cube-bridged', 'cube-city', 'phys-48', 'phys-72d'];
const AXES = [['east', '#d0652b'], ['north', '#7c4dbd'], ['ana', '#16928d']];
// up (the fourth direction, off the ground) is drawn slanted, along this direction of the 3D view
const UP = [-0.70, -0.45, 0.55].map((v, _, a) => v / Math.hypot(...a));
document.body.classList.toggle('still', STILL); document.body.classList.toggle('embed', EMBED);
const key = document.getElementById('key');
key.addEventListener('click', () => { const on = document.body.classList.toggle('keyed'); key.setAttribute('aria-expanded', on); key.textContent = on ? 'hide key' : 'key'; });
const cv = document.getElementById('c'), g = cv.getContext('2d'), sel = document.getElementById('sel');
let S = null, yaw = +(Q.get('yaw') ?? -0.62), pitch = +(Q.get('pitch') ?? 0.42), zoom = 1, spin = !STILL, last = 0;

for (const id of IDS) { const o = document.createElement('option'); o.value = o.textContent = id; sel.append(o); }
sel.addEventListener('change', () => { history.replaceState(null, '', `?s=${sel.value}`); load(sel.value); });

async function load(id) {
  sel.value = id;
  S = await (await fetch(`data/${id}.json`)).json();
  const L = document.getElementById('legend');
  L.innerHTML = `<b>${S.label}</b>` + S.legend.map(([c, t]) => `<div><i style="background:${c}"></i>${t}</div>`).join('');
  draw();
  if (STILL) { await new Promise((r) => requestAnimationFrame(r)); window.READY = true; }
}

function size() {
  const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  return { w: cv.width, h: cv.height, d };
}
/** view coordinates: ana (z) is the screen's vertical, as in DICE; turn by yaw about it, tip by pitch */
function project(p, k) {
  const x0 = p[0] + p[3] * UP[0] - S.centre[0] - S.centre[3] * UP[0], y0 = p[1] + p[3] * UP[1] - S.centre[1] - S.centre[3] * UP[1], z0 = p[2] + p[3] * UP[2] - S.centre[2] - S.centre[3] * UP[2];
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x = cy * x0 - sy * y0, yd = sy * x0 + cy * y0;          // yd: into the screen before the tip
  const y = cp * z0 - sp * yd, depth = sp * z0 + cp * yd;
  const D = 3.2 * S.radius, f = k.scale * D / (D + depth);
  return [k.cx + x * f, k.cy - y * f, depth];
}
function draw() {
  if (!S) return;
  const { w, h, d } = size();
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fbfbf9'; g.fillRect(0, 0, w, h);
  const k = { cx: w / 2, cy: h / 2 + (STILL ? 0.04 * h : 0.02 * h), scale: (0.43 * Math.min(w, h) * zoom) / S.radius };
  const list = S.segs.map((s) => { const a = project([s[0], s[1], s[2], s[3]], k), b = project([s[4], s[5], s[6], s[7]], k); return [a, b, s[8], s[9], s[10], (a[2] + b[2]) / 2]; });
  list.sort((p, q) => q[5] - p[5]);
  g.lineCap = 'round';
  for (const [a, b, ci, lw, al, dep] of list) {
    const fade = Math.max(0.35, Math.min(1, 0.75 - dep / (2.4 * S.radius)));   // nearer is darker
    g.globalAlpha = al * fade; g.strokeStyle = S.cols[ci]; g.lineWidth = lw * d * (STILL ? 1.15 : 1);
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  }
  g.globalAlpha = 1;
  gizmo(w, h, d);
}
function gizmo(w, h, d) {
  if (EMBED) d *= Math.max(0.65, Math.min(1, cv.clientWidth / 420));   // a small window gets a small gizmo
  const o = [44 * d, h - 30 * d], L = 20 * d, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const dirs = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v, i) => [v, ...AXES[i]]);
  if (S.upAxis) dirs.push([UP, 'up', '#c9961a']);
  g.font = `${11 * d}px system-ui, sans-serif`;
  for (const [v, name, col] of dirs) {
    const x = cy * v[0] - sy * v[1], yd = sy * v[0] + cy * v[1], y = cp * v[2] - sp * yd;
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.6 * d;
    g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(o[0] + x * L, o[1] - y * L); g.stroke();
    g.fillText(name, Math.max(2 * d, o[0] + x * (L + 4 * d) - (x < 0 ? g.measureText(name).width : 0)), o[1] - y * (L + 4 * d) + 4 * d);
  }
}
// turning: drag; zoom: wheel or pinch; any touch stops the slow spin
const ptrs = new Map(); let pinch0 = 0, zoom0 = 1;
cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); spin = false;
  if (ptrs.size === 2) { const [p, q] = [...ptrs.values()]; pinch0 = Math.hypot(p[0] - q[0], p[1] - q[1]); zoom0 = zoom; } });
cv.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return; const [px, py] = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 2) { const [p, q] = [...ptrs.values()]; zoom = Math.max(0.4, Math.min(6, zoom0 * Math.hypot(p[0] - q[0], p[1] - q[1]) / pinch0)); }
  else { yaw += (e.clientX - px) * 0.01; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - py) * 0.01)); }
  draw();
});
const up = (e) => ptrs.delete(e.pointerId); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', (e) => { e.preventDefault(); spin = false; zoom = Math.max(0.4, Math.min(6, zoom * Math.exp(-e.deltaY * 0.0015))); draw(); }, { passive: false });
addEventListener('resize', draw);
function tick(t) { if (spin && S) { yaw += Math.min(0.05, (t - last) / 1000) * 0.25; draw(); } last = t; requestAnimationFrame(tick); }
if (!STILL) requestAnimationFrame(tick);
load(IDS.includes(Q.get('s')) ? Q.get('s') : IDS[0]);
