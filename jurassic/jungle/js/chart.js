// The river plain on a piece of paper: forest, channels, and the water as high as it
// stands today, which at the top of the flood is half the map.
import { heightAt, courses, coverAt, WIDE, LONG, W2, L2 } from '../engine/land.js';
import { clamp, lerp, smooth } from '../engine/maths.js';

const CELL = 12.5, NX = WIDE / CELL, NZ = LONG / CELL, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
let H = null, G = null, LINES = null, busy = null;
/** Survey it once, a few milliseconds at a time. */
export function survey() {
  return busy ||= (async () => {
    const h = new Float32Array(NX * NZ), g = new Uint8Array(NX * NZ), Q = {}; let t = performance.now();
    for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) { const x = (i + .5) * CELL - W2, z = (j + .5) * CELL - L2, k = j * NX + i; h[k] = heightAt(x, z, Q); g[k] = coverAt(x, z, Q) * 255; } if (performance.now() - t > 7) { await new Promise((r) => setTimeout(r)); t = performance.now(); } }
    LINES = courses(25); H = h; G = g; return true;
  })();
}
const sheet = typeof document === 'undefined' ? null : document.createElement('canvas'); let inked = '';
const DEEP = [88, 52, 28], SHOAL = [140, 92, 52], LOWG = [58, 92, 54], HIGHG = [126, 152, 88], LIGHT = [176, 184, 112];
function ink(w) {
  const key = w.water.toFixed(2); if (key === inked) return; inked = key; sheet.width = NX; sheet.height = NZ; const c = sheet.getContext('2d'), im = c.createImageData(NX, NZ), D = im.data;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, h = H[k], l = H[j * NX + Math.max(0, i - 1)], u = H[Math.max(0, j - 1) * NX + i], r = H[j * NX + Math.min(NX - 1, i + 1)], d = H[Math.min(NZ - 1, j + 1) * NX + i], sh = clamp(.5 + (r - l) * .16 + (d - u) * .16, .2, .84), dep = w.water - h; let C = mix(LOWG, HIGHG, smooth(.2, 4.2, h)); C = mix(LIGHT, C, .35 + .65 * G[k] / 255); C = C.map((q) => q * (.70 + .58 * sh)); if (dep > 0) C = mix(mix(SHOAL, C, .18 * smooth(.9, 0, dep)), DEEP, smooth(.5, 3, dep)); D[k * 4] = C[0]; D[k * 4 + 1] = C[1]; D[k * 4 + 2] = C[2]; D[k * 4 + 3] = 255; }
  c.putImageData(im, 0, 0);
}
/** Draw it. o: { you: {x, z, yaw}, show: kind, tone, nest }. A wide canvas gets the map lying down, with north on the left. */
export function chart(canvas, w, o = {}) {
  if (!H) return false; const dpr = Math.min(2, self.devicePixelRatio || 1), cw = canvas.clientWidth, ch = canvas.clientHeight, lie = cw > ch; canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); ink(w);
  const P = lie ? (x, z) => [(z + L2) / LONG * cw, (W2 - x) / WIDE * ch] : (x, z) => [(x + W2) / WIDE * cw, (z + L2) / LONG * ch], m = (lie ? cw : ch) / LONG, turn = lie ? -Math.PI / 2 : 0;
  c.imageSmoothingQuality = 'high'; if (lie) { c.save(); c.translate(0, ch); c.rotate(-Math.PI / 2); c.drawImage(sheet, 0, 0, ch, cw); c.restore(); } else c.drawImage(sheet, 0, 0, cw, ch);
  // creeks are narrower than a cell, so they get a line
  c.lineCap = c.lineJoin = 'round'; for (const L of LINES) for (let i = 1; i < L.pts.length; i++) { const a = L.pts[i - 1], b = L.pts[i]; if (L.kind !== 'spur' || w.water - Math.min(a.bed, b.bed) < .06) continue; c.strokeStyle = 'rgb(104, 64, 35)'; c.lineWidth = Math.max(1.2, b.w * 2 * m); c.beginPath(); c.moveTo(...P(a.x, a.z)); c.lineTo(...P(b.x, b.z)); c.stroke(); }
  const dot = (x, z, r, f, s = '#0f1c16') => { const [a, b] = P(x, z); c.beginPath(); c.arc(a, b, r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 1.4; c.strokeStyle = s; c.stroke(); };
  if (o.show) for (const b of w.bands) if (b.k === o.show && b.n > 0) dot(b.x, b.z, (2.4 + Math.sqrt(b.n) * 1.3) * clamp(Math.max(cw, ch) / 480, .7, 1.1), o.tone || '#f6c453');
  for (const b of w.graves) { const [x, y] = P(b.x, b.z); c.strokeStyle = '#0f1c16'; c.lineWidth = 4.2; const X = () => { c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4); c.stroke(); }; X(); c.strokeStyle = '#fff'; c.lineWidth = 2; X(); }
  if (o.nest) { const [x, y] = P(o.nest.x, o.nest.z); c.beginPath(); c.ellipse(x, y, 5, 3.6, 0, 0, 7); c.fillStyle = '#f0e9d3'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#0f1c16'; c.stroke(); }
  const y = o.you; if (y) { const [a, b] = P(y.x, y.z); c.beginPath(); c.arc(a, b, 11, 0, 7); c.fillStyle = 'rgba(15, 28, 22, .6)'; c.fill(); c.save(); c.translate(a, b); c.rotate(-y.yaw + turn); c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, 6); c.lineTo(-3, 0); c.lineTo(-6, -6); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  // five hundred metres, and which way is north
  const k = 500 * m, bx = lie ? 12 : cw - k - 10, by = ch - 12; c.fillStyle = 'rgba(15, 28, 22, .66)'; c.fillRect(bx - 6, by - 19, k + 12, 25); c.fillStyle = '#fff'; c.fillRect(bx, by - 3, k, 2.5); c.font = '700 12px Overpass, sans-serif'; c.textAlign = 'center'; c.fillText('500 m', bx + k / 2, by - 6.5);
  const nx = lie ? 18 : cw - 20, ny = 20; c.save(); c.translate(nx, ny); c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fillStyle = 'rgba(15, 28, 22, .66)'; c.fill(); c.rotate(turn); c.beginPath(); c.moveTo(0, -9); c.lineTo(4, -1); c.lineTo(-4, -1); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); c.fillStyle = '#fff'; c.font = '800 11px Overpass, sans-serif'; c.fillText('N', nx + (lie ? 4.5 : 0), ny + (lie ? 4 : 9)); return P;
}
