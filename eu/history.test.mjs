import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evolve } from './public/evolution/history.mjs';
import { basin, W } from './public/ocean/model.mjs';
import { summary, differentIndex } from './public/map/history.mjs';
import { circulation } from './public/map/fields.mjs';
import { parameters } from './public/ice/scene.mjs';
import { historyWorld, customForcing, worldParams, selectHistory } from './public/ice/history.mjs';

const worlds = JSON.parse(readFileSync(new URL('public/ice/forcing.json', import.meta.url)));
const parent = worlds.find((w) => w.id === 110 && w.onset === 0.5);
const run = (w) => evolve({ ...w.input, onset: w.onset });
const primary = run(parent);
const early = summary(primary);
assert.equal(early.depths.length, 181);
assert(early.passes);
assert.equal(historyWorld(worlds, {}), parent);
assert.equal(
  historyWorld(worlds, { seed: 1, start: parent.input.start, reliefSeed: parent.input.seed }),
  parent,
);
assert.equal(historyWorld(worlds, { water: '', bound: 'bad', reliefSeed: -8 }), parent);
assert.equal(historyWorld(worlds, { start: 900 }).input.start, 600);
assert.equal(historyWorld(worlds, { reliefSeed: '0' }).input.seed, 0);
for (const n of [540, 1000000])
  for (const i of [0, n / 2, n - 1])
    for (const r of [0, 0.5, 0.9999999]) {
      const roll = differentIndex(n, i, () => r);
      assert(roll >= 0 && roll < n && roll !== i);
    }

// Rebuild a known 5x5 stencil from its archived inputs to the JSON precision.
const rebuilt = customForcing({ ...parent, edits: {} }, primary.at(-1), basin(parent.input.seed));
assert.equal(rebuilt.cells.length, 25);
const cells = rebuilt.cells.flat();
for (const [i, a] of parent.cells.flat().entries()) {
  const b = cells[i];
  assert(Math.abs(a - b) < Math.abs(a) * 6e-9 + 1e-13, a + ' vs ' + b);
}
const changed = historyWorld(worlds, { draw: 110, water: 7.6, reliefSeed: 9876 });
assert(!changed.cells);
assert(!summary(run(changed)).passes);
assert.deepEqual(summary(run(historyWorld(worlds, { reliefSeed: 9876 }))), early);
const selection = selectHistory(worlds, new URLSearchParams(worldParams(changed)));
assert.deepEqual(selection.world.edits, changed.edits);
assert.notDeepEqual(selection.world.cells, parent.cells);
const flow = circulation(run(changed).at(-1), basin(changed.input.seed), changed.input);
const [ice, heat, , east, north] = selection.world.cells[12];
const center = 40 * W + 133;
for (const [k, v] of [
  ['iceDepth', ice / 1000],
  ['heat', heat * 1000],
  ['east', east * 1000],
  ['north', north * 1000],
])
  assert(Math.abs(flow[k][center] - v) < 1e-5, k);
const q = new URLSearchParams(parameters(selection));
q.set('eta', '15');
assert.equal(selectHistory(worlds, q, selection.world).world, selection.world);
q.set('onset', '3.5');
const paired = selectHistory(worlds, q, selection.world).world;
assert.equal(paired.onset, 3.5);
assert.deepEqual(paired.edits, changed.edits);
assert.notDeepEqual(paired.cells, selection.world.cells);
assert.throws(
  () => selectHistory(worlds, new URLSearchParams({ water: 3, start: 180, radio: 0.25, bound: 90 })),
  RangeError,
);
console.log('Map history, rerolls, edited ocean and Conamara forcing passed');
