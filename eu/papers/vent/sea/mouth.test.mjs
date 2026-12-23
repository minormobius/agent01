import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { spring, at, grow, availability } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { shell } from '../../../public/vent/sea/neighborhoods/mouth/shell.mjs';
import { jets } from '../../../public/vent/sea/neighborhoods/mouth/jets.mjs';
const sim = history({ layout: '180', balanced: false });
const b = spring(sim, 19, 250);
const weather = 'swift';
const close = (x, y, tol = 1e-7) => assert.ok(Math.abs(x - y) < tol, x + ' ≠ ' + y);
const bare = at(grow(b, { mode: 'bare' }), 1095);
assert.equal(bare.transfer, 0);
close(bare.direct, bare.input);
assert.equal(bare.h, 0);
const empty = at(grow(spring(sim, 6, 250)), 1095);
assert.equal(empty.n, 0);
const cases = [0, 0.9, 1].map((goal) => grow(b, { goal, weather }));
for (const events of cases) {
  let prev = events[0];
  for (const f of events) {
    assert.ok(f.time >= prev.time && f.n >= prev.n && f.closure >= prev.closure);
    if (f.closure > 0) assert.equal(f.n, b.count);
    if (f.h > 9) assert.equal(f.n, b.count);
    const dt = f.time - prev.time;
    close(prev.carbonBank + prev.carbon * dt + prev.spent, f.carbonBank + f.spent, 1e-5);
    close(prev.stoneBank + prev.mineral * dt + prev.built, f.stoneBank + f.built, 1e-5);
    assert.ok(f.work <= availability(f.q, f.t) + 1e-8);
    close(f.input, f.transfer + f.direct + f.exhaust);
    close(f.q, f.each * f.n + f.bypass);
    assert.ok(f.q <= b.free + 1e-8);
    prev = f;
  }
  const f = at(events, 1095);
  const plume = jets(b, f, weather);
  close(plume.watts + f.transfer, f.input);
  close(plume.entrained + f.q / 1030000, plume.volume, 1e-11);
  assert.ok(plume.entrained > 0 && plume.temperature > 4 && plume.temperature < f.t);
  const finer = jets(b, f, weather, { step: 0.0005 });
  assert.ok(Math.abs(finer.volume / plume.volume - 1) < 0.05);
  const mesh = shell({ ...b, peak: b.height + b.y, collar: f });
  for (const a of Object.values(mesh.attributes)) assert.ok(a.array.every(Number.isFinite));
}
const [open, partial, full] = cases.map((e) => at(e, 1095));
assert.equal(full.h, 318);
assert.equal(open.h, 105);
assert.equal(full.bypass, 0);
assert.ok(full.q < open.q && full.exhaust > 0 && full.transfer < full.input);
assert.ok(partial.balance > full.balance && full.balance > open.balance);
assert.ok(at(grow(b, { weather, head: 1 }), 1095).q < full.q);
const slow = at(grow(b, { weather: 'quiet' }), 1095);
assert.ok(slow.n < b.count && !slow.closure);
const dead = at(grow(spring(sim, 49, 250), { weather: 'quiet' }), 1095);
assert.ok(dead.dead && dead.work === 0 && dead.transfer > 0);
const rows = readFileSync(
  new URL('../../../public/vent/sea/neighborhoods/mouth/trials.csv', import.meta.url),
  'utf8',
)
  .trim()
  .split('\n')
  .slice(1)
  .map((r) => r.split(','));
assert.equal(rows.length, 2988);
for (const [speed, sealed, wins, partialWins] of [
  ['quiet', 22, 0, 23],
  ['swift', 83, 83, 79],
]) {
  const v = rows.filter((a) => a[1] === speed && +a[2] === 30 && +a[4] === 1095);
  const byGoal = (t) => v.filter((a) => +a[3] === t);
  const full = byGoal(1),
    open = byGoal(0),
    partial = byGoal(0.9);
  assert.equal(full.length, 83);
  assert.equal(full.filter((a) => +a[7] === 1).length, sealed);
  assert.equal(full.filter((a, i) => +a[15] > +open[i][15]).length, wins);
  assert.equal(full.filter((a, i) => +a[15] < +partial[i][15]).length, partialWins);
}
console.log('Whole-mouth pressure, construction, heat, jet convergence and paired trial checks passed.');
