// Do the numbers on a tablet add up? Reads the entries and the scribe's own totals and
// looks for the way each total was made. No DOM: the build, the page and the tests all run this.
//
// The rule that keeps it honest: a total is called OFF only when its entries are named the
// same way it is, every number is legible, and they still do not add up. When the program
// cannot tell how a total was made it says so (OPEN), which is not a claim about the scribe.
import { bare, lost } from './atf.js';
import { quantity, TICK } from './num.js';

const TOTAL = /^(szunigin2?|szu-nigin2?)(-ba|-bi)?$/, FILL = new Set(['gur', 'lugal', 'hi-a', 'sze3', 'kam']);
const NOTHING = /^\[?(\.\.\.|x|n)\]?$/, UNIT = new Set(['sila3', 'gin2', 'ma-na', 'gu2', 'gur', 'sze']);
const DATE = /^(u4|iti|mu|mu-us2-sa)$/, SPAN = /-(sze3|kam|ta)(-.*)?$/;

// every quantity on the tablet, in order: its line, what it counts, whether it is a total
export function read(lines) {
  const Q = []; let carry = false, run = [];
  const label = (w) => { for (const q of run) q.label = w; run = []; };
  for (let li = 0; li < lines.length; li++) {
    const L = lines[li];
    if (L.k === 'face' && /^Seal|Envelope/.test(L.t) && Q.length) break;
    if (L.k === 'state') { if (/broken|missing|illegible|traces|effaced/.test(L.t)) Q.push({ gap: true, li }); if (/blank|ruling/.test(L.t)) carry = false; continue; }
    if (L.k !== 'line') continue;
    const w = L.w, b0 = bare(w[0] || '');
    if (DATE.test(b0)) { const q = b0 === 'u4' && quantity(w, 1); if (q && !q.lost && (/^-sze3/.test(q.tail) || bare(w[q.to] || '') === 'sze3')) Q.push({ days: q.v / TICK, li, from: 1, to: q.to }); carry = false; continue; }
    if (w.some((x) => bare(x) === 'sza3-bi-ta')) Q.push({ split: true, li });
    const lead = quantity(w, 0), first = Q.length, endTa = /-ta$/.test(bare(w.at(-1) || ''));
    let tot = carry && !!lead, i = 0, pre = ''; if (!lead) carry = false;
    if (!lead && !TOTAL.test(b0) && !w.some((x, k) => quantity(w, k))) label(b0);
    while (i < w.length) {
      const b = bare(w[i]);
      if (TOTAL.test(b)) { tot = carry = true; pre = ''; i++; continue; }
      const q = quantity(w, i);
      if (!q) { if (lost(w[i]) && (Q.length === first || !Q.at(-1).key?.length)) Q.push({ gap: true, li, tot, of: NOTHING.test(w[i]) ? w.slice(i + 1).map(bare).filter((x) => x && !UNIT.has(x)) : [] }); pre = b; i++; continue; }
      const key = []; let j = q.to, cut = false, torn = false, span = null;
      while (j < w.length && !TOTAL.test(bare(w[j]))) {
        const x = bare(w[j]);
        if (/^(u4|iti)$/.test(x)) { const d = quantity(w, j + 1); if (d && SPAN.test(d.tail || '')) { span = d.v / TICK; j = d.to; continue; } }
        if (quantity(w, j)) break;
        if (lost(w[j])) { cut = true; if (/^[\[(]*(\.\.\.|…)/.test(w[j])) torn = true; } else if (x && !FILL.has(x)) key.push(x); j++;
      }
      const ta = /-ta$/.test(q.tail) || /-ta$/.test(key[0] || '') || !!(key[1] && /-ta$/.test(key[1]) && !/^(ki|sza3|e2|gu2)/.test(key[0]));
      const bi = /-bi$/.test(pre) ? pre.slice(0, -3) : '', E = { li, from: q.from, to: q.to, end: j, v: q.v, dim: q.dim, gur: q.gur, fam: q.fam, asGur: q.asGur, lost: q.lost, unsure: q.unsure, restored: q.restored, key: key.map((x) => x.replace(/-ta$/, '')), cut, torn, tot, ta, bi, span };
      // "1 jar of sweet wort, 10 sila", "11 sheep at 1½ sila": a second figure with no name of its own sizes the first
      const up = Q.at(-1); pre = key.at(-1) || '';
      if (up && up.li === li && Q.length > first && up.key?.length && !E.key.length && !bi && !ta && E.dim !== 'n' && up.dim === 'n') { up.size = E.v; up.sized = E; up.end = j; i = j; continue; }
      if (bi && !E.key.length) E.key = [bi];
      Q.push(E); if (!tot) run.push(E); i = j;
    }
    const mine = Q.slice(first).filter((q) => q.v !== undefined && !q.tot);
    if (endTa && mine.length && mine.at(-1).ta) { const c = mine.findIndex((q) => q.dim !== 'n'); if (c >= 0) mine.slice(c).forEach((q) => { q.ta = true; }); }
  }
  return Q;
}

const starts = (a, k) => k.every((x, i) => a[i] === x), same = (a, b) => a.length === b.length && starts(a, b);

// for one total: every set of entries it could fairly be the sum of, most specific first
function ways(Q, at, totals) {
  const T = Q[at], out = [], k = T.key, keys = totals.map((t) => t.key), worth = (q) => (T.dim === 'v' && q.dim === 'n' && T.gur && q.asGur !== null ? q.asGur : q.v), fits = (q) => q.dim === T.dim || (q.dim === 's' && T.dim !== 'n') || (T.dim === 's' && q.dim !== 'n') || (T.dim === 'v' && T.gur && q.dim === 'n' && q.asGur !== null);
  let from = 0; for (let i = at - 1, seen = false; i >= 0; i--) { if (Q[i].tot && Q[i].v !== undefined) { if (seen) { from = i + 1; break; } } else if (Q[i].v !== undefined) seen = true; }
  const cut = Q.findLastIndex((q, i) => q.split && i < at);
  for (const lo of [...new Set([0, from, cut + 1])].sort((a, b) => a - b)) {
    const span = Q.slice(lo, at), E = span.filter((q) => q.v !== undefined && !q.tot && !q.ta), gaps = span.some((q) => q.gap && !q.tot);
    const own = (q) => keys.some((o) => o.length > k.length && starts(o, k) && starts(q.key, o));
    const add = (how, list, sure) => { list = list.filter(fits); if (T.size !== undefined && list.some((q) => q.size !== undefined)) list = list.filter((q) => q.size === T.size); if (!list.length) return; out.push({ how, sure, list, gaps, terms: list.map(worth) }); if (T.fam && new Set(list.map((q) => q.fam)).size > 1) { const f = list.filter((q) => q.fam === T.fam); if (f.length) out.push({ how, sure: false, list: f, gaps, terms: f.map(worth) }); } };
    if (k.length) {
      add('sum', E.filter((q) => !q.bi && same(q.key, k)), true);
      add('sum', E.filter((q) => !q.bi && starts(q.key, k) && !own(q)), true);
      if (k.length > 1) add('sum', E.filter((q) => !q.bi && q.key[0] === k[0] && (q.key.length === 1 || !keys.some((o) => !same(o, k) && o.length > 1 && starts(q.key, o))) && (q.key[1] !== 'dida' || k[1] === 'dida')), false);
      else add('sum', E.filter((q) => !q.bi && q.key[0] === k[0] && q.key[1] !== 'dida' && !own(q)), true);
      // lines that give only an amount ("42 gur 3 barig") carry on counting whatever came before
      const mute = E.filter((q) => !q.bi && !q.key.length && fits(q)); if (mute.length) add('sum', E.filter((q) => !q.bi && (!q.key.length || starts(q.key, k))), false);
      add('sum', E.filter((q) => q.key.includes(k[0])), false);
      add('sum', E.filter((q) => q.bi === k[0]), true);
      add('part', E.filter((q) => q.label === k[0]), false);
    }
    if (totals.filter((t) => { const i = Q.indexOf(t); return i >= from && i <= at && t.dim === T.dim; }).length === 1) { add('all', E.filter((q) => !q.bi), false); if (!T.bi) add('all', E.filter((q) => !q.bi && q.dim === T.dim), false); }
    // rations: so many people or animals × so much each × days
    const R = []; let crowd = [], used = false;
    for (const q of span) { if (q.v === undefined || q.tot) continue; if (!q.ta && q.dim !== 'n') { crowd = []; used = false; continue; } if (q.ta && q.dim !== 'n') { if (crowd.length && (!k.length || !q.key.length || q.key[0] === k[0])) R.push({ c: crowd.slice(), q }); used = true; } else if (q.dim === 'n') { if (used) { crowd = []; used = false; } crowd.push(q); if (q.size !== undefined && q.sized.dim === T.dim) R.push({ c: [q], q: q.sized }); } }
    if (R.length && T.dim !== 'n') { const day = Q.find((q) => q.days), base = R.map(({ c, q }) => c.reduce((s, x) => s + x.v, 0) * (q.v / TICK)), list = [...new Set(R.flatMap(({ c, q }) => (c[0] === q ? [q] : [...c, q])))]; const work = R.every(({ c, q }) => !c.includes(q)) ? R.map(({ c, q }) => ({ n: c.reduce((s, x) => s + x.v, 0), each: q.v })) : null; out.push({ how: 'rate', list, gaps, terms: base, work }); const also = E.filter((q) => !q.bi && fits(q) && q.dim !== 'n' && (!k.length || q.key[0] === k[0])); if (also.length) out.push({ how: 'rate', list: [...also, ...list], gaps, terms: [...also.map(worth), ...base] }); if (day) out.push({ how: 'days', list: [...list, day], gaps, work, days: day.days, terms: base.map((x) => x * day.days) }); }
  }
  const P = Q.slice(0, at).filter((q) => q.tot && q.v !== undefined && q.dim === T.dim && (same(q.key, k) || !k.length || starts(q.key, k))); if (P.length > 1) out.push({ how: 'totals', list: P, gaps: false, terms: P.map((q) => q.v) });
  return out;
}

// Is exactly one figure of this thing lost, and is it plain where? Its count is gone but its name is
// there ("[x] gin2 i3"), and no other damage on the tablet could hide another. A broken name hides
// nothing, and a stretch with nothing left could hide anything, so neither says what a number was.
function lostNumber(W, Q, T) {
  const E = Q.filter((q) => !q.tot), gaps = E.filter((q) => q.gap); if (!T.key.length || E.some((q) => q.v !== undefined && q.cut)) return null;
  const o = W.find((w) => w.sure && w.list.length > 2); if (!o) return null;
  if (o.holes.length === 1 && !gaps.length) return { ...o, hole: o.holes[0] };
  return !o.holes.length && gaps.length === 1 && starts(gaps[0].of || [], T.key) ? { ...o, hole: gaps[0] } : null;
}

// → one verdict per total: { q, state, how, list, sum, want, hole, miss }
//   ok      the entries add up to it exactly
//   copy    it repeats a single entry (true, but it proves nothing)
//   off     named alike, every number legible, and they do not add up
//   found   one number is lost, and the total says what it was (see `lostNumber`)
//   dark    damage in the way       open   no telling how the total was made
export function check(Q, stated) {
  const totals = Q.filter((q) => q.tot && q.v !== undefined);
  return totals.map((T, n) => {
    const want = stated ? stated[n] : T.v, res = { q: T, state: 'open', want }; if (T.lost) return { ...res, state: 'dark' };
    const W = ways(Q, Q.indexOf(T), totals).map((o) => ({ ...o, sum: Math.round(o.terms.reduce((a, b) => a + b, 0)), holes: o.list.filter((q) => q.lost) }));
    const whole = W.filter((o) => !o.holes.length && o.sum === want), hit = whole.find((o) => o.list.length > 1) || whole[0];
    if (hit) return { ...res, state: hit.list.length > 1 ? 'ok' : 'copy', how: hit.how, list: hit.list, sum: hit.sum, work: hit.work, days: hit.days };
    const torn = lostNumber(W, Q, T); if (torn) res.torn = torn.sum;
    // the lost number must be one the scribe uses for the same thing elsewhere on this tablet, or it is no better than a guess
    if (torn && torn.list.filter((q) => !q.lost && q.v === want - torn.sum).length > 1) return { ...res, state: 'found', how: torn.how, list: torn.list, sum: torn.sum, miss: want - torn.sum, hole: torn.hole };
    const murky = Q.some((q) => q.split) || W.some((o) => o.how === 'rate') || W.some((o) => !o.sure && o.how === 'sum' && o.list.some((q) => !q.key.length));
    const best = W.filter((o) => o.sure && o.list.length > 1).sort((a, b) => Math.abs(a.sum - want) - Math.abs(b.sum - want))[0]; if (!best || murky) return W.some((o) => o.gaps || o.holes.length) ? { ...res, state: 'dark' } : res;
    // a line that breaks off after "3 sila of beer" may have gone on to the bread: no telling, if it is bread that is short
    const more = best.sum < want && Q.some((q, i) => i < Q.indexOf(T) && !q.tot && q.torn);
    return { ...res, state: more || best.gaps || best.holes.length || T.cut || best.list.some((q) => q.cut && q.key.length < 2) ? 'dark' : 'off', how: best.how, list: best.list, sum: best.sum };
  });
}
// For a total that is OFF: which single sign, read or copied differently, would put it right?
// Tries each number in play one or two strokes either way, and the pairs of signs that are easily confused.
const MIX = { disz: ['asz'], asz: ['disz'], barig: ['ban2', 'disz'], ban2: ['barig', 'u'], u: ['gesz2', 'ban2'], gesz2: ['u', 'disz'] };
export function slips(lines, r) {
  if (r.state !== 'off') return []; const out = [], need = r.want - r.sum, T = r.q;
  for (const q of [...r.list, T]) {
    if (q.v === undefined) continue; const w = lines[q.li].w, was = T.dim === 'v' && q.dim === 'n' && T.gur && q.asGur !== null ? q.asGur : q.v;
    for (let i = q.from; i < q.to; i++) {
      const m = /^(.*?)(\d+)((?:\/\d+)?)\(([a-z0-9']+)((?:@[a-z])?)\)(.*)$/.exec(w[i]); if (!m) continue;
      const tries = m[3] ? (MIX[m[4]] || []).map((s) => [+m[2], s]) : [[+m[2] - 2, m[4]], [+m[2] - 1, m[4]], [+m[2] + 1, m[4]], [+m[2] + 2, m[4]], ...(MIX[m[4]] || []).map((s) => [+m[2], s])];
      for (const [n, s] of tries) { if (n < 1 || n > 9) continue; const v2 = w.slice(); v2[i] = `${n}${m[3]}(${s})`; const a = quantity(v2, q.from); if (!a || a.to !== q.to) continue; const now = T.dim === 'v' && a.dim === 'n' && T.gur && a.asGur !== null ? a.asGur : a.v; if ((q === T ? was - now : now - was) === need) out.push({ li: q.li, i, was: bare(w[i]), now: v2[i], total: q === T, flagged: /[#?\[\]!]/.test(w[i]) }); }
    }
  }
  return out;
}
export const judge = (lines) => check(read(lines));

// Does anything besides the arithmetic point to this fix? Measured against luck in tools/build-extras.mjs.
// fixes: [{was, now, flagged}], ok: how many other totals on the tablet come out right
export const strong = (fixes, ok) => (ok >= 1 && fixes.some((f) => f.flagged)) || (ok >= 2 && fixes.length === 1) || fixes.some((f) => parseInt(f.was) === parseInt(f.now));
