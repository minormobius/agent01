/* Paper 1's tables and the claims made about them, from the raw runs in data/runs/ (written by rerun.mjs through
   ana/dice/tools/record.mjs). build.mjs fills the draft from this; test/paper.selftest.mjs holds the claims to it.
   Each table: { command, head, rows } (as the tool printed it); each claim: { id, text, holds, value }. */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), RUNS = join(HERE, 'data/runs');
export const has = (name) => existsSync(join(RUNS, `${name}.json`));
export const run = (name) => JSON.parse(readFileSync(join(RUNS, `${name}.json`), 'utf8'));
const f0 = (v) => v.toFixed(0), f1 = (v) => v.toFixed(1), pct = (v) => `${Math.round(100 * v)}%`;
const minus = (v) => `${v < 0 ? '−' : '+'}${Math.abs(Math.round(100 * v))}%`;
const cmd = (r, extra = '') => `${Object.entries(r.env).map(([k, v]) => `${k}=${v} `).join('')}node ana/dice/tools/${r.tool} ${r.argv.join(' ')}${extra}`;

/** Table 1: six-way, woodpile and pass-through over city sizes (dice.js's grid engine). */
export function fourway() {
  const R = run('fourway'), at = (K, j) => R.results.find((x) => x.K === K && x.junction === j);
  const Ks = [...new Set(R.results.map((x) => x.K))].sort((a, b) => a - b);
  const cell = (r) => `${f1(r.wait)} s, ${f0(r.trip)} s (${f0(r.dist)} m)`;
  const rows = Ks.map((K) => { const s = at(K, 'six'), w = at(K, 'four'), p = at(K, 'through');
    return [String(K), cell(s), cell(w), `${minus(w.trip / s.trip - 1)} (${f1(w.km)} km against ${f1(s.km)})`, cell(p)]; });
  const gain = Ks.map((K) => 1 - at(K, 'four').trip / at(K, 'six').trip);
  const waitRatio = Ks.map((K) => at(K, 'four').wait / at(K, 'six').wait);
  const extra = Ks.map((K) => at(K, 'four').dist - at(K, 'six').dist);
  const further = Ks.map((K) => at(K, 'through').dist / at(K, 'six').dist - 1);
  const lo = Math.min(...gain), hi = Math.max(...gain);
  return {
    table: { command: `${cmd(R)} (signals, ${R.results[0].seeds.length} seeds of ${R.minutes} minutes)`,
      head: ['dice a side', 'six-way: wait at a light, trip', 'woodpile: wait, trip', 'woodpile trip against six-way (road)', 'pass-through: wait, trip'], rows },
    tokens: { 'fw.gain': `${Math.round(100 * lo)}–${Math.round(100 * hi)}%`, 'fw.wait': `${Math.round(100 * Math.min(...waitRatio))}–${Math.round(100 * Math.max(...waitRatio))}%`,
      'fw.extra': `${f0(Math.min(...extra))}–${f0(Math.max(...extra))} m`, 'fw.further': `${Math.round(100 * Math.min(...further))}–${Math.round(100 * Math.max(...further))}%`,
      'fw.seeds': String(R.results[0].seeds.length), 'fw.minutes': String(R.minutes) },
    claims: [
      { id: 'fw.faster', text: 'the woodpile is faster than six-way at every size', holds: gain.every((g) => g > 0), value: gain.map(pct).join(', ') },
      { id: 'fw.half', text: "the woodpile's wait at a light is about half the six-way's (40–60%)", holds: waitRatio.every((r) => r > 0.4 && r < 0.6), value: waitRatio.map(pct).join(', ') },
      { id: 'fw.further', text: 'the woodpile drives further (one to two 60 m blocks)', holds: extra.every((e) => e > 60 && e < 120), value: extra.map(f0).join(', ') + ' m' },
      { id: 'fw.passthrough', text: 'pass-through trips run 35–50% further than six-way', holds: further.every((f) => f > 0.35 && f < 0.5), value: further.map(pct).join(', ') },
      { id: 'fw.road', text: 'the woodpile keeps two thirds of the road', holds: Ks.every((K) => Math.abs(at(K, 'four').km / at(K, 'six').km - 2 / 3) < 1e-9), value: '2/3' },
    ],
  };
}

/** Every table whose run is in, by its key in recorded.json, plus their tokens and claims. */
export function fromRuns() {
  const out = { tables: {}, tokens: {}, claims: [], missing: [] };
  const add = (key, names, f) => { if (!names.every(has)) { out.missing.push(key); return; } const r = f(); out.tables[key] = r.table; Object.assign(out.tokens, r.tokens); out.claims.push(...r.claims); };
  add('fourway', ['fourway'], fourway);
  return out;
}
