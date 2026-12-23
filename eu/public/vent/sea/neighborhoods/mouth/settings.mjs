import { duration } from './engine.mjs';
export function experiment(q) {
  function num(key, lo, hi, d) {
    const x = Number(q.get(key));
    return q.has(key) && Number.isInteger(x) && x >= lo && x <= hi ? x : d;
  }
  return {
    day: num('day', 0, duration, 1095),
    head: num('head', 1, 100, 30),
    goal: num('goal', 0, 100, 100) / 100,
    mode: q.get('mode') === 'bare' ? 'bare' : 'collar',
  };
}
