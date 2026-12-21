// Reproducible paired experiments, independent of CPU count or scheduling.
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { evolve } from '../../public/evolution/history.mjs';
import { R } from '../../public/interior/model.mjs';
import { oceanPair } from './paired-flow.mjs';

const seed = 0x4555524f,
  draws = 4096,
  sample = 128,
  stop = 4000;
function design(n) {
  let x = seed;
  const uniform = () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 2 ** 32;
  };
  function pick(lo, hi, step = 1) {
    const levels = 1 + Math.round((hi - lo) / step);
    return +(lo + step * Math.floor(uniform() * levels)).toFixed(4);
  }
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    start: pick(180, 500, 10),
    water: pick(5, 8.5, 0.1),
    bound: pick(10, 80, 5),
    metal: pick(2, 10, 0.5),
    radio: pick(0.5, 2, 0.05),
    viscosity: pick(17, 22, 0.25),
    seed: pick(0, 999999),
    memory: pick(10, 150, 5),
    contrast: pick(0.5, 1, 0.05),
    grain: pick(20, 100, 5),
    burst: pick(1, 6, 0.5),
    mobility: pick(0.5, 1.5, 0.1),
  }));
}
const metrics = (f) => {
  const s = f.at(-1);
  const first = (fn) => f.find(fn)?.time ?? '';
  const wet = f.filter((v) => v.ocean >= 1);
  const molten = wet.filter((v) => v.melt > 0);
  const peak = Math.max(...f.map((v) => v.melt));
  return {
    pass: +(s.ocean > 0 && s.ice >= 19 && s.ice <= 39 && Math.abs(s.moment - 0.3547) <= 0.0024),
    ice_km: s.ice,
    ocean_km: s.ocean,
    inertia: s.moment,
    core_km: s.core,
    temperature_K: s.temperature,
    first1_Myr: wet[0]?.time ?? '',
    first50_Myr: first((v) => v.ocean >= 50),
    wet_Myr: wet.length,
    first_melt_Myr: first((v) => v.melt > 0),
    peak_melt: peak,
    wet_melt_Myr: molten.length,
    final_melt: s.melt,
    convective_Myr: f.filter((v) => v.nu > 1).length,
    max_residual: Math.max(...f.map((v) => Math.abs(v.imbalance))),
  };
};
function branch(row, prefix) {
  return Object.fromEntries(Object.entries(row).map(([key, v]) => [prefix + '_' + key, v]));
}
function thermal(c) {
  const early = evolve({ ...c, onset: 0.5 }),
    late = evolve({ ...c, onset: 3.5 }),
    interrupted = evolve({ ...c, onset: 0.5 }, 1, { stopMyr: stop });
  const before = early[stop],
    post = interrupted.slice(stop),
    after = post.at(-1);
  assert.equal(before.ocean, post[0].ocean);
  assert.equal(after.tides, 0);
  // Power ratio for a hypothetical all-ice shell with a base at 268 K.
  const b = 1000 * before.rockRadius;
  const support = ((before.rockFlux / 1000) * b * (R - b)) / (651 * R * Math.log(268 / 100));
  const liquid = (s) => (s.rockRadius + s.ocean) ** 3 - s.rockRadius ** 3;
  const volume = liquid(before);
  const fraction = (s) => (volume ? liquid(s) / volume : '');
  return {
    ...c,
    ...branch(metrics(early), 'early'),
    ...branch(metrics(late), 'late'),
    at_cut_ocean_km: before.ocean,
    at_cut_ice_km: before.ice,
    rock_support: support,
    cut_ocean_km: after.ocean,
    cut_ice_km: after.ice,
    cut_delta_ice_km: after.ice - early.at(-1).ice,
    cut_100_fraction: fraction(post[100]),
    cut_500_fraction: fraction(after),
    cut_first_frozen_Myr: volume ? (post.find((s) => s.ocean === 0)?.time ?? '') : '',
    cut_final_melt: after.melt,
    cut_max_residual: Math.max(...post.map((s) => Math.abs(s.imbalance))),
  };
}
function csv(rows) {
  const keys = Object.keys(rows[0]);
  const fmt = (v) => (typeof v === 'number' ? +v.toPrecision(11) : v);
  return [keys.join(','), ...rows.map((row) => keys.map((k) => fmt(row[k])).join(',')), ''].join('\n');
}
async function run(jobs, mode) {
  const count = Math.min(
    jobs.length,
    Math.max(1, Math.min(+process.env.WORKERS || 4, availableParallelism())),
  );
  const results = [];
  let next = 0,
    finished = 0;
  const start = Date.now();
  await Promise.all(
    Array.from(
      { length: count },
      () =>
        new Promise((resolve, reject) => {
          const worker = new Worker(new URL(import.meta.url), { workerData: mode });
          const send = () => {
            if (next < jobs.length) worker.postMessage({ index: next, row: jobs[next++] });
            else worker.postMessage(null);
          };
          worker.on('error', reject);
          worker.on('exit', (code) => (code === 0 ? resolve() : reject(Error('Worker exited ' + code))));
          worker.on('message', ({ index, result }) => {
            results[index] = result;
            if (++finished % (mode === 'thermal' ? 256 : 8) === 0)
              console.log(mode, finished, 'of', jobs.length, ((Date.now() - start) / 1000).toFixed(1) + 's');
            send();
          });
          send();
        }),
    ),
  );
  return results;
}
if (!isMainThread) {
  parentPort.on('message', (job) => {
    if (!job) return parentPort.close();
    const { index, row } = job;
    parentPort.postMessage({
      index,
      result: workerData === 'thermal' ? thermal(row) : oceanPair(row, workerData),
    });
  });
} else {
  const check = process.argv.includes('--check');
  const save = (name, rows) => {
    const path = new URL(name, import.meta.url),
      data = csv(rows);
    if (check) assert.ok(data === readFileSync(path, 'utf8'), 'Rebuild ' + name);
    else writeFileSync(path, data);
  };
  const designRows = design(draws);
  let rows;
  if (process.argv.includes('--flow-only')) {
    const [keys, ...data] = readFileSync(new URL('thermal.csv', import.meta.url), 'utf8')
      .trim()
      .split('\n');
    rows = data.map((line) => Object.fromEntries(line.split(',').map((v, i) => [keys.split(',')[i], +v])));
  } else {
    rows = await run(designRows, 'thermal');
    save('thermal.csv', rows);
  }
  const paired = rows.filter((r) => r.early_pass && r.late_pass);
  console.log('Paired pass', paired.length);
  if (!process.argv.includes('--thermal-only')) {
    assert(paired.length >= sample);
    const jobs = paired.slice(0, sample).map((r) => designRows[r.id - 1]);
    if (!process.argv.includes('--neutral-only')) save('circulation.csv', (await run(jobs, 'flow')).flat());
    save('neutral.csv', (await run(jobs, 'neutral')).flat());
  }
}
