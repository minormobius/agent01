// Private analysis: principal's site-linking posts, threads, and judge's engagement with them.
import { readFileSync, writeFileSync } from 'node:fs';
import { readRepo } from '../../packages/homunculus/car.mjs';
const S = process.argv[2];
const P = readRepo(new Uint8Array(readFileSync(S + '/principal.car')));
const N = readRepo(new Uint8Array(readFileSync(S + '/judge.car')));
const cat = JSON.parse(readFileSync(new URL('../../catalogue.json', import.meta.url), 'utf8')).entries;
// URL -> catalogue entry by longest prefix (host + path), across the domain forms used over time.
const norm = (u) => { try { const x = new URL(u.startsWith('http') ? u : 'https://' + u); let h = x.hostname.replace(/^www\./, ''); return (h + x.pathname).replace(/\/+$/, '').toLowerCase(); } catch { return null; } };
const keys = cat.map((e) => ({ e, k: norm(e.u) })).filter((x) => x.k).sort((a, b) => b.k.length - a.k.length);
const alias = (k) => [k, k.replace(/^mino\.mobi\//, 'minomobi.com/'), k.replace(/\.mino\.mobi/, '.minomobi.com')];
function siteOf(u) {
  const k = norm(u); if (!k || !/mino\.mobi|minomobi\.com/.test(k)) return null;
  for (const { e, k: ek } of keys) for (const a of alias(ek)) if (k === a || k.startsWith(a + '/')) return e.n;
  const host = k.split('/')[0];
  if (host === 'mino.mobi' || host === 'minomobi.com') return 'landing';
  for (const { e, k: ek } of keys) for (const a of alias(ek)) if (a.split('/')[0] === host && !a.includes('/')) return e.n;
  for (const { e, k: ek } of keys) for (const a of alias(ek)) if (a.split('/')[0] === host) return e.n;
  if (/^bsky\.app/.test(k)) return null;
  const label = host.split('.')[0];
  const byName = cat.find((e) => e.n.toLowerCase() === label || (e.surface || '').toLowerCase() === label);
  if (byName) return byName.n;
  return '?' + k.split('/').slice(0, 2).join('/');
}
const urlsOf = (v) => {
  const out = [];
  for (const f of v.facets || []) for (const ft of f.features || []) if (ft.uri) out.push(ft.uri);
  const em = v.embed || {}; const ext = em.external || em.media?.external; if (ext?.uri) out.push(ext.uri);
  for (const m of String(v.text || '').matchAll(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:mino\.mobi|minomobi\.com)(?:\/[^\s)\]]*)?/gi)) out.push(m[0]);
  return out;
};
// A name counts as evidence only if the person had practically never used the word before the
// site existed (at most twice in all posts before its birth date): coined names pass, common words don't.
const allPosts = P.collections.get('app.bsky.feed.post') || [];
const cand = new Map(cat.filter((e) => e.n.length >= 6 && /^[a-z0-9-]+$/i.test(e.n)).map((e) => [e.n.toLowerCase(), e]));
const before = new Map([...cand.keys()].map((k) => [k, 0]));
const wordRe = /[a-z][a-z0-9-]{5,}/g;
for (const { value } of allPosts) for (const w of new Set((String(value.text || '').toLowerCase().match(wordRe)) || [])) { const e = cand.get(w); if (e && e.b && String(value.createdAt) < e.b) before.set(w, before.get(w) + 1); }
const NAMEABLE = new Map([...cand].filter(([w, e]) => e.b && before.get(w) <= 2).map(([w, e]) => [w, e.n]));
const PDID = P.did, posts = P.collections.get('app.bsky.feed.post') || [];
const byUri = new Map();
for (const { rkey, value } of posts) {
  const uri = `at://${PDID}/app.bsky.feed.post/${rkey}`;
  const root = value.reply?.root?.uri || uri;
  const sites = [...new Set(urlsOf(value).map(siteOf).filter(Boolean))];
  // A launch posted as a screenshot or video carries no link: also match a distinctive site name
  // (6+ letters, not an English word in common use) said in the text. Marked, so it can be excluded.
  const named = (value.text || '').toLowerCase().match(/[a-z][a-z0-9-]{5,}/g) || [];
  for (const w of new Set(named)) if (NAMEABLE.has(w) && !sites.includes(NAMEABLE.get(w))) sites.push(NAMEABLE.get(w));
  byUri.set(uri, { uri, root, at: value.createdAt, sites, text: value.text || '' });
}
// A thread is about every site any principal post in it links.
const threadSites = new Map();
for (const p of byUri.values()) if (p.sites.length) { const s = threadSites.get(p.root) || new Set(); p.sites.forEach((x) => s.add(x)); threadSites.set(p.root, s); }
const sitesForPost = (uri) => { const p = byUri.get(uri); if (!p) return []; return [...(threadSites.get(p.root) || [])]; };
const linking = [...byUri.values()].filter((p) => p.sites.length);
// judge: likes, replies, quotes, reposts aimed at any principal post in a site thread.
const nv = { like: [], reply: [], quote: [], repost: [] };
for (const { value } of N.collections.get('app.bsky.feed.like') || []) { const s = sitesForPost(value.subject?.uri); if (s.length) nv.like.push({ at: value.createdAt, subject: value.subject.uri, sites: s }); }
for (const { value } of N.collections.get('app.bsky.feed.repost') || []) { const s = sitesForPost(value.subject?.uri); if (s.length) nv.repost.push({ at: value.createdAt, subject: value.subject.uri, sites: s }); }
for (const { rkey, value } of N.collections.get('app.bsky.feed.post') || []) {
  const uri = `at://${N.did}/app.bsky.feed.post/${rkey}`;
  const par = value.reply?.parent?.uri, rt = value.reply?.root?.uri;
  const s = [...new Set([...sitesForPost(par), ...sitesForPost(rt)])];
  if (s.length) nv.reply.push({ at: value.createdAt, uri, parent: par, sites: s, text: value.text || '' });
  const q = value.embed?.record?.uri || value.embed?.record?.record?.uri;
  const sq = sitesForPost(q); if (sq.length) nv.quote.push({ at: value.createdAt, uri, subject: q, sites: sq, text: value.text || '' });
  // judge linking a site directly
  const own = [...new Set(urlsOf(value).map(siteOf).filter(Boolean))];
  if (own.length) nv.quote.push({ at: value.createdAt, uri, subject: null, sites: own, text: value.text || '', direct: true });
}
writeFileSync(S + '/linking.json', JSON.stringify(linking));
writeFileSync(S + '/judge.json', JSON.stringify(nv));
const siteCount = {}; for (const p of linking) for (const s of p.sites) siteCount[s] = (siteCount[s] || 0) + 1;
const known = Object.keys(siteCount).filter((s) => !s.startsWith('?'));
console.log('principal posts', posts.length, '| linking a site', linking.length, '| threads', threadSites.size, '| catalogue sites linked', known.length, 'of', cat.length);
console.log('unmatched hosts', Object.entries(siteCount).filter(([s]) => s.startsWith('?')).sort((a, b) => b[1] - a[1]).slice(0, 12).map((x) => x.join(':')).join(' '));
const d = linking.map((p) => p.at.slice(0, 7)).sort(); console.log('linking posts from', d[0], 'to', d.at(-1));
console.log('judge on site threads: likes', nv.like.length, 'replies', nv.reply.length, 'quotes/links', nv.quote.length, 'reposts', nv.repost.length);
const ns = new Set([...nv.like, ...nv.reply, ...nv.quote, ...nv.repost].flatMap((x) => x.sites)); console.log('sites judge engaged with', ns.size);
