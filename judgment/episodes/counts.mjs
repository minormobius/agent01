import { readFileSync, writeFileSync } from 'node:fs';
import { readRepo } from '../../packages/homunculus/car.mjs';
const S = process.argv[2];
const linking = JSON.parse(readFileSync(S + '/linking.json', 'utf8'));
const P = readRepo(new Uint8Array(readFileSync(S + '/principal.car')));
const API = 'https://public.api.bsky.app/xrpc/app.bsky.feed.getPosts';
const get = async (uris) => { for (let i = 0; i < 5; i++) { const r = await fetch(API + '?' + uris.map((u) => 'uris=' + encodeURIComponent(u)).join('&')); if (r.ok) return (await r.json()).posts; await new Promise((z) => setTimeout(z, 2000 * (i + 1))); } throw new Error('getPosts failed'); };
const counts = {};
const fetchAll = async (uris) => { for (let i = 0; i < uris.length; i += 25) for (const p of await get(uris.slice(i, i + 25))) counts[p.uri] = { like: p.likeCount || 0, repost: p.repostCount || 0, reply: p.replyCount || 0, quote: p.quoteCount || 0 }; };
await fetchAll(linking.map((p) => p.uri));
// Baseline: up to 40 top-level, non-site posts per month, spread evenly through the month.
const linked = new Set(linking.map((p) => p.uri));
const byMonth = {};
for (const { rkey, value } of P.collections.get('app.bsky.feed.post') || []) {
  if (value.reply) continue; const uri = `at://${P.did}/app.bsky.feed.post/${rkey}`; if (linked.has(uri)) continue;
  const m = String(value.createdAt).slice(0, 7); if (m < '2026-01') continue; (byMonth[m] ||= []).push({ uri, at: value.createdAt });
}
const sample = [];
for (const [m, arr] of Object.entries(byMonth)) { arr.sort((a, b) => a.at.localeCompare(b.at)); const step = Math.max(1, Math.floor(arr.length / 40)); for (let i = 0; i < arr.length && sample.length < 2000; i += step) sample.push({ ...arr[i], m }); }
await fetchAll(sample.map((x) => x.uri));
const base = {};
for (const x of sample) { const c = counts[x.uri]; if (c) (base[x.m] ||= []).push(c.like); }
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const baseline = Object.fromEntries(Object.entries(base).map(([m, a]) => [m, { n: a.length, median_likes: med(a) }]));
writeFileSync(S + '/counts.json', JSON.stringify({ counts, baseline }));
console.log('site posts counted', linking.filter((p) => counts[p.uri]).length, 'of', linking.length, '| baseline months', Object.keys(baseline).length);
console.log(Object.entries(baseline).sort().map(([m, b]) => `${m}: median ${b.median_likes} (n=${b.n})`).join('\n'));
