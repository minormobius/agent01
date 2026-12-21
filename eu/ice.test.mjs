import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {
  population,
  field,
  simulate,
  metrics,
  response,
  contact,
  stress,
  spin,
  spinWeights,
  strain,
  directions,
  count,
  coords,
  local,
  turn,
} from './public/ice/mechanics.mjs';
import { scenario, select, parameters, inside } from './public/ice/scene.mjs';
import { terrain } from './public/surface/world.mjs';
const json = (k) => JSON.parse(readFileSync(new URL('./public/ice/' + k + '.json', import.meta.url)));
const worlds = json('forcing'),
  report = json('results');
const close = (a, b, e = 1e-7) => assert(Math.abs(a - b) <= e, a + ' versus ' + b);
assert.equal(worlds.length, 1080);
assert.equal(new Set(worlds.map((w) => w.id)).size, 540);
for (const [i, w] of worlds.entries()) {
  assert.equal(w.onset, i % 2 ? 3.5 : 0.5);
  assert.equal(w.id, worlds[i - (i % 2)].id);
  assert.equal(w.cells.length, 25);
  assert(w.cells.every((c) => c.length === 5 && c[0] > 0 && c.every(Number.isFinite)));
  assert.equal(w.ecc, 0.0094);
}
const blocks = population(),
  stencil = spinWeights(blocks);
assert.equal(blocks.length, count);
for (const b of blocks) {
  const p = coords(b.x, b.y);
  assert(inside(...p));
  const [x, y] = local(...p);
  close(x, b.x);
  close(y, b.y);
}
const u = stress(9, 87, 0.123);
assert(Math.hypot(...u) > 1e4);
stress(9, 87, 0.123 + Math.PI).forEach((v, i) => close(v, -u[i]));
stress(9, 87, 1, 0).forEach((v) => close(v, 0));
// Independent midpoint quadrature for signed yield, including opening discontinuities.
for (const b of blocks.slice(0, 4))
  for (const f of [0.03, 0.12, 0.5, 1]) {
    const a = contact(b, f),
      binned = contact(b, f, 131072);
    for (const k of ['net', 'couple', 'peak']) close(a[k], binned[k], 3);
    close(contact({ ...b, p1: b.p2 }, f).net, 0);
    assert.deepEqual(contact(b, f, 0, 0), { net: 0, couple: 0, peak: 0 });
  }
for (const rate of [0, 0.02, -0.07]) {
  // Translation and a symmetric strain tensor should contribute no rotation.
  const v = blocks.map(({ x, y }) => ({
    dx: 7 + 0.1 * x + (0.04 - rate) * y,
    dy: -3 + 0.2 * y + (0.04 + rate) * x,
  }));
  v.forEach((_, i) => {
    close(spin(stencil, v, i), (rate * 180) / Math.PI);
    const { shear, extension, axis } = strain(stencil, v, i);
    close(shear, Math.hypot(-0.1, 0.08));
    close(extension, (0.3 + shear) / 2);
    close(axis, Math.atan2(0.08, -0.1) / 2);
  });
}
const flow = directions(
  [
    { x: 40, y: 0 },
    { x: 0, y: 20 },
  ],
  [
    { dx: -2, dy: 0, distance: 2 },
    { dx: 1, dy: 0, distance: 1 },
  ],
);
assert.deepEqual(flow, { margin: 1, center: 1, inward: 1, clockwise: 1 });
const flat = { ice: 25, cells: Array.from({ length: 25 }, () => [25000, 0, 0, 0, 0]) };
const idle = simulate(blocks, response(flat, blocks), 0, 14, 'noTide');
assert(idle.every((v) => v.distance === 0 && v.rotation === 0));
assert.equal(metrics(idle).moved, 0);
flat.cells[12] = [25000, 0.001, 0.002, 0.003, 0.004];
const g = field(flat)[4],
  noDrag = field(flat, 'noDrag')[4];
assert(g.h < field(flat, 'still')[4].h && field(flat, 'still')[4].h < field(flat, 'uniform')[4].h);
close(g.tx - noDrag.tx, 1000 * 0.0025 * 0.005 * 0.003, 1e-11);
close(g.ty - noDrag.ty, 1000 * 0.0025 * 0.005 * 0.004, 1e-11);
assert(g.T > field(flat, 'uniform')[4].T);
const summary = report.summary;
for (const [key, n] of Object.entries({
  full: 2,
  weaker: 69,
  contacts: 0,
  matrix: 0,
  softContacts: 0,
  softMatrix: 0,
  noTide: 0,
  soft_noTide: 0,
  strict: 0,
  soft_strict: 3,
})) {
  assert.equal(summary[key].joint, n);
}
assert.deepEqual(summary.refine, summary.full);
assert.deepEqual(summary.noDrag, summary.full);
assert.deepEqual(summary.soft_noDrag, summary.weaker);
assert.equal(summary.still.sameAsFull + summary.soft_still.sameAsFull, 37);
assert.equal(report.scatter.length, 7583);
const matches = [...report.candidates, ...report.extension];
assert.equal(matches.length, 71);
assert.equal(new Set(matches.map((d) => d.id)).size, 34);
assert.equal(new Set(matches.map((d) => d.id + '/' + d.onset)).size, 42);
assert.equal(new Set(matches.map((d) => d.id + '/' + d.p + '/' + d.e)).size, 71);
assert.equal(matches.filter((d) => !d.extreme).length, 9);
assert.equal(matches.filter((d) => d.clockwise > 0 && d.inward > 0).length, 14);
const withPattern = [],
  wider = [];
for (const d of matches) {
  const w = worlds.find((w) => w.id === d.id && w.onset === d.onset);
  const motion = turn(stencil, simulate(blocks, response(w, blocks), d.p, d.e), 'combined');
  const m = metrics(motion);
  assert(m.pass);
  for (const [k, v] of Object.entries({ ...m, ...directions(blocks, motion) })) {
    if (typeof v === 'boolean') assert.equal(v, d[k]);
    else close(v, d[k]);
  }
  if (!m.extreme) {
    if (d.clockwise > 0 && d.inward > 0) withPattern.push(d.id);
    const large = directions(blocks, motion, 30, 40);
    if (large.inward > 0 && large.clockwise > 0) wider.push(d.id);
  }
}
assert.deepEqual(withPattern, [1513, 3928]);
assert.deepEqual(wider, [3928]);
const demo = select(worlds, new URLSearchParams()),
  sample = scenario(demo);
assert.equal(sample.metrics.rotated, 99);
assert.equal(sample.metrics.moved, 114);
const other = select(worlds, new URLSearchParams('draw=1513&onset=3.5&eta=15&pressure=0.06'));
assert.deepEqual(select(worlds, new URLSearchParams(parameters(other))), other);
const origin = [9, 85.5];
const ground = (run) => terrain(origin, null, 1, 'shear', run.plates).ground;
const at = ground(sample),
  alt = ground(scenario(other));
assert.equal(at(0, 0), ground(sample)(0, 0));
assert(Math.abs(at(0, 0) - alt(0, 0)) > 0.01);
assert(!inside(0, 0));
assert(
  scenario({ ...other, e: 14 }).plates.every(
    (b) => Math.hypot(b.dx, b.dy) <= 10 + 1e-7 && Math.abs(b.turn) <= Math.PI / 2,
  ),
);
console.log('Ice physics, paired histories, spatial checks and surface scenarios passed.');
