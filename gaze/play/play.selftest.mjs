// node gaze/play/play.selftest.mjs — the game's arithmetic with known answers, and what the
// words claim about real sequence, held to the baked data. Offline.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FREQ, KEYS, HOME, RIFFS, riff, played, fits, grade, chart, judge, pick, lapse, tally } from './keys.js';
import { riffTrack, cardTrack, seqTrack, LIMIT } from './tracks.js';
import { CHECK } from '../cards/criteria.js';
import { revcomp } from '../gaze.js';

// ---- sound: partners in the helix are an octave or a fifth apart, and lanes rise in pitch
assert.equal(FREQ.T / FREQ.A, 2, 'A and T are an octave apart');
assert.ok(Math.abs(FREQ.G / FREQ.C - 1.5) < 0.003, 'C and G are a fifth apart');
assert.ok(FREQ.A < FREQ.C && FREQ.C < FREQ.G && FREQ.G < FREQ.T, 'pitch rises across the lanes');
assert.deepEqual([...'ACGT'].map(l => Object.keys(KEYS).filter(k => KEYS[k] === l).sort().join('')), ['ad', 'cf', 'gj', 'kt'], 'two keys a letter');
assert.equal(Object.values(HOME).join(''), 'DFJK');

// ---- the words
assert.equal(new Set(RIFFS.map(r => r.id)).size, RIFFS.length);
for (const r of RIFFS) {
  assert.match(r.seq, /^[ACGTR ]+$/, r.id); assert.match(played(r), /^[ACGT ]+$/, `${r.id}: playable`);
  assert.ok(grade(r, [...played(r).replace(/ /g, '')]).pass, `${r.id}: its own spelling passes`);
  for (const k of ['name', 'cue', 'what', 'why', 'matters']) assert.ok(r[k] && r[k].length > 3, `${r.id}.${k}`);
}
assert.ok(fits('R', 'A') && fits('R', 'G') && !fits('R', 'C') && !fits('A', '') && !fits('X', 'A'));
const tarm = riff('tarm');
assert.ok(grade(tarm, [...'GTTCGA']).pass && grade(tarm, [...'GTTCAA']).pass, 'either spelling of the T arm');
assert.deepEqual([grade(tarm, [...'GTTCCA']).pass, grade(tarm, [...'GTTCCA']).right], [false, 5]);
assert.ok(!grade(riff('start'), [...'AT']).pass && !grade(riff('start'), [...'ATGA']).pass, 'too few or too many letters fails');
assert.equal(grade(riff('stops'), [...'TAATAGTGA']).total, 9, 'rests are not letters');
assert.deepEqual(grade(riff('sd'), [...'AGGTGG']).marks, [true, true, true, false, true, true]);

// ---- a chart: one note a beat, rests keep time
const c = chart('ATG  AT', 120, 2); // half a second a beat
assert.deepEqual(c.notes.map(n => [n.l, n.t, n.at]), [['A', 2, 0], ['T', 2.5, 1], ['G', 3, 2], ['A', 4.5, 5], ['T', 5, 6]]);
assert.equal(c.end, 5.5); assert.equal(c.window, 0.16);
assert.ok(Math.abs(chart('AAAA', 200).window - 0.135) < 1e-9, 'the window narrows when notes come faster than it');
assert.deepEqual([judge(0.03), judge(-0.07), judge(0.1), judge(-0.16), judge(0.17), judge(0.1, 0.09)], ['exact', 'exact', 'near', 'near', null, null]);
// a press plays the earliest waiting note of its letter that is in reach, and nothing else
assert.equal(pick(c, 'A', 2.1), 0); assert.equal(pick(c, 'T', 2.1), -1, 'the T is not in reach yet'); assert.equal(pick(c, 'G', 2.1), -1);
c.notes[0].hit = 'near';
assert.equal(pick(c, 'A', 2.1), -1, 'a played note cannot be played twice'); assert.equal(pick(c, 'A', 4.4), 3); assert.equal(pick(c, 'A', 3.9), -1, 'rests keep time');
assert.equal(pick(c, 'T', 2.45), 1); c.notes[1].hit = 'exact';
// notes left behind are missed, once
assert.equal(lapse(c, 3.5), 1); assert.equal(c.notes[2].hit, 'missed'); assert.equal(lapse(c, 3.5), 0);
c.notes[3].hit = 'exact'; c.notes[4].hit = 'exact';
assert.deepEqual(tally(c), { total: 5, played: 4, exact: 3, best: 2, share: 0.8 });
// two of the same letter in a row: each press takes one
const d = chart('TT', 240); assert.equal(d.window, 0.1125);
assert.equal(pick(d, 'T', 2.0), 0); d.notes[0].hit = 'exact'; assert.equal(pick(d, 'T', 2.2), 1);

// ---- tracks
const rt = riffTrack(riff('stops'));
assert.equal(rt.text, 'TAA TAG TGA  TAA TAG TGA  TAA TAG TGA  TAA TAG TGA'); assert.equal(rt.marks.length, 4);
for (const m of rt.marks) assert.equal(rt.text.slice(m.a, m.b), 'TAA TAG TGA');
assert.equal(seqTrack('acgtnn-ACGT', 'x').text, 'ACGTACGT'); assert.equal(seqTrack('nnn'), null); assert.equal(seqTrack('A'.repeat(900)).text.length, LIMIT);

// ---- what the words say, against the baked examples
const deck = JSON.parse(fs.readFileSync(new URL('../cards/deck.json', import.meta.url), 'utf8'));
const tour = JSON.parse(fs.readFileSync(new URL('../tour.json', import.meta.url), 'utf8'));
const of = p => deck.cards.filter(x => x.p === p);
let playable = 0;
for (const card of deck.cards) {
  const t = cardTrack(card, card.p);
  if (!card.seq) { assert.equal(t, null); continue; }
  playable++;
  assert.ok(t.text.length <= LIMIT && /^[ACGT]+$/.test(t.text) && card.seq.includes(t.text), `${card.id}: the track is the card's letters`);
  for (const m of t.marks) assert.ok(m.a >= 0 && m.b <= t.text.length && m.b > m.a && m.label, `${card.id}: mark in range`);
  if (t.bars !== null) assert.ok(t.bars >= 0 && t.bars < t.text.length, `${card.id}: bars`);
}
// the T arm: in every transfer RNA example, where the page says
for (const card of of('trna')) { const m = cardTrack(card, '').marks[0]; assert.match(card.seq.slice(m.a, m.b), /^GTTC[AG]A$/, card.id); const gap = card.ans.f[1] - m.b; assert.ok(gap >= 15 && gap <= 18, `${card.id}: ${gap} letters to the end`); }
// the tail: some genes spell CCA out and some do not
const cca = of('trna').filter(card => card.seq.slice(card.ans.f[1] - 3, card.ans.f[1]) === 'CCA').length;
assert.ok(cca > 0 && cca < of('trna').length, `CCA is spelled out in ${cca} of ${of('trna').length}`);
// the landing site and the start: five letters of AGGAGG, four to ten before ATG, GTG or TTG
let atg = 0;
for (const card of of('gene-start')) {
  const t = cardTrack(card, ''), [sd, st] = t.marks;
  assert.ok('AGGAGG'.includes(t.text.slice(sd.a, sd.b)) && sd.b - sd.a === 5, card.id);
  assert.ok(st.a - sd.b >= 4 && st.a - sd.b <= 10, card.id); assert.match(t.text.slice(st.a, st.b), /^(ATG|GTG|TTG)$/, card.id);
  if (t.text.slice(st.a, st.b) === 'ATG') atg++; assert.equal(t.bars, st.a);
}
assert.ok(atg > of('gene-start').length / 2, 'most starts are ATG');
// the stops: every annotated gene in the introduction's lambda stretch ends on one of the three
const ends = { TAA: 0, TAG: 0, TGA: 0 };
for (const g of tour.frames.genes) { const w = g.d > 0 ? tour.frames.seq.slice(g.e - 3, g.e) : revcomp(tour.frames.seq.slice(g.s, g.s + 3)); assert.ok(w in ends, `${g.n} ends ${w}`); ends[w]++; }
// and each of those genes opens with a start triplet
for (const g of tour.frames.genes) { const w = g.d > 0 ? tour.frames.seq.slice(g.s, g.s + 3) : revcomp(tour.frames.seq.slice(g.e - 3, g.e)); assert.match(w, /^(ATG|GTG|TTG)$/, `${g.n} starts ${w}`); }
// a repeat played as a song: its copies are marked, evenly spaced, and spell the same word
let even = 0;
for (const card of of('stripes')) {
  const t = cardTrack(card, ''); assert.ok(t.marks.length >= 3, `${card.id}: ${t.marks.length} rounds`);
  assert.equal(new Set(t.marks.map(m => t.text.slice(m.a, m.b))).size, 1, `${card.id}: every round is the same word`); assert.equal(t.marks[0].a, 0, `${card.id}: opens on the repeat`);
  if (t.marks.length === 5 && t.marks.every((m, i) => !i || m.a - t.marks[i - 1].a === card.view.w)) even++;
}
assert.ok(even >= of('stripes').length - 2, `only ${even} repeat songs keep even time`);
// reading frames: no stop on any bar of a gene track
for (const card of [...of('gene-inside'), ...of('clean-cut'), ...of('gene-start')]) { const t = cardTrack(card, ''); for (let i = t.bars; i + 3 <= t.text.length; i += 3) assert.ok(!(t.text.slice(i, i + 3) in ends), `${card.id}: a stop at bar ${i}`); }

console.log(`play selftest: ok · ${RIFFS.length} words, ${playable} playable examples · CCA spelled out in ${cca} of ${of('trna').length} tRNA genes · ${atg} of ${of('gene-start').length} starts are ATG · lambda's twelve genes end TAA ${ends.TAA}, TAG ${ends.TAG}, TGA ${ends.TGA}`);
