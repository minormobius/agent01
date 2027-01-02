// The valley on a piece of paper: plain, woods, river and sea, with the water as high as
// it stands today, and on the last day as far up as the wave has come.
import { heightAt, coverAt, courses, WIDE, LONG, W2, L2 } from '../engine/land.js';
import { clamp, lerp, smooth } from '../engine/maths.js';

const CELL = 12.5, NX = WIDE / CELL, NZ = LONG / CELL, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
let H = null, G = null, LINES = null, busy = null, slice = 7;
/** Survey it once, a few milliseconds at a time, or in bigger bites when somebody is waiting for it. */
export function survey(ms) {
  if (ms) slice = ms;
  return busy ||= (async () => {
    const h = new Float32Array(NX * NZ), g = new Uint8Array(NX * NZ), Q = {}; let t = performance.now();
    for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) { const x = (i + .5) * CELL - W2, z = (j + .5) * CELL - L2, k = j * NX + i; h[k] = heightAt(x, z, Q); g[k] = clamp(coverAt(x, z, Q)) * 255; } if (performance.now() - t > slice) { await new Promise((r) => setTimeout(r)); t = performance.now(); } }
    LINES = courses(25); H = h; G = g; return true;
  })();
}
const sheet = typeof document === 'undefined' ? null : document.createElement('canvas'); let inked = '';
const DEEP = [38, 84, 112], SHOAL = [98, 142, 148], FLOOR = [104, 128, 74], UP = [158, 150, 98], WOOD = [52, 86, 50], BURNT = [74, 64, 56], FERN = [110, 142, 62];
function ink(w) {
  const key = [w.water.toFixed(2), w.b[1] > .2 ? Math.round(w.b[0] / 20) : '', w.age.toFixed(1)].join(); if (key === inked) return; inked = key; sheet.width = NX; sheet.height = NZ; const c = sheet.getContext('2d'), im = c.createImageData(NX, NZ), D = im.data, burnt = w.age >= 1 ? smooth(2.6, 1.3, w.age) : w.age, fern = w.age > 1.2 ? burnt * smooth(1.2, 1.55, w.age) : 0;
  const lev = new Float32Array(NX); for (let i = 0; i < NX; i++) lev[i] = w.at((i + .5) * CELL - W2);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, h = H[k], l = H[j * NX + Math.max(0, i - 1)], u = H[Math.max(0, j - 1) * NX + i], r = H[j * NX + Math.min(NX - 1, i + 1)], d = H[Math.min(NZ - 1, j + 1) * NX + i], sh = clamp(.5 + (r - l) * .09 + (d - u) * .09, .2, .84), dep = lev[i] - h; let C = mix(FLOOR, UP, smooth(1.5, 12, h)); C = mix(C, WOOD, .78 * G[k] / 255); C = mix(mix(C, BURNT, .85 * burnt), FERN, .8 * fern); C = C.map((q) => q * (.70 + .58 * sh)); if (dep > 0) C = mix(mix(SHOAL, C, .2 * smooth(.9, 0, dep)), DEEP, smooth(.5, 3.4, dep)); D[k * 4] = C[0]; D[k * 4 + 1] = C[1]; D[k * 4 + 2] = C[2]; D[k * 4 + 3] = 255; }
  c.putImageData(im, 0, 0);
}
/** Draw it. o: { you: {x, z, yaw}, show: kind, tone }. A tall canvas gets the map standing up, with north on the right. */
export function chart(canvas, w, o = {}) {
  if (!H) return false; const dpr = Math.min(2, self.devicePixelRatio || 1), cw = canvas.clientWidth, ch = canvas.clientHeight, up = ch > cw; canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); ink(w);
  const P = up ? (x, z) => [(L2 - z) / LONG * cw, (x + W2) / WIDE * ch] : (x, z) => [(x + W2) / WIDE * cw, (z + L2) / LONG * ch], m = (up ? ch : cw) / WIDE, turn = up ? Math.PI / 2 : 0;
  c.imageSmoothingQuality = 'high'; if (up) { c.save(); c.translate(cw, 0); c.rotate(Math.PI / 2); c.drawImage(sheet, 0, 0, ch, cw); c.restore(); } else c.drawImage(sheet, 0, 0, cw, ch);
  // creeks are narrower than a cell, so they get a line
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgb(72, 118, 136)'; for (const L of LINES) if (L.kind === 'spur' || L.kind === 'side') { c.beginPath(); L.pts.forEach((p, i) => { const [a, b] = P(p.x, p.z); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.lineWidth = Math.max(1.2, L.pts[L.pts.length >> 1].w * 1.6 * m); c.stroke(); }
  const dot = (x, z, r, f, s = '#1a1f1c') => { const [a, b] = P(x, z); c.beginPath(); c.arc(a, b, r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 1.4; c.strokeStyle = s; c.stroke(); }, size = clamp(Math.max(cw, ch) / 480, .7, 1.1);
  if (o.show) for (const b of w.bands) if (b.k === o.show && b.n > 0) dot(b.x, b.z, (2.6 + Math.sqrt(b.n) * 1.5) * size, o.tone || '#f6c453');
  for (const h of w.holes) if (h.own) { const [x, y] = P(h.x, h.z); c.beginPath(); c.arc(x, y + 2, 5, Math.PI, 0); c.closePath(); c.fillStyle = '#1a1f1c'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#f0e9d3'; c.stroke(); }
  for (const n of w.nests) if (n.yr === w.year) { const [x, y] = P(n.x, n.z); c.beginPath(); c.ellipse(x, y, 5, 3.6, 0, 0, 7); c.fillStyle = '#f0e9d3'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#1a1f1c'; c.stroke(); }
  for (const b of w.bones) if (b.who) { const [x, y] = P(b.x, b.z), X = () => { c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4); c.stroke(); }; c.strokeStyle = '#1a1f1c'; c.lineWidth = 4.2; X(); c.strokeStyle = '#fff'; c.lineWidth = 2; X(); }
  const y = o.you; if (y) { const [a, b] = P(y.x, y.z); c.beginPath(); c.arc(a, b, 11, 0, 7); c.fillStyle = 'rgba(26, 31, 28, .6)'; c.fill(); c.save(); c.translate(a, b); c.rotate(-y.yaw + turn); c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, 6); c.lineTo(-3, 0); c.lineTo(-6, -6); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  const k = 500 * m, bx = 12, by = ch - 12; c.fillStyle = 'rgba(26, 31, 28, .66)'; c.fillRect(bx - 6, by - 19, k + 12, 25); c.fillStyle = '#fff'; c.fillRect(bx, by - 3, k, 2.5); c.font = '700 12px Overpass, sans-serif'; c.textAlign = 'center'; c.fillText('500 m', bx + k / 2, by - 6.5);
  const nx = 20, ny = 20; c.save(); c.translate(nx, ny); c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fillStyle = 'rgba(26, 31, 28, .66)'; c.fill(); c.rotate(turn); c.beginPath(); c.moveTo(0, -10); c.lineTo(4, -2); c.lineTo(-4, -2); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); c.fillStyle = '#fff'; c.font = '800 11px Overpass, sans-serif'; c.fillText('N', nx - (up ? 4 : 0), ny + (up ? 4 : 9)); return P;
}
