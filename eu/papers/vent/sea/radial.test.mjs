import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { spring, at, grow, availability } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { horizon, rounds, size, lineage } from '../../../public/vent/sea/neighborhoods/mouth/selection.mjs';
import { founder, valid, withoutTiers } from '../../../public/vent/sea/neighborhoods/mouth/radial.mjs';
import { geometry, interception } from '../../../public/vent/sea/neighborhoods/mouth/branch.mjs';
import { flow } from '../../../public/vent/sea/neighborhoods/plumes.mjs';
import { experiment } from '../../../public/vent/sea/neighborhoods/mouth/settings.mjs';
import { shell } from '../../../public/vent/sea/neighborhoods/mouth/shell.mjs';
import { jets } from '../../../public/vent/sea/neighborhoods/mouth/jets.mjs';

const close = (x, y, e = 1e-6) => assert.ok(Math.abs(x - y) < e, x + ' vs ' + y);
function table(file) {
  const [keys, ...rows] = readFileSync(
    new URL('../../../public/vent/sea/neighborhoods/mouth/' + file + '.csv', import.meta.url),
    'utf8',
  )
    .trim()
    .split('\n')
    .map((r) => r.split(','));
  return rows.map((row) => Object.fromEntries(keys.map((k, i) => [k, row[i]])));
}
const sim = history({ layout: '180', balanced: false });
const s = spring(sim, 19, 250);
const options = { weather: 'swift', form: 'evolve', days: horizon };
const rows = table('radial');
assert.equal(rows.length, 12);
assert.ok(
  rows.every(
    (r) =>
      valid(r.genes) &&
      +r.selected_best_final_g > +r.neutral_best_ever_g &&
      +r.selected_best_final_g > +r.blind_best_g,
  ),
);
const ratios = rows.map((r) => r.root_umol_s / r.aligned_umol_s).sort((a, b) => a - b);
close((ratios[5] + ratios[6]) / 2, 2.066327, 0.00001);
assert.equal(rows.filter((r) => +r.outlets === 2 * s.count).length, 9);
const tiers = table('tiers');
assert.equal(tiers.length, 72);
for (let i = 0; i < tiers.length; i += 2) {
  const a = tiers[i],
    b = tiers[i + 1];
  const genes = (r) => new URL(r.replay).searchParams.get('genes');
  assert.equal(a.seed, b.seed);
  assert.equal(genes(b), withoutTiers(genes(a)));
  assert.equal(+b.whorls, 0);
  assert.ok(+a.uptake ? +a.spare_gC > +b.spare_gC : +a.spare_gC < +b.spare_gC);
}
const moves = table('transplant');
assert.equal(moves.length, 164);
assert.ok(moves.every((r) => r.site !== 'B04'));
assert.equal(moves.filter((r) => r.weather === 'swift' && +r.selected_g > +r.web_g).length, 82);
assert.equal(moves.filter((r) => r.weather === 'quiet' && +r.selected_g > +r.web_g).length, 63);
assert.equal(moves.filter((r) => r.weather === 'quiet' && +r.selected_g === +r.web_g).length, 19);

const tree = [...lineage(s, options, 976)];
assert.equal(tree.length, rounds);
for (const { gen, best, population: p } of tree) {
  assert.equal(p.length, size);
  assert.equal(p[best].score, Math.max(...p.map((x) => x.score)));
  assert.ok(p.every((x) => valid(x.genes) && x.parents.every((i) => i >= 0 && i < size)));
  if (gen === 0) continue;
  const prev = tree[gen - 1];
  assert.equal(p[0].genes, prev.population[prev.best].genes);
  assert.ok(p.slice(1, -1).every((x) => x.parents.length));
  assert.equal(p.at(-1).parents.length, 0);
}
const winner = tree.at(-1).population[tree.at(-1).best];
assert.equal(winner.genes, rows[0].genes);
close(winner.score, +rows[0].selected_best_final_g);
assert.equal(experiment(new URLSearchParams('form=evolve&genes=bad')).genes, founder);
assert.throws(() => grow(s, { ...options, genes: 'bad' }));
assert.equal(at(grow(s, { ...options, mode: 'bare' }), horizon).tree, null);
assert.equal(at(grow(s, { ...options, efficiency: 0 }), horizon).used, 0);
const nullBody = at(grow(s, { ...options, genes: '0'.repeat(founder.length) }), horizon);
close(nullBody.balance, at(grow(s, { ...options, form: 'collar' }), horizon).balance);
assert.equal(nullBody.tree.buds, 0);
for (const entry of rows.slice(0, 2)) {
  const settings = experiment(new URLSearchParams({ form: 'evolve', genes: entry.genes }));
  const events = grow(s, { ...options, ...settings });
  let prev = events[0];
  for (const f of events) {
    const dt = f.time - prev.time;
    close(prev.carbonBank + prev.spent + dt * prev.carbon, f.carbonBank + f.spent, 1e-4);
    close(prev.stoneBank + prev.built + dt * prev.mineral, f.stoneBank + f.built, 1e-5);
    close(f.input, f.direct + f.exhaust + f.transfer);
    assert.ok(f.work <= availability(f.q, f.t) + 1e-7 && f.used <= f.imported + 1e-7);
    assert.ok(f.work <= 0.48 * (300 * f.coldKg + f.used) + 1e-7 && f.pumping <= f.work);
    if (f.tree) {
      const t = f.tree;
      assert.equal(t.tips.length, f.n * (t.fork ? 2 : 1));
      assert.ok(t.delivery <= t.available + 1e-9 && t.mg >= (prev.tree?.mg || 0));
      assert.ok(t.edges.every((e) => e.born <= t.path && e.b[1] >= 3));
      close(
        t.edges.reduce((a, e) => a + e.width * e.length, 0),
        t.area,
      );
      if (t.fork) assert.ok(t.path > t.forkAt);
    }
    prev = f;
  }
  const f = at(events, horizon),
    t = f.tree;
  close(f.balance * 12.011e-6, +entry.selected_best_final_g);
  assert.equal(t.buds, +entry.shoots);
  assert.equal(t.tips.length, +entry.outlets);
  assert.equal(t.bridges, +entry.bridges);
  const { lines, edges } = geometry(s, structuredClone(f));
  for (const l of lines) close(Math.hypot(...l.a.map((x, i) => x - l.b[i])), l.end - l.start);
  const flux = interception(edges.slice().reverse(), s.radius + 9, flow.swift);
  close(flux.delivery, t.delivery);
  const model = jets(s, f, 'swift', { touch: 0 });
  close(model.watts + f.transfer, f.input);
  assert.equal(model.count, t.tips.length);
  if (t.fork) {
    assert.ok(t.forkAt !== 144 && t.bridges > 0);
    const branch = lines.find((l) => l.start === t.forkAt);
    assert.ok(edges.some((e) => e.origin > branch.a[1]));
  } else {
    const partial = events.find((f) => f.n < s.count && f.tree?.buds);
    assert.equal(geometry(s, partial).lines.length, partial.n);
    const mesh = shell({ ...s, peak: s.y + s.height, collar: f });
    assert.ok(mesh.index.array.every((i) => i < mesh.attributes.position.count));
    for (const a of Object.values(mesh.attributes)) assert.ok(a.array.every(Number.isFinite));
  }
}
console.log('Radial root development, shared inventories, inheritance, transfer and geometry passed.');
