// threads.mjs — each post is a finish; tie it to the work it shows and the threads that did that work.
//
// A post links a site (site-key.mjs); the site resolves to its directory (the same resolver as table.mjs:
// catalogue -> registry surface -> dir); the commits touching that directory since the site's previous
// post are the increment the post shows; each commit's Claude-Session trailer names its thread. Bots, the
// loop and merge-candidate squashes are excluded, and rebased copies count once (session + subject).
// For P11 / E13 (judge.mino.mobi/synthesis/#P11). Output is written OUTSIDE the repo, like the rest.
//
//   node threads.mjs <OUT>     # reads <OUT>/principal.car, writes <OUT>/threads.json and <OUT>/dump.json
//
// Known approximations: commits on any branch count, deployed or not; a site's first post is credited
// with its whole history before it. The load side (threads live per day) comes from the operator's
// session list, which is private: publish counts from it, never titles.
import { readFileSync, writeFileSync } from 'node:fs';
import { readCommits } from '../../scripts/lib/gitlog.mjs';
import { siteKey } from './site-key.mjs';
import { readRepo } from '../../packages/homunculus/car.mjs';
const R = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');
const OUT = process.argv[2];
const P = readRepo(new Uint8Array(readFileSync(OUT + '/principal.car')));
const urlsOf = (v) => { const out = []; for (const f of v.facets || []) for (const ft of f.features || []) if (ft.uri) out.push(ft.uri);
  const em = v.embed || {}; const ext = em.external || em.media?.external; if (ext?.uri) out.push(ext.uri);
  for (const m of String(v.text || '').matchAll(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:mino\.mobi|minomobi\.com)(?:\/[^\s)\]]*)?/gi)) out.push(m[0]); return out; };
const postRows = (P.collections.get('app.bsky.feed.post') || []).map(({ value }) => ({ at: value.createdAt, top: !value.reply, sites: [...new Set(urlsOf(value).map(siteKey).filter(Boolean))] }));
const cat = JSON.parse(readFileSync(R + '/catalogue.json', 'utf8')).entries;
const reg = JSON.parse(readFileSync(R + '/deploy-registry.json', 'utf8')).surfaces;
const BOT = /^(whetstone|autopilot|loop|ideas|lab-build|merge candidate|regenerate|catch up)\b|^Merge /i;
const C0 = readCommits({ merges: false, cwd: R });
const everPaths = new Set();
for (const c of C0) for (const f of c.files) { const p = f.split('/'); for (let i = 1; i <= p.length; i++) everPaths.add(p.slice(0, i).join('/')); }
const catBy = new Map(cat.map((e) => [siteKey(e.u), e]));
const regBy = Object.fromEntries(reg.map((s) => [s.surface, s]));
const hostDir = new Map(reg.filter((s) => s.endpoint).map((s) => [s.endpoint.replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase(), s.dir]));
function dirOf(key) {
  const e = catBy.get(key); const [host, ...rest] = key.split('/'); const path = rest.join('/'); const tries = [];
  if (e) { const sdir = regBy[e.surface]?.dir; if (e.surface === 'root' || !sdir) tries.push(path); else tries.push(path ? `${sdir}/${path}` : sdir); }
  if (hostDir.has(host)) tries.push(path ? `${hostDir.get(host)}/${path}` : hostDir.get(host));
  if (host === 'mino.mobi') tries.push(path);
  const label = host.replace(/\.mino\.mobi$/, ''); tries.push(path ? `${label}/${path}` : label);
  if (path) tries.push(`${label}/site/${path}`, `lab/www/${label}/${path}`);
  for (const t of tries) if (t && everPaths.has(t)) return t;
  for (const t of tries) if (t && everPaths.has(t + '.html')) return t + '.html';
  return null;
}
// work commits: agent or human, not bots/loop/integration; dedupe rebased copies by (session|subject)
const seen = new Set(), C = [];
for (const c of C0.sort((a, b) => a.t - b.t)) {
  if (c.actor === 'bot' || c.actor === 'loop' || BOT.test(c.subject)) continue;
  const k = (c.session || c.hFull) + '|' + c.subject; if (seen.has(k)) continue; seen.add(k); C.push(c);
}
const posts = postRows.filter((p) => p.sites.length)
  .map((p) => ({ t: Date.parse(p.at) / 1000, top: p.top, sites: p.sites })).sort((a, b) => a.t - b.t);
const dirCache = new Map(); const dOf = (k) => { if (!dirCache.has(k)) dirCache.set(k, dirOf(k)); return dirCache.get(k); };
// root-level dir '' (the landing) would match everything: skip it
const touches = (c, d) => c.files.some((f) => f === d || f.startsWith(d + '/'));
const lastPost = new Map(), out = [], dump = [];
for (const p of posts) for (const s of p.sites) {
  const d = dOf(s); const prev = lastPost.get(s) ?? 0; lastPost.set(s, p.t);
  if (d) dump.push({ t: p.t, top: p.top, site: s, prev, c: C.filter((c) => c.t <= p.t && touches(c, d)).map((c) => [c.t, c.session, c.actor[0]]) });
  if (!d) { out.push({ t: p.t, site: s, dir: null }); continue; }
  const inc = C.filter((c) => c.t > prev && c.t <= p.t && touches(c, d));
  out.push({ t: p.t, site: s, dir: d, first: prev === 0, commits: inc.length,
    sessions: [...new Set(inc.map((c) => c.session || 'branch:' + c.hFull.slice(0, 7)))], humanOnly: inc.length > 0 && inc.every((c) => c.actor === 'human') });
}
const threads = {};
for (const c of C) { if (c.actor !== 'agent' || !c.session) continue; const x = threads[c.session] ??= { a: c.t, b: c.t, n: 0, dirs: new Set() }; x.a = Math.min(x.a, c.t); x.b = Math.max(x.b, c.t); x.n++; c.dirs.forEach((d) => x.dirs.add(d)); }
for (const x of Object.values(threads)) x.dirs = x.dirs.size;
// For speccurve.py: every post with the full history of its directory, so any window can be cut.
writeFileSync(OUT + '/dump.json', JSON.stringify({ posts: dump, commits: C.map((c) => [c.t, c.session, c.actor[0]]) }));
writeFileSync(OUT + '/threads.json', JSON.stringify({ finishes: out, threads, unattributed: C.filter((c) => c.actor === 'agent' && !c.session).map((c) => c.t) }));
const f = out.filter((x) => x.dir);
console.log('site-posts', out.length, '| with a dir', f.length, '| with new work since last post', f.filter((x) => x.commits).length, '| first posts', f.filter((x) => x.first).length, '| threads', Object.keys(threads).length);
