import { simulate, code, height, names } from '../../field/field.mjs';
import { opts } from '../case.mjs';
import library from '../responses.mjs';
import { prepare, plume, flow } from './plumes.mjs';
import { transport } from '../flow/model.mjs';
import { test } from './dye.mjs';

const seed = 976;
const sum = (xs, f) => xs.reduce((n, a) => n + f(a), 0);
let key = '',
  geo = '',
  s;
function terrain(s, twin) {
  return [0, 1].map((side) => {
    const sites = s.R.sites.slice(48 * side, 48 * (side + 1));
    const loc = s.R.centers?.[side];
    const x = twin ? loc.x : side ? 150 : -150,
      z = twin ? loc.z : 0;
    const span = twin ? (side ? 91 : 109) : 316;
    const w = 880,
      h = 572,
      step = span / w;
    const dem = new Float32Array(w * h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        dem[i + j * w] = height(x + (i - w / 2) * step, z + (j - h / 2) * step, seed);
    const xs = sites.map((v) => v.x),
      zs = sites.map((v) => v.z);
    if (xs.some((a) => Math.abs(a - x) > span / 2) || zs.some((a) => Math.abs(a - z) > span * 0.325))
      throw Error('Outlets outside view');
    return { x, z, span, w, h, dem };
  });
}
self.onmessage = ({ data: cfg }) => {
  try {
    const { layout, year, balanced, weather, touch, seq } = cfg;
    const twin = layout !== 'spread',
      distance = twin ? +layout : 0;
    const newKey = layout + ':' + balanced;
    if (key !== newKey) {
      s = simulate(
        { ...opts, seed, twin, distance, longTail: true, rotate: balanced ? 0 : null },
        true,
        library,
      );
      key = newKey;
    }
    const views = geo === layout ? null : terrain(s, twin);
    geo = layout;
    const p = prepare(s, year, 48),
      r = plume(p, { speed: flow[weather], pressure: true, detail: true, touch });
    const { nx, ny, dx } = p.grid,
      { U, V } = r.field;
    const all = transport(p.grid, r.field, 0.03, false).budget.at(-1);
    const sites = s.R.sites.map((v, i) => ({ ...v, ...s.frames[year][i], code: code(i) }));
    const groups = [0, 1].map((side) => {
      const own = (a) => side === +(a >= 48);
      const m = sites.filter((a) => own(a.i));
      const q = r.lids.filter((a) => a.ids.some(own));
      const arrivals = s.births.filter((a) => a.y <= year && a.parent >= 0 && own(a.i) && !own(a.parent));
      const downstream = twin ? test(p, r.field, seed, side) : null;
      return {
        heat: sum(m, (v) => v.W) / 1000,
        carbon: sum(m, (v) => v.food) / 1000,
        herd: sum(m, (v) => v.shoal),
        residents: names.map((n, k) => m.filter((v) => v.strain === k).length),
        migrants: m.filter((v) => v.root >= 0 && !own(v.root)).length,
        cover: m.filter((v) => v.strain >= 0).length,
        first: arrivals[0]?.y,
        arrivals: arrivals.length,
        plumes: q.length,
        entrained: sum(q, (v) => v.q),
        dye: downstream?.arrived ?? null,
      };
    });
    const gap = Math.min(
      ...sites.slice(0, 48).flatMap((a) => sites.slice(48).map((b) => Math.hypot(a.x - b.x, a.z - b.z))),
    );
    const { profiles, events, lids, stats } = r;
    const hist = s.frames.map((row) => {
      const bins = [0, 0, 0, 0, 0, 0];
      for (const a of row.slice(48)) if (a.strain >= 0) bins[a.strain]++;
      for (const a of row.slice(0, 48)) if (a.strain >= 0) bins[a.strain + 3]++;
      return bins;
    });
    const out = {
      cfg,
      names,
      views,
      sites,
      stats,
      profiles,
      events,
      lids,
      groups,
      U,
      V,
      nx,
      ny,
      dx,
      hist,
      gap,
      all,
    };
    self.postMessage(out);
  } catch (err) {
    self.postMessage({ error: String(err.stack || err) });
  }
};
