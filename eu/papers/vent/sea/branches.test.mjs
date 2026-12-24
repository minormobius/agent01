import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { grow, spring, at, availability } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { interception, geometry, span } from '../../../public/vent/sea/neighborhoods/mouth/branch.mjs';
import { jets } from '../../../public/vent/sea/neighborhoods/mouth/jets.mjs';
import { shell } from '../../../public/vent/sea/neighborhoods/mouth/shell.mjs';
const close = (a, b, tol = 1e-7) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b);
const upstream = { a: [0, 0, 5], b: [0, 0, 9], length: 4, width: 2, route: 40 };
const downstream = { ...upstream, a: [2, 0, 5], b: [2, 0, 9], route: 300 };
const unit = interception([upstream], 0, 0.01, 0.25);
const double = interception([downstream, upstream], 0, 0.01, 0.25);
close(unit.delivery, 0.25 * 0.01 * 1030 * 8e-6 * 300);
close(double.delivery, unit.delivery * 1.75);
close(double.shadow, 0.125);
assert.ok(double.delivery <= double.available);
close(double.cost, interception([upstream, downstream], 0, 0.01, 0.25).cost);
close(interception([upstream], 9, 0.01, 1).delivery, 0);
close(interception([upstream], 0, 0, 1).delivery, 0);
const sim = history({ layout: '180' }),
  s = spring(sim, 19, 250),
  weather = 'swift';
const events = grow(s, { weather, form: 'web' });
let prev = events[0];
for (const f of events) {
  const dt = f.time - prev.time;
  close(prev.carbonBank + prev.spent + dt * prev.carbon, f.carbonBank + f.spent, 1e-4);
  close(prev.stoneBank + prev.built + dt * prev.mineral, f.stoneBank + f.built, 1e-5);
  close(f.input, f.direct + f.exhaust + f.transfer);
  assert.ok(f.work <= availability(f.q, f.t) + 1e-8);
  assert.ok(f.used <= f.imported + 1e-9 && f.work <= 0.48 * (300 * f.coldKg + f.used) + 1e-8);
  assert.ok(f.pumping <= f.work);
  if (f.tree) {
    assert.ok(f.tree.delivery <= f.tree.available + 1e-10);
    assert.equal(f.tree.tips.length, f.n * (f.tree.fork ? 2 : 1));
    for (const p of f.tree.tips) close(p[1], f.h);
    assert.ok(f.tree.edges.every((e) => e.born <= f.tree.path));
    assert.equal(f.tree.fork, f.tree.path > 144);
  }
  prev = f;
}
const f = at(events, 1095);
assert.equal(f.tree.bridges, 33);
assert.equal(f.tree.tips.length, 26);
assert.ok(f.tree.path > f.h);
assert.ok(at(events, 600).tree === null);
const baseline = at(grow(s, { weather }), 1095);
const blocked = at(grow(s, { weather, form: 'web', efficiency: 0 }), 1095);
assert.equal(blocked.used, 0);
assert.ok(blocked.balance < baseline.balance && baseline.balance < f.balance);
assert.equal(at(grow(s, { weather, form: 'web', mode: 'bare' }), 1095).tree, null);
assert.throws(() => grow(s, { form: 'other' }));
const model = jets(s, f, weather, { touch: 0 });
assert.equal(model.count, 26);
close(model.volume - model.entrained, f.q / 1030000, 1e-12);
close(model.watts + f.transfer, f.input);
const m = shell({ ...s, peak: s.y + s.height, collar: f });
for (const a of Object.values(m.attributes)) assert.ok(a.array.every(Number.isFinite));
assert.ok(m.index.array.every((i) => i < m.attributes.position.count));
for (const l of geometry(s, f).lines) close(Math.hypot(...l.a.map((x, i) => x - l.b[i])), l.end - l.start);
for (const spread of [0, 0.8, 1]) {
  const ends = span(s, 'web', spread).points(900);
  for (let i = 0; i < ends.length; i++)
    for (let j = 0; j < i; j++) {
      assert.ok(Math.hypot(...ends[i].map((x, k) => x - ends[j][k])) > 9 / Math.SQRT2);
    }
}
const table = (name) =>
  readFileSync(
    new URL('../../../public/vent/sea/neighborhoods/mouth/' + name + '.csv', import.meta.url),
    'utf8',
  )
    .trim()
    .split('\n')
    .slice(1)
    .map((r) => r.split(','));
const rows = table('branches');
assert.equal(rows.length, 2656);
for (const [retention, count] of [
  [0.18, 72],
  [0.03, 4],
]) {
  const paired = (form) =>
    rows.filter(
      (r) => r[1] === 'swift' && r[2] === form && +r[3] === 0.8 && +r[4] === retention && +r[5] === 1095,
    );
  const roots = paired('roots'),
    web = paired('web');
  assert.equal(web.length, 83);
  assert.equal(web.filter((r, i) => r[0] === roots[i][0] && +r.at(-1) > +roots[i].at(-1)).length, count);
  if (retention === 0.18) close(+web.find((r) => r[0] === 'B04').at(-1), f.balance * 12.011e-6, 0.0001);
}
const area = table('area');
assert.equal(area.length, 249);
assert.ok(area.every((r) => +r[4] > +r[3]));
console.log(
  'Branching, filter depletion, energy limits, mineral and tissue budgets, geometry and paired comparisons passed.',
);
