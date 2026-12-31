// The life. Everything that happens to the animal is decided here, with no DOM
// and no WebGL, so the selftest can live eight years in a second and check that
// each ending is reachable and each injury has a cause.
//
// Units are metres, seconds and kilograms. One game year is YEAR seconds long.

import { clamp, lerp, smooth, damp, wrapPi, rng, noise2, TAU } from './math.js';
import { riverX, across, HALF, DUNE_X, duneness } from './world.js';
import { ANIMALS } from './anatomy.js';

export const YEAR = 78, YEARS = 8, ADULT = 372;
export const START_MASS = 92, GROWTH = 35;       // kg, and kg a year when well fed (Tkach 1996: 30–35)
export const LAST_WALK = 42;

/** The eight afflicted bones of UCMP 37302, in the order Senter & Juengst (2016) take them. */
export const INJURIES = ['Lscap', 'Lrad', 'Lulna', 'Lthumb', 'Rhum', 'Rrad', 'Rmc3', 'Rdig3'];

const KINDS = {
  scutellosaurus: { r: 0.22, hp: 8, meat: 30, see: 15, fast: 7.0, slow: 0.7, turn: 6 },
  syntarsus: { r: 0.4, hp: 26, meat: 48, see: 13, fast: 8.5, slow: 1.3, turn: 4.5 },
  kayentatherium: { r: 0.34, hp: 20, meat: 42, see: 9, fast: 4.4, slow: 0.5, turn: 3.4 },
  sarahsaurus: { r: 0.62, hp: 100, meat: 170, see: 15, fast: 5.2, slow: 0.6, turn: 1.6 },
  kayentachelys: { r: 0.2, hp: 999, meat: 0, see: 4, fast: 0.35, slow: 0.12, turn: 0.8 },
  calsoyasuchus: { r: 0.5, hp: 999, meat: 0, see: 8, fast: 2.6, slow: 0.0, turn: 1.2 },
  dilophosaurus: { r: 0.6, hp: 100, meat: 170, see: 30, fast: 9.0, slow: 1.2, turn: 2.2 },
};

export const waterLevel = (t, dry) => {
  const wet = -0.20, low = dry ? -1.62 : -1.18;
  return lerp(low, wet, smooth(0.0, 0.13, t)) + (low - wet) * smooth(0.40, 0.90, t);
};
export const isDrought = (year) => year === 4 || year === 7;

let uid = 0;
class Beast {
  constructor(kind, x, z, mass, yaw = 0) {
    this.id = ++uid; this.kind = kind; this.k = KINDS[kind]; this.x = x; this.z = z; this.yaw = yaw; this.v = 0; this.yawRate = 0; this.mass = mass;
    this.hp = this.k.hp; this.meat = this.k.meat; this.state = 'idle'; this.t = 0; this.goal = null; this.dead = 0; this.deadT = 0;
    this.neck = 0; this.look = 0; this.jaw = 0; this.lunge = 0; this.clutch = 0; this.display = 0; this.rest = 0; this.crouch = 0; this.shake = 0;
  }
  get s() { return Math.cbrt(this.mass / ANIMALS[this.kind].massRef); }
  get alive() { return !this.gone && !this.deadT; }
}

export class Sim {
  constructor(world, seed = 1) {
    this.W = world; this.r = rng(seed); this.t = 0; this.events = []; this.phase = 'life'; this.injuries = {}; this.strain = 0; this.notes = new Set();
    const [x, z] = world.spot(this.r, (x, z, a, h) => a > 24 && a < 45 && h > 0.8 && Math.abs(z) < 60 && x > riverX(z) && x < 60);
    this.p = new Beast('dilophosaurus', x, z, START_MASS, Math.PI); this.p.player = true;
    this.energy = 72; this.health = 100; this.stamina = 1; this.bite = 0; this.stun = 0; this.grapple = null; this.duel = null; this.swallow = 0; this.printsMud = 0; this.eaten = {}; this.cause = null; this.fastest = 0; this.duels = 0; this.drinks = 0;
    this.beasts = []; this.spawnAll(); this.shoals = []; for (let i = 0; i < 9; i++) this.shoals.push(this._shoal());
    this.year = 1; this.water = waterLevel(0.05, false); this.tick = 0;
  }
  // ------------------------------------------------------------ housekeeping
  say(type, data = {}) { this.events.push({ type, ...data }); }
  note(id) { if (!this.notes.has(id)) { this.notes.add(id); this.say('note', { id }); } }
  drain() { const e = this.events; this.events = []; return e; }
  get season() { return clamp((this.t - (this.year - 1) * YEAR) / YEAR, 0, 0.999); }
  get age() { return this.t / YEAR; }
  _shoal() { const z = (this.r() - 0.5) * 520, x = riverX(z) + (this.r() - 0.5) * 12, f = []; for (let i = 0; i < 6; i++) f.push({ a: this.r() * TAU, r: 0.5 + this.r() * 1.6, w: 0.5 + this.r() * 0.7, s: 0.5 + this.r() * 0.6 }); return { x, z, n: 6, scare: 0, f, home: z }; }
  spawn(kind, n, test, mass, spread = 5) {
    const P = this.p, [x, z] = this.W.spot(this.r, (x, z, a, h) => test(x, z, a, h) && Math.hypot(x - P.x, z - P.z) > (this.t > 1 ? 85 : 22)); const out = [];
    for (let i = 0; i < n; i++) { const b = new Beast(kind, x + (this.r() - .5) * spread, z + (this.r() - .5) * spread, mass * (0.8 + this.r() * 0.35), this.r() * TAU); b.home = [x, z]; b.herd = out; out.push(b); this.beasts.push(b); } return out;
  }
  spawnAll() {
    const flat = (lo, hi) => (x, z, a, h) => a > lo && a < hi && h > 0.6 && x < DUNE_X - 25 && x > -250;
    this.places = { flat };
    this.spawn('scutellosaurus', 5, (x, z, a, h) => flat(26, 70)(x, z, a, h) && Math.hypot(x - this.p.x, z - this.p.z) < 60, 5); this.spawn('scutellosaurus', 5, flat(30, 120), 5); this.spawn('scutellosaurus', 4, flat(30, 120), 5);
    this.spawn('sarahsaurus', 2, (x, z, a, h) => flat(35, 90)(x, z, a, h) && Math.hypot(x - this.p.x, z - this.p.z) > 60, 180, 9); this.spawn('sarahsaurus', 2, flat(40, 130), 180, 9);
    this.spawn('syntarsus', 4, flat(40, 130), 28); for (let i = 0; i < 4; i++) this.spawn('kayentatherium', 1, flat(12, 40), 12);
    for (let i = 0; i < 3; i++) this.spawn('kayentachelys', 1, (x, z, a, h) => a < 9 && h > -0.7 && h < 0.6, 6); for (let i = 0; i < 2; i++) this.spawn('calsoyasuchus', 1, (x, z, a, h) => a < 7 && h > -0.8 && h < 0.4, 60);
    for (const z0 of [-165, 170]) { const [r] = this.spawn('dilophosaurus', 1, (x, z, a, h) => flat(24, 60)(x, z, a, h) && Math.abs(z - z0) < 40, 300); r.rival = true; r.state = 'roam'; }
  }
  hurt(n, cause) { if (this.phase === 'over') return; this.health = clamp(this.health - n, 0, 100); this.cause = cause; this.say('hurt', { n, cause }); }
  injure(id) { if (this.injuries[id]) return false; this.injuries[id] = this.year; this.say('injury', { id }); return true; }
  get armL() { return ['Lscap', 'Lrad', 'Lulna', 'Lthumb'].filter((k) => this.injuries[k]).length / 4; }
  get armR() { return ['Rhum', 'Rrad', 'Rmc3', 'Rdig3'].filter((k) => this.injuries[k]).length / 4; }
  get grip() { return 1 - 0.42 * this.armL - 0.42 * this.armR; }
  get injuryCount() { return Object.keys(this.injuries).length; }

  // ------------------------------------------------------------------- a frame
  /** input: { mx, mz (world-space heading, length ≤ 1), run, bite, clutch, display, rest } */
  step(dt, input) {
    if (this.phase === 'over') { this.p.deadT += dt; this.p.dead = damp(this.p.dead, 1, 3, dt); return; }
    this.t += dt; this.tick++;
    if (this.phase === 'life') {
      const y = Math.floor(this.t / YEAR) + 1;
      if (y > this.year) { if (y > YEARS) { this.phase = 'last'; this.lastT = LAST_WALK; this.say('last'); } else { this._newYear(y); } }
    } else { this.lastT -= dt; if (this.lastT <= 0) this._fall('age'); }
    const t = this.phase === 'last' ? 0.96 : this.season, dry = isDrought(this.year);
    let w = waterLevel(t, dry); if (this.flood > 0) { this.flood -= dt; w += 0.75 * smooth(0, 3, this.flood) * smooth(16, 13, this.flood); } this.water = this.W.water = damp(this.water, w, 1.2, dt);
    if (this.ash > 0) this.ash -= dt; if (this.year === 2 && !this.ashed && t > 0.52) { this.ashed = true; this.ash = 24; this.say('ash'); this.note('ash'); }
    if (this.year === 5 && !this.flooded && t > 0.12) { this.flooded = true; this.flood = 16; this.say('flood'); }
    if (dry && t > 0.62 && this.dried !== this.year) { this.dried = this.year; this.note('drought'); this._drought(); }
    this._player(dt, input); for (const b of this.beasts) this._beast(b, dt); this._shoals(dt);
    if (this.tick % 90 === 0) this._repopulate();
    if (this.health <= 0) this._fall(this.cause || 'starved');
  }
  _newYear(y) {
    const m = this.p.mass; this.say('year', { year: y, mass: m, grew: m - (this.lastMass ?? START_MASS) }); this.lastMass = m; this.year = y;
    // the right arm: either the bone was never sound, or it is doing the work of two (Senter & Juengst 2016 could not say which)
    const left = ['Lscap', 'Lrad', 'Lulna', 'Lthumb'].filter((k) => this.injuries[k]).length;
    if (left >= 2) { for (const k of ['Rhum', 'Rmc3', 'Rdig3']) if (this.injure(k)) { this.note(k === 'Rhum' ? 'favour' : 'finger'); break; } }
    if (y >= 6 && this.injuryCount >= 3 && this.injure('Rrad')) this.note('tumour');
    if (y === 4) { const [m2] = this.spawn('dilophosaurus', 1, this.places.flat(24, 60), 290); m2.wanderer = true; m2.state = 'roam'; this.say('wanderer'); }
  }
  _drought() { // a hard year ends with something large lying by what is left of the river
    const P = this.p, [x, z] = this.W.spot(this.r, (x, z, a, h) => a < 26 && h > -0.4 && h < 1.2 && Math.hypot(x - P.x, z - P.z) > 30 && Math.hypot(x - P.x, z - P.z) < 120);
    const b = new Beast('sarahsaurus', x, z, 175, this.r() * TAU); b.deadT = 5; b.dead = 1; b.found = true; this.beasts.push(b);
  }
  _repopulate() {
    const n = (k) => this.beasts.filter((b) => b.kind === k && b.alive).length, f = this.places.flat;
    this.beasts = this.beasts.filter((b) => !b.gone && !(b.deadT > 70 && b.meat <= 0 && Math.hypot(b.x - this.p.x, b.z - this.p.z) > 60));
    if (n('scutellosaurus') < 9) this.spawn('scutellosaurus', 4 + (this.r() * 3 | 0), f(26, 110), 5);
    if (n('kayentatherium') < 3) this.spawn('kayentatherium', 1, f(12, 40), 12); if (n('syntarsus') < 3) this.spawn('syntarsus', 3, f(40, 130), 28); if (n('sarahsaurus') < 3) this.spawn('sarahsaurus', 1, f(35, 120), 180);
  }
  _fall(cause) { if (this.phase === 'over') return; this.phase = 'over'; this.cause = cause; this.p.deadT = 0.001; this.p.deadSide = 1; this.grapple = null; this.say('end', { cause, ending: ending(this) }); }

  // ------------------------------------------------------------------ the player
  _player(dt, I) {
    const p = this.p, s = p.s, W = this.W, old = this.phase === 'last'; p.t += dt; this.stun = Math.max(0, this.stun - dt); this.bite = Math.max(0, this.bite - dt); this.swallow = Math.max(0, this.swallow - dt);
    const depth = W.depth(p.x, p.z), surf = W.surface(p.x, p.z), wade = clamp(depth / (0.75 * s)), swim = depth > 1.25 * s;
    let mv = Math.hypot(I.mx || 0, I.mz || 0); if (this.stun > 0) mv = 0; const G = this.grapple;
    // resting
    const wantRest = I.rest && mv < 0.1 && !G && depth < 0.15 && this.stun <= 0; p.rest = damp(p.rest, wantRest ? 1 : 0, wantRest ? 2.6 : 4, dt); if (p.rest > 0.25) mv = 0;
    if (wantRest && p.rest > 0.9) { this.restT = (this.restT || 0) + dt; if (old && this.restT > 1.2) return this._fall('age'); if (this.restT > 1.0 && !this.rested) { this.rested = true; this.say('restprint', { x: p.x, z: p.z, yaw: p.yaw, mud: surf === 'mud' }); this.note('rest'); } } else { this.restT = 0; if (!wantRest) this.rested = false; }
    // locomotion
    const walk = 1.95 * Math.sqrt(s) * (old ? 0.8 : 1), top = 9.4 * Math.pow(s, 0.38) * lerp(0.86, 1, this.health / 100), run = I.run && !old && this.stamina > 0.02 && !this.winded && mv > 0.2 && !G;
    let want = mv * (run ? top : walk) * lerp(1, 0.42, wade) * (surf === 'mud' ? 0.90 : surf === 'dune' ? 0.80 : 1); if (G) want = 0; if (p.lunge > 0.1 && !run) want *= 0.5;
    if (p.display > 0.4) want *= 0.35;
    const acc = run ? 5.2 : 4.4; p.v += clamp(want - p.v, -9 * dt, acc * dt);
    if (mv > 0.05) {
      const aim = Math.atan2(-I.mz, I.mx), d = wrapPi(aim - p.yaw), max = Math.min(2.5 / Math.pow(s, 1.1), 7.4 / Math.max(p.v, 0.1)), target = clamp(d * 3.6, -max, max);
      p.yawRate += clamp(target - p.yawRate, -(8 / (s * s)) * dt, (8 / (s * s)) * dt); p.look = damp(p.look, clamp(d, -1.1, 1.1), 7, dt);
    } else { p.yawRate = damp(p.yawRate, 0, 9, dt); p.look = damp(p.look, this._interest(p), 3, dt); }
    p.yaw = wrapPi(p.yaw + p.yawRate * dt);
    this.stamina = clamp(this.stamina + (run ? -1 / 9.5 : (0.10 + 0.12 * p.rest) * (this.energy > 15 ? 1 : 0.5)) * dt); if (this.stamina < 0.03) this.winded = true; if (this.stamina > 0.28) this.winded = false;
    this._move(p, dt, true); if (p.v > this.fastest) this.fastest = p.v; if (p.v > 8.6) this.note('speed');
    if (this.flood > 2 && depth > 0.4) { p.z += 1.6 * dt; }
    p.sink = swim ? this.water : 0; if (surf === 'dune' && duneness(p.x, p.z) > 0.8) this.note('dunes');
    // metabolism and growth
    if (this.phase === 'life') {
      const burn = 0.62 + (run ? 0.95 : 0) + (p.rest > 0.5 ? -0.32 : 0); this.energy = clamp(this.energy - burn * dt, 0, 100);
      const grow = GROWTH / YEAR * clamp((this.energy - 18) / 32); p.mass += grow * dt;
      if (this.energy <= 0) { this.health = clamp(this.health - 2.1 * dt, 0, 100); this.cause = 'starved'; if (!this.hungry) { this.hungry = true; this.say('hungry'); } } else { if (this.energy > 25) this.hungry = false; if (this.energy > 30) this.health = clamp(this.health + (0.75 + 2.6 * p.rest) * dt, 0, 100); }
    }
    // display
    const show = I.display && !G && this.stun <= 0; if (show && p.display < 0.05) { this.say('boom', { x: p.x, z: p.z, s }); this.note('voice'); }
    p.display = damp(p.display, show ? 1 : 0, 5, dt); if (p.display > 0.8) this.note('crest');
    // arms
    const cl = I.clutch && this.stun <= 0; p.clutch = damp(p.clutch, cl ? 1 : 0, 9, dt); if (cl && !G && p.clutch > 0.8) this.note('palms');
    // jaws
    if (I.bite && this.bite <= 0 && this.stun <= 0 && p.rest < 0.3) { this.bite = 0.50; this.struck = false; this.say('snap', { x: p.x, z: p.z }); }
    const u = 1 - this.bite / 0.50; p.lunge = damp(p.lunge, this.bite > 0.18 ? 1 : 0, 22, dt); if (this.bite > 0 && !this.struck && u > 0.30) { this.struck = true; this._strike(); }
    const feeding = this.feedT > 0; this.feedT = Math.max(0, (this.feedT || 0) - dt); p.neck = damp(p.neck, G ? -0.25 : feeding ? -1 : this.swallow > 0 ? 0.8 : swim ? 0.25 : p.rest > .5 ? 0.1 : 0, feeding ? 9 : 6, dt);
    p.jaw = damp(p.jaw, G ? 0.22 : this.bite > 0.30 ? 1 : this.swallow > 0.4 ? 0.45 : p.display > 0.5 ? 0.10 : 0, 24, dt); p.shake = damp(p.shake, G ? 0.9 : feeding ? 0.35 : 0, 8, dt); p.crouch = damp(p.crouch, G ? 0.6 : 0, 6, dt);
    if (G) this._grapple(dt, I);
    this._duel(dt, I);
    p.hurtL = this.armL; p.hurtR = this.armR;
  }
  _interest(p) { let best = 24, a = 0; for (const b of this.beasts) { if (!b.alive) continue; const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < best) { const q = wrapPi(Math.atan2(-(b.z - p.z), b.x - p.x) - p.yaw); if (Math.abs(q) < 1.6) { best = d; a = q; } } } return a * 0.8; }
  mouth(b = this.p) { const s = b.s, d = 2.0 * s; return [b.x + Math.cos(b.yaw) * d, b.z - Math.sin(b.yaw) * d]; }
  _near(b, x, z) { // distance from a point to the animal's body line
    const L = (b.kind === 'dilophosaurus' ? 1.6 : b.kind === 'sarahsaurus' ? 1.2 : b.kind === 'syntarsus' ? 0.6 : 0.3) * b.s, c = Math.cos(b.yaw), s = -Math.sin(b.yaw), t = clamp((x - b.x) * c + (z - b.z) * s, -L, L); return Math.hypot(x - b.x - c * t, z - b.z - s * t);
  }
  _strike() {
    const p = this.p, s = p.s, [mx, mz] = this.mouth(); if (this.grapple) { this.grapple.hold += 0.085 * s * s * 1.25; this.say('crunch', { x: mx, z: mz }); return; }
    const reach = 0.55 + 0.75 * s; let best = null, bd = 9;
    for (const b of this.beasts) { if (b.gone || b === p) continue; const d = this._near(b, mx, mz) - b.k.r * b.s; if (d < reach && d < bd && (b.alive || b.meat > 0)) { bd = d; best = b; } }
    if (best && best.dead) return this._feed(best);
    if (best) return this._hit(best);
    // fish: patience, not speed
    if (this.W.depth(p.x, p.z) > 0.08 || this.W.depth(mx, mz) > 0.08) {
      for (const h of this.shoals) if (h.n > 0 && Math.hypot(h.x - mx, h.z - mz) < 3.4) {
        this.say('splash', { x: mx, z: mz }); this.feedT = 0.35;
        if (p.v < 2.4 && this.r() < 0.72 - h.scare * 0.35) { h.n--; this.eat(11, 'fish'); this.swallow = 0.8; this.note('fish'); this.say('catch', { kind: 'fish' }); } else h.scare = Math.min(1, h.scare + 0.35); return;
      }
      this.say('splash', { x: mx, z: mz });
    }
  }
  eat(n, kind) { this.energy = clamp(this.energy + n, 0, 100); this.eaten[kind] = (this.eaten[kind] || 0) + 1; this.say('eat', { n, kind }); }
  _feed(b) { const n = Math.min(b.meat, 11); b.meat -= n; this.feedT = 0.55; this.eat(n, b.kind); this.say('crunch', { x: b.x, z: b.z }); if (b.kind === 'sarahsaurus') this.note('bitemark'); if (b.meat <= 0) this.say('bare', { kind: b.kind }); }
  _hit(b) {
    const p = this.p, s = p.s; this.note('mouthfirst');
    if (b.kind === 'kayentachelys') { this.say('clack', { x: b.x, z: b.z }); this.note('turtle'); b.state = 'hide'; b.t = 0; return; }
    if (b.kind === 'calsoyasuchus') { this.say('clack', { x: b.x, z: b.z }); this.note('croc'); b.state = 'slip'; this.hurt(6, 'croc'); return; }
    if (b.kind === 'dilophosaurus') { b.hp -= 16 * s; this.say('crunch', { x: b.x, z: b.z }); if (b.wanderer) b.spurned = true; b.state = b.hp < 45 ? 'flee' : 'fight'; b.t = 0; return; }
    if (b.kind === 'scutellosaurus') { b.gone = true; this.eat(b.meat, b.kind); this.swallow = 1.1; this.say('catch', { kind: b.kind }); this.note('scutello'); return; }
    if (b.kind === 'syntarsus') { b.hp -= 30 * s; this.say('crunch', { x: b.x, z: b.z }); if (b.hp <= 0) { this._kill(b); this.note('syntarsus'); } else { b.state = 'flee'; b.t = 0; } return; }
    this.grapple = { b, hold: b.kind === 'sarahsaurus' ? 0.42 : 0.6, t: 0, worst: 0 }; b.state = 'held'; this.say('grapple', { kind: b.kind }); if (b.kind === 'sarahsaurus') this.note('sarah'); else this.note('kayentatherium');
  }
  _kill(b) { b.deadT = 0.001; b.deadSide = this.r() < 0.5 ? 1 : -1; b.v = 0; this.say('kill', { kind: b.kind }); }
  _grapple(dt, I) {
    const G = this.grapple, b = G.b, p = this.p, s = p.s, big = b.kind === 'sarahsaurus'; G.t += dt;
    const fight = big ? 0.165 * (0.45 + 0.55 * b.hp / 100) : 0.10; G.hold -= fight * dt; if (I.clutch) { G.hold += 0.155 * s * s * this.grip * dt; this.strain += dt; this.note('clutch'); }
    // the two animals drag each other about
    const a = p.yaw, [mx, mz] = this.mouth(); b.x = damp(b.x, mx + Math.cos(a) * b.k.r * b.s * 0.8, 9, dt); b.z = damp(b.z, mz - Math.sin(a) * b.k.r * b.s * 0.8, 9, dt); b.shake = 1; b.v = 0; b.yaw = wrapPi(b.yaw + Math.sin(G.t * 5) * dt * 1.3); p.yaw = wrapPi(p.yaw + Math.sin(G.t * 3.1) * dt * 0.7);
    if (big && I.clutch && this.r() < 0.24 * dt * (1.5 - 0.6 * s)) this._puncture('clawed');
    if (G.hold >= 1) { b.shake = 0; this.grapple = null; if (big && b.hp > 60 && s < 0.9) { b.hp -= 45; b.state = 'flee'; b.t = 0; this.say('escaped'); } else { this._kill(b); } } else if (G.hold <= 0) {
      this.grapple = null; b.shake = 0; b.hp -= 12; b.state = big ? 'stand' : 'flee'; b.t = 0; if (big) { this.stun = 0.9; this.hurt(15, 'kicked'); this._puncture('kicked'); } this.say('shaken', { kind: b.kind }); }
  }
  _puncture(how) { const k = !this.injuries.Lthumb && (how === 'clawed' || this.injuries.Lulna) ? 'Lthumb' : 'Lulna'; if (this.injure(k)) { this.note('puncture'); this.hurt(7, how); } else if (this.injure(k === 'Lulna' ? 'Lthumb' : 'Lulna')) { this.note('puncture'); this.hurt(7, how); } }

  // ------------------------------------------------------------- moving about
  _move(b, dt, player) {
    const W = this.W; let nx = b.x + Math.cos(b.yaw) * b.v * dt, nz = b.z - Math.sin(b.yaw) * b.v * dt; const edge = HALF - 14;
    if (Math.abs(nx) > edge || Math.abs(nz) > edge) { nx = clamp(nx, -edge, edge); nz = clamp(nz, -edge, edge); if (player) { b.v *= 0.9; if (!this.edgeT || this.t - this.edgeT > 12) { this.edgeT = this.t; this.say('edge', { dune: nx > 200 }); } } }
    const R = 0.45 * b.s + 0.1;
    for (const q of W.treesNear(nx + Math.cos(b.yaw) * 0.6 * b.s, nz - Math.sin(b.yaw) * 0.6 * b.s, R)) {
      const dx = nx + Math.cos(b.yaw) * 0.6 * b.s - q.x, dz = nz - Math.sin(b.yaw) * 0.6 * b.s - q.z, d = Math.hypot(dx, dz) || 0.01, push = R + q.r - d; if (push <= 0) continue;
      const into = -(dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw)) / d;
      if (player && b.v > 5.6 && into > 0.45 && this.stun <= 0) { // at a run, in the open jaw of a conifer
        this.stun = 1.5; b.v = -1.2; this.say('crash', { x: q.x, z: q.z }); this.hurt(this.injuries.Lscap ? 14 : 24, 'tree'); this.injure('Lscap'); this.injure('Lrad'); this.note('tree'); }
      nx += dx / d * push; nz += dz / d * push; if (into > 0.5) b.v *= 0.85;
    }
    b.x = nx; b.z = nz;
  }
  _steer(b, yaw, v, dt) {
    let d = wrapPi(yaw - b.yaw); const W = this.W, hip = ANIMALS[b.kind].hip * b.s;
    // keep out of deep water and off the trees
    if (!b.swims && this.tick % 3 === b.id % 3) { b.avoid = 0; const la = 1.5 + b.v * 0.6; for (const q of [0, 0.7, -0.7]) { const a = b.yaw + q; if (W.depth(b.x + Math.cos(a) * la, b.z - Math.sin(a) * la) > hip * 0.7) { b.avoid += q === 0 ? (across(b.x, b.z) > 0 ? 0.01 : -0.01) + 1.2 : -q * 1.6; } } const T = W.treesNear(b.x + Math.cos(b.yaw) * la, b.z - Math.sin(b.yaw) * la, 1.0); if (T.length) b.avoid += wrapPi(Math.atan2(-(T[0].z - b.z), T[0].x - b.x) - b.yaw) > 0 ? -1.1 : 1.1; }
    d += b.avoid || 0; const max = Math.min(b.k.turn, 9 / Math.max(b.v, 0.4)), target = clamp(d * 4, -max, max); b.yawRate += clamp(target - b.yawRate, -20 * dt, 20 * dt); b.yaw = wrapPi(b.yaw + b.yawRate * dt); b.v += clamp(v - b.v, -9 * dt, 7 * dt); this._move(b, dt, false);
  }
  _to(b, x, z) { return Math.atan2(-(z - b.z), x - b.x); }
  _beast(b, dt) {
    if (b.gone) return; if (b.deadT) { b.deadT += dt; b.dead = damp(b.dead, 1, 5, dt); b.v = 0; b.jaw = damp(b.jaw, 0.1, 4, dt); return; }
    b.t += dt; const p = this.p, d = Math.hypot(b.x - p.x, b.z - p.z), K = b.k, over = this.phase === 'over'; if (b.state === 'held') return;
    b.lunge = damp(b.lunge, b.kick > 0 ? 1 : 0, 16, dt); b.kick = Math.max(0, (b.kick || 0) - dt); b.jaw = damp(b.jaw, b.kick > 0 ? 0.8 : 0, 14, dt); b.shake = damp(b.shake, 0, 6, dt); b.look = damp(b.look, d < K.see * 1.5 ? clamp(wrapPi(this._to(b, p.x, p.z) - b.yaw), -1.2, 1.2) * 0.8 : 0, 4, dt);
    const loud = K.see * (0.62 + 0.10 * p.v + 0.6 * p.display) * lerp(0.75, 1, p.s), fear = d < loud && !over;
    if (b.kind === 'dilophosaurus') return this._rival(b, dt, d);
    if (b.kind === 'kayentachelys') { if (b.state === 'hide') { b.v = 0; b.neck = damp(b.neck, -0.6, 6, dt); if (b.t > 6) b.state = 'idle'; } else this._graze(b, dt); return; }
    if (b.kind === 'calsoyasuchus') { b.swims = true;
      if (b.state !== 'slip') { b.v = 0; if (d < 6.5) { b.state = 'slip'; b.t = 0; this.note('croc'); this.say('splash', { x: b.x, z: b.z }); if (d < 2.4 && p.mass < 170) this.hurt(8, 'croc'); } } else { const x = riverX(b.z); this._steer(b, this._to(b, x, b.z + 6), Math.abs(b.x - x) > 3 ? K.fast : 0.3, dt); b.sink = this.W.depth(b.x, b.z) > 0.25 ? this.water : 0; if (b.t > 40 && d > 40) { b.state = 'idle'; const [x2, z2] = this.W.spot(this.r, (x, z, a, h) => a < 7 && h > this.water && h < this.water + 0.7 && Math.hypot(x - p.x, z - p.z) > 50); b.x = x2; b.z = z2; b.sink = 0; } } return; }
    if (b.kind === 'sarahsaurus') return this._sarah(b, dt, d, fear);
    if (b.kind === 'syntarsus' && !(b.state === 'flee' && b.t < 3.5)) { // carcass thieves
      let c = null, cd = 95; for (const q of this.beasts) if (q.deadT > 3 && q.meat > 0 && !q.gone) { const e = Math.hypot(q.x - b.x, q.z - b.z); if (e < cd) { cd = e; c = q; } }
      if (c) { const pd = Math.hypot(p.x - c.x, p.z - c.z); if (d < 5 + 4 * p.display + (p.v > 4 ? 3 : 0) && !over) { b.state = 'flee'; b.t = 1.6; this.note('syntarsus'); return; } if (cd > 1.7) { this._steer(b, this._to(b, c.x, c.z), cd > 14 ? 4.5 : pd < 7 ? 0.8 : 2, dt); b.neck = damp(b.neck, 0, 5, dt); } else { b.v = damp(b.v, 0, 8, dt); b.neck = damp(b.neck, -1, 7, dt); c.meat = Math.max(0, c.meat - 1.6 * dt); } return; } }
    if (fear || (b.state === 'flee' && b.t < 3.2)) {
      if (b.state !== 'flee') { b.state = 'flee'; b.t = 0; b.jink = 0; this.say('alarm', { kind: b.kind, x: b.x, z: b.z }); for (const q of b.herd || []) if (q.alive && q.state !== 'flee' && Math.hypot(q.x - b.x, q.z - b.z) < 16) { q.state = 'flee'; q.t = -this.r() * 0.35; } } else if (fear) b.t = Math.min(b.t, 0.8);
      b.tired = Math.min(1, (b.tired || 0) + dt / (b.kind === 'syntarsus' ? 14 : 7.5)); b.jink = (b.jink || 0) - dt; if (b.jink <= 0) { b.jink = 0.5 + this.r() * 0.8; b.jinkA = (this.r() - 0.5) * (d < 7 ? 1.9 : 0.8); }
      this._steer(b, this._to(b, 2 * b.x - p.x, 2 * b.z - p.z) + b.jinkA, K.fast * lerp(1, 0.60, b.tired), dt); b.neck = damp(b.neck, 0.2, 5, dt); return; }
    if (b.state === 'flee') { b.state = 'idle'; b.t = 0; b.goal = null; } b.tired = Math.max(0, (b.tired || 0) - dt / 9); this._graze(b, dt);
  }
  _graze(b, dt) {
    if (!b.goal || b.t > b.until) { b.t = 0; b.until = 3 + this.r() * 6; b.eat = this.r() < 0.55; const h = b.herd && b.herd.length > 1 ? b.herd.filter((q) => q.alive).reduce((a, q) => [a[0] + q.x, a[1] + q.z, a[2] + 1], [0, 0, 0]) : null, c = h && h[2] ? [h[0] / h[2], h[1] / h[2]] : b.home || [b.x, b.z], R = b.kind === 'kayentachelys' ? 3 : 8; b.goal = [lerp(c[0], b.home ? b.home[0] : c[0], 0.3) + (this.r() - .5) * R * 2, lerp(c[1], b.home ? b.home[1] : c[1], 0.3) + (this.r() - .5) * R * 2]; }
    const e = Math.hypot(b.goal[0] - b.x, b.goal[1] - b.z); if (b.eat || e < 0.8) { b.v = damp(b.v, 0, 6, dt); b.yawRate = damp(b.yawRate, 0, 8, dt); b.neck = damp(b.neck, b.eat ? -0.95 : 0.1, 4, dt); } else { b.neck = damp(b.neck, 0, 4, dt); this._steer(b, this._to(b, ...b.goal), b.k.slow, dt); }
  }
  _sarah(b, dt, d, fear) {
    const p = this.p; if (b.state === 'flee' && b.t < 5) { this._steer(b, this._to(b, 2 * b.x - p.x, 2 * b.z - p.z), b.k.fast * (0.6 + 0.4 * b.hp / 100), dt); b.neck = damp(b.neck, 0, 4, dt); return; }
    if (fear || (b.state === 'stand' && b.t < 4)) { // plants itself and faces you, claws out
      if (b.state !== 'stand') { b.state = 'stand'; b.t = 0; } else if (fear) b.t = 0; b.v = damp(b.v, 0, 5, dt); const a = wrapPi(this._to(b, p.x, p.z) - b.yaw); b.yawRate = damp(b.yawRate, clamp(a * 3, -1.9, 1.9), 8, dt); b.yaw = wrapPi(b.yaw + b.yawRate * dt); b.neck = damp(b.neck, 0.8, 4, dt); b.clutch = damp(b.clutch, 0.3, 4, dt);
      const [mx, mz] = this.mouth(); const front = Math.abs(wrapPi(this._to(b, p.x, p.z) - b.yaw)) < 0.65; if (this._near(b, mx, mz) < 1.7 * b.s && front && b.kick <= 0 && !this.grapple && (b.cool || 0) < this.t) { b.kick = 0.4; b.cool = this.t + 2.2; this.say('swipe', { x: b.x, z: b.z }); this.hurt(9, 'clawed'); this.stun = 0.35; if (p.clutch > 0.4) this._puncture('clawed'); this.note('sarah'); } return; }
    if (b.state !== 'idle') { b.state = 'idle'; b.goal = null; } b.clutch = damp(b.clutch, 0, 4, dt); this._graze(b, dt);
  }
  // ----------------------------------------------------- another Dilophosaurus
  _rival(b, dt, d) {
    const p = this.p, face = this._to(b, p.x, p.z), over = this.phase === 'over'; b.hp = Math.min(100, b.hp + dt * 0.6);
    if (b.state === 'flee') { b.display = damp(b.display, 0, 5, dt); b.neck = damp(b.neck, 0, 4, dt); this._steer(b, this._to(b, 2 * b.x - p.x, 2 * b.z - p.z), d < 45 ? 7.5 : 2, dt); if (b.t > 9) { b.state = 'roam'; b.goal = null; b.quiet = this.t + 40; } return; }
    if (b.state === 'fight' && !over) { b.display = damp(b.display, 0.2, 5, dt); const [mx, mz] = this.mouth(b); const e = this._near(p, mx, mz); this._steer(b, face, e > 1.6 ? 6.5 : 0.8, dt); if (e < 1.35 * b.s && b.kick <= 0 && (b.cool || 0) < this.t) { b.kick = 0.4; b.cool = this.t + 1.7; this.say('swipe', { x: b.x, z: b.z }); this.hurt(12, 'rival'); this.stun = 0.4; this._puncture('kicked'); this.note('rival'); } if (d > 38 || b.t > 14) { b.state = 'roam'; b.goal = null; b.quiet = this.t + 18; } return; }
    if (b.wanderer && b.pair && !over) { // keeps company
      b.display = damp(b.display, p.display > 0.5 && d < 25 ? 1 : 0, 4, dt); const gap = 5.5 * p.s; if (d > gap + 3) { this._steer(b, face, d > 20 ? 6.5 : 2.3, dt); b.neck = damp(b.neck, 0, 4, dt); } else { b.v = damp(b.v, 0, 4, dt); b.yawRate = damp(b.yawRate, 0, 5, dt); let c = this.beasts.find((q) => q.dead && q.meat > 0 && Math.hypot(q.x - b.x, q.z - b.z) < 3.5); b.neck = damp(b.neck, c ? -1 : 0.1, 4, dt); } return; }
    if (d < b.k.see && (b.quiet || 0) < this.t && !over) { // stop, square up, show the crest
      b.state = 'show'; b.v = damp(b.v, 0, 4, dt); const a = wrapPi(face - b.yaw); b.yawRate = damp(b.yawRate, clamp(a * 2.4, -1.6, 1.6), 7, dt); b.yaw = wrapPi(b.yaw + b.yawRate * dt); const beat = Math.sin(b.t * 1.7) > -0.2; if (beat && b.display < 0.2 && !b.called) { b.called = true; this.say('boom', { x: b.x, z: b.z, s: b.s, other: true }); } if (!beat) b.called = false; b.display = damp(b.display, beat ? 1 : 0.25, 5, dt); b.neck = damp(b.neck, 0.6, 4, dt); if (!this.duel || !this.duel.b.alive) this.duel = { b, score: 0, t: 0 }; if (d < 6.5 && !b.wanderer && p.display < 0.3) { b.state = 'fight'; b.t = 0; } return; }
    b.state = 'roam'; b.display = damp(b.display, 0, 5, dt); this._graze(b, dt); if (b.v > 0.3) b.neck = damp(b.neck, 0, 4, dt);
  }
  _duel(dt) {
    const D = this.duel; if (!D) return; const b = D.b, p = this.p, d = Math.hypot(b.x - p.x, b.z - p.z); D.t += dt; if (d > b.k.see + 7 || !b.alive || b.state !== 'show') { this.duel = null; return; }
    const facing = Math.abs(wrapPi(this._to(p, b.x, b.z) - p.yaw)) < 0.8, mine = p.display * (facing ? 1 : 0.25) * p.s * (0.55 + 0.45 * this.health / 100), theirs = b.display * b.s * 0.86;
    if (b.wanderer) { D.score = clamp(D.score + (mine > 0.3 ? 0.30 : -0.04) * dt, 0, 1); if (D.score >= 1) { b.pair = true; b.state = 'pair'; this.duel = null; this.paired = true; this.say('pair'); this.note('pair'); } return; }
    D.score = clamp(D.score + (p.display > 0.4 ? (mine - theirs) * 0.55 + 0.05 : d < 20 ? -0.07 : 0) * dt, -1, 1);
    if (D.score >= 0.85) { b.state = 'flee'; b.t = 0; this.duel = null; this.duels++; this.say('won'); this.note('rival'); } else if (D.score <= -0.85) { b.state = 'fight'; b.t = 0; this.duel = null; this.say('lost'); }
  }
  _shoals(dt) { const p = this.p; for (const h of this.shoals) { h.scare = Math.max(0, h.scare - dt * 0.05); const d = Math.hypot(h.x - p.x, h.z - p.z); if (d < 7 && p.v > 3.2) h.scare = Math.min(1, h.scare + dt * 0.8); h.z = h.home + 9 * noise2(this.t * 0.03, h.home) + h.scare * 6 * Math.sign(h.home - p.z || 1); h.x = damp(h.x, riverX(h.z) + 7.5 * noise2(h.home, this.t * 0.05), 0.7, dt); if (h.n <= 0 && d > 40) { h.regrow = (h.regrow || 0) + dt; if (h.regrow > 25) { h.regrow = 0; h.n = 6; } } } }

  /** A nose for things: the nearest few of each kind worth knowing about. */
  scent() { const p = this.p, out = []; const by = {}; for (const b of this.beasts) { if (b.gone || (b.dead && b.meat <= 0)) continue; const k = b.dead ? 'carrion' : b.kind, d = Math.hypot(b.x - p.x, b.z - p.z); if (d < 190 && (!by[k] || d < by[k].d)) by[k] = { k, d, x: b.x, z: b.z, b }; } for (const h of this.shoals) if (h.n > 0) { const d = Math.hypot(h.x - p.x, h.z - p.z); if (d < 150 && (!by.fish || d < by.fish.d)) by.fish = { k: 'fish', d, x: h.x, z: h.z }; } for (const k in by) if (!['kayentachelys', 'calsoyasuchus'].includes(k)) out.push(by[k]); return out.sort((a, b) => a.d - b.d).slice(0, 6); }
  /** Called by whoever owns the feet. */
  footfall(x, z) { if (this.W.surface(x, z) === 'mud' && ++this.printsMud > 26) this.note('tracks'); }
}

/**
 * Which specimen are you? Where you lie down, how old you got and what was wrong
 * with you decide which real fossil you become.
 */
export function ending(sim) {
  const p = sim.p, W = sim.W, near = (f, R) => sim.beasts.some((b) => !b.gone && f(b) && Math.hypot(b.x - p.x, b.z - p.z) < R);
  if (duneness(p.x, p.z) > 0.5) return 'none';
  if (near((b) => b.kind === 'sarahsaurus' && b.dead, 11)) return 'TMM43646';
  const river = W.fromRiver(p.x, p.z) < 44;
  if (!river) return 'MNA';
  if (sim.age < 5) return 'TMM47006';
  if (sim.injuryCount >= 6) return 'UCMP37302';
  if (near((b) => b.kind === 'dilophosaurus' && b.alive, 14)) return 'UCMP37303';
  if (p.mass >= 330) return 'UCMP77270';
  return 'UCMP37303';
}
