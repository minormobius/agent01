// Unit release per side, scaled back to g C after transport. The two tags
// distinguish crossing the gap from recapture on the source side.
import { geometry, transport } from '../../flow/model.mjs';
import { seed } from '../snapshot.mjs';
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
export function meals({ p, r, sites, previous }, litres = 1) {
  const { nx, ny, n, dx, volume } = p.grid;
  const spare = (previous ?? sites).map((s) => Math.max(0, s.food - s.eaten) / 365);
  const rate = new Float64Array(n),
    shoals = sites.map((s) => {
      const cells = [];
      if (!s.shoal) return cells;
      // Spread each grazer group over a 4 m Gaussian, truncated at 3 sigma.
      const x = (s.x + 300) / dx - 0.5,
        z = (s.z + 100) / dx - 0.5,
        R = 12 / dx;
      let norm = 0;
      for (let j = Math.max(0, Math.ceil(z - R)); j <= Math.min(ny - 1, z + R); j++)
        for (let i = Math.max(0, Math.ceil(x - R)); i <= Math.min(nx - 1, x + R); i++) {
          const rr = ((x - i) ** 2 + (z - j) ** 2) * dx * dx;
          if (rr > 144) continue;
          const w = Math.exp(-rr / 32);
          norm += w;
          cells.push([i + j * nx, w]);
        }
      for (const c of cells) {
        const id = c[0];
        c[1] = ((c[1] / norm) * s.shoal * litres) / (3.6e6 * volume[id]);
        rate[id] += c[1];
      }
      return cells;
    });
  const destinations = sites.map(() => [0, 0]);
  const pulses = [0, 1].map((side) => {
    const src = p.patch.map((a) => ({ ...a, food: +(a.i >= 48) === side ? spare[a.i] : 0 }));
    const mass = sum(src.map((a) => a.food));
    const density = new Float32Array(n * 25);
    if (mass <= 0) return { mass, density, local: 0, cross: 0, up: 0, out: 0, left: 0 };
    const { pulse } = geometry(seed, src, {}, ny);
    const taken = new Float64Array(n);
    const t = transport({ ...p.grid, pulse }, r.field, 0.03, true, null, { taken, rate });
    const b = t.budget.at(-1);
    for (let h = 0; h <= 24; h++)
      for (let i = 0; i < n; i++) density[h * n + i] = mass * t.history[h * 4 * n + i];
    let local = 0,
      cross = 0;
    for (const [j, cells] of shoals.entries()) {
      let grams = 0;
      for (const [id, w] of cells) if (rate[id]) grams += (mass * taken[id] * w) / rate[id];
      destinations[j][side] = grams;
      if (+(j >= 48) === side) local += grams;
      else cross += grams;
    }
    const up = b.lifted * mass,
      out = b.exited * mass,
      left = b.left * mass;
    if (!(Math.abs(local + cross + up + out + left - mass) < 1e-7)) throw Error('Food inventory');
    return { mass, local, cross, up, out, left, density };
  });
  return { destinations, pulses, litres, spare };
}
