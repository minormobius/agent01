import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { GM, R, MASS, interior, meltingPoint } from './public/interior/model.mjs';

function near(actual, expected, absolute) {
  assert(Math.abs(actual - expected) < absolute, `${actual} should equal ${expected} to ${absolute}`);
}
// IAPWS R14-08(2011) computer-program verification point.
near(meltingPoint(138.268e6), 260, 0.0001);
assert.throws(() => meltingPoint(300e6), RangeError);
assert.throws(() => interior({ ice: -1 }), RangeError);
const m = interior();
near(m.moment, 0.3547, 0.0001);
near(m.at(110).pressure, 151, 0.05);
near(m.at(29).temp, 268.5, 0.05);
near(m.at(1560.8).pressure, 5087, 0.1);
assert(interior({ power: 275 }).at(1300).temp > m.at(1300).temp);
assert(interior({ ice: 20 }).flux > m.flux);
assert(interior({ salt: 0 }).at(29).temp > m.at(29).temp);
function check(opts) {
  const model = interior(opts),
    { at, rho, volume, depths } = model;
  near(volume.reduce((s, v, i) => s + v * rho[i], 0) / MASS, 1, 1e-12);
  near(at(0).g, GM / (R * R), 1e-10);
  near(at(0).pressure, 0, 1e-12);
  near(at(0).temp, 100, 1e-8);
  near(at(depths[1]).temp, meltingPoint(at(depths[1]).pressure * 1e6) - opts.salt, 1e-8);
  near(at(R / 1000).g, 0, 1e-12);
  assert(model.icePower > 0);
  const drift = 1e-6;
  for (const d of depths) {
    const above = at(d - drift),
      below = at(d + drift);
    for (const key of ['temp', 'g', 'pressure']) near(above[key], below[key], 0.00005);
  }
  for (let i = 0; i < 4; i++) {
    if (!volume[i]) continue;
    const d = (depths[i] + depths[i + 1]) / 2;
    const a = at(d - 0.001),
      b = at(d + 0.001),
      p = at(d);
    // Finite differences over two metres, away from density jumps.
    near(((b.pressure - a.pressure) * 1e6) / 2, p.g * rho[i], 0.00001);
    assert(p.temp > 0 && p.g > 0 && b.temp >= a.temp);
    if (i === 3) near(a.temp, b.temp, 1e-8);
    if (i === 0 || i === 2) {
      const r = p.radius * 1000,
        inner = model.radii[i + 1];
      const fraction = (r ** 3 - inner ** 3) / (model.radii[i] ** 3 - inner ** 3);
      const power = i === 0 ? opts.power * 1e9 + model.icePower * fraction : opts.power * 1e9 * fraction;
      const k = i === 0 ? 651 / p.temp : 3.5;
      near((4 * Math.PI * r * r * k * (b.temp - a.temp)) / 2 / power, 1, 1e-6);
    }
  }
}
check(m.values);
for (const ice of [10, 45])
  for (const water of [75, 145])
    for (const power of [100, 275])
      for (const core of [0, 10, 600]) for (const salt of [0, 4]) check({ ice, water, power, core, salt });
console.log('Europa interior: 49 mass, pressure and thermal profiles passed.');

// Keep the downloadable reference profile in step with the default model.
const rows = readFileSync(new URL('./public/interior/profile.csv', import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .slice(1);
assert.equal(rows.length, 1563);
for (const row of rows) {
  const [depth, radius, , temp, pressure, g] = row.split(',');
  const p = m.at(+depth);
  near(+radius, p.radius, 1e-6);
  near(+temp, p.temp, 0.000051);
  near(+pressure, p.pressure, 0.0000051);
  near(+g, p.g, 0.00000051);
}
