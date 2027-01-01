// A patient player: looks at what a person could know (labels, prompts, what is near)
// and answers with the stick and the buttons. Used by bots.mjs, the selftest and the browser checks.
import { CROC } from '../engine/sim.js';
import { ground as gr } from '../engine/land.js';

const aim = (a, b) => Math.atan2(-(b.z - a.z), b.x - a.x), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function player(o = {}) {
  const M = { tap: 0, dive: 0, t: 0, draw: 0, goal: null, gt: 0, stuck: 0 }, skill = o.skill ?? .8;
  return (S) => {
    const p = S.p, dt = 1 / 60, I = { mag: 0, dir: p.yaw, act: false, alt: false, sniff: false, run: false }; M.t += dt; M.tap -= dt; if (S.phase !== 'life') return I;
    if (S.seized) { if (M.tap < 0) { M.tap = .17; I.act = true; } return I; }
    if (S.grip) { const g = S.grip, on = Math.min(g.beat, g.gap - g.beat) < .12; I.act = on && M.n !== g.n && ((g.n * 7919) % 100) / 100 < skill; if (I.act) M.n = g.n; return I; } M.n = -1;
    if (S.gulp) { I.act = true; return I; }
    const foe = S.beasts.find((b) => b.hunt === p); if (foe) { const away = aim(foe, p); I.dir = away + .5 * Math.sin(M.t * .7); I.mag = 1; I.run = p.air > .25 && dist(foe, p) < 14; if (p.lie) I.alt = (M.dive = !M.dive); else if (!S.boa && p.wet && !CROC[foe.kind]) { const q = S.w.shore(S.w.waterNear(p.x, p.z), 4, 12); if (q) I.dir = aim(p, q); } return I; }
    const v = S.can?.verb; if (S.can?.hold) { if (v === 'eat' && p.food > .99) { /* enough */ } else { I.act = true; return I; } }
    if (S.boa && (S._load() > .10 || p.food > .8 && S.w.season === 'x') && !(S.due > 0)) { if (!p.lie) { if (p.wet && p.deep > p.thick * 2.2 + .25) { const s = S.w.waterNear(p.x, p.z), q = M.land && M.landT > M.t ? M.land : (M.land = S.w.shore(s, .5, 8), M.landT = M.t + 20, M.land); if (q) { I.dir = aim(p, q); I.mag = .8; } } else I.alt = (M.dive = !M.dive); } return I; }
    if (S.boa && S.due > 0 && S.due < 38) { if (!S.cradle(p)) { const q = S.w.waterNear(p.x, p.z, 'quiet', .3), s = S.w.shore(q, -.5, 2) || q; M.cr = M.cr && M.crT > M.t ? M.cr : (M.crT = M.t + 15, s); I.dir = aim(p, M.cr); I.mag = 1; } return I; }
    const suit = S.beasts.find((b) => b.role === 'suitor'); if (suit) { I.dir = aim(p, suit); I.mag = dist(p, suit) > 3 ? .7 : 0; if (S.boa && p.low) I.alt = (M.dive = !M.dive); return I; }
    if (!S.boa) {
      const th = S.beasts.find((b) => b.role === 'thief'); if (th && S.nest) { I.dir = aim(p, th); I.mag = 1; I.run = p.air > .2; if (v === 'bite' && S.can.b === th) I.act = (M.b = !M.b); return I; }
      if (S.nest && (S.nest.t > S.nest.T || dist(S.nest, p) > 30)) { I.dir = aim(p, S.nest); I.mag = .9; return I; }
      if (S.mate && !S.nest && !S.kin.length) { if (!S.dry(p)) { if (!M.hi || M.hiT < M.t) { M.hiT = M.t + 40; let m = -1; for (let i = 0; i < 160; i++) { const x = p.x + (S.r() - .5) * 260, z = p.z + (S.r() - .5) * 260, c = { x, z, ground: S.w.water + 1 }; c.ground = gr(x, z); if (S.dry(c)) { const s = 400 - Math.hypot(x - p.x, z - p.z); if (s > m) { m = s; M.hi = { x, z }; } } } } if (M.hi) { I.dir = aim(p, M.hi); I.mag = 1; } } return I; }
    }
    // ---- food
    let best = null, m = 1e9; if (p.food < (S.boa ? .9 : .85) || S.boa) for (const b of S.beasts) { if (b.hp <= 0) { if (b.meat > 0 && dist(b, p) < 25 && (!S.boa || b.kg < p.kg)) { best = b; break; } continue; } if (b.role || !S.edible(b) || b.state === 'flee' && dist(b, p) > 9) continue; const s = dist(b, p) - (S.boa ? 70 : 28) * Math.min(.5, b.kg / p.kg) + (M.bad?.get(b.id) > M.t ? 99 : 0); if (s < m) { m = s; best = b; } }
    if (best) {
      const d = dist(best, p), L = p.s; if (M.at !== best.id) { M.at = best.id; M.since = M.t; } if (M.t - M.since > 16) { (M.bad ||= new Map()).set(best.id, M.t + 60); } I.dir = aim(p, best); I.mag = best.hp <= 0 ? (d > .5 + .05 * L ? .6 : .2) : best.state === 'flee' && p.wet && p.air > .35 ? 1 : d < (S.boa ? 7 + .5 * L : 3.6) ? (S.boa ? .34 : d < 2.2 ? 1 : .5) : 1; I.run = S.boa && best.state === 'flee' && p.wet && p.air > .35 && d > 1.5 || !S.boa && best.hp > 0 && p.air > .3 && d < 2.2 && d > .6;
      if (S.boa && p.wet && !p.low && best.dep > .9 && d < 7 && p.air > .5) I.alt = (M.dive = !M.dive); if (S.boa && p.low && (p.air < .25 || d > 14)) I.alt = (M.dive = !M.dive);
      if (S.boa && v === 'strike' && S.can.b) { I.act = p.cock < .85 && M.draw < 1.2; M.draw = I.act ? M.draw + dt : 0; } else M.draw = 0; if (!S.boa && v === 'bite' && S.can.b) I.act = (M.b = !M.b); return I;
    }
    if (M.gt < M.t || !M.goal || dist(M.goal, p) < 6) { M.gt = M.t + 22; I.sniff = true; const q = S.smells.filter((s) => s.k === 'prey' && s.d > 12)[0]; M.goal = q ? { x: q.x, z: q.z } : S.w.waterNear(p.x + (S.r() - .5) * 200, p.z + (S.r() - .5) * 200); } I.dir = aim(p, M.goal); I.mag = 1; if (p.low) I.alt = (M.dive = !M.dive); return I;
  };
}
