import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const S = process.argv[2], CORPUS = process.argv[3];
const R = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');
const linking = JSON.parse(readFileSync(S + '/linking.json', 'utf8'));
const nv = JSON.parse(readFileSync(S + '/judge.json', 'utf8'));
const { counts, baseline } = JSON.parse(readFileSync(S + '/counts.json', 'utf8'));
const cat = JSON.parse(readFileSync(R + '/catalogue.json', 'utf8')).entries;
const reg = JSON.parse(readFileSync(R + '/deploy-registry.json', 'utf8')).surfaces;
const catBy = Object.fromEntries(cat.map((e) => [e.n, e]));
const regBy = Object.fromEntries(reg.map((s) => [s.surface, s]));
// Where a site's code lives, for the git record.
function dirOf(name) {
  const e = catBy[name];
  if (!e) return name.startsWith('?') ? name.slice(1).split('.')[0] : null;
  const u = new URL(e.u); const path = u.pathname.replace(/^\/|\/$/g, '');
  const sdir = regBy[e.surface]?.dir;
  if (e.surface === 'root' || !sdir) return path || null;
  return path ? `${sdir}/${path}` : sdir;
}
const gitDates = (dir) => { try { return execFileSync('git', ['-C', R, 'log', '--all', '--format=%cs', '--', dir + '/'], { encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n').filter(Boolean); } catch { return []; } };
// Session corpus: the principal's turns (Sept–Nov only), mention by host or path.
const turns = [];
if (CORPUS) for (const f of execFileSync('git', ['-C', CORPUS, 'ls-tree', '--name-only', 'FETCH_HEAD', 'sessions/'], { encoding: 'utf8' }).trim().split('\n'))
  for (const t of JSON.parse(execFileSync('git', ['-C', CORPUS, 'show', 'FETCH_HEAD:' + f], { encoding: 'utf8', maxBuffer: 1e8 })).turns) if (t.role === 'principal') turns.push(String(t.text || '').toLowerCase());
const mentionsOf = (name) => { const e = catBy[name]; const pats = []; if (e) { const u = new URL(e.u); pats.push(u.hostname + u.pathname.replace(/\/$/, '')); } const d = dirOf(name); if (d && d.length >= 4) pats.push(d + '/'); if (name.length >= 6 && !name.startsWith('?')) pats.push(name.toLowerCase()); return turns.filter((t) => pats.some((p) => t.includes(p.toLowerCase()))).length; };
const sites = new Map();
const row = (n) => { if (!sites.has(n)) sites.set(n, { site: n, posts: [], nv: { like: 0, reply: 0, quote: 0, repost: 0 } }); return sites.get(n); };
for (const p of linking) for (const s of p.sites) row(s).posts.push(p);
for (const k of Object.keys(nv)) for (const x of nv[k]) for (const s of x.sites) row(s).nv[k]++;
const rows = [];
for (const r of sites.values()) {
  if (!r.posts.length) continue;
  r.posts.sort((a, b) => a.at.localeCompare(b.at));
  const first = r.posts[0], fm = first.at.slice(0, 7);
  const rel = (p) => { const c = counts[p.uri]; const b = baseline[p.at.slice(0, 7)]?.median_likes; return c && b ? c.like / b : null; };
  const sum = (k) => r.posts.reduce((a, p) => a + (counts[p.uri]?.[k] || 0), 0);
  const rels = r.posts.map(rel).filter((x) => x != null);
  const dir = dirOf(r.site); const gd = dir ? gitDates(dir) : [];
  const e = catBy[r.site];
  rows.push({
    site: r.site, listed: !!e, heat: e?.a || 'unlisted', born: e?.b || null, category: e?.c || null, dir,
    first_post: first.at.slice(0, 10), first_post_url: 'https://bsky.app/profile/' + first.uri.split('/')[2] + '/post/' + first.uri.split('/').pop(), url: e?.u || null, principal_posts: r.posts.length,
    promo_span_days: Math.round((Date.parse(r.posts.at(-1).at) - Date.parse(first.at)) / 864e5),
    first_post_rel_likes: rel(first) == null ? null : +rel(first).toFixed(2), best_rel_likes: rels.length ? +Math.max(...rels).toFixed(2) : null,
    likes: sum('like'), reposts: sum('repost'), replies: sum('reply'), quotes: sum('quote'),
    judge: r.nv, judge_engaged: Object.values(r.nv).some((v) => v > 0), judge_words: r.nv.reply + r.nv.quote,
    commits: gd.length, commits_after_first_post: gd.filter((d) => d > first.at.slice(0, 10)).length,
    last_commit: gd[0] || null, corpus_mentions: mentionsOf(r.site),
  });
}
rows.sort((a, b) => b.principal_posts - a.principal_posts);
writeFileSync(S + '/episodes.json', JSON.stringify(rows, null, 1));
console.log('sites', rows.length, '| listed', rows.filter((r) => r.listed).length, '| judge engaged', rows.filter((r) => r.judge_engaged).length, '| with git dir', rows.filter((r) => r.commits).length, '| principal turns read', turns.length);
