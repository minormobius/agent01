// A tracer counts once, on its first approach to any target outlet.
import { geometry, transport } from '../flow/model.mjs';
export function test(pre, field, seed, side = 0, K = 0.03, rad = 10) {
  const { patch, grid } = pre;
  const { nx, ny, dx, n } = grid,
    goal = new Uint8Array(n);
  const from = (a) => (a.i < 48 ? 0 : 1) === side;
  const weight = patch.map((a) => ({ ...a, food: from(a) ? a.food : 0 }));
  if (!weight.some((a) => a.food > 0)) return null;
  for (const a of patch)
    if (!from(a)) {
      const x = (a.x + 300) / dx - 0.5,
        z = (a.z + 100) / dx - 0.5,
        h = rad / dx;
      for (let j = Math.max(0, Math.ceil(z - h)); j <= Math.min(ny - 1, z + h); j++)
        for (let i = Math.max(0, Math.ceil(x - h)); i <= Math.min(nx - 1, x + h); i++)
          if ((x - i) ** 2 + (z - j) ** 2 <= h * h) goal[j * nx + i] = 1;
    }
  const { pulse } = geometry(seed, weight, {}, ny);
  if (pulse.some((v, i) => v > 0 && goal[i])) throw Error('initial overlap');
  const t = transport({ ...grid, pulse }, field, K, false, goal);
  return { ...t.budget.at(-1), err: t.error };
}
