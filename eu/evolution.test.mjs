import assert from 'node:assert/strict';
import { MASS, R } from './public/interior/model.mjs';
import {
  clamp,
  evolve,
  events,
  forcing,
  defaults,
  parseConfig,
  presets,
  span,
} from './public/evolution/history.mjs';
import { templates, relief, column, width, height, latitude, basis } from './public/evolution/terrain.mjs';
function close(a, b, tol) {
  assert.ok(Math.abs(a - b) <= tol, [a, b, tol].join(' / '));
}
assert.deepEqual(parseConfig({ water: '', radio: 'abc', start: NaN }), defaults);
assert.equal(parseConfig({ bound: 400 }).bound, 90);
assert.equal(parseConfig({ onset: -2 }).onset, 0);
assert.throws(() => evolve({}, 0));
const source = (t) => forcing(defaults, MASS, t);
assert.equal(source(500).tides, 0);
close(source(600).tides * 4, source(700).tides, 0.01);
assert.ok(source(0).radio > source(span).radio);
close(source(span).radio / MASS, 3.5e-12, 1e-24);
const V = (r) => (4 * Math.PI * (1000 * r) ** 3) / 3;
const A = {};
for (const [name, c] of Object.entries({
  ...presets,
  dryMetal: { ...defaults, metal: 0, bound: 0, water: 3, start: 600, ecc: 0.016, radio: 2, viscosity: 17 },
  cold: { ...defaults, water: 8.5, start: 180, bound: 90, radio: 0.25, ecc: 0 },
  warm: { ...defaults, water: 8.5, start: 600, metal: 12, radio: 2, ecc: 0.016, viscosity: 22, bound: 0 },
  early: { ...defaults, water: 8.1, bound: 20 },
  delayed: { ...defaults, water: 8.1, bound: 20, onset: 3.5 },
})) {
  const a = (A[name] = evolve(c));
  assert.equal(a.length, span + 1);
  let prev = a[0];
  for (const s of a) {
    assert.ok(Object.values(s).every((v) => typeof v === 'boolean' || Number.isFinite(v)));
    close(s.ice + s.ocean + s.rockRadius, R / 1000, 1e-9);
    close(s.locked + s.water, c.water, 1e-11);
    close(
      (V(s.core) * 7000 +
        (V(s.rockRadius) - V(s.core)) * s.rockDensity +
        (V(R / 1000) - V(s.rockRadius)) * 1000) /
        MASS,
      1,
      1e-12,
    );
    assert.ok(s.rockDensity > 2900 && s.rockDensity < 5000);
    assert.ok(
      s.core >= prev.core &&
        s.locked <= prev.locked &&
        s.stirDose >= prev.stirDose &&
        s.heatDose >= prev.heatDose,
    );
    assert.ok(s.base >= 100 && s.base <= 268 && s.ice > 0 && s.ocean >= 0 && s.core < s.rockRadius);
    if (s.ocean > 0) close(s.base, 268, 1e-10);
    assert.ok(s.flow === (s.ocean > 0 && s.darcy > 4 * Math.PI ** 2));
    assert.ok(Math.abs(s.imbalance) < 1e-8);
    prev = s;
  }
  if (Object.hasOwn(presets, name)) {
    const refined = evolve(c, 0.5);
    for (const k of ['core', 'ocean', 'ice', 'temperature']) close(a.at(-1)[k], refined.at(-1)[k], 0.05);
    assert.deepEqual(
      events(a).map((e) => e.id),
      events(refined).map((e) => e.id),
    );
  }
}
assert.ok(!A.quiet.some((s) => s.ocean > 0));
assert.ok(A.active.at(-1).core > 400 && A.active.at(-1).nu > 1 && A.active.at(-1).flow);
assert.equal(A.dryMetal.at(-1).core, 0);
assert.equal(A.reference.at(-1).core, 0);
assert.equal(events(A.active).length, 6);
for (const scenario of [A.early, A.delayed]) {
  const s = scenario.at(-1);
  assert.ok(Math.abs(s.ice - 29) < 10 && Math.abs(s.moment - 0.3547) < 0.0024);
}
const first = (a) => events(a).find((e) => e.id === 'ocean').time;
assert.ok(first(A.delayed) - first(A.early) > 1200);
const ref = A.reference.at(-1),
  open = evolve({ perm: -8 }).at(-1);
assert.equal(ref.temperature, open.temperature);
assert.ok(!ref.flow && open.flow);
assert.equal(clamp(-0.1), 0);
const fields = templates(1610);
assert.deepEqual(fields, templates(1610));
assert.notDeepEqual(fields[0], templates(1611)[0]);
for (const t of [-0.79, 0, 0.41]) {
  const sample = (lon) => basis(Math.cos(t) * Math.cos(lon), Math.cos(t) * Math.sin(lon), Math.sin(t), 1610);
  const other = sample(-Math.PI);
  sample(Math.PI).forEach((v, i) => close(v, other[i], 1e-12));
}
for (const frame of [ref, A.active.at(-1), A.quiet.at(-1), A.active.find((s) => s.ocean > 0)]) {
  const grid = relief(fields, frame);
  let weights = 0,
    meanGap = 0,
    meanDepth = 0;
  for (let y = 0; y < height; y++) {
    const w = Math.cos((latitude(y) * Math.PI) / 180);
    for (let x = 0; x < width; x++) {
      const c = column(frame, grid, y * width + x);
      assert.ok(c.gap >= 0.299999 * frame.ocean && c.ice >= 0.599999 * frame.ice);
      meanGap += w * c.gap;
      meanDepth += w * c.depth;
      weights += w;
    }
  }
  close(meanGap / weights, frame.ocean, 1e-7);
  close(meanDepth / weights, frame.ice + frame.ocean, 1e-7);
}
console.log('Evolution ✓ budgets, phases, forcing, refinement, motion and two synthetic interfaces');

const interrupted = evolve({}, 1, { stopMyr: 4000 });
assert.equal(interrupted[4000].ocean, A.reference[4000].ocean);
assert.equal(interrupted[4000].heatDose, A.reference[4000].heatDose);
assert.equal(interrupted.at(-1).heatDose, interrupted[4000].heatDose);
assert.equal(interrupted.at(-1).tides, 0);
assert.equal(interrupted.at(-1).radio, ref.radio);
assert(interrupted.at(-1).ice > ref.ice);
assert(evolve({}, 1, { stopMyr: 4000, lossAfterStop: 2 }).at(-1).ice > interrupted.at(-1).ice);
const warmDraw = { start: 490, water: 6.8, bound: 15, radio: 2, viscosity: 20.5 };
const lower = evolve(warmDraw, 1, { solidus: 1550 });
assert(lower.some((s) => s.melt > 0));
for (const run of [interrupted, lower]) assert(run.every((s) => Math.abs(s.imbalance) < 1e-8));
assert.throws(() => evolve({}, 1, { stopMyr: 150.5 }));
assert.throws(() => evolve({}, 1, { lossAfterStop: -1 }));
