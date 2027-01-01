// Two patient players who live whole lives in the jungle, to see whether it can be
// lived in: how long it takes to grow, what kills them, whether a line goes on.
//   node jungle/tools/bots.mjs [lives] [titanoboa|cerrejonisuchus] [minutes]
import { Sim, World, YEAR } from '../engine/sim.js';
import { player } from './player.mjs';
import { pathToFileURL } from 'node:url';

export function live(life, seed, minutes = 60, o = {}) {
  const w = o.world || new World(seed), S = o.sim || new Sim(life, { world: w, seed }), hands = player(o), log = [], tally = {}; let n = 0, lapse = 0; const N = minutes * 3600;
  while (n < N && S.phase === 'life') { S.step(1 / 60, hands(S)); n++; if (S.lapse) { const k = Math.round(5 * S.lapse); for (let i = 0; i < k && S.phase === 'life'; i++) { S.step(1 / 60, hands(S)); lapse++; } } for (const e of S.drain()) { tally[e.type] = (tally[e.type] || 0) + 1; if (['grow', 'suitor', 'paired', 'laid', 'hatch', 'birth', 'carrying', 'leavehome', 'death', 'seized', 'free', 'drowned', 'lostkid', 'year', 'full'].includes(e.type)) log.push(`${(n / 3600).toFixed(1)}m ${e.type}${e.s ? ' ' + (+e.s).toFixed(2) : ''}${e.n ? ' ' + e.n : ''}${e.kind || e.cause || e.by ? ' ' + (e.kind || e.cause || e.by) : ''}`); } if (o.watch) o.watch(S, n); }
  return { S, w, log, tally, minutes: n / 3600, slept: lapse / 3600 };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const lives = +process.argv[2] || 3, only = process.argv[3], min = +process.argv[4] || 40; for (const life of ['titanoboa', 'cerrejonisuchus']) { if (only && only !== life) continue; for (let i = 0; i < lives; i++) { const R = live(life, 11 + i * 7, min), p = R.S.p; console.log(`\n${life} ${i + 1}: ${R.minutes.toFixed(1)} min played, ${((R.w.t - R.S.born) / YEAR).toFixed(1)} years, size ${p.s.toFixed(2)}, meals ${R.S.meals}, raised ${R.S.raised}, notes ${R.S.seen.size}, food ${p.food.toFixed(2)} hp ${p.hp.toFixed(2)} ${R.S.phase}`); console.log('  ' + R.log.join('; ')); console.log('  ' + Object.entries(R.tally).filter(([k]) => !['hurt', 'plop', 'heart', 'eat'].includes(k)).map(([k, v]) => k + ' ' + v).join(', ')); } }
}
