// Finite, forced jets, resolved before the terrace model's first half-metre step.
// SI here, except temperatures in °C and powers in W.
import { rise, radius, join, flow } from '../plumes.mjs';
import { bore, outer } from './engine.mjs';
const { PI, sin, cos, max, min, sqrt } = Math;
const buoyancy = (1.315 * 0.00015) / (1030 * 4000);
export function center(s, j) {
  const angle = (2 * PI * j) / s.count,
    r = s.radius + outer;
  return [cos(angle) * r, sin(angle) * r];
}
export function jets(s, f, weather, { step = 0.001, above = 0.35, touch = 1 } = {}) {
  const lid = f.h * 0.001 + above,
    events = [],
    paths = [],
    probes = [];
  let entrained = 0,
    active = [],
    emitted = false;
  function emit(x, y, z, r, q, power, id) {
    if (!q) return;
    const Q = q / 1030000;
    active.push({
      x: x * 0.001,
      z: z * 0.001,
      y,
      Q,
      M: (Q * Q) / (PI * (r * 0.001) ** 2),
      B: power * buoyancy,
      ids: [id],
      pure: false,
    });
  }
  emit(0, 0, 0, f.aperture, f.bypass, f.direct, -1);
  let y = 0;
  const top = f.h * 0.001;
  while (y < lid - 1e-10) {
    if (!emitted && y >= top - 1e-10) {
      const branches = f.tree?.fork ? 2 : 1;
      for (let i = 0; i < f.n * branches; i++) {
        const [x, z] = f.tree ? [f.tree.tips[i][0], f.tree.tips[i][2]] : center(s, i);
        emit(x, top, z, bore / sqrt(branches), f.each / branches, f.exhaust / (f.n * branches), i);
      }
      emitted = true;
    }
    // Merge only above the flues. Wall heat enters the surrounding bath,
    // separately from the two kinds of exhaust tracked in these jets.
    if (touch && active.length > 1) active = join(active, touch, events, y);
    const stop = min(lid, y + step, emitted ? lid : top);
    const h = stop - y;
    for (const p of active) {
      let left = h,
        dt = 0;
      const q = p.Q;
      // Limit fractional changes in volume flux and momentum near slow exits.
      while (left > 1e-12) {
        const dz = min(left, (0.12 * p.M * p.M) / max(1e-32, p.B * p.Q), (0.12 * p.Q) / sqrt(p.M));
        dt += rise(p, dz);
        left -= dz;
      }
      entrained += p.Q - q;
      const x = p.x;
      p.x += flow[weather] * dt;
      const temp = 4 + p.B / (buoyancy * 1030 * 4000 * p.Q);
      paths.push([x, y, p.z, p.x, stop, p.z, radius(p), p.ids.length, p.Q, p.ids[0], temp, p.M / p.Q]);
    }
    if (stop >= top)
      probes.push({ height: stop - top, flow: active.reduce((v, p) => v + p.Q, 0), count: active.length });
    y = stop;
  }
  const volume = active.reduce((v, p) => v + p.Q, 0),
    watts = active.reduce((v, p) => v + p.B / buoyancy, 0);
  if (!(
    Math.abs(volume - entrained - f.q / 1030000) < 1e-10 && Math.abs(watts + f.transfer - f.input) < 1e-6
  ))
    throw Error('Plume inventory');
  return {
    events,
    paths,
    probes,
    volume,
    entrained,
    watts,
    temperature: 4 + watts / (volume * 1030 * 4000),
    count: active.length,
  };
}
