// The ground behind the page. One patch of Colombia, and scrolling is time: dinosaurs
// with the sun on them, a dark day, ferns, and then the trees close over the reader.
// Further down the page moves to the river and goes under.
import { Stage } from '../engine/stage.js';
import { Sim, SNAKE } from '../engine/sim.js';
import { World, YEAR } from '../engine/world.js';
import { ground, heightAt, coverAt, channel, mainX } from '../engine/land.js';
import { ANIMALS } from '../engine/anatomy.js';
import { OUTLINES } from './outlines.js';
import { clamp, lerp, smooth, damp, wrapPi, TAU } from '../engine/maths.js';

/** A world that stands still: one day near high water or low, and no rain unless asked. */
class Held extends World { _clock() { if (this.at0 != null) this.t = this.at0; super._clock(); this.rain = 0; } hold(y) { this.at0 = y * YEAR; this._clock(); } }
/** Who it is: how far to stand back, how high to look, how fast it goes, size, and where it is at home. */
export const WHO = {
  titanosaur: { far: 17.2, up: 2.3, v: .75, s: 1, at: 'land' }, abelisaur: { far: 8.2, up: 1.35, v: 1.1, s: 1, at: 'land' },
  titanoboa: { far: 6.2, up: .35, v: .55, s: 12.8, at: 'land' }, cerrejonisuchus: { far: 2.9, up: .22, v: .55, s: 1, at: 'land' },
  swim: { kind: 'titanoboa', far: 5.3, up: 0, v: 1.25, s: 12.8, at: 'river' }, palaeophiid: { far: 5.0, up: 0, v: 1.2, s: 8, at: 'river' },
  acherontisuchus: { far: 6.0, up: 0, v: .9, s: 1, at: 'river' }, anthracosuchus: { far: 5.2, up: 0, v: .8, s: 1, at: 'river' }, carbonemys: { far: 3.4, up: 0, v: .4, s: 1, at: 'river' }, puentemys: { far: 3.1, up: 0, v: .4, s: 1, at: 'river' },
  lungfish: { far: 2.6, up: 0, v: .35, s: 1.6, at: 'river' }, bonytongue: { far: 2.3, up: 0, v: .6, s: 1, at: 'river' },
};
/** What the sky and the ground do, by the age of the forest: 0 dinosaurs, 1 the asteroid, 6 Cerrejón. */
export const sky = (a) => ({ dark: smooth(.985, 1.05, a) * smooth(1.75, 1.25, a), ash: .95 * smooth(1.0, 1.10, a) * smooth(2.3, 1.45, a), canopy: .93 * Math.pow(smooth(2.4, 6, a), 1.7), glow: smooth(.955, .99, a) * smooth(1.10, 1.0, a) });

/** The middle of an animal, ahead of its hips. */
const mid1 = (p) => { const O = OUTLINES[p.kind]; return O ? (O.box[0] + O.box[2] / 2) * p.s : .06 * p.long; };

/** Somewhere flat and roofed beside a creek, with conifers about in the old days and a way round for a long snake. */
function glade(F) {
  let best = null; const Q = {};
  for (let x = -700; x <= 700; x += 46) for (let z = -700; z <= 700; z += 46) {
    const h = heightAt(x, z, Q), d = Q.river; if (d < 10 || d > 26 || Q.old || h < .35 || h > 1.5) continue; let c = 0, lo = 9, hi = -9; for (let a = 0; a < 8; a++) { const X = x + 11 * Math.cos(a * .785), Z = z + 11 * Math.sin(a * .785), g = ground(X, Z); lo = Math.min(lo, g); hi = Math.max(hi, g); c += coverAt(X, Z); } if (hi - lo > 1.1 || lo < .1 || c < 6.6) continue;
    let near = 0, block = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const A = F.tall(Math.floor(x / 48) + i, Math.floor(z / 48) + j).arau; for (let q = 0; q < A.length; q += 8) { const r = Math.hypot(A[q] - x, A[q + 2] - z); if (Math.abs(r - 9) < 3.2) block++; else if (r < 55) near++; } } if (block > 1) continue;
    for (let k = 0; k < 5; k++) for (const R of [6.4, 7.4, 8.4]) { let m = 9; const P = (t) => { const r = R + 1.1 * Math.sin(3 * t + k * 1.3) + .45 * Math.sin(5 * t + k); return [x + r * Math.cos(t), z + r * Math.sin(t)]; }; for (let t = 0; t < TAU && m > .5; t += .12) { const [X, Z] = P(t); for (const q of F.treesNear(X, Z, 1.6, true)) m = Math.min(m, Math.hypot(X - q.x, Z - q.z) - q.r); } if (m < .42) continue; const bad = Math.abs(near - 6) * .5 + (hi - lo) * 3 + Math.abs(d - 15) * .1 - m * .6; if (!best || bad < best.bad) best = { x, z, bad, P, near, m }; }
  }
  return best;
}

/** stops: elements with data-a (age), data-d (day) and data-who; optional data-up (look at the roof) and data-rain. */
export async function grove({ canvas, url, stops, gaps, end, wash, gauge, small, keep, words }) {
  const S = await Stage.open(canvas, { url, small, keep, maxDpr: small ? 1.35 : 1.6 }), root = document.documentElement, C = S.cam, F = S.R.F; S.nightEye = -.30;
  const G = glade(F), dry = new Held(4), wet = new Held(4); dry.hold(.64); wet.hold(.40); dry.bands = []; wet.bands = wet.bands.filter((b) => b.k !== 'titanoboa' && b.k !== 'palaeophiid'); const z0 = -260;
  const A = new Sim('titanoboa', { world: dry, seed: 3, calm: 99, s: 12.8, x: G.x + 9, z: G.z, flora: F }), B = new Sim('titanoboa', { world: wet, seed: 3, calm: 99, s: 12.8, x: mainX(z0), z: z0, yaw: -Math.PI / 2, flora: F });
  const you = { land: A.p, river: B.p }, D = { S, A, B, G, run: false, call: null, a: 0, day: .3, who: '' }; let now = null, last = 0, marks = [], odd = 0, ax = 0, ay = 0, ready = false, drift = 0, T = null, sign = -1;

  // ---- other dinosaurs, standing about until the day it ends
  const herd = [[-24, 15, .5, 1.05], [-31, -4, .1, .9], [26, 21, 2.6, .62]].map(([x, z, yaw, s], i) => A._beast('titanosaur', G.x + x, G.z + z, s, { id: 'herd' + i, yaw, v: 0, hue: .3 + .2 * i }));
  const star = (w) => { const W = WHO[w], k = W.kind || w, sim = W.at === 'land' ? A : B; if (sim.p.kind !== k || sim.p.s !== W.s) { const p = k === 'titanoboa' ? you[W.at] : sim._beast(k, sim.p.x, sim.p.z, W.s, { id: 'page-' + k, you: true, air: 1, food: 1, lumps: [], cock: 0, coil: 0, hue: .5 }); p.x = sim.p.x; p.z = sim.p.z; p.yaw = sim.p.yaw; p.v = 0; sim.p = p; sim.size(p, W.s); sim.boa = !!SNAKE[k]; S.rigs.delete(p.id); } return sim; };

  function measure() { const t = scrollY; marks = stops.map((e) => ({ at: e.getBoundingClientRect().top + t, a: +e.dataset.a, d: +e.dataset.d, who: e.dataset.who, up: +(e.dataset.up || 0), rain: +(e.dataset.rain || 0) })); marks.push({ ...marks.at(-1), at: end.getBoundingClientRect().top + t }); }
  /** What the middle of the window has come to. */
  function where() { const c = scrollY + innerHeight * .5; let i = 0; while (i + 2 < marks.length && c >= marks[i + 1].at) i++; const p = marks[i], q = marks[i + 1], u = clamp((c - p.at) / Math.max(1, q.at - p.at)); return { a: lerp(p.a, q.a, u), d: lerp(p.d, q.d, u), up: lerp(p.up, q.up, u), rain: p.rain, who: p.who }; }
  function open() { let best = 0, mid = .5, foot = 0; for (const g of gaps) { const r = g.getBoundingClientRect(), a = Math.max(0, r.top), b = Math.min(innerHeight, r.bottom); if (b - a > best) { best = b - a; mid = (a + b) / 2 / innerHeight; foot = b / innerHeight; } } return [best / innerHeight, mid, foot]; }

  /** Round the glade, or down the river. Nobody here is playing: they walk a line and the rig does the rest. */
  function go(sim, W, dt, age) {
    const p = sim.p, k = p.kind; p.food = p.air = p.hp = 1; p.wet = W.at === 'river'; let to, v = W.v;
    if (W.at === 'land') { const t = Math.atan2(p.z - G.z, p.x - G.x), lead = clamp(1.1 + p.long * .05, 1.2, 2.2) / 7, big = k === 'titanosaur' ? 2.1 : 0, [x, z] = G.P(t - lead), q = big ? 1 + big / 7 : 1; to = [G.x + (x - G.x) * q, G.z + (z - G.z) * q]; p.rest = 0; if (k === 'titanosaur') { const s = Math.sin(drift * .11 + 1.2); v *= smooth(-.55, -.15, s); } else if (!SNAKE[k]) v *= smooth(-.75, -.4, Math.sin(drift * .17 + 2)); if (age > 1.0 && k === 'titanosaur') v = 0; }
    else { if (p.z > 620) sign = 1; if (p.z < -620) sign = -1; const z = p.z - sign * -7 * -1; to = [mainX(z) + 5 * Math.sin(z * .05), z]; }
    const a = wrapPi(Math.atan2(-(to[1] - p.z), to[0] - p.x) - p.yaw), turn = k === 'titanosaur' ? .35 : SNAKE[k] ? .9 : 1.2; p.yawRate = damp(p.yawRate || 0, clamp(a * 2, -turn, turn) * clamp(v * 3), 4, dt); p.yaw = wrapPi(p.yaw + p.yawRate * dt); p.v = damp(p.v, v, 1.2, dt); p.x += Math.cos(p.yaw) * p.v * dt; p.z -= Math.sin(p.yaw) * p.v * dt; p.ground = ground(p.x, p.z); p.deep = sim.w.water - p.ground;
    if (W.at === 'river') { p.swim = 1; p.low = p.under = true; p.dep = damp(p.dep || 1.6, clamp(1.7, p.thick * 2 + .3, p.deep - p.thick * 1.6), 1, dt); } else { p.swim = 0; p.dep = 0; p.dead = k === 'titanosaur' ? smooth(1.06, 1.14, age) : 0; p.gone = k === 'titanosaur' && age > 1.62; }
  }
  /** What is falling out of the sky. */
  function fall(a, dt) { const n = smooth(.99, 1.02, a) * smooth(1.5, 1.15, a); if (n < .02) return; const [x, , z] = S.eye || [G.x, 0, G.z]; for (let i = 0; i < 2; i++) if (Math.random() < n * dt * 55) { const r = 3 + Math.random() * 22, t = Math.random() * TAU, X = x + Math.cos(t) * r, Z = z + Math.sin(t) * r, hot = a < 1.07; S.R.puff([X, ground(X, Z) + 9 + Math.random() * 4, Z], [.3, hot ? -9 : -1.1, .2], hot ? .05 : .035, hot ? [2.6, 1.1, .35] : [.20, .19, .18], hot ? 1.4 : 7, hot ? .95 : .5, .05, 0); } }

  function frame(t) {
    if (!D.run) return; requestAnimationFrame(frame); if (small && (odd ^= 1)) return; const ms = Math.min(200, t - last), dt = Math.min(.05, ms / 1000); last = t; if (document.hidden) return; S.tune(small ? ms / 2 : ms);
    if (end.getBoundingClientRect().top < -40) { gauge.classList.remove('on'); return; } const wide = innerWidth >= 1000, V = innerHeight, q = where(), name = D.call || q.who, W = WHO[name]; D.a = q.a; D.day = q.d - Math.floor(q.d); D.who = name; drift += dt;
    const flip = name !== now; if (flip) { const was = S.sim, sim = star(name); if (now && (was !== sim || SNAKE[W.kind || name])) { wash.classList.remove('go'); void wash.offsetWidth; wash.classList.add('go'); } if (was !== sim || !now) { S.attach(sim, false); C.yaw = W.at === 'river' ? 1.1 : 2.6; } T = null; now = name; } const sim = S.sim, p = sim.p, a = q.a, K = sky(a); S.R.age = a; S.R.canopy = K.canopy; S.dark = K.dark; S.ash = K.ash; S.glow = K.glow; { const k = 1 + (W.at === 'land' ? .9 : .25) * K.canopy; S.lit = [k, k, k, 0]; }
    go(sim, W, dt, a); if (W.at === 'river') { sim.time += dt; sim.scan -= dt; if (sim.scan < 0) { sim.scan = .7; sim._near(); } for (const b of sim.beasts) sim._live(b, dt); sim.beasts = sim.beasts.filter((b) => !b.gone && Math.hypot(b.x - p.x, b.z - p.z) < 90); sim.drain(); } fall(a, dt);
    const extras = a < 1.6 && W.at === 'land' ? herd : []; for (const h of extras) { h.dead = smooth(1.05, 1.13, a - .004 * h.s); h.ground = ground(h.x, h.z); }
    // ---- where to stand
    const top = scrollY < V * .55, [clear, mid0, foot] = open(), mid = top ? (wide ? .46 : .27) : mid0, tx = wide ? .46 : 0, ty = clear > .12 || top ? clamp((.5 - mid) * 1.9, -.7, .7) : 0, k = ready ? 1 - Math.exp(-4 * dt) : 1; ax += (tx - ax) * k; ay += (ty - ay) * k;
    const river = W.at === 'river', m = river && SNAKE[p.kind] ? -.07 * p.long : SNAKE[p.kind] ? -.09 * p.long : mid1(p), want = [p.x + Math.cos(p.yaw) * m, river ? sim.w.water - p.dep : p.ground + W.up * (p.dead ? 1 - .5 * p.dead : 1), p.z - Math.sin(p.yaw) * m]; T = T ? T.map((v, i) => damp(v, want[i], i === 1 ? 2 : 5, dt)) : want; C.idle += 0; if (C.idle > 4) C.yaw = wrapPi(C.yaw + dt * (river ? 0 : .045));
    if (river && C.idle > 2) { const e = wrapPi(p.yaw + sign * 1.15 + .35 * Math.sin(drift * .09) - C.yaw); C.yaw = wrapPi(C.yaw + clamp(e, -.4, .4) * dt); }
    const tall = clamp(V / innerWidth - .7, 0, 1.5), fov = .84 + .14 * tall, D0 = W.far * (1 + .42 * tall) * (wide ? 1.12 : 1) * (D.call ? (wide ? W.kind ? 1.3 : 1.45 : 1.2) : 1), pitch = river ? .10 + .05 * Math.sin(drift * .13) : clamp(C.idle > 4 ? lerp(C.pitch, .15, 1) : C.pitch, .02, 1), cp = Math.cos(pitch), h = Math.tan(fov / 2) * D0, rt = [Math.sin(C.yaw), Math.cos(C.yaw)], ox = -ax * h * innerWidth / V, oy = -ay * h; if (C.idle > 4) C.pitch = damp(C.pitch, .15, .6, dt);
    let eye = [T[0] - Math.cos(C.yaw) * cp * D0 + rt[0] * ox, T[1] + Math.sin(pitch) * D0 + oy, T[2] + Math.sin(C.yaw) * cp * D0 + rt[1] * ox], at = [T[0] + rt[0] * ox, T[1] + oy, T[2] + rt[1] * ox]; const g = ground(eye[0], eye[2]);
    if (river) { const lo = g + .35, hi = sim.w.water - .3, y = clamp(eye[1], Math.min(lo, hi), hi); at[1] += y - eye[1]; eye[1] = y; } else { const lo = Math.max(g, sim.w.water) + .35; if (eye[1] < lo) { at[1] += lo - eye[1]; eye[1] = lo; } }
    if (q.up > .004) { const u = smooth(0, 1, q.up), e2 = [G.x + 1.5, ground(G.x + 1.5, G.z) + 1.7, G.z], yw = C.yaw + .6, pt = .80, a2 = [e2[0] + Math.cos(yw) * Math.cos(pt) * 9, e2[1] + Math.sin(pt) * 9, e2[2] - Math.sin(yw) * Math.cos(pt) * 9]; eye = eye.map((v, i) => lerp(v, e2[i], u)); at = at.map((v, i) => lerp(v, a2[i], u)); }
    if (K.glow > .02 && a > .985 && !S.still) { const j = .05 * smooth(.985, 1.01, a) * smooth(1.07, 1.02, a) * D0 * .25; for (let i = 0; i < 3; i++) at[i] += Math.sin(t * .001 * (33 + i * 9)) * j; }
    S.eye = eye; C.eye = eye; C.at = T.slice(); S.frame(dt, { mode: 'orbit', swing: 0, eye, at, fov, day: D.day, rain: q.rain, focus: q.up > .5 ? eye : [p.x, p.ground, p.z], shadowR: clamp(8 + p.long * .9, 9, 24), extras, clear: q.up > .5 ? null : T, near2: river ? 1.1 : Math.min(3.4, D0 * .6), ms: small ? 2.4 : 3.2 });
    if (gauge) { gauge.textContent = words(a, D.day); gauge.classList.toggle('on', scrollY > V * .3); } root.classList.toggle('busy', foot < .94); if (!ready) { ready = true; root.classList.add('live'); measure(); }
  }
  D.start = () => { if (D.run) return; D.run = true; last = performance.now(); requestAnimationFrame(frame); }; D.stop = () => { D.run = false; };
  measure(); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body); canvas.addEventListener('webglcontextlost', () => { D.stop(); root.classList.remove('live'); }); A._s = A._n = null; star('titanosaur'); S.attach(A, false); S.R.age = 0; S.R.canopy = 0; await S.R.settle([G.x, ground(G.x, G.z) + 3, G.z], null); S.sim = null; return D;
}
