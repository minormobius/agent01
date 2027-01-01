// The whole valley on a piece of paper: relief, rivers as full as they are today,
// and whoever you ask for. The game's map and the page's map are both this.
import { heightAt, courses, WIDE, LONG, W2, L2, FLOOD } from '../engine/land.js';
import { lush } from '../engine/land.js';
import { clamp, lerp, smooth } from '../engine/maths.js';

const CELL = 25, NX = WIDE / CELL, NZ = LONG / CELL, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
let H = null, G = null, WL = null, LINES = null, busy = null;
/** Survey the valley once, a few milliseconds at a time. */
export function survey() {
  return busy ||= (async () => {
    const h = new Float32Array(NX * NZ), g = new Uint8Array(NX * NZ), wl = new Uint8Array(NX * NZ), Q = {}; let t = performance.now();
    for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) { const x = (i + .5) * CELL - W2, z = (j + .5) * CELL - L2, k = j * NX + i; h[k] = heightAt(x, z, Q); g[k] = lush(x, z, Q) * 255; wl[k] = clamp(Q.wall || 0) * 255; } if (performance.now() - t > 7) { await new Promise((r) => setTimeout(r)); t = performance.now(); } }
    LINES = courses(40); H = h; G = g; WL = wl; return true;
  })();
}
const sheet = typeof document === 'undefined' ? null : document.createElement('canvas'); let inked = '';
function ink(w) {
  const key = w.dry.toFixed(1) + w.water.toFixed(1) + (w.ash > .3); if (key === inked) return; inked = key; sheet.width = NX; sheet.height = NZ; const c = sheet.getContext('2d'), im = c.createImageData(NX, NZ), D = im.data, dry = w.dry, ash = w.ash > .3 ? .55 : 0;
  const green = mix([104, 128, 82], [164, 150, 104], dry), pale = mix([186, 178, 142], [206, 190, 156], dry), rock = [150, 92, 74], water = [92, 138, 156];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, h = H[k], l = H[j * NX + Math.max(0, i - 1)], u = H[Math.max(0, j - 1) * NX + i], r = H[j * NX + Math.min(NX - 1, i + 1)], d = H[Math.min(NZ - 1, j + 1) * NX + i], sh = clamp(.5 + (r - l) * .035 + (d - u) * .035, .18, .86), up = smooth(4, 90, h); let C = mix(pale, green, clamp(G[k] / 255 * 1.35)); C = mix(C, rock, Math.max(up * .8, WL[k] / 255 * .9)); C = mix(C, [188, 188, 186], ash); const f = .62 + .72 * sh; C = h < w.water - .02 ? water : C.map((q) => q * f); D[k * 4] = C[0]; D[k * 4 + 1] = C[1]; D[k * 4 + 2] = C[2]; D[k * 4 + 3] = 255; }
  c.putImageData(im, 0, 0);
}
/**
 * Draw it. o: { you: {x, z, yaw}, life, kin: [], nest, hole, show: kind, hunters: [] }.
 * A wide canvas gets the map lying down, with north on the left.
 */
export function chart(canvas, w, o = {}) {
  if (!H) return false; const dpr = Math.min(2, self.devicePixelRatio || 1), cw = canvas.clientWidth, ch = canvas.clientHeight, lie = cw > ch; canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); ink(w);
  const P = lie ? (x, z) => [(z + L2) / LONG * cw, (W2 - x) / WIDE * ch] : (x, z) => [(x + W2) / WIDE * cw, (z + L2) / LONG * ch], m = (lie ? cw : ch) / LONG, turn = lie ? -Math.PI / 2 : 0;
  c.imageSmoothingQuality = 'high'; if (lie) { c.save(); c.translate(0, ch); c.rotate(-Math.PI / 2); c.drawImage(sheet, 0, 0, ch, cw); c.restore(); } else c.drawImage(sheet, 0, 0, cw, ch);
  // rivers: the bed as a pale line, and water lying in it as far as it reaches today
  c.lineCap = c.lineJoin = 'round'; for (const wet of [0, 1]) for (const L of LINES) for (let i = 1; i < L.pts.length; i++) { const a = L.pts[i - 1], b = L.pts[i], on = w.water - Math.min(a.bed, b.bed) > .06; if (wet && !on) continue; if (L.kind === 'spur' && !wet && i % 2) continue; const A = P(a.x, a.z), B = P(b.x, b.z); c.strokeStyle = wet ? '#4f8299' : 'rgba(226, 216, 190, .8)'; c.lineWidth = Math.max(wet ? 1.3 : 1.1, (b.w * 2 + (wet ? 0 : 8)) * m); c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); }
  const dot = (x, z, r, f, s = '#151b26') => { const [a, b] = P(x, z); c.beginPath(); c.arc(a, b, r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 1.4; c.strokeStyle = s; c.stroke(); };
  if (o.show) for (const b of w.bands) if (b.k === o.show && b.n > 0) dot(b.x, b.z, (2.2 + Math.sqrt(b.n) * 1.5) * clamp(Math.max(cw, ch) / 480, .66, 1), o.tone || '#f3dd8a');
  // what your family has left behind
  for (const b of w.bones) if (b.who) { const [x, y] = P(b.x, b.z); c.strokeStyle = '#151b26'; c.lineWidth = 4.2; const X = () => { c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4); c.stroke(); }; X(); c.strokeStyle = '#fff'; c.lineWidth = 2; X(); }
  for (const h of w.holes) if (h.own) { const [x, y] = P(h.x, h.z); c.beginPath(); c.arc(x, y + 2, 4.6, Math.PI, 0); c.closePath(); c.fillStyle = '#151b26'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = '#e6e8e1'; c.stroke(); }
  for (const n of w.nests) { const [x, y] = P(n.x, n.z); c.beginPath(); c.ellipse(x, y, 4.6, 3.2, 0, 0, 7); c.fillStyle = '#e6e8e1'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#151b26'; c.stroke(); }
  const y = o.you; if (y) { const [a, b] = P(y.x, y.z); c.beginPath(); c.arc(a, b, 11, 0, 7); c.fillStyle = 'rgba(21, 27, 38, .55)'; c.fill(); c.save(); c.translate(a, b); c.rotate(-y.yaw + turn); c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, 6); c.lineTo(-3, 0); c.lineTo(-6, -6); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  // one kilometre, and which way is north
  const k = 1000 * m, bx = lie ? 12 : cw - k - 10, by = ch - 12; c.fillStyle = 'rgba(21, 27, 38, .62)'; c.fillRect(bx - 6, by - 19, k + 12, 25); c.fillStyle = '#fff'; c.fillRect(bx, by - 3, k, 2.5); c.font = '700 12px Overpass, sans-serif'; c.textAlign = 'center'; c.fillText('1 km', bx + k / 2, by - 6.5);
  const nx = lie ? 18 : cw - 20, ny = 20; c.save(); c.translate(nx, ny); c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fillStyle = 'rgba(21, 27, 38, .62)'; c.fill(); c.rotate(turn); c.beginPath(); c.moveTo(0, -9); c.lineTo(4, -1); c.lineTo(-4, -1); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); c.fillStyle = '#fff'; c.font = '800 11px Overpass, sans-serif'; c.fillText('N', nx + (lie ? 4.5 : 0), ny + (lie ? 4 : 9)); return P;
}
export { FLOOD };
