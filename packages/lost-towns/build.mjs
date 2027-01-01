// Reads the transliterations the ur surface ships (ur/data) and writes data/evidence.json.
//   node packages/lost-towns/build.mjs [--check]
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { parse, bare, lost } from '../../ur/js/atf.js'; import { quantity, TICK } from '../../ur/js/num.js';
import { TOWNS, KEYS, townOf, SPOT } from './towns.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), U = path.join(here, '../../ur/data/');
const unzip = (f) => JSON.parse(zlib.gunzipSync(fs.readFileSync(U + f)));
// A year name starts "mu ..." and runs to the end of the column; "mu X-sze3" ("for X") is not one.
const isYear = (w) => w[0] === 'mu' && w.length > 1 && !/-sze3$/.test(w.at(-1));
const YEAR2 = /^(en|us2-sa|lugal|ma2|bad3|na-ru2|\{d\}(szu|amar|i-bi2|szul-gi|nanna)\b.*)$/; // a year name after the month, on one line
const cutYear = (w) => { const i = w.findIndex((x, j) => j && x === 'mu' && YEAR2.test(w[j + 1] || '')); return i < 0 ? w : w.slice(0, i); };
// The king's title, not a place on a route.
const isTitle = (w) => w[0] === 'lugal' && /^(uri5|kala|an)/.test(w[1] || '');

export function named(items) {
  const set = new Set(); let off = false;
  for (const l of items) {
    if (l.k === 'face' || l.k === 'col') { off = /^Seal/i.test(l.t || ''); continue; }
    if (l.k !== 'line' || !l.w.length || off) continue;
    const w = cutYear(l.w.map(bare)); if (isYear(w)) { off = true; continue; } if (isTitle(w)) continue;
    for (const x of w) { const k = /\{ki\}|tum-ma|da-gan/.test(x) ? townOf(x) : null; if (k) set.add(k); }
  }
  return set;
}

const ACTS = [['tow', /gid2/], ['float', /diri/], ['back', /gur-ra|gur-re/], ['unload', /ba-al/], ['load', /si-ga|ga2-ra|kesz2/], ['weir', /bala/], ['carry', /ga6|IL2|de6/]];
export function journeys(items) {
  const out = []; let e = null; const shut = () => { if (e) out.push(e); e = null; };
  for (const l of items) {
    if (l.k !== 'line' || !l.w.length) continue;
    const w = l.w, b = w.map(bare);
    if (/^(ugula|kiszib3|iti|szunigin|mu)$/.test(b[0])) { shut(); continue; }
    if (/^(giri3|ki|a2-bi|dub-sar)$/.test(b[0])) continue;
    const k = b.indexOf('u4'); let from = 0, q = null;
    if (k >= 0) { q = quantity(w, k + 1); if (!q || q.lost || !/^-sze3/.test(q.tail || '')) q = null; }
    if (q) {
      const g = k > 0 ? quantity(w, 0) : null, men = g && !g.lost ? g.v / TICK : k === 0 ? (e || out.at(-1))?.men ?? null : null;
      shut(); e = { days: q.v / TICK, men, from: [], to: [], acts: new Set(), boat: false, lines: [] }; from = q.to;
    }
    if (!e) continue;
    e.lines.push(l.t); const j = b.join(' '); if (/ma2/.test(j)) e.boat = true;
    for (const [a, re] of ACTS) if (re.test(j)) e.acts.add(a);
    b.forEach((x, i) => { const m = /-(ta|sze3)$/.exec(x); if (i < from || !m || lost(w[i])) return;
      // "i7 gir2-su{ki}" is the Girsu canal, "ka i7 tum-ma-al" the mouth of Tummal's: not the towns
      const t = /^(i7|ka|an-za-gar3|a-sza3|guru7|bar-la2)$/.test(b[i - 1] || '') ? null : townOf(x); (m[1] === 'ta' ? e.from : e.to).push(t || '?'); });
  }
  shut(); return out;
}
// What may enter the fit: one start, one end, towing only, or towing out and bringing the boat back.
export function kind(e) {
  if (!e.boat || e.from.length !== 1 || e.to.length !== 1 || e.from[0] === '?' || e.to[0] === '?' || e.from[0] === e.to[0]) return null;
  if (e.days <= 1 && e.men >= 20) return 'man-days';
  if (e.lines.some((l) => /ma2-la2/.test(l))) return 'raft';
  const a = [...e.acts].filter((x) => x !== 'carry').sort().join('+');
  return a === 'tow' ? 'one way' : a === 'back+tow' ? 'there and back' : 'mixed';
}

// skip: leave one find-spot's tablets out (explore.mjs)
export function evidence(skip = null) {
  const R = unzip('rows.gz'), P = JSON.parse(fs.readFileSync(U + 'sites.json')).sites; let s = 0; const p = R.p.map((d) => (s += d));
  const n = KEYS.length, pair = {}, spot = {}, tablets = new Array(n).fill(0), legs = []; let naming = 0;
  for (let f = 0, i = 0; i < p.length; f++) for (const t of unzip(`text/${String(f).padStart(3, '0')}.gz`)) {
    const id = i++, where = SPOT[P[R.site[id]]?.n]; if (skip && where === skip) continue; if (where) (spot[where] ||= { tablets: 0, names: {} }).tablets++;
    if (!/\{ki\}|tum-ma|da-gan|gar-sza/.test(t)) continue;
    const items = parse(t), set = [...named(items)].sort((a, b) => KEYS.indexOf(a) - KEYS.indexOf(b)); if (set.length) naming++;
    for (const k of set) { tablets[KEYS.indexOf(k)]++; if (where) spot[where].names[k] = (spot[where].names[k] || 0) + 1; }
    set.forEach((a, x) => set.slice(x + 1).forEach((b) => { const key = a + '|' + b; pair[key] = (pair[key] || 0) + 1; }));
    if (/u4/.test(t) && /ma2/.test(t)) for (const e of journeys(items)) { const c = kind(e); if (c) legs.push({ p: 'P' + String(p[id]).padStart(6, '0'), from: e.from[0], to: e.to[0], days: e.days, men: e.men, kind: c, text: e.lines.join(' / ') }); }
  }
  const at = {}; for (const k of KEYS) if (TOWNS[k].at) { const z = P.find((q) => q.n === TOWNS[k].at); at[k] = [z.x, z.y]; }
  return { note: 'Built by packages/lost-towns/build.mjs from ur/data. Unreviewed.', tablets: p.length, naming, at, named: Object.fromEntries(KEYS.map((k, i) => [k, tablets[i]])), pair, spot, legs };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = path.join(here, 'data/evidence.json'), out = JSON.stringify(evidence(), null, 1) + '\n';
  if (process.argv.includes('--check')) { const ok = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === out; console.log(ok ? 'evidence.json is current' : 'evidence.json is STALE'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(f, out); const e = JSON.parse(out); const c = {}; for (const l of e.legs) c[l.kind] = (c[l.kind] || 0) + 1;
  console.log(e.naming, 'tablets name a listed town;', 'journeys', JSON.stringify(c)); console.log(JSON.stringify(e.named)); console.log(Object.entries(e.spot).map(([k, v]) => k + ' ' + v.tablets).join(', '));
}
