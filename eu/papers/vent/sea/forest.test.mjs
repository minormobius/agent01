import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {
  designs,
  supply,
  forest,
  feed,
  run,
  hunger,
  year,
  Jkg,
} from '../../../public/vent/sea/neighborhoods/mouth/forest/model.mjs';
const path = new URL('../../../public/vent/sea/neighborhoods/mouth/forest/trials.csv', import.meta.url);
const [keys, ...lines] = readFileSync(path, 'utf8')
  .trim()
  .split('\n')
  .map((r) => r.split(','));
assert.equal(lines.length, 784);
const rows = lines.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i]])));
const close = (a, b, tol = 1e-5) => assert(Math.abs(a - b) < tol, a + ' ≠ ' + b);
close(supply, 235942.2122, 0.01);
close((hunger * year) / Jkg, 120.374092);
const o = designs.paired,
  wood = forest(o);
const f = feed(wood, o).at(-1);
assert.equal(f.fedSince, 9900);
assert.equal(f.full, 100);
assert.equal(f.tall, 46);
assert.equal(f.live, 48);
close(f.hunted, 284971.094, 0.01);
close(f.landed, f.required);
close(f.draw, ((0.8 * 1.428) / 0.48) * 0.1 * f.landed);
close(f.kg, 147.237124);
assert(f.hunted > f.stock);
const thin = feed(wood, o, hunger, 50).at(-1);
assert.equal(thin.full, 0);
close(thin.kg, f.kg);
assert(thin.landed < 0.56 * thin.required);
assert.equal(feed(wood, o, hunger * 2).at(-1).full, 0);
assert.equal(feed(wood, { ...o, activity: 1 }, hunger * 2).at(-1).full, 100);
const wiped = feed(wood, { ...o, pressure: 0.6 }).at(-1);
assert.equal(wiped.kg, 0);
assert.equal(wiped.stock, 0);
assert(wiped.hunted > 0);
for (const config of [{ oxygen: 0 }, { access: 0 }, { pressure: 0 }]) {
  const t = feed(wood, { ...o, ...config }).at(-1);
  assert.equal(t.kg + t.landed, 0);
}
const young = run({ ...designs.singles, stop: 0 }, 5000).at(-1);
assert.equal(young.tall, 83);
assert.equal(young.full, 100);
const ages = forest({ ...designs.race, line: 0.01 }, 600);
for (const [i, a] of ages.entries()) {
  close(a.lost + a.trees.reduce((s, t) => s + t.W, 0), supply);
  assert(a.lost > 0);
  for (const [k, t] of a.trees.entries()) {
    if (i && !ages[i - 1].trees[k].live) assert(!t.live);
    if (t.live) assert(t.work > 0 && t.work <= t.W && t.C > 0);
  }
}
for (const r of rows) {
  assert(+r.catch_O2 + +r.grazers_O2 <= r.oxygen * r.O2_kg_y + 1e-4);
  assert(+r.taken_kg_y <= +r.need_kg_y + 1e-5);
  assert(+r.replaced_kg_y <= +r.catch_kg_y + 1e-5);
  assert(+r.tall <= +r.live && +r.live <= 96 / r.group);
}
for (const age of [5000, 10000]) {
  const grid = rows.filter(
    (r) => r.label === 'grid' && +r.age === age && +r.pressure === 0.5 && +r.access === 0.75,
  );
  assert.equal(grid.length, 108);
  assert.equal(
    grid.filter((r) => +r.tall >= 40 && +r.full_years === 100 && +r.replaced_kg_y >= +r.need_kg_y).length,
    age === 5000 ? 18 : 2,
  );
}
console.log(
  'Forest: 96 outlets, 108 architectures, food, oxygen, seasonal encounter and depletion checks passed',
);
