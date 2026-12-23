import assert from 'node:assert/strict';
import { history, snapshot } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { meals } from '../../../public/vent/sea/neighborhoods/swim/food.mjs';
import { bed, stacks, lattice } from '../../../public/vent/sea/neighborhoods/swim/rock.mjs';
import { replay } from '../../../public/vent/sea/case.mjs';
const cfg = { layout: '180', year: 250, balanced: false, weather: 'quiet', touch: 1 };
const run = history(cfg);
const state = snapshot(run, cfg);
assert.equal(state.sites.length, 96);
const sum = (xs) => xs.reduce((s, x) => s + x, 0);
const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b);
for (const s of state.sites) {
  close(s.y, bed(s.x, s.z));
  assert.equal(s.strain, run.frames[cfg.year][s.i].strain);
}
const mouth = state.sites[19];
assert.equal(mouth.code, 'B04');
const mineral = stacks(mouth);
const tube = replay(mouth);
const colony = lattice(mouth, tube);
assert.ok(colony.instanceCount > 0);
for (const mesh of [mineral, colony]) {
  for (const attr of Object.values(mesh.attributes)) assert.ok(attr.array.every(Number.isFinite));
  assert.ok(mesh.index.array.every((i) => i < mesh.attributes.position.count));
}
colony.computeBoundingBox();
close(colony.boundingBox.max.y, tube.mm * 0.001, 0.003);

const leftover = (row) => sum(row.map((s) => Math.max(0, s.food - s.eaten) / 365));
const food = meals(state);
close(sum(food.pulses.map((p) => p.mass)), leftover(run.frames[cfg.year]));
for (const [side, p] of food.pulses.entries()) {
  close(p.mass, p.local + p.cross + p.up + p.left + p.out);
  close(sum(food.destinations.map((a) => a[side])), p.local + p.cross);
  close(sum(food.destinations.slice(side ? 0 : 48, side ? 48 : 96).map((a) => a[side])), p.cross);
  assert.equal(p.density.length, 25 * state.p.grid.n);
  assert.ok(p.density.every((v) => v >= 0 && Number.isFinite(v)));
}
close(food.pulses[0].cross, 0.00144774333, 1e-8);
const fast = meals(snapshot(run, { ...cfg, weather: 'swift' }));
assert.ok(fast.pulses[0].cross > food.pulses[0].cross);
for (const p of meals(state, 0).pulses) close(p.local + p.cross, 0);
const empty = meals({ ...state, sites: state.sites.map((s) => ({ ...s, eaten: s.food })) });
assert.ok(empty.pulses.every((p) => p.mass === 0 && !p.density.some(Boolean)));
const last = meals(snapshot(run, { ...cfg, year: 300 }));
close(sum(last.spare), leftover(run.frames[299]));
console.log('Swim geometry, food transport, terminal census and carbon inventories passed.');
