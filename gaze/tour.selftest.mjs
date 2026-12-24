// node gaze/tour.selftest.mjs — the introduction's sentences are true of the sequences it draws.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sixFrames, translate, lagIdentity } from './gaze.js';
import { packets } from './loom/loom.js';

const T = JSON.parse(fs.readFileSync(new URL('./tour.json', import.meta.url), 'utf8'));
assert.deepEqual(Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v.seq.length])), { frames: 6600, codons: 1926, repeat: 1586, recode: 9100, quiz: 240 });
for (const v of Object.values(T)) assert.match(v.seq, /^[ACGT]+$/);

// "Read it in threes": twelve annotated genes; nine sit under a bar on their own strand, three
// leave none (all three are shorter than 300 letters), and six bars have no gene.
{
  const fr = sixFrames(T.frames.seq, undefined, 300), inFrame = (o, g) => (((g.s - o.start) % 3) + 3) % 3 === 0, cover = g => Math.max(0, ...fr.filter(f => f.strand === g.d).flatMap(f => f.orfs).filter(o => inFrame(o, g)).map(o => Math.min(o.end, g.e) - Math.max(o.start, g.s))) / (g.e - g.s);
  assert.equal(T.frames.genes.length, 12);
  for (const g of T.frames.genes) assert.equal((g.e - g.s) % 3, 0, `${g.n} is a whole number of triplets`);
  const long = T.frames.genes.filter(g => cover(g) > 0.9), short = T.frames.genes.filter(g => g.e - g.s < 300);
  assert.equal(long.length, 9); assert.equal(short.length, 5);
  assert.equal(T.frames.genes.filter(g => cover(g) === 0).length, 3);
  assert.ok(T.frames.genes.some(g => g.d > 0) && T.frames.genes.some(g => g.d < 0));
  // fifteen bars in all, so six of them have no gene under them
  const bars = fr.flatMap(f => f.orfs.map(o => ({ d: f.strand, ...o }))), owns = o => T.frames.genes.some(g => g.d === o.d && inFrame(o, g) && Math.min(o.end, g.e) - Math.max(o.start, g.s) > 0.9 * (g.e - g.s));
  assert.equal(bars.length, 15); assert.equal(bars.filter(o => !owns(o)).length, 6);
}

// "The cut matters": one cut has a single stop, the last triplet; the others stop within eight.
{
  const cuts = [0, 1, 2].map(p => translate(T.codons.seq, p));
  assert.deepEqual(cuts.map(a => [...a].filter(c => c === '*').length), [1, 18, 50]);
  assert.equal(cuts[0].indexOf('*'), cuts[0].length - 1);
  assert.ok(cuts[1].indexOf('*') < 8 && cuts[2].indexOf('*') < 8);
}

// "Repeats line up": of every width on the slider, 61 matches the row above most, well over chance.
{
  const v = packets(T.repeat.seq, 1), above = w => { let s = 0, t = 0; for (let i = w; i < v.length; i++) { t++; if (v[i] === v[i - w]) s++; } return s / t; };
  let best = 40; for (let w = 40; w <= 80; w++) if (above(w) > above(best)) best = w;
  assert.equal(best, 61); assert.ok(above(61) > 0.38 && above(48) < 0.3);
  const lag = lagIdentity(T.repeat.seq, 120); assert.equal(lag.lags[lag.excess.indexOf(Math.max(...lag.excess))], 61);
}

// "When the rules bend": read with TGA as a stop the longest open stretch is 1,302 letters;
// without it, two stretches of 5,505 and 3,162 appear, one on each strand, under the two genes.
{
  const longest = stops => sixFrames(T.recode.seq, stops, 300).flatMap(f => f.orfs.map(o => ({ d: f.strand, len: o.end - o.start, ...o }))).sort((a, b) => b.len - a.len);
  assert.equal(longest(['TAA', 'TAG', 'TGA'])[0].len, 1302);
  const [a, b] = longest(['TAA', 'TAG']);
  assert.deepEqual([a.len, b.len, a.d, b.d], [5505, 3162, 1, -1]);
  for (const o of [a, b]) assert.ok(T.recode.genes.some(g => g.d === o.d && (((g.s - o.start) % 3) + 3) % 3 === 0 && Math.min(o.end, g.e) - Math.max(o.start, g.s) > 0.95 * (g.e - g.s)));
}

// The drill taste: the annotated span is a tRNA and carries the arm the page lights up.
assert.equal(T.quiz.name.slice(0, 4), 'tRNA');
assert.match(T.quiz.seq.slice(T.quiz.f[0], T.quiz.f[1]), /GTTC[AG]A/);

console.log('tour.selftest: ok');
