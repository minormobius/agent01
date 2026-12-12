#!/usr/bin/env node
// figures.mjs — draws the paper's figures from data.json and writes them into index.html between
// <!-- fig:NAME --> and <!-- /fig:NAME --> markers, so a figure can't drift from its numbers.
// data.json is public aggregates only (weekly counts, each specification's result), written by
// ../episodes/speccurve.py as <OUT>/paper.json and copied here.
//
//   node judgment/paper/figures.mjs           # rewrite the figures in index.html
//   node judgment/paper/figures.mjs --check   # exit 1 if index.html's figures are stale
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const D = JSON.parse(readFileSync(join(HERE, 'data.json'), 'utf8'));
const LOADS = ['session span', 'session span, capped 14d', 'git span', 'committing that day', 'opened in prior 7 days'];
const COL = { 'session span': '#D55E00', 'session span, capped 14d': '#E69F00', 'git span': '#CC79A7', 'committing that day': '#0072B2', 'opened in prior 7 days': '#009E73' };
const f = (x, d = 1) => Number(x).toFixed(d);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// least squares y = a + b x + c x^2
function quad(xs, ys) {
  const n = xs.length, S = (g) => xs.reduce((s, x, i) => s + g(x, ys[i]), 0);
  const A = [[n, S((x) => x), S((x) => x * x)], [S((x) => x), S((x) => x * x), S((x) => x ** 3)], [S((x) => x * x), S((x) => x ** 3), S((x) => x ** 4)]];
  const B = [S((x, y) => y), S((x, y) => x * y), S((x, y) => x * x * y)];
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const r = A[j][i] / A[i][i]; for (let k = i; k < 3; k++) A[j][k] -= r * A[i][k]; B[j] -= r * B[i]; }
  const c = B[2] / A[2][2], b = (B[1] - A[1][2] * c) / A[1][1], a = (B[0] - A[0][1] * b - A[0][2] * c) / A[0][0];
  return (x) => a + b * x + c * x * x;
}
const ticks = (lo, hi, n = 5) => { const step = [1, 2, 5, 10, 20, 50].map((s) => s * 10 ** Math.floor(Math.log10((hi - lo) / n))).find((s) => (hi - lo) / s <= n) ; const out = []; for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) out.push(+t.toFixed(6)); return out; };

function scatter({ x, xlab, title }) {
  const W = 340, H = 250, m = { l: 44, r: 12, t: 26, b: 40 };
  const pts = D.weeks.map((w) => [w[x], w.finishes]);
  const xmax = Math.ceil(Math.max(...pts.map((p) => p[0])) + 0.5), ymax = Math.ceil(Math.max(...pts.map((p) => p[1])) / 10) * 10;
  const X = (v) => m.l + (v / xmax) * (W - m.l - m.r), Y = (v) => H - m.b - (v / ymax) * (H - m.t - m.b);
  const fit = quad(pts.map((p) => p[0]), pts.map((p) => p[1]));
  const xs = pts.map((p) => p[0]); const lo = Math.min(...xs), hi = Math.max(...xs);
  const path = Array.from({ length: 41 }, (_, i) => lo + (hi - lo) * i / 40).map((v, i) => `${i ? 'L' : 'M'}${f(X(v))},${f(Y(Math.max(0, fit(v))))}`).join('');
  return `<g><text class="ft" x="${m.l}" y="14">${esc(title)}</text>
${ticks(0, ymax, 4).map((t) => `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${f(Y(t))}" y2="${f(Y(t))}"/><text class="tk" x="${m.l - 6}" y="${f(Y(t) + 4)}" text-anchor="end">${t}</text>`).join('')}
${ticks(0, xmax, 5).map((t) => `<text class="tk" x="${f(X(t))}" y="${H - m.b + 16}" text-anchor="middle">${t}</text>`).join('')}
<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>
<text class="lab" x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle">${esc(xlab)}</text>
<text class="lab" transform="translate(12 ${(m.t + H - m.b) / 2}) rotate(-90)" text-anchor="middle">posts showing new work, per week</text>
${pts.map((p) => `<circle cx="${f(X(p[0]))}" cy="${f(Y(p[1]))}" r="3.2" fill="${COL[x]}" fill-opacity="0.75"/>`).join('')}
<path d="${path}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 3"/></g>`;
}

function fig1() {
  const a = scatter({ x: 'session span', xlab: 'mean threads live (session span)', title: 'a. Load counted from thread spans' });
  const b = scatter({ x: 'opened in prior 7 days', xlab: 'mean threads opened in the prior 7 days', title: 'b. Load counted as intake' });
  return `<svg viewBox="0 0 700 250" role="img" aria-labelledby="f1t f1d" class="fig"><title id="f1t">Weekly output against two measures of load</title><desc id="f1d">${D.weeks.length} weeks. Each dot is a week; the dashed line is a quadratic fit. Both curve down at high load; only the span-based measure does so significantly against shifted load.</desc>${a}<g transform="translate(360 0)">${b}</g></svg>`;
}

function fig2() {
  const S = D.specs.filter((s) => s.an.startsWith('weekly')).sort((p, q) => p.stat - q.stat);
  const W = 700, H = 250, m = { l: 50, r: 12, t: 14, b: 70 };
  const lo = Math.min(...S.map((s) => s.stat)), hi = Math.max(0.02, ...S.map((s) => s.stat));
  const X = (i) => m.l + (i + 0.5) / S.length * (W - m.l - m.r), Y = (v) => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
  const legend = LOADS.map((L, i) => `<g transform="translate(${m.l + (i % 3) * 210} ${H - 36 + Math.floor(i / 3) * 16})"><circle cx="5" cy="-4" r="4" fill="${COL[L]}"/><text class="tk" x="14" y="0">${esc(L)}</text></g>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="f2t f2d" class="fig"><title id="f2t">Specification curve for the weekly hump</title><desc id="f2d">${S.length} weekly specifications sorted by curvature; ${S.filter((s) => s.stat < 0).length} are below zero (a hump). Filled dots are significant at 0.05 against circular shifts of the load; ${S.filter((s) => s.p < 0.05).length} are, nearly all with span-based load.</desc>
${ticks(lo, hi, 4).map((t) => `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${f(Y(t))}" y2="${f(Y(t))}"/><text class="tk" x="${m.l - 6}" y="${f(Y(t) + 4)}" text-anchor="end">${t}</text>`).join('')}
<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${f(Y(0))}" y2="${f(Y(0))}"/>
<text class="lab" transform="translate(12 ${(m.t + H - m.b) / 2}) rotate(-90)" text-anchor="middle">curvature / mean</text>
<text class="lab" x="${(m.l + W - m.r) / 2}" y="${H - m.b + 18}" text-anchor="middle">150 specifications, sorted (5 loads × 5 finishes × 3 windows × trend or not)</text>
${S.map((s, i) => `<circle cx="${f(X(i))}" cy="${f(Y(s.stat))}" r="2.6" ${s.p < 0.05 ? `fill="${COL[s.load]}"` : `fill="none" stroke="${COL[s.load]}" stroke-width="1.2"`}/>`).join('')}
${legend}</svg>`;
}

function fig3() {
  const W = 700, H = 230, m = { l: 190, r: 16, t: 14, b: 40 };
  const R = D.rank; const all = R.flatMap((r) => [r.rho, r.null]);
  const lo = Math.min(-0.2, ...all) , hi = Math.max(0.05, ...all);
  const X = (v) => m.l + (v - lo) / (hi - lo) * (W - m.l - m.r), row = (H - m.t - m.b) / LOADS.length;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="f3t f3d" class="fig"><title id="f3t">Per-thread rank correlation of load with finishing rate</title><desc id="f3d">For each of five load measures, fifteen specifications (finish definition × window). Dots: the observed rank correlation; filled if significant against loads shuffled within month. Bars: the median under that null. Only intake sits clearly left of its null.</desc>
${ticks(lo, hi, 5).map((t) => `<line class="grid" x1="${f(X(t))}" x2="${f(X(t))}" y1="${m.t}" y2="${H - m.b}"/><text class="tk" x="${f(X(t))}" y="${H - m.b + 16}" text-anchor="middle">${t}</text>`).join('')}
<line class="ax" x1="${f(X(0))}" x2="${f(X(0))}" y1="${m.t}" y2="${H - m.b}"/>
<text class="lab" x="${(m.l + W - m.r) / 2}" y="${H - 4}" text-anchor="middle">rank correlation, load × finishes per day of a thread’s life</text>
${LOADS.map((L, i) => { const y = m.t + row * (i + 0.5); const rs = R.filter((r) => r.load === L); const nm = rs.map((r) => r.null).sort((a, b) => a - b)[Math.floor(rs.length / 2)];
  return `<text class="tk" x="${m.l - 10}" y="${f(y + 4)}" text-anchor="end">${esc(L)}</text><line x1="${f(X(nm))}" x2="${f(X(nm))}" y1="${f(y - row * 0.35)}" y2="${f(y + row * 0.35)}" stroke="currentColor" stroke-width="2.5"/>` +
    rs.map((r, j) => `<circle cx="${f(X(r.rho))}" cy="${f(y + (j % 5 - 2) * 3)}" r="3" ${r.p < 0.05 ? `fill="${COL[L]}"` : `fill="none" stroke="${COL[L]}" stroke-width="1.2"`}/>`).join(''); }).join('')}
</svg>`;
}

const FIGS = { weekly: fig1, speccurve: fig2, rank: fig3 };
const file = join(HERE, 'index.html'); const before = readFileSync(file, 'utf8'); let html = before;
for (const [k, fn] of Object.entries(FIGS)) {
  const re = new RegExp(`(<!-- fig:${k} -->)[\\s\\S]*?(<!-- /fig:${k} -->)`);
  if (!re.test(html)) { console.error(`missing markers for ${k}`); process.exit(2); }
  html = html.replace(re, (_, a, b) => `${a}\n${fn()}\n${b}`);
}
if (process.argv.includes('--check')) { if (html !== before) { console.error('judgment/paper: figures stale; run node judgment/paper/figures.mjs'); process.exit(1); } console.log('judgment/paper: figures up to date'); }
else { writeFileSync(file, html); console.log('judgment/paper: figures written'); }
