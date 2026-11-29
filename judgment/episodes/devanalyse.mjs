// devanalyse.mjs — how each part of a site's development path relates to each judge, and which
// deeply developed sites neither outside judge rewarded (the candidates for the person to label).
//   node devanalyse.mjs <OUT>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const OUT = process.argv[2];
const ep = JSON.parse(readFileSync(join(OUT, 'episodes.json'), 'utf8'));
const dp = Object.fromEntries(JSON.parse(readFileSync(join(OUT, 'devpath.json'), 'utf8')).map((d) => [d.site, d]));
const rows = ep.map((r) => ({ ...r, ...dp[r.site] })).filter((r) => r.dev_commits > 0);
const rank = (a) => { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = new Array(a.length); for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
const pear = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sx * sy); };
const spear = (x, y) => pear(rank(x), rank(y));
let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
const ci = (x, y) => { const v = []; for (let b = 0; b < 2000; b++) { const ix = x.map(() => Math.floor(rnd() * x.length)); v.push(spear(ix.map((i) => x[i]), ix.map((i) => y[i]))); } v.sort((a, b) => a - b); return [v[50], v[1949]]; };
const fmt = (x, y) => { const ok = x.map((v, i) => [v, y[i]]).filter(([a, b]) => a != null && b != null); const xs = ok.map((p) => +p[0]), ys = ok.map((p) => +p[1]); const r = spear(xs, ys), [lo, hi] = ci(xs, ys); return `${r.toFixed(2)} [${lo.toFixed(2)},${hi.toFixed(2)}]`; };
const F = ['dev_commits', 'dev_sessions', 'dev_active_days', 'dev_span_days', 'dev_returns', 'dev_lines', 'pages', 'tests', 'has_instructions', 'own_host'];
const J = { crowd: (r) => r.first_post_rel_likes, 'judge words': (r) => r.judge_words, 'judge likes': (r) => r.judge.like, 'your posts': (r) => r.principal_posts };
const lines = [`n = ${rows.length} sites with history`, 'feature'.padEnd(18) + Object.keys(J).map((k) => k.padEnd(20)).join('')];
for (const f of F) lines.push(f.padEnd(18) + Object.values(J).map((g) => fmt(rows.map((r) => +r[f]), rows.map(g)).padEnd(20)).join(''));
// Depth: mean rank of the effort-and-return features.
const D = ['dev_commits', 'dev_sessions', 'dev_active_days', 'dev_span_days', 'dev_returns', 'dev_lines'];
const ranks = D.map((f) => rank(rows.map((r) => r[f] || 0)));
rows.forEach((r, i) => { r.depth = D.reduce((a, _, k) => a + ranks[k][i], 0) / D.length / rows.length; });
lines.push('depth (composite)'.padEnd(18) + Object.values(J).map((g) => fmt(rows.map((r) => r.depth), rows.map(g)).padEnd(20)).join(''));
lines.push('crowd vs judge words: ' + fmt(rows.map(J.crowd), rows.map(J['judge words'])));
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const dq = q(rows.map((r) => r.depth), 0.75), cm = q(rows.map((r) => r.first_post_rel_likes ?? 0), 0.5);
const hidden = rows.filter((r) => r.depth >= dq && (r.first_post_rel_likes ?? 0) < cm).sort((a, b) => b.depth - a.depth);
lines.push(`deep (top quarter) but below-median crowd: ${hidden.length} sites`);
lines.push(hidden.map((r) => `${r.site} (depth ${r.depth.toFixed(2)}, crowd ${r.first_post_rel_likes}, judge ${r.judge_words}w/${r.judge.like}l, ${r.dev_sessions} sessions, ${r.dev_returns} returns)`).join('\n'));
writeFileSync(join(OUT, 'devanalyse.txt'), lines.join('\n') + '\n');
writeFileSync(join(OUT, 'joined.json'), JSON.stringify(rows, null, 1));
console.log(lines.join('\n'));
// Partial rank correlation of x and y controlling for z (exposure: how often the person posted).
const partial = (x, y, z) => { const rx = rank(x), ry = rank(y), rz = rank(z); const rxy = pear(rx, ry), rxz = pear(rx, rz), ryz = pear(ry, rz); return (rxy - rxz * ryz) / Math.sqrt((1 - rxz ** 2) * (1 - ryz ** 2)); };
const pci = (x, y, z) => { const v = []; for (let b = 0; b < 2000; b++) { const ix = x.map(() => Math.floor(rnd() * x.length)); v.push(partial(ix.map((i) => x[i]), ix.map((i) => y[i]), ix.map((i) => z[i]))); } v.sort((a, b) => a - b); return [v[50], v[1949]]; };
const pz = rows.map((r) => r.principal_posts);
const pl = ['controlling for how often the person posted about the site:'];
for (const [name, g] of [['judge words', J['judge words']], ['judge likes', J['judge likes']], ['crowd', (r) => r.first_post_rel_likes ?? 0]]) {
  const x = rows.map((r) => r.depth), y = rows.map(g); const [lo, hi] = pci(x, y, pz);
  pl.push(`  depth vs ${name}: partial ${partial(x, y, pz).toFixed(2)} [${lo.toFixed(2)},${hi.toFixed(2)}]`);
}
console.log(pl.join('\n')); writeFileSync(join(OUT, 'devanalyse.txt'), lines.concat(pl).join('\n') + '\n');
