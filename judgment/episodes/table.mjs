// table.mjs — one row per site URL the person posted about: their posts, the crowd's reception, the
// judge's engagement, whether the URL is live, the git record, and (if the corpus is fetched)
// mentions in the private session corpus.
//
//   node table.mjs <OUT> [CORPUS_CLONE]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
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
  if (path) { tries.push(path); tries.push(`${label}/site/${path}`, `lab/www/${label}/${path}`); }
  for (const t of tries) if (t && everPaths.has(t)) return t;
  for (const t of tries) if (t && everPaths.has(t + '.html')) return t + '.html';
  return null;
}
const gitDates = (dir) => { try { return execFileSync('git', ['-C', R, 'log', '--all', '--format=%cs', '--', dir], { encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n').filter(Boolean); } catch { return []; } };

// Is the site live? Try every form it could have: as posted (no trailing slash on a file), on the
// other zone (mino.mobi and minomobi.com are separate), at the catalogue's URL, and at the hub path
// mino.mobi/<name>/ that many subdomain sites moved to. The first that answers 200 is where it lives.
const asUrl = (k) => 'https://' + k + (k.includes('/') && !/\.[a-z0-9]{2,5}$/i.test(k) ? '/' : '');
const byName = new Map(cat.map((e) => [e.n.toLowerCase(), e]));
async function probe(u) {
  try { const res = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(15000) }); return { status: res.status, final: res.url }; }
  catch { return { status: 0, final: null }; }
}
async function live(key) {
  const [host, ...rest] = key.split('/'); const label = host.replace(/\.mino\.mobi$/, ''); const last = rest.at(-1) || label;
  const tries = [asUrl(key), asUrl(key.replace(/^([^/]*)mino\.mobi/, '$1minomobi.com'))];
  if (catBy.get(key)) tries.push(catBy.get(key).u);
  if (!rest.length) tries.push(`https://mino.mobi/${label}/`);
  if (byName.get(last)) tries.push(byName.get(last).u);
  let first = null;
  for (const u of [...new Set(tries)]) { const r = await probe(u); if (!first) first = r; if (r.status === 200) return { status: 200, final: r.final.replace(/^https:\/\//, '').replace(/\/$/, '') }; }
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
  for (const h of homes) { const r = await probe('https://' + h + '/' + leaf + '/'); if (r.status === 200) { liveness[k] = { status: 200, final: r.final.replace(/^https:\/\//, '').replace(/\/$/, '') }; break; } }
}

const rows = [];
for (const k of keys) {
  const r = sites.get(k);
  r.posts.sort((a, b) => a.at.localeCompare(b.at));
  const first = r.posts[0];
  const rel = (p) => { const c = counts[p.uri]; const b = baseline[p.at.slice(0, 7)]?.median_likes; return c && b ? c.like / b : null; };
  const sum = (f) => r.posts.reduce((a, p) => a + (counts[p.uri]?.[f] || 0), 0);
  const rels = r.posts.map(rel).filter((x) => x != null);
  const dir = dirOf(k); const gd = dir ? gitDates(dir) : [];
  const e = catBy.get(k);
  rows.push({
    site: e?.n && e.n !== k ? e.n : k, key: k, url: liveness[k]?.final ? 'https://' + liveness[k].final : asUrl(k),
    listed: !!e, heat: e?.a || null, born: e?.b || null, category: e?.c || null, dir,
    live: liveness[k]?.status ?? 0, lives_at: liveness[k]?.final && liveness[k].final.toLowerCase() !== k ? liveness[k].final : null,
    first_post: first.at.slice(0, 10), first_post_url: 'https://bsky.app/profile/' + first.uri.split('/')[2] + '/post/' + first.uri.split('/').pop(),
    principal_posts: r.posts.length,
    promo_span_days: Math.round((Date.parse(r.posts.at(-1).at) - Date.parse(first.at)) / 864e5),
    first_post_rel_likes: rel(first) == null ? null : +rel(first).toFixed(2), best_rel_likes: rels.length ? +Math.max(...rels).toFixed(2) : null,
    likes: sum('like'), reposts: sum('repost'), replies: sum('reply'), quotes: sum('quote'),
    judge: r.judge, judge_engaged: Object.values(r.judge).some((v) => v > 0), judge_words: r.judge.reply + r.judge.quote,
    commits: gd.length, commits_after_first_post: gd.filter((d) => d > first.at.slice(0, 10)).length,
    last_commit: gd[0] || null, corpus_mentions: turns.filter((t) => t.includes(k)).length,
  });
}
rows.sort((a, b) => b.principal_posts - a.principal_posts);
writeFileSync(join(OUT, 'episodes.json'), JSON.stringify(rows, null, 1));
const st = {}; for (const r of rows) st[r.live] = (st[r.live] || 0) + 1;
console.log('sites', rows.length, '| catalogued', rows.filter((r) => r.listed).length, '| judge engaged', rows.filter((r) => r.judge_engaged).length, '| code found', rows.filter((r) => r.dir).length, '| with git history', rows.filter((r) => r.commits).length, '| live status', JSON.stringify(st));
