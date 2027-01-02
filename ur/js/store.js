// Everything the pages read. Files are fetched once, when first needed, and kept.
import { plain } from './atf.js'; import { GOODS } from './words.js';
const AT = new URL('../data/', import.meta.url), kept = new Map();
const once = (k, f) => { if (!kept.has(k)) kept.set(k, f().catch((e) => { kept.delete(k); throw e; })); return kept.get(k); };
const get = async (f) => { const r = await fetch(new URL(f, AT)); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; };
const json = (f) => once(f, async () => (await get(f)).json());
const open = (f) => get(f).then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))));
const zip = (f) => once(f, async () => (await open(f)).json());
// the index writes Puzriš-Dagan, English writes Puzrish-Dagan
export const sites = () => once('sites', async () => { const d = await json('sites.json'); for (const s of d.sites) for (const k of ['n', 'm']) if (s[k]) s[k] = s[k].replace(/š/g, 'sh').replace(/Š/g, 'Sh'); return d; });
export const stats = () => json('stats.json'), signs = () => json('signs.json'), land = () => json('land.json'), names = () => zip('names.gz'), sums = () => zip('sums.gz'), recheck = () => json('recheck.json'), mounds = () => json('mounds.json?v=2'); // raise v when the file's shape changes: browsers keep it an hour
export const years = () => json('years.json').catch(() => null), finds = () => json('finds.json').catch(() => []), groups = () => json('words.json').catch(() => null);

export const rows = () => once('rows', async () => {
  const r = await zip('rows.gz'), N = r.p.length, p = new Int32Array(N); let s = 0; for (let i = 0; i < N; i++) p[i] = s += r.p[i];
  const idOf = (n) => { let a = 0, b = N - 1; while (a <= b) { const m = (a + b) >> 1; if (p[m] === n) return m; if (p[m] < n) a = m + 1; else b = m - 1; } return -1; };
  return { ...r, N, p, idOf };
});
export const text = async (id) => { const { per } = await rows(), s = await zip(`text/${String(Math.floor(id / per)).padStart(3, '0')}.gz`); return s[id % per]; };

export const lexicon = () => once('lexicon', async () => {
  const L = await zip('lexicon.gz'), at = new Map(L.w.map((w, i) => [w, i])), N = L.w.length, lemma = L.G.map((g) => g.split('|')[0]), means = L.G.map((g) => g.split('|')[1] || '');
  const key = (s) => s.toLowerCase().replace(/sz|sh|š/g, 's').replace(/[^a-z0-9]/g, '').replace(/\d/g, ''), keys = lemma.map(key), by = new Map();
  for (let i = 0; i < N; i++) { const k = keys[L.g[i]]; if (!k) continue; if (!by.has(k)) by.set(k, []); by.get(k).push(i); }
  const own = new Map(); for (const g of GOODS) for (const w of g.w) if (at.has(w)) own.set(at.get(w), g);
  return { ...L, at_: L.at, N, at, by, key, means: (i) => own.get(i)?.en || means[L.g[i]], sure: (i) => own.has(i), auto: (i) => means[L.g[i]], lemma: (i) => lemma[L.g[i]], kind: (i) => L.P[L.pos[i]].replace('~', ''), good: (i) => own.get(i) };
});
// the tablets a spelling is on
export const post = (t) => once('p' + t, async () => {
  const L = await lexicon(); let s = 0; while (L.at_[s] <= t) s++; const first = s ? L.at_[s - 1] : 0, b = await once('post' + s, async () => new Uint8Array(await (await open(`post/${String(s).padStart(2, '0')}.gz`)).arrayBuffer()));
  const offs = await once('off' + s, async () => { const o = []; let i = 0; for (let k = first; k < L.at_[s]; k++) { o.push(i); for (let n = L.n[k]; n; n--) { while (b[i] & 128) i++; i++; } } return o; });
  const out = new Int32Array(L.n[t]); let i = offs[t - first], was = -1; for (let n = 0; n < out.length; n++) { let d = 0, h = 0, c; do { c = b[i++]; d |= (c & 127) << h; h += 7; } while (c & 128); out[n] = was += d; } return out;
});

// what someone typed → spellings. "sheep", "udu", "šum₂", "Shulgi", "lu2-{d}szara2", "ur-*"
export function spellings(L, q) {
  const s = q.trim(), p = plain(s), low = s.toLowerCase(); if (!s) return null;
  if (p.endsWith('*') && p.length > 2) { const h = p.slice(0, -1), t = []; for (let i = 0; i < L.N; i++) if (L.w[i].startsWith(h)) t.push(i); return t.length ? { q: s, how: 'begins', t } : null; }
  const good = GOODS.find((g) => g.en === low || g.also?.includes(low)); if (good) { const t = good.w.map((w) => L.at.get(w)).filter((i) => i !== undefined); if (t.length) return { q: s, how: 'means', en: good.en, t, good }; }
  if (L.at.has(p)) return { q: s, how: 'spelt', t: [L.at.get(p)] };
  const t = []; for (let i = 0; i < L.N; i++) { const m = L.means(i); if (m && (m === low || m + 's' === low || m === low + 's')) t.push(i); } if (t.length) return { q: s, how: 'means', en: low, t };
  const k = L.key(s); if (k.length > 1 && L.by.has(k)) return { q: s, how: 'name', t: L.by.get(k) };
  const loose = []; if (k.length > 3) { for (let i = 0; i < L.N && loose.length < 400; i++) if (L.key(L.w[i].replace(/\{[^}]*\}/g, '')) === k || L.key(L.w[i]) === k) loose.push(i); if (loose.length) return { q: s, how: 'name', t: loose }; }
  return null;
}
export async function tablets(t) { const all = await Promise.all(t.map(post)); if (all.length === 1) return all[0]; const s = new Set(); for (const a of all) for (const i of a) s.add(i); return Int32Array.from(s).sort(); }
