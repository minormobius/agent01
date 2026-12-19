// tracks.js — what there is to play. A track is { id, title, from, text, marks, bars }:
// text is letters (spaces are rests), marks are [a, b) ranges of text with a label (the
// notes of a known word are ringed), bars is the offset of a reading frame (a line is drawn
// before every third letter from there) or null. Pure.
import { CHECK, copies } from '../cards/criteria.js';
import { played } from './keys.js';

export const LIMIT = 300; // letters; about three minutes at an easy pace

// A word four times over, a rest between.
export function riffTrack(r) {
  const once = played(r), text = Array(4).fill(once).join('  '), marks = [];
  for (let k = 0, a = 0; k < 4; k++, a += once.length + 2) marks.push({ a, b: a + once.length, label: r.name });
  return { id: 'riff:' + r.id, title: r.name, from: r.what, text, marks, bars: null, riff: r.id };
}

// One example from the pattern cards. Letters cards carry their tells; an evenly spaced
// repeat is played from its first copy for four rounds, so the repeat comes back as a chorus.
export function cardTrack(c, name) {
  if (!c.seq) return null;
  const t = { id: 'card:' + c.id, title: name, from: `${c.org}, ${c.acc}:${c.start.toLocaleString('en-US')}`, text: c.seq.slice(0, LIMIT), marks: [], bars: null };
  if (c.p === 'trna') {
    const f = CHECK.trna(c);
    t.marks.push({ a: f.arm, b: f.arm + 6, label: 'the T arm' });
    if (c.seq.slice(c.ans.f[1] - 3, c.ans.f[1]) === 'CCA') t.marks.push({ a: c.ans.f[1] - 3, b: c.ans.f[1], label: 'the tail' });
  } else if (c.p === 'gene-start') {
    t.marks.push({ a: c.ans.sd[0], b: c.ans.sd[1], label: 'the ribosome\'s landing site' }, { a: c.ans.start, b: c.ans.start + 3, label: 'start' });
    t.bars = c.ans.start;
  } else if (c.p === 'gene-inside' || c.p === 'clean-cut') t.bars = c.ans.cut;
  else if (c.p === 'stripes') {
    const cp = copies(c.seq), w = c.view.w, L = cp.word.length;
    // start where four rounds in a row are exactly one spacing apart, if anywhere
    const clean = cp.pos.findIndex((p, i) => [1, 2, 3, 4].every(k => cp.pos[i + k] === p + k * w)), a0 = cp.pos[Math.max(0, clean)];
    t.text = c.seq.slice(a0, a0 + Math.min(LIMIT, 4 * w + L));
    t.marks = cp.pos.filter(p => p >= a0 && p - a0 + L <= t.text.length).map(p => ({ a: p - a0, b: p - a0 + L, label: 'the repeat' }));
    t.from += ` · the repeat returns every ${w} letters`;
  }
  return t;
}

// Letters handed over by the loom.
export function seqTrack(raw, name) {
  const text = String(raw).toUpperCase().replace(/[^ACGT]/g, '').slice(0, LIMIT);
  return text.length ? { id: 'seq', title: name || 'A stretch from the loom', from: `${text.length} letters`, text, marks: [], bars: null } : null;
}
