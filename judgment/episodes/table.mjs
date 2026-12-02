// table.mjs — one row per site URL the person posted about: their posts, the crowd's reception, the
// judge's engagement, whether the URL is live, the git record, and (if the corpus is fetched)
// mentions in the private session corpus.
//
//   node table.mjs <OUT> [CORPUS_CLONE]
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { siteKey } from './site-key.mjs';

const OUT = process.argv[2], CORPUS = process.argv[3];
const R = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');
const linking = JSON.parse(readFileSync(join(OUT, 'linking.json'), 'utf8'));
const judge = JSON.parse(readFileSync(join(OUT, 'judge.json'), 'utf8'));
const { counts, baseline } = JSON.parse(readFileSync(join(OUT, 'counts.json'), 'utf8'));
const cat = JSON.parse(readFileSync(join(R, 'catalogue.json'), 'utf8')).entries;
const reg = JSON.parse(readFileSync(join(R, 'deploy-registry.json'), 'utf8')).surfaces;
const catBy = new Map(cat.map((e) => [siteKey(e.u), e]));
const regBy = Object.fromEntries(reg.map((s) => [s.surface, s]));
const hostDir = new Map(reg.filter((s) => s.endpoint).map((s) => [s.endpoint.replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase(), s.dir]));

// Every path that has existed on any branch, so sites living only on other branches still resolve.
const everPaths = new Set();
for (const line of execFileSync('git', ['-C', R, 'log', '--all', '--name-only', '--format='], { encoding: 'utf8', maxBuffer: 1e9 }).split('\n')) {
  if (!line) continue; const parts = line.split('/');
  for (let i = 1; i <= parts.length; i++) everPaths.add(parts.slice(0, i).join('/'));
}
function dirOf(key) {
  const e = catBy.get(key);
  const [host, ...rest] = key.split('/'); const path = rest.join('/');
  const tries = [];
  if (e) {
    const sdir = regBy[e.surface]?.dir;
    if (e.surface === 'root' || !sdir) tries.push(path); else tries.push(path ? `${sdir}/${path}` : sdir);
  }
  if (hostDir.has(host)) tries.push(path ? `${hostDir.get(host)}/${path}` : hostDir.get(host));
  if (host === 'mino.mobi') tries.push(path);
  const label = host.replace(/\.mino\.mobi$/, '');
  tries.push(path ? `${label}/${path}` : label);
  // A bare path at the repo root belongs to mino.mobi itself, never to a subdomain
  // (bismuth.mino.mobi/lab is not the lab factory at lab/).
  if (path) tries.push(`${label}/site/${path}`, `lab/www/${label}/${path}`);
  for (const t of tries) if (t && everPaths.has(t)) return t;
  for (const t of tries) if (t && everPaths.has(t + '.html')) return t + '.html';
  return null;
}
// A hub's own history excludes folders that are other sites in the table: rite.mino.mobi gathered a
// dozen independent projects (font, lexicon, atlas, ...), each its own row; their commits are theirs.
let nestedOf = () => [];
const gitDates = (dir) => { try { return execFileSync('git', ['-C', R, 'log', '--all', '--format=%cs', '--', dir, ...nestedOf(dir).map((d) => ':(exclude)' + d)], { encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n').filter(Boolean); } catch { return []; } };

// Is the site live? Try every form it could have: as posted (no trailing slash on a file), on the
// other zone (mino.mobi and minomobi.com are separate), at the catalogue's URL, and at the hub path
// mino.mobi/<name>/ that many subdomain sites moved to. The first that answers 200 is where it lives.
const asUrl = (k) => 'https://' + k + (k.includes('/') && !/\.[a-z0-9]{2,5}$/i.test(k) ? '/' : '');
const byName = new Map(cat.map((e) => [e.n.toLowerCase(), e]));
async function probe(u) {
  try { const res = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(15000) }); const body = res.status === 200 ? await res.text() : ''; return { status: res.status, final: res.url, hash: body.length > 400 ? createHash('sha256').update(body).digest('hex').slice(0, 16) : null }; }
  catch { return { status: 0, final: null }; }
}
async function live(key) {
  const [host, ...rest] = key.split('/'); const label = host.replace(/\.mino\.mobi$/, ''); const last = rest.at(-1) || label;
  const tries = [asUrl(key), asUrl(key.replace(/^([^/]*)mino\.mobi/, '$1minomobi.com'))];
  if (catBy.get(key)) tries.push(catBy.get(key).u);
  if (!rest.length) tries.push(`https://mino.mobi/${label}/`);
  const named = byName.get(last);
  if (named && (siteKey(named.u) || '').split('/').pop().replace(/\.mino\.mobi$/, '') === last) tries.push(named.u);
  let first = null;
  for (const u of [...new Set(tries)]) { const r = await probe(u); if (!first) first = r; if (r.status === 200) return { status: 200, hash: r.hash, final: r.final.replace(/^https:\/\//, '').replace(/\/$/, '') }; }
  return { status: first?.status ?? 0, final: null };
}

// Session corpus: the principal's turns (Sept–Nov only), mention by host+path.
const turns = [];
if (CORPUS) {
  try {
    for (const f of execFileSync('git', ['-C', CORPUS, 'ls-tree', '--name-only', 'FETCH_HEAD', 'sessions/'], { encoding: 'utf8' }).trim().split('\n'))
      for (const t of JSON.parse(execFileSync('git', ['-C', CORPUS, 'show', 'FETCH_HEAD:' + f], { encoding: 'utf8', maxBuffer: 1e8 })).turns) if (t.role === 'principal') turns.push(String(t.text || '').toLowerCase());
  } catch { /* corpus not fetched */ }
}

const sites = new Map();
const row = (k) => { if (!sites.has(k)) sites.set(k, { site: k, posts: [], judge: { like: 0, reply: 0, quote: 0, repost: 0 } }); return sites.get(k); };
for (const p of linking) for (const s of p.sites) row(s).posts.push(p);
for (const k of Object.keys(judge)) for (const x of judge[k]) for (const s of x.sites) row(s).judge[k]++;

const keys = [...sites.keys()].filter((k) => sites.get(k).posts.length);
const liveness = {};
for (let i = 0; i < keys.length; i += 12) await Promise.all(keys.slice(i, i + 12).map(async (k) => { liveness[k] = await live(k); }));

// Second pass: a site that still doesn't answer is tried where its moved siblings went
// (cards.mino.mobi/yum -> mino.mobi/cards/games/yum suggests cards.mino.mobi/gem -> .../games/gem).
const parentOf = (k) => k.split('/').slice(0, -1).join('/');
for (const k of keys.filter((k) => liveness[k].status !== 200 && k.includes('/'))) {
  const leaf = k.split('/').pop();
  const homes = new Set(keys.filter((s) => s !== k && liveness[s].final && s.split('/')[0] === k.split('/')[0]).map((s) => parentOf(liveness[s].final)));
  for (const h of homes) { const r = await probe('https://' + h + '/' + leaf + '/'); if (r.status === 200) { liveness[k] = { status: 200, hash: r.hash, final: r.final.replace(/^https:\/\//, '').replace(/\/$/, '') }; break; } }
}

// One site can carry several URLs: served at two addresses from one folder (math.mino.mobi/cohomology
// and mino.mobi/cohomology), or posted before and after a move (noise.mino.mobi -> mino.mobi/noise).
// Rows that share an exact code folder or a live address are one site. Every folder lookup here is
// exact (the folder's last segment is the page's), so pages of a series are never merged by their host.
const dirs = Object.fromEntries(keys.map((k) => [k, dirOf(k)]));
const parent = Object.fromEntries(keys.map((k) => [k, k]));
const find = (k) => (parent[k] === k ? k : (parent[k] = find(parent[k])));
const union = (a, b) => { parent[find(a)] = find(b); };
const byDir = new Map(), byLive = new Map();
for (const k of keys) {
  if (dirs[k]) { if (byDir.has(dirs[k])) union(k, byDir.get(dirs[k])); else byDir.set(dirs[k], k); }
  const addr = (liveness[k]?.status === 200 && liveness[k].final ? liveness[k].final : k).toLowerCase();
  if (byLive.has(addr)) union(k, byLive.get(addr)); else byLive.set(addr, k);
}
// Identical pages on different hosts are one site served twice (math.mino.mobi/cohomology and
// mino.mobi/cohomology), unless the page is just its host's front page returned for any path.
const rootHash = {};
for (const h of new Set(keys.map((k) => (liveness[k]?.final || k).split('/')[0]))) rootHash[h] = (await probe('https://' + h + '/')).hash;
const byHash = new Map();
for (const k of keys) {
  const l = liveness[k]; if (!l?.hash) continue; const host = (l.final || k).split('/')[0];
  if (l.hash === rootHash[host] && (l.final || k).includes('/')) continue;
  const other = byHash.get(l.hash);
  if (other && other.host !== host) union(k, other.k); else if (!other) byHash.set(l.hash, { k, host });
}
const allDirs = [...new Set(Object.values(dirs).filter(Boolean))];
// (Not used for exclusion: a sub-page of one site, like ns's explainers, is part of that site. Kept for reference.)
const pageDirsUnder = (dir) => { const out = []; const root = join(R, dir);
  const go = (p, depth) => { if (depth > 4 || !existsSync(p) || !statSync(p).isDirectory()) return;
    for (const n of readdirSync(p)) { if (n.startsWith('.') || n === 'node_modules') continue; const q = join(p, n);
      if (statSync(q).isDirectory()) { if (existsSync(join(q, 'index.html'))) out.push(q.slice(R.length + 1)); else go(q, depth + 1); } } };
  go(root, 0); return out; };
nestedOf = (dir) => allDirs.filter((d) => d !== dir && d.startsWith(dir + '/'));
const groups = new Map();
for (const k of keys) { const g = find(k); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(k); }
// The row's identity: the catalogued member if any, else the one already at its live address, else the shortest.
const primary = (ks) => ks.find((k) => catBy.get(k)) || ks.find((k) => liveness[k]?.final?.toLowerCase() === k) || [...ks].sort((a, b) => a.length - b.length)[0];

const rows = [];
for (const ks of groups.values()) {
  const k = primary(ks), set = new Set(ks);
  const posts = [...new Map(ks.flatMap((x) => sites.get(x).posts).map((p) => [p.uri, p])).values()].sort((a, b) => a.at.localeCompare(b.at));
  const jc = { like: 0, reply: 0, quote: 0, repost: 0 };
  for (const kind of Object.keys(judge)) jc[kind] = judge[kind].filter((x) => x.sites.some((s) => set.has(s))).length;
  const first = posts[0];
  const rel = (p) => { const c = counts[p.uri]; const b = baseline[p.at.slice(0, 7)]?.median_likes; return c && b ? c.like / b : null; };
  const sum = (f) => posts.reduce((a, p) => a + (counts[p.uri]?.[f] || 0), 0);
  const rels = posts.map(rel).filter((x) => x != null);
  const dir = ks.map((x) => dirs[x]).find(Boolean) || null; const gd = dir ? gitDates(dir) : [];
  const e = catBy.get(k);
  const lv = ks.map((x) => liveness[x]).find((l) => l?.status === 200) || liveness[k];
  rows.push({
    site: e?.n && e.n !== k ? e.n : k, key: k, aliases: ks.filter((x) => x !== k), url: lv?.final ? 'https://' + lv.final : asUrl(k),
    listed: !!e, heat: e?.a || null, born: e?.b || null, category: e?.c || null, dir,
    live: lv?.status ?? 0, lives_at: lv?.final && lv.final.toLowerCase() !== k ? lv.final : null,
    first_post: first.at.slice(0, 10), first_post_url: 'https://bsky.app/profile/' + first.uri.split('/')[2] + '/post/' + first.uri.split('/').pop(),
    principal_posts: posts.length,
    promo_span_days: Math.round((Date.parse(posts.at(-1).at) - Date.parse(first.at)) / 864e5),
    first_post_rel_likes: rel(first) == null ? null : +rel(first).toFixed(2), best_rel_likes: rels.length ? +Math.max(...rels).toFixed(2) : null,
    likes: sum('like'), reposts: sum('repost'), replies: sum('reply'), quotes: sum('quote'),
    judge: jc, judge_engaged: Object.values(jc).some((v) => v > 0), judge_words: jc.reply + jc.quote,
    commits: gd.length, commits_after_first_post: gd.filter((d) => d > first.at.slice(0, 10)).length,
    last_commit: gd[0] || null, corpus_mentions: turns.filter((t) => ks.some((x) => t.includes(x))).length,
  });
}
rows.sort((a, b) => b.principal_posts - a.principal_posts);
writeFileSync(join(OUT, 'episodes.json'), JSON.stringify(rows, null, 1));
const st = {}; for (const r of rows) st[r.live] = (st[r.live] || 0) + 1;
console.log('sites', rows.length, '| merged from', keys.length, 'URLs', '| catalogued', rows.filter((r) => r.listed).length, '| judge engaged', rows.filter((r) => r.judge_engaged).length, '| code found', rows.filter((r) => r.dir).length, '| with git history', rows.filter((r) => r.commits).length, '| live status', JSON.stringify(st));
