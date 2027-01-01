// The hidden-city test. node packages/lost-towns/test.mjs  -> data/result.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { place, grid, km, inside, middle, median } from './model.mjs'; import { TOWNS } from './towns.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
export function hiddenCities(E, cells = grid(), ways = ['ABC', 'A', 'B', 'C']) {
  const at = E.at, names = Object.keys(TOWNS).filter((k) => TOWNS[k].test), rows = [];
  for (const h of names) { const share = (t) => E.pair[h + '|' + t] ?? E.pair[t + '|' + h] ?? 0, row = { town: h, tablets: E.named[h], middle: km(middle(at, h), at[h]), company: km(middle(at, h, share), at[h]) };
    for (const u of ways) { const r = place(E, at, h, cells, u); if (u === 'A' && !r.info.routes) { row[u] = null; continue; } row[u] = km(r.at, at[h]); if (u === 'ABC') { row.guess = r.at.map((v) => +v.toFixed(3)); row.inside = inside(r, cells, at[h]); row.area = r.area; row.info = r.info; } } rows.push(row); }
  const m = (k, set = rows) => median(set.map((r) => r[k]).filter((v) => v !== null && v !== undefined)), rival = Math.min(m('middle'), m('company'));
  const pass = { beatsRivals: m('ABC') <= 0.75 * rival, within40km: m('ABC') <= 40, regionHolds: rows.filter((r) => r.inside).length / rows.length >= 0.7 };
  return { rows, medians: Object.fromEntries(['ABC', 'A', 'B', 'C', 'middle', 'company'].map((k) => [k, m(k)])), covered: rows.filter((r) => r.inside).length, of: rows.length, pass, passed: Object.values(pass).every(Boolean) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const E = JSON.parse(fs.readFileSync(path.join(here, 'data/evidence.json'))), r = hiddenCities(E), f = (v) => (v === null ? '-' : Math.round(v)).toString().padStart(5);
  console.log('town          tablets   ABC     A     B     C   middle company  80% region'); for (const q of r.rows) console.log(q.town.padEnd(13), String(q.tablets).padStart(6), f(q.ABC), f(q.A), f(q.B), f(q.C), f(q.middle), f(q.company), q.inside ? ' holds it ' : ' misses it', Math.round(Math.sqrt(q.area / Math.PI)) + ' km radius');
  console.log('medians', JSON.stringify(Object.fromEntries(Object.entries(r.medians).map(([k, v]) => [k, +v.toFixed(1)])))); console.log('covered', r.covered + '/' + r.of, 'pass', JSON.stringify(r.pass), r.passed ? 'PASSED' : 'FAILED');
  const round = (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v); fs.writeFileSync(path.join(here, 'data/result.json'), JSON.stringify(r, round, 1) + '\n');
}
