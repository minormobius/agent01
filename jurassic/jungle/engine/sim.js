// Two lives on one river, and everybody close enough to matter. The World keeps the
// groups; when you come near one it turns into animals, and folds back when you leave.
// Snakes: s is their length in metres. Everyone else: s is a share of full size.
// No DOM and seeded, so the bots and the selftest run it too.
import { ANIMALS } from './anatomy.js';
import { CAST, KINDS, World, YEAR, DAY, SUNSET } from './world.js';
import { ground, heightAt, slopeAt, channel, coverAt, matAt, EDGE, W2, L2 } from './land.js';
import { Flora } from './flora.js';
import { kgOf, lengthOf, stout, headOf } from './snake.js';
import { TAU, clamp, lerp, smooth, damp, wrapPi, rng } from './maths.js';

export { CAST, KINDS, World, YEAR, DAY };
export const LIVES = { titanoboa: { start: 2.05, grown: 4.8, full: 12.8 }, cerrejonisuchus: { start: .5, grown: .97, full: 1, born: .20, leave: .46 } };
export const SNAKE = { titanoboa: 1, palaeophiid: 1 }, CROC = { cerrejonisuchus: 1, anthracosuchus: 1, acherontisuchus: 1 }, FISH = { minnow: 1, lungfish: 1, bonytongue: 1 }, TURTLE = { puentemys: 1, carbonemys: 1 };
const Q = {}, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), aim = (a, b) => Math.atan2(-(b.z - a.z), b.x - a.x);
/** Kilograms. */
export const weigh = (k, s) => SNAKE[k] ? kgOf(s) : k === 'frog' ? 100 * s * s * s : ANIMALS[k].kg * s * s * s;
/** Length, and half-thickness of the body, metres. */
export const longOf = (k, s) => SNAKE[k] ? s : k === 'frog' ? s : ANIMALS[k].L * s, thick = (k, s) => SNAKE[k] ? stout(s) : k === 'frog' ? s * .4 : TURTLE[k] ? ANIMALS[k].shell * s * .4 : Math.sqrt(weigh(k, s) / 1000 / (Math.PI * .52 * longOf(k, s)));
/** From the point we steer an animal by to its nose, metres. */
const fore = (k, s) => SNAKE[k] ? 0 : k === 'frog' ? s * .5 : FISH[k] ? ANIMALS[k].L * s * .5 : ANIMALS[k].headTip[0] * s;
const SENSE = { minnow: 5, frog: 5, lungfish: 6.5, bonytongue: 9, puentemys: 5, carbonemys: 5, cerrejonisuchus: 14, anthracosuchus: 19, acherontisuchus: 24, titanoboa: 20, palaeophiid: 24 };
const CRUISE = { minnow: .35, frog: 0, lungfish: .30, bonytongue: .65, puentemys: .35, carbonemys: .35, cerrejonisuchus: .8, anthracosuchus: .8, acherontisuchus: 1.0, titanoboa: .8, palaeophiid: 1.2 };
const BURST = { minnow: 2.2, lungfish: 2.6, bonytongue: 5.0, puentemys: 1.5, carbonemys: 1.4, cerrejonisuchus: 3.3, anthracosuchus: 3.1, acherontisuchus: 3.6, titanoboa: 2.5, palaeophiid: 3.3 };
const NEAR = 64, FAR = 92;

export class Sim {
  /** o: { world, seed, s, x, z, gen, calm, flora } */
  constructor(life, o = {}) {
    this.life = life; this.boa = life === 'titanoboa'; this.w = o.world || new World(o.seed ?? 7); this.r = rng(((o.seed ?? this.w.seed) * 131 + this.w.days * 17 + 5) | 0); this.events = []; this.beasts = []; this.seen = new Set(o.seen || []); this.id = 1; this.phase = 'life'; this.time = 0; this.calm = o.calm ?? 20; this.flora = o.flora || new Flora(); this.gen = o.gen || 1; this.born = this.w.t;
    Object.assign(this, { kills: 0, raised: 0, ate: 0, moved: 0, meals: 0, scan: 0, nose: 0, smells: [], suit: 30, work: 0, lapse: 0, brood: [], due: 0, nest: null, mate: null, lostKin: 0, grip: null, gulp: null, seized: null, big: o.s || LIVES[life].start, trunks: [] });
    const at = o.x != null ? o : this._start(); this.p = this._beast(life, at.x, at.z, o.s ?? LIVES[life].start, { id: 0, you: true, yaw: at.yaw ?? this.r() * TAU, food: .62, air: 1, hp: 1, dep: 0, low: false, lumps: [], cock: 0, coil: 0, cover: 0, hide: 0 });
    this.w.line[life] = Math.max(this.w.line[life] || 0, this.gen); this._depth(this.p); this.p.swim = this.p.deep > .3 ? 1 : 0; this._near(true);
  }
  save() { const p = this.p, R = (v) => Math.round(v * 1000) / 1000; return { life: this.life, gen: this.gen, x: R(p.x), z: R(p.z), yaw: R(p.yaw), s: R(p.s), food: R(p.food), air: 1, hp: R(p.hp), born: R(this.born), big: R(this.big), raised: this.raised, kills: this.kills, meals: this.meals, ate: R(this.ate), moved: R(this.moved), due: R(this.due), lostKin: this.lostKin, brood: this.brood, nest: this.nest ? { ...this.nest } : null, mate: !!this.mate, lumps: p.lumps.map((l) => ({ ...l, load: 0 })), kin: this.kin.map((k) => ({ s: R(k.s), fed: R(k.fed) })), seen: [...this.seen], over: this.phase !== 'life' }; }
  static load(world, o, x = {}) {
    const S = new Sim(o.life, { world, seed: x.seed ?? (world.seed + Math.floor(world.t)), s: o.s, x: o.x, z: o.z, yaw: o.yaw, gen: o.gen, seen: o.seen, flora: x.flora, calm: 16 }); for (const k of ['food', 'hp']) S.p[k] = o[k]; S.p.lumps = o.lumps || []; for (const k of ['born', 'big', 'raised', 'kills', 'meals', 'ate', 'moved', 'due', 'lostKin', 'brood', 'nest']) S[k] = o[k] ?? S[k];
    for (const k of o.kin || []) S.beasts.push(S._beast(o.life, S.p.x + S.r() - .5, S.p.z + S.r() - .5, k.s, { role: 'kid', state: 'follow', fed: k.fed })); if (o.mate) { S.mate = S._beast(o.life, S.p.x + 2, S.p.z + 1, 1, { role: 'mate', state: 'follow' }); S.beasts.push(S.mate); } if (o.over) { S.phase = 'over'; return S.heir() || new Sim(o.life, { world, flora: x.flora, gen: o.gen + 1 }); } return S;
  }
  _say(type, o) { this.events.push({ type, ...o }); } drain() { const e = this.events; this.events = []; return e; }
  _note(id) { if (this.seen.has(id)) return; this.seen.add(id); this._say('note', { id }); }
  /** A good place to begin: quiet water with a roof on it, small things about and nothing big. */
  _start() { const w = this.w, r = this.r, big = w.bands.filter((b) => b.k === 'titanoboa' || b.k === 'anthracosuchus' || b.k === 'acherontisuchus'), small = w.bands.filter((b) => b.k === 'frog' && Math.abs(b.z) < 1000 && Math.abs(b.x) < 900); let best = { x: 200, z: 0, yaw: 0 }, m = -1e9; for (let i = 0; i < 40; i++) { const b = small[(r() * small.length) | 0]; if (!b) break; const q = w.waterNear(b.x, b.z, 'quiet', .5), g = Math.min(200, ...big.map((c) => dist(c, q))) + 14 * small.filter((c) => dist(c, q) < 60).length - (q.old === 2 ? 0 : 30); if (g > m) { m = g; best = this.boa ? { x: q.x, z: q.z } : (() => { const s = w.shore(q, 2, 7, r); return { x: s.x, z: s.z, yaw: aim(s, q) }; })(); } } return best; }
  _beast(kind, x, z, s, o = {}) { return { id: this.id++, kind, x, z, s, kg: weigh(kind, s), long: longOf(kind, s), thick: thick(kind, s), fore: fore(kind, s), yaw: this.r() * TAU, v: 0, yawRate: 0, hp: 1, state: 'idle', t: this.r() * 6, tick: this.r() * .3, dep: 0, deep: 0, swim: 0, alarm: 0, wind: 1, cool: 0, look: 0, jaw: 0, rest: 0, dead: 0, hue: this.r(), young: SNAKE[kind] ? 0 : smooth(.9, .2, s), ...o }; }
  size(b, s) { b.s = s; b.kg = weigh(b.kind, s); b.long = longOf(b.kind, s); b.thick = thick(b.kind, s); b.fore = fore(b.kind, s); b.young = SNAKE[b.kind] ? 0 : smooth(.9, .2, s); }
  get grown() { return this.p.s >= LIVES[this.life].grown; }
  get kin() { return this.beasts.filter((b) => b.role === 'kid' && b.hp > 0); }
  /** Where its nose is. */
  nose3(b) { return [b.x + Math.cos(b.yaw) * b.fore, b.z - Math.sin(b.yaw) * b.fore]; }
  _depth(b) { b.ground = ground(b.x, b.z); return b.deep = this.w.water - b.ground; }

  // ------------------------------------------------------------------ a step
  step(dt, I = {}) {
    this.time += dt; const w = this.w, p = this.p; w.tick(dt); this.calm = Math.max(0, this.calm - dt); while (w.news.length) if (w.news.shift() === 'year') this._say('year', { n: w.year });
    if (this._s !== w.season) { if (this._s) this._say('season', { s: w.season }); this._s = w.season; } if (this._n !== w.night) { if (this._n != null) this._say(w.night ? 'dusk' : 'dawn'); this._n = w.night; }
    if (this.phase === 'life') { this._you(dt, I); if (this.phase === 'life') { this._needs(dt); this._kindred(dt); } } else { p.v = damp(p.v, 0, 3, dt); p.dead = Math.min(1, p.dead + dt * .8); this._depth(p); }
    if ((this.scan -= dt) < 0) { this.scan = .5; this._near(); } for (const b of this.beasts) this._live(b, dt); this.beasts = this.beasts.filter((b) => !b.gone); if (this.nose > 0) this.nose -= dt; this._facts(dt);
  }
  /** Turn towards `dir` and go. One routine for everybody: turning costs way, trunks push back, and the edge of the world is a thicket. */
  _go(b, dt, dir, v, turn, grip = 3.2) {
    const a = wrapPi(dir - b.yaw), rate = clamp(a * 4, -turn, turn); b.yawRate = damp(b.yawRate, rate, 9, dt); b.yaw = wrapPi(b.yaw + b.yawRate * dt); b.v = damp(b.v, v * (1 - .45 * smooth(.5, 2.4, Math.abs(a))), grip, dt); let x = b.x + Math.cos(b.yaw) * b.v * dt, z = b.z - Math.sin(b.yaw) * b.v * dt;
    if (b.you || dist(b, this.p) < 40) { const r = SNAKE[b.kind] ? b.thick * 1.3 : Math.max(b.thick * 1.1, .04), T = this.flora.treesNear(x, z, r, false, this.trunks); for (const t of T) { const dx = x - t.x, dz = z - t.z, d = Math.hypot(dx, dz) || 1e-3, m = t.r + r; if (d < m) { x += dx / d * (m - d); z += dz / d * (m - d); if (b.you) b.bump = .3; } } }
    b.x = clamp(x, EDGE.west, EDGE.east); b.z = clamp(z, EDGE.north, EDGE.south);
  }

  // --------------------------------------------------------------------- you
  _you(dt, I) {
    const p = this.p, w = this.w, boa = this.boa; this._depth(p); const press = I.act && !this._a, free = !I.act && this._a, dive = I.alt && !this._d; this._a = !!I.act; this._d = !!I.alt; if (I.sniff && !this._q) this.sniff(); this._q = !!I.sniff; p.cool = Math.max(0, p.cool - dt); p.sore = Math.max(0, (p.sore || 0) - dt); p.bump = Math.max(0, (p.bump || 0) - dt);
    const float = boa ? p.thick * 1.5 : ANIMALS[p.kind].hip * p.s * .85, wet = p.deep > float; p.wet = wet; p.swim = damp(p.swim, wet ? 1 : 0, 5, dt); const q = Q; heightAt(p.x, p.z, q); p.mat = wet ? matAt(p.x, p.z, q) : 0; p.roof = coverAt(p.x, p.z, q); p.still = q.old ? 1 : q.w < 20 ? .7 : 0;
    if (this.seized) return this._caught(dt, press, I); if (this.gulp) return this._swallow(dt, I); if (this.grip) return this._squeeze(dt, press, I);
    // ---- up, down, or lie still
    p.dives = wet && p.deep > float * 1.5 + .25; if (dive) { if (p.dives) { p.low = !p.low; p.lie = false; this._say(p.low ? 'dive' : 'rise'); } else p.lie = !p.lie; } if (!wet || p.deep < float * 1.5 + .15) p.low = false; if (I.mag > .3 && p.lie && !dive) p.lie = false; if (p.air <= 0 && p.low) { p.low = false; this._say('gasp'); }
    this._choose(); const can = this.can, near = can?.b && p.low ? can.b.dep : null, want = !wet ? 0 : p.low ? clamp(near ?? Math.min(p.deep * .55, 2.6), p.thick * 2.5 + .15, Math.max(p.thick * 2, p.deep - p.thick * 1.4)) : boa ? p.thick * .75 : float * .35; p.dep = damp(p.dep, want, 1.7, dt);
    // ---- how fast
    let mag = clamp(I.mag || 0), run = I.run && mag > .2 && p.air > .03 && !p.blown; const full = this._load(), held = I.act && can && can.hold; if (held) mag = 0; const L = p.s;
    const sp = boa ? (wet ? 1.55 + .075 * L : 1.0 - .012 * L) * (run ? (wet ? 1.95 : 1.55) : 1) * (1 - .45 * full) : (wet ? 1.5 : 1.15) * Math.sqrt(p.s) * (run ? (wet ? 2.2 : 2.5) : 1) * (1 - .25 * full), turn = boa ? (wet ? 2.6 : 2.0) / (1 + .09 * L) + .5 : (wet ? 2.6 : 3.4);
    // ---- the strike: hold to draw back, let go to throw the head
    if (boa) { const s = this.strike; if (s) { s.t += dt; if (s.t < .17) { if (s.b && !s.done) s.a = wrapPi(s.a + clamp(wrapPi(aim(p, s.b) - s.a), -dt * 9, dt * 9)); const step = s.reach / .17 * dt; p.x += Math.cos(s.a) * step; p.z -= Math.sin(s.a) * step; p.yaw = wrapPi(p.yaw + wrapPi(s.a - p.yaw) * Math.min(1, dt * 14)); p.v = .5; this._hit(s); } else if (s.t > .55) this.strike = null; p.jaw = damp(p.jaw, s.t < .3 ? 1 : 0, 18, dt); p.cock = 0; this._needsAir(dt, run); return; } const drawn = can?.verb === 'strike' && I.act; p.cock = drawn ? Math.min(1, p.cock + dt * 1.9) : 0; if (drawn) { mag *= .25; if (can.b) { I = { ...I, dir: aim(p, can.b) }; mag = Math.max(mag, .04); } } if (free && can?.verb === 'strike' && !p.cool) this._throw(can.b, this.cocked); this.cocked = p.cock; }
    if (run) p.ran = (p.ran || 0) + dt; p.run = run; this._go(p, dt, mag > .03 ? I.dir : p.yaw, sp * mag, turn * (.35 + .65 * Math.min(1, mag * 2)), wet ? 2.2 : 4); this.moved += p.v * dt; p.jaw = damp(p.jaw, 0, 9, dt);
    if (!boa) { if (press && can?.verb === 'bite' && !p.cool) this._bite(can.b); if (p.snap > 0) { p.snap -= dt; p.jaw = Math.max(p.jaw, Math.sin(Math.max(0, p.snap) * 12)); } }
    this._work(dt, I); this._needsAir(dt, run);
    // ---- seen or not
    const slow = smooth(.7, .1, p.v / (boa ? 1.8 : 1.4)), green = wet ? (p.low ? .55 + .2 * p.mat : .25 + .6 * p.mat) : p.cover; if (!wet && (this._c = (this._c || 0) - dt) < 0) { this._c = .4; p.cover = clamp(this._green(p.x, p.z)); } p.hide = clamp(green * (.25 + .75 * slow) + (w.night ? .12 : 0) + .12 * slow); p.loud = p.run ? 1.7 : .22 + .78 * Math.pow(clamp(p.v / (boa ? 1.7 : 1.3)), 1.2); p.lie = p.lie && p.v < .4;
    p.coil = damp(p.coil, p.lie || this.birthing ? 1 : 0, 2, dt); p.rest = boa ? 0 : damp(p.rest, p.lie ? 1 : 0, 3, dt); this.lieT = p.lie && !this.threat ? (this.lieT || 0) + dt : 0; this.lapse = smooth(1.3, 2.6, this.lieT || 0);
  }
  /** How much undergrowth there is at a point. */
  _green(x, z) { const T = this.flora.tall(Math.floor(x / 48), Math.floor(z / 48)); let g = .2; for (const n of ['ginger', 'lowpalm', 'veil', 'bush', 'reed']) { const A = T[n]; for (let i = 0; i < A.length; i += 8) { const d = Math.hypot(A[i] - x, A[i + 2] - z); if (d < 2.6 && A[i + 7] > 50) g += .34 * (1 - d / 2.6); } } return g; }
  _load() { let k = 0; for (const l of this.p.lumps) k += l.kg; return clamp(k / this.p.kg / .8); }
  /** What the button does now. */
  _choose() {
    const p = this.p, boa = this.boa, wet = p.wet, [hx, hz] = this.nose3(p), H = { x: hx, z: hz }; this.can = null; let best = null, m = 1e9;
    const meat = this.beasts.find((b) => b.hp <= 0 && b.meat > 0 && Math.hypot(b.x - hx, b.z - hz) < (boa ? .9 + .10 * p.s : .5 + b.long * .5)); if (meat && (boa ? meat.kg < p.kg * 1.05 && this._load() < .55 : p.food < .995)) { this.can = { verb: boa ? 'swallow' : 'eat', b: meat, hold: true }; return; }
    const suit = this.beasts.find((b) => b.role === 'suitor' && b.ready); if (suit && dist(suit, p) < (boa ? 2 + suit.s * .2 : 2.2 * p.s + .8)) { this.can = { verb: 'greet', b: suit, hold: true }; return; }
    if (boa) { if (this.due > 0 && this.due < 40 && p.v < .9 && this.cradle(p)) { this.can = { verb: 'birth', hold: true }; return; } } else { const N = this.nest; if (N && N.t >= N.T && dist(N, p) < 2.2) { this.can = { verb: 'open', hold: true }; return; } if (this.mate && !N && !this.kin.length && this.grown && !wet && p.v < .7 && this.dry(p)) { this.can = { verb: 'nest', hold: true }; return; } }
    const reach = boa ? .40 * Math.min(p.s, 7) + .05 * p.s + .35 : .42 + .38 * p.s; for (const b of this.beasts) { if (b.hp <= 0 || b.role === 'kid' || b.role === 'mate' || b.role === 'suitor' || b.role === 'young') continue; if (TURTLE[b.kind]) continue; const d = Math.hypot(b.x - hx, b.z - hz) - b.thick - b.long * .25, a = Math.abs(wrapPi(aim(H, b) - p.yaw)); if (d > reach || a > (d < .5 ? 1.9 : 1.15) || Math.abs(b.dep - p.dep) > 1.0 + .12 * (boa ? p.s : 1)) continue; if (boa ? b.kg > p.kg * 2.2 : b.kg > p.kg * 1.4 && b.hunt !== p) continue; const q = d + a * .6 - Math.min(.6, b.kg / p.kg); if (q < m) { m = q; best = b; } }
    this.can = { verb: boa ? 'strike' : 'bite', b: best };
  }
  /** Quiet, shallow water under leaves: where young snakes are safest. */
  cradle(p) { return p.deep > .12 && p.deep < 1.7 && (p.still > .5 || p.mat > .25) || p.deep > -.1 && p.deep < .6 && p.roof > .5; }
  /** High enough that this year's flood will not reach it. */
  dry(p) { return p.ground > Math.max(this.w.crest(), this.w.y > .5 ? this.w.crest(this.w.year + 1) : -9) + .18 && slopeAt(p.x, p.z) < .5; }
  _throw(b, k = 0) { const p = this.p, max = lerp(.16, .40, k) * Math.min(p.s, 7) + .05 * p.s + .3, d = b ? Math.max(.1, dist(b, p) - b.thick * .5) : max, a = b ? aim(p, b) : p.yaw; this.strike = { t: 0, a, reach: Math.min(max, d + (b?.state === 'flee' ? .25 : 0)), b, k }; p.cool = .7; p.air = Math.max(0, p.air - .03); p.lie = false; this._say('strike', { x: p.x, z: p.z, wet: p.wet }); }
  _hit(s) {
    if (s.done) return; const p = this.p; for (const b of this.beasts) { if (b.hp <= 0 || b.role && b.role !== 'thief') continue; const d = Math.min(dist(b, p), Math.hypot(...this.nose3(b).map((v, i) => v - (i ? p.z : p.x)))) - b.thick - b.long * .12; if (d > (b === s.b ? .20 + .16 * s.k : .08) + .025 * p.s || TURTLE[b.kind] && b !== s.b) continue; s.done = true; this.hits = (this.hits || 0) + 1;
      if (b.kg > p.kg * 1.25) { b.hp -= .1; b.alarm = 2; this._say('toobig', { kind: b.kind, x: b.x, z: b.z }); if (CROC[b.kind] || SNAKE[b.kind]) this._attack(b); return; }
      if (b.kg < p.kg * .05) { this._gulpDown(b); return; } b.held = true; b.state = 'held'; this.grip = { b, life: 1, t: 0, beat: 0, gap: 1.0, press: 0, good: 0, miss: 0, x: b.x, z: b.z }; p.low = p.low && p.wet; this._say('grab', { kind: b.kind, x: b.x, z: b.z }); this._note('strike'); return; }
  }
  /** Something small goes down whole. */
  _gulpDown(b) { const p = this.p; b.hp = 0; b.gone = true; this._die(b); this._fill(b.kg); this._say('gulp', { kind: b.kind, x: b.x, z: b.z, kg: b.kg }); this.meals++; if (FISH[b.kind]) this._note('fish'); if (this.boa) p.lumps.push({ u: .05, r: Math.max(b.thick, p.thick * .5), kg: b.kg, w: .025 }); }
  _die(b) { if (b.band) this.w.lose(b.band); }
  _bite(b) { const p = this.p; p.cool = .42; p.snap = .26; this._say('snap', { x: p.x, z: p.z }); if (!b) return; const [hx, hz] = this.nose3(p); this._say('bite', { x: b.x, z: b.z, kind: b.kind }); if (b.kg < p.kg * .16 && !SNAKE[b.kind]) { this._gulpDown(b); return; } const k = clamp(.55 * Math.pow(p.kg / b.kg, .6), .05, .8); b.hp -= k; b.sore = 1; b.alarm = 2; b.hurt = 1; if (b.role === 'thief' || b.hunt === p) { b.hunt = null; b.cool = 14; b.state = 'flee'; b.t = 5; } if (b.hp <= 0) { this._slain(b); } void hx; void hz; }
  _slain(b) { b.hp = 0; b.meat = b.kg * .8; b.v = 0; b.state = 'dead'; this.kills++; this._die(b); this._say('kill', { kind: b.kind, x: b.x, z: b.z, kg: b.kg }); }

  // ------------------------------------------------------------- hold and swallow
  /** You can feel its heart. Tighten on the beat; or just hold on, which takes longer. */
  _squeeze(dt, press, I) {
    const p = this.p, g = this.grip, b = g.b, r = b.kg / p.kg, h = 1 - g.life; g.t += dt; g.beat += dt; g.gap = lerp(.95, 1.7, h * h); if (g.beat > g.gap) { g.beat -= g.gap; g.n = (g.n || 0) + 1; this._say('heart', { h }); } const near = Math.min(g.beat, g.gap - g.beat), on = near < .21; g.press = Math.max(0, g.press - dt * 2.4);
    const pow = clamp(.155 / (.55 + r * .75), .05, .22); if (press) { g.press = 1; if (on) { g.life -= pow; g.good++; this._note('heart'); this._say('tight', { good: 1 }); } else { g.life -= pow * .28; g.miss++; this._say('tight', { good: 0 }); } } g.life -= dt * (I.act ? .034 : .018) / (.6 + r);
    b.v = 0; b.shake = .25 + .75 * g.life; b.swim = damp(b.swim, p.wet ? 1 : 0, 3, dt); const th = Math.sin(g.t * 5) * g.life * .5; b.yaw = wrapPi(b.yaw + th * dt * 1.5); p.v = 0; p.yaw = wrapPi(p.yaw + wrapPi(aim(p, b) - p.yaw) * Math.min(1, dt * 3)); this._depth(b); b.dep = damp(b.dep, p.wet ? Math.min(b.deep - b.thick, p.low ? Math.max(1, p.thick * 3) : p.thick * .9) : 0, 1.4, dt); p.dep = b.dep; p.jaw = damp(p.jaw, .35, 8, dt); p.cock = 0;
    if (CROC[b.kind] && r > .15 && this.r() < dt * .55 * g.life * Math.sqrt(r)) { const n = clamp(.05 * r + .015); this._hurt(n, b.kind); this._say('bitten', { kind: b.kind, n }); }
    if (p.wet && p.dep > .6) this._needsAir(dt, false, .5); else this._needsAir(dt, false);
    if (I.mag > .85) { g.away = (g.away || 0) + dt; if (g.away > .8) { this._letGo(b); return; } } else g.away = 0;
    if (r > .9 && g.t > 3 + 4 / r && g.life > .55) { this._say('broke', { kind: b.kind }); this._letGo(b); b.alarm = 2; return; }
    if (g.life <= 0) { this.grip = null; b.held = false; b.shake = 0; this._slain(b); this._note(b.kg > 2 ? 'blood' : 'strike'); if (CROC[b.kind]) this._note('crocmeal'); if (g.t > 9) this._note('lungs'); p.cool = .5; }
  }
  _letGo(b) { this.grip = null; b.held = false; b.shake = 0; b.state = 'flee'; b.t = 6; b.alarm = 2; this.p.cool = 1; this._say('loose', { kind: b.kind }); }
  _work(dt, I) {
    const c = this.can, p = this.p, on = I.act && c?.hold; if (!on || this._v !== c.verb) this.work = 0; this._v = c?.verb; if (!on) return; this.work += dt;
    if (c.verb === 'swallow' && this.work > .35) { const b = c.b; this.gulp = { b, k: 0, T: 1.8 + 7 * clamp(b.kg / p.kg), x: p.x, z: p.z }; b.meat = 0; b.state = 'swallowed'; this.work = 0; this._say('swallow', { kind: b.kind }); }
    else if (c.verb === 'eat') { const b = c.b, n = Math.min(b.meat, dt * p.kg * .05); b.meat -= n; this._fill(n); p.jaw = .35 + .35 * Math.sin(this.time * 9); if ((this._e = (this._e || 0) - dt) < 0) { this._e = .55; this._say('eat', { x: b.x, z: b.z }); } if (b.meat <= 0) { b.gone = true; this.meals++; } }
    else if (c.verb === 'greet' && this.work > 1.6) { this.work = 0; const s = c.b; if (this.boa) { for (const q of this.beasts) if (q.role === 'suitor') { q.role = 'past'; q.state = 'flee'; q.t = 20; } this.due = 130; this._say('carrying'); this._note('birth'); } else { s.role = 'mate'; s.state = 'follow'; this.mate = s; this._say('paired'); } this.suit = 1e9; }
    else if (c.verb === 'birth' && this.work > 2.4) { this.work = 0; this._birth(true); } else if (c.verb === 'nest') { if ((this._e = (this._e || 0) - dt) < 0) { this._e = .3; this._say('dirt', { x: p.x, z: p.z }); } if (this.work > 3.4) { this.work = 0; const [x, z] = this.nose3(p); this.nest = { x, z, t: 0, T: 95, n: 7 + Math.floor(this.r() * 5) }; this.w.nests.push({ x, z, yr: this.w.year }); this._say('laid', { n: this.nest.n }); this._note('nest'); } } else if (c.verb === 'open' && this.work > 1.3) { this.work = 0; this._hatch(1); }
  }
  /** Head first, a side of the jaw at a time. Move off and it comes back up. */
  _swallow(dt, I) {
    const p = this.p, g = this.gulp, b = g.b; if (I.mag > .75) { g.off = (g.off || 0) + dt; if (g.off > .7) { this.gulp = null; b.meat = b.kg * .8; b.state = 'dead'; this._say('spat', { kind: b.kind }); p.cool = .6; return; } } else g.off = 0; const go = this.threat ? .5 : 1; g.k += dt / g.T * (I.act ? 1.35 : 1) * go; p.v = 0; p.jaw = damp(p.jaw, .55 + .25 * Math.sin(this.time * 4) + .2 * clamp(b.thick / p.thick), 7, dt); this._needsAir(dt, false, p.wet ? 0 : 1); p.dep = damp(p.dep, p.wet ? p.thick * .8 : 0, 1.5, dt); p.low = false; p.cock = 0;
    const L = b.long, e = smooth(.02, .98, g.k) * (L + .1), f = [Math.cos(p.yaw), -Math.sin(p.yaw)], at = Math.max(0, L - e); b.yaw = wrapPi(p.yaw + Math.PI); const lead = L - e - (L - b.fore) ; b.x = p.x + f[0] * (b.fore - e); b.z = p.z + f[1] * (b.fore - e); void at; void lead; b.swim = 1; b.v = 0; b.yawRate = 0; b.dep = p.dep; b.swallow = 1;
    if (!g.lump) { g.lump = { u: .05, r: 0, kg: 0, w: .03, load: 1 }; p.lumps.push(g.lump); } g.lump.r = Math.min(b.thick * 1.05, p.thick * 1.75) * smooth(.05, .6, g.k); g.lump.w = clamp(L * .36 / p.s, .03, .13); g.lump.u = .05 + g.lump.w * g.k * 1.2;
    if (g.k >= 1) { g.lump.kg = b.kg; g.lump.load = 0; b.gone = true; this.gulp = null; this.meals++; p.jaw = 0; this._say('down', { kind: b.kind, kg: b.kg, r: b.kg / p.kg }); this._note('swallow'); if (FISH[b.kind]) this._note('fish'); p.cool = .4; }
  }
  /** Snakes digest over time, and grow on it; the croc feels it at once. */
  _fill(kg) { const p = this.p, d = kg / p.kg; this.ate += kg; if (this.boa) return; for (const k of this.kin) if (dist(k, p) < 12) k.fed = Math.min(1, k.fed + Math.min(.30, d * 3)); p.food = Math.min(1, p.food + d * 5.5); if (p.s < 1.02) this.size(p, Math.min(1.02, p.s + 1.15 * Math.min(.2, d) * (1.35 - p.s))); this._grew(); }
  _grew() { const p = this.p, was = this.big; if (p.s <= was) return; this.big = p.s; const M = this.boa ? [3, 4.8, 6, 7, 8, 9, 10, 11, 12, 12.8, 14] : [.7, .85, .97]; for (const m of M) if (was < m && p.s >= m) this._say('grow', { s: m, adult: m === LIVES[this.life].grown, full: this.boa ? m === 12.8 : false }); }

  // -------------------------------------------------------------------- needs
  _needsAir(dt, run, k = 1) { const p = this.p, under = p.wet && p.dep > p.thick * 2 + .12; p.under = under; if (under) p.air -= dt * k * (1 / (this.boa ? 62 : 50)) * (p.v > .4 ? 1.35 : .7); else p.air += dt * (run ? 0 : .20); if (run) p.air -= dt * (this.boa ? .085 : .10); p.air = clamp(p.air); if (p.air <= .01) { if (!p.blown) this._say('warn', { what: under ? 'air' : 'wind' }); p.blown = true; if (under) this._hurt(dt * .06, 'drown'); } else if (p.air > .3) p.blown = false; }
  _needs(dt) {
    const p = this.p, boa = this.boa, L = this._load(), rest = p.lie ? .6 : 1;
    if (boa) {
      for (const l of p.lumps) { if (l.load) continue; if (l.u < .45) l.u += dt * .035; else { const n = Math.min(l.kg, dt * (.9 + .6 * (p.lie ? 1 : 0)) * p.kg / 62), k = n / Math.max(l.kg, 1e-6); l.r *= Math.max(0, 1 - k * .45); this._digest(l, k); l.kg -= n; } } p.lumps = p.lumps.filter((l) => l.load || l.kg > 1e-4); p.food = Math.max(0, p.food - dt * rest * .0035 * Math.pow(5.4 / p.kg, .15) * (this.due > 0 ? 1.15 : 1)); if (L > .12 && p.lie) this._note('gut'); if (L > .3) this._note('lump');
    } else p.food = Math.max(0, p.food - dt * rest * .0038);
    if (p.food <= 0) this._hurt(dt * .009, 'starve'); else if (p.food > .2 && p.hp < 1) p.hp = Math.min(1, p.hp + dt * (.0055 + (p.lie ? .007 : 0))); const low = p.food < .22; if (low && !this._f) this._say('warn', { what: 'food' }); this._f = low;
  }
  /** k of what is left of meal l. What a meal is worth goes by its weight against yours: one the size of you feeds you for a year. */
  _digest(l, k) { const p = this.p; if (l.food == null) { const r = l.kg / p.kg; l.food = Math.min(1, 1.7 * Math.pow(r, .6)); l.grow = p.kg * .60 * Math.pow(r, .75) * (1 - smooth(11.6, 15, p.s)); } p.food = Math.min(1, p.food + l.food * k); this.size(p, lengthOf(p.kg + l.grow * k)); l.food *= 1 - k; l.grow *= 1 - k; this._grew(); }
  _hurt(n, why) { const p = this.p; if (this.phase !== 'life') return; p.hp -= n; this.why = why; this._say('hurt', { n, why }); if (p.hp <= 0) { if (this.calm > 1e3) { p.hp = .5; return; } this._end(why); } }
  _end(why) { const p = this.p, w = this.w; p.hp = 0; this.phase = 'over'; this.grip = this.gulp = this.seized = null; w.graves.push({ x: Math.round(p.x), z: Math.round(p.z), k: this.life, s: +p.s.toFixed(2), who: this.gen, yr: w.year }); this._say('death', { cause: why, age: (w.t - this.born) / YEAR, heirs: this.heirs, wet: p.wet, s: p.s, x: p.x, z: p.z, flood: w.full }); }
  get heirs() { return this.boa ? this.brood.length ? 1 : 0 : this.kin.length; }

  // ------------------------------------------------------------------ family
  _kindred(dt) {
    const p = this.p, w = this.w, r = this.r; this.brood = this.brood.filter((b) => (w.t - b.t) / YEAR < 9);
    if (this.grown && !this.mate && !this.nest && !this.kin.length && !(this.due > 0) && p.food > .35 && this.suit < 1e8) { this.suit -= dt; if (this.suit < 0 && !this.beasts.some((b) => b.role === 'suitor')) { const n = this.boa ? 2 : 1; for (let i = 0; i < n; i++) { const a = r() * TAU, d = 26 + 6 * i, q = this.boa ? w.waterNear(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d) : { x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d }; this.beasts.push(this._beast(this.life, q.x, q.z, this.boa ? Math.min(p.s * (.55 + .12 * r()), 7.5) : .92 + .1 * r(), { role: 'suitor', state: 'court' })); } this._say('suitor', { n }); this._note('suitor'); this.suit = 90; } }
    if (this.boa) { if (this.due > 0) { const was = this.due; this.due -= dt; if (was >= 38 && this.due < 38) this._say('due'); if (this.due <= 0) this._birth(false); } else if (this.suit > 1e8) this.suit = 240; return; }
    const N = this.nest; if (N) {
      const was = N.t; N.t += dt; if (w.water > ground(N.x, N.z) + .12) { this.nest = null; this.suit = 60; this._say('drowned'); return; } if (was < N.T && N.t >= N.T) { this._say('calling'); } if (N.t > N.T + 40) this._hatch(.5);
      if (N.t < N.T && (this.thiefT = (this.thiefT ?? 26) - dt) < 0 && !this.beasts.some((b) => b.role === 'thief')) { this.thiefT = 34 + 20 * r(); const a = r() * TAU, s = this._beast('cerrejonisuchus', N.x + Math.cos(a) * 24, N.z + Math.sin(a) * 24, .7 + .3 * r(), { role: 'thief', state: 'raid' }); this.beasts.push(s); this._say('thief', { x: s.x, z: s.z }); }
    } for (const k of this.kin) { k.fed = Math.max(0, k.fed - dt * .0042); if (k.fed <= 0) { k.hp = 0; k.gone = true; this.lostKin++; this._say('lostkid', { by: 'starve' }); continue; } this.size(k, k.s + dt * (LIVES.cerrejonisuchus.leave - .2) / 380 * (.5 + k.fed) * (.8 + .5 * k.hue)); if (k.s >= LIVES.cerrejonisuchus.leave) { k.role = 'past'; k.state = 'flee'; k.t = 30; this.raised++; this._say('leavehome', { n: this.raised }); if (!this.kin.length) this.suit = 60; } } if (this.nest == null && !this.kin.length && this.mate && this.suit < 1e8) this.suit = 1e9; if (this.mate && this.mate.hp <= 0) { this.mate = null; this.suit = 60; this._say('widow'); }
  }
  /** n young, all at once, and nobody looks after them. */
  _birth(well) { const p = this.p, r = this.r, n = Math.round(clamp(14 + p.kg * .024, 14, 42) * (.85 + .3 * r())); this.due = 0; this.suit = 260; this.brood.push({ t: this.w.t, n: well ? n : Math.round(n * .5) }); this.raised += well ? n : Math.round(n * .5); for (let i = 0; i < 12; i++) { const a = r() * TAU; this.beasts.push(this._beast('titanoboa', p.x + Math.cos(a) * .6, p.z + Math.sin(a) * .6, 1.9 + .2 * r(), { role: 'young', state: 'flee', t: 25, yaw: a })); } p.food = Math.max(.12, p.food - .30); this._say('birth', { n, well }); this._note('litter'); }
  /** Of a litter, how many are left: half go in the first few months, and then fewer. */
  left(b) { const a = (this.w.t - b.t) / YEAR; return Math.max(1, Math.round(b.n * Math.pow(.5, a / (.35 + .5 * a)))); }
  _hatch(k) { const N = this.nest, n = Math.max(1, Math.round(Math.min(N.n, 6) * k)); this.nest = null; this.thiefT = 26; for (let i = 0; i < n; i++) this.beasts.push(this._beast('cerrejonisuchus', N.x + this.r() - .5, N.z + this.r() - .5, LIVES.cerrejonisuchus.born, { role: 'kid', state: 'follow', fed: .7 })); if (this.mate) { this.mate.role = 'past'; this.mate = null; } this._say('hatch', { n, of: N.n }); this._note('hatch'); }
  /** Carry on as one of your own. */
  heir() {
    const w = this.w; if (this.boa) { if (!this.brood.length) return null; const b = this.brood[0], a = (w.t - b.t) / YEAR, s = clamp(2.05 + 1.15 * a, 2.05, 4.6); return new Sim('titanoboa', { world: w, seed: Math.floor(w.t * 7), s, gen: this.gen + 1, flora: this.flora, calm: 24, seen: [...this.seen] }); }
    const K = this.kin.sort((a, b) => b.s - a.s), me = K[0]; if (!me) return null; const S = new Sim('cerrejonisuchus', { world: w, seed: Math.floor(w.t * 7), s: Math.max(me.s, .34), x: me.x, z: me.z, yaw: me.yaw, gen: this.gen + 1, flora: this.flora, calm: 24, seen: [...this.seen] }); S.suit = 60; return S;
  }

  // --------------------------------------------------------- who is about here
  _near(first) {
    const p = this.p, w = this.w; if (this.threat || this.seized) this.quiet = 0; else if (!this.calm) this.quiet = (this.quiet || 0) + .5;
    // it is never quiet for long: after a while the nearest big snake comes this way
    if (this.quiet > (this.boa ? 200 : 130) && this.phase === 'life' && (!this.boa || p.s < 6)) { this.quiet = 40; const b = w.bands.filter((q) => q.k === 'titanoboa' && !q.on).sort((a, c) => dist(a, p) - dist(c, p))[0]; if (b) { const a = this.r() * TAU, q = w.waterNear(p.x + Math.cos(a) * 46, p.z + Math.sin(a) * 46, 'any', .5); if (dist(q, p) > 24 && dist(q, p) < 80) { b.x = b.gx = q.x; b.z = b.gz = q.z; } } } for (const b of w.bands) { const d = Math.hypot(b.x - p.x, b.z - p.z); if (!b.on && d < NEAR && (first || d > 26)) this._wake(b, first); }
    for (const b of w.bands) if (b.on) { const L = this.beasts.filter((q) => q.band === b.id && q.hp > 0); if (!L.length) { b.on = false; continue; } let x = 0, z = 0; for (const q of L) { x += q.x; z += q.z; } b.x = x / L.length; b.z = z / L.length; if (Math.hypot(b.x - p.x, b.z - p.z) > FAR && !L.some((q) => q.hunt || q.held)) { b.on = false; b.gx = b.x; b.gz = b.z; for (const q of L) q.gone = true; } }
    for (const b of this.beasts) if (!b.band && b.role !== 'kid' && b.role !== 'mate' && dist(b, p) > FAR + 20 && !b.held) b.gone = true;
  }
  _wake(b, first) {
    const C = CAST[b.k], r = rng(b.seed), w = this.w; let at = b; if (!C.bank) { const q = w.waterNear(b.x, b.z, C.at, .45); if (q.d > 70) return; at = q; } else { const q = w.waterNear(b.x, b.z, C.at, .2); if (q.d < 120) at = w.shore(q, .5, 9, this.r) || b; } if (!first && Math.hypot(at.x - this.p.x, at.z - this.p.z) < 22) return; b.on = true; b.x = at.x; b.z = at.z;
    for (let i = 0; i < b.n; i++) { const u = r(), s = lerp(C.s[0], C.s[1], SNAKE[b.k] ? u * u * .7 + u * .3 : u), R = C.bank ? 3 : b.k === 'minnow' ? .8 : 2.5; this.beasts.push(this._beast(b.k, at.x + (r() - .5) * R * 2, at.z + (r() - .5) * R * 2, s, { band: b.id, hue: r(), state: 'idle', lead: i === 0 })); }
  }
  /** Taste the air or the water: what is about, and where. */
  sniff() {
    const p = this.p, w = this.w, S = [], put = (k, n, o, far = 60) => { const d = dist(o, p); if (d < far) S.push({ k, n, o, get x() { return o.x; }, get z() { return o.z; }, d }); }; for (const b of this.beasts) { if (b.hp <= 0) { if (b.meat > 0) put('meat', b.kind, b); continue; } if (b.role === 'kid' || b.role === 'mate') continue; if (this._fears(p, b)) put('danger', b.kind, b, 70); else if (this.edible(b)) put('prey', b.kind, b, 50); }
    S.sort((a, b) => a.d - b.d); const out = S.filter((q) => q.k === 'danger').slice(0, 3), kinds = {}; for (const q of S) { if (q.k === 'danger') continue; const n = kinds[q.n] = (kinds[q.n] || 0) + 1; if (n > (q.n === 'minnow' ? 1 : 2)) continue; out.push(q); if (out.length > 6) break; } if (!out.some((q) => q.k === 'prey')) { const worth = (b) => { const kg = weigh(b.k, lerp(...CAST[b.k].s, .5)), r = kg / p.kg; return this.edible({ kind: b.k, kg }) && r > .03 ? dist(b, p) / Math.pow(Math.min(r, .6), .4) : 1e9; }, L = w.bands.filter((b) => !b.on && worth(b) < 1e9).sort((a, b) => worth(a) - worth(b)).slice(0, 2); for (const b of L) out.push({ k: 'prey', n: b.k, o: b, x: b.x, z: b.z, d: dist(b, p) }); } const q = w.waterNear(p.x, p.z); if (!p.wet) out.push({ k: 'water', n: 'water', o: q, x: q.x, z: q.z, d: q.d }); if (this.nest) out.push({ k: 'home', n: 'nest', o: this.nest, x: this.nest.x, z: this.nest.z, d: dist(this.nest, p) });
    this.smells = out; this.nose = 9; this._say('sniff', { n: out.length }); this._note('taste');
  }
  edible(b) { const p = this.p; return !TURTLE[b.kind] && (this.boa ? b.kg < p.kg * .95 && b.kg > p.kg * .012 && !(SNAKE[b.kind]) : b.kg < p.kg * .75 && !SNAKE[b.kind] && b.kind !== 'cerrejonisuchus'); }
  /** Is b something a should keep away from? */
  _fears(a, b) { if (SNAKE[b.kind]) return b.kg > a.kg * 1.25; if (b.kind === 'anthracosuchus' || b.kind === 'acherontisuchus') return b.kg > a.kg * (a.kind === 'titanoboa' ? 2.2 : 1.5); if (b.kind === 'cerrejonisuchus') return a.kind === 'titanoboa' && b.kg > a.kg * 1.9; return false; }

  // ---------------------------------------------------------------- everyone else
  _live(b, dt) {
    b.t -= dt; b.tick -= dt; b.cool = Math.max(0, b.cool - dt); b.sore = Math.max(0, (b.sore || 0) - dt); this._depth(b); const d = this.near(b);
    if (b.hp <= 0) { b.v = 0; if (b.swallow) return; b.dead = Math.min(1, b.dead + dt * 1.6); b.rot = (b.rot || 0) + dt; b.swim = damp(b.swim, b.deep > .3 ? 1 : 0, 2, dt); b.dep = damp(b.dep, Math.min(Math.max(0, b.deep - b.thick), b.thick * .6), 1, dt); if (b.rot > 150) b.gone = true; return; } if (b.held || b.holding) return;
    if (d > 58 && !b.role) { b.slow = (b.slow || 0) + dt; if (b.slow < .2) return; dt = b.slow; b.slow = 0; }
    if (b.kind === 'frog') return this._frog(b, dt, d); this._notice(b, dt, d);
    if (FISH[b.kind] || TURTLE[b.kind]) return this._swimmer(b, dt, d); return this._hunter(b, dt, d);
  }
  near(b) { return dist(b, this.p); }
  /** How alarmed it is by you. Slow, low, covered and from behind is how you get close. */
  _notice(b, dt, d) {
    const p = this.p, R = SENSE[b.kind] * (.75 + .25 * Math.sqrt(b.s)) * p.loud * lerp(1.15, .45, p.hide) * (Math.abs(wrapPi(aim(b, p) - b.yaw)) < 1.9 ? 1 : .62) * (this.grip || this.gulp ? .5 : 1); const fear = this.boa ? p.kg > b.kg * .55 : p.kg > b.kg * 1.1 && !SNAKE[b.kind]; if (fear && this.phase === 'life' && d < R + p.long * .1) b.alarm = Math.min(2.2, b.alarm + dt * (.2 + 1.6 * (1 - d / (R + p.long * .1)))); else b.alarm = Math.max(0, b.alarm - dt * .28);
  }
  /** Steer b somewhere it can go. need: how deep the water must be; negative means any ground will do. */
  _way(b, want, look, need) { const ok = (a) => { for (const k of [.5, 1]) { const x = b.x + Math.cos(a) * look * k, z = b.z - Math.sin(a) * look * k; if (x < EDGE.west || x > EDGE.east || z < EDGE.north || z > EDGE.south) return false; if (need >= 0 && this.w.water - ground(x, z) < need) return false; } return true; }; if (ok(want)) return want; const s = b.hand = b.hand || (this.r() < .5 ? 1 : -1); for (const a of [.5, .95, 1.5, 2.1, 2.7]) { if (ok(want + a * s)) return want + a * s; if (ok(want - a * s)) { b.hand = -s; return want - a * s; } } return null; }
  _swimmer(b, dt, d) {
    const p = this.p, T = TURTLE[b.kind], need = T ? .34 * b.s + .1 : Math.max(.16, b.thick * 2.4); b.swim = damp(b.swim, b.deep > need * .6 ? 1 : 0, 3, dt); let v = CRUISE[b.kind] * (.6 + .4 * b.s), dir = b.goal ?? b.yaw;
    if (b.alarm > 1) { if (b.state !== 'flee') { b.state = 'flee'; b.t = 2.4 + 2 * this.r(); b.burst = 1; if (d < 16) this._say('fled', { kind: b.kind, x: b.x, z: b.z }); } } if (b.state === 'flee') { b.burst = Math.max(0, b.burst - dt * .42); v = lerp(CRUISE[b.kind] * 2, BURST[b.kind] * (.55 + .45 * Math.sqrt(b.s)), b.burst); dir = aim(p, b) + .5 * Math.sin(b.hue * 20 + this.time * 2); if (b.t < 0) { b.state = 'idle'; b.alarm = Math.min(b.alarm, .5); b.t = 3; } }
    else { if (b.t < 0) { b.t = 4 + this.r() * 8; b.goal = b.yaw + (this.r() - .5) * 2.4; b.pause = this.r() < (T ? .5 : .35); b.frac = this.r(); if (b.kind === 'minnow' && !b.lead) { const L = this.beasts.find((q) => q.band === b.band && q.lead); if (L) { b.goal = aim(b, L); b.pause = false; if (dist(L, b) < 1.4) b.goal = L.yaw + (this.r() - .5); b.t = .5 + this.r(); } } } if (b.pause) v *= .12; }
    const a = this._way(b, dir, Math.max(1.2, b.long * .9 + b.v * .5), need); if (a == null) { const q = this.w.waterNear(b.x, b.z, 'any', need); dir = aim(b, q); if (b.deep < need * .5 && !T && q.d > 3) v = .25; } else dir = a; this._go(b, dt, dir, v, T ? .9 : 2.6 / Math.sqrt(Math.max(.25, b.long)), 3); const lo = Math.max(b.thick, b.deep - b.thick * 1.3), D = b.state === 'flee' ? .6 : (b.frac ?? .4), want = clamp(T ? (b.pause && D < .4 ? b.thick * .5 : lo * (.3 + .6 * D)) : lerp(.18 + b.thick, Math.min(lo, 1.9), D), b.thick * .6, lo); b.dep = damp(b.dep, want, .9, dt); b.pitch = clamp((want - b.dep) * -.35, -.35, .35);
  }
  _frog(b, dt, d) {
    const p = this.p; if (b.hop > 0) { b.hop -= dt * 2.6; b.x += Math.cos(b.yaw) * b.v * dt; b.z -= Math.sin(b.yaw) * b.v * dt; b.up = Math.sin(Math.max(0, b.hop) * Math.PI) * .32; if (b.hop <= 0) { b.v = 0; b.up = 0; if (this.w.water > ground(b.x, b.z) + .05) { this._say('plop', { x: b.x, z: b.z, d }); b.dep = 0; } } return; }
    if (b.tick < 0) { b.tick = .3; b.hush = this.beasts.some((q) => (q.kind === 'titanoboa' || q.you) && q.s > 3 && dist(q, b) < 15) || d < 4.5; } const R = 3.3 * p.loud * lerp(1.2, .4, p.hide); b.alarm = d < R ? b.alarm + dt * (.35 + 1.5 * (1 - d / R)) : Math.max(0, b.alarm - dt * .5); const scared = b.alarm > 1; if (scared || b.t < 0) { b.t = 6 + this.r() * 22; b.hop = 1; const q = b.deep > .05 || this.r() < .4 ? null : this.w.waterNear(b.x, b.z, 'any', .1); b.yaw = scared ? aim(p, b) + (this.r() - .5) : this.r() * TAU; if (b.deep > .5) b.yaw = aim(b, this.w.shore({ x: b.x, z: b.z, w: 0 }, 1, 9) || b); b.v = scared ? 3.2 : 1.7; b.alarm = Math.min(b.alarm, .4); void q; }
  }
  /** Crocodile relatives and snakes: bask, drift, and now and then hunt you. */
  _hunter(b, dt, d) {
    const p = this.p, snake = SNAKE[b.kind], land = b.kind === 'cerrejonisuchus' || b.kind === 'titanoboa', hip = snake ? b.thick : ANIMALS[b.kind].hip * b.s, wet = b.deep > (snake ? hip * 1.5 : hip * .85), water = CRUISE[b.kind] * (snake ? .6 + .05 * b.s : Math.sqrt(b.s)); b.wet = wet; b.swim = damp(b.swim, wet ? 1 : 0, 4, dt); b.jaw = damp(b.jaw, b.snap > 0 ? 1 : 0, 14, dt); b.snap = Math.max(0, (b.snap || 0) - dt); let v = water, dir = b.goal ?? b.yaw, low = b.low;
    if (b.role && b.role !== 'past' && b.role !== 'young') return this._kinsman(b, dt, d); const need = land ? -1 : hip * 1.1, over = this.phase !== 'life';
    // ---- will it come for you?
    if (!b.hunt && b.tick < 0) { b.tick = .25; if (!over && !this.calm && !b.cool && b.wind > .6 && b.state !== 'flee' && !this.seized) { const k = this.kin.find((q) => dist(q, b) < 12 && b.kg > q.kg * 2); for (const t of [k, p]) { if (!t || !this._fears(t, b) || b.kg > p.kg * 90 && t === p && b.kind !== 'titanoboa') continue; if (!land && ground(t.x, t.z) > this.w.water - .15) continue; const e = dist(t, b), see = SENSE[b.kind] * (t === p ? p.loud * lerp(1.1, .25, p.hide) : .8) * (p.lie && t === p ? .6 : 1); if (e < see) { b.hunt = t; b.huntT = 0; b.state = 'hunt'; if (t === p) this._say('hunted', { kind: b.kind, id: b.id, x: b.x, z: b.z, s: b.s }); break; } } } }
    if (b.hunt) {
      const t = b.hunt, e = dist(t, b), [hx, hz] = this.nose3(b), reach = snake ? .20 * Math.min(b.s, 8) + .5 : .45 + .12 * b.long, gap = Math.hypot(t.x - hx, t.z - hz) - (t.thick || .1) - .2; b.huntT += dt; b.wind = Math.max(0, b.wind - dt * (snake ? .05 : .075)); dir = aim(b, t); low = snake && e > reach * 1.5 || t.dep > .6; const hid = t === p && p.hide > .72 && e > reach * 1.6, out = !land && ground(t.x, t.z) > this.w.water - .1 && e > reach;
      v = snake ? (b.kind === 'titanoboa' ? (e > reach * 2.2 ? 1.5 : 1.0) : BURST[b.kind]) * (wet ? 1 : .6) : BURST[b.kind] * Math.sqrt(b.s) * (wet ? 1 : .62) * (.55 + .45 * b.wind);
      if (b.aimT > 0) { v = 0; b.cock = 1; b.aimT -= dt; if (b.aimT <= 0) { b.cock = 0; b.snap = .35; const g2 = dist(t, b); b.lungeT = .15; b.lunge = Math.min(reach * 1.25, g2); this._say('lunge', { kind: b.kind, x: b.x, z: b.z }); if (g2 < reach * 1.35 && Math.abs((t.dep || 0) - b.dep) < 1.3) this._seize(b, t); else { b.cool = 5; b.wind *= .55; if (t === p) this._say('missed', { kind: b.kind }); } } }
      else if (gap < reach * (snake ? .9 : .35) && !b.cool) { if (snake && b.kg > t.kg * 1.25) { b.aimT = .62; if (t === p) this._say('coiling', { kind: b.kind, x: b.x, z: b.z }); } else this._attack(b, t); }
      if (b.hunt && (hid && (b.lostT = (b.lostT || 0) + dt) > 1.6 || out && (b.lostT = (b.lostT || 0) + dt) > 2 || b.wind <= .05 || e > 48 || t.hp <= 0 || over)) { b.hunt = null; b.lostT = 0; b.cool = 12 + this.r() * 14; b.state = 'idle'; b.t = 5; b.goal = aim(t, b); if (t === p) this._say('lost', { id: b.id, kind: b.kind }); } if (!hid && !out) b.lostT = 0;
    } else {
      b.wind = Math.min(1, b.wind + dt * .05); b.cock = 0; if (b.alarm > 1 && b.state !== 'flee' && !snake) { b.state = 'flee'; b.t = 4 + 3 * this.r(); if (d < 18) this._say('fled', { kind: b.kind, x: b.x, z: b.z }); }
      if (b.state === 'flee') { v = BURST[b.kind] * (snake ? .7 : Math.sqrt(b.s)) * (wet ? 1 : .8) * clamp(.5 + b.t * .12); dir = b.role === 'young' ? b.yaw + .4 * Math.sin(this.time * 2 + b.hue * 9) : aim(p, b); if (!wet && land && !snake) { const q = this.w.waterNear(b.x, b.z); if (Math.abs(wrapPi(aim(b, q) - dir)) < 1.7) dir = aim(b, q); } low = true; if (b.t < 0) { b.state = 'idle'; b.alarm = .3; b.t = 4; if (b.role === 'young') b.gone = d > 9; } }
      else { if (b.t < 0) { b.t = 9 + this.r() * 16; b.goal = b.yaw + (this.r() - .5) * 2.2; const u = this.r(); b.pause = u < (snake ? .7 : .5); b.low = u < .35; if (land && !wet && !this.w.night && u > .45 && u < .7) b.goal = aim(b, this.w.waterNear(b.x, b.z)); } if (b.pause) v = 0; if (!land && b.deep < need) { const q = this.w.waterNear(b.x, b.z, CAST[b.kind].at, 1); dir = aim(b, q); v = water; } else if (snake && !wet && b.kind === 'titanoboa') dir = aim(b, this.w.waterNear(b.x, b.z)); }
    }
    const a = this._way(b, dir, Math.max(1.4, b.long * (snake ? .15 : .6) + b.v * .6), b.deep < need ? -1 : need); if (a != null) dir = a; else v *= .3; if (b.lungeT > 0) { b.lungeT -= dt; const s = b.lunge / .15 * dt; b.x += Math.cos(b.yaw) * s; b.z -= Math.sin(b.yaw) * s; } this._go(b, dt, dir, v, (snake ? 1.9 / (1 + .08 * b.s) + .3 : wet ? 1.7 : 2.2)); this._ride(b, dt, low); b.rest = damp(b.rest, !wet && b.pause && !b.hunt && b.state !== 'flee' ? 1 : 0, 2, dt); b.look = damp(b.look, d < 14 && !snake ? clamp(wrapPi(aim(b, p) - b.yaw), -.9, .9) * .6 : 0, 2, dt);
  }
  /** At the surface or under it. */
  _ride(b, dt, low) { const w = b.wet, top = SNAKE[b.kind] ? b.thick * .8 : ANIMALS[b.kind].hip * b.s * .3; b.dep = damp(b.dep, !w ? 0 : low ? clamp(b.deep * .5, top, Math.min(2.2, Math.max(top, b.deep - b.thick * 1.5))) : top, 1.3, dt); }
  _kinsman(b, dt, d) {
    const p = this.p, snake = SNAKE[b.kind], wet = b.wet, go = (dir, v) => { const a = this._way(b, dir, 1.2, -1); this._go(b, dt, a ?? dir, v, snake ? 1.6 : 3); this._ride(b, dt, p.low && d < 12 && b.role === 'kid'); b.rest = damp(b.rest, v < .05 && !wet ? 1 : 0, 2, dt); };
    if (b.role === 'suitor') { b.left = (b.left ?? 75) - dt; if (b.left < 0) { b.role = 'past'; b.state = 'flee'; b.t = 20; return; } const stop = snake ? 3.5 : 3; b.ready = d < (snake ? 9 : 8); go(aim(b, p), d > stop + b.long * .2 ? (snake ? 1.7 : 1.5) : 0); return; }
    if (b.role === 'thief') { const N = this.nest; if (!N) { b.role = 'past'; b.state = 'flee'; b.t = 15; return; } const e = dist(b, N); if (d < 3.4 * p.s + .8 && (p.run || d < 1.6 && p.v > .8)) { b.scare = (b.scare || 0) + dt; } if (b.scare > .25) { b.role = 'past'; b.state = 'flee'; b.t = 14; b.alarm = 2; this._say('chased'); return; } if (e < b.fore + .5) { b.dig = (b.dig || 0) + dt; go(aim(b, N), 0); b.rest = 0; if (b.dig > 4) { b.dig = 0; N.n--; this._say('egg', { n: N.n }); if (N.n <= 0) { this.nest = null; this.suit = 60; b.role = 'past'; b.state = 'flee'; b.t = 14; } } } else go(aim(b, N), 1.1); return; }
    if (b.role === 'mate') { const N = this.nest; if (N) { const e = dist(b, N); go(aim(b, N), e > 3 ? 1.2 : 0); } else go(aim(b, p), d > 4.5 ? 1.5 + (d > 12 ? 1.2 : 0) : 0); return; }
    // young: in a loose string behind you
    const i = this.kin.indexOf(b), back = .8 + .35 * i, t = { x: p.x - Math.cos(p.yaw) * back + Math.cos(i * 2.4 + this.time * .2) * .7, z: p.z + Math.sin(p.yaw) * back + Math.sin(i * 2.4 + this.time * .2) * .7 }, e = dist(b, t); go(e > .3 ? aim(b, t) : b.yaw, e > .5 ? Math.min(3.4, .5 + e * .9) : 0); if (b.deep > -.25 && b.fed < .8) b.fed = Math.min(.8, b.fed + dt * (p.v < .6 ? .014 : .005));
  }
  /** Jaws: b bites t. */
  _attack(b, t = this.p) { b.cool = 1.7; b.snap = .3; const n = clamp(.16 * Math.pow(b.kg / Math.max(t.kg, .1), .42), .06, .55); if (t === this.p) { this._say('bitten', { kind: b.kind, n }); this._hurt(n, b.kind); t.v *= .4; b.wind *= .8; } else { t.hp -= n * 2.5; if (t.hp <= 0) { t.hp = 0; t.gone = true; this.lostKin++; b.hunt = null; b.cool = 30; this._say('lostkid', { by: b.kind }); } } }
  /** A bigger snake has you. */
  _seize(b, t) { if (t !== this.p) { this._attack(b, t); t.hp = Math.min(t.hp, 0); if (!t.gone) { t.gone = true; this.lostKin++; this._say('lostkid', { by: b.kind }); } b.hunt = null; b.cool = 40; return; } this.seized = { b, slip: 0, t: 0, T: 6.5 }; this.grip = this.gulp = null; b.holding = true; this._say('seized', { kind: b.kind, x: b.x, z: b.z }); this._note('snakemeal'); }
  _caught(dt, press, I) { const p = this.p, g = this.seized, b = g.b; g.t += dt; p.v = 0; p.shake = 1; b.v = 0; if (press && g.t - (g.tap ?? -1) > .10) { g.tap = g.t; g.slip += .075 + .05 * Math.min(1, p.kg / b.kg * 2); this._say('struggle'); } g.slip = Math.max(0, g.slip - dt * .13); p.yaw = wrapPi(p.yaw + Math.sin(g.t * 9) * dt * 1.2); p.dep = b.dep = damp(p.dep, p.wet ? .4 : 0, 1, dt); void I; this._needsAir(dt, false, .4); if (g.slip >= 1) { this.seized = null; p.shake = 0; b.holding = false; b.hunt = null; b.cool = 22; b.wind = .1; b.state = 'idle'; b.pause = true; b.t = 8; this._hurt(.14, b.kind); this.calm = 5; p.air = Math.max(p.air, .5); this._say('free', { kind: b.kind, id: b.id }); } else if (g.t > g.T) { b.holding = false; p.shake = 0; this.seized = null; this._end(b.kind); } }
  get threat() { return this.beasts.some((b) => b.hunt === this.p); }

  // ------------------------------------------------------------- field notes
  _facts(dt) {
    if ((this._ft = (this._ft || 0) - dt) > 0 || this.phase !== 'life') return; this._ft = .5; const p = this.p, w = this.w, T = this.time, n = (id, ok) => ok && this._note(id), by = (k, d) => this.beasts.some((b) => b.kind === k && !b.role && b.hp > 0 && dist(b, p) < d);
    // at most one of the plain ones every while, so they can be read
    const free = T - (this._last ?? -9) > 16; if (!free) return; const was = this.seen.size, one = (...L) => { for (const [id, ok] of L) if (ok && !this.seen.has(id)) { this._note(id); return; } };
    if (this.boa) one(['newborn', T > 5 && p.s < 2.6], ['wave', p.wet && p.v > 1 && T > 40], ['leaves', p.mat > .35 && T > 60], ['trail', !p.wet && p.v > .3 && p.s < 6], ['straight', !p.wet && p.v > .3 && p.s >= 6], ['warm', w.night && T > 120], ['ground', !p.wet && p.v < .1 && T > 90], ['breeding', p.s >= 4.8], ['heat', p.lie && p.s > 6.5], ['warmth', p.s > 7.5], ['family', p.s > 5.5 && T > 300], ['vasuki', p.s > 11], ['full', p.s >= 12.8], ['skulls', p.s > 9], ['age', p.s > 10]);
    else one(['short', T > 5], ['walk', !p.wet && p.v > .8 && T > 30], ['nogallop', !p.wet && p.run], ['tail', p.wet && p.v > 1 && T > 50], ['survivors', T > 150], ['crossing', T > 320], ['hushed', w.night && by('titanoboa', 30)]);
    one(['roof', p.roof > .8 && T > 20], ['rain', w.rain > .4 && T > 30], ['fern', p.mat > .5], ['palaeophiid', by('palaeophiid', 40)], ['balrog', by('anthracosuchus', 26)], ['acheron', by('acherontisuchus', 30)], ['round', by('puentemys', 11)], ['bigshell', by('carbonemys', 11)], ['lungfish', by('lungfish', 7)], ['bonytongue', by('bonytongue', 9)], ['frogs', by('frog', 9) && w.night], ['flood', w.season === 'high'], ['coal', p.still > .5 && T > 100], ['palms', T > 130 && p.roof > .6], ['bites', T > 190 && !p.wet], ['driptips', w.rain > .3 && T > 240], ['estuary', p.z < -1050], ['after', T > 260], ['nobirds', w.day < .06 && T > 120]); if (this.seen.size > was) this._last = T;
  }
}
void DAY; void SUNSET; void channel; void W2; void L2; void headOf;
