// node gaze/play/play.selftest.mjs — the game's arithmetic with known answers, and what the
// words claim about real sequence, held to the baked data. Offline.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FREQ, MIDI, NOTE_SECONDS, NOTE_RATE, LETTERS, KEYS, HOME, RIFFS, riff, played, fits, grade, chart, judge, pick, lapse, tally, FOOT, footing } from './keys.js';
import { riffTrack, cardTrack, seqTrack, LIMIT, lambdaTrack, lambdaGenes, arrayTrack, recodeSpots, recodeTrack, end16Track, census16Track, itemTrack, itemView, MARKS16 } from './tracks.js';
import { CHAPTERS, levelAt, paceAt } from './story.js';
import { CHECK } from '../cards/criteria.js';
import { revcomp } from '../gaze.js';

// ---- sound: partners in the helix are an octave or a fifth apart, and lanes rise in pitch
assert.equal(FREQ.T / FREQ.A, 2, 'A and T are an octave apart');
assert.ok(Math.abs(FREQ.G / FREQ.C - 1.5) < 0.003, 'C and G are a fifth apart');
assert.ok(FREQ.A < FREQ.C && FREQ.C < FREQ.G && FREQ.G < FREQ.T, 'pitch rises across the lanes');
assert.deepEqual([...'ACGT'].map(l => Object.keys(KEYS).filter(k => KEYS[k] === l).sort().join('')), ['adq', 'cfw', 'gjo', 'kpt'], 'three keys a letter');
assert.equal(Object.values(HOME).join(''), 'QWOP');
for (const l of LETTERS) assert.ok(Math.abs(440 * 2 ** ((MIDI[l] - 69) / 12) - FREQ[l]) < 0.01, `${l}: the baked note is the same pitch`);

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


// ---- footing: the run that ends when you fall
assert.equal(footing(1, 'exact'), 1); assert.equal(footing(0.05, 'missed'), 0); assert.equal(footing(0.5, 'nothing'), 0.5);
{ let f = 1, n = 0; while (f > 0) { f = footing(f, 'missed'); n++; } assert.equal(n, 5, 'five letters let go by in a row fell anyone'); }
{ let f = 1; for (let i = 0; i < 400; i++) f = footing(f, i % 5 === 0 ? 'missed' : 'exact'); assert.ok(f > 0.5, 'one miss in five can be carried'); }
{ let f = 1, n = 0; while (f > 0 && n < 400) { f = footing(f, n % 2 ? 'missed' : 'exact'); n++; } assert.ok(n < 40, 'every other letter missed cannot'); }
assert.ok(FOOT.rest > 0 && FOOT.stray < 0 && FOOT.near > 0 && FOOT.near < FOOT.exact);

// ---- the baked instruments: four notes each, the right pitches, sounding at once
const pitchOf = (x, rate) => { // autocorrelation between 180 and 500 Hz over 0.1–0.5 s
  const a = Math.round(0.1 * rate), L = Math.round(0.4 * rate), cf = l => { let c = 0; for (let i = a; i < a + L; i++) c += x[i] * x[i + l]; return c; };
  let best = -Infinity, bl = 0; for (let l = Math.round(rate / 500); l < Math.round(rate / 180); l++) { const c = cf(l); if (c > best) { best = c; bl = l; } }
  const y0 = cf(bl - 1), y1 = cf(bl), y2 = cf(bl + 1); return rate / (bl + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2));
};
const cents = [];
for (const name of ['piano', 'guitar']) {
  const b = fs.readFileSync(new URL(`./${name}.wav`, import.meta.url)), per = Math.round(NOTE_SECONDS * NOTE_RATE);
  assert.equal(b.toString('latin1', 0, 4), 'RIFF'); assert.equal(b.readUInt16LE(22), 1, `${name}: mono`); assert.equal(b.readUInt32LE(24), NOTE_RATE); assert.equal(b.readUInt16LE(34), 16);
  assert.equal(b.length, 44 + 4 * per * 2, `${name}: four notes of ${NOTE_SECONDS} s`); assert.ok(b.length < 300000, `${name}.wav is ${b.length} bytes`);
  [...LETTERS].forEach((l, k) => {
    const x = new Float32Array(per); let peak = 0; for (let i = 0; i < per; i++) { x[i] = b.readInt16LE(44 + 2 * (k * per + i)) / 32768; peak = Math.max(peak, Math.abs(x[i])); }
    assert.ok(peak > 0.3 && peak < 1, `${name} ${l}: peak ${peak}`);
    let on = 0; while (Math.abs(x[on]) < 0.5 * peak) on++; assert.ok(on / NOTE_RATE < 0.03, `${name} ${l}: reaches half its peak ${Math.round(on / NOTE_RATE * 1000)} ms in`);
    assert.ok(Math.abs(x[per - 1]) < 0.002, `${name} ${l}: ends in silence`);
    const off = 1200 * Math.log2(pitchOf(x, NOTE_RATE) / FREQ[l]); cents.push(Math.abs(off)); assert.ok(Math.abs(off) < 15, `${name} ${l}: ${off.toFixed(1)} cents off`);
  });
}

// ---- the set list beyond the cards
const set = JSON.parse(fs.readFileSync(new URL('./setlist.json', import.meta.url), 'utf8'));
const items = JSON.parse(fs.readFileSync(new URL('../drill/items.json', import.meta.url), 'utf8')).items;
const inRange = (t, what) => { assert.match(t.text, /^[ACGT ]+$/, what); assert.ok(t.text.length <= LIMIT, what); for (const m of t.marks) assert.ok(m.a >= 0 && m.b <= t.text.length && m.b > m.a && m.label, `${what}: mark`); if (t.ctx) { assert.equal(t.ctx.seq.slice(t.ctx.a, t.ctx.b), t.text, `${what}: what is played is where the picture says`); } };
// phage lambda: every gene far enough from the edge opens on its start, and the landing site is ringed only where one is
let lam = 0, lamSD = 0;
for (const g of lambdaGenes(tour)) {
  const t = lambdaTrack(tour, g.i); if (!t) continue; lam++; inRange(t, t.title);
  const st = t.marks.find(m => m.label === 'start'); assert.match(t.text.slice(st.a, st.b), /^(ATG|GTG|TTG)$/, t.title); assert.equal(t.bars, st.a);
  for (let i = t.bars; i + 3 <= t.text.length; i += 3) assert.ok(!['TAA', 'TAG', 'TGA'].includes(t.text.substr(i, 3)), `${t.title}: a stop on the beat`);
  const sd = t.marks.find(m => /landing/.test(m.label)); if (sd) { lamSD++; assert.match(t.text.slice(sd.a, sd.b), /^(GGAGG|AGGAG)$/); assert.ok(st.a - sd.b >= 4 && st.a - sd.b <= 10); }
}
assert.ok(lam >= 10 && lamSD >= 3 && lamSD < lam, `${lamSD} of ${lam} lambda genes have a landing site`);
assert.equal(lambdaTrack(tour, tour.frames.genes.findIndex(g => /^Cro\//.test(g.n))).title, 'Phage lambda: cro');
// the E. coli array: 28 letters, back every 61
const arr = arrayTrack(tour); inRange(arr, 'array'); assert.equal(arr.w, 61); assert.equal(arr.marks.length, 5);
assert.ok(arr.marks.every((m, i) => m.b - m.a === 28 && (!i || m.a - arr.marks[i - 1].a === 61)), 'five rounds, 61 apart'); assert.match(arr.said, /10 copies of one 28-letter repeat/);
// TGA in step inside a gene that reads on
const spots = recodeSpots(tour); assert.equal(spots.length, 27);
for (let k = 0; k < spots.length; k++) {
  const t = recodeTrack(tour, k); inRange(t, t.id); assert.equal(t.bars, 0); assert.ok(t.marks.length >= 1 && t.marks.every(m => t.text.slice(m.a, m.b) === 'TGA' && m.a % 3 === 0));
  for (let i = 0; i + 3 <= t.text.length; i += 3) assert.ok(!['TAA', 'TAG'].includes(t.text.substr(i, 3)), `${t.id}: a real stop on the beat`);
}
// the ribosome's small RNA: the tail, the landmarks, and how far each sits from the end
assert.equal(set.s16.length, 11); assert.equal(new Set(set.s16.map(g => g.acc)).size, 10);
let tails = 0, census = 0;
for (const g of set.s16) {
  assert.match(g.seq, /^[ACGT]+$/); assert.equal(g.seq.length, g.len);
  const at = g.seq.lastIndexOf('CCTCC'); if (at >= g.seq.length - 16) tails++; else assert.match(g.seq, /CACCTCAT$/, `${g.id}: the one that ends otherwise`);
  const lm = g.seq.lastIndexOf('AAGTCGTAACAAGG'), back = g.seq.length - lm; assert.ok(lm > 0 && back >= 48 && back <= 59, `${g.id}: the landmark is ${back} from the end`);
  const dec = g.seq.length - g.seq.lastIndexOf('ACACACCGCCCGT'); assert.ok(dec >= 132 && dec <= 157, `${g.id}: ${dec}`); assert.ok(g.seq.includes('ATTAGATACCC'), g.id);
  const e = end16Track(g); inRange(e, e.id); assert.equal(e.text.length, 160); assert.ok(e.marks.length >= 2 && e.marks.length <= 3, `${g.id}: ${e.marks.length} ringed`);
  const e62 = end16Track(g, 62); assert.ok(e62.marks.some(m => e62.text.slice(m.a, m.b) === 'AAGTCGTAACAAGG'));
  const c16 = census16Track(g); if (c16) { census++; inRange(c16, c16.id); assert.equal(c16.text.length, 60); assert.match(c16.text.slice(c16.marks[0].a, c16.marks[0].b), /^GTGCCAGC[AC]GCCGCGGTAA$/); }
}
assert.equal(tails, 10, 'ten of the eleven end with the tail'); assert.equal(census, 10);
assert.equal(revcomp('AGGAGG'), 'CCTCCT', 'the tail is the landing site read from the other strand'); assert.equal(MARKS16.length, 4);
// the drills: every stretch plays; a gene is played in its own direction with no stop on the beat; a tRNA is played to its end
const seenCls = {};
for (const it of items) for (const blind of [false, true]) {
  const t = itemTrack(it, 72, blind); inRange(t, it.id); assert.equal(t.text.length, 72); assert.ok(t.said.length > 10 && t.reveal && t.after);
  if (blind) { assert.equal(t.title, 'What is this?'); assert.ok(!t.from.includes(it.acc), `${it.id}: the name is withheld`); continue; }
  seenCls[it.cls] = (seenCls[it.cls] || 0) + 1;
  if (it.cls === 'cds') { for (let i = t.bars; i + 3 <= t.text.length; i += 3) assert.ok(!['TAA', 'TAG', 'TGA'].includes(t.text.substr(i, 3)), `${it.id}: a stop on the beat`); const v = itemView(it); assert.equal(v.flip, it.fi >= 3); }
  else assert.equal(t.bars, null);
}
assert.deepEqual(seenCls, { cds: 120, trna: 40, rrna: 40, crispr: 40, rna: 40, none: 40 });
const armed = items.filter(it => it.cls === 'trna' && itemTrack(it, 96).marks.length).length; assert.ok(armed >= 30, `the T arm is ringed in ${armed} of 40 drill tRNAs`);

// ---- the run: twelve chapters from the baked data, then stretches with their names withheld; the pace only rises
const all = { deck, tour, set, items };
let sd0 = 99; const rnd = () => { sd0 = (sd0 * 1103515245 + 12345) % 2147483648; return sd0 / 2147483648; };
assert.equal(CHAPTERS.length, 12); assert.equal(paceAt(0), 66); assert.equal(paceAt(1000), 200);
for (let n = 1; n < 60; n++) assert.ok(paceAt(n) >= paceAt(n - 1));
let chapterSeconds = 0;
for (let round = 0; round < 6; round++) for (let n = 0; n < 30; n++) {
  const t = levelAt(n, all, rnd); inRange(t, `level ${n + 1}`); assert.ok(t.say && t.title && t.said, `level ${n + 1}`);
  assert.equal(t.chapter, n < 12 ? n + 1 : null); if (n >= 12) assert.ok(t.blind && t.text.length === 72);
  const secs = t.text.length / paceAt(n) * 60; assert.ok(secs >= 8 && secs <= 90, `level ${n + 1} lasts ${Math.round(secs)} s`); if (!round && n < 12) chapterSeconds += secs + 3;
}

console.log(`play selftest: ok · ${RIFFS.length} words, ${playable} card examples, ${lam} lambda genes (${lamSD} with a landing site), ${set.s16.length} ribosomal genes (${tails} with the tail), ${items.length} drill stretches · the twelve chapters take about ${Math.round(chapterSeconds / 60)} minutes · the baked notes are within ${Math.max(...cents).toFixed(1)} cents · CCA spelled out in ${cca} of ${of('trna').length} tRNA genes · ${atg} of ${of('gene-start').length} starts are ATG · lambda's twelve genes end TAA ${ends.TAA}, TAG ${ends.TAG}, TGA ${ends.TGA}`);
