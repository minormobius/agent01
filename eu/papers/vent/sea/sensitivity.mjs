import { run } from '../../../public/vent/sea/case.mjs';
import {
  outlets,
  backgrounds,
  defaults,
  geometry,
  water,
  transport,
} from '../../../public/vent/sea/flow/model.mjs';
import { writeFileSync } from 'node:fs';
const sim = run(976),
  sites = outlets(sim, 250),
  data = [];
for (const [name, o, ny] of [
  ['base', {}, 80],
  ['coarse', {}, 40],
  ['fine', {}, 160],
  ['flat', { flat: true }, 80],
  ['fast', { speed: backgrounds[1] }, 80],
  ['across', { angle: 90 }, 80],
  ['reverse', { angle: 180 }, 80],
  ['less mixing', { diffusion: 0.01 }, 80],
  ['more mixing', { diffusion: 0.08 }, 80],
  ['single B04', { source: 19 }, 80],
  ['no lateral forcing', { speed: 0 }, 80],
]) {
  const p = { ...defaults, ...o },
    g = geometry(976, sites, p, ny);
  for (const lift of [true, false]) {
    const f = water(g, p, lift),
      r = transport(g, f, p.diffusion, false);
    const row = {
      name,
      dx: g.dx,
      lift,
      K: p.diffusion,
      angle: p.angle,
      speed: p.speed,
      in_m3s: f.incoming,
      up_m3s: f.up,
      out_m3s: f.outgoing,
      water_error: f.residual,
      dye_error: r.error,
      left6: r.budget[24].left,
      ...r.budget.at(-1),
    };
    data.push(row);
    console.log(name, lift, row.left, row.lifted, row.exited);
  }
}
writeFileSync(
  new URL('../../../public/vent/sea/flow/sensitivity.csv', import.meta.url),
  [Object.keys(data[0]), ...data.map((d) => Object.values(d))].map((row) => row.join(',')).join('\n') + '\n',
);
