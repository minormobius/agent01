// The water, off the main thread: solves and traces lines, so the ball keeps turning meanwhile.
import { solve } from './flow.js'; import { lines, ways } from './lines.js';
let ball = null; const kept = new Map();
onmessage = ({ data }) => {
  if (data.ball) { ball = data.ball; return; }
  const { kind, layers, id } = data, key = kind + layers; if (!kept.has(key)) { if (kept.size > 3) kept.clear(); const f = solve(ball, kind, layers); const a = lines(ball, f, { count: Math.min(6000, 300 + f.F / 20), long: 9, seed: 5 }), b = ways(ball, f), l = new Float32Array(a.length + b.length); l.set(a); l.set(b, a.length); kept.set(key, { f, l }); }
  const { f, l } = kept.get(key); postMessage({ id, flow: { kind, layers, F: f.F, over: f.over, v: f.v, speed: f.speed, still: f.still }, lines: l });
};
