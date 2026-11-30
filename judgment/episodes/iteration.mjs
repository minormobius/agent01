// iteration.mjs — the nature of each site's iteration: was it done in one go, and when the person came
// back, did they build it out (expand) or repair it (fix, polish)?
//
//   node iteration.mjs <OUT>   # reads devcommits.json, devpath.json, episodes.json, vintage.json; writes iteration.json
//
// "Launch" is the day of the first post about the site. Work on or before that day is the first go;
// every commit after it is a return, sorted by iterkind.mjs. The window question (did it need fixing
// soon after launch?) uses the first 30 days, and only sites launched at least 30 days before the
// last commit in the data, so a site launched last week isn't counted as needing no fixes.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { kindOf } from './iterkind.mjs';

const OUT = process.argv[2];
const read = (f) => JSON.parse(readFileSync(join(OUT, f), 'utf8'));
const commits = Object.fromEntries(read('devcommits.json').map((d) => [d.key, d.commits]));
const dev = Object.fromEntries(read('devpath.json').map((d) => [d.key, d]));
const vint = Object.fromEntries(read('vintage.json').map((v) => [v.key, v]));
const ep = read('episodes.json');
const DAY = 864e5;
const lastDay = Object.values(commits).flat().map((c) => c.date).sort().at(-1);
const WINDOW = 30;

const out = [];
for (const r of ep) {
  const cs = commits[r.key];
  const d = dev[r.key];
  if (!cs || !cs.length || !r.first_post || r.first_post < '2026-02' || d?.hub) continue; // the posting era, as on the maps
  const launch = r.first_post.slice(0, 10);
  const pre = cs.filter((c) => c.date <= launch), post = cs.filter((c) => c.date > launch);
  const lines = (a) => a.reduce((s, c) => s + (c.lines || 0), 0);
  const k = { expand: 0, fix: 0, polish: 0, plumbing: 0, touch: 0 }, kl = { expand: 0, fix: 0, polish: 0 };
  const early = { expand: 0, fix: 0, polish: 0 };
  for (const c of post) {
    const kind = kindOf(c); k[kind]++;
    if (kind in kl) kl[kind] += c.lines || 0;
    if (kind in early && (Date.parse(c.date) - Date.parse(launch)) / DAY <= WINDOW) early[kind]++;
  }
  const in30 = cs.filter((c) => (Date.parse(c.date) - Date.parse(launch)) / DAY <= WINDOW);
  const substantive = k.expand + k.fix + k.polish;
  const windowed = (Date.parse(lastDay) - Date.parse(launch)) / DAY >= WINDOW;
  out.push({
    key: r.key, launch, month: launch.slice(0, 7),
    pre_commits: pre.length, post_commits: post.length,
    // Share of all the site's changed lines that landed by launch day: 1 = done in one go.
    first_go: lines(cs) ? +(lines(pre) / lines(cs)).toFixed(3) : null,
    post_expand: k.expand, post_fix: k.fix, post_polish: k.polish, post_plumbing: k.plumbing, post_touch: k.touch,
    // Of the substantive returns, the share that repaired (fix + polish) rather than built out.
    repair_share: substantive ? +((k.fix + k.polish) / substantive).toFixed(3) : null,
    repair_lines_share: kl.expand + kl.fix + kl.polish ? +((kl.fix + kl.polish) / (kl.expand + kl.fix + kl.polish)).toFixed(3) : null,
    // Within 30 days of launch: did it need fixing? (null where 30 days haven't passed)
    // The same share, over only the first 30 days: comparable across launch months, unlike first_go.
    first_go_30: windowed && lines(in30) ? +(lines(pre) / lines(in30)).toFixed(3) : null,
    early_fix: windowed ? early.fix : null, early_polish: windowed ? early.polish : null, early_expand: windowed ? early.expand : null,
    crowd_pct: vint[r.key]?.crowd_pct ?? null, depth_pct: vint[r.key]?.depth_pct ?? null, era: vint[r.key]?.era ?? null,
    nv: (r.judge?.reply || 0) + (r.judge?.quote || 0) + 0.5 * (r.judge?.like || 0),
    your_posts: r.principal_posts ?? null,
  });
}
writeFileSync(join(OUT, 'iteration.json'), JSON.stringify(out, null, 1));

// ---- the questions
const rank = (a) => { const s = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = Array(a.length); for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; for (let q = i; q <= j; q++) r[s[q][1]] = (i + j) / 2; i = j + 1; } return r; };
const pear = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let c = 0, vx = 0, vy = 0; for (let i = 0; i < n; i++) { c += (x[i] - mx) * (y[i] - my); vx += (x[i] - mx) ** 2; vy += (y[i] - my) ** 2; } return c / Math.sqrt(vx * vy); };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function rho(rows, fx, fy) {
  const ok = rows.filter((r) => fx(r) != null && fy(r) != null);
  const est = (s) => pear(rank(s.map(fx)), rank(s.map(fy)));
  const bs = []; for (let b = 0; b < 1000; b++) bs.push(est(ok.map(() => ok[Math.floor(rnd() * ok.length)])));
  bs.sort((a, b) => a - b);
  return `${est(ok).toFixed(2)} [${bs[25].toFixed(2)}, ${bs[974].toFixed(2)}] n=${ok.length}`;
}
// critic is the maps' Critic axis: norvid-studies' replies + quotes + half their likes, per post by the person
const crowd = (r) => r.crowd_pct, critic = (r) => r.nv / Math.max(1, r.your_posts || 1);
const pct = (a) => `${Math.round(100 * a)}%`;
const L = [];
L.push(`iteration: ${out.length} sites with history (hubs excluded); last commit in the data ${lastDay}`);
const tot = out.reduce((a, r) => ({ e: a.e + r.post_expand, f: a.f + r.post_fix, p: a.p + r.post_polish, pl: a.pl + r.post_plumbing, t: a.t + r.post_touch, pre: a.pre + r.pre_commits }), { e: 0, f: 0, p: 0, pl: 0, t: 0, pre: 0 });
L.push(`commits: first go ${tot.pre}; after launch expand ${tot.e}, fix ${tot.f}, polish ${tot.p}, plumbing ${tot.pl}, touch ${tot.t}`);
const oneGo = out.filter((r) => r.post_expand + r.post_fix + r.post_polish === 0);
L.push(`done in one go (no substantive return): ${oneGo.length} of ${out.length} (${pct(oneGo.length / out.length)})`);
const w = out.filter((r) => r.early_fix != null);
L.push(`needed a fix within ${WINDOW} days: ${w.filter((r) => r.early_fix > 0).length} of ${w.length} (${pct(w.filter((r) => r.early_fix > 0).length / w.length)}); fix or polish: ${pct(w.filter((r) => r.early_fix + r.early_polish > 0).length / w.length)}`);
L.push('');
L.push('Q1 reception vs first-go share (does one-go work land worse?)');
L.push(`  crowd   ${rho(out, (r) => r.first_go, crowd)}`);
L.push(`  critic  ${rho(out, (r) => r.first_go, critic)}`);
L.push('Q2 among sites with 3+ substantive returns: repair share vs reception (is it the kind, not the amount?)');
const it = out.filter((r) => r.post_expand + r.post_fix + r.post_polish >= 3);
L.push(`  crowd   ${rho(it, (r) => r.repair_share, crowd)}`);
L.push(`  critic  ${rho(it, (r) => r.repair_share, critic)}`);
L.push(`  your posts ${rho(it, (r) => r.repair_share, (r) => r.your_posts)}`);
L.push('Q3 counts after launch vs reception');
for (const k of ['post_expand', 'post_fix', 'post_polish']) L.push(`  ${k.padEnd(12)} crowd ${rho(out, (r) => r[k], crowd)} | critic ${rho(out, (r) => r[k], critic)} | your posts ${rho(out, (r) => r[k], (r) => r.your_posts)}`);
L.push(`Q4 by launch month (sites launched ${WINDOW}+ days before the data ends): one go, and needed a fix within ${WINDOW} days`);
const months = [...new Set(w.map((r) => r.month))].sort();
for (const m of months) { const g = w.filter((r) => r.month === m); L.push(`  ${m}  n=${String(g.length).padStart(3)}  first-go share median ${(g.map((r) => r.first_go).sort((a, b) => a - b)[g.length >> 1]).toFixed(2)}  fixed within ${WINDOW}d ${pct(g.filter((r) => r.early_fix > 0).length / g.length).padStart(4)}  repaired (fix or polish) ${pct(g.filter((r) => r.early_fix + r.early_polish > 0).length / g.length).padStart(4)}  expanded ${pct(g.filter((r) => r.early_expand > 0).length / g.length).padStart(4)}`); }
L.push(`  trend: fixed within ${WINDOW}d vs launch date ${rho(w, (r) => Date.parse(r.launch), (r) => (r.early_fix > 0 ? 1 : 0))}; first-go share vs launch date ${rho(out, (r) => Date.parse(r.launch), (r) => r.first_go)}`);
L.push(`  trend, windowed: first-go share of the first ${WINDOW} days vs launch date ${rho(w, (r) => Date.parse(r.launch), (r) => r.first_go_30)}`);
// Q5: polish tracks reception; is that just attention? Residualise both on log(your posts) and log(post-launch commits).
const resid = (rows, fy, fxs) => { const X = rows.map((r) => [1, ...fxs.map((f) => f(r))]), y = rows.map(fy), p = X[0].length;
  const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((s, x) => s + x[i] * x[j], 0))), b = Array.from({ length: p }, (_, i) => X.reduce((s, x, n) => s + x[i] * y[n], 0));
  for (let i = 0; i < p; i++) { let m = i; for (let k = i + 1; k < p; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]]; for (let k = i + 1; k < p; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < p; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; } }
  const beta = Array(p).fill(0); for (let i = p - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < p; j++) s -= A[i][j] * beta[j]; beta[i] = s / A[i][i]; }
  return y.map((v, n) => v - X[n].reduce((s, x, j) => s + x * beta[j], 0)); };
const att = [(r) => Math.log1p(r.your_posts || 0), (r) => Math.log1p(r.post_commits)];
const q5 = out.filter((r) => r.crowd_pct != null);
const rr = (fa, fb) => { const a = rank(q5.map(fa)), b = rank(q5.map(fb)); const ra = resid(q5.map((_, i) => i), (i) => a[i], att.map((f) => (i) => f(q5[i]))), rb = resid(q5.map((_, i) => i), (i) => b[i], att.map((f) => (i) => f(q5[i]))); return pear(ra, rb).toFixed(2); };
L.push('Q5 partial rank correlations, holding your posts and post-launch commits fixed (is it the kind of return, or just attention?)');
for (const k of ['post_expand', 'post_fix', 'post_polish']) L.push(`  ${k.padEnd(12)} crowd ${rr((r) => r[k], crowd)} | critic ${rr((r) => r[k], critic)}  (n=${q5.length})`);
writeFileSync(join(OUT, 'iteration.txt'), L.join('\n') + '\n');
console.log(L.join('\n'));
