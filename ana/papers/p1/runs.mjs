/* Paper 1's tables and the claims made about them, from the raw runs in data/runs/ (written by rerun.mjs through
   ana/dice/tools/record.mjs). build.mjs fills the draft from this; test/paper.selftest.mjs holds the claims to it.
   Each table: { command, head, rows } (as the tool printed it); each claim: { id, text, holds, value }. */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** How many verdicts the other crossing rule changes, as words: 'no verdict changes', 'one verdict changes (…)', 'six verdicts change (…)'. */
const changes = (flips) => { const n = flips.length, w = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n); return n ? `${w} verdict${n > 1 ? 's change' : ' changes'} (${flips.join('; ')})` : 'no verdict changes'; };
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
  const flat = Ks.every((K) => at(K, 'flat'));   // our world's grid, K a side, the same lights (two phases)
  const rows = Ks.map((K) => { const s = at(K, 'six'), w = at(K, 'four'), p = at(K, 'through');
    return [String(K), cell(s), cell(w), `${minus(w.trip / s.trip - 1)} (${f1(w.km)} km against ${f1(s.km)})`, cell(p), ...(flat ? [cell(at(K, 'flat'))] : [])]; });
  // Webster's uniform delay at low flow, r²/2c: red r = c − g, cycle c = phases × (g + lost); 18 s and 4 s as run
  const uniform = (phases) => { const c = phases * 22, r = c - 18; return (r * r) / (2 * c); };
  const gain = Ks.map((K) => 1 - at(K, 'four').trip / at(K, 'six').trip);
  const waitRatio = Ks.map((K) => at(K, 'four').wait / at(K, 'six').wait);
  const extra = Ks.map((K) => at(K, 'four').dist - at(K, 'six').dist);
  const further = Ks.map((K) => at(K, 'through').dist / at(K, 'six').dist - 1);
  const lo = Math.min(...gain), hi = Math.max(...gain);
  return {
    table: { command: `${cmd(R)} (signals, ${R.results[0].seeds.length} seeds of ${R.minutes} minutes)`,
      head: ['dice a side', 'six-way: wait at a light, trip', 'woodpile: wait, trip', 'woodpile trip against six-way (road)', 'pass-through: wait, trip', ...(flat ? ['flat grid: wait, trip'] : [])], rows },
    tokens: { 'fw.gain': `${Math.round(100 * lo)}–${Math.round(100 * hi)}%`, 'fw.wait': `${Math.round(100 * Math.min(...waitRatio))}–${Math.round(100 * Math.max(...waitRatio))}%`,
      'fw.extra': `${f0(Math.min(...extra))}–${f0(Math.max(...extra))} m`, 'fw.further': `${Math.round(100 * Math.min(...further))}–${Math.round(100 * Math.max(...further))}%`,
      'fw.seeds': String(R.results[0].seeds.length), 'fw.minutes': String(R.minutes), 'fw.u2': f1(uniform(2)), 'fw.u3': f1(uniform(3)),
      'fw.waits.six': `${f1(Math.min(...Ks.map((K) => at(K, 'six').wait)))}–${f1(Math.max(...Ks.map((K) => at(K, 'six').wait)))} s`,
      'fw.waits.four': `${f1(Math.min(...Ks.map((K) => at(K, 'four').wait)))}–${f1(Math.max(...Ks.map((K) => at(K, 'four').wait)))} s`,
      ...(flat ? { 'fw.waits.flat': `${f1(Math.min(...Ks.map((K) => at(K, 'flat').wait)))}–${f1(Math.max(...Ks.map((K) => at(K, 'flat').wait)))} s` } : {}) },
    claims: [
      { id: 'fw.faster', text: 'the woodpile is faster than six-way at every size', holds: gain.every((g) => g > 0), value: gain.map(pct).join(', ') },
      { id: 'fw.half', text: "the woodpile's wait at a light is about half the six-way's (40–60%)", holds: waitRatio.every((r) => r > 0.4 && r < 0.6), value: waitRatio.map(pct).join(', ') },
      { id: 'fw.further', text: 'the woodpile drives further (one to two 60 m blocks)', holds: extra.every((e) => e > 60 && e < 120), value: extra.map(f0).join(', ') + ' m' },
      { id: 'fw.passthrough', text: 'pass-through trips run 35–50% further than six-way', holds: further.every((f) => f > 0.35 && f < 0.5), value: further.map(pct).join(', ') },
      { id: 'fw.webster', text: "waits at a light are Webster's uniform delay r²/2c for their phases, within 15% (two phases: the woodpile; three: six-way)", holds: Ks.every((K) => Math.abs(at(K, 'four').wait / uniform(2) - 1) < 0.15 && Math.abs(at(K, 'six').wait / uniform(3) - 1) < 0.15), value: `${Ks.map((K) => f1(at(K, 'four').wait)).join(', ')} vs ${f1(uniform(2))}; ${Ks.map((K) => f1(at(K, 'six').wait)).join(', ')} vs ${f1(uniform(3))}` },
      ...(flat ? [{ id: 'fw.flat', text: "cut to two phases, the 3D grid's wait at a light is our world's: the flat grid's within 20% at every size", holds: Ks.every((K) => Math.abs(at(K, 'flat').wait / at(K, 'four').wait - 1) < 0.2), value: Ks.map((K) => `${f1(at(K, 'flat').wait)} vs ${f1(at(K, 'four').wait)}`).join(', ') }] : []),
      { id: 'fw.road', text: 'the woodpile keeps two thirds of the road', holds: Ks.every((K) => Math.abs(at(K, 'four').km / at(K, 'six').km - 2 / 3) < 1e-9), value: '2/3' },
    ],
  };
}

const n0 = (v) => Math.round(v).toLocaleString('en-US');
/** The tools' steady test (microland, patterns, layers): trips done keep up with demand, and the cars on the road hold. */
export const steady = (r) => r.done > 0.9 * r.demand && r.grow < 0.02 * r.active + 0.1 * r.demand / 60;
/** A locking verdict within the test's own noise: delivered share within two standard errors of 90% (over the last four
 *  minutes a city completes N = demand × 4/60 trips, so the share carries about 1/√N), and the cars on the road rising
 *  under 5% a minute. The tool's verdict stands; the table marks it †. */
export const borderline = (r) => !steady(r) && r.done / r.demand >= 0.9 - 2 / Math.sqrt((r.demand * 4) / 60) && r.grow < 0.05 * r.active;
const verdict = (r) => (steady(r) ? `steady, ${f0(r.trip)} s` : `locking${borderline(r) ? '†' : ''}: ${n0(r.done)} done`);
const dagger = (list) => list.length ? list.map(({ name, r }) => `${name}: ${pct(r.done / r.demand)} of demand, cars on the road ${r.grow >= 0 ? 'rising' : 'falling'} ${f1(Math.abs(r.grow))} a minute`).join('; ') : 'none';
const NAMES = { 'six-way, lights': 'six-way, lights', 'four-way woodpile, lights': 'woodpile, lights', 'woodpile, lights': 'woodpile, lights', 'crown roundabouts': 'crown roundabouts', crown: 'crown roundabouts', 'flat rings, third street through': 'gap rings', 'gap rings': 'gap rings' };

/** Table 2: the fast model over sampled cities, at the realistic peak. */
export function robust() {
  const R = run('robust'), lvl = '1', names = Object.keys(R.results[0].runs[lvl]), N = R.results.length;
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const best = (nm) => R.results.filter((r) => names.every((m) => r.runs[lvl][m].commute >= r.runs[lvl][nm].commute)).length;
  const rows = names.map((nm) => { const c = R.results.map((r) => r.runs[lvl][nm].commute).sort((a, b) => a - b);
    return [NAMES[nm], `${f0(mean(c))} s`, `${f0(mean(c.slice(Math.floor(c.length * 0.9))))} s`, `${best(nm)} of ${N}`]; });
  const gap = names.find((nm) => NAMES[nm] === 'gap rings'), worstGap = Math.max(...names.flatMap((nm) => R.results.map((r) => r.runs[lvl][nm].gap)));
  return {
    table: { command: cmd(R), head: ['design', 'commute, mean', 'worst 10% of cities', 'best in'], rows },
    tokens: { 'rb.cities': String(N), 'rb.K': String(R.K), 'rb.trips': n0(R.PEOPLE * R.PEAK * R.K ** 3) },
    claims: [
      { id: 'rb.gapfirst', text: 'the fast model ranks the gap rings first at the realistic peak in every sampled city', holds: best(gap) === N, value: `${best(gap)} of ${N}` },
      { id: 'rb.converged', text: 'every equilibrium converged (relative gap at most 0.1%, the solver stops there)', holds: worstGap <= 1.0005e-3, value: `worst ${(100 * worstGap).toFixed(3)}%` },
    ],
  };
}

/** Table 3: the micro simulation with trips from land; lit and ring designs with the same crossing kinematics (a1),
 *  the original runs' mixed kinematics beside (a0). */
export function microland() {
  const R = run('microland-a1'), R0 = run('microland-a0'), loads = [...new Set(R.results.map((r) => r.load))].sort((a, b) => a - b);
  const designs = [...new Set(R.results.map((r) => r.design))], centres = [...new Set(R.results.map((r) => r.centres))].sort();
  const at = (X, d, c, l) => X.results.find((r) => r.design === d && r.centres === c && r.load === l);
  const rows = designs.flatMap((d) => centres.map((c) => [NAMES[d], String(c), ...loads.map((l) => verdict(at(R, d, c, l)))]));
  const flips = designs.flatMap((d) => centres.flatMap((c) => loads.filter((l) => steady(at(R, d, c, l)) !== steady(at(R0, d, c, l))).map((l) => `${NAMES[d]}, ${c} centre${c > 1 ? 's' : ''}, ×${l}, ${steady(at(R0, d, c, l)) ? 'steady' : 'locks'} instead`)));
  const lit = designs.filter((d) => /lights/.test(d)), rings = designs.filter((d) => !/lights/.test(d));
  return {
    table: { command: cmd(R), head: ['design', 'centres', ...loads.map((l) => `×${l} (${n0(l * R.peak * R.per * R.K ** 3)} an hour)`)], rows },
    tokens: { 'ml.dagger': dagger(designs.flatMap((d) => centres.flatMap((c) => loads.filter((l) => borderline(at(R, d, c, l))).map((l) => ({ name: `${NAMES[d]}, ${c} centre${c > 1 ? 's' : ''}, ×${l}`, r: at(R, d, c, l) }))))), 'ml.flips': flips.length ? flips.join('; ') : 'none', 'ml.nflips': String(flips.length), 'ml.change': changes(flips) },
    claims: [
      { id: 'ml.lit', text: 'both designs with lights keep up at the realistic peak (×1), one centre or four', holds: lit.every((d) => centres.every((c) => steady(at(R, d, c, 1)))), value: lit.map((d) => centres.map((c) => verdict(at(R, d, c, 1))).join(' / ')).join('; ') },
      { id: 'ml.slower', text: 'with the steady crossing, every steady lit trip is slower; ring runs are unchanged', holds: lit.every((d) => centres.every((c) => loads.every((l) => { const a = at(R, d, c, l), b = at(R0, d, c, l); return !steady(a) || !steady(b) || b.trip > a.trip; }))) && rings.every((d) => centres.every((c) => loads.every((l) => at(R, d, c, l).done === at(R0, d, c, l).done))), value: lit.map((d) => `${NAMES[d]} +${f0(Math.min(...centres.flatMap((c) => loads.filter((l) => steady(at(R, d, c, l)) && steady(at(R0, d, c, l))).map((l) => at(R0, d, c, l).trip - at(R, d, c, l).trip))))}–${f0(Math.max(...centres.flatMap((c) => loads.filter((l) => steady(at(R, d, c, l)) && steady(at(R0, d, c, l))).map((l) => at(R0, d, c, l).trip - at(R, d, c, l).trip))))} s`).join('; ') },
      { id: 'ml.peak', text: 'the steady crossing changes no verdict at the realistic peak', holds: designs.every((d) => centres.every((c) => steady(at(R, d, c, 1)) === steady(at(R0, d, c, 1)))), value: `${flips.length} changed elsewhere` },
      { id: 'ml.rings', text: 'both ring designs lock at the realistic peak (×1), one centre or four', holds: rings.every((d) => centres.every((c) => !steady(at(R, d, c, 1)))), value: rings.map((d) => centres.map((c) => verdict(at(R, d, c, 1))).join(' / ')).join('; ') },
    ],
  };
}

/** Table 4: three a side, the same demand, blocks of 60 m and 120 m. */
export function blocks() {
  const S = { 60: run('blocks60-a1'), 120: run('blocks120-a1') }, S0 = { 60: run('blocks60-a0'), 120: run('blocks120-a0') };
  const loads = [...new Set(S[60].results.map((r) => r.load))].sort((a, b) => a - b), designs = [...new Set(S[60].results.map((r) => r.design))];
  const centres = [...new Set(S[60].results.map((r) => r.centres))].sort();
  const at = (X, d, c, l) => X.results.find((r) => r.design === d && r.centres === c && r.load === l);
  const cols = [60, 120].flatMap((b) => loads.map((l) => [b, l]));
  const rows = centres.flatMap((c) => designs.map((d) => [`${NAMES[d]}${c > 1 ? `, ${c} centres` : ''}`, ...cols.map(([b, l]) => verdict(at(S[b], d, c, l)))]));
  const gap = designs.find((d) => NAMES[d] === 'gap rings'), lit = designs.filter((d) => /lights/.test(d)), rings = designs.filter((d) => !/lights/.test(d));
  const g120 = at(S[120], gap, 1, 1), litBest = Math.min(...lit.map((d) => at(S[120], d, 1, 1).trip));
  const marked = [60, 120].flatMap((b) => centres.flatMap((c) => designs.flatMap((d) => loads.filter((l) => borderline(at(S[b], d, c, l))).map((l) => ({ name: `${NAMES[d]}, ${b} m blocks, ×${l}${c > 1 ? `, ${c} centres` : ''}`, r: at(S[b], d, c, l) })))));
  const flips = [60, 120].flatMap((b) => centres.flatMap((c) => designs.flatMap((d) => loads.filter((l) => steady(at(S[b], d, c, l)) !== steady(at(S0[b], d, c, l))).map((l) => `${NAMES[d]}, ${c} centre${c > 1 ? 's' : ''}, ${b} m, ×${l}`))));
  return {
    table: { command: cmd(S[60]).replace(/ 60$/, ' 60|120'), head: ['design', ...cols.map(([b, l]) => `${b} m blocks, ×${l} (${n0(l * S[b].peak * S[b].K ** 3)} an hour)`)], rows },
    tokens: { 'bk.quicker': pct(1 - g120.trip / litBest), 'bk.dagger': dagger(marked), 'bk.flips': flips.length ? flips.join('; ') : 'none', 'bk.nflips': String(flips.length), 'bk.change': changes(flips) },
    claims: [
      { id: 'bk.lock60', text: 'with 60 m blocks (one centre) both ring designs hold the peak, slower than either lit design, and lock at ×1.5', holds: rings.every((d) => { const r = at(S[60], d, 1, 1); return steady(r) && lit.every((x) => r.trip > at(S[60], x, 1, 1).trip) && !steady(at(S[60], d, 1, 1.5)); }), value: rings.map((d) => `${NAMES[d]} ${loads.map((l) => verdict(at(S[60], d, 1, l))).join(' / ')}`).join('; ') + ` against ${lit.map((d) => `${NAMES[d]} ${f0(at(S[60], d, 1, 1).trip)} s`).join(', ')}` },
      { id: 'bk.fast120', text: 'with 120 m blocks both ring designs are steady at both loads, one centre or four, and faster than every lit design', holds: rings.every((d) => centres.every((c) => loads.every((l) => { const r = at(S[120], d, c, l); return steady(r) && lit.every((x) => r.trip < at(S[120], x, c, l).trip); }))), value: rings.map((d) => `${NAMES[d]} ${f0(at(S[120], d, 1, 1).trip)} s`).join('; ') + ` against ${lit.map((d) => `${NAMES[d]} ${f0(at(S[120], d, 1, 1).trip)} s`).join(', ')}` },
      { id: 'bk.third', text: 'with 120 m blocks the gap rings are about a third quicker than lights (25–40%)', holds: 1 - g120.trip / litBest > 0.25 && 1 - g120.trip / litBest < 0.4, value: pct(1 - g120.trip / litBest) },
    ],
  };
}

/** Table 5: the grid and three patterns on one road budget, one centre, lights and rings (with the fast model). */
export function patterns() {
  const R = run('patterns-a1'), R0 = run('patterns-a0'), at = (X, d, l, c = 1) => X.results.find((r) => r.design === d && r.centres === c && r.load === l);
  const PAIRS = [['grid, six-way', null], ['grid, woodpile', null], ['diamond', 'diamond, rings'], ['Kelvin foam', 'Kelvin, rings'], ['Voronoi, random', 'Voronoi random, rings'], ['Voronoi, relaxed', 'Voronoi relaxed, rings']];
  const NM = { 'Kelvin foam': 'Kelvin foam' }, cellOf = (r) => (r.steady ? `steady, ${f0(r.trip)} s` : `locking: ${n0(r.done)} done`);
  const rows = PAIRS.map(([lit, ring]) => { const a = at(R, lit, 1), b = ring && at(R, ring, 1), h = ring && at(R, ring, 0.5);
    return [NM[lit] || lit, String(a.shape.junctions), `${f0(a.shape.street)} m`, cellOf(a), `${f0(a.fast)} s`, b ? `${f0(b.shape.street)} m` : '—', h ? cellOf(h) : '—', b ? cellOf(b) : '—', b ? `${f0(b.fast)} s` : '—']; });
  const pats = PAIRS.filter(([, r]) => r), short = pats.filter(([l]) => at(R, l, 1).shape.street < 21).map(([l]) => l), diamond = at(R, 'diamond', 1);
  const halve = pats.flatMap(([l, r]) => [1, 4].filter((c) => at(R, l, 0.5, c).steady && at(R, r, 0.5, c).steady).map((c) => at(R, r, 0.5, c).trip / at(R, l, 0.5, c).trip));
  const all = R.results.filter((r) => r.centres === 1 && r.load === 1), fastBest = all.reduce((a, b) => (b.fast < a.fast ? b : a));
  const flips = R.results.filter((r) => { const o = R0.results.find((x) => x.design === r.design && x.centres === r.centres && x.load === r.load); return o && o.steady !== r.steady; }).map((r) => `${r.design}, ${r.centres} centre${r.centres > 1 ? 's' : ''}, ×${r.load}`);
  const range = (v) => `${f0(Math.min(...v))}–${f0(Math.max(...v))}`;
  return {
    table: { command: cmd(R), head: ['pattern', 'junctions', 'median street, lights', 'lights, ×1', 'fast model, lights ×1', 'median street, rings', 'rings, ×0.5', 'rings, ×1', 'fast model, rings ×1'], rows },
    tokens: { 'pt.road': (() => { const L = { diamond: 'the diamond lattice', 'Kelvin foam': "Kelvin's foam", 'Voronoi, random': 'the random Voronoi city', 'Voronoi, relaxed': 'the relaxed one' }, v = pats.map(([l]) => `${(at(R, l, 1).shape.road / 1000).toFixed(1)} km in ${L[l] || l}`); return `${v.slice(0, -1).join(', ')} and ${v.at(-1)}`; })(), 'pt.woodpile': `${(at(R, 'grid, woodpile', 1).shape.road / 1000).toFixed(1)} km`, 'pt.short': `${range(short.map((l) => at(R, l, 1).shape.street))} m`, 'pt.diamond': `${f0(diamond.shape.street)} m`, 'pt.diamondRing': `${f0(at(R, 'diamond, rings', 1).shape.street)} m`,
      'pt.halve': halve.length ? `${Math.round(100 * Math.min(...halve))}–${Math.round(100 * Math.max(...halve))}%` : '—', 'pt.fastBest': fastBest.design, 'pt.flips': flips.length ? flips.join('; ') : 'none', 'pt.nflips': String(flips.length), 'pt.change': changes(flips), 'pt.dagger': dagger(R.results.filter((r) => r.centres === 1 && borderline(r) && (r.load === 1 || r.load === 0.5)).map((r) => ({ name: `${r.design}, ×${r.load}`, r }))) },
    claims: [
      { id: 'pt.lit', text: 'with lights, the grid holds the peak in both forms; the diamond lattice and Kelvin\'s foam only with four centres; both Voronoi cities lock, one centre or four', holds: PAIRS.slice(0, 2).every(([l]) => [1, 4].every((c) => steady(at(R, l, 1, c)))) && ['diamond', 'Kelvin foam'].every((l) => !steady(at(R, l, 1, 1)) && steady(at(R, l, 1, 4))) && ['Voronoi, random', 'Voronoi, relaxed'].every((l) => [1, 4].every((c) => !steady(at(R, l, 1, c)))), value: pats.map(([l]) => `${l} ${[1, 4].map((c) => cellOf(at(R, l, 1, c))).join(' / ')}`).join('; ') },
      { id: 'pt.grid', text: 'with lights, the grids are the fastest lit designs that hold the peak, one centre or four', holds: [1, 4].every((c) => { const ok = R.results.filter((r) => !/rings/.test(r.design) && r.centres === c && r.load === 1 && r.steady); return /^grid/.test(ok.reduce((a, b) => (b.trip < a.trip ? b : a)).design); }), value: [1, 4].map((c) => R.results.filter((r) => !/rings/.test(r.design) && r.centres === c && r.load === 1 && r.steady).sort((a, b) => a.trip - b.trip).slice(0, 3).map((r) => `${r.design} ${f0(r.trip)} s`).join(', ')).join(' / ') },
      { id: 'pt.a0', text: "with the grid engine's steady crossing, the lit Voronoi cities and Kelvin's foam lock at the peak (one centre or four)", holds: ['Voronoi, random', 'Voronoi, relaxed', 'Kelvin foam'].every((l) => [1, 4].every((c) => !at(R0, l, 1, c).steady)), value: ['Voronoi, random', 'Voronoi, relaxed', 'Kelvin foam'].map((l) => `${l} ${[1, 4].map((c) => cellOf(at(R0, l, 1, c))).join(' / ')}`).join('; ') },
      { id: 'pt.diamond', text: "with lights, the diamond lattice holds the peak with four centres under either crossing, and with one only under the steady crossing", holds: [R, R0].every((X) => at(X, 'diamond', 1, 4).steady) && at(R0, 'diamond', 1, 1).steady && !at(R, 'diamond', 1, 1).steady, value: [R, R0].map((X) => [1, 4].map((c) => cellOf(at(X, 'diamond', 1, c))).join(' / ')).join('; ') },
      { id: 'pt.ringslock', text: 'with rings, every pattern locks at the peak with one centre; with four, all but the diamond lattice', holds: pats.every(([, r]) => !at(R, r, 1).steady) && pats.every(([, r]) => (r === 'diamond, rings') === at(R, r, 1, 4).steady), value: pats.map(([, r]) => `${r} ${[1, 4].map((c) => cellOf(at(R, r, 1, c))).join(' / ')}`).join('; ') },
      { id: 'pt.halve', text: 'with rings, trips at half the peak are shorter than with lights, in every pattern where both hold it', holds: halve.length > 0 && halve.every((v) => v < 1), value: halve.map(pct).join(', ') },
      { id: 'pt.mouths', text: "a ring's mouths shorten the diamond's streets", holds: at(R, 'diamond, rings', 1).shape.street < diamond.shape.street, value: `${f0(diamond.shape.street)} → ${f0(at(R, 'diamond, rings', 1).shape.street)} m` },
      { id: 'pt.fast', text: 'the fast model ranks a Voronoi city first at the peak (one centre)', holds: /Voronoi/.test(fastBest.design), value: `${fastBest.design}, ${f0(fastBest.fast)} s` },
    ],
  };
}

/** Table 6: a highway layer paid for from the ground's road, at the realistic peak; one centre / four centres. */
export function layers() {
  const R = run('layers-a1'), R0 = run('layers-a0'), M = run('microland-a1'), at = (X, g, sp, c) => X.results.find((r) => r.g === g && r.sp === sp && r.centres === c && r.load === 1);
  const grounds = [...new Set(R.results.map((r) => r.g))], sps = [...new Set(R.results.map((r) => r.sp))].sort((a, b) => (a === 0 ? -1 : b === 0 ? 1 : b - a));
  const cellOf = (r) => (r.steady ? `steady ${f0(r.trip)} s` : `locking: ${n0(r.done)}`);
  const rows = grounds.map((g) => [g, ...sps.map((sp) => `${cellOf(at(R, g, sp, 1))} / ${cellOf(at(R, g, sp, 4))}`)]);
  const d150 = [1, 4].map((c) => at(R, 'diamond, rings', 150, c)), grid = [1, 4].map((c) => M.results.find((r) => r.design === 'six-way, lights' && r.centres === c && r.load === 1));
  const share = (sp) => { const r = at(R, grounds[0], sp, 1); return (r.hw.road + r.hw.rampRoad) / (r.hw.road + r.hw.rampRoad + r.hw.ground); };
  const dense = Math.min(...sps.filter(Boolean)), sparse = Math.max(...sps.filter(Boolean));
  const flips = R.results.filter((r) => { const o = R0.results.find((x) => x.g === r.g && x.sp === r.sp && x.centres === r.centres && x.load === r.load); return o && o.steady !== r.steady; }).map((r) => `${r.g}, ${r.sp ? `every ${r.sp} m` : 'no highway'}, ${r.centres} centre${r.centres > 1 ? 's' : ''}`);
  const vor = grounds.find((g) => /Voronoi/.test(g));
  const TABLE = { command: cmd(R), head: ['ground', ...sps.map((sp) => (sp ? `highway every ${sp} m` : 'no highway'))], rows };
  const ring0 = [1, 4].map((c) => at(R, 'diamond, rings', 0, c)), rg = grounds.filter((g) => /rings/.test(g));
  return {
    table: TABLE,
    tokens: { 'ly.d150': `${f0(d150[1].trip)} s`, 'ly.d0': `${f0(ring0[1].trip)} s`, 'ly.d150done': n0(d150[0].done), 'ly.demand': n0(d150[0].demand),
      'ly.gain': (() => { const v = rg.flatMap((g) => sps.filter(Boolean).map((sp) => at(R, g, sp, 1).done / at(R, g, 0, 1).done - 1)); return `${pct(Math.min(...v))}–${pct(Math.max(...v))}`; })(), 'ly.grid': `${f0(Math.min(...grid.map((r) => r.trip)))}–${f0(Math.max(...grid.map((r) => r.trip)))} s`,
      'ly.share.dense': pct(share(dense)), 'ly.share.sparse': pct(share(sparse)), 'ly.ratio': pct(d150[1].trip / grid[1].trip), 'ly.grid4': `${f0(grid[1].trip)} s`, 'ly.flips': flips.length ? flips.join('; ') : 'none', 'ly.nflips': String(flips.length), 'ly.change': changes(flips) },
    claims: [
      { id: 'ly.diamond', text: 'a sparse highway brings the diamond lattice with rings to the edge of the peak with one centre (borderline), and quickens it with four', holds: borderline(d150[0]) && !steady(ring0[0]) && !borderline(ring0[0]) && steady(d150[1]) && d150[1].trip < ring0[1].trip, value: `${d150.map(cellOf).join(' / ')}; without: ${ring0.map(cellOf).join(' / ')}` },
      { id: 'ly.more', text: 'a highway raises the trips completed by every ring ground with one centre', holds: rg.every((g) => sps.filter(Boolean).every((sp) => at(R, g, sp, 1).done > at(R, g, 0, 1).done)), value: rg.map((g) => `${g} ${sps.map((sp) => n0(at(R, g, sp, 1).done)).join(' → ')}`).join('; ') },
      { id: 'ly.half', text: "…with four centres, in about two thirds of the grid's trip time (55–75%)", holds: d150[1].trip / grid[1].trip > 0.55 && d150[1].trip / grid[1].trip < 0.75, value: pct(d150[1].trip / grid[1].trip) },
      { id: 'ly.third', text: 'the denser highway takes about a third of the budget (25–40%)', holds: share(dense) > 0.25 && share(dense) < 0.4, value: `${pct(share(dense))} (sparse ${pct(share(sparse))})` },
      { id: 'ly.ramps', text: 'the denser highway splits about twice as many streets (1.6–2.5×)', holds: (() => { const a = at(R, grounds[0], dense, 1).hw.ramps / at(R, grounds[0], sparse, 1).hw.ramps; return a > 1.6 && a < 2.5; })(), value: `${at(R, grounds[0], dense, 1).hw.ramps} against ${at(R, grounds[0], sparse, 1).hw.ramps} ramps` },
      { id: 'ly.voronoi', text: 'Voronoi with rings still locks with the denser highway', holds: [1, 4].every((c) => !at(R, vor, dense, c).steady), value: [1, 4].map((c) => cellOf(at(R, vor, dense, c))).join(' / ') },
    ],
  };
}

/** Every table whose run is in, by its key in recorded.json, plus their tokens and claims. */
export function fromRuns() {
  const out = { tables: {}, tokens: {}, claims: [], missing: [] };
  const add = (key, names, f) => { if (!names.every(has)) { out.missing.push(key); return; } const r = f(); out.tables[key] = r.table; Object.assign(out.tokens, r.tokens); out.claims.push(...r.claims); };
  add('fourway', ['fourway'], fourway);
  add('robust', ['robust'], robust);
  add('microland', ['microland-a1', 'microland-a0'], microland);
  add('blocks', ['blocks60-a1', 'blocks120-a1', 'blocks60-a0', 'blocks120-a0'], blocks);
  add('patterns', ['patterns-a1', 'patterns-a0'], patterns);
  add('layers', ['layers-a1', 'layers-a0', 'microland-a1'], layers);
  return out;
}
