// All arms in this paired experiment have the same arclength and flow at a given
// band. Multiply by the current number of parallel bores when summing power.
import { createWall, wallBand } from '../engine.mjs';
import { L } from '../../../../descent/builders/network.mjs';

export const groups = [
  ['standard', 'wide', 'late', 'later', 'sham'],
  ['draft', 'wideDraft', 'lateDraft', 'laterDraft', 'shamDraft'],
  ['freshDraft', 'freshWideDraft', 'lateFresh', 'laterFresh', 'shamFresh'],
];
export const cases = {};
for (const [mode, keys] of groups.entries()) {
  const water = { alpha: mode === 0 ? 0 : 0.00015, renew: mode === 2 ? 0.1 : 0 };
  const thick = { ...water, radius: 5 };
  const lagged = { ...thick, lag: 150 };
  const variants = [
    water,
    thick,
    lagged,
    { ...thick, lag: 300 },
    { ...lagged, resistance: Math.log(4.5 / 2.5) / Math.log(5 / 2.5) },
  ];
  keys.forEach((key, j) => {
    cases[key] = variants[j];
  });
}
export const bath = 4;
export const ageBoundary = 150;
export const collar = 9;

// Hold geometry, carbon supply and flow fixed. Find the first inlet on
// the cold side where gross fixation pays local living-skin upkeep.
function threshold(wall, supply, j) {
  const trial = (t) => wallBand(wall, supply, j, t);
  let lo = bath,
    hi = lo,
    band;
  while (hi < 199) {
    hi += 5;
    band = trial(hi);
    if (band.fixed > band.cost) break;
    lo = hi;
  }
  if (hi === lo) return null;
  for (let k = 0; k < 30; k++) {
    const mid = (hi + lo) / 2;
    band = trial(mid);
    if (band.fixed > band.cost) hi = mid;
    else lo = mid;
  }
  const { b } = trial(hi);
  return { skin: b.T - bath, pickup: b.collect - bath, fluid: hi - bath };
}
export function profile(r) {
  const material = cases[r.test];
  const wall = createWall(r.strain, material);
  const supply = {
    count: r.path / L,
    split: r.split,
    to: r.path - (material.lag ?? 0),
    areaBands: r.areaBands,
    coldKg: r.coldKg,
    each: r.each,
    imported: r.imported,
    n: r.n,
    dead: false,
  };
  const breaks = new Map(),
    bands = [];
  let inlet = r.inlet_C,
    heat = 0,
    work = 0,
    oldHeat = 0,
    oldWork = 0;
  for (let j = 0; j < supply.count; j++) {
    const { b, paths, fixed, cost } = wallBand(wall, supply, j, inlet);
    const key = paths + '/' + b.R;
    if (!breaks.has(key)) breaks.set(key, threshold(wall, supply, j));
    const end = (j + 1) * L;
    // Use the same anatomical cutoff for *every* treatment, including
    // the reference. Comparing only the thick bands would bias the sample.
    const old = j * L >= collar && end <= r.path - ageBoundary;
    const n = paths * r.n,
      q = b.power * n,
      w = b.work * n;
    heat += q;
    work += w;
    if (old) {
      oldHeat += q;
      oldWork += w;
    }
    bands.push({
      start: j * L,
      end,
      old,
      n,
      heat: q,
      work: w,
      profit: fixed - cost,
      upkeep: (cost * n * 0.48) / 86400,
      fluid: inlet - bath,
      skin: b.T - bath,
      pickup: b.collect - bath,
      thickness: b.R - b.r,
      minimum: breaks.get(key),
    });
    inlet = b.out;
  }
  return { bands, heat, work, oldHeat, oldWork, exit: inlet };
}
// This generated table contains numeric fields and comma-free identifiers.
export function parse(text) {
  const [keys, ...rows] = text
    .trim()
    .split(/\r?\n/)
    .map((r) => r.split(','));
  return rows.map((row) =>
    Object.fromEntries(
      keys.map((key, i) => [key, row[i] !== '' && Number.isFinite(+row[i]) ? +row[i] : row[i]]),
    ),
  );
}
