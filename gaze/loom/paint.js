// paint.js — the loom's colours and its painter, shared by the loom, the pattern cards and
// the landing, so a picture looks the same wherever it is drawn. render() is pure (it fills
// an RGBA buffer); paint() puts that buffer on a canvas at one pixel per packet.
import { translate } from '../gaze.js';
import { packets, tally, word, cgrCell, layout as layoutOf, HYDROPATHY } from './loom.js';

export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const BLUE = hex('#338ced'), ORANGE = hex('#e76624'), MID = hex('#8a8f98'), INK = hex('#0b1220'), WHITE = [255, 255, 255];
export const CREAM = hex('#fff1c9'), GAP = hex('#2a313c'), NAVY = hex('#17294a'), PALE = hex('#e3f0ff');
export const diverge = t => (t < .5 ? mix(BLUE, MID, t * 2) : mix(MID, ORANGE, (t - .5) * 2));
export const shade = (c, y) => (y < .5 ? mix(mix(INK, c, .42), c, y * 2) : mix(c, WHITE, (y - .5) * 1.15));
export const ramp = t => (t < .5 ? mix(NAVY, BLUE, t * 2) : mix(BLUE, PALE, (t - .5) * 2));
export const rgb = c => `rgb(${c.map(Math.round).join(',')})`;
export const gradient = (f, n = 6) => `linear-gradient(90deg,${Array.from({ length: n + 1 }, (_, i) => rgb(f(i / n))).join(',')})`;
export const hydro = aa => mix(INK, diverge((HYDROPATHY[aa] + 4.5) / 9), .78); // the codon glyph, stops aside
export const LETTER = [0, 1, 2, 3].map(v => { const [x, y] = cgrCell(v, 1); return shade(diverge(x), y); }); // A, C, G, T

// One phase of one period: its packets, how often each word occurs, and (at period 3) its stops.
export function phaseOf(seq, k, p) {
  const vals = packets(seq, k, p), counts = tally(vals, k);
  let distinct = 0, max = 0;
  for (let v = 0; v < counts.length; v++) { if (counts[v]) distinct++; if (counts[v] > max) max = counts[v]; }
  return { vals, counts, distinct, max, stops: k === 3 ? counts[48] + counts[50] + counts[56] : 0 }; // TAA, TAG, TGA
}

export function colourOf(v, k, glyph, ph) {
  if (glyph === 'gc') { let gc = 0, x = v; for (let j = 0; j < k; j++) { const d = x % 4; if (d === 1 || d === 2) gc++; x = Math.floor(x / 4); } return ramp(gc / k); }
  if (glyph === 'recur') return ramp(ph.max > 1 ? Math.log(Math.max(1, ph.counts[v])) / Math.log(ph.max) : 0);
  if (glyph === 'codon' && k === 3) { const aa = translate(word(v, 3)); return aa === '*' ? CREAM : hydro(aa); }
  const [x, y] = cgrCell(v, k), m = 2 ** k - 1;
  return shade(diverge(x / m), y / m);
}
export function table(k, glyph, ph) {
  const n = 4 ** k, t = new Uint8ClampedArray(n * 3);
  for (let v = 0; v < n; v++) { if (glyph === 'recur' && !ph.counts[v]) continue; const c = colourOf(v, k, glyph, ph); t[v * 3] = c[0]; t[v * 3 + 1] = c[1]; t[v * 3 + 2] = c[2]; }
  return t;
}

// The picture as RGBA, one pixel per packet. opts: { k, layout, width, glyph }. The chaos
// game needs only ph.counts and ph.max; every other layout needs ph.vals. maxRows crops row
// layouts. Returns { cols, rows, lay, data }.
export function render(ph, { k, layout, width = 64, glyph = 'identity' }, maxRows = Infinity) {
  let cols, rows, lay = null, data;
  const put = (o, c) => { data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = 255; };
  if (layout === 'cgr') {
    cols = rows = 2 ** k; data = new Uint8ClampedArray(cols * rows * 4);
    const lm = Math.log(1 + ph.max) || 1;
    for (let v = 0; v < ph.counts.length; v++) {
      const c = ph.counts[v]; if (!c) continue;
      const [x, y] = cgrCell(v, k);
      put(((rows - 1 - y) * cols + x) * 4, ramp(Math.log(1 + c) / lm)); // A bottom left, as the chaos game is usually drawn
    }
  } else {
    const n = ph.vals.length;
    lay = layoutOf(n, layout, width); cols = lay.cols; rows = Math.min(lay.rows, maxRows);
    if (lay.order !== undefined) { // a curve rarely fills its square: keep only the part in use
      let mx = 0, my = 0; for (let i = 0; i < n; i++) { const [x, y] = lay.xy(i); if (x > mx) mx = x; if (y > my) my = y; }
      cols = mx + 1; rows = my + 1;
    }
    data = new Uint8ClampedArray(cols * rows * 4);
    const t = table(k, glyph, ph);
    for (let i = 0; i < n; i++) {
      const [x, y] = lay.xy(i); if (y >= rows) continue;
      const v = ph.vals[i];
      put((y * cols + x) * 4, v < 0 ? GAP : [t[v * 3], t[v * 3 + 1], t[v * 3 + 2]]);
    }
  }
  return { cols, rows, lay, data };
}

export function paint(canvas, ph, opts, maxRows) {
  const r = render(ph, opts, maxRows);
  canvas.width = r.cols; canvas.height = r.rows;
  canvas.getContext('2d').putImageData(new ImageData(r.data, r.cols, r.rows), 0, 0);
  return r;
}
