import assert from 'node:assert/strict';
import {
  plate,
  rigidity,
  halfWave,
  fraction,
  columns,
  gravity,
  rhoWater,
  radius,
  elasticOptions,
} from './public/map/flexure.mjs';

const near = (a, b, tol = 1e-8) => assert(Math.abs(a - b) < tol, a + ' vs ' + b);
assert.throws(() => rigidity(-1));
assert.throws(() => plate(53));
assert.throws(() => plate(54)([1], [2]));
near(halfWave(2), 53.15016680395598);
near(halfWave(10) / halfWave(1), 10 ** 0.75);
for (const te of elasticOptions.slice(1)) {
  near(fraction(te, halfWave(te)), 0.5);
  near(fraction(te, 2 * halfWave(te)), 16 / 17);
  near(fraction(te, halfWave(te) / 2), 1 / 17);
}
assert.equal(fraction(0, 50), 1);

// Independent real-space check of the physical load equation, including the poles.
function laplace(field, w) {
  const d = (2 * Math.PI) / w;
  return field.map((v, i) => {
    const j = Math.floor(i / w),
      k = i % w,
      c = Math.sin((j + 0.5) * d);
    const top = j ? (field[i - w] - v) * Math.sin(j * d) : 0;
    const bottom = j + 1 < w / 2 ? (field[i + w] - v) * Math.sin((j + 1) * d) : 0;
    const along = field[j * w + ((k + 1) % w)] + field[j * w + ((k + w - 1) % w)] - 2 * v;
    return (along / (c * c) + (top + bottom) / c) / (radius * d) ** 2;
  });
}
for (const w of [20, 54, 108]) {
  const field = Float64Array.from({ length: (w * w) / 2 }, (_, i) => Math.cos(33 * i) * 6 + Math.sin(i) + 3);
  const solve = plate(w);
  const shift = field.map((_, i) => field[i % w === 0 ? i + w - 1 : i - 1]);
  const [zero, z, stiff] = solve(field, [0, 2, 10]);
  assert.deepEqual(zero, field);
  const [shifted] = solve(shift, [2]);
  const [flat] = solve(
    field.map(() => 83),
    [10],
  );
  const load = laplace(laplace(stiff, w), w);
  let mean = 0,
    power = 0;
  for (let i = 0; i < field.length; i++) {
    near(flat[i], 83);
    near(stiff[i] + (rigidity(10) * load[i]) / (rhoWater * gravity), field[i], 1e-7);
    near(shifted[i], z[i % w === 0 ? i + w - 1 : i - 1]);
    const a = Math.sin(((Math.floor(i / w) + 0.5) * 2 * Math.PI) / w);
    mean += (stiff[i] - field[i]) * a;
    power += (z[i] ** 2 - stiff[i] ** 2) * a;
  }
  near(mean, 0);
  assert(power > 0);
}
// Continuum limit for the real sectoral spherical harmonic sin(colat)^m cos(m lon).
// Its exact Laplacian eigenvalue is -m(m+1)/R².
function error(w, m = 60) {
  const d = (2 * Math.PI) / w;
  const wave = Float64Array.from(
    { length: (w * w) / 2 },
    (_, i) => Math.sin((Math.floor(i / w) + 0.5) * d) ** m * Math.cos(m * (i % w) * d),
  );
  const [z] = plate(w)(wave, [10]);
  const expected = 1 / (1 + (rigidity(10) / (rhoWater * gravity)) * ((m * (m + 1)) / radius ** 2) ** 2);
  return z.reduce((max, v, i) => Math.max(max, Math.abs(v - expected * wave[i])), 0);
}
const coarse = error(270),
  fine = error(540),
  refined = error(1080);
assert(coarse > 3 * fine && fine > 3 * refined && refined < 0.01);
const grid = { freeboard: new Float32Array([83, -83]), roof: [-1, 1], ocean: [99, 101] };
const result = columns(grid, grid.freeboard);
assert.deepEqual([...result.flexBase], [-917, 917]);
near(result.flexOcean[0], 99.083, 1e-5);
assert.deepEqual([...result.change], [0, 0]);
console.log(
  'Load balance, periodicity, conservation, thickness, spherical harmonic refinement',
  coarse,
  fine,
  refined,
);
