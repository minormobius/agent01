// A patient player: looks at what a person could know (labels, prompts, what is near)
// and answers with the stick and the buttons. Used by bots.mjs, the selftest and the browser checks.
import { HERB, FLOOD } from '../engine/sim.js';
import { ground, heightAt, slopeAt, woodAt as wood } from '../engine/land.js';

const WQ = {}, woodAt = (x, z) => (heightAt(x, z, WQ), wood(x, z, WQ));
const aim = (a, b) => Math.atan2(-(b.z - a.z), b.x - a.x), D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Level ground the spring flood does not reach. */
const high = (p, lo = FLOOD + .25) => { let b = null, m = 1e9; for (let i = 0; i < 110; i++) { const a = i * 2.4, r = 8 + i * 4, q = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r }; if (ground(q.x, q.z) > lo && slopeAt(q.x, q.z) < .14 && Math.abs(q.x) < 1500 && Math.abs(q.z) < 1400 && r < m) { m = r; b = q; } } return b; };

export function player() {
  const M = { k: 0, w: 0, side: 1 };
  return (s) => {
    const p = s.p, w = s.w, I = { mag: 0, dir: p.yaw, run: false, act: false, dig: false, call: false, sniff: false }, c = s.can, dig = s.digs, tri = s.life === 'triceratops', rex = s.life === 'tyrannosaurus'; M.k++; if (s.phase !== 'life') return I;
    const tap = M.k % 2 === 0, go = (q, mag = 1, run = false) => { I.dir = aim(p, q); I.mag = mag; I.run = run && p.wind > .12; if (M.k % 90 === 0) { M.near = M.last && D(M.last, p) < 1.2; M.last = { x: p.x, z: p.z }; if (M.near && mag > .4) { M.dodge = M.k + 50; M.side = -M.side; } } if (M.dodge > M.k && mag > .4) I.dir += 1.3 * M.side; }, hole = () => w.holes.filter((h) => D(h, p) < 300 && ground(h.x, h.z) > w.at(h.x) + .1).sort((a, b) => D(a, p) - D(b, p))[0];
    // ---- the last day
    if (w.T != null && w.T > 120 && !w.after || w.after && w.since < 3) {
      if (dig) {
        if (p.in) { if (w.after && Math.min(p.food, p.water) < .3 && w.b[1] < .05) I.act = tap; else if (ground(p.x, p.z) < 9.9 && w.T > 300 && w.T < 15 * 60 && s.inT > 1) I.act = tap; return I; }
        const left = !w.after && w.T > 300 && w.T < 800 && s.kin.find((k) => k.in && ground(k.in.x, k.in.z) < 9.9 && D(k.in, p) < 220); if (left) { go(left.in, 1, true); if (c?.verb === 'enter') I.act = tap; return I; } const h = hole(), ok = h && ground(h.x, h.z) > 10; if (w.after) { if (c?.verb === 'eat' || c?.verb === 'drink') { I.act = true; return I; } if (p.water < .4) { go(w.waterNear(p.x, p.z)); return I; } const b = s.bits.slice().sort((a, b) => D(a, p) - D(b, p))[0]; if (b && p.food < .9) { go(b, D(b, p) < .7 ? .3 : 1); return I; } if (h) { go(h); if (c?.verb === 'enter') I.act = tap; } return I; }
        if (ok) { go(h, 1, true); if (c?.verb === 'enter') I.act = tap; return I; } if (ground(p.x, p.z) > 10.2 && slopeAt(p.x, p.z) < .4) { I.dig = true; return I; } M.hi ||= high(p, 10.6); if (M.hi) go(M.hi, 1, true); return I;
      }
      if (ground(p.x, p.z) < 10.5) { M.hi ||= high(p, 11); if (M.hi) go(M.hi, 1, true); return I; } if (w.T > 1100 && !w.after && woodAt(p.x, p.z) < .6) { if (!M.wd) { let m = .5; for (let i = 0; i < 80; i++) { const a = i * 2.4, r = 5 + i * 2, q = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r }; if (ground(q.x, q.z) > 10.5 && woodAt(q.x, q.z) > m) { m = woodAt(q.x, q.z); M.wd = q; } } M.wd ||= p; } go(M.wd, D(M.wd, p) < 3 ? 0 : 1); } return I;
    }
    // ---- who is after me
    const hunters = s.beasts.filter((b) => b.hp > 0 && !b.in && (b.hunt === p && (b.state === 'chase' || D(b, p) < 32) || b.foe === p && b.state === 'fight' && D(b, p) < 14)).sort((a, b) => D(a, p) - D(b, p)), foe = hunters[0];
    if (p.in) { const need = Math.min(p.food, p.water), full = need > .85 && p.hp > .9, out = need < .42 || w.night && need < .85 || s.grown && !s.mate && !s.due && !s.kin.length && w.night || s.kin.some((k) => !k.in) && full; if (out && s.inT > 2 && !(s.due > 0 && s.due < 8 && need > .2)) I.act = tap; return I; }
    if (foe) {
      const d = D(foe, p); if (dig) { const h = hole(); if (h && D(h, p) < 50) { go(h, 1, true); if (c?.verb === 'enter') I.act = tap; } else if (p.cover > .5 && d > 9) I.mag = 0; else { I.dir = aim(foe, p); I.mag = 1; I.run = true; } return I; }
      if (tri && p.s > .5 || foe.role === 'rival' && p.hp > .45) { go(foe, d > 7 ? .2 : .6, d < 7); if (s.stand <= 0 && d < 30) I.call = tap; if (c?.b === foe) I.act = tap; return I; }
      if (foe.kg > p.kg * .8) { I.dir = aim(foe, p) + .3 * Math.sin(s.time * .7); for (let n = 0; n < 6 && ground(p.x + Math.cos(I.dir) * 16, p.z - Math.sin(I.dir) * 16) < w.water - .5; n++) I.dir += .5 * M.side; I.mag = 1; I.run = d < 40 && p.wind > .05; return I; } if (c?.b === foe) I.act = tap; go(foe, 1, d < 15); return I;
    }
    const scary = s.beasts.find((b) => b.hp > 0 && !b.fly && !b.role && s._threat(b.kind) && b.kg > p.kg * 1.2 && D(b, p) < (rex ? 30 : tri && p.s > .55 ? 0 : dig ? 14 : 45)); if (scary && c?.verb !== 'eat') { if (dig) { const h = hole(); if (h && D(h, p) < 40) { go(h, 1); if (c?.verb === 'enter') I.act = tap; return I; } } I.dir = aim(scary, p); I.mag = 1; return I; }
    if (p.afloat && p.wind < .8) { const a = aim(w.waterNear(p.x, p.z), p); I.dir = a; I.mag = 1; return I; }
    if (c?.verb === 'eat' && p.food < .97) { I.act = true; return I; } if (c?.verb === 'drink' && p.water < .95) { I.act = true; return I; }
    if (p.water < (dig ? .5 : .42)) { go(w.waterNear(p.x, p.z)); return I; }
    const suit = s.beasts.find((b) => b.role === 'suitor'); if (suit && p.food > .3) { if (c?.verb === 'greet') { I.act = true; return I; } const d = D(suit, p); go(suit, suit.ready ? (d > 2 ? .6 : 0) : d < 10 ? 0 : 1); if (suit.ready && !dig && M.k % 60 === 0) I.call = true; return I; }
    if (dig) {
      const h0 = hole(); if (s.due === -1 || s.due > 0 && s.due < 30 || s.kin.some((k) => k.in && k.fed < .5 && p.food > .6) || !w.night && p.food > .8 && p.water > .6) { const h = w.holes.filter((q) => D(q, p) < 320 && ground(q.x, q.z) > w.water + .3).sort((a, b) => D(a, p) - D(b, p))[0]; if (h) { go(h); if (c?.verb === 'enter') I.act = tap; return I; } }
      if ((!h0 || ground(h0.x, h0.z) < FLOOD + .1) && p.food > .45 && p.water > .45) { if (ground(p.x, p.z) > FLOOD + .2 && slopeAt(p.x, p.z) < .3 && !s._hole(p.x, p.z, 9)) { I.dig = true; return I; } if (!M.high || M.k % 600 === 0) M.high = high(p); if (M.high) { go(M.high); return I; } }
      const meat = s.beasts.filter((b) => b.hp <= 0 && b.meat > .05 && D(b, p) < 50 && !s.beasts.some((q) => q.hp > 0 && !q.role && !HERB[q.kind] && q.kg > p.kg * 2 && D(q, b) < 14)).sort((a, b) => D(a, p) - D(b, p))[0]; if (meat && p.food < .9) { go(meat); return I; }
      const bit = s.bits.slice().sort((a, b) => D(a, p) - D(b, p))[0]; if (bit && p.food < .95) { go(bit, D(bit, p) < .7 ? .25 : 1); return I; } if (M.k % 200 === 0) M.w += 1; const q = w.waterNear(p.x, p.z); I.dir = D(q, p) > 130 ? aim(p, q) : M.w; I.mag = 1; return I;
    }
    if (c?.verb === 'nest') { I.act = true; return I; } if (s.mate && s.grown && !s.nest && !s.kin.length && p.food > .5) { if (!M.high || M.k % 900 === 0) M.high = high(p); if (M.high) { if (D(M.high, p) < 4) { M.sit = (M.sit || 0) + 1; if (M.sit > 90) { M.sit = 0; M.high = high({ x: p.x + 60 * Math.cos(M.k), z: p.z + 60 * Math.sin(M.k) }); } } else go(M.high); return I; } }
    if (tri) { if (c?.verb === 'graze' && p.food < .97) { I.act = true; return I; } if (p.food < .95) { if (!M.g || D(M.g, p) < 3.5 || M.gt < M.k) { M.gt = M.k + 900; let m = -9; for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 4 + i * 1.6, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (heightAt(x, z) < w.water + .2) continue; const g = s._green(x, z) - r * .004; if (g > m) { m = g; M.g = { x, z }; } } } if (M.g) go(M.g, D(M.g, p) > 6 ? 1 : .5); return I; } if (p.water < .9) { const q = w.waterNear(p.x, p.z); if (q.d < 90) go(q, .7); } return I; }
    const meat = s.beasts.filter((b) => b.hp <= 0 && b.meat > 2 && D(b, p) < 220).sort((a, b) => D(a, p) - D(b, p))[0], hungry = s.kin.some((k) => k.fed < .6); if (meat && (p.food < .9 || hungry)) { if (c?.verb !== 'eat') go(meat, D(meat, p) > 6 ? 1 : .5); return I; }
    if (p.food < .8 || hungry) { const ok = (b) => b.hp > 0 && !b.role && !b.fly && ['edmontosaurus', 'thescelosaurus', 'pachycephalosaurus', 'anzu', 'triceratops'].includes(b.kind) && b.kg < p.kg * (b.kind === 'triceratops' ? .25 : 1.1) && b.kg > p.kg * .045, val = (b) => D(b, p) * (1 + .5 * b.kg / p.kg); const t = s.beasts.filter(ok).sort((a, b) => val(a) - val(b))[0]; if (t && D(t, p) < 200) { const d = D(t, p), r = 6 * p.s; if (c?.verb === 'bite' && c.b) { I.act = M.k % 3 === 0; go(t, 1, true); return I; } const rush = d < 14 + r || t.state === 'flee' && d < 45 && p.wind > .2 || M.rush === t.id && p.wind > .2 && d < 60; if (rush) M.rush = t.id; else if (p.wind < .25) M.rush = 0; go(t, rush || d > 40 ? 1 : .45, rush); return I; } const B = w.bands.filter((b) => ['edmontosaurus', 'pachycephalosaurus', 'thescelosaurus'].includes(b.k) && b.n > 1).sort((a, b) => D(a, p) - D(b, p))[0]; if (M.k % 400 === 0) I.sniff = true; if (B) { go(B); return I; } }
    if (p.water < .9) { const q = w.waterNear(p.x, p.z); if (q.d < 90) { go(q, .7); return I; } } return I;
  };
}
