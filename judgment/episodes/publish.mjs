// publish.mjs — writes the public table at judge.mino.mobi/scene/ from the pipeline's outputs.
//
//   node publish.mjs <OUT>     # reads <OUT>/episodes.json, devpath.json, joined.json
//
// Writes judgment/scene/{index.html,data.json,data.csv}. Only public columns: the person's and
// norvid-studies' public Bluesky activity and the public git history. The one column derived from
// the private session corpus (corpus_mentions) is dropped here and never published.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2];
const HERE = new URL('.', import.meta.url).pathname;
const DEST = join(HERE, '..', 'scene');
const ep = JSON.parse(readFileSync(join(OUT, 'episodes.json'), 'utf8'));
const dp = Object.fromEntries(JSON.parse(readFileSync(join(OUT, 'devpath.json'), 'utf8')).map((d) => [d.key, d]));
const vint = (() => { try { return Object.fromEntries(JSON.parse(readFileSync(join(OUT, 'vintage.json'), 'utf8')).map((v) => [v.key, v])); } catch { return {}; } })();
const iter = (() => { try { return Object.fromEntries(JSON.parse(readFileSync(join(OUT, 'iteration.json'), 'utf8')).map((v) => [v.key, v])); } catch { return {}; } })();
const depth = Object.fromEntries(JSON.parse(readFileSync(join(OUT, 'joined.json'), 'utf8')).map((d) => [d.key, d.depth]));

const rows = ep.map((r) => {
  const d = dp[r.key] || {};
  return {
    site: r.site, key: r.key, aliases: r.aliases || [], url: r.url, live: r.live === 200, lives_at: r.lives_at,
    listed: r.listed, category: r.category, heat: r.heat,
    first_post: r.first_post, first_post_url: r.first_post_url,
    your_posts: r.principal_posts,
    crowd: r.first_post_rel_likes, crowd_best: r.best_rel_likes,
    likes: r.likes, reposts: r.reposts, replies: r.replies, quotes: r.quotes,
    norvid_likes: r.judge.like, norvid_replies: r.judge.reply, norvid_quotes: r.judge.quote, norvid_reposts: r.judge.repost,
    commits: d.dev_commits ?? null, active_days: d.dev_active_days ?? null, span_days: d.dev_span_days ?? null,
    returns: d.dev_returns ?? null, lines: d.dev_lines ?? null, pages: d.pages ?? null, tests: d.tests ?? null,
    instructions: d.has_instructions ?? null, own_host: d.own_host ?? null,
    depth: depth[r.key] == null ? null : Math.round(depth[r.key] * 100),
    hub: d.hub ?? false,
    era: vint[r.key]?.era ?? null,
    crowd_vintage: vint[r.key]?.crowd_pct == null ? null : Math.round(vint[r.key].crowd_pct * 100),
    depth_vintage: vint[r.key]?.depth_pct == null ? null : Math.round(vint[r.key].depth_pct * 100),
    commits_vintage: vint[r.key]?.commits_pct == null ? null : Math.round(vint[r.key].commits_pct * 100),
    // iteration.mjs: how much was done by launch day, and what the returns after it were
    first_go: iter[r.key]?.first_go == null ? null : Math.round(iter[r.key].first_go * 100),
    built_out: iter[r.key]?.post_expand ?? null, fixed: iter[r.key]?.post_fix ?? null, polished: iter[r.key]?.post_polish ?? null,
  };
});
rows.sort((a, b) => (b.crowd ?? -1) - (a.crowd ?? -1));

const COLS = [
  ['site', 'Site', 'text', 'The site as the person posted it (its catalogue name where it has one), linking to where it lives now. ↪ marks a site that has moved since (hover for the new address); “not found” marks one that no longer answers. +1 marks a site posted under more than one URL (hover to see them): the same page served at two addresses, or posted before and after a move.'],
  ['listed', 'Catalogued', 'bool', 'Listed in the mino.mobi catalogue. Many sites are not, especially pages within a series; that says nothing about whether they are live.'],
  ['category', 'Category', 'text', 'Catalogue category.'],
  ['first_post', 'First post', 'text', 'The person’s first post about it; links to the post.'],
  ['your_posts', 'Posts', 'num', 'How many of the person’s posts are about it.'],
  ['crowd', 'Crowd', 'num', 'Likes on the first post ÷ the median likes of that month’s other posts. 1 = an ordinary post.'],
  ['crowd_best', 'Best', 'num', 'The same ratio for its best-received post.'],
  ['likes', 'Likes', 'num', 'Total likes across all posts about it.'],
  ['quotes', 'Quotes', 'num', 'Total quote posts.'],
  ['norvid_likes', 'nv likes', 'num', 'norvid-studies’ likes on the threads about it.'],
  ['norvid_replies', 'nv replies', 'num', 'norvid-studies’ replies on those threads.'],
  ['norvid_quotes', 'nv quotes', 'num', 'norvid-studies’ quote posts of those threads, plus links they posted to it directly.'],
  ['commits', 'Commits', 'num', 'Commits touching it that a person prompted or typed (bots, the lab factory, the daily digests and squashed merges excluded).'],
  ['active_days', 'Days', 'num', 'Distinct days it was worked on.'],
  ['span_days', 'Span', 'num', 'Days from first to last commit.'],
  ['returns', 'Returns', 'num', 'Times work resumed after a gap of more than two weeks.'],
  ['own_host', 'Host', 'bool', 'Has its own host (its own deployed surface).'],
  ['depth', 'Depth', 'num', 'Development depth, as a percentile among sites with history: the mean rank of commits, sessions, days, span, returns and lines.'],
  ['hub', 'Hub', 'bool', 'A hub: its folder holds other sites the person posted about separately (rite holds font, lexicon, atlas and more). Its figures count only commits that were mostly about the hub’s own files; its children are their own rows.'],
  ['era', 'Era', 'text', 'The model era at the first post, from commit co-author trailers: unrecorded (before 2026-06-17), Opus 4.8, Opus 5 (from 2026-07-24), Opus 5.5 (from 2026-09-23).'],
  ['first_go', 'By launch %', 'num', 'Share of all the lines it changed that landed by the day of its first post. 100 = done in one go.'],
  ['built_out', 'Built out', 'num', 'Commits after launch that added to it (new features, pages, content). Sorted from the commit subject by episodes/iterkind.mjs, about 92% agreement with a hand check.'],
  ['fixed', 'Fixed', 'num', 'Commits after launch that repaired it: a bug, a wrong number, something that stopped working.'],
  ['polished', 'Polished', 'num', 'Commits after launch that made it nicer to use: speed, mobile, layout, controls, wording.'],
  ['crowd_vintage', 'Crowd v%', 'num', 'Crowd reception as a percentile among sites launched the same month (vintage). Removes any smooth trend in skill, models or audience.'],
  ['depth_vintage', 'Depth v%', 'num', 'Development depth as a percentile among sites launched the same month.'],
  ['commits_vintage', 'Work v%', 'num', 'Commits as a percentile among sites launched the same month: attention relative to its vintage.'],
];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cell = (r, [k, , type]) => {
  const v = r[k];
  if (k === 'site') return `<th scope="row" title="${esc(r.key)}"><a href="${esc(r.url)}">${esc(v)}</a>${r.lives_at ? ` <span class="moved" title="now at ${esc(r.lives_at)}" aria-label="moved to ${esc(r.lives_at)}">↪</span>` : ''}${r.aliases.length ? ` <span class="moved" title="also posted as ${esc(r.aliases.join(', '))}" aria-label="also posted as ${esc(r.aliases.join(', '))}">+${r.aliases.length}</span>` : ''}${r.live ? '' : ' <span class="gone">not found</span>'}</th>`;
  if (k === 'first_post') return `<td data-v="${esc(v)}">${r.first_post_url ? `<a href="${esc(r.first_post_url)}">${esc(v)}</a>` : esc(v)}</td>`;
  if (type === 'bool') return `<td data-v="${v ? 1 : 0}">${v == null ? '' : v ? 'yes' : ''}</td>`;
  if (type === 'num') return `<td class="n" data-v="${v ?? ''}">${v == null ? '—' : esc(v)}</td>`;
  return `<td data-v="${esc(v)}">${esc(v)}</td>`;
};
const cats = [...new Set(rows.map((r) => r.category).filter(Boolean))].sort();
const stamp = new Date().toISOString().slice(0, 10);

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The scene as judge — judgment</title>
<meta name="description" content="Every site the person posted about in 2026, with the crowd’s reception, norvid-studies’ engagement, and the site’s development path from git: ${rows.length} rows.">
<link rel="stylesheet" href="/judge.css">
<style>
main { max-width: 76rem; }
.tools { display: flex; flex-wrap: wrap; gap: 0.75rem 1.25rem; align-items: end; font-family: var(--sans); font-size: 1rem; margin: 1rem 0; }
.tools label { display: flex; flex-direction: column; gap: 0.25rem; font-weight: 600; font-size: 0.9rem; }
.tools input, .tools select { font: inherit; font-size: 1rem; padding: 0.45rem 0.55rem; min-height: 2.75rem; border: 1px solid var(--muted); border-radius: 4px; background: var(--bg); color: var(--text); }
#status { font-family: var(--sans); font-weight: 600; margin: 0.25rem 0 0.75rem; }
.scroll { overflow: auto; max-height: 80vh; border: 1px solid var(--rule); border-radius: 6px; }
.scroll:focus-visible { outline: 3px solid var(--focus); }
table.scene { margin: 0; font-family: var(--sans); font-size: 0.88rem; width: max-content; min-width: 100%; }
table.scene th, table.scene td { padding: 0.35rem 0.55rem; white-space: nowrap; border-bottom: 1px solid var(--rule); }
table.scene thead th { position: sticky; top: 0; background: var(--surface); z-index: 2; vertical-align: bottom; }
table.scene tbody th { position: sticky; left: 0; background: var(--bg); z-index: 1; font-weight: 600; }
table.scene thead th:first-child { left: 0; z-index: 3; }
table.scene tbody th, table.scene thead th:first-child { max-width: 14rem; overflow: hidden; text-overflow: ellipsis; }
table.scene td.n { text-align: right; font-variant-numeric: tabular-nums; }
table.scene .moved { color: var(--muted); cursor: help; }
table.scene .gone { font-size: 0.8rem; color: var(--warn); font-weight: 400; }
table.scene thead button { font: inherit; font-weight: 700; background: none; border: 0; color: var(--text); cursor: pointer; padding: 0.2rem 0; text-align: left; min-height: 2rem; }
table.scene thead button::after { content: ''; margin-left: 0.25rem; }
table.scene th[aria-sort="ascending"] button::after { content: '▲'; }
table.scene th[aria-sort="descending"] button::after { content: '▼'; }
.key { font-size: 0.95rem; }
.key dt { font-family: var(--sans); font-weight: 700; display: inline; }
.key dd { display: inline; margin: 0 0 0 0.3rem; }
.key div { margin-bottom: 0.35rem; }
</style>
</head>
<body>
<a class="skip" href="#table">Skip to the table</a>
<header class="site-header">
  <a class="home" href="/">judgment</a>
  <nav aria-label="Site">
    <ul>
      <li><a href="/">About</a></li>
      <li><a href="/sources/">Sources</a></li>
      <li><a href="/field/">Field</a></li>
      <li><a href="/thesis/">Thesis</a></li>
      <li><a href="/synthesis/">Synthesis</a></li>
      <li><a href="/testbed/">Testbed</a></li>
      <li><a href="/scene/" aria-current="page">Scene</a></li>
      <li><a href="/maps/">Maps</a></li>
      <li><a href="/board/">Board</a></li>
      <li><a href="/tools/">Tools</a></li>
      <li><a href="/reviews/">Reviews</a></li>
    </ul>
  </nav>
</header>
<main id="main">
<h1>The scene as judge</h1>
<p class="lede">Every site the person posted about in 2026, ${rows.length} rows: how the crowd received it, how <a href="https://bsky.app/profile/norvid-studies.bsky.social">norvid-studies</a> engaged with it, and how it was developed. The analysis is <a href="/testbed/#e8">E8 on the testbed</a>.</p>
<p class="muted small">Built ${stamp} from the person’s and norvid-studies’ public Bluesky repositories and the repo’s public git history. Download: <a href="data.json">JSON</a> · <a href="data.csv" download>CSV</a>. A site is the URL the person posted, so each page in a series is its own row; URLs that are the same site (one code folder, one live address, or identical pages on two hosts) are merged. A post counts as being about a site if it links it or names it by a coined name. Every URL was checked live on the build date.</p>

<details class="key"><summary>What each column means</summary>
<dl>${COLS.map(([, label, , help]) => `<div><dt>${esc(label)}</dt><dd>${esc(help)}</dd></div>`).join('')}</dl>
</details>

<form class="tools no-print" id="tools" role="search" aria-label="Filter the table" hidden>
  <label>Search<input type="search" id="q" autocomplete="off"></label>
  <label>Category<select id="cat"><option value="">All</option>${cats.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
  <label><span>Show</span><select id="which"><option value="">All sites</option><option value="nv">norvid-studies engaged</option><option value="deep">Top-quarter depth</option><option value="hidden">Deep, crowd below 1</option><option value="listed">In the catalogue</option><option value="moved">Moved since</option></select></label>
</form>
<p id="status" role="status" aria-live="polite"></p>

<div class="scroll" id="table" role="region" aria-labelledby="cap" tabindex="0">
<table class="scene">
<caption id="cap" class="visually-hidden">Sites, reception and development, ${rows.length} rows. Column headers sort the table.</caption>
<thead><tr>${COLS.map(([k, label, , help]) => `<th scope="col" data-k="${k}" title="${esc(help)}"><button type="button">${esc(label)}</button></th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr data-cat="${esc(r.category)}" data-nv="${r.norvid_likes + r.norvid_replies + r.norvid_quotes + r.norvid_reposts > 0 ? 1 : 0}" data-depth="${r.depth ?? ''}" data-crowd="${r.crowd ?? ''}" data-listed="${r.listed ? 1 : 0}" data-moved="${r.lives_at ? 1 : 0}">${COLS.map((c) => cell(r, c)).join('')}</tr>`).join('\n')}
</tbody>
</table>
</div>
</main>
<footer class="site-footer"><p>judge.mino.mobi is part of <a href="https://mino.mobi">mino.mobi</a>.</p></footer>
<script>
(() => {
  const form = document.getElementById('tools'), body = document.querySelector('table.scene tbody'), status = document.getElementById('status');
  const rows = [...body.rows]; form.hidden = false;
  const heads = [...document.querySelectorAll('table.scene thead th')];
  heads.forEach((th, i) => th.querySelector('button').addEventListener('click', () => {
    const asc = th.getAttribute('aria-sort') === 'descending';
    heads.forEach((h) => h.removeAttribute('aria-sort')); th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
    const val = (tr) => { const c = tr.cells[i]; const v = c.dataset.v ?? c.textContent; const n = parseFloat(v); return v === '' ? null : Number.isFinite(n) && /^-?[\\d.]+$/.test(v) ? n : v.toLowerCase(); };
    rows.sort((a, b) => { const x = val(a), y = val(b); if (x === null) return 1; if (y === null) return -1; return (x < y ? -1 : x > y ? 1 : 0) * (asc ? 1 : -1); });
    rows.forEach((r) => body.appendChild(r)); apply();
  }));
  function apply() {
    const q = form.q.value.trim().toLowerCase(), cat = form.cat.value, w = form.which.value; let n = 0;
    for (const tr of rows) {
      const d = parseFloat(tr.dataset.depth), c = parseFloat(tr.dataset.crowd);
      const ok = (!q || tr.textContent.toLowerCase().includes(q)) && (!cat || tr.dataset.cat === cat) &&
        (!w || (w === 'nv' && tr.dataset.nv === '1') || (w === 'deep' && d >= 75) || (w === 'hidden' && d >= 75 && !(c >= 1)) || (w === 'listed' && tr.dataset.listed === '1') || (w === 'moved' && tr.dataset.moved === '1'));
      tr.hidden = !ok; if (ok) n++;
    }
    status.textContent = 'Showing ' + n + ' of ' + rows.length + ' sites.';
  }
  form.addEventListener('input', apply); form.addEventListener('submit', (e) => e.preventDefault()); apply();
})();
</script>
</body>
</html>
`;
mkdirSync(DEST, { recursive: true });
writeFileSync(join(DEST, 'index.html'), html);
writeFileSync(join(DEST, 'data.json'), JSON.stringify({ built: stamp, source: 'judge.mino.mobi/testbed/#e8', rows }, null, 1) + '\n');
const keys = Object.keys(rows[0]);
const csvCell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
writeFileSync(join(DEST, 'data.csv'), [keys.join(',')].concat(rows.map((r) => keys.map((k) => csvCell(r[k])).join(','))).join('\n') + '\n');
console.log(`judgment/scene: wrote ${rows.length} rows (index.html, data.json, data.csv)`);
