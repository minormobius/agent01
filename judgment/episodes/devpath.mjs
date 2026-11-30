// devpath.mjs — the development path of each site, from git: how much work, over how long, how often
// the person came back after a gap, and whether the site grew the marks of something meant to last
// (tests, its own instructions, its own host). Quality and popularity are roughly orthogonal, so the
// path of development is a signal a judge needs that reception can't supply.
//
//   node devpath.mjs <OUT>     # reads <OUT>/episodes.json (from table.mjs), writes <OUT>/devpath.json
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { classifyActor } from '../../scripts/lib/gitlog.mjs';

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

// A hub's development excludes folders that are other sites in the table (their work is theirs).
const allDirs = [...new Set(rows.map((r) => r.dir).filter(Boolean))];
// (Not used for exclusion: a sub-page of one site, like ns's explainers, is part of that site. Kept for reference.)
const pageDirsUnder = (dir) => { const out = []; const root = join(R, dir);
  const go = (p, depth) => { if (depth > 4 || !existsSync(p) || !statSync(p).isDirectory()) return;
    for (const n of readdirSync(p)) { if (n.startsWith('.') || n === 'node_modules') continue; const q = join(p, n);
      if (statSync(q).isDirectory()) { if (existsSync(join(q, 'index.html'))) out.push(q.slice(R.length + 1)); else go(q, depth + 1); } } };
  go(root, 0); return out; };
const nestedOf = (dir) => allDirs.filter((d) => d !== dir && d.startsWith(dir + '/'));
const out = [], perCommit = [];
for (const r of rows) {
  if (!r.dir) { out.push({ key: r.key }); continue; }
  let log = '';
  try {
    log = execFileSync('git', ['-C', R, 'log', '--all', '--no-merges', '--format=@@%cs\t%an\t%ae\t%s\t%(trailers:key=Claude-Session,valueonly,separator=)\t%(trailers:key=Co-Authored-By,valueonly,separator=|)', '--shortstat', '--summary', '--', existsSync(join(R, r.dir)) && !statSync(join(R, r.dir)).isDirectory() ? r.dir : r.dir + '/', ...nestedOf(r.dir).map((d) => ':(exclude)' + d)], { encoding: 'utf8', maxBuffer: 2e8 });
  } catch { /* no history */ }
  const commits = [];
  // For a hub, a commit counts only if most of the lines it changed inside the hub's folder are the
  // hub's own: a commit that builds a sub-project and adds it to the hub's listing is the sub-project's.
  const nested = nestedOf(r.dir);
  let hubOwn = null;
  if (nested.length) {
    hubOwn = new Map();
    let raw = '';
    try { raw = execFileSync('git', ['-C', R, 'log', '--all', '--no-merges', '--format=@@%H', '--numstat', '--', r.dir + '/'], { encoding: 'utf8', maxBuffer: 4e8 }); } catch { /* none */ }
    for (const block of raw.split('@@').slice(1)) {
      const [h, ...ls] = block.split('\n'); let own = 0, sub = 0;
      for (const l of ls) { const m = l.match(/^(\d+|-)\t(\d+|-)\t(.+)$/); if (!m) continue; const n = (m[1] === '-' ? 0 : +m[1]) + (m[2] === '-' ? 0 : +m[2]); if (nested.some((d) => m[3] === d || m[3].startsWith(d + '/'))) sub += n; else own += n; }
      hubOwn.set(h.trim(), own > sub ? own : -1);
    }
    log = '';
    try { log = execFileSync('git', ['-C', R, 'log', '--all', '--no-merges', '--format=@@%cs\t%an\t%ae\t%s\t%(trailers:key=Claude-Session,valueonly,separator=)\t%(trailers:key=Co-Authored-By,valueonly,separator=|)\t%H', '--summary', '--', r.dir + '/'], { encoding: 'utf8', maxBuffer: 2e8 }); } catch { /* none */ }
  }
  for (const block of log.split('@@').slice(1)) {
    const [head, ...rest] = block.split('\n');
    const [date, author, email, subject, session, coauth, hash] = head.split('\t');
    if (hubOwn && !(hubOwn.get((hash || '').trim()) > 0)) continue;
    // Only work a person prompted or typed: the repo's actor taxonomy (scripts/lib/gitlog.mjs) by email,
    // which catches bisk-bot's digests and lab-factory's tenant builds; the subject rule stays as a backstop.
    const actor = classifyActor(email, author);
    if ((actor !== 'agent' && actor !== 'human') || BOT.test(subject || '')) continue;
    const st = rest.join(' ');
    const n = (re) => +((st.match(re) || [])[1] || 0);
    const model = ((coauth || '').match(/Claude ((?:Opus|Fable|Sonnet|Haiku) [0-9.]+)/) || [])[1] || null;
    const created = rest.filter((l) => / create mode \d+ /.test(l) && !nested.some((d) => l.includes(' ' + d + '/'))).length;
    commits.push({ date, session: (session || '').trim(), model, subject, created, ins: hubOwn ? null : n(/(\d+) insertion/), del: hubOwn ? null : n(/(\d+) deletion/), lines: hubOwn ? hubOwn.get((hash || '').trim()) : n(/(\d+) insertion/) + n(/(\d+) deletion/) });
  }
  const dates = [...new Set(commits.map((c) => c.date))].sort();
  let returns = 0;
  for (let i = 1; i < dates.length; i++) if ((Date.parse(dates[i]) - Date.parse(dates[i - 1])) / 864e5 > 14) returns++;
  let files = 0, pages = 0, tests = 0;
  const skip = nestedOf(r.dir).map((d) => join(R, d));
  walk(join(R, r.dir), (p, n) => { if (skip.some((d) => p === d || p.startsWith(d + '/') || p.startsWith(d + '.'))) return; files++; if (n === 'index.html') pages++; if (/selftest|\.test\.m?js$/.test(n)) tests++; });
  perCommit.push({ key: r.key, commits: commits.map(({ date, session, model, subject, created, ins, del, lines }) => ({ date, session, model, subject, created, ins, del, lines })) });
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
    hub: nested.length > 0, // contains other sites or pages; its own figures are its shell only
    has_instructions: existsSync(join(R, r.dir, 'CLAUDE.md')),
    own_host: ownDirs.has(r.dir),
  });
}
writeFileSync(join(OUT, 'devpath.json'), JSON.stringify(out, null, 1));
// Every commit, kept for iteration.mjs (what kind of work each return was). Subjects are public git history.
writeFileSync(join(OUT, 'devcommits.json'), JSON.stringify(perCommit));
console.log('devpath: sites', out.length, '| hubs with nested sites excluded', rows.filter((r) => r.dir && nestedOf(r.dir).length).length, '| with history', out.filter((o) => o.dev_commits).length);
