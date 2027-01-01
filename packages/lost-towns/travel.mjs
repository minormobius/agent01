// PLAN-TRAVEL.md part 2: effort in place of distance. node travel.mjs <.../vw_site_survey_poly>  (no extension)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { place, grid, km, inside, median, BOX } from './model.mjs'; import { TOWNS } from './towns.mjs'; import { shapes } from './shp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), E = JSON.parse(fs.readFileSync(path.join(here, 'data/evidence.json'))), before = JSON.parse(fs.readFileSync(path.join(here, 'data/result.json')));
const NEAR = 3, WET = 1, DRY = 3, CLEAR = 5; // fixed in the plan
const cells = grid(), wide = cells.findIndex((c, i) => i && c[1] !== cells[0][1]), high = cells.length / wide, sites = shapes(process.argv[2]).filter((s) => /\bUR3\b/.test(s.chronology) && s.at).map((s) => s.at);
// cheapest way from one cell to every other, moving to any of the eight neighbours
export function spread(cost, start) {
  const d = new Float64Array(cost.length).fill(Infinity), heap = [[0, start]]; d[start] = 0;
  const push = (v) => { let i = heap.push(v) - 1; while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { const j = (i - 1) >> 1; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let m = i; for (const j of [2 * i + 1, 2 * i + 2]) if (j < heap.length && heap[j][0] < heap[m][0]) m = j; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return top; };
  while (heap.length) { const [v, i] = pop(); if (v > d[i]) continue; const x = i % wide, y = (i - x) / wide; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= wide || Y >= high) continue; const j = Y * wide + X, w = v + BOX.step * Math.hypot(dx, dy) * (cost[i] + cost[j]) / 2; if (w < d[j]) { d[j] = w; push([w, j]); } } }
  return d;
}
const nearest = (pt) => { let b = 0, m = Infinity; cells.forEach((c, i) => { const q = km(c, pt); if (q < m) { m = q; b = i; } }); return b; };
const cellOf = Object.fromEntries(Object.entries(E.at).map(([k, v]) => [k, nearest(v)])), rows = [];
for (const h of Object.keys(TOWNS).filter((k) => TOWNS[k].test)) {
  const water = sites.filter((s) => km(s, E.at[h]) > CLEAR), cost = Float64Array.from(cells, (c) => (water.some((s) => km(c, s) <= NEAR) ? WET : DRY));
  const T = Object.keys(E.at).filter((k) => k !== h), raw = Object.fromEntries(T.map((t) => [t, spread(cost, cellOf[t])]));
  const ratio = []; T.forEach((a, i) => T.slice(i + 1).forEach((b) => ratio.push(raw[a][cellOf[b]] / km(E.at[a], E.at[b])))); const k = 1 / median(ratio), D = Object.fromEntries(T.map((t) => [t, raw[t].map((v) => v * k)]));
  const r = place(E, E.at, h, cells, 'ABC', { from: (t) => D[t], pair: (a, b) => D[a][cellOf[b]] }); rows.push({ town: h, straight: before.rows.find((q) => q.town === h).ABC, effort: km(r.at, E.at[h]), inside: inside(r, cells, E.at[h]) });
}
for (const r of rows) console.log(r.town.padEnd(13), 'straight', String(Math.round(r.straight)).padStart(4), ' effort', String(Math.round(r.effort)).padStart(4));
const out = { sites: sites.length, straight: median(rows.map((r) => r.straight)), effort: median(rows.map((r) => r.effort)), better: rows.filter((r) => r.effort < r.straight).length, held: rows.filter((r) => r.inside).length, of: rows.length }; out.lead = out.effort <= 0.75 * out.straight;
console.log(JSON.stringify(out)); fs.writeFileSync(path.join(here, 'data/travel.json'), JSON.stringify({ ...out, rows }, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v), 1) + '\n');
