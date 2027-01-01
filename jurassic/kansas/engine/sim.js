// Two lives in one sea. No DOM, no drawing: the selftest plays whole lives here.
//
// Lengths, weights and who eats whom come from the sources in ../js/sources.js.
// Speeds, sight, tempers and the clock are ours, and the page says so.
import { swell, bed, lift, thermals, BASE, FLOOR } from './sea.js';
import { BODIES } from './bodies.js';
import { TAU, clamp, lerp, smooth, damp, wrapPi, dist, rng } from './maths.js';

const G = 9.81, ahead = (o) => [Math.cos(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), -Math.sin(o.yaw) * Math.cos(o.pitch)];
const aim = (o, q) => { const dx = q[0] - o.p[0], dy = q[1] - o.p[1], dz = q[2] - o.p[2]; return { yaw: Math.atan2(-dz, dx), pitch: Math.atan2(dy, Math.hypot(dx, dz)), d: Math.hypot(dx, dy, dz) }; };

// name, adult length (m), weight of that adult (kg), cruise and top speed (m/s), turning (rad/s), breath (s, 0 = gills), depth band
export const CAST = {
  tylosaurus: { name: 'Tylosaurus', L: 12, kg: 6200, go: 2.7, top: 8.6, turn: .85, air: 150, deep: [-46, -6] },
  platecarpus: { name: 'Platecarpus', L: 5.4, kg: 480, go: 2.3, top: 7.2, turn: 1.5, air: 110, deep: [-34, -4] },
  xiphactinus: { name: 'Xiphactinus', L: 5, kg: 520, go: 2.4, top: 9.0, turn: 1.5, air: 0, deep: [-26, -4] },
  cretoxyrhina: { name: 'Cretoxyrhina', L: 6, kg: 2200, go: 2.6, top: 9.6, turn: 1.15, air: 0, deep: [-36, -4] },
  squalicorax: { name: 'Squalicorax', L: 2.6, kg: 130, go: 1.6, top: 6.2, turn: 1.9, air: 0, deep: [-52, -5] },
  dolichorhynchops: { name: 'Dolichorhynchops', L: 3.1, kg: 260, go: 2.0, top: 7.4, turn: 1.7, air: 120, deep: [-30, -3] },
  styxosaurus: { name: 'Styxosaurus', L: 11, kg: 3800, go: 1.3, top: 3.4, turn: .5, air: 200, deep: [-30, -6] },
  protostega: { name: 'Protostega', L: 3, kg: 620, go: .9, top: 2.9, turn: .9, air: 180, deep: [-24, -3] },
  hesperornis: { name: 'Hesperornis', L: 1.5, kg: 12, go: 1.5, top: 5.0, turn: 2.4, air: 45, deep: [-14, -.4] },
  pteranodon: { name: 'Pteranodon', L: 1.9, kg: 30, go: 0, top: 0, turn: 1, air: 0, deep: [0, 0] },
};
export const SHOALS = {
  silver: { name: 'small silver fish', L: .32, kg: .45, n: [26, 54], R: 3.0, go: 1.2, deep: [-16, -1.2] },
  enchodus: { name: 'Enchodus', L: 1.0, kg: 7, n: [4, 9], R: 4.2, go: 1.7, deep: [-34, -4] },
  gillicus: { name: 'Gillicus', L: 1.7, kg: 26, n: [3, 6], R: 6.0, go: 2.0, deep: [-30, -5] },
  squid: { name: 'squid', L: 1.3, kg: 9, n: [3, 7], R: 4.0, go: 1.1, deep: [-54, -18] },
  ammonite: { name: 'ammonites', L: .34, kg: 3, n: [3, 8], R: 7.0, go: .15, deep: [-50, -10] },
};
export const kilos = (kind, L) => CAST[kind].kg * Math.pow(L / CAST[kind].L, 3);
export const BORN = 2.1, GROWN = 8.2, MOST = 12.6;                           // a newborn Tylosaurus by its skull (Konishi et al. 2018); big adults
export const SPAN = BODIES.pteranodon.span, FLEDGED = 1.76, ADULT = { m: 5.8, f: 3.9 };   // smallest known (Bennett 2018); the two sizes (Bennett 1992, 2001)
const DAY = 400;

let ID = 1;
export class Sim {
  constructor(life, { seed = 1, sex = null, gen = 1, tally = null, time = null, day = .14 } = {}) {
    this.life = life; this.R = rng(seed * 7919 + gen * 31); this.t = time ?? 40 + this.R() * 300; this.clock = day; this.days = 0; this.gen = gen; this.events = []; this.beasts = []; this.shoals = []; this.logs = []; this.phase = 'life'; this.age = 0;
    this.seen = new Set(); this.tally = tally || { fish: 0, kills: 0, far: 0, deep: 0, high: 0, big: 0 }; this.calm = 22; this.mated = 0; this.ate = {}; this.line = 0; this.carry = 0; this.young = 0; this.pick = 0;
    const R = this.R, x = (R() - .5) * 4000, z = (R() - .5) * 4000;
    if (life === 'tylo') this.p = { id: ID++, player: true, kind: 'tylosaurus', sex: 'f', p: [x, -7, z], yaw: R() * TAU, pitch: 0, roll: 0, v: 2, L: BORN, s: BORN / 12, hp: 1, belly: .62, air: 1, wind: 1, bite: 0, cool: 0, turn: 0, climb: 0, effort: .3, vy: 0, lunge: 0 };
    else { sex = sex || (R() < .5 ? 'm' : 'f'); this.p = { id: ID++, player: true, kind: 'pteranodon', sex, p: [x, 42, z], yaw: R() * TAU, pitch: 0, roll: 0, v: 9, L: FLEDGED, s: FLEDGED / SPAN, hp: 1, belly: .62, wind: 1, bite: 0, cool: 0, turn: 0, climb: 0, flap: 0, fold: 0, sit: 0, dip: 0, state: 'air', vy: 0, wet: 0 }; }
    this.start = [x, z]; this._populate(true);
  }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  note(id, o) { if (!this.seen.has(id)) { this.seen.add(id); this.say('note', { id, ...o }); } }
  drain() { const e = this.events; this.events = []; return e; }
  get depth() { return -this.p.p[1]; }
  r(a, b) { return a + (b - a) * this.R(); }

  // ------------------------------------------------------------------ the crowd
  _table() {
    const L = this.p.L; if (this.life === 'ptera') return { silver: 7, enchodus: 1, squalicorax: 1, cretoxyrhina: 1, xiphactinus: 1, hesperornis: 2, pteranodon: 3, tylosaurus: 1, protostega: 1 };
    return { silver: L < 5 ? 6 : 5, enchodus: 3, gillicus: L < 3.2 ? 1 : 3, squid: 2, ammonite: L < 5 ? 3 : 2, squalicorax: 2, xiphactinus: L < 3 ? 1 : 2, cretoxyrhina: L < 2.9 ? 0 : 1, platecarpus: 2, hesperornis: 3, protostega: 1, dolichorhynchops: 2, styxosaurus: 1, tylosaurus: 1, pteranodon: 1 };
  }
  _populate(first) {
    const T = this._table(), p = this.p.p, R = this.R, air = this.life === 'ptera', near = air ? 320 : clamp(46 + 6 * this.p.L, 58, 112), gone = near * 1.45, flat = (q) => Math.hypot(q[0] - p[0], q[2] - p[2]);
    this.beasts = this.beasts.filter((b) => b.keep || flat(b.p) < gone * (b.kind === 'pteranodon' ? 1.6 : 1)); this.shoals = this.shoals.filter((h) => h.f.length && flat(h.p) < gone); this.logs = this.logs.filter((l) => flat(l.p) < gone);
    const spot = () => { const a = this.p.yaw + (first ? R() * TAU : (R() - .5) * 2.9), d = first ? lerp(air ? 60 : 24, near, Math.sqrt(R())) : lerp(.66, 1, R()) * near; return [p[0] + Math.cos(a) * d, 0, p[2] - Math.sin(a) * d]; };
    for (const [k, n] of Object.entries(T)) {
      const have = SHOALS[k] ? this.shoals.filter((h) => h.kind === k).length : this.beasts.filter((b) => b.kind === k && !b.keep && b.hp > 0).length; for (let i = have; i < n; i++) {
        if (!first && R() > .5) continue; const q = spot(); if (SHOALS[k]) this._shoal(k, q); else this._beast(k, q); }
    }
    if (this.logs.length < 2 && R() < .5) { const q = spot(); this.logs.push({ p: q, yaw: R() * TAU, s: 3 + R() * 5 }); }
  }
  _shoal(k, q) {
    const S = SHOALS[k], R = this.R, n = Math.round(lerp(S.n[0], S.n[1], R())), top = this.life === 'ptera' && k === 'silver'; q[1] = top ? -.9 - R() * .7 : lerp(Math.max(S.deep[0], bed(q[0], q[2]) + 2.5), S.deep[1], Math.pow(R(), this.p.L < 4 ? .45 : .8));
    const h = { id: ID++, kind: k, p: q, yaw: R() * TAU, R: S.R * (.8 + .5 * R()) * (top ? 1.25 : 1), fear: 0, from: null, top, f: [] }; for (let i = 0; i < n; i++) h.f.push({ a: R() * TAU, r: .25 + .75 * Math.sqrt(R()), y: R() - .5, w: (.16 + .12 * R()) * S.go / S.R * 2.2, s: S.L * (.72 + .5 * R()), q: R() * 9 }); this.shoals.push(h); return h;
  }
  /** Where fish f of shoal h is now: [x, y, z, yaw]. */
  fish(h, f, t = this.t) {
    const a = f.a + t * f.w * 3.2, r = h.R * f.r * (1 + h.fear * .5); let x = h.p[0] + Math.cos(a) * r, z = h.p[2] + Math.sin(a) * r, y = h.p[1] + f.y * h.R * (h.top ? .25 : .62) + Math.sin(t * .8 + f.q) * .18, yaw = -a - Math.PI / 2;
    const w = h.from; if (w && h.kind !== 'ammonite') { const dx = x - w[0], dy = y - w[1], dz = z - w[2], d = Math.hypot(dx, dy, dz) || 1, reach = w[3]; if (d < reach) { const k = (reach - d) / d * .30; x += dx * k; y += dy * k * .7; z += dz * k; yaw += wrapPi(Math.atan2(-dz, dx) - yaw) * .8 * (1 - d / reach); } }
    return [x, clamp(y, bed(x, z) + .4, -.16), z, yaw];
  }
  _beast(k, q, o = {}) {
    const C = CAST[k], R = this.R, L0 = this.p.L; let L = C.L * (.72 + .36 * R());
    if (k === 'tylosaurus') L = this.life === 'tylo' ? clamp(L0 * lerp(1.0, 1.7, R()), 5.5, 11.5) : this.r(7, 11);
    if (k === 'cretoxyrhina') L = this.life === 'tylo' ? clamp(L0 * lerp(.7, 1.25, R()), 3.0, 6.4) : this.r(2.4, 5.5);
    if (k === 'squalicorax') L = this.r(1.7, 3.0); if (k === 'xiphactinus') L = this.r(3.2, 5.2); if (k === 'platecarpus') L = this.r(3, 5.8);
    const b = { id: ID++, kind: k, sex: R() < .5 ? 'm' : 'f', p: q, yaw: R() * TAU, pitch: 0, roll: 0, L, v: C.go, hp: 1, air: R(), mood: 'cruise', t: R() * 6, rest: 4 + R() * 10, go: [0, 0, 0], bite: 0, turn: 0, climb: 0, effort: .3, want: R(), ...o };
    if (k === 'pteranodon') { b.sex = R() < .4 ? 'm' : 'f'; b.L = ADULT[b.sex] * this.r(.9, 1.04); b.s = b.L / SPAN; b.state = this.life === 'tylo' ? 'sit' : 'air'; b.p[1] = b.state === 'sit' ? 0 : this.r(40, 150); b.v = 11; b.flap = 0; b.fold = 0; b.sit = b.state === 'sit' ? 1 : 0; b.dip = 0; b.home = [q[0], q[2]]; b.w = (R() < .5 ? 1 : -1) * this.r(.16, .26); }
    else { b.s = L / C.L; b.p[1] = clamp(this.r(C.deep[0], C.deep[1]), bed(q[0], q[2]) + 2 + L * .15, -.5); if (k === 'hesperornis') b.home = [q[0], q[2]]; }
    this.beasts.push(b); return b;
  }

  // --------------------------------------------------------------------- a step
  step(dt, I) {
    dt = Math.min(dt, .05); this.t += dt; if (this.phase !== 'life') { this._world(dt); return; } this.age += dt;
    this.clock += dt / DAY; if (this.clock >= 1) { this.clock = 0; this.days++; this.say('dawn', { day: this.days + 1 }); }
    const p = this.p, x0 = p.p[0], z0 = p.p[2]; this.life === 'tylo' ? this._swim(dt, I) : this._fly(dt, I); this.tally.far += Math.hypot(p.p[0] - x0, p.p[2] - z0);
    this.calm -= dt; this.pop = (this.pop || 0) - dt; if (this.pop <= 0) { this.pop = 1.1; this._populate(false); } this._world(dt); this._family(dt); p.hp = Math.min(1, p.hp + dt * .006 * (p.belly > .35 ? 1.5 : .3));
    if (p.hp <= 0 && this.phase === 'life') this._end(this.cause || 'starve');
  }
  _hurt(n, cause, b) { const p = this.p; if (this.phase !== 'life') return; p.hp -= n; this.cause = cause; p.sore = 1; this.say('hurt', { n, cause, kind: b?.kind }); }
  _end(cause) { const p = this.p; p.hp = 0; this.phase = 'over'; this.cause = cause; this.say('death', { cause, heir: this.line > 0 }); }

  // ------------------------------------------------------------- Tylosaurus
  _swim(dt, I) {
    const p = this.p, L = p.L, y = p.p[1], top = swell(p.p[0], p.p[2], this.t), up = y > top + .05 * L, cruise = 3.1 + .11 * L, max = cruise * (2.5 - .04 * L), nimble = lerp(2.1, .95, smooth(2, 11, L)); p.s = L / 12; p.cool = Math.max(0, p.cool - dt); p.sore = Math.max(0, (p.sore || 0) - dt * 1.6); p.lunge = Math.max(0, p.lunge - dt);
    const burst = I.burst && p.wind > .02 && !p.spent && !up; if (p.wind <= .02) p.spent = true; if (p.wind > .25) p.spent = false; p.wind = clamp(p.wind + dt * (burst ? -1 / (4.2 + .28 * L) : .11));
    const mag = Math.min(1, Math.hypot(I.turn, I.climb)), ease = I.slow ? .45 : 1, want = p.lunge > 0 ? max * 1.15 : burst ? max : cruise * ease * (.62 + .38 * Math.max(mag, I.go || 0)); p.v = damp(p.v, want, p.lunge > 0 ? 9 : burst ? 2.6 : 1.3, dt); p.effort = damp(p.effort, p.lunge > 0 || burst ? 1 : .22 + .25 * mag, 4, dt);
    if (up) { p.vy -= G * dt; const sp = Math.hypot(p.v, .01); p.pitch = damp(p.pitch, Math.atan2(p.vy, sp), 5, dt); p.p[1] += p.vy * dt; p.p[0] += Math.cos(p.yaw) * p.v * .8 * dt; p.p[2] -= Math.sin(p.yaw) * p.v * .8 * dt; p.leap = true; p.turn = damp(p.turn, 0, 4, dt); p.climb = damp(p.climb, 0, 3, dt); p.roll = damp(p.roll, -I.turn * .8, 2, dt); p.air = 1; if (!p.flew && p.p[1] > L * .16) { p.flew = true; this.note('leap'); } }
    else {
      if (p.leap) { p.leap = false; p.flew = false; this.say('splash', { x: p.p[0], z: p.p[2], n: clamp(-p.vy / 6) * p.s * 2.2 + .3 }); }
      let ty = -I.turn * nimble, tp = I.climb * 1.15; if (p.aim) { const a = aim(p, p.aim); if (a.d > .2) { ty = clamp(wrapPi(a.yaw - p.yaw) * 6, -2.4, 2.4); tp = a.pitch; } if (p.lunge <= 0) p.aim = null; }
      p.turn = damp(p.turn, ty, p.aim ? 12 : 4.5, dt); const op = p.pitch; p.yaw = wrapPi(p.yaw + p.turn * dt); const roof = top - .10 * L, room = (bed(p.p[0], p.p[2]) + .11 * L + .6); if (tp > 0 && !burst && p.lunge <= 0) tp *= clamp((roof - y) / (L * .30) + .05); if (tp < 0) tp *= clamp((y - room) / (L * .4 + 1)); p.pitch = damp(p.pitch, clamp(tp, -1.25, 1.2), p.aim ? 11 : lerp(4.5, 2.6, smooth(2, 11, L)), dt); p.climb = (p.pitch - op) / Math.max(dt, 1e-4); p.roll = damp(p.roll, -p.turn * .42 / Math.max(.6, nimble), 4, dt);
      const f = ahead(p), v = p.v; p.p[0] += f[0] * v * dt; p.p[1] += f[1] * v * dt; p.p[2] += f[2] * v * dt; p.vy = f[1] * v; if (p.p[1] < room) { p.p[1] = damp(p.p[1], room, 8, dt); } if (p.p[1] > roof && !burst && p.lunge <= 0) p.p[1] = damp(p.p[1], roof, 3, dt); else if (p.p[1] > top + .05 * L) p.vy = Math.min(p.vy * 1.0, 8.5);
      // breath
      const head = p.p[1] + f[1] * L * .3 + .03 * L; if (I.climb > -.12 && y > top - .42 * L - .5 && p.air < .97 && !p.aim) p.p[1] += (roof - p.p[1]) * (1 - Math.exp(-dt * 1.6)); if (head > top - .15 * L) { if (p.air < .82) { this.say('breath', { x: p.p[0] + f[0] * L * .3, z: p.p[2] + f[2] * L * .3, L }); this.note('breath'); } p.air = Math.min(1, p.air + dt * .9); } else p.air -= dt / (62 + 6 * L) * (burst ? 1.7 : 1);
      if (p.air <= 0) { p.air = 0; p.choke = (p.choke || 0) - dt; if (p.choke <= 0) { p.choke = 1; this._hurt(.09, 'drown'); } } else if (p.air < .28 && !p.warned) { p.warned = true; this.say('warn', { what: 'air' }); } if (p.air > .6) p.warned = false;
      if (-p.p[1] > this.tally.deep) this.tally.deep = -p.p[1]; if (-p.p[1] > 44) this.note('bends'); if (p.p[1] - bed(p.p[0], p.p[2]) < 6 + L * .2) this.note('floor');
    }
    // ---- mouth
    const f = ahead(p), m = [p.p[0] + f[0] * L * .33, p.p[1] + f[1] * L * .33, p.p[2] + f[2] * L * .33]; p.mouth = m; const reach = .55 + .085 * L; this.target = this._prey(m, f, reach);
    if (I.act && p.cool <= 0) { p.cool = .55; p.lunge = .34; p.snap = .34; p.bite = 1; const q = this._prey(m, f, reach * 2.6); if (q) p.aim = q.at; this.say('snap'); } if (p.snap > 0) { p.snap -= dt; if (this._chew(m, reach * 1.25)) { p.snap = 0; p.lunge = Math.min(p.lunge, .08); } }
    p.bite = damp(p.bite, p.snap > 0 ? 1 : this.target && this.target.d < reach * 2.2 ? .45 : .02, p.snap > 0 ? 22 : 7, dt); p.belly = Math.max(0, p.belly - dt / (this.carry > 0 ? 190 : 255) * (burst ? 1.6 : 1)); if (p.belly <= 0) { p.hollow = (p.hollow || 2) - dt; if (p.hollow <= 0) { p.hollow = 3; this._hurt(.05, 'starve'); } } else if (p.belly < .22 && !p.peck) { p.peck = true; this.say('warn', { what: 'belly' }); } if (p.belly > .4) p.peck = false;
  }
  /** What the jaws could reach: the best thing in front. */
  _prey(m, f, reach) {
    let best = null, bs = 1e9; const L = this.p.L, look = (at, w, o) => { const dx = at[0] - m[0], dy = at[1] - m[1], dz = at[2] - m[2], d = Math.hypot(dx, dy, dz), c = (dx * f[0] + dy * f[1] + dz * f[2]) / (d || 1); if (d > reach * 1.8 + 2 || c < .3 && d > reach * .6) return; const s = d * (1.7 - c) / w; if (s < bs) { bs = s; best = { at, d, ...o }; } };
    for (const h of this.shoals) { const k = SHOALS[h.kind]; if (k.L > L * .55 || dist(h.p, m) > h.R * 2.2 + reach * 3) continue; for (const q of h.f) { const a = this.fish(h, q); look(a, 1, { shoal: h, f: q, kind: h.kind }); } }
    for (const b of this.beasts) { if (b.mate || b.kin) continue; const r = b.L * .22; if (dist(b.p, m) > reach * 2 + 3 + r) continue; look(b.p, b.hp <= 0 ? 1.1 : 1.3, { beast: b, kind: b.kind }); if (best && best.beast === b) best.d = Math.max(0, best.d - r); } return best;
  }
  _chew(m, reach) {
    const p = this.p, L = p.L, M = kilos('tylosaurus', L); let hit = false;
    for (const h of this.shoals) { const S = SHOALS[h.kind]; if (S.L > L * .55 || dist(h.p, m) > h.R * 2.4 + reach + 2) continue; const most = S.L < L * .07 ? 3 : 1; let n = 0;
      for (let i = h.f.length - 1; i >= 0 && n < most; i--) { const q = this.fish(h, h.f[i]); if (Math.hypot(q[0] - m[0], q[1] - m[1], q[2] - m[2]) < reach + h.f[i].s * .3) { h.f.splice(i, 1); n++; hit = true; this._eat(h.kind, S.kg, q, M); } } if (n) { h.fear = 1; h.from = [...p.p, 9 + L * .5]; if (hit) return true; } }
    for (const b of this.beasts) { if (b.mate || b.kin) continue; const d = this._near(b, m); if (d > reach) continue; hit = true; const kg = this._kg(b);
      if (b.hp > 0) { const gulp = b.L < L * .36; const cut = gulp ? 1 : clamp(.62 * Math.pow(M / kg, .55), .08, 1); b.hp -= cut; b.sore = 1; b.mood = b.L > L * .9 ? 'hunt' : 'flee'; b.t = 5; b.from = p.id; this.say('bite', { at: m, kind: b.kind, n: cut }); if (b.hp <= 0) { this.tally.kills++; this.tally.big = Math.max(this.tally.big, b.L); b.meat = kg; b.hp = 0; b.mood = 'dead'; this.say('kill', { kind: b.kind, L: b.L, at: b.p.slice() }); this._learn(b.kind); if (gulp) { this._eat(b.kind, kg, m, M); b.meat = 0; b.gone = true; } } }
      else { const mouthful = Math.min(b.meat, M * .05 + 2); b.meat -= mouthful; this._eat(b.kind, mouthful, m, M); if (b.meat < 1) b.gone = true; }
      break; }
    this.beasts = this.beasts.filter((b) => !b.gone); return hit;
  }
  _kg(b) { return b.kind === 'pteranodon' ? 42 * Math.pow(b.L / 6, 3) : kilos(b.kind, b.L); }
  _near(b, m) { const f = ahead(b); let d = 1e9; for (const k of [-.32, -.1, .12, .34]) d = Math.min(d, Math.hypot(b.p[0] + f[0] * b.L * k - m[0], b.p[1] + f[1] * b.L * k - m[1], b.p[2] + f[2] * b.L * k - m[2])); return d - b.L * .085; }
  _eat(kind, kg, at, M) {
    const p = this.p, share = kg / M; p.belly = Math.min(1, p.belly + .10 * Math.pow(share / .01, .5) * (SHOALS[kind] ? .62 : 1)); p.hp = Math.min(1, p.hp + .015); if (SHOALS[kind]) { this.tally.fish++; this._learn(kind); } const b = p.L; if (p.L < MOST) { const room = smooth(MOST + .6, GROWN - 1, p.L) * .9 + .1; p.L = Math.min(MOST, p.L + clamp(.155 * Math.pow(share / .01, .42), .012, .62) * room * (.55 + .05 * p.L)); } p.s = p.L / 12;
    this.ate[kind] = (this.ate[kind] || 0) + 1; this.say('eat', { kind, kg, at: [...at].slice(0, 3) }); if (b < 4 && p.L >= 4) this.say('grow', { L: 4 }); if (b < 6 && p.L >= 6) this.say('grow', { L: 6 }); if (b < GROWN && p.L >= GROWN) { this.say('grow', { L: GROWN }); this.note('grown'); this.wait = 6; } if (b < 11 && p.L >= 11) this.note('giant');
  }
  _learn(k) { this.note({ silver: 'smallfry', enchodus: 'enchodus', gillicus: 'gillicus', squid: 'squid', ammonite: 'ammonite', hesperornis: 'hesper', platecarpus: 'cousin', xiphactinus: 'xiph', squalicorax: 'crow', cretoxyrhina: 'ginsu', protostega: 'turtle', dolichorhynchops: 'dolly', styxosaurus: 'styx', tylosaurus: 'rival', pteranodon: 'ptero' }[k]); }

  // ------------------------------------------------------------- Pteranodon
  _fly(dt, I) {
    const p = this.p, s = p.s = p.L / SPAN, vc = 10.8 * Math.pow(s, .32), sea = swell(p.p[0], p.p[2], this.t), h = p.p[1] - sea; p.cool = Math.max(0, p.cool - dt); p.sore = Math.max(0, (p.sore || 0) - dt * 1.6); this.air = lift(p.p[0], p.p[1], p.p[2], this.t);
    p.belly = Math.max(0, p.belly - dt / 250); if (p.belly <= 0) { p.hollow = (p.hollow || 2) - dt; if (p.hollow <= 0) { p.hollow = 3; this._hurt(.05, 'starve'); } } else if (p.belly < .22 && !p.peck) { p.peck = true; this.say('warn', { what: 'belly' }); } if (p.belly > .4) p.peck = false;
    if (p.state === 'air') {
      const can = p.wind > .02 && !p.spent; if (p.wind <= .02) { if (!p.spent) this.say('warn', { what: 'wind' }); p.spent = true; } if (p.wind > .2) p.spent = false; const flap = I.burst && can && !I.stoop, stoop = I.stoop && h > 1.5 * s; p.flap = damp(p.flap, flap ? 1 : 0, 7, dt); p.fold = damp(p.fold, stoop ? 1 : 0, 6, dt);
      p.wind = clamp(p.wind + dt * (flap ? -.036 : .034 + .05 * clamp(this.air / 1.6))); if (flap && p.beatT !== undefined) { p.beatT -= dt; if (p.beatT <= 0) { p.beatT = .62 * Math.sqrt(s); this.say('wing'); } } else p.beatT = 0;
      // stick: bank and nose. Let go and it finds its best glide.
      const bank = clamp(I.turn, -1, 1) * 1.02; p.roll = damp(p.roll, bank * (1 - p.fold * .6), 3.6, dt); let tp = I.climb >= 0 ? lerp(flap ? .16 : -.045, flap ? .55 : .42, I.climb) : lerp(flap ? .16 : -.045, -.85, -I.climb); if (stoop) tp = -1.28; if (p.v < vc * .68 && !stoop) tp = Math.min(tp, lerp(-.28, .1, clamp((p.v / vc - .5) / .18)));
      // the last couple of metres: it will not fly into the sea unless told to
      const low = 1.05 * s + .30, sink = p.v * Math.sin(p.pitch); if (!stoop && p.dipT > 0) { tp = clamp((low * .78 - h) * .5 - sink * .05, -.3, .3); } else if (!stoop && p.v > vc * .6 && !I.land && h < low + Math.max(0, -sink) * 1.1) tp = Math.max(tp, clamp((low - h) * .55 - sink * .06, -.06, .4));
      const op = p.pitch; p.pitch = damp(p.pitch, tp, stoop ? 4.2 : 3.0, dt); p.climb = (p.pitch - op) / Math.max(dt, 1e-4); p.turn = -G * Math.tan(p.roll) / Math.max(p.v, vc * .55) * .92; p.yaw = wrapPi(p.yaw + p.turn * dt);
      const q = p.v / vc, load = 1 / Math.max(.45, Math.cos(p.roll)), eff = 1 - .38 * Math.exp(-Math.max(h, 0) / (2.2 * s)), drag = G * .062 * (.52 * q * q * (1 - .55 * p.fold) + .48 * load * load / Math.max(q * q, .2)) * eff; p.v = clamp(p.v + dt * (-G * Math.sin(p.pitch) - drag + p.flap * (4.1 - 1.7 * q)), vc * .42, 31); p.brake = clamp(1.25 - q * 1.3) * (1 - p.fold);
      const c = Math.cos(p.pitch); p.p[0] += Math.cos(p.yaw) * c * p.v * dt; p.p[2] -= Math.sin(p.yaw) * c * p.v * dt; p.p[1] += (p.v * Math.sin(p.pitch) + this.air * (1 - p.fold)) * dt; if (p.p[1] > this.tally.high) this.tally.high = p.p[1];
      if (this.air > 1.4) { this.rise = (this.rise || 0) + dt; if (this.rise > 4) this.note('thermal'); } else this.rise = 0; if (p.p[1] > BASE - 24) this.note('cloud'); if (stoop && p.v > 20) this.note('stoop'); if (h < 2.2 * s + .5 && q > .7 && !flap) { this.skim = (this.skim || 0) + dt; if (this.skim > 3.5) this.note('cushion'); } else this.skim = 0;
      // dip for a fish on the wing
      if (I.act && p.cool <= 0 && h < 3.2 * s + 2.2) { p.dipT = .95; p.cool = 1.15; p.got = false; this.say('dip'); } p.dipT = Math.max(0, (p.dipT || 0) - dt); p.dip = damp(p.dip, p.dipT > 0 ? 1 : 0, 9, dt); p.bite = damp(p.bite, p.dipT > 0 ? 1 : 0, 12, dt); if (p.dipT > 0 && p.dipT < .8 && !p.got && h < 2.0 * s + .9) { const f = ahead(p), m = [p.p[0] + f[0] * .9 * s, sea - .35, p.p[2] + f[2] * .9 * s]; if (this._peck(m, 1.25 + .75 * s, 'skim')) { p.got = true; p.dipT = Math.min(p.dipT, .3); } else if (!p.wake) { p.wake = true; this.say('rill', { x: m[0], z: m[2] }); } } if (p.dipT <= 0) p.wake = false;
      if (h < .20 * s + .05) { const hard = Math.max(0, -p.v * Math.sin(p.pitch)); if (p.fold > .35) { p.state = 'under'; p.wet = 0; p.got = 0; p.vy = -Math.min(7, hard * .32); p.v = 2.6; this.say('plunge', { x: p.p[0], z: p.p[2], n: clamp(hard / 18, .3, 1) }); this.note('plunge'); } else { p.state = 'sea'; p.sea = 0; this.say('splash', { x: p.p[0], z: p.p[2], n: .25 + .3 * clamp(hard / 5) }); if (hard > 7) this._hurt(.10, 'crash'); } p.dipT = 0; p.flap = 0; }
    } else if (p.state === 'under') {
      p.wet += dt; p.fold = damp(p.fold, .8, 5, dt); p.vy += dt * 7.2; p.vy *= Math.exp(-dt * 1.1); p.p[1] += p.vy * dt; p.v = damp(p.v, 1.2, 1.5, dt); p.p[0] += Math.cos(p.yaw) * p.v * dt; p.p[2] -= Math.sin(p.yaw) * p.v * dt; p.pitch = damp(p.pitch, p.vy < 0 ? -.9 : .45, 4, dt); p.roll = damp(p.roll, 0, 5, dt); p.turn = 0; p.bite = damp(p.bite, p.wet < .9 ? 1 : 0, 10, dt); p.dip = damp(p.dip, 0, 6, dt); if (p.wet < 1.0 && p.got < 3) { const f = ahead(p); p.got += this._peck([p.p[0] + f[0] * .8 * s, p.p[1] + f[1] * .8 * s - .2, p.p[2] + f[2] * .8 * s], 1.9 + .9 * s, 'dive'); } if (p.p[1] > sea - .05 && p.wet > .25) { p.state = 'sea'; p.sea = 0; this.say('splash', { x: p.p[0], z: p.p[2], n: .3 }); }
    } else { // afloat
      p.sea += dt; p.fold = damp(p.fold, 0, 5, dt); p.sit = damp(p.sit, 1, 6, dt); p.flap = damp(p.flap, 0, 8, dt); p.p[1] = damp(p.p[1], sea + .03 * s, 10, dt); p.pitch = damp(p.pitch, .04 + .05 * Math.sin(this.t * 1.3), 4, dt); p.roll = damp(p.roll, .06 * Math.sin(this.t * .9), 4, dt); p.v = damp(p.v, .5 + .5 * Math.max(0, I.climb), 1.5, dt); p.turn = -I.turn * .9; p.yaw = wrapPi(p.yaw + p.turn * dt); p.p[0] += Math.cos(p.yaw) * p.v * dt; p.p[2] -= Math.sin(p.yaw) * p.v * dt; p.wind = clamp(p.wind + dt * .085); p.brake = 0; if (p.sea > 2) this.note('afloat');
      const peck = I.act && p.cool <= 0; if (peck) { p.cool = .8; p.dipT = .5; p.got = false; } p.dipT = Math.max(0, (p.dipT || 0) - dt); p.dip = damp(p.dip, p.dipT > 0 ? .9 : 0, 10, dt); p.bite = damp(p.bite, p.dipT > 0 ? .8 : 0, 12, dt); if (p.dipT > .1 && !p.got) { const f = ahead(p); if (this._peck([p.p[0] + f[0] * .9 * s, -.5, p.p[2] + f[2] * .9 * s], 1.3 + .6 * s, 'sit')) { p.got = true; p.dipT = .1; } }
      if (I.burst && p.sea > .45) { if (p.wind < .10) { if (!p.tired) { p.tired = true; this.say('warn', { what: 'launch' }); } } else { p.tired = false; p.state = 'air'; p.wind -= .09; p.v = vc * 1.02; p.pitch = .42; p.p[1] = sea + .75 * s + .2; p.flap = 1; this.say('launch', { x: p.p[0], z: p.p[2] }); this.note('launch'); } } else p.tired = false;
    }
    if (p.state !== 'sea') p.sit = damp(p.sit, 0, 7, dt); p.belt = (p.belt || 0) + dt;
    let near = null, nd = 260; for (const q of this.shoals) { if (!q.top || q.f.length < 3) continue; const d = Math.hypot(q.p[0] - p.p[0], q.p[2] - p.p[2]); if (d < nd) { nd = d; near = q; } } this.mark = near; this.markD = nd; this.canDip = p.state === 'air' && h < 3.2 * s + 2.2 && near && nd < near.R * 1.5 + 5; if (p.state === 'air' && near && nd < 32 && h < 34) this.note('birds');
  }
  _peck(m, reach, how) {
    for (const h of this.shoals) { const S = SHOALS[h.kind]; if (h.kind === 'squid' || h.kind === 'ammonite' || h.kind === 'enchodus' && this.p.L < 3.4 || S.L > 1.2 || Math.hypot(h.p[0] - m[0], h.p[2] - m[2]) > h.R * 2 + reach + 1) continue; let n = 0; const most = how === 'dive' ? 3 : 1;
      for (let i = h.f.length - 1; i >= 0 && n < most; i--) { const q = this.fish(h, h.f[i]); if (Math.hypot(q[0] - m[0], (q[1] - m[1]) * .55, q[2] - m[2]) < reach) { h.f.splice(i, 1); n++; this._swallow(h.kind, S.kg, [q[0], q[1], q[2]], how); } } if (n) { h.fear = Math.min(1, h.fear + .35); h.from = [m[0], m[1], m[2], 3.2]; return n; } } return 0;
  }
  _swallow(kind, kg, at, how) {
    const p = this.p, full = ADULT[p.sex], b = p.L; p.belly = Math.min(1, p.belly + clamp(.115 * Math.pow(kg / .45, .5) * Math.pow(3 / (p.L + .6), .8), .03, .4)); p.hp = Math.min(1, p.hp + .02); this.tally.fish++; if (p.L < full) p.L = Math.min(full, p.L + (full - FLEDGED) * .029 * Math.min(2.5, Math.pow(kg / .45, .4)) * (how === 'skim' ? 1.25 : 1)); p.s = p.L / SPAN; this.ate[kind] = (this.ate[kind] || 0) + 1; this.say('eat', { kind, kg, at, how }); this.note(how === 'skim' ? 'dipfeed' : 'fishbones');
    if (b < 3 && p.L >= 3) this.say('grow', { L: 3 }); if (b < full && p.L >= full) { this.say('grow', { L: full }); this.note(p.sex === 'm' ? 'crest' : 'female'); this.wait = 5; }
  }

  // ---------------------------------------------------------------- everyone else
  _world(dt) {
    const p = this.p, t = this.t;
    for (const h of this.shoals) { const S = SHOALS[h.kind]; h.fear = Math.max(0, h.fear - dt * .28); h.yaw += (Math.sin(t * .13 + h.id) * .25) * dt; let v = S.go * (.5 + 2.1 * h.fear), d = dist(h.p, p.p), scare = this.life === 'tylo' ? (2.2 + p.L * .46) * (.55 + .75 * p.effort) : 3.0; const wet = p.p[1] < 1;
      h.from = null; if (wet && d < h.R + scare * 1.6 && this.phase === 'life') { h.from = [p.p[0], p.p[1], p.p[2], scare]; if (d < h.R * .8 + scare && h.kind !== 'ammonite') { h.fear = Math.min(1, h.fear + dt * 2.2); h.yaw += wrapPi(Math.atan2(-(h.p[2] - p.p[2]), h.p[0] - p.p[0]) - h.yaw) * (1 - Math.exp(-dt * 2)); } }
      else for (const b of this.beasts) if (b.hunger === h.id && dist(b.p, h.p) < h.R + 6) { h.from = [...b.p, 3.5 + b.L * .4]; h.fear = Math.min(1, h.fear + dt); }
      h.p[0] += Math.cos(h.yaw) * v * dt; h.p[2] -= Math.sin(h.yaw) * v * dt; if (!h.top) h.p[1] = clamp(h.p[1] + Math.sin(t * .09 + h.id * 2) * .22 * dt - (h.fear > .5 && p.p[1] > h.p[1] ? 1.4 * dt : 0), Math.max(S.deep[0], bed(h.p[0], h.p[2]) + 2), S.deep[1]); }
    for (const l of this.logs) { l.p[1] = swell(l.p[0], l.p[2], t) * .9 - .04 * l.s; l.yaw += .01 * dt; }
    for (const b of this.beasts) b.kind === 'pteranodon' ? this._glide(b, dt) : this._think(b, dt); this.beasts = this.beasts.filter((b) => !b.gone);
  }
  _glide(b, dt) { // another Pteranodon: circles in rising air, or sits on the water
    const p = this.p, t = this.t; if (b.hp <= 0) { b.p[1] = damp(b.p[1], swell(b.p[0], b.p[2], t), 3, dt); b.sit = 1; b.meat -= dt * .1; return; }
    if (b.state === 'sit') { b.p[1] = swell(b.p[0], b.p[2], t) + .02; b.sit = 1; b.yaw += .05 * dt; b.pitch = .04; const d = dist(b.p, p.p); if (this.life === 'tylo' && (d < 9 + p.L * .5 && p.effort > .5 || d < 6)) { b.fright = (b.fright || 0) + dt; if (b.fright > .55) { b.state = 'up'; b.v = 9; b.pitch = .4; this.say('splash', { x: b.p[0], z: b.p[2], n: .3 }); } } return; }
    b.sit = damp(b.sit, 0, 5, dt); if (b.state === 'up') { b.flap = damp(b.flap, 1, 6, dt); b.pitch = damp(b.pitch, .22, 1, dt); b.p[1] += Math.sin(b.pitch) * b.v * dt + dt * .8; b.p[0] += Math.cos(b.yaw) * b.v * dt; b.p[2] -= Math.sin(b.yaw) * b.v * dt; if (b.p[1] > 70) b.gone = true; return; }
    let want, h = b.p[1]; if (b.mate) { const side = [p.p[0] + Math.sin(p.yaw) * 7, p.p[1] + 2.5, p.p[2] + Math.cos(p.yaw) * 7], a = aim(b, side); want = a.yaw; b.v = damp(b.v, clamp(p.v + (a.d - 6) * .22, 8, 17), 2, dt); b.pitch = damp(b.pitch, clamp(a.pitch, -.5, .45), 2, dt); b.flap = damp(b.flap, a.d > 16 || b.pitch > .1 ? .9 : 0, 3, dt); if (p.state !== 'air') { want = Math.atan2(-(b.p[2] - p.p[2]), b.p[0] - p.p[0]) + 1.5; b.pitch = clamp((p.p[1] + 16 - h) * .05, -.3, .3); } }
    else { const th = (b.th && b.t > 0) ? b.th : (b.t = 20, b.th = thermals(b.p[0], b.p[2], t).filter((c) => c.life > .4).sort((a, c) => Math.hypot(a.x - b.p[0], a.z - b.p[2]) - Math.hypot(c.x - b.p[0], c.z - b.p[2]))[0]); b.t -= dt; const cx = th ? th.x : b.home[0], cz = th ? th.z : b.home[1], dx = b.p[0] - cx, dz = b.p[2] - cz, d = Math.hypot(dx, dz), r = 38; const tang = Math.atan2(-dz, dx) + Math.sign(b.w) * (Math.PI / 2 + clamp((d - r) / 30, -.8, 1.3)); want = tang; b.v = damp(b.v, 10.5, 1, dt); b.pitch = damp(b.pitch, h > BASE - 30 ? -.16 : h < 30 ? .12 : -.02, .7, dt); b.flap = damp(b.flap, h < 34 ? .9 : 0, 2, dt); b.p[1] += clamp(lift(b.p[0], h, b.p[2], t), 0, 2.2) * .5 * dt; }
    const e = clamp(wrapPi(want - b.yaw) * 1.2, -.9, .9); b.turn = damp(b.turn, e, 2.5, dt); b.yaw = wrapPi(b.yaw + b.turn * dt); b.roll = damp(b.roll, -b.turn * .95, 4, dt); const c = Math.cos(b.pitch); b.p[0] += Math.cos(b.yaw) * c * b.v * dt; b.p[2] -= Math.sin(b.yaw) * c * b.v * dt; b.p[1] = Math.max(3, b.p[1] + Math.sin(b.pitch) * b.v * dt);
  }
  /** Does b mean the player harm? A reason, or ''. */
  _menace(b) {
    const p = this.p, L = p.L; if (this.life === 'ptera') return p.state === 'sea' && (b.kind === 'cretoxyrhina' || b.kind === 'squalicorax' || b.kind === 'xiphactinus') ? 'afloat' : '';
    if (b.mate || b.kin) return ''; if (b.kind === 'cretoxyrhina') return b.L > L * .62 ? 'shark' : ''; if (b.kind === 'xiphactinus') return L < 2.9 ? 'fish' : ''; if (b.kind === 'squalicorax') return L < 2.5 || p.hp < .3 && L < 6 ? 'crow' : ''; if (b.kind === 'tylosaurus') return b.L > L * 1.02 && L > 3.2 ? 'mosasaur' : ''; if (b.kind === 'platecarpus') return L < 2.6 && b.L > 4.6 ? 'mosasaur' : ''; return '';
  }
  _think(b, dt) {
    const p = this.p, C = CAST[b.kind], R = this.R; b.sore = Math.max(0, (b.sore || 0) - dt * 1.4); b.t -= dt; b.rest -= dt; b.bite = damp(b.bite, 0, 5, dt);
    if (b.hp <= 0) { b.limp = true; b.v = damp(b.v, 0, 1, dt); b.roll = damp(b.roll, 2.6, .5, dt); b.pitch = damp(b.pitch, 0, 1, dt); b.turn = 0; b.p[1] = Math.max(bed(b.p[0], b.p[2]) + .1 * b.L, b.p[1] - dt * .55); b.meat -= dt * .4; if (b.meat < 0) b.gone = true; return; }
    const d = dist(b.p, p.p), pw = this.phase === 'life', why = pw ? this._menace(b) : '', sea = swell(b.p[0], b.p[2], this.t); let goal = null, speed = C.go * Math.pow(b.s, .4), top = C.top * Math.pow(b.s, .3), eff = .28;
    // ---- moods
    const sight = this.life === 'ptera' ? 46 : 21 + b.L * 1.5; if (why && b.mood === 'cruise' && b.rest <= 0 && this.calm <= 0 && d < sight && b.hp > .45 && !this.beasts.some((q) => q !== b && q.mood === 'hunt' && q.prey === p.id)) { b.mood = 'hunt'; b.prey = p.id; b.t = 13; b.stalk = this.life === 'ptera' ? 2.6 + R() * 2 : 1.2; this.say('hunted', { kind: b.kind, id: b.id, L: b.L }); }
    const fearsIt = this.life === 'tylo' && pw && !why && !b.mate && !b.kin && b.mood !== 'hunt' && b.L < p.L * 1.15 && !(b.kind === 'styxosaurus' && p.L < 9); if (fearsIt && b.mood !== 'flee' && d < (5 + p.L * .9 + b.L * .6) * (.45 + .75 * p.effort)) { b.mood = 'flee'; b.t = 3 + R() * 3; }
    if (b.mood === 'hunt') {
      if (b.t < 0 || !pw || d > sight * 1.9 || b.hp < .4 || this.life === 'ptera' && p.state !== 'sea') { b.mood = b.hp < .4 ? 'flee' : 'cruise'; b.t = 6; b.rest = 14 + R() * 16; b.prey = 0; this.say('lost', { id: b.id }); }
      else { const reach = .38 * b.L + .25 * p.L * (this.life === 'tylo' ? 1 : .4); b.stalk -= dt; const lead = d / Math.max(4, b.v), f = this.life === 'tylo' ? ahead(p) : [0, 0, 0]; goal = [p.p[0] + f[0] * p.v * lead * .55, p.p[1] + f[1] * p.v * lead * .5 - (b.stalk > 0 ? 6 : 0), p.p[2] + f[2] * p.v * lead * .55]; speed = b.stalk > 0 ? top * .45 : top * (this.life === 'tylo' ? lerp(.66, .84, clamp(p.L / 7)) : .8); eff = 1; if (d < reach + 3) b.bite = damp(b.bite, 1, 14, dt);
        if (d < reach && b.stalk <= 0) { const rel = kilos(b.kind, b.L) / (this.life === 'tylo' ? kilos('tylosaurus', p.L) : 60); this.say('bitten', { kind: b.kind, at: p.p.slice() }); this._hurt(this.life === 'ptera' ? (b.kind === 'squalicorax' ? .34 : .58) : clamp(.17 * Math.pow(rel, .33), .10, .42), b.kind, b); this.note(this.life === 'ptera' ? (b.kind === 'squalicorax' ? 'crowbite' : 'tooth') : b.kind === 'tylosaurus' ? 'facebite' : b.kind === 'cretoxyrhina' ? 'sharkbite' : 'small'); b.mood = 'pass'; b.t = 3.2; b.passes = (b.passes || 0) + 1; if (b.passes > 1 + R() * 2) { b.mood = 'cruise'; b.rest = 22 + R() * 18; b.passes = 0; b.prey = 0; this.calm = 16; this.say('lost', { id: b.id }); } b.away = b.yaw + (R() - .5) * .8; } } }
    else if (b.mood === 'pass') { goal = [b.p[0] + Math.cos(b.away) * 20, b.p[1] - 2, b.p[2] - Math.sin(b.away) * 20]; speed = top * .6; eff = .7; if (b.t < 0) { b.mood = 'hunt'; b.t = 10; b.stalk = .2; } }
    else if (b.mood === 'flee') { const a = Math.atan2(-(b.p[2] - p.p[2]), b.p[0] - p.p[0]) + Math.sin(this.t * 1.6 + b.id) * .5; goal = [b.p[0] + Math.cos(a) * 24, b.p[1] + (b.air < .25 && C.air ? 8 : p.p[1] > b.p[1] ? -7 : 3), b.p[2] - Math.sin(a) * 24]; speed = top * (b.sore > 0 || d < 8 ? .86 : .68) * (b.hp < .5 ? .72 : 1); eff = .95; if (b.t < 0 || d > 48) { b.mood = 'cruise'; b.t = 4; } }
    else if (b.mate) { const side = [p.p[0] + Math.sin(p.yaw) * (1.4 + p.L * .22 + b.L * .22), p.p[1] - .5, p.p[2] + Math.cos(p.yaw) * (1.4 + p.L * .22 + b.L * .22)], a = aim(b, side); goal = a.d > 6 ? side : [side[0] + Math.cos(p.yaw) * 9, side[1] + Math.sin(p.pitch) * 9, side[2] - Math.sin(p.yaw) * 9]; speed = clamp(p.v + (a.d - 2) * .5, 1.5, 8); eff = .4; }
    else if (b.kin) { const q = b.slot, side = [p.p[0] - Math.cos(p.yaw) * (q * .9 - 1) + Math.sin(p.yaw) * (q % 2 ? 1 : -1) * (1.6 + p.L * .2), p.p[1] + Math.sin(this.t * .7 + q) * .8, p.p[2] + Math.sin(p.yaw) * (q * .9 - 1) + Math.cos(p.yaw) * (q % 2 ? 1 : -1) * (1.6 + p.L * .2)], a = aim(b, side); goal = a.d > 3 ? side : [b.p[0] + Math.cos(p.yaw) * 6, side[1], b.p[2] - Math.sin(p.yaw) * 6]; speed = clamp(p.v * .9 + (a.d - 2) * .7, 1, 7); eff = .5; }
    else { // going about its business
      if (C.air) { b.air -= dt / C.air; if (b.air < .2 && !b.rise) b.rise = true; if (b.rise) { goal = [b.p[0] + Math.cos(b.yaw) * 12, sea, b.p[2] - Math.sin(b.yaw) * 12]; if (b.p[1] > sea - .12 * b.L - .25) { b.air = 1; b.rise = false; if (d < 60) this.say('blow', { x: b.p[0] + Math.cos(b.yaw) * b.L * .35, z: b.p[2] - Math.sin(b.yaw) * b.L * .35, L: b.L }); } } }
      const meat = (b.kind === 'squalicorax' || b.kind === 'cretoxyrhina') && this.beasts.find((q) => q.hp <= 0 && q.meat > 5 && dist(q.p, b.p) < 70); if (!goal && meat) { b.bite = .5 + .5 * Math.sin(this.t * 6 + b.id); goal = meat.p; speed *= dist(meat.p, b.p) > 6 ? 1.9 : .8; if (dist(meat.p, b.p) < b.L * .7) meat.meat -= dt * b.L * 2.2; }
      if (!goal) { if (b.t < 0) { b.t = 5 + R() * 8; b.head = b.yaw + (R() - .5) * 2.2; b.deep = lerp(C.deep[0], C.deep[1], R()); if (b.home) { const a = Math.atan2(-(b.home[1] - b.p[2]), b.home[0] - b.p[0]); if (Math.hypot(b.home[0] - b.p[0], b.home[1] - b.p[2]) > 22) b.head = a; } const q = (b.kind === 'xiphactinus' || b.kind === 'dolichorhynchops' || b.kind === 'hesperornis' || b.kind === 'platecarpus') && R() < .5 && this.shoals.find((h) => dist(h.p, b.p) < 46 && SHOALS[h.kind].L < b.L * .5); b.hunger = q ? q.id : 0; } const sh = b.hunger && this.shoals.find((h) => h.id === b.hunger); if (sh) { goal = sh.p; speed *= 1.7; if (dist(sh.p, b.p) < sh.R) { b.hunger = 0; b.t = 3; b.bite = .8; } } else goal = [b.p[0] + Math.cos(b.head ?? b.yaw) * 20, clamp(b.deep ?? b.p[1], bed(b.p[0], b.p[2]) + 2.5, -.6), b.p[2] - Math.sin(b.head ?? b.yaw) * 20]; } }
    if (!goal) goal = [b.p[0] + Math.cos(b.yaw) * 20, b.p[1], b.p[2] - Math.sin(b.yaw) * 20]; const a = aim(b, goal), nim = C.turn * Math.pow(b.s, -.35) * (b.mood === 'hunt' ? 1.25 : b.mood === 'flee' ? 1.1 : .8), ty = clamp(wrapPi(a.yaw - b.yaw) * 2.2, -nim, nim), op = b.pitch; b.turn = damp(b.turn, ty, 4, dt); b.yaw = wrapPi(b.yaw + b.turn * dt); b.pitch = damp(b.pitch, clamp(a.pitch, -.9, .9), 2.4, dt); b.climb = (b.pitch - op) / Math.max(dt, 1e-4); b.roll = damp(b.roll, clamp(-b.turn * .35, -.7, .7), 3, dt); b.v = damp(b.v, speed, 1.8, dt); b.effort = damp(b.effort, eff, 3, dt);
    const f = ahead(b); for (let i = 0; i < 3; i++) b.p[i] += f[i] * b.v * dt; const room = bed(b.p[0], b.p[2]) + .1 * b.L + .4, roof = sea - (b.kind === 'hesperornis' ? .02 : .09 * b.L); if (b.p[1] < room) b.p[1] = room; if (b.p[1] > roof) { b.p[1] = damp(b.p[1], roof, 8, dt); b.pitch = Math.min(b.pitch, .05); }
    for (const q of this.beasts) if (q !== b && q.hp > 0 && q.kind !== 'pteranodon') { const dx = b.p[0] - q.p[0], dy = b.p[1] - q.p[1], dz = b.p[2] - q.p[2], r = (b.L + q.L) * .17, e = Math.hypot(dx, dy, dz) || 1; if (e < r) { b.p[0] += dx / e * (r - e) * dt * 2; b.p[1] += dy / e * (r - e) * dt * 2; b.p[2] += dz / e * (r - e) * dt * 2; } }
  }

  // ------------------------------------------------------------------- lineage
  _family(dt) {
    const p = this.p, tylo = this.life === 'tylo', grown = tylo ? p.L >= GROWN : p.L >= ADULT[p.sex] - .001; this.wait = Math.max(0, (this.wait ?? 0) - dt);
    if (grown && !this.carry && !this.mate && this.wait <= 0 && (tylo || p.state === 'air')) { const a = p.yaw + (this.R() - .5), D = tylo ? 46 : 120, q = [p.p[0] + Math.cos(a) * D, tylo ? clamp(p.p[1], -24, -5) : clamp(p.p[1] + 8, 20, 150), p.p[2] - Math.sin(a) * D]; const m = this.mate = this._beast(tylo ? 'tylosaurus' : 'pteranodon', q.slice(), { mate: true, keep: true }); m.p = q; m.sex = p.sex === 'm' ? 'f' : 'm'; if (tylo) { m.L = clamp(p.L * .96, 8, 11.5); m.s = m.L / 12; } else { m.L = ADULT[m.sex] * .98; m.s = m.L / SPAN; m.state = 'air'; m.sit = 0; } this.court = 0; this.say('suitor'); }
    const m = this.mate; if (m) { const d = dist(m.p, p.p), close = tylo ? 7 + p.L * .6 : 24; if (m.hp <= 0) { this.mate = null; this.wait = 60; } else { if (d < close) this.court = Math.min(1, this.court + dt / (tylo ? 13 : 11)); else this.court = Math.max(0, this.court - dt * .015); if (d > (tylo ? 150 : 420)) { m.p = [p.p[0] - Math.cos(p.yaw) * (tylo ? 40 : 90), tylo ? clamp(p.p[1], -24, -5) : p.p[1] + 6, p.p[2] + Math.sin(p.yaw) * (tylo ? 40 : 90)]; }
      if (this.court >= 1) { this.court = 0; this.mate = null; m.mate = false; m.keep = false; m.rest = 999; m.mood = 'cruise'; this.mated++; if (tylo) { this.carry = .001; this.say('paired'); this.note('livebirth'); } else { this.young = 1; this.line++; this.wait = 150; this.say('nest'); this.note('nest'); } } } }
    if (tylo && this.carry) { if (this.carry < 1) { this.carry = Math.min(1, this.carry + dt / 85); if (this.carry >= 1) this.say('due'); } else if (p.p[1] > swell(p.p[0], p.p[2], this.t) - .16 * p.L) { this.carry = 0; this.wait = 110; const n = 2 + Math.floor(this.R() * 3); this.young = n; this.line += n; for (let i = 0; i < n; i++) { const a = p.yaw + Math.PI + (i - 1) * .5; const k = this._beast('tylosaurus', [p.p[0] + Math.cos(a) * p.L * .3, 0, p.p[2] - Math.sin(a) * p.L * .3], { kin: true, keep: true, slot: i }); k.L = BORN * this.r(.92, 1.08); k.s = k.L / 12; k.p[1] = p.p[1] - .5; } this.kinT = 100; this.say('birth', { n }); this.note('pups'); } }
    if (this.kinT > 0) { this.kinT -= dt; if (this.kinT <= 0) { for (const b of this.beasts) if (b.kin) { b.kin = false; b.keep = false; b.mood = 'flee'; b.t = 9; } this.young = 0; this.say('leave'); } }
  }
  /** Begin again as one of your own young, in the same sea. */
  heir(seed) {
    const o = this.p, kin = this.beasts.find((b) => b.kin), n = new Sim(this.life, { seed: seed ?? Math.floor(this.R() * 1e6), gen: this.gen + 1, tally: this.tally, time: this.t, day: this.clock }); n.days = this.days; n.seen = this.seen; n.calm = 30;
    if (this.life === 'tylo') { const q = kin ? kin.p : o.p; n.p.p = [q[0], Math.min(-2, q[1]), q[2]]; n.p.yaw = o.yaw; n.p.belly = .7; } n.beasts = []; n.shoals = []; n._populate(true); if (this.life === 'tylo' && this.phase === 'life') { const m = n._beast('tylosaurus', [n.p.p[0] - 9, 0, n.p.p[2] + 5], { rest: 999, keep: false }); m.L = o.L; m.s = o.L / 12; m.p[1] = n.p.p[1] - 3; m.mother = true; m.kin = false; m.rest = 999; } n.start = this.start; return n;
  }
}
