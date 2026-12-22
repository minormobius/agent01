import { names, replay } from '../case.mjs';
self.onmessage = ({ data: { conditions, seed } }) => {
  const v = names.indexOf(conditions.name);
  const cases = [0, 4, 5, 7].map((k, i) => {
    const hot = k & 4 ? conditions.T1 : conditions.T0,
      feed = k & 2 ? conditions.Q1 : conditions.Q0,
      engine = k & 1 ? 10 : 1;
    const g = replay({ strain: v, t: hot, feed }, seed, { engine });
    return { ...g, v, hot, feed, engine, height: g.mm, expected: conditions.check[seed][i] };
  });
  self.postMessage(cases);
};
