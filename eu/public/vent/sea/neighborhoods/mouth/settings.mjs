import { forms } from './branch.mjs';
import { founder, valid } from './radial.mjs';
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
    form: q.get('form') === 'evolve' || Object.hasOwn(forms, q.get('form')) ? q.get('form') : 'collar',
    ...(q.get('form') === 'evolve' ? { genes: valid(q.get('genes')) ? q.get('genes') : founder } : {}),
    spread: num('spread', 0, 100, 80) / 100,
    efficiency: num('uptake', 0, 50, 18) / 100,
    mode: q.get('mode') === 'bare' ? 'bare' : 'collar',
  };
}
