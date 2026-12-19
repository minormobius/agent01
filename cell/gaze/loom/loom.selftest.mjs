// node cell/gaze/loom/loom.selftest.mjs — the loom's maps do what they say.
import assert from 'node:assert/strict';
import { packets, word, cgrCell, cgrValue, hilbertD2XY, hilbertXY2D, mortonD2XY, mortonXY2D, layout, tally, say, note, HYDROPATHY } from './loom.js';

// Packets and phases: a period-k reading has exactly k phases, and each letter belongs to
// one packet in each of them.
assert.deepEqual([...packets('ACGTACGT', 2)], [1, 11, 1, 11]);
assert.deepEqual([...packets('ACGTACGT', 2, 1)], [6, 12, 6]);
assert.deepEqual([...packets('ACNTAC', 3)], [-1, 49]);
assert.equal(word(49, 3), 'TAC');
for (let k = 1; k <= 8; k++) for (let v = 0; v < 4 ** k; v += Math.max(1, Math.floor(4 ** k / 97))) assert.equal(packets(word(v, k), k)[0], v);
assert.deepEqual([0, 1, 2].map(p => packets('ATGAAATAG', 3, p).length), [3, 2, 2]);

// Chaos game: one cell per word, and words with the same first letter share a quadrant.
for (const k of [1, 2, 4, 6]) {
  const seen = new Set();
  for (let v = 0; v < 4 ** k; v++) { const [x, y] = cgrCell(v, k); assert.ok(x >= 0 && y >= 0 && x < 2 ** k && y < 2 ** k); assert.equal(cgrValue(x, y, k), v); seen.add(x * 4096 + y); }
  assert.equal(seen.size, 4 ** k);
}
assert.deepEqual(['A', 'C', 'G', 'T'].map(l => cgrCell(packets(l, 1)[0], 1)), [[0, 0], [0, 1], [1, 1], [1, 0]]);
assert.deepEqual(cgrCell(packets('GAAA', 4)[0], 4), [8, 8]);

// Hilbert: a bijection whose consecutive cells always touch. Morton: a bijection.
for (const order of [1, 3, 6]) {
  const n = 4 ** order, seen = new Set();
  let [px, py] = hilbertD2XY(order, 0);
  for (let d = 0; d < n; d++) {
    const [x, y] = hilbertD2XY(order, d);
    assert.equal(hilbertXY2D(order, x, y), d);
    if (d) assert.equal(Math.abs(x - px) + Math.abs(y - py), 1, `hilbert step at ${d}`);
    seen.add(x * 4096 + y); [px, py] = [x, y];
  }
  assert.equal(seen.size, n);
}
for (let d = 0; d < 4096; d++) { const [x, y] = mortonD2XY(d); assert.equal(mortonXY2D(x, y), d); assert.ok(x < 64 && y < 64); }

// Layouts: xy and at are inverses, nothing lands twice, snake keeps neighbours adjacent.
for (const kind of ['rows', 'snake', 'hilbert', 'morton']) {
  const n = 1000, L = layout(n, kind, 37), seen = new Set();
  for (let i = 0; i < n; i++) { const [x, y] = L.xy(i); assert.ok(x < L.cols && y < L.rows, kind); assert.equal(L.at(x, y), i, `${kind} ${i}`); seen.add(x * 4096 + y); }
  assert.equal(seen.size, n);
  assert.equal(L.at(-1, 0), -1); assert.equal(L.at(L.cols - 1, L.rows - 1) < n, true);
}
{
  const S = layout(1000, 'snake', 37);
  for (let i = 1; i < 1000; i++) { const [a, b] = S.xy(i - 1), [c, d] = S.xy(i); assert.equal(Math.abs(a - c) + Math.abs(b - d), 1); }
  assert.deepEqual([layout(1000, 'hilbert').cols, layout(1024, 'hilbert').cols, layout(1025, 'hilbert').cols], [32, 32, 64]);
}

// The point of choosing a row width: when it matches a repeat's period, the repeat stands
// in columns. A 61-letter unit repeated 12 times, 61 packets a row, period 1.
{
  let seed = 3; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let unit = ''; for (let i = 0; i < 61; i++) unit += 'ACGT'[Math.floor(rnd() * 4)];
  const vals = packets(unit.repeat(12), 1), at61 = layout(vals.length, 'rows', 61), at60 = layout(vals.length, 'rows', 60);
  const constantColumns = L => { let c = 0; for (let x = 0; x < L.cols; x++) { let same = true; for (let y = 1; y < 12; y++) if (L.at(x, y) >= 0 && vals[L.at(x, y)] !== vals[L.at(x, 0)]) same = false; if (same) c++; } return c; };
  assert.equal(constantColumns(at61), 61);
  assert.ok(constantColumns(at60) < 10);
}

// Tally, words and notes.
assert.deepEqual([...tally(packets('ACGTACGTAA', 2), 2)].filter(Boolean), [1, 2, 2]);
for (const k of [2, 3, 5, 8]) { const seen = new Set(); for (let v = 0; v < Math.min(4 ** k, 4096); v++) seen.add(say(v, k)); assert.equal(seen.size, Math.min(4 ** k, 4096), `say is one-to-one at ${k}`); }
assert.equal(say(packets('TAG', 3)[0], 3), 'tag');
assert.equal(say(packets('ATGAAACC', 8)[0], 8), 'nuganake');
assert.equal(say(-1, 4), '??');
assert.equal(note(-1, 3), null);
assert.equal(note(0, 1).hz, 196);
assert.ok(note(packets('TT', 2)[0], 2).hz > note(packets('AA', 2)[0], 2).hz * 5);
assert.deepEqual(['sine', 'triangle', 'square', 'sawtooth'], ['A', 'C', 'G', 'T'].map(l => note(packets('AA' + l, 3)[0], 3).wave));
assert.equal(Object.keys(HYDROPATHY).length, 20);

console.log('loom.selftest: ok');
