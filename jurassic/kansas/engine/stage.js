// Puts a Sim on a canvas: a rig for every animal near enough to see, the follow
// camera, clouds over the thermals, birds over the shoals, spray and bubbles.
// The game and the page both use it.
import { Renderer, daylight } from './render.js';
import { Rig } from './rig.js';
import { BODIES } from './bodies.js';
import { swell, bed, thermals, BASE } from './sea.js';
import { TAU, clamp, lerp, smooth, damp, wrapPi, hash2 } from './maths.js';

const GRAIN = { pteranodon: 60, tylosaurus: 34, hesperornis: 70 }, big = (k) => { const B = BODIES[k]; return B.type === 'wing' ? B.span * .62 : B.len * .62; };
export class Stage {
  static async open(canvas, { url, small = false, keep = false, maxDpr } = {}) {
    const S = new Stage(); S.canvas = canvas; S.small = small; S.R = new Renderer(canvas, { keep, small, maxDpr: maxDpr ?? (small ? 1.5 : 1.75) }); S.R.addAnimals(await Renderer.animals(url));
    S.rigs = new Map(); S.time = 0; S.env = {}; S.on = {}; S.lag = 0; S.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; S.cam = { yaw: 0, pitch: -.1, ox: 0, oy: 0, idle: 9, eye: [0, 5, 0], at: null, shake: 0, side: 1, fov: .9, d: 1 }; return S;
  }
  attach(sim) { this.rigs.clear(); this.sim = sim; this.R.puffs = []; this.R.ripples = []; const C = this.cam; C.yaw = sim.p.yaw + .5; C.at = null; C.ox = C.oy = 0; C.side = sim.p.p[1] < 0 ? -1 : 1; C.pitch = -.1; C.d = 0; }
  look(dx, dy) { const C = this.cam; C.ox = clamp(wrapPi(C.ox - dx), -Math.PI, Math.PI); C.oy = clamp(C.oy - dy, -1.1, 1.0); C.idle = 0; }
  kick(a) { if (!this.calm) this.cam.shake = Math.max(this.cam.shake, a); }
  _rig(b) { let r = this.rigs.get(b.id); if (!r) this.rigs.set(b.id, r = new Rig(b.kind)); return r; }
  // ---- things in the water and the air
  spray(x, z, n, s = 1, up = 1) { const R = this.R, y = swell(x, z, this.sim.t); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = (.3 + Math.random()) * s * 1.7; R.puffAt([x + Math.cos(a) * s * .25, y, z + Math.sin(a) * s * .25], [Math.cos(a) * q, (1.6 + Math.random() * 3.4) * Math.sqrt(s) * up, Math.sin(a) * q], (.05 + Math.random() * .09) * Math.sqrt(s), [.93, .97, .98], .9 + Math.random() * .5, { g: 9.8, d: .5, grow: 1.4, a: .8 }); } for (let i = 0; i < n * .3; i++) R.puffAt([x, y + .1, z], [(Math.random() - .5) * 2 * s, .8 * s, (Math.random() - .5) * 2 * s], .35 * s, [.90, .95, .97], .9, { d: 2, grow: 2, a: .30 }); R.ripple(x, z, clamp(.5 + s * .4)); if (this.cam.eye[1] < 0) this.bubbles([x, y - .3, z], n, s); }
  bubbles(p, n, s = 1, v = [0, 0, 0]) { for (let i = 0; i < n; i++) this.R.puffAt([p[0] + (Math.random() - .5) * s * .8, p[1] + (Math.random() - .5) * s * .5, p[2] + (Math.random() - .5) * s * .8], [v[0] + (Math.random() - .5) * s, v[1] + .5 + Math.random() * .8, v[2] + (Math.random() - .5) * s], (.02 + Math.random() * .05) * Math.sqrt(s), [.75, .95, .97], 1.2 + Math.random() * 1.6, { kind: 1, g: -.9, d: 1.4, grow: .5, a: .75 }); }
  murk(p, n, s, c = [.34, .035, .03]) { for (let i = 0; i < n; i++) this.R.puffAt([p[0] + (Math.random() - .5) * s, p[1] + (Math.random() - .5) * s, p[2] + (Math.random() - .5) * s], [(Math.random() - .5) * .8, (Math.random() - .5) * .5, (Math.random() - .5) * .8], s * (.20 + Math.random() * .24), c, 1.6 + Math.random() * 1.6, { kind: 2, d: 1.4, grow: 1.5, a: .42 }); }
  scales(p, n) { for (let i = 0; i < n; i++) this.R.puffAt(p, [(Math.random() - .5) * 2, (Math.random() - .3) * 1.4, (Math.random() - .5) * 2], .018 + Math.random() * .03, [.85, .95, 1], 1 + Math.random(), { kind: 0, g: .25, d: 2.2, grow: .1, a: .95 }); }
  plume(x, z, L) { const y = swell(x, z, this.sim.t); for (let i = 0; i < 12; i++) this.R.puffAt([x, y + .1, z], [(Math.random() - .5) * .8, (1.6 + Math.random() * 1.8) * Math.sqrt(L / 6), (Math.random() - .5) * .8], .10 * Math.sqrt(L), [.92, .96, .97], 1.1, { d: 1.8, grow: 3, a: .28, g: .6 }); this.R.ripple(x, z, .7); this.bubbles([x, y - .2, z], 10, L * .08); }
  see(e) {
    const p = this.sim.p; if (e.type === 'splash') { this.spray(e.x, e.z, 26, .5 + e.n * 1.5); if (p.p[1] < 2) this.kick(e.n * .3); } else if (e.type === 'plunge') { this.spray(e.x, e.z, 46, .7 + e.n); this.bubbles([e.x, -.8, e.z], 24, 1); this.kick(.22); }
    else if (e.type === 'rill') this.spray(e.x, e.z, 6, .3, .6); else if (e.type === 'launch') { this.spray(e.x, e.z, 30, 1); this.kick(.12); } else if (e.type === 'breath' || e.type === 'blow') this.plume(e.x, e.z, e.L);
    else if (e.type === 'eat') { const at = e.at; this.scales(at, 10); if (at[1] < 0) { this.bubbles(at, 8, .5); if (e.kg > 3) this.murk(at, 5, Math.min(1.6, .25 + Math.cbrt(e.kg) * .12)); } if (e.how === 'skim' || e.how === 'sit') this.spray(at[0], at[2], 9, .4, .8); }
    else if (e.type === 'bite') { this.murk(e.at, 7, .5 + p.s); this.bubbles(e.at, 14, 1); this.kick(.16 + .2 * e.n); } else if (e.type === 'kill') this.murk(e.at, 12, .6 + e.L * .14); else if (e.type === 'bitten') { this.murk(e.at, 9, .8 + p.s); this.kick(.6); if (this.sim.life === 'ptera') this.spray(e.at[0], e.at[2], 40, 1.2); }
    else if (e.type === 'snap') this.bubbles(p.mouth, 7, p.s + .2); else if (e.type === 'birth') { this.murk(p.p, 6, p.L * .1, [.25, .07, .07]); this.bubbles(p.p, 30, 2); }
  }

  frame(dt, { mode = 'follow', aside = [0, 0], day = null, swing = .05, zoom = 1 } = {}) {
    const S = this.sim, R = this.R, p = S.p, C = this.cam, t = S.t, wing = p.kind === 'pteranodon', w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1, tall = clamp(h / w - .7, 0, 1.5); this.time += dt; C.idle += dt; C.shake = Math.max(0, C.shake - dt * 1.3);
    // ---- camera
    const size = wing ? 4.9 * p.s : p.L, v = p.v, f = [Math.cos(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), -Math.sin(p.yaw) * Math.cos(p.pitch)], low = S.phase === 'over';
    if (C.idle > 1.4 && mode === 'follow') { C.ox = damp(C.ox, 0, 1.7, dt); C.oy = damp(C.oy, 0, 1.7, dt); }
    const want = [p.p[0] + f[0] * size * .10, p.p[1] + f[1] * size * .10 + size * (wing ? .05 : .05), p.p[2] + f[2] * size * .10]; if (!C.at) C.at = want; C.at = C.at.map((q, i) => damp(q, want[i], i === 1 ? 11 : 16, dt));
    if (mode === 'orbit' || low) { C.yaw = wrapPi(C.yaw + dt * swing); C.pitch = damp(C.pitch, wing ? -.16 : -.06, 1, dt); } else { C.yaw = wrapPi(C.yaw + wrapPi(p.yaw - C.yaw) * (1 - Math.exp(-dt * (wing ? 2.5 : lerp(3.1, 1.9, smooth(2, 11, p.L)))))); C.pitch = damp(C.pitch, clamp(p.pitch * (wing ? .62 : .66), -1.0, .62) - (wing ? (p.state === 'sea' ? .22 : .13) : .20), wing ? 2.6 : 2.4, dt); }
    const d = (wing ? .92 * size + 1.0 + v * .05 : (.90 + .16 * smooth(4, 9, size)) * size + 1.1 + v * .09) * (1 + .36 * tall) * (mode === 'orbit' ? .92 : 1) * zoom; C.d = C.d ? damp(C.d, d, 2, dt) : d; C.side3 = damp(C.side3 ?? .4, wing ? 0 : (p.turn > .25 ? -1 : p.turn < -.25 ? 1 : Math.sign(C.side3 || 1)) * .40, .8, dt); const ya = C.yaw + C.ox + C.side3, pi = clamp(C.pitch + C.oy, -1.35, 1.1), cp = Math.cos(pi), look = [Math.cos(ya) * cp, Math.sin(pi), -Math.sin(ya) * cp], eye = C.at.map((q, i) => q - look[i] * C.d);
    // Which side of the water to watch from. Half in and half out shows nothing well.
    const sea = swell(p.p[0], p.p[2], t); let side = C.side; if (wing) side = p.state === 'under' && p.p[1] < sea - 1.5 * p.s - .6 ? -1 : p.p[1] > sea - .3 ? 1 : side; else side = p.p[1] > sea + .10 * p.L + .35 ? 1 : p.p[1] < sea + .02 * p.L ? -1 : side; if (side !== C.side) { C.side = side; this.on.cross?.(side); }
    const se = swell(eye[0], eye[2], t), gap = .34; if (side > 0) eye[1] = Math.max(eye[1], se + gap, .06); else { eye[1] = Math.min(eye[1], se - gap, -.06); eye[1] = Math.max(eye[1], bed(eye[0], eye[2]) + 1.1); }
    const rt = [Math.sin(ya), 0, Math.cos(ya)], at = C.at.map((q, i) => q - rt[i] * aside[0] * C.d * .9 + (i === 1 ? aside[1] * C.d * .7 : 0)); if (C.shake > 0) for (let i = 0; i < 3; i++) at[i] += Math.sin(this.time * (37 + i * 11)) * C.shake * C.shake * size * .10; C.eye = eye;
    const rush = wing ? clamp((v - 13) / 16) : p.lunge > 0 ? .5 : clamp(p.effort - .5); C.fov = damp(C.fov, (.84 + .16 * tall) * (1 + .22 * rush), 3, dt); const lean = wing && mode === 'follow' ? -(p.roll || 0) * .22 : 0, up = [rt[0] * lean, 1, rt[2] * lean];
    // ---- light. A night is a blink.
    const c = day ?? S.clock, E = daylight(c, t, this.env); E.exposure *= lerp(.06, 1, day == null ? smooth(0, .03, c) * smooth(1, .97, c) : 1) * (eye[1] < 0 ? 1.42 + 1.15 * smooth(-6, -56, eye[1]) : 1); E.time = t;
    // ---- bodies
    const beasts = [], far = eye[1] < 0 ? 105 : 130, wet = eye[1] < 0;
    for (const b of [p, ...S.beasts]) { if (b.gone) { this.rigs.delete(b.id); continue; } const q = Math.hypot(b.p[0] - eye[0], b.p[1] - eye[1], b.p[2] - eye[2]), fly = b.kind === 'pteranodon'; if (b !== p && q > (fly ? 620 : far)) continue; if (b !== p && !wet && !fly && b.p[1] < -9) continue;
      const r = this._rig(b); b.limp = b.hp <= 0 || b === p && low; if (b === p && low) { b.effort = .05; b.v = damp(b.v, 0, 1, dt); } r.pose(b, b === p || q < 60 ? dt : dt, 0); if (b === p) this.rig = r; if (q > 95 && !fly) continue; beasts.push({ mesh: fly && b.sex === 'f' ? 'pteranodonF' : b.kind, skin: r.skin, pos: b.p, radius: big(b.kind) * b.s, grain: GRAIN[b.kind] || 40, hurt: clamp(b.sore || 0) * .6 }); }
    if (this.rigs.size > S.beasts.length + 14) { const live = new Set([p.id, ...S.beasts.map((b) => b.id)]); for (const k of this.rigs.keys()) if (!live.has(k)) this.rigs.delete(k); }
    // ---- shoals, shells, birds, logs: thousands of triangles, one call a kind
    const fry = { silver: [], enchodus: [], gillicus: [], squid: [], ammonite: [], tern: [], clam: [], drift: [] }, seeF = wet ? 78 : 60; for (const g of S.shoals) { const q = Math.hypot(g.p[0] - eye[0], g.p[1] - eye[1], g.p[2] - eye[2]); if (q < seeF + g.R) { const L = fry[g.kind], kind = g.kind === 'squid' ? 3 : g.kind === 'ammonite' ? 0 : 1; for (const o of g.f) { const u = S.fish(g, o, t); L.push(u[0], u[1], u[2], o.s, u[3], g.kind === 'ammonite' ? .12 * Math.sin(t + o.q) : 0, 0, t * (kind === 3 ? 2.2 : 7 + 9 * g.fear) + o.q * 3, kind, kind === 1 ? .8 + g.fear * .6 : 1); } }
      if (g.top && !wet && g.f.length > 2 && Math.hypot(g.p[0] - eye[0], g.p[2] - eye[2]) < 420) for (let i = 0; i < 9; i++) { const a = g.id + i * 2.4 + t * (.55 + .07 * (i % 4)) * (i & 1 ? 1 : -1), r = g.R * (1.1 + .35 * (i % 5)), dive = Math.pow(Math.max(0, Math.sin(t * .7 + i * 2.1 + g.id)), 14); fry.tern.push(g.p[0] + Math.cos(a) * r, 3.2 + i * .8 + Math.sin(t * .9 + i) * .8 - dive * (2.9 + i * .8), g.p[2] + Math.sin(a) * r, .95, -a - Math.PI / 2 * (i & 1 ? 1 : -1), -dive * .9, (i & 1 ? -1 : 1) * .35, t * 9 + i * 2, 2, dive > .2 ? .2 : 1); if (dive > .97 && Math.random() < dt * 9) this.spray(g.p[0] + Math.cos(a) * r, g.p[2] + Math.sin(a) * r, 5, .28); } }
    for (const l of S.logs) if (Math.hypot(l.p[0] - eye[0], l.p[2] - eye[2]) < 150) fry.drift.push(l.p[0], l.p[1], l.p[2], l.s, l.yaw, .03 * Math.sin(t + l.s), 0, 0, 0, 1);
    if (wet && eye[1] < -18) { const G = 8.5, n = this.small ? 5 : 7, ci = Math.round(eye[0] / G), cj = Math.round(eye[2] / G); for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) { const a = hash2(i * 1.7, j * 2.3); if (a > .30) continue; const x = (i + hash2(j, i) * .8) * G, z = (j + hash2(i + 9, j) * .8) * G, s = .5 + 5.6 * a * hash2(i, j + 5) + .3; fry.clam.push(x, bed(x, z) + .03 * s, z, s, a * 60, .05 * Math.sin(i), .05 * Math.cos(j), 0, 0, 1); } }
    // ---- a cumulus on every thermal
    const clouds = []; if (!wet) for (const q of thermals(eye[0], eye[2], t, 2)) { const n = this.small ? 8 : 12; for (let i = 0; i < n; i++) { const a = hash2(q.s * 91 + i, 1.3) * TAU, r = Math.sqrt(hash2(q.s * 57, i * 2.1)) * q.r * 1.05, k = 1 - r / (q.r * 1.3), y = hash2(i * 3.7, q.s * 31) * k; clouds.push([q.x + Math.cos(a) * r, BASE + 8 + y * 54 * q.life, q.z + Math.sin(a) * r * .9, (26 + 26 * k) * (.5 + .5 * q.life), hash2(i, q.s), .82 * smooth(0, .5, q.life), .25 + .75 * y]); } }
    if (!this.calm && !wing && p.effort > .8 && Math.random() < dt * 24 && p.p[1] < -.4) this.bubbles(this.rig?.at.tail || p.p, 2, p.s + .2);
    if (!this.calm && wing && p.state === 'air' && p.p[1] - sea < .5 * p.s + .2 && Math.random() < dt * 8) R.ripple(p.p[0], p.p[2], .25);
    const mk = S.mark, shade = mk && !wet ? [mk.p[0], mk.p[2], mk.R * 1.25, .55 * clamp(mk.f.length / 12)] : null; R.draw({ eye, at, up, fov: C.fov, size }, E, { beasts, fry, clouds, shade, rays: !this.small || R.scale > .7 }, dt);
  }
  /** Keep the picture moving: give up sharpness before smoothness. */
  tune(ms) { this.lag = damp(this.lag || ms, ms, 1.2, .016); this.tick = (this.tick || 0) + 1; if (this.tick % 50) return; const R = this.R; if (this.lag > 25 && R.scale > .5) R.scale = Math.max(.5, R.scale * .86); else if (this.lag < 17.5 && R.scale < 1 && this.tick % 300 === 0) R.scale = Math.min(1, R.scale * 1.07); }
  project(p) { return this.R.project(p); }
  dispose() { this.R.dispose(); }
}
