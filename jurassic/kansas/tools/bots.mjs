// Two patient players, good enough to live a life. The selftest and the tuning both use them.
import { Sim, SHOALS, GROWN, ADULT, SPAN } from '../engine/sim.js';
import { swell, thermals } from '../engine/sea.js';
import { clamp, wrapPi, dist } from '../engine/maths.js';

const to = (p, q) => { const dx = q[0] - p.p[0], dy = q[1] - p.p[1], dz = q[2] - p.p[2]; return { yaw: wrapPi(Math.atan2(-dz, dx) - p.yaw), pitch: Math.atan2(dy, Math.hypot(dx, dz)), d: Math.hypot(dx, dy, dz) }; };
export function tylo(sim, mem) {
  const p = sim.p, L = p.L, I = { turn: 0, climb: 0, burst: false, act: false, go: 1 }; const foe = sim.beasts.find((b) => b.mood === 'hunt' && b.prey === p.id);
  if (p.air < .3) mem.up = true; if (p.air > .95) mem.up = false; if (sim.carry >= 1) mem.up = true;
  let goal = null; if (mem.up) goal = [p.p[0] + Math.cos(p.yaw) * 14, 1, p.p[2] - Math.sin(p.yaw) * 14];
  else if (foe && dist(foe.p, p.p) < 24) { const a = Math.atan2(-(p.p[2] - foe.p[2]), p.p[0] - foe.p[0]); goal = [p.p[0] + Math.cos(a) * 20, p.p[1], p.p[2] - Math.sin(a) * 20]; I.burst = true; }
  else if (sim.mate && p.belly > .35) goal = sim.mate.p;
  else { let best = null, bs = 1e9; for (const h of sim.shoals) if (SHOALS[h.kind].L < L * .55 && h.f.length) { const d = dist(h.p, p.p) * (SHOALS[h.kind].kg > L ? .8 : 1.2); if (d < bs) { bs = d; best = h.p; } } for (const b of sim.beasts) if (!b.mate && !b.kin && b.L < L * .62 && b.kind !== 'pteranodon' || b.hp <= 0) { const d = dist(b.p, p.p) * (b.hp <= 0 ? .4 : 1.3); if (d < bs) { bs = d; best = b.p; } } if (sim.target) best = sim.target.at; goal = best; if (best && dist(best, p.p) < 10 + L) I.burst = p.wind > .4; }
  if (goal) { const a = to(p, goal); I.turn = clamp(-a.yaw * 1.6, -1, 1); I.climb = clamp(a.pitch / 1.1, -1, 1); } if (sim.target && sim.target.d < .6 + L * .16 && !mem.up) I.act = true; return I;
}
export function ptera(sim, mem) {
  const p = sim.p, s = p.s, I = { turn: 0, climb: 0, burst: false, stoop: false, act: false }; const h = p.p[1];
  if (p.state === 'sea') { mem.hi = p.wind < .9; I.burst = p.wind > .75; return I; } if (p.state === 'under') return I;
  if (h > 85 || p.wind > .9 && h > 30) mem.hi = false; if (p.wind < .35) mem.hi = true; let goal = null;
  if (mem.hi) { const c = thermals(p.p[0], p.p[2], sim.t).filter((c) => c.life > .3).sort((a, b) => Math.hypot(a.x - p.p[0], a.z - p.p[2]) - Math.hypot(b.x - p.p[0], b.z - p.p[2]))[0]; if (c) { const d = Math.hypot(c.x - p.p[0], c.z - p.p[2]); if (d > c.r * .5) goal = [c.x, h, c.z]; else I.turn = .55; } if (h < 45 && (mem.up = p.wind > (mem.up ? .05 : .3))) { I.burst = true; I.climb = .5; } }
  else if (sim.mate && p.belly > .3) { goal = sim.mate.p; I.burst = goal[1] > h + 3 || p.v < 10; }
  else if (sim.mark) { goal = [sim.mark.p[0], .6, sim.mark.p[2]]; const d = Math.hypot(goal[0] - p.p[0], goal[2] - p.p[2]); if (d > h * 5) goal[1] = h; I.burst = h < 3 && p.wind > .3; if (h < 3.2 * s + 2 && d < sim.mark.R + 5) I.act = true; } else { goal = [p.p[0] + Math.cos(p.yaw) * 50, 26, p.p[2] - Math.sin(p.yaw) * 50]; I.burst = h < 24; }
  if (goal) { const a = to(p, goal); I.turn = clamp(-a.yaw * 1.3, -1, 1); if (!I.climb) I.climb = clamp(a.pitch * 1.6, -1, .6); } return I;
}
export function live(life, seed, mins = 14, o = {}) {
  const sim = new Sim(life, { seed, ...o }), mem = {}, log = [], dt = 1 / 30, bot = life === 'tylo' ? tylo : ptera, c = {}; let grown = 0;
  for (let i = 0; i < mins * 60 / dt && sim.phase === 'life'; i++) { sim.step(dt, bot(sim, mem)); if (!grown && (life === 'tylo' ? sim.p.L >= GROWN : sim.p.L >= ADULT[sim.p.sex] - .001)) grown = sim.age; for (const e of sim.drain()) { c[e.type] = (c[e.type] || 0) + 1; log.push([+sim.age.toFixed(1), e]); } for (const k of ['v', 'yaw', 'pitch', 'L', 'hp', 'belly']) if (!Number.isFinite(sim.p[k])) throw new Error(`${life} ${seed}: ${k} is ${sim.p[k]} at ${sim.age}`); if (!sim.p.p.every(Number.isFinite)) throw new Error('lost the animal'); }
  return { sim, log, c, grown };
}
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('bots.mjs')) for (const life of ['tylo', 'ptera']) for (let s = 1; s <= +(process.argv[2] || 5); s++) { const t0 = Date.now(), { sim, c, grown, log } = live(life, s); const p = sim.p; console.log(life, s, p.sex, sim.phase, sim.phase === 'over' ? sim.cause : '', 'age', sim.age.toFixed(0), 'L', p.L.toFixed(2), 'grown', grown.toFixed(0), 'fish', sim.tally.fish, 'kills', sim.tally.kills, 'mated', sim.mated, 'hurt', c.hurt || 0, 'hunted', c.hunted || 0, 'births', c.birth || 0, 'high', sim.tally.high.toFixed(0), 'hp', p.hp.toFixed(2), 'belly', p.belly.toFixed(2), 'notes', sim.seen.size, (Date.now() - t0) + 'ms'); if (process.argv[3]) console.log(log.filter(([, e]) => ['hurt', 'death', 'grow', 'note', 'suitor', 'nest', 'paired', 'birth', 'warn'].includes(e.type)).map(([t, e]) => `${t}:${e.type}:${e.id || e.cause || e.what || e.L || ''}`).join(' ')); }
