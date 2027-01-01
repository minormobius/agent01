// The corpus → what the site reads. Everything here is derived, deterministically, from:
//   CDLI Ur III corpus (MTAAC), CC0        github.com/cdli-gh/mtaac_cdli_ur3_corpus
//   CIGS site index, CC BY 4.0              doi.org/10.5281/zenodo.14568765
//   node ur/tools/build-texts.mjs --corpus <clone>/ur3_corpus_data --sites cigs.csv
// Writes ur/data/: rows, names, lexicon, post/NN, text/NNN (gzip), sites.json, years.json (counts), sums.json, stats.json
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { parse, bare, lost } from '../js/atf.js'; import { isNum } from '../js/num.js'; import { read, check, slips } from '../js/sums.js';
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const SRC = arg('corpus'), CSV = arg('sites'), OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data'); if (!SRC || !CSV) { console.error('need --corpus and --sites'); process.exit(1); }
const gz = (f, d) => { const b = zlib.gzipSync(typeof d === 'string' || d instanceof Uint8Array ? d : JSON.stringify(d), { level: 9 }); b[9] = 255; fs.writeFileSync(path.join(OUT, f), b); return b.length; };

// ---------------------------------------------------------------- places
const csv = (s) => { const R = []; let r = [], c = '', q = false; for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { r.push(c); c = ''; } else if (x === '\n') { r.push(c.replace(/\r$/, '')); R.push(r); r = []; c = ''; } else c += x; } if (c || r.length) { r.push(c); R.push(r); } return R; };
const [head, ...body] = csv(fs.readFileSync(CSV, 'utf8').replace(/^\uFEFF/, '')), col = (r, n) => r[head.indexOf(n)] || '';
const sites = body.filter((r) => r.length > 5 && col(r, 'lon_wgs1984')).map((r) => ({ id: col(r, 'site_id'), n: col(r, 'anc_name') || col(r, 'transc_name') || col(r, 'legacy_name').replace(/^uncertain \(mod\. (.*)\)$/, '$1'), m: col(r, 'transc_name') || (/\(mod\. (.*)\)/.exec(col(r, 'legacy_name')) || [])[1] || '', old: col(r, 'legacy_name'), x: +(+col(r, 'lon_wgs1984')).toFixed(3), y: +(+col(r, 'lat_wgs1984')).toFixed(3), a: +col(r, 'accuracy') || 0, pl: (/(\d+)$/.exec(col(r, 'pleiades_url')) || [])[1] || '', wp: col(r, 'wik_en'), c: (/proveniences\/(\d+)/.exec(col(r, 'cdli_provenience_id')) || [])[1] || '' }));
if (sites.length < 500) { console.error(`only ${sites.length} places in ${CSV}: that is not the CIGS index`); process.exit(1); }
for (const d of ['text', 'post']) { fs.rmSync(path.join(OUT, d), { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, d), { recursive: true }); }
const byOld = new Map(sites.map((s, i) => [s.old, i])), byAnc = new Map(sites.filter((s) => s.n).map((s, i) => [s.n.toLowerCase(), sites.indexOf(s)]));
const unplaced = {}; const place = (p) => { const t = p.replace(/\s*\?\s*$/, '').trim(); if (!t || /^uncertain \(mod\. uncertain\)/.test(t)) return -1; let i = byOld.get(t); if (i === undefined) i = byAnc.get(t.split(' (')[0].toLowerCase()); if (i === undefined) { unplaced[t] = (unplaced[t] || 0) + 1; return -1; } return i; };

// ---------------------------------------------------------------- dates
const KINGS = [['Ur-Namma', 18], ['Shulgi', 48], ['Amar-Suen', 9], ['Shu-Suen', 9], ['Ibbi-Suen', 24]], START = {}; let acc = 0; for (const [k, n] of KINGS) { START[k] = acc; acc += n; }
// → [year 0..107 or -1, king 0..4 or -1, month 0..13, day]
const when = (d) => { const m = /^(Ur-Namma|Shulgi|Amar-Suen|Shu-Suen|Ibbi-Suen)\.([^.]*)\.([^.]*)\.([^.; ]*)/.exec(d); if (!m) return [-1, -1, 0, 0]; const k = KINGS.findIndex((x) => x[0] === m[1]), y = /^\d\d?$/.test(m[2]) ? +m[2] : 0, mo = /^\d\d?d?$/.test(m[3]) ? parseInt(m[3], 10) : 0, da = /^\d\d?$/.test(m[4]) ? +m[4] : 0; const ok = y > 0 && y <= KINGS[k][1]; return [ok ? START[m[1]] + y - 1 : -1, k, ok && mo <= 13 ? mo : 0, ok && mo && da <= 30 ? da : 0]; };

// ---------------------------------------------------------------- texts
const E = JSON.parse(fs.readFileSync(SRC + '/corpus_20180410-215511.json', 'utf8')).entries.map((e) => ({ e, p: +e['CDLI no.'].slice(1) })).sort((a, b) => a.p - b.p);
const table = () => { const m = new Map(), a = []; return { a, of: (v) => { if (!m.has(v)) { m.set(v, a.length); a.push(v); } return m.get(v); } }; };
const G = table(), C = table(), T = table(), N = E.length, rows = { p: [], site: [], sure: [], year: [], king: [], month: [], day: [], genre: [], coll: [], type: [], lines: [], flag: [] }, names = { d: [], m: [] };
const terms = new Map(), texts = [], sums = [], tally = { ok: 0, copy: 0, off: 0, found: 0, dark: 0, open: 0 }, hows = {}, pool = [], kept = []; let tr = 0, withTotals = 0, slipN = 0, lineN = 0, wordN = 0;
E.forEach(({ e, p }, id) => {
  const f = `${SRC}/atf/P${String(p).padStart(6, '0')}.atf`, raw = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r/g, '') : '';
  const des = (/^&P\d+ = (.*)$/m.exec(raw) || [, e['Primary publication']])[1].trim(), text = raw.split('\n').map((l) => l.trim()).filter((l) => l && l[0] !== '&' && !/^#(atf|link|note|version)/.test(l) && !/^(@tablet|@object.*)$/.test(l)).join('\n');
  const L = parse(text), lines = L.filter((l) => l.k === 'line'), [y, k, mo, da] = when(e['Dates referenced']);
  const S = new Set(); for (const l of lines) for (const w of l.w) { if (lost(w) || isNum(w)) continue; const b = bare(w); if (b) { S.add(b); wordN++; } } lineN += lines.length;
  for (const b of S) { let t = terms.get(b); if (!t) terms.set(b, t = []); t.push(id); }
  let flag = 0; if (lines.some((l) => l.tr)) { flag |= 1; tr++; }
  if (/szu-?nigin/.test(text)) {
    withTotals++; const Q = read(L), V = check(Q), ok = V.filter((v) => v.state === 'ok').length; kept.push(Q);
    for (const v of V) { tally[v.state]++; pool.push(v.q.v); if (v.state === 'ok') hows[v.how] = (hows[v.how] || 0) + 1; }
    if (ok) flag |= 2;
    V.forEach((v, vi) => { if (v.state === 'found') { flag |= 8; sums.push({ p, k: 'found', line: v.q.li, of: v.q.key.join(' '), dim: v.q.dim, want: v.want, sum: v.sum, miss: v.miss, ok, n: v.list.length }); } if (v.state !== 'off') return; const s = slips(L, v); if (!s.length) return; slipN++; flag |= 4; sums.push({ p, k: 'slip', line: v.q.li, of: v.q.key.join(' '), dim: v.q.dim, want: v.want, sum: v.sum, ok, n: v.list.length, fix: s.map((x) => [lineName(L, x.li), x.was, x.now, x.total ? 1 : 0, x.flagged ? 1 : 0]) }); });
  }
  rows.p.push(p); rows.site.push(place(e.Provenience)); rows.sure.push(/\?/.test(e.Provenience) ? 0 : 1); rows.year.push(y); rows.king.push(k); rows.month.push(mo); rows.day.push(da); rows.genre.push(G.of(e.Genre.replace(/\s*\?$/, '') || 'uncertain')); rows.coll.push(C.of(e.Collection || '')); rows.type.push(T.of(e['Object type'].toLowerCase().replace(/ \(see object remarks\)/, '') || 'tablet')); rows.lines.push(lines.length); rows.flag.push(flag); names.d.push(des); names.m.push(e['Museum no.'] || ''); texts.push(text);
});
function lineName(L, li) { let f = ''; for (let i = li; i >= 0; i--) if (L[i].k === 'face') { f = L[i].t; break; } return (f ? f + ' ' : '') + L[li].n; }

// how often would chance do as well? Give every total another tablet's number, five times over.
let seed = 20270101; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647; let luck = 0, rounds = 5; for (let r = 0; r < rounds; r++) for (const Q of kept) { const n = Q.filter((q) => q.tot && q.v !== undefined).length; luck += check(Q, Array.from({ length: n }, () => pool[Math.floor(rnd() * pool.length)])).filter((v) => v.state === 'ok').length; }
const totals = Object.values(tally).reduce((a, b) => a + b);

// ---------------------------------------------------------------- words: one automatic gloss per spelling
const gloss = new Map(); for (const d of fs.readdirSync(SRC + '/annotated/morph').filter((x) => /^P\d+$/.test(x))) for (const f of fs.readdirSync(`${SRC}/annotated/morph/${d}`)) for (const l of fs.readFileSync(`${SRC}/annotated/morph/${d}/${f}`, 'utf8').split('\n')) { const a = l.split('\t'); if (a.length < 5 || a[0] === 'FORM' || gloss.has(a[0])) continue; gloss.set(a[0], a); }
const order = [...terms].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)), W = table(), lex = { w: [], n: [], g: [], pos: [], at: [] };
let shard = [], bytes = 0, si = 0, post = 0; const put = () => { if (!bytes) return; post += gz(`post/${String(si).padStart(2, '0')}.gz`, Buffer.concat(shard)); lex.at.push(lex.w.length); shard = []; bytes = 0; si++; };
for (const [w, ids] of order) {
  const b = []; let was = -1; for (const i of ids) { let d = i - was; was = i; while (d > 127) { b.push((d & 127) | 128); d >>>= 7; } b.push(d); }
  const a = gloss.get(w), m = a && /^([^[]*)\[([^\]]*)\]/.exec(a[1]); let g = m && m[2] && !/^\d+$/.test(m[2]) && !/^[\]-]/.test(m[2]) ? m[2].replace(/_/g, ' ') : ''; const lemma = m ? m[1] : '';
  lex.w.push(w); lex.n.push(ids.length); lex.g.push(W.of(g ? `${lemma}|${g}` : lemma ? lemma + '|' : '')); lex.pos.push(a ? a[2].split('.')[0] + (a[4][0] === 'D' ? '' : '~') : '');
  shard.push(Buffer.from(b)); bytes += b.length; if (bytes > 90000) put();
}
put(); const P = table(); lex.pos = lex.pos.map((x) => P.of(x)); lex.G = W.a; lex.P = P.a;

// ---------------------------------------------------------------- write
const PER = 128; let textBytes = 0; for (let i = 0; i < N; i += PER) textBytes += gz(`text/${String(i / PER).padStart(3, '0')}.gz`, texts.slice(i, i + PER));
const delta = rows.p.map((v, i) => v - (rows.p[i - 1] || 0)), sizes = { rows: gz('rows.gz', { ...rows, p: delta, G: G.a, C: C.a, T: T.a, per: PER }), names: gz('names.gz', names), lexicon: gz('lexicon.gz', lex), post, text: textBytes };
const grid = {}; let dated = 0, noplace = 0; for (let i = 0; i < N; i++) { const s = rows.site[i], y = rows.year[i]; if (s < 0) { noplace++; } if (y >= 0) dated++; const g = (grid[s] ||= { all: 0, y: {} }); g.all++; if (y >= 0) g.y[y] = (g.y[y] || 0) + 1; }
fs.writeFileSync(path.join(OUT, 'sites.json'), JSON.stringify({ sites: sites.map(({ old, ...s }) => s), ur3: grid }));
sums.sort((a, b) => (a.k < b.k ? 1 : a.k > b.k ? -1 : (a.fix?.length || 9) - (b.fix?.length || 9) || b.ok - a.ok || a.p - b.p)); gz('sums.gz', { dim: 'ticks: 10800 to a sila, mina or head', list: sums });
const stats = { tablets: N, lines: lineN, words: wordN, spellings: lex.w.length, dated, toMonth: rows.month.filter(Boolean).length, toDay: rows.day.filter(Boolean).length, translated: tr, unknownSite: noplace, sites: Object.keys(grid).length - 1, allSites: sites.length, withTotals, totals, tally, hows, chance: +(luck / rounds / totals).toFixed(4), slips: slipN, corpus: 'mtaac_cdli_ur3_corpus, 2018-04-10 export' };
fs.writeFileSync(path.join(OUT, 'stats.json'), JSON.stringify(stats, null, 1)); console.log(stats, sizes, 'shards', si, 'text files', Math.ceil(N / PER), 'unplaced', unplaced);
