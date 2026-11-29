// devpath.mjs — the development path of each site, from git: how much work, over how long, how often
// the person came back after a gap, and whether the site grew the marks of something meant to last
// (tests, its own instructions, its own host). Quality and popularity are roughly orthogonal, so the
// path of development is a signal a judge needs that reception can't supply.
//
//   node devpath.mjs <OUT>     # reads <OUT>/episodes.json (from table.mjs), writes <OUT>/devpath.json
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const OUT = process.argv[2];
const R = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');
const rows = JSON.parse(readFileSync(join(OUT, 'episodes.json'), 'utf8'));
const reg = JSON.parse(readFileSync(join(R, 'deploy-registry.json'), 'utf8')).surfaces;
const ownDirs = new Set(reg.map((s) => s.dir));
const BOT = /^(whetstone|autopilot|loop|ideas|lab-build|merge candidate|regenerate|catch up)\b|^Merge /i;

function walk(dir, f, depth = 0) {
  if (depth > 6 || !existsSync(dir)) return;
  if (!statSync(dir).isDirectory()) { f(dir, dir.split('/').pop()); return; }
  for (const n of readdirSync(dir)) {
    if (n === 'node_modules' || n.startsWith('.')) continue;
    const p = join(dir, n); const st = statSync(p);
    if (st.isDirectory()) walk(p, f, depth + 1); else f(p, n);
  }
}

const out = [];
for (const r of rows) {
  if (!r.dir) { out.push({ key: r.key }); continue; }
  let log = '';
  try {
    log = execFileSync('git', ['-C', R, 'log', '--all', '--no-merges', '--format=@@%cs\t%an\t%s\t%(trailers:key=Claude-Session,valueonly,separator=)\t%(trailers:key=Co-Authored-By,valueonly,separator=|)', '--shortstat', '--', existsSync(join(R, r.dir)) && !statSync(join(R, r.dir)).isDirectory() ? r.dir : r.dir + '/'], { encoding: 'utf8', maxBuffer: 2e8 });
  } catch { /* no history */ }
  const commits = [];
  for (const block of log.split('@@').slice(1)) {
    const [head, ...rest] = block.split('\n');
    const [date, author, subject, session, coauth] = head.split('\t');
    if (/\[bot\]$/.test(author) || BOT.test(subject || '')) continue;
    const st = rest.join(' ');
    const n = (re) => +((st.match(re) || [])[1] || 0);
    const model = ((coauth || '').match(/Claude ((?:Opus|Fable|Sonnet|Haiku) [0-9.]+)/) || [])[1] || null;
    commits.push({ date, session: (session || '').trim(), model, lines: n(/(\d+) insertion/) + n(/(\d+) deletion/) });
  }
  const dates = [...new Set(commits.map((c) => c.date))].sort();
  let returns = 0;
  for (let i = 1; i < dates.length; i++) if ((Date.parse(dates[i]) - Date.parse(dates[i - 1])) / 864e5 > 14) returns++;
  let files = 0, pages = 0, tests = 0;
  walk(join(R, r.dir), (p, n) => { files++; if (n === 'index.html') pages++; if (/selftest|\.test\.m?js$/.test(n)) tests++; });
  out.push({
    key: r.key,
    dev_commits: commits.length,
    dev_sessions: new Set(commits.map((c) => c.session).filter(Boolean)).size,
    dev_active_days: dates.length,
    dev_span_days: dates.length ? Math.round((Date.parse(dates.at(-1)) - Date.parse(dates[0])) / 864e5) : 0,
    dev_returns: returns,
    dev_lines: commits.reduce((a, c) => a + c.lines, 0),
    files, pages, tests,
    // The model behind most of the site's attributed commits (trailers exist from 2026-06-17).
    model: (() => { const c = {}; for (const x of commits) if (x.model) c[x.model] = (c[x.model] || 0) + 1; const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return top ? top[0] : null; })(),
    model_share: (() => { const m = commits.filter((x) => x.model); return commits.length ? +(m.length / commits.length).toFixed(2) : 0; })(),
    has_instructions: existsSync(join(R, r.dir, 'CLAUDE.md')),
    own_host: ownDirs.has(r.dir),
  });
}
writeFileSync(join(OUT, 'devpath.json'), JSON.stringify(out, null, 1));
console.log('devpath: sites', out.length, '| with history', out.filter((o) => o.dev_commits).length);
