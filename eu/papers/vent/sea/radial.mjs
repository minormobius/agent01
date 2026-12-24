// node papers/vent/sea/radial.mjs from eu/. No saved winner is read by the simulator.
import { writeFileSync } from 'node:fs';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { spring, grow, at } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { withoutTiers } from '../../../public/vent/sea/neighborhoods/mouth/radial.mjs';
import { interception } from '../../../public/vent/sea/neighborhoods/mouth/branch.mjs';
import { flow } from '../../../public/vent/sea/neighborhoods/plumes.mjs';
import { lineage, horizon } from '../../../public/vent/sea/neighborhoods/mouth/selection.mjs';
const sim = history({ layout: '180', balanced: false });
const s = spring(sim, 19, 250);
const options = { weather: 'swift', head: 30, goal: 1, efficiency: 0.18, days: horizon };
const rows = [];
function trial(site, genes, weather = 'swift', form = 'evolve') {
  return at(grow(site, { ...options, weather, genes, form }), horizon);
}
const score = (f) => (f.dead ? 0 : f.balance * 12.011e-6);
function search(seed, method) {
  const run = [...lineage(s, options, seed, method)];
  return run.map((g) => g.population[g.best]);
}
function assay(seed) {
  const selected = search(seed, 'select'),
    neutral = search(seed, 'neutral'),
    blind = search(seed, 'blind');
  const winner = selected.at(-1),
    f = trial(s, winner.genes);
  const roots = f.tree.edges.filter((e) => e.kind !== 'bridge');
  // Translate whole shoots without rotating or resizing them. This is
  // purely a capture test in open water, without ground or wall collisions.
  const aligned = roots.map((e) => {
    const lower = ([x, y, z]) => [x, 250 + y - e.origin, z];
    return { ...e, a: lower(e.a), b: lower(e.b) };
  });
  const flux = (edges) => interception(edges, s.radius + 9, flow.swift, 0.18);
  const high = flux(roots),
    low = flux(aligned);
  if (
    Math.abs(high.area - low.area) > 1e-7 ||
    selected[0].genes !== neutral[0].genes ||
    selected[0].genes !== blind[0].genes
  )
    throw Error('Pair mismatch');
  rows.push({
    seed,
    genes: winner.genes,
    best_founder_g: selected[0].score,
    neutral_best_final_g: neutral.at(-1).score,
    selected_best_final_g: score(f),
    height_mm: f.h,
    shoots: f.tree.buds,
    tiers: f.tree.levels,
    outlets: f.tree.tips.length,
    bridges: f.tree.bridges,
    root_mm2: high.area,
    root_umol_s: high.delivery,
    aligned_umol_s: low.delivery,
    used_umol_s: f.used,
    work_W: f.work,
    neutral_best_ever_g: Math.max(...neutral.map((x) => x.score)),
    blind_best_g: blind.at(-1).score,
  });
  console.log(
    seed,
    Math.round(score(f)),
    Math.round(neutral.at(-1).score),
    (high.delivery / low.delivery).toFixed(2),
  );
}
const median = (v) =>
  v
    .sort((a, b) => a - b)
    .slice((v.length - 1) >> 1, (v.length >> 1) + 1)
    .reduce((a, b, _, s) => a + b / s.length, 0);
function save(name, table) {
  const csv = [
    Object.keys(table[0]),
    ...table.map((r) =>
      Object.values(r).map((v) => (typeof v === 'number' && !Number.isInteger(v) ? v.toFixed(6) : v)),
    ),
  ];
  writeFileSync(
    new URL('../../../public/vent/sea/neighborhoods/mouth/' + name + '.csv', import.meta.url),
    csv.map((r) => r.join(',')).join('\n') + '\n',
  );
}
for (let seed = 976; seed < 988; seed++) assay(seed);
save('radial', rows);
console.log(
  'Wins vs neutral record and blind',
  rows.filter((r) => r.selected_best_final_g > r.neutral_best_ever_g).length,
  rows.filter((r) => r.selected_best_final_g > r.blind_best_g).length,
);
console.log(
  'Median gain, selected wins, aligned wins, forks',
  median(rows.map((r) => r.root_umol_s / r.aligned_umol_s)),
  rows.filter((r) => r.selected_best_final_g > r.neutral_best_final_g).length,
  rows.filter((r) => r.root_umol_s < r.aligned_umol_s).length,
  rows.filter((r) => r.outlets > s.count).length,
);
const checks = [];
for (const weather of ['swift', 'quiet']) {
  for (const site of sim.R.sites
    .map((a) => spring(sim, a.i, 250))
    .filter((r) => r.strain >= 0 && r.i !== s.i)) {
    const f = trial(site, rows[0].genes, weather);
    const fixed = (form) => score(trial(site, undefined, weather, form));
    checks.push({
      site: site.code,
      weather,
      seed: 976,
      height_mm: f.h,
      shoots: f.tree?.buds || 0,
      web_g: fixed('web'),
      collar_g: fixed('collar'),
      selected_g: score(f),
    });
  }
  const a = checks.filter((r) => r.weather === weather);
  console.log(
    weather,
    'wins vs Web, Collar',
    a.filter((x) => x.selected_g > x.web_g).length,
    a.filter((x) => x.selected_g > x.collar_g).length,
    a.length,
  );
}
save('transplant', checks);

// Replay each selected lineage with only the new tier initiations
// disabled. Both treatments pay for their actual growth from day zero.
const tiers = [];
for (const efficiency of [0.18, 0.03, 0])
  for (const row of rows) {
    for (const genes of [row.genes, withoutTiers(row.genes)]) {
      const f = at(grow(s, { ...options, form: 'evolve', genes, efficiency }), horizon);
      const params = new URLSearchParams({
        form: 'evolve',
        site: s.code,
        weather: options.weather,
        day: horizon,
        uptake: Math.round(efficiency * 100),
        genes,
      });
      tiers.push({
        seed: row.seed,
        uptake: efficiency,
        tiers: genes === row.genes ? 'inherited' : 'suppressed',
        shoots: f.tree?.buds || 0,
        whorls: f.tree?.levels || 0,
        height_mm: f.h,
        work_W: f.work,
        import_used_umol_s: f.used,
        spare_gC: score(f),
        replay: 'https://eu.mino.mobi/vent/sea/neighborhoods/mouth/?' + params,
      });
    }
  }
save('tiers', tiers);
