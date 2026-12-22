import { life } from '../../descent/builders/crowns/life.mjs';
import lib from '../responses.mjs';
self.onmessage = (e) => {
  const { conditions, seed } = e.data;
  const v = lib.strains.findIndex((s) => s.name === conditions.name);
  const cases = [];
  for (let i of [0, 4, 5, 7]) {
    const hot = i & 4 ? conditions.T1 : conditions.T0,
      feed = i & 2 ? conditions.Q1 : conditions.Q0,
      engine = i & 1 ? 10 : 1;
    let g, watts;
    const o = life(
      { ...lib.strains[v], engineGain: engine, seed, feed, hot, surge: 0, days: 1095, stride: 365 },
      (w, day) => {
        if (day === 0) watts = w.available;
        g = {
          bands: w.bands.map((s) => ({
            a: s.a,
            b: s.b,
            r: s.r,
            R: s.R,
            alive: s.carbon > 0,
            parent: s.parent,
          })),
          links: w.links.map((l) => ({
            a: w.bands[l.a].b,
            b: w.bands[l.b].b,
            r: l.r,
            R: l.R,
            brace: true,
            alive: false,
          })),
        };
      },
    );
    cases.push({
      ...g,
      v,
      hot,
      feed,
      watts,
      engine,
      height: o.height,
      forks: o.forks,
      joins: o.joins,
      tips: o.tips,
      expected: conditions.check[seed][cases.length],
    });
  }
  self.postMessage(cases);
};
