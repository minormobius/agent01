// vintage.mjs — controls for the trend: the person's skill and the models both rose through 2026,
// so a site's quality per unit of attention should rise with its launch date. Three passes:
//   1. trends across launch months (attention, ambition, reception, the judge's engagement);
//   2. E8's correlations recomputed on within-month percentiles, so no smooth trend can drive them;
//   3. reception per unit attention and ambition, against time and against model era.
// Attention = commits, active days, span. Ambition = lines changed. Model era = the model in use at
// the first post (dated from commit co-author trailers, which start 2026-06-17).
//
//   node vintage.mjs <OUT>     # reads episodes.json, devpath.json; writes vintage.json, vintage.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2];
const ep = JSON.parse(readFileSync(join(OUT, 'episodes.json'), 'utf8'));
const dp = Object.fromEntries(JSON.parse(readFileSync(join(OUT, 'devpath.json'), 'utf8')).map((d) => [d.key, d]));
const ERAS = [['unrecorded', '0000'], ['Opus 4.8', '2026-06-17'], ['Opus 5', '2026-07-24'], ['Opus 5.5', '2026-09-23']];
const eraOf = (d) => ERAS.filter(([, from]) => d >= from).at(-1)[0];
const T0 = Date.parse('2026-02-01');

const rows = ep.filter((r) => r.first_post >= '2026-02').map((r) => {
  const d = dp[r.key] || {};
  return {
    key: r.key, month: r.first_post.slice(0, 7), t: (Date.parse(r.first_post) - T0) / (30.44 * 864e5), era: eraOf(r.first_post),
    model: d.model || null, crowd: r.first_post_rel_likes, judge_words: r.judge_words, judge_likes: r.judge.like,
    judge_engaged: r.judge_engaged ? 1 : 0, posts: r.principal_posts, after: r.commits_after_first_post,
    commits: d.dev_commits ?? null, days: d.dev_active_days ?? null, span: d.dev_span_days ?? null, returns: d.dev_returns ?? null,
    lines: d.dev_lines ?? null, sessions: d.dev_sessions ?? null,
  };
});
const hist = rows.filter((r) => r.commits > 0);

// ---- stats helpers
const rank = (a) => { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = new Array(a.length); for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
const pear = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sx * sy); };
const spear = (x, y) => pear(rank(x), rank(y));
let seed = 23; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
const boot = (n, f, B = 1500) => { const v = []; for (let b = 0; b < B; b++) { const ix = Array.from({ length: n }, () => Math.floor(rnd() * n)); const r = f(ix); if (Number.isFinite(r)) v.push(r); } v.sort((a, b) => a - b); return [v[Math.floor(v.length * 0.025)], v[Math.floor(v.length * 0.975)]]; };
const f2 = (x) => (x >= 0 ? ' ' : '') + x.toFixed(2);
const rho = (rs, a, b) => { const ok = rs.filter((r) => a(r) != null && b(r) != null); const x = ok.map(a), y = ok.map(b); const r = spear(x, y); const [lo, hi] = boot(x.length, (ix) => spear(ix.map((i) => x[i]), ix.map((i) => y[i]))); return `${f2(r)} [${f2(lo)},${f2(hi)}] n=${x.length}`; };
const partial = (x, y, z) => { const rx = rank(x), ry = rank(y), rz = rank(z); const a = pear(rx, ry), b = pear(rx, rz), c = pear(ry, rz); return (a - b * c) / Math.sqrt((1 - b * b) * (1 - c * c)); };
const med = (a) => { a = a.filter((x) => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };

// Within-month percentile of a field (0..1), for every row that has it.
const pct = (rs, f) => { const out = new Map(); const byM = {}; for (const r of rs) if (f(r) != null) (byM[r.month] ||= []).push(r); for (const g of Object.values(byM)) { const rk = rank(g.map(f)); g.forEach((r, i) => out.set(r, g.length > 1 ? (rk[i] - 1) / (g.length - 1) : 0.5)); } return (r) => (out.has(r) ? out.get(r) : null); };

// OLS by normal equations (small k), for the per-attention regressions.
function ols(X, y) {
  const k = X[0].length, A = Array.from({ length: k }, () => new Array(k).fill(0)), b = new Array(k).fill(0);
  for (let i = 0; i < X.length; i++) for (let p = 0; p < k; p++) { b[p] += X[i][p] * y[i]; for (let q = 0; q < k; q++) A[p][q] += X[i][p] * X[i][q]; }
  for (let p = 0; p < k; p++) { let m = p; for (let r = p + 1; r < k; r++) if (Math.abs(A[r][p]) > Math.abs(A[m][p])) m = r; [A[p], A[m]] = [A[m], A[p]]; [b[p], b[m]] = [b[m], b[p]]; for (let r = 0; r < k; r++) if (r !== p) { const f = A[r][p] / A[p][p]; for (let q = p; q < k; q++) A[r][q] -= f * A[p][q]; b[r] -= f * b[p]; } }
  return b.map((v, p) => v / A[p][p]);
}
function fit(rs, cols, yf, label) {
  const ok = rs.filter((r) => yf(r) != null && cols.every(([, f]) => f(r) != null));
  const X = ok.map((r) => [1, ...cols.map(([, f]) => f(r))]), y = ok.map(yf);
  const beta = ols(X, y);
  const cis = cols.map((_, j) => boot(ok.length, (ix) => ols(ix.map((i) => X[i]), ix.map((i) => y[i]))[j + 1], 800));
  return [`${label}  (n=${ok.length})`, ...cols.map(([name], j) => `   ${name.padEnd(22)} ${f2(beta[j + 1])} [${f2(cis[j][0])},${f2(cis[j][1])}]`)].join('\n');
}

const L = [];
L.push('1. TRENDS ACROSS LAUNCH MONTHS (Spearman with launch date)');
L.push('month    sites  commits  days  span  lines   crowd  judge-engaged  model (sites with a recorded model)');
const months = [...new Set(rows.map((r) => r.month))].sort();
for (const m of months) {
  const g = rows.filter((r) => r.month === m), h = g.filter((r) => r.commits > 0);
  const mc = {}; for (const r of g) if (r.model) mc[r.model] = (mc[r.model] || 0) + 1;
  L.push(`${m}  ${String(g.length).padStart(5)}  ${String(med(h.map((r) => r.commits))).padStart(7)}  ${String(med(h.map((r) => r.days))).padStart(4)}  ${String(med(h.map((r) => r.span))).padStart(4)}  ${String(med(h.map((r) => r.lines))).padStart(6)}  ${String(med(g.map((r) => r.crowd))).padStart(6)}  ${(g.filter((r) => r.judge_engaged).length / g.length).toFixed(2).padStart(13)}  ${Object.entries(mc).map(([k, v]) => k + ':' + v).join(' ')}`);
}
for (const [name, f, rs] of [['commits', (r) => r.commits, hist], ['active days', (r) => r.days, hist], ['span', (r) => r.span, hist], ['lines (ambition)', (r) => r.lines, hist], ['lines per active day', (r) => (r.lines != null && r.days ? r.lines / r.days : null), hist], ['crowd', (r) => r.crowd, rows], ['judge words', (r) => r.judge_words, rows], ['your posts', (r) => r.posts, rows]])
  L.push(`  launch date vs ${name.padEnd(22)} ${rho(rs, (r) => r.t, f)}`);

L.push('\n2. E8 WITHIN VINTAGE (each measure ranked among sites launched the same month)');
const P = Object.fromEntries(['crowd', 'judge_words', 'judge_likes', 'posts', 'after'].map((k) => [k, pct(rows, (r) => r[k])]));
const H = Object.fromEntries(['commits', 'days', 'span', 'returns', 'lines'].map((k) => [k, pct(hist, (r) => r[k])]));
const depthW = (r) => (H.commits(r) == null ? null : (H.commits(r) + H.days(r) + H.span(r) + H.returns(r) + H.lines(r)) / 5);
L.push(`  judge words vs crowd                      ${rho(rows, P.judge_words, P.crowd)}`);
L.push(`  crowd vs depth                            ${rho(hist, P.crowd, depthW)}`);
L.push(`  judge words vs depth                      ${rho(hist, P.judge_words, depthW)}`);
L.push(`  your posts vs depth                       ${rho(hist, P.posts, depthW)}`);
L.push(`  crowd vs work after first post            ${rho(rows, P.crowd, P.after)}`);
L.push(`  crowd vs your later posts                 ${rho(rows, P.crowd, P.posts)}`);
const pr = hist.filter((r) => depthW(r) != null);
const pp = (yf) => { const x = pr.map(depthW), y = pr.map(yf), z = pr.map(P.posts); const v = partial(x, y, z); const [lo, hi] = boot(pr.length, (ix) => partial(ix.map((i) => x[i]), ix.map((i) => y[i]), ix.map((i) => z[i]))); return `${f2(v)} [${f2(lo)},${f2(hi)}]`; };
L.push(`  depth vs judge words | your posts         ${pp(P.judge_words)}`);
L.push(`  depth vs crowd | your posts               ${pp(P.crowd)}`);

L.push('\n3. RECEPTION PER UNIT ATTENTION AND AMBITION (OLS; y = log crowd; 95% bootstrap intervals)');
L.push('   crowd is already divided by the month\'s median post, so audience growth is out of it.');
const lc = (r) => (r.crowd == null ? null : Math.log(r.crowd + 0.1));
const att = [['log commits', (r) => Math.log1p(r.commits)], ['log active days', (r) => Math.log1p(r.days)], ['log lines (ambition)', (r) => Math.log1p(r.lines)]];
const eraD = ERAS.slice(1).map(([e]) => [`era: ${e}`, (r) => (r.era === e ? 1 : 0)]);
L.push(fit(hist, [['months since Feb', (r) => r.t], ...att], lc, 'a) smooth trend'));
L.push(fit(hist, [...eraD, ...att], lc, 'b) model eras (vs unrecorded, before 2026-06-17)'));
L.push(fit(hist, [['months since Feb', (r) => r.t], ...eraD, ...att], lc, 'c) both: steps at releases on top of a slope'));
L.push(fit(hist, [['months since Feb', (r) => r.t], ...att], (r) => r.judge_engaged, 'd) the judge engaging (0/1), smooth trend'));
L.push(fit(hist, [...eraD, ...att], (r) => r.judge_engaged, 'e) the judge engaging (0/1), model eras'));

writeFileSync(join(OUT, 'vintage.txt'), L.join('\n') + '\n');
writeFileSync(join(OUT, 'vintage.json'), JSON.stringify(rows.map((r) => ({ key: r.key, month: r.month, era: r.era, model: r.model, crowd_pct: P.crowd(r), judge_pct: P.judge_words(r), depth_pct: depthW(r) == null ? null : +depthW(r).toFixed(2), commits_pct: H.commits(r), lines_pct: H.lines(r) }))));
console.log(L.join('\n'));
