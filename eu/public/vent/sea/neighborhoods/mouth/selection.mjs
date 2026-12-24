import { grow, at } from './engine.mjs';
import { founder } from './radial.mjs';

export const horizon = 1095,
  rounds = 9,
  size = 9;
const hex = (x) =>
  Math.round(Math.max(0, Math.min(255, x)))
    .toString(16)
    .padStart(2, '0');
const random = (seed) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
export function evaluate(s, options, genes) {
  const f = at(grow(s, { ...options, days: horizon, mode: 'collar', form: 'evolve', genes }), horizon);
  return {
    genes,
    score: f.dead ? 0 : f.balance * 12.011e-6,
    buds: f.tree?.buds || 0,
    levels: f.tree?.levels || 0,
    height: f.h,
    fork: !!f.tree?.fork,
    bridges: f.tree?.bridges || 0,
  };
}
// With neutral inheritance the same draws drive random parents and survival.
// Only the selection operator changes. Keep order independent of score.
export function* lineage(s, options, seed, method = 'select', parent = null) {
  const neutral = method === 'neutral';
  const rng = random(seed),
    pick = (n) => Math.floor(rng() * n);
  const fresh = () => Array.from({ length: founder.length / 2 }, () => hex(pick(256))).join('');
  let population = Array.from({ length: size }, (_, i) => ({
    ...evaluate(s, options, i === 0 && parent ? parent : fresh()),
    parents: [],
  }));
  function champion(indices) {
    return indices.reduce((a, b) => (population[b].score > population[a].score ? b : a));
  }
  function tournament() {
    const entrants = [pick(size), pick(size), pick(size)];
    return neutral ? entrants[0] : champion(entrants);
  }
  for (let gen = 0; gen < rounds; gen++) {
    const best = champion(population.map((_, i) => i));
    yield { gen, population, best };
    if (gen === rounds - 1) return;
    const draw = pick(size),
      elite = neutral ? draw : best;
    const next = [{ ...population[elite], parents: [elite] }];
    for (let i = 1; i < size; i++) {
      // One immigrant, otherwise two-parent, one-point crossover
      // followed by at least one mutation (small shift or replacement).
      if (method === 'blind' || i === size - 1) {
        next.push({ ...evaluate(s, options, fresh()), parents: [] });
        continue;
      }
      const a = tournament(),
        b = tournament(),
        cut = 2 * (1 + pick(founder.length / 2 - 1));
      const raw = population[a].genes.slice(0, cut) + population[b].genes.slice(cut);
      const force = pick(raw.length / 2);
      const child = raw
        .match(/../g)
        .map((locus, j) => {
          if (j !== force && rng() > 0.11) return locus;
          const n = parseInt(locus, 16),
            change = rng() < 0.22 ? pick(256) : n + pick(101) - 50;
          const mutated = hex(change);
          return mutated === locus ? hex(n + (n > 127 ? -1 : 1)) : mutated;
        })
        .join('');
      next.push({ ...evaluate(s, options, child), parents: a === b ? [a] : [a, b] });
    }
    population = next;
  }
}
