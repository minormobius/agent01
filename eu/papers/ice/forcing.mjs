// Reproduce the paired endpoints, then extract a stencil at Conamara.
// Do not change the frozen draft 0.3 input tables or its solvers.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { evolve } from '../../public/evolution/history.mjs';
import { basin, flow, W, lat, lon } from '../../public/ocean/model.mjs';

const neutral = process.argv.includes('--neutral') || workerData?.neutral;
function pair(row) {
  const fields = basin(row.seed);
  return [0.5, 3.5].map((onset) => {
    const f = evolve({ ...row, onset }).at(-1);
    const arm = onset === 0.5 ? 'early' : 'late';
    assert(Math.abs(f.ice - row[arm + '_ice_km']) < 1e-6);
    assert(Math.abs(f.ocean - row[arm + '_ocean_km']) < 1e-6);
    if (neutral) f.heatDose = 0;
    const w = flow(f, fields, row);
    assert(w.wet);
    assert(lat(40) === 9 && lon(133) === 87);
    const cells = [];
    for (let y = -2; y <= 2; y++)
      for (let x = -2; x <= 2; x++) {
        const k = (40 + y) * W + 133 + x;
        // metres, W/m², m/s. Upper layer is the return flow.
        cells.push([
          f.ice * 1000 - w.roof[k],
          w.heating[k],
          w.melt[k] * 1000 * 334000,
          -w.east[k],
          -w.north[k],
        ]);
      }
    const { id, start, water, bound, metal, radio, viscosity, seed, memory, contrast, grain, burst, mobility } =
      row;
    return {
      id,
      onset,
      ice: f.ice,
      ecc: f.eccentricity,
      flux: w.qRock + w.qTide,
      input: { start, water, bound, metal, radio, viscosity, seed, memory, contrast, grain, burst, mobility },
      cells,
    };
  });
}
if (!isMainThread) parentPort.postMessage(workerData.rows.flatMap(pair));
else {
  const [head, ...lines] = readFileSync(new URL('../../public/paper/thermal.csv', import.meta.url), 'utf8')
    .trim()
    .split('\n');
  const keys = head.split(',');
  const paired = lines
    .map((line) => Object.fromEntries(line.split(',').map((v, i) => [keys[i], +v])))
    .filter((row) => row.early_pass && row.late_pass);
  assert.equal(paired.length, 540);
  const output = (
    await Promise.all(
      Array.from(
        { length: 4 },
        (_, i) =>
          new Promise((resolve, reject) => {
            const worker = new Worker(new URL(import.meta.url), {
              workerData: { neutral, rows: paired.slice(i * 135, (i + 1) * 135) },
            });
            worker.on('message', resolve);
            worker.on('error', reject);
          }),
      ),
    )
  ).flat();
  const json = JSON.stringify(output, (_, v) => (typeof v === 'number' ? Number(v.toPrecision(9)) : v)) + '\n';
  const url = neutral ? 'neutral-forcing.json' : new URL('../../public/ice/forcing.json', import.meta.url);
  if (process.argv.includes('--check')) assert(json === readFileSync(url, 'utf8'));
  else writeFileSync(url, json);
  console.log('Paired ice and ocean endpoints verified', output.length);
}
