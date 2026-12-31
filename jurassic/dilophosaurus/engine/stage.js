// Puts a Sim on a canvas: one rig per animal, the follow camera, dust and
// splashes, and the footprints. Used by the game and by the page's hero.

import { Renderer, climate } from './render.js';
import { World, riverX } from './world.js';
import { Rig } from './rig.js';
import { ANIMALS } from './anatomy.js';
import { clamp, lerp, damp, wrapPi, smooth, TAU } from './math.js';

const PRINT = { dilophosaurus: [0.21, 0], syntarsus: [0.085, 0], scutellosaurus: [0.05, 1], sarahsaurus: [0.17, 1], kayentatherium: [0.05, 2], calsoyasuchus: [0.06, 1], kayentachelys: [0.03, 2] };

export class Stage {
  /** Resolves when the world is built and the animals are on the GPU. */
  static async open(canvas, { url, seed = 1964, small = false, keep = false } = {}) {
    const S = new Stage(); S.canvas = canvas; S.small = small;
    S.R = new Renderer(canvas, { keep, shadow: small ? 1024 : 2048, maxDpr: small ? 1.5 : 1.75, density: small ? 0.7 : 1 });
    S.R.addAnimals(await Renderer.animals(url)); S.W = new World(seed); S.R.setWorld(S.W);
    S.rigs = new Map(); S.time = 0; S.env = {}; S.on = {}; S.ms = 16; S.lag = 0; S.puffs = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    S.cam = { yaw: 0, pitch: 0.24, at: null, eye: [0, 5, 0], shake: 0, idle: 9, zoom: 1, fov: 0.86 };
    S.birds = Array.from({ length: 4 }, (_, i) => ({ r: 30 + i * 17, h: 26 + i * 9, w: (i % 2 ? -1 : 1) * (0.13 + i * 0.02), p: i * 1.7, s: 0.8 + i * 0.16 }));
    return S;
  }
  /** Begin a new life: forget the old animals and wipe the mud clean. */
  attach(sim) { this.rigs.clear(); this.sim = sim; this.R.prN = 0; this.R.prHead = 0; this.R.puffs = []; this.cam.yaw = sim.p.yaw + 0.5; this.cam.at = null; this.cam.pitch = 0.22; this.mud = 0; }
  _rig(b) {
    let r = this.rigs.get(b.id); if (r) return r; r = new Rig(b.kind, b.s); this.rigs.set(b.id, r); const [sz, type] = PRINT[b.kind];
    r.gait.onPlant = (f, v) => {
      const x = f.p[0], z = f.p[2], surf = this.W.surface(x, z), c = Math.cos(f.yaw), s = -Math.sin(f.yaw), a = sz * b.s;
      if (surf !== 'water') this.R.print(x + c * a * 0.45, z + s * a * 0.45, f.yaw, a, surf === 'mud' ? 1 : surf === 'dune' ? 0.6 : 0.34, type);
      else if (b.player || v > 2) { this.R.ripple(x, z, clamp(0.25 + v * 0.12, 0, 1) * b.s); if (v > 2.2) this.splash(x, z, 3, b.s * 0.7); }
      if (v > 4 && surf !== 'water' && this.puffs) for (let i = 0; i < (b.player ? 4 : 1); i++) this.R.puff([x, this.W.height(x, z) + 0.05, z], [(Math.random() - .5) * 1.1 - c * 0.6, 0.35 + Math.random() * 0.5, (Math.random() - .5) * 1.1 - s * 0.6], 0.16 * b.s, surf === 'dune' ? [0.62, 0.40, 0.25] : [0.36, 0.23, 0.18], 0.9 + Math.random() * .5, 0.30, 3.2);
      if (b.player) { this.sim.footfall(x, z); this.lastStride = r.gait.stride; }
      if (this.on.step) this.on.step(b, surf, v, x, z);
    }; return r;
  }
  splash(x, z, n, s = 1) { const y = this.sim.water; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = 0.5 + Math.random() * 1.5; this.R.puff([x, y, z], [Math.cos(a) * q, 1.4 + Math.random() * 2.2 * s, Math.sin(a) * q], 0.05 + Math.random() * 0.07, [0.72, 0.74, 0.72], 0.75, 0.7, 1.2, 9.8); } this.R.ripple(x, z, Math.min(1, n / 8)); }
  burst(x, y, z, n, col, v, size, g = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = Math.random() * v; this.R.puff([x, y, z], [Math.cos(a) * q, Math.random() * v, Math.sin(a) * q], size * (0.5 + Math.random()), col, 0.5 + Math.random() * 0.5, 0.85, 1, g); } }
  /** Let an event be seen. */
  see(e) {
    const p = this.sim.p, H = (x, z) => this.W.height(x, z);
    if (e.type === 'splash') this.splash(e.x, e.z, 14);
    else if (e.type === 'crash') { this.burst(e.x, H(e.x, e.z) + 1.6, e.z, 26, [0.16, 0.10, 0.07], 3.2, 0.07); this.burst(e.x, H(e.x, e.z) + 3.5, e.z, 16, [0.10, 0.15, 0.06], 2, 0.09, 2.5); this.kick(0.5); }
    else if (e.type === 'crunch') this.burst(e.x, H(e.x, e.z) + 0.6 * p.s, e.z, 5, [0.30, 0.18, 0.14], 1.1, 0.04);
    else if (e.type === 'clack') this.burst(e.x, H(e.x, e.z) + 0.2, e.z, 6, [0.4, 0.35, 0.25], 1.2, 0.03);
    else if (e.type === 'swipe' || e.type === 'hurt') this.kick(clamp((e.n || 6) / 45, 0.08, 0.4));
    else if (e.type === 'kill') this.burst(p.x + Math.cos(p.yaw) * 2, H(p.x, p.z) + 0.3, p.z - Math.sin(p.yaw) * 2, 12, [0.40, 0.27, 0.20], 1.6, 0.16, 0.4);
    else if (e.type === 'restprint' && this.W.surface(e.x, e.z) !== 'water') this.R.print(e.x - Math.cos(e.yaw) * 0.35 * p.s, e.z + Math.sin(e.yaw) * 0.35 * p.s, e.yaw, 0.62 * p.s, e.mud ? 1 : 0.5, 3);
    else if (e.type === 'year') this.R.fadePrints(0.35);
    else if (e.type === 'flood') this.kick(0.25);
  }
  kick(a) { if (this.puffs) this.cam.shake = Math.max(this.cam.shake, a); }
  /** Turn the camera by hand (radians). */
  look(dx, dy) { const c = this.cam; c.yaw = wrapPi(c.yaw - dx); c.pitch = clamp(c.pitch + dy, -0.12, 1.25); c.idle = 0; }

  frame(dt, { mode = 'follow', t = null, aside = [0, 0] } = {}) {
    const S = this.sim, W = this.W, R = this.R, p = S.p, C = this.cam, big = p.s; this.time += dt;
    // ---- pose everything near enough to see
    const list = [], ex = C.eye[0], ez = C.eye[2];
    for (const b of [p, ...S.beasts]) {
      if (b.gone) { this.rigs.delete(b.id); continue; } const d = Math.hypot(b.x - ex, b.z - ez); if (d > 210 && b !== p) continue;
      const r = this._rig(b); if (Math.abs(r.S - b.s) > 0.002) r.setScale(b.s); r.pose(b, dt, W.ground);
      if (b === p) this.mud = clamp(this.mud + (W.surface(b.x, b.z) === 'mud' ? 0.02 : W.depth(b.x, b.z) > 0.5 ? -0.4 : -0.006) * dt * 4, 0, 1);
      const who = b.kind !== 'dilophosaurus' ? '' : b === p ? 'me' : b.wanderer ? 'w' : 'r';
      list.push({ mesh: b.kind === 'dilophosaurus' && b !== p && (d > 26 || this.small) ? 'dilophosaurusLo' : b.kind, skin: r.skin, pos: r.P[0], radius: ANIMALS[b.kind].hip * 3.2 * b.s + 0.4, detail: ANIMALS[b.kind].hip / 1.2, flush: b.display || 0, mud: b === p ? this.mud : 0.1, tint: who === 'r' ? [0.86, 0.80, 0.74, 0.5] : who === 'w' ? [1.05, 0.96, 0.86, 0.35] : undefined });
    }
    if (this.rigs.size > S.beasts.length + 12) { const live = new Set([p.id, ...S.beasts.map((b) => b.id)]); for (const k of this.rigs.keys()) if (!live.has(k)) this.rigs.delete(k); }
    // ---- air and water
    const tt = t ?? (S.phase === 'life' ? S.season : 0.96), env = climate(tt, this.env); env.time = this.time; env.water = S.water;
    const ash = clamp((S.ash || 0) / 4) * clamp((24 - (S.ash || 0)) / 3); if (ash > 0) {
      for (const k of ['sunC', 'skyZ', 'skyH']) env[k] = env[k].map((v, i) => lerp(v, (k === 'sunC' ? [1.5, 1.35, 1.2] : [0.33, 0.31, 0.30])[i], ash * 0.75)); env.fog = lerp(env.fog, 0.010, ash);
      if (this.puffs) for (let i = 0; i < 3; i++) R.puff([ex + (Math.random() - .5) * 26, C.eye[1] + 4 + Math.random() * 3, ez + (Math.random() - .5) * 26], [0.3 + Math.random() * .4, -1.1, 0.2], 0.022 + Math.random() * 0.02, [0.62, 0.60, 0.58], 5, 0.8 * ash, 1, 0.02);
    }
    const fish = []; for (const h of S.shoals) if (h.n > 0 && Math.hypot(h.x - ex, h.z - ez) < 90) h.f.forEach((f, i) => { if (i >= h.n) return; const a = f.a + this.time * f.w * (1 + h.scare * 2), x = h.x + Math.cos(a) * f.r, z = h.z + Math.sin(a) * f.r; fish.push({ x, z, y: Math.max(S.water - 0.10 - 0.18 * f.s, W.height(x, z) + 0.05), s: f.s, a: -a - Math.PI / 2 * Math.sign(f.w), t: this.time * 7 + i }); });
    const pteros = this.birds.map((q) => { const a = q.p + this.time * q.w, cx = lerp(p.x, riverX(p.z), 0.5); return { x: cx + Math.cos(a) * q.r, z: p.z + Math.sin(a) * q.r * 1.3, y: W.height(p.x, p.z) + q.h + Math.sin(a * 2.1) * 4, s: q.s * 1.5, a: -a - Math.PI / 2 * Math.sign(q.w), t: this.time * 3 + q.p * 5 }; });
    // ---- camera
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1, tall = clamp(h / w - 0.6, 0, 1.4); C.idle += dt; C.shake = Math.max(0, C.shake - dt * 1.1);
    const rig = this.rigs.get(p.id), hip = rig.P[0], dead = S.phase === 'over', want = [p.x + Math.cos(p.yaw) * 0.55 * big, (dead ? W.height(p.x, p.z) : Math.max(W.height(p.x, p.z), p.sink ? S.water - 0.9 * big : -9)) + (dead ? 0.5 : 1.32) * big, p.z - Math.sin(p.yaw) * 0.55 * big];
    if (!C.at) C.at = want; const k = p.v > 5 ? 14 : 9; C.at = C.at.map((v, i) => damp(v, want[i], i === 1 ? 6 : k, dt));
    let dist = (5.0 + 1.2 * tall) * big + 1.5 + p.v * 0.13, pitch = C.pitch;
    if (mode === 'orbit') { C.yaw = wrapPi(C.yaw + dt * 0.055); dist = 7.0 * big + 1.4 + tall * 2; pitch = 0.17; }
    else if (dead) { C.yaw = wrapPi(C.yaw + dt * 0.10); C.zoom = damp(C.zoom, 1.35, 0.5, dt); C.pitch = damp(C.pitch, 0.55, 0.6, dt); }
    else { C.zoom = damp(C.zoom, 1, 2, dt); if (C.idle > 1.1 && p.v > 0.6) { const e = wrapPi(p.yaw - C.yaw); if (Math.abs(e) < 2.6) C.yaw = wrapPi(C.yaw + e * (1 - Math.exp(-dt * clamp(p.v * 0.22, 0.25, 1.5)))); C.pitch = damp(C.pitch, 0.22, 0.7, dt); } }
    dist *= C.zoom; const dir = (y) => [-Math.cos(y) * Math.cos(pitch), Math.sin(pitch), Math.sin(y) * Math.cos(pitch)], d = dir(C.yaw);
    let free = dist; for (let q = 2; q <= dist + 0.6; q += 0.5) { const x = C.at[0] + d[0] * q, z = C.at[2] + d[2] * q; if (W.treesNear(x, z, 0.35).length) { free = Math.max(2.2, q - 0.7); break; } } C.free = damp(C.free ?? dist, free, free < (C.free ?? dist) ? 12 : 2.5, dt); const D = Math.min(dist, C.free);
    const e = [C.at[0] + d[0] * D, C.at[1] + d[1] * D, C.at[2] + d[2] * D], floor = Math.max(W.height(e[0], e[2]), S.water) + 0.55; if (e[1] < floor) e[1] = floor;
    const j = C.shake * C.shake * 0.8, at = C.at.slice(); if (j) { for (let i = 0; i < 3; i++) { const n = (Math.sin(this.time * (31 + i * 7)) + Math.sin(this.time * (47 - i * 5))) * j * 0.5; at[i] += n; e[i] += n * 0.5; } }
    if (aside[0] || aside[1]) { // slide the picture so the animal stands clear of the words
      const q = Math.tan(C.fov / 2) * D, r = [Math.sin(C.yaw), Math.cos(C.yaw)], mx = -aside[0] * q * w / h, my = -aside[1] * q; for (const v of [e, at]) { v[0] += r[0] * mx; v[2] += r[1] * mx; v[1] += my; } if (e[1] < floor) { at[1] += floor - e[1]; e[1] = floor; }
    }
    C.eye = e; C.look = at; C.fov = damp(C.fov, (0.84 + tall * 0.16) * (1 + 0.07 * smooth(4, 9, p.v)), 3, dt);
    R.draw({ eye: e, at, fov: C.fov, focus: hip, shadowR: this.small ? 26 : 34 }, env, list, { fish, pteros }, dt); this.climate = tt;
  }
  /** World point → CSS pixels, or null when it is behind the camera. */
  project(x, y, z) { const m = this.R.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15], W = this.canvas.clientWidth, H = this.canvas.clientHeight; const a = (m[0] * x + m[4] * y + m[8] * z + m[12]) / Math.abs(w || 1), b = (m[1] * x + m[5] * y + m[9] * z + m[13]) / Math.abs(w || 1); return { x: (a * .5 + .5) * W, y: (.5 - b * .5) * H, front: w > 0 }; }
  /** Trade pixels for frames. Call once a frame with the real frame time. */
  tune(ms) {
    if (ms > 1000) return; ms = Math.min(ms, 250); this.ms = this.ms * 0.94 + ms * 0.06; if (++this.lag < (ms > 90 ? 12 : 45)) return;
    if (this.ms > 23 && (this.R.scale > 0.45 || this.R.dens > 0.45)) { if (this.R.scale > 0.45) this.R.scale *= 0.84; else this.R.dens *= 0.8; this.lag = 0; }
    else if (this.ms < 13.5 && this.R.scale < 1 && !this.settled) { this.R.scale = Math.min(1, this.R.scale * 1.12); this.lag = -90; if (this.R.scale === 1) this.settled = true; }
  }
  dispose() { this.R.dispose(); }
}
