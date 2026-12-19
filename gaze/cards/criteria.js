// criteria.js — what makes a stretch an example of a pattern, as arithmetic on its letters.
// The deck builder accepts a candidate only if its check passes; deck.selftest.mjs runs every
// check again on the baked deck; the page uses the returned facts on the back of a card.
// A check returns a facts object, or throws with the reason.
import { sixFrames, translate } from '../gaze.js';

const STD = ['TAA', 'TAG', 'TGA'];
const need = (ok, why) => { if (!ok) throw new Error(why); };
const pct = x => Math.round(x * 100);

// How often two letters w apart are the same, and how often they would be by chance.
export function above(seq, w) { let s = 0, t = 0; for (let i = w; i < seq.length; i++) { t++; if (seq[i] === seq[i - w]) s++; } return t ? s / t : 0; }
export function chance(seq) { const f = { A: 0, C: 0, G: 0, T: 0 }; for (const c of seq) if (c in f) f[c]++; return Object.values(f).reduce((s, n) => s + (n / seq.length) ** 2, 0); }
export function bestWidth(seq, lo = 20, hi = 90) { let w = lo, m = -1; for (let x = lo; x <= hi; x++) { const a = above(seq, x); if (a > m) { m = a; w = x; } } return { w, match: m }; }

// The copies of a repeat: the word of 18 to 34 letters that comes back most often without
// overlapping (the longer word on a tie), and where each copy starts. Null under four copies.
export function copies(seq) {
  let best = null;
  for (let L = 34; L >= 18; L -= 2) {
    const seen = new Map();
    for (let i = 0; i + L <= seq.length; i++) { const w = seq.substr(i, L); if (!seen.has(w)) seen.set(w, []); seen.get(w).push(i); }
    for (const [word, all] of seen) {
      if (all.length < 4 || (best && all.length <= best.pos.length)) continue;
      const pos = []; for (const p of all) if (!pos.length || p - pos[pos.length - 1] >= L) pos.push(p);
      if (pos.length >= 4 && (!best || pos.length > best.pos.length)) best = { word, pos };
    }
  }
  return best;
}
// The spacings from one copy to the next. A copy with a changed letter is missed and leaves a
// double spacing, so anything over 1.6 times the middle spacing is left out.
export function spacings(pos) {
  const all = pos.slice(1).map((p, i) => p - pos[i]), mid = [...all].sort((x, y) => x - y)[all.length >> 1];
  const gaps = all.filter(g => g <= mid * 1.6), sorted = [...gaps].sort((x, y) => x - y), tally = new Map();
  for (const g of gaps) tally.set(g, (tally.get(g) || 0) + 1);
  const [mode, n] = [...tally].sort((x, y) => y[1] - x[1])[0];
  return { gaps, lo: sorted[0], hi: sorted[sorted.length - 1], median: sorted[sorted.length >> 1], mode, share: n / gaps.length };
}

// Rows of w letters, each compared with the row above after sliding it up to `reach` squares
// either way: the best share of matching letters for each row, averaged, and how many rows
// did best with no slide at all. Bands that wander score high on the first and low on the second.
export function wander(seq, w, reach = 6) {
  const rows = Math.floor(seq.length / w); let sum = 0, still = 0, n = 0;
  for (let r = 1; r < rows; r++) {
    let best = -1, at = 0;
    for (let d = -reach; d <= reach; d++) {
      let m = 0, t = 0;
      for (let x = Math.max(0, -d); x < Math.min(w, w - d); x++) { t++; if (seq[r * w + x] === seq[(r - 1) * w + x + d]) m++; }
      if (m / t > best || (m / t === best && Math.abs(d) < Math.abs(at))) { best = m / t; at = d; }
    }
    sum += best; n++; if (at === 0) still++;
  }
  return { match: sum / n, still: still / n };
}

// G+C at each of the three positions i % 3, over [a, b).
export function codonGC(seq, a = 0, b = seq.length) {
  const gc = [0, 0, 0], n = [0, 0, 0];
  for (let i = a; i < b; i++) { n[i % 3]++; if (seq[i] === 'G' || seq[i] === 'C') gc[i % 3]++; }
  return gc.map((g, i) => (n[i] ? g / n[i] : 0));
}
const top2 = g => { const s = [...g].sort((x, y) => y - x); return [g.indexOf(s[0]), s[0], s[1]]; };
export const cutStops = seq => [0, 1, 2].map(p => [...translate(seq, p)].filter(c => c === '*').length);

// Per strand, the share of [a, b) that lies under a bar (an open stretch of minLen or more).
export function strandCover(seq, a = 0, b = seq.length, minLen = 300, stops = STD) {
  const frames = sixFrames(seq, stops, minLen), out = {};
  for (const strand of [1, -1]) {
    const mark = new Uint8Array(b - a);
    for (const f of frames) if (f.strand === strand) for (const o of f.orfs) for (let i = Math.max(a, o.start); i < Math.min(b, o.end); i++) mark[i - a] = 1;
    out[strand] = mark.reduce((s, v) => s + v, 0) / (b - a);
  }
  return { cover: out, frames };
}
const gcOfCounts = (counts, k) => { let gc = 0, tot = 0; counts.forEach((c, v) => { if (!c) return; let x = v, g = 0; for (let j = 0; j < k; j++) { const d = x % 4; if (d === 1 || d === 2) g++; x = Math.floor(x / 4); } gc += g * c; tot += k * c; }); return gc / tot; };

// A tRNA's two tells: the T arm GTTCRA near its end, and its first seven letters pairing
// with seven near its end (G can pair with T as well as C). Returns the best stem found.
const PAIR = { A: 'T', T: 'AG', G: 'CT', C: 'G' };
export function trnaTells(t) {
  const arm = t.slice(-34).search(/GTTC[AG]A/);
  let stem = null;
  for (const tail of [1, 4]) { // one unpaired letter at the end, or that plus an encoded CCA
    const pairs = []; for (let i = 0; i < 7; i++) { const j = t.length - 1 - tail - i; if (PAIR[t[i]]?.includes(t[j])) pairs.push([i, j]); }
    if (!stem || pairs.length > stem.length) stem = pairs;
  }
  return { arm: arm < 0 ? -1 : t.length - Math.min(34, t.length) + arm, stem };
}
export const SD = /GGAGG|AGGAG/g;

const WANDER = 0.58;
export const CHECK = {
  // ---- rows of letters ----
  stripes(c) {
    const w = c.view.w, m = above(c.seq, w), ch = chance(c.seq), cp = copies(c.seq);
    need(m >= ch + 0.12, `only ${pct(m)}% match at ${w}`); need(bestWidth(c.seq).w === w, `${w} is not the best width`);
    need(cp && cp.pos.length >= 6, 'fewer than six copies'); const sp = spacings(cp.pos);
    need(sp.mode === w && sp.share >= 0.75 && sp.hi - sp.lo <= 2, 'the copies are not evenly spaced');
    return { match: m, chance: ch, copies: cp.pos.length };
  },
  slant(c) { const w = c.view.w, u = c.ans.unit, m = above(c.seq, w), mu = above(c.seq, u), ch = chance(c.seq); need([1, 2].includes(Math.abs(w - u)), 'width is not one or two off'); need(mu >= ch + 0.12 && bestWidth(c.seq).w === u, 'no repeat at the stated spacing'); need(m <= mu - 0.08, 'the wrong width matches as well as the right one'); return { match: m, right: mu, chance: ch }; },
  staggered(c) {
    const cp = copies(c.seq); need(cp && cp.pos.length >= 7, 'fewer than seven copies');
    const sp = spacings(cp.pos), w = c.view.w, wd = wander(c.seq, w);
    need(sp.gaps.length >= 6 && sp.hi - sp.lo >= 3 && sp.share <= 0.5, `spacings ${sp.lo} to ${sp.hi}, ${pct(sp.share)}% alike`); need(w === sp.median, 'not drawn at the middle spacing');
    need(wd.match >= WANDER && wd.still <= 0.5, `rows match ${pct(wd.match)}% after sliding, ${pct(wd.still)}% without`);
    return { copies: cp.pos.length, lo: sp.lo, hi: sp.hi, word: cp.word.length, match: above(c.seq, w), slid: wd.match, chance: chance(c.seq) };
  },
  static(c) { const b = bestWidth(c.seq), ch = chance(c.seq), wd = wander(c.seq, c.view.w); need(b.match < ch + 0.05, `a repeat at ${b.w}`); need(wd.match < 0.46, `rows match ${pct(wd.match)}% after sliding`); return { best: b.w, match: b.match, here: above(c.seq, c.view.w), chance: ch }; },
  // ---- rows of sixty, G+C ----
  'codon-stripes'(c) {
    const g = codonGC(c.seq), [i, a, b] = top2(g), n = c.seq.length; need(a >= 0.85 && a - b >= 0.15, `positions ${g.map(pct)}`);
    for (let t = 0; t < 3; t++) need(top2(codonGC(c.seq, Math.floor(t * n / 3), Math.floor((t + 1) * n / 3)))[0] === i, 'the lit column moves'); // unbroken, top to bottom
    return { gc: g, col: i };
  },
  'stripe-jump'(c) { const at = c.ans.at, l = codonGC(c.seq, 0, at), r = codonGC(c.seq, at), [i, a, b] = top2(l), [j, x, y] = top2(r); need(at >= 300 && at <= c.seq.length - 300, 'the jump is too near an edge'); need(i !== j, 'the stripes do not move'); need(a >= 0.82 && a - b >= 0.12 && x >= 0.82 && x - y >= 0.12, `positions ${l.map(pct)} then ${r.map(pct)}`); return { left: l, right: r, cols: [i, j] }; },
  'no-stripes'(c) { const g = codonGC(c.seq); need(Math.max(...g) - Math.min(...g) < 0.12, `positions ${g.map(pct)}`); return { gc: g }; },
  // ---- one stretch cut three ways ----
  'clean-cut'(c) { const s = cutStops(c.seq), k = c.ans.cut; need(s[k] === 0, 'the stated cut has a stop'); need(s.every((n, i) => i === k || n >= 3), `stops ${s}`); return { stops: s }; },
  'no-clean-cut'(c) { const s = cutStops(c.seq); need(s.every(n => n >= 3), `stops ${s}`); return { stops: s }; },
  // ---- six reading frames ----
  'one-strand'(c) { const { cover } = strandCover(c.seq), d = c.ans.strand; need(cover[d] >= 0.7 && cover[-d] <= 0.2, `cover ${pct(cover[1])} / ${pct(cover[-1])}`); return { cover }; },
  'strand-switch'(c) { const at = c.ans.at, [a, b] = c.ans.strands, l = strandCover(c.seq, 0, at).cover, r = strandCover(c.seq, at).cover; need(a === -b, 'the strands do not differ'); need(l[a] >= 0.6 && l[b] <= 0.25 && r[b] >= 0.6 && r[a] <= 0.25, `left ${pct(l[1])}/${pct(l[-1])} right ${pct(r[1])}/${pct(r[-1])}`); return { left: l, right: r }; },
  'no-long-bars'(c) { const { cover, frames } = strandCover(c.seq), longest = Math.max(0, ...frames.flatMap(f => f.orfs.map(o => o.end - o.start))); need(cover[1] + cover[-1] <= 0.3 && longest < 600, `cover ${pct(cover[1] + cover[-1])}, longest ${longest}`); return { cover, longest }; },
  'broken-row'(c) {
    const frames = sixFrames(c.seq, STD, 300), row = frames[c.ans.row], [a, b] = c.ans.gene, inside = row.stops.filter(s => s >= a && s + 3 <= b);
    const word = row.strand > 0 ? 'TGA' : 'TCA', density = f => f.stops.filter(s => s >= a && s < b).length / (b - a);
    need(inside.length >= 4 && inside.every(s => c.seq.substr(s, 3) === word), `${inside.length} stops in the gene's row, not all TGA`);
    need(row.orfs.filter(o => o.end > a && o.start < b).length >= 2, 'fewer than two bars in the row');
    need(frames.every(f => f === row || density(f) >= 2.5 * density(row)), 'another row is as sparse');
    return { stops: inside.length };
  },
  'bars-everywhere'(c) { const frames = sixFrames(c.seq, STD, 300), rows = frames.filter(f => f.orfs.some(o => o.end - o.start >= 600)).length; need(rows >= 5, `${rows} rows with a long bar`); return { rows }; },
  // ---- chaos game ----
  'at-rich'(c) { const gc = gcOfCounts(c.counts, c.view.k); need(gc < 0.40, `G+C ${pct(gc)}%`); return { gc }; },
  'gc-rich'(c) { const gc = gcOfCounts(c.counts, c.view.k); need(gc > 0.60, `G+C ${pct(gc)}%`); return { gc }; },
  balanced(c) { const gc = gcOfCounts(c.counts, c.view.k); need(gc >= 0.42 && gc <= 0.55, `G+C ${pct(gc)}%`); return { gc }; },
  // ---- letters ----
  trna(c) { const [a, b] = c.ans.f, t = trnaTells(c.seq.slice(a, b)); need(t.arm >= 0, 'no GTTCRA arm'); need(t.stem.length >= 6, `only ${t.stem.length} of 7 pair`); return { arm: a + t.arm, stem: t.stem.map(([i, j]) => [a + i, a + j]) }; },
  'gene-start'(c) { const at = c.ans.start, [a, b] = c.ans.sd; need(['ATG', 'GTG', 'TTG'].includes(c.seq.substr(at, 3)), 'no start codon'); need(/^(GGAGG|AGGAG)$/.test(c.seq.slice(a, b)) && at - b >= 4 && at - b <= 10, 'no ribosome site at the right distance'); need(!translate(c.seq, at).includes('*'), 'a stop after the start'); return { gap: at - b }; },
  'gene-inside'(c) { const s = cutStops(c.seq); need(s[c.ans.cut] === 0, 'a stop in the gene\'s own frame'); need(!/GTTC[AG]A/.test(c.seq) && !/(GGAGG|AGGAG).{4,10}(ATG|GTG|TTG)/.test(c.seq), 'it carries another pattern\'s tell'); return { stops: s }; },
};
