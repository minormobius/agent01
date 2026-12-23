// The map and the dive must start from exactly the same colonization run.
import { simulate, code } from '../../field/field.mjs';
import { opts } from '../case.mjs';
import library from '../responses.mjs';
import { prepare, plume, flow } from './plumes.mjs';
export const seed = 976;
export function history({ layout, balanced }) {
  return simulate(
    {
      ...opts,
      seed,
      twin: layout !== 'spread',
      distance: layout === 'spread' ? 0 : +layout,
      longTail: true,
      rotate: balanced ? 0 : null,
    },
    true,
    library,
  );
}
export function snapshot(sim, { year, weather, touch }) {
  const p = prepare(sim, year, 48);
  const r = plume(p, { speed: flow[weather], pressure: true, detail: true, touch });
  const sites = sim.R.sites.map((v, i) => ({ ...v, ...sim.frames[year][i], code: code(i) }));
  // The last frame records the census after the last grazing interval.
  const previous = year === sim.frames.length - 1 ? sim.frames[year - 1] : null;
  return { p, r, sites, previous };
}
