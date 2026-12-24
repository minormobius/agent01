// loom.js — one sequence, many pictures. A picture is four independent choices:
//   period  k letters per packet (2k bits)
//   phase   which letter the first packet starts on, 0 … k-1
//   glyph   what a packet becomes: a colour, a syllable, a note
//   layout  where packet number i lands on the plane
// Pure functions, no DOM; loom.selftest.mjs checks them in node.

const CODE = { A: 0, C: 1, G: 2, T: 3 };
const LETTERS = 'ACGT';

// Packet values: letters read as base-4 digits, first letter most significant. -1 if the
// packet holds anything but A, C, G, T.
export function packets(seq, k, phase = 0) {
  const n = Math.max(0, Math.floor((seq.length - phase) / k)), out = new Int32Array(n);
  for (let p = 0; p < n; p++) {
    let v = 0;
    for (let j = 0; j < k; j++) { const c = CODE[seq[phase + p * k + j]]; if (c === undefined) { v = -1; break; } v = v * 4 + c; }
    out[p] = v;
  }
  return out;
}

export function word(v, k) {
  let s = '';
  for (let j = 0; j < k; j++) { s = LETTERS[v % 4] + s; v = Math.floor(v / 4); }
  return s;
}

// Chaos-game coordinates of a word (Jeffrey 1990): corners A(0,0) C(0,1) G(1,1) T(1,0),
// each letter halving the square. Returned as integer cell [x, y] on a 2^k grid, so words
// that begin alike land near each other.
const BX = [0, 0, 1, 1], BY = [0, 1, 1, 0];
export function cgrCell(v, k) {
  let x = 0, y = 0;
  for (let j = 0; j < k; j++) { const d = Math.floor(v / 4 ** (k - 1 - j)) % 4; x = x * 2 + BX[d]; y = y * 2 + BY[d]; }
  return [x, y];
}

// The word that owns chaos-game cell (x, y): cgrCell's inverse.
const DIGIT = [[0, 1], [3, 2]]; // DIGIT[bx][by]
export function cgrValue(x, y, k) {
  let v = 0;
  for (let j = k - 1; j >= 0; j--) v = v * 4 + DIGIT[(x >> j) & 1][(y >> j) & 1];
  return v;
}

// Hilbert curve on a 2^order square: consecutive d are always neighbouring cells.
export function hilbertD2XY(order, d) {
  let x = 0, y = 0, t = d;
  for (let s = 1; s < (1 << order); s *= 2) {
    const rx = 1 & (t >> 1), ry = 1 & (t ^ rx);
    if (ry === 0) { if (rx === 1) { x = s - 1 - x; y = s - 1 - y; } [x, y] = [y, x]; }
    x += s * rx; y += s * ry; t >>= 2;
  }
  return [x, y];
}
export function hilbertXY2D(order, x, y) {
  let d = 0;
  for (let s = (1 << order) >> 1; s > 0; s >>= 1) {
    const rx = (x & s) > 0 ? 1 : 0, ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    if (ry === 0) { if (rx === 1) { x = s - 1 - x; y = s - 1 - y; } [x, y] = [y, x]; }
  }
  return d;
}

// Z-order (Morton): interleave the bits of x and y. Local on average, with long jumps.
export function mortonD2XY(d) {
  let x = 0, y = 0;
  for (let b = 0; b < 15; b++) { x |= ((d >> (2 * b)) & 1) << b; y |= ((d >> (2 * b + 1)) & 1) << b; }
  return [x, y];
}
export function mortonXY2D(x, y) {
  let d = 0;
  for (let b = 0; b < 15; b++) d |= (((x >> b) & 1) << (2 * b)) | (((y >> b) & 1) << (2 * b + 1));
  return d;
}

// Where n packets go. Returns the grid size, xy(i) and its inverse at(x, y) (-1 if empty).
// rows:   left to right, top to bottom, `width` packets a row
// snake:  the same, every other row reversed, so neighbours in sequence stay neighbours
// hilbert, morton: space-filling curves on the smallest 2^m square that holds n
export function layout(n, kind, width = 64) {
  if (kind === 'rows' || kind === 'snake') {
    const cols = Math.max(1, Math.min(width, n || 1)), rows = Math.max(1, Math.ceil(n / cols));
    const flip = (x, y) => (kind === 'snake' && y % 2 === 1 ? cols - 1 - x : x);
    return { cols, rows, xy: i => [flip(i % cols, Math.floor(i / cols)), Math.floor(i / cols)], at: (x, y) => { const i = y * cols + flip(x, y); return x >= 0 && x < cols && y >= 0 && i < n ? i : -1; } };
  }
  let order = 0; while (4 ** order < n) order++;
  const side = 1 << order, inside = (x, y) => x >= 0 && y >= 0 && x < side && y < side;
  if (kind === 'hilbert') return { cols: side, rows: side, order, xy: i => hilbertD2XY(order, i), at: (x, y) => { const i = inside(x, y) ? hilbertXY2D(order, x, y) : -1; return i < n ? i : -1; } };
  if (kind === 'morton') return { cols: side, rows: side, order, xy: i => mortonD2XY(i), at: (x, y) => { const i = inside(x, y) ? mortonXY2D(x, y) : -1; return i < n ? i : -1; } };
  throw new Error('unknown layout ' + kind);
}

// How many times each word occurs among the packets. Index by value; needs k ≤ 8.
export function tally(vals, k) {
  const counts = new Int32Array(4 ** k);
  for (const v of vals) if (v >= 0) counts[v]++;
  return counts;
}

// A packet as something sayable. Letters pair into consonant + vowel; an odd letter left
// over closes the word with a consonant. One word per value, so a repeat reads as a repeat.
const CONS = 'nkgt', VOWEL = 'aeou';
export function say(v, k) {
  if (v < 0) return '?'.repeat(Math.max(1, k >> 1));
  const w = word(v, k);
  if (k === 1) return w;
  let s = '';
  for (let j = 0; j + 1 < k; j += 2) s += CONS[CODE[w[j]]] + VOWEL[CODE[w[j + 1]]];
  return k % 2 ? s + CONS[CODE[w[k - 1]]] : s;
}

// A packet as a note: the first two letters pick one of sixteen steps of a pentatonic
// scale, the third (if there is one) picks the waveform. Returns { hz, wave }.
const PENTA = [0, 2, 4, 7, 9], WAVES = ['sine', 'triangle', 'square', 'sawtooth'];
export function note(v, k) {
  if (v < 0) return null;
  const w = word(v, k), step = k === 1 ? CODE[w[0]] * 4 : CODE[w[0]] * 4 + CODE[w[1]];
  const semis = 12 * Math.floor(step / 5) + PENTA[step % 5];
  return { hz: 196 * 2 ** (semis / 12), wave: WAVES[k >= 3 ? CODE[w[2]] : 0], step };
}

// Kyte–Doolittle hydropathy by one-letter amino acid; the codon glyph shades by it.
export const HYDROPATHY = { A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5, L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2 };
