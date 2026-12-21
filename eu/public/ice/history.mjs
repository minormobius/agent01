// The atlas, ice lab and walk use the same archived parent. Keep the global
// relief seed distinct from the metre-scale walker's "seed" query parameter.
import { evolve, parseConfig } from '../evolution/history.mjs';
import { basin, flow, W } from '../ocean/model.mjs';
import { select } from './scene.mjs';

export const editable = ['start', 'water', 'bound', 'radio'];
export function historyWorld(worlds, q) {
  return customize(select(worlds, new URLSearchParams(q)).world, q);
}
function customize(base, q) {
  const edits = {};
  for (const key of editable) {
    if (q[key] == null || String(q[key]).trim() === '' || !Number.isFinite(+q[key])) continue;
    const value = parseConfig({ [key]: q[key] })[key];
    if (value !== base.input[key]) edits[key] = value;
  }
  const seed = +q.reliefSeed;
  if (
    String(q.reliefSeed ?? '').trim() &&
    Number.isInteger(seed) &&
    seed >= 0 &&
    seed < 1e6 &&
    seed !== base.input.seed
  )
    edits.reliefSeed = seed;
  if (!Object.keys(edits).length) return base;
  const { reliefSeed = base.input.seed, ...thermal } = edits;
  // Never mix a customized planet with archived Conamara cells.
  return { id: base.id, onset: base.onset, input: { ...base.input, ...thermal, seed: reliefSeed }, edits };
}
export function worldParams(world) {
  return { draw: world.id, onset: world.onset, ...world.edits };
}

// Match papers/ice/forcing.mjs using the new endpoint and the same 5x5
// ocean stencil. The return flow beneath the ice opposes the bed velocity.
export function customForcing(world, end, fields) {
  if (!world.edits) return world;
  const w = flow(end, fields, world.input);
  if (!w.wet) throw new RangeError('Floating ice needs at least 1 km of ocean today.');
  const cells = [];
  for (let j = 38; j <= 42; j++)
    for (let i = 131; i <= 135; i++) {
      const k = j * W + i;
      cells.push([
        end.ice * 1000 - w.roof[k],
        w.heating[k],
        w.melt[k] * 1000 * 334000,
        -w.east[k],
        -w.north[k],
      ]);
    }
  return { ...world, ice: end.ice, ecc: end.eccentricity, flux: w.qRock + w.qTide, cells };
}

// The map already has the ocean in its worker. Linked experiments rebuild
// only when the parent, onset or edits change, not for every ice control.
export function selectHistory(worlds, params, previous) {
  const selection = select(worlds, params);
  const world = customize(selection.world, Object.fromEntries(params));
  if (world.edits) {
    if (previous && JSON.stringify(worldParams(previous)) === JSON.stringify(worldParams(world))) {
      selection.world = previous;
    } else {
      const end = evolve({ ...world.input, onset: world.onset }).at(-1);
      selection.world = customForcing(world, end, basin(world.input.seed));
    }
  }
  return selection;
}
