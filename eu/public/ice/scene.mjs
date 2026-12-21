import { fractions, logEtas, evaluate, local, spinWeights, strain } from './mechanics.mjs';
export const laws = ['combined', 'contacts', 'matrix'];
export const modes = ['full', 'noDrag', 'still', 'uniform', 'noTide'];
export const viscosities = [14, 14.25, 14.5, 14.75, 15, 15.25, ...logEtas];
export const inside = (lat, lon) => Math.max(...local(lat, lon).map(Math.abs)) <= 50;
export function select(worlds, params) {
  const q = Object.fromEntries(params);
  const onset = q.onset === '3.5' ? 3.5 : 0.5;
  const world =
    worlds.find((w) => w.id === Number(q.draw) && w.onset === onset) ??
    worlds.find((w) => w.id === 110 && w.onset === onset);
  const p = fractions.includes(+q.pressure) ? fractions.indexOf(+q.pressure) : 1;
  const e = viscosities.includes(+q.eta) ? +q.eta : 14.5;
  return {
    world,
    p,
    e,
    law: laws.includes(q.law) ? q.law : laws[0],
    mode: modes.includes(q.mode) ? q.mode : modes[0],
  };
}
export function parameters({ world, p, e, law, mode }) {
  return { draw: world.id, onset: world.onset, ...world.edits, pressure: fractions[p], eta: e, law, mode };
}
export function scenario(selection) {
  const { world, p, e, law, mode } = selection;
  const result = evaluate(world, p, e, law, mode);
  return { ...result, plates: plates(result) };
}
// The sampled coordinates represent today's block centres. Inverse rigid
// transforms recover a possible earlier position for drawing inherited ridges.
// Limits affect illustration only. Independent blocks do not enforce contacts.
function plates(result) {
  const stencil = spinWeights(result.blocks);
  return result.blocks.map((b, i) => {
    const { dx, dy, distance, rotation } = result.motions[i];
    const factor = Math.min(1, 10 / (distance || 1));
    const turn = (Math.max(-90, Math.min(90, rotation)) * Math.PI) / 180;
    return {
      ...strain(stencil, result.motions, i),
      x: b.x,
      y: b.y,
      dx: dx * factor,
      dy: dy * factor,
      turn,
      a: b.a,
      damage: Math.min(1, distance / 6 + Math.abs(rotation) / 60),
    };
  });
}
