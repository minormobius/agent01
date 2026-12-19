// tracks.js — what there is to play. A track is
//   { id, title, from, text, marks, bars, w, ctx, said }
// text is letters (spaces are rests); marks are [a, b) ranges of text with a label (the notes
// of a known word are ringed); bars is the offset of a reading frame (a line is drawn before
// every third letter from there) or null; w is the row width at which its picture is worth
// seeing first; ctx is the larger stretch the letters were cut from, for the picture between
// levels: { seq, a, b, acc, start, rc } with [a, b) the part played and start the 1-based
// position of seq[0] in the record; said is one sentence for after it has been played. Pure.
import { CHECK, copies } from '../cards/criteria.js';
import { revcomp } from '../gaze.js';
import { played } from './keys.js';

export const LIMIT = 300; // letters; about three minutes at an easy pace
const num = n => n.toLocaleString('en-US');
const where = (org, acc, start) => `${org}, ${acc}:${num(start)}`;
const SD = /GGAGG|AGGAG/g;

// A word several times over, a rest between.
export function riffTrack(r, times = 4) {
  const once = played(r), text = Array(times).fill(once).join('  '), marks = [];
  for (let k = 0, a = 0; k < times; k++, a += once.length + 2) marks.push({ a, b: a + once.length, label: r.name });
  return { id: 'riff:' + r.id, title: r.name, from: r.what, text, marks, bars: null, riff: r.id, w: once.length, ctx: null, said: r.why };
}

// One example from the pattern cards. Letters cards carry their tells; an evenly spaced
// repeat is played from its first copy for four rounds, so the repeat comes back as a chorus.
export function cardTrack(c, name) {
  if (!c.seq) return null;
  const t = { id: 'card:' + c.id, title: name, from: where(c.org, c.acc, c.start), text: c.seq.slice(0, LIMIT), marks: [], bars: null, w: 60, card: c.id,
    ctx: { seq: c.seq, a: 0, b: Math.min(LIMIT, c.seq.length), acc: c.acc, start: c.start, rc: !!c.rc }, said: '' };
  if (c.p === 'trna') {
    const f = CHECK.trna(c);
    t.marks.push({ a: f.arm, b: f.arm + 6, label: 'the T arm' });
    if (c.seq.slice(c.ans.f[1] - 3, c.ans.f[1]) === 'CCA') t.marks.push({ a: c.ans.f[1] - 3, b: c.ans.f[1], label: 'the tail' });
    t.said = `That was ${c.ans.what}: the gene runs from letter ${c.ans.f[0] + 1} to ${c.ans.f[1]} of what you played, and its T arm was ringed.`;
  } else if (c.p === 'gene-start') {
    t.marks.push({ a: c.ans.sd[0], b: c.ans.sd[1], label: 'the ribosome\'s landing site' }, { a: c.ans.start, b: c.ans.start + 3, label: 'start' });
    t.bars = c.ans.start;
    t.said = `That was the opening of the gene for ${c.ans.gene}: a landing site, ${c.ans.start - c.ans.sd[1]} letters, then ${c.seq.substr(c.ans.start, 3)} and a beat of three.`;
  } else if (c.p === 'gene-inside' || c.p === 'clean-cut') {
    t.bars = c.ans.cut;
    t.said = `That was the inside of the gene for ${c.ans.gene}, read in threes with no stop.`;
  } else if (c.p === 'stripes') {
    const r = repeatTrack(c.seq, c.view.w);
    Object.assign(t, { text: r.text, marks: r.marks, w: c.view.w }); t.ctx.a = r.a0; t.ctx.b = r.a0 + r.text.length;
    t.from += ` · the repeat returns every ${c.view.w} letters`;
    t.said = `That was a CRISPR array: the same ${r.L} letters came round every ${c.view.w}, with a different stretch between each time.`;
  }
  return t;
}
// Four rounds of a repeat, from a copy where four in a row keep even time if there is one.
function repeatTrack(seq, w) {
  const cp = copies(seq), L = cp.word.length;
  const clean = cp.pos.findIndex((p, i) => [1, 2, 3, 4].every(k => cp.pos[i + k] === p + k * w)), a0 = cp.pos[Math.max(0, clean)];
  const text = seq.slice(a0, a0 + Math.min(LIMIT, 4 * w + L));
  return { a0, L, text, marks: cp.pos.filter(p => p >= a0 && p - a0 + L <= text.length).map(p => ({ a: p - a0, b: p - a0 + L, label: 'the repeat' })) };
}

// Letters handed over by the loom.
export function seqTrack(raw, name) {
  const text = String(raw).toUpperCase().replace(/[^ACGT]/g, '').slice(0, LIMIT);
  return text.length ? { id: 'seq', title: name || 'A stretch from the loom', from: `${text.length} letters`, text, marks: [], bars: null, w: 60, ctx: { seq: text, a: 0, b: text.length }, said: '' } : null;
}

// ---- from the introduction's stretches (tour.json) ----

// The opening of one of phage lambda's annotated genes: 24 letters before its start, 66 after.
export const lambdaGenes = tour => tour.frames.genes.map((g, i) => ({ ...g, i }));
export function lambdaTrack(tour, i) {
  const F = tour.frames, g = F.genes[i], N = F.seq.length, LEAD = 24, BODY = 66;
  // write the stretch in the gene's own direction
  const seq = g.d === 1 ? F.seq : revcomp(F.seq), at = g.d === 1 ? g.s : N - g.e;
  if (at < LEAD || at + BODY > N) return null;
  const a = at - LEAD, text = seq.slice(a, a + LEAD + BODY), name = g.n.replace(/^Cro\/CI family transcriptional regulator$/, 'cro').replace(/^anti-termination protein N-like$/, 'N');
  const t = { id: 'lambda:' + i, title: `Phage lambda: ${name}`, from: `${F.org}, ${F.acc}:${num(F.start + (g.d === 1 ? g.s : g.e - 1))}${g.d === 1 ? '' : ', other strand'}`, text,
    marks: [{ a: LEAD, b: LEAD + 3, label: 'start' }], bars: LEAD, w: 60, ctx: { seq, a, b: a + text.length, acc: F.acc, start: g.d === 1 ? F.start : F.start, rc: g.d !== 1 }, said: '' };
  SD.lastIndex = 0; let m, sd = null;
  while ((m = SD.exec(text.slice(0, LEAD)))) { const gap = LEAD - (m.index + m[0].length); if (gap >= 4 && gap <= 10) sd = m; SD.lastIndex = m.index + 1; }
  if (sd) t.marks.unshift({ a: sd.index, b: sd.index + sd[0].length, label: 'the ribosome\'s landing site' });
  t.said = `That was how lambda's gene ${name} opens: ${text.substr(LEAD, 3)}${sd ? `, with ${sd[0]} ${LEAD - sd.index - sd[0].length} letters before it` : ', and no textbook landing site in the letters before it'}.`;
  return t;
}

// The CRISPR array of E. coli K-12: four rounds.
export function arrayTrack(tour) {
  const R = tour.repeat, cp = copies(R.seq), gaps = cp.pos.slice(1).map((p, i) => p - cp.pos[i]), w = gaps.sort((x, y) => x - y)[gaps.length >> 1], r = repeatTrack(R.seq, w);
  return { id: 'tour:array', title: 'The CRISPR array of E. coli', from: `${where(R.org, R.acc, R.start + r.a0)} · the repeat returns every ${w} letters`, text: r.text, marks: r.marks, bars: null, w,
    ctx: { seq: R.seq, a: r.a0, b: r.a0 + r.text.length, acc: R.acc, start: R.start }, said: `That was a CRISPR array of E. coli K-12: ${cp.pos.length} copies of one ${r.L}-letter repeat, and what you played of it came round every ${w} letters.` };
}

// Where TGA is not a stop: 90 letters of a JCVI-syn3A gene, cut on its codons, with a TGA in step.
export function recodeSpots(tour) {
  const R = tour.recode, out = [];
  for (const g of R.genes) {
    if (g.d !== 1 || g.e > R.seq.length || (g.e - g.s) % 3) continue;
    for (let i = g.s + 3; i + 3 < g.e - 3; i += 3) if (R.seq.substr(i, 3) === 'TGA') out.push({ g, i });
  }
  return out;
}
export function recodeTrack(tour, k = 0) {
  const R = tour.recode, spots = recodeSpots(tour), sp = spots[k % spots.length], a = Math.max(sp.g.s, sp.i - 42), text = R.seq.slice(a, a + 90), marks = [];
  for (let i = 0; i + 3 <= text.length; i += 3) if (text.substr(i, 3) === 'TGA') marks.push({ a: i, b: i + 3, label: 'TGA: tryptophan here' });
  return { id: 'tour:recode:' + (k % spots.length), title: 'Where TGA is not a stop', from: where(R.org, R.acc, R.start + a), text, marks, bars: 0, w: 60,
    ctx: { seq: R.seq, a, b: a + text.length, acc: R.acc, start: R.start }, said: `That was inside gene ${sp.g.n} of a mycoplasma-derived minimal cell. The ringed TGA would end a protein almost anywhere else. Here it means tryptophan, and the gene reads on: ${spots.filter(s => s.g === sp.g).length} of them sit in step inside this one gene.` };
}

// ---- from the ribosomal RNA genes baked for this page (setlist.json) ----
export const MARKS16 = [
  { re: /GTGCCAGC[AC]GCCGCGGTAA/g, label: 'a ribosomal landmark (19 letters)' },
  { re: /ATTAGATACCC/g, label: 'a ribosomal landmark (11 letters)' },
  { re: /ACACACCGCCCGT/g, label: 'a ribosomal landmark (13 letters)' },
  { re: /AAGTCGTAACAAGG/g, label: 'a ribosomal landmark' },
];
function mark16(text, tailToo) {
  const marks = [];
  for (const { re, label } of MARKS16) { re.lastIndex = 0; let m; while ((m = re.exec(text))) marks.push({ a: m.index, b: m.index + m[0].length, label }); }
  if (tailToo) { const at = text.lastIndexOf('CCTCC'); if (at >= text.length - 16) marks.push({ a: at, b: at + 5, label: 'the ribosome\'s tail' }); }
  return marks.sort((x, y) => x.a - y.a);
}
// The last letters of the ribosome's small RNA: two landmarks and the tail.
export function end16Track(g, n = 160) {
  const a = g.seq.length - n, text = g.seq.slice(a), marks = mark16(text, true);
  return { id: 'end16:' + g.id + (n === 160 ? '' : ':' + n), title: 'The end of the ribosome\'s RNA', from: `${where(g.org, g.acc, g.rc ? g.start : g.start + a)}${g.rc ? ', other strand' : ''} · the last ${n} letters of the gene`, text, marks, bars: null, w: 60,
    ctx: { seq: g.seq, a, b: g.seq.length, acc: g.acc, start: g.start, rc: g.rc }, said: `That was the last ${n} letters of the gene for the ribosome's small RNA. No beat of three and no chorus, yet the ringed run${marks.length === 1 ? ' is' : 's are'} spelled the same way in bacteria and in archaea.` };
}
// The 19 letters a census of microbes usually starts from, with 20 either side.
export function census16Track(g) {
  MARKS16[0].re.lastIndex = 0; const m = MARKS16[0].re.exec(g.seq); if (!m) return null;
  const a = Math.max(0, m.index - 20), text = g.seq.slice(a, a + 60);
  return { id: 'census16:' + g.id, title: 'Nineteen letters nearly every microbe shares', from: `${where(g.org, g.acc, g.rc ? g.start : g.start + a)}${g.rc ? ', other strand' : ''} · letters ${num(a + 1)} to ${num(a + 60)} of the gene`, text, marks: mark16(text, false), bars: null, w: 60,
    ctx: { seq: g.seq, a, b: a + 60, acc: g.acc, start: g.start, rc: g.rc }, said: 'The ringed nineteen are the usual place to start copying this gene when a whole community of microbes is counted (the primer known as 515F). One of its letters may be A or C.' };
}

// ---- from the drills (items.json): 240 letters each, the answer kept for afterwards ----
const KIND = { cds: 'part of a gene', trna: 'a transfer RNA', rrna: 'ribosomal RNA', crispr: 'a CRISPR array', rna: 'an RNA that is not a message', none: 'nothing annotated' };
// How a drill stretch is played: in the direction its feature reads, with bars for a gene.
export function itemView(it) {
  const flip = it.cls === 'cds' ? it.fi >= 3 : it.strand === -1, seq = flip ? revcomp(it.seq) : it.seq, L = it.seq.length;
  const f0 = it.f || [0, L], f = flip ? [L - f0[1], L - f0[0]] : f0;
  return { seq, f, flip, bars: it.cls === 'cds' ? (it.fi < 3 ? it.fi : (L - (it.fi - 3)) % 3) : null };
}
// n letters of it, chosen so that what gives it away is in earshot. `blind` keeps the name for afterwards.
export function itemTrack(it, n = 96, blind = false) {
  const v = itemView(it), L = v.seq.length; let a = Math.max(0, Math.min(L - n, v.f[0])), marks = [], w = 60, said;
  if (it.cls === 'trna') { const arm = /GTTC[AG]A/g; let m, at = -1; while ((m = arm.exec(v.seq))) if (v.f[1] - m.index >= 15 && v.f[1] - m.index <= 26) at = m.index; a = Math.max(0, Math.min(L - n, v.f[1] - n + 4)); if (at >= a) marks.push({ a: at - a, b: at - a + 6, label: 'the T arm' }); }
  if (it.cls === 'cds') { a = Math.max(0, Math.min(L - n, v.f[0])); a += ((v.bars - a) % 3 + 3) % 3; }
  let text = v.seq.slice(a, a + n);
  if (it.cls === 'crispr') { const cp = copies(v.seq); if (cp && cp.pos.length >= 3) { a = Math.min(cp.pos[0], L - n); text = v.seq.slice(a, a + n); const Lw = cp.word.length; marks = cp.pos.filter(p => p >= a && p + Lw <= a + text.length).map(p => ({ a: p - a, b: p - a + Lw, label: 'the repeat' })); w = cp.pos[1] - cp.pos[0]; } }
  if (it.cls === 'rrna') marks = mark16(text, false);
  const name = it.cls === 'none' ? 'nothing annotated' : it.name;
  said = it.cls === 'cds' ? `That was part of the gene for ${it.name}: a beat of three and no stop on the beat.`
    : it.cls === 'trna' ? `That was ${it.name}${marks.length ? ', with its T arm ringed' : ''}.`
    : it.cls === 'rrna' ? `That was ${it.name}: no beat of three, nothing repeating${marks.length ? ', and a ringed landmark' : ''}.`
    : it.cls === 'crispr' ? `That was a CRISPR array${marks.length ? ': the ringed repeat came round every ' + w + ' letters' : ''}.`
    : it.cls === 'rna' ? `That was ${it.name}: an RNA that works folded, not translated.`
    : 'Nothing is annotated there. Nothing known, that is.';
  return { id: 'item:' + it.id, title: blind ? 'What is this?' : name[0].toUpperCase() + name.slice(1), reveal: KIND[it.cls], from: blind ? 'From one of nine reference genomes. Its name comes after.' : where(it.org, it.acc, it.start),
    after: where(it.org, it.acc, it.start), text, blind, marks, bars: it.cls === 'cds' ? ((v.bars - a) % 3 + 3) % 3 : null, w,
    ctx: { seq: v.seq, a, b: a + text.length, acc: it.acc, start: it.start, rc: v.flip }, said };
}
