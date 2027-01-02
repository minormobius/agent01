// The country behind the page. One spot on the edge of the plain with the river below
// it, and scrolling is the clock: a million years of ordinary days that get shorter and
// shorter, one afternoon, and then the same spot for a million years afterwards.
// The last day is the game's own (engine/sky.js), on the clock of the Chicxulub explorer.
import { Stage } from '../engine/stage.js';
import { Sim } from '../engine/sim.js';
import { World, YEAR, DAY } from '../engine/world.js';
import { ground, heightAt, woodAt, mainZ, channel } from '../engine/land.js';
import { asteroid, HOUR, DAYLONG, SETS } from '../engine/sky.js';
import { OUTLINES } from './outlines.js';
import { step, unstep, Y } from './clock.js';
import { clamp, lerp, smooth, damp, wrapPi, TAU } from '../engine/maths.js';

/** A world that does as the page says. */
class Held extends World {
  hold(t, day, year) { const near = Math.abs(t) <= 6000; this.T = t < -600 ? null : Math.min(t, 6000); this.since = t > 6000 ? t / Y : 0; this.t = (3 + year) * YEAR; this.on = { day, near }; this._clock(); }
  _clock() { super._clock(); const o = this.on; if (!o) return; if (!o.near) { this.day = o.day - Math.floor(o.day); this.night = this.day > .6; } this.rain = 0; this.flood = 0; }
}
/** Who it is: how far to stand back, how high to look, how fast it goes, size, and where. */
export const WHO = {
  tyrannosaurus: { far: 15.5, up: 2.5, v: 1.15, s: 1 }, triceratops: { far: 10.6, up: 1.5, v: .85, s: 1 }, edmontosaurus: { far: 13.5, up: 1.7, v: .95, s: 1 }, nanotyrannus: { far: 7.4, up: 1.3, v: 1.2, s: 1 }, ankylosaurus: { far: 9.2, up: .95, v: .6, s: 1 },
  rexling: { kind: 'tyrannosaurus', far: 7.6, up: 1.2, v: 1.1, s: .48 }, pachycephalosaurus: { far: 6.0, up: .95, v: .9, s: 1 }, thescelosaurus: { far: 5.0, up: .7, v: .8, s: 1 }, anzu: { far: 5.6, up: 1.3, v: .9, s: 1 }, azhdarchid: { far: 9.4, up: 2.3, v: .8, s: 1 },
  didelphodon: { far: 1.7, up: .15, v: .35, s: 1 }, digger: { far: 1.15, up: .10, v: .26, s: 1 }, mosasaur: { far: 11, up: .2, v: 1.3, s: 1, at: 'river' },
};
/** The middle of an animal, ahead of its hips. */
const mid1 = (p) => { const O = OUTLINES[p.kind]; return O ? (O.box[0] + O.box[2] / 2) * p.s * .8 : 0; };
/** Towards where the asteroid goes down, as a camera angle. */
const DOWN = (() => { const d = asteroid(-60).dir; return Math.atan2(-d[2], d[0]); })();

/** Where it is now, and after that where it went. */
const aimAt = (t) => { const d = asteroid(clamp(t, -660, SETS)).dir; return Math.atan2(-d[2], d[0]); };

/** The edge of the plain: flat to walk on, open in front, and the river in view under the place where it comes down. */
function rim(F) {
  let best = null; const Q = {}, c = Math.cos(DOWN), s = -Math.sin(DOWN);
  for (let x = -500; x <= 900; x += 24) for (let z = -700; z <= 200; z += 24) {
    const h = heightAt(x, z, Q); if (h < 10.8 || h > 13.5 || Q.river < 12) continue; let lo = 99, hi = -99; for (let a = 0; a < 8; a++) { const g = ground(x + 10 * Math.cos(a * .785), z + 10 * Math.sin(a * .785)); lo = Math.min(lo, g); hi = Math.max(hi, g); } if (hi - lo > 1.3) continue;
    let fall = 999; for (let r = 20; r < 160; r += 10) if (ground(x + c * r, z + s * r) < 3) { fall = r; break; } if (fall > 120) continue;
    let wet = 0, wood = 0; for (let r = fall; r < 420; r += 12) if (ground(x + c * r, z + s * r) < -.2) wet++; for (let r = 16; r < 60; r += 8) for (const q of [-.5, -.25, 0, .25, .5]) wood += woodAt(x + Math.cos(DOWN + q) * r, z - Math.sin(DOWN + q) * r, heightAt(x, z, Q) && Q);
    const close = F.treesNear(x, z, 13).length; if (close > 1 || wet < 2) continue; const bad = wood * .12 + Math.abs(fall - 55) * .02 + (hi - lo) * 1.2 - Math.min(wet, 8) * .25 + close + Math.abs(x - 350) * .001; if (!best || bad < best.bad) best = { x, z, bad, fall, wet, wood };
  }
  return best || { x: -400, z: 0 };
}

/** stops: elements with data-t (time), data-d (day), data-y (season), data-who; data-eye looks up at it. */
export async function brink({ canvas, url, stops, gaps, end, wash, tell, rock, small, keep }) {
  const S = await Stage.open(canvas, { url, small, keep, maxDpr: small ? 1.35 : 1.6 }), root = document.documentElement, C = S.cam, F = S.R.F; S.nightEye = .2;
  const G = rim(F), W = new Held(4); W.hold(-1e6 * Y, .3, .3); const keepAt = { seed: 3, calm: 99, alone: true, s: 1, flora: F, world: W };
  const A = new Sim('tyrannosaurus', { ...keepAt, x: G.x + 7, z: G.z }), B = new Sim('digger', { ...keepAt, x: G.x + 2, z: G.z }), D = { S, A, B, G, W, run: false, call: null, t: 0, who: '' }; A.beasts = []; B.beasts = []; A.bits = []; B.bits = []; W.bones = []; W.holes = []; W.nests = [];
  let now = null, last = 0, marks = [], odd = 0, ax = 0, ay = 0, ready = false, drift = 0, T = null, open0 = [0, .5, 0];

  // ---- others, down on the valley floor and up on the edge, until the day it ends
  const herd = [['edmontosaurus', 58, .35, 1], ['edmontosaurus', 70, .18, .92], ['edmontosaurus', 76, .44, 1.04], ['edmontosaurus', 64, .05, .6], ['edmontosaurus', 88, .28, .97], ['triceratops', 46, -.42, 1], ['triceratops', 55, -.55, .9]].map(([k, r, a, s], i) => { let x = G.x + Math.cos(DOWN + a) * r, z = G.z - Math.sin(DOWN + a) * r; for (let j = 0; j < 12 && ground(x, z) < .6; j++) { x += (G.x - x) * .12; z += (G.z - z) * .12; } return A._beast(k, x, z, s, { id: 'herd' + i, yaw: i * 1.9, v: 0, hue: .2 + .1 * i }); });
  const star = (w) => { const q = WHO[w], k = q.kind || w, sim = k === 'digger' ? B : A, o = sim.p; if (o.kind !== k || o.s !== q.s) { sim.p = sim._beast(k, o.x, o.z, q.s, { id: 'page-' + w, you: true, food: 1, water: 1, yaw: o.yaw, hue: .5, seed: .5, cover: 0 }); S.rigs.delete(sim.p.id); } if (k === 'azhdarchid') sim.p.up = 0; return sim; };

  function measure() { const t = scrollY; marks = stops.map((e) => ({ at: e.getBoundingClientRect().top + t, u: +e.dataset.u, d: +e.dataset.d, y: +e.dataset.y, who: e.dataset.who, eye: +(e.dataset.eye || 0) })); marks.push({ ...marks.at(-1), at: end.getBoundingClientRect().top + t }); }
  /** What the middle of the window has come to. */
  function where() { const c = scrollY + innerHeight * .5; let i = 0; while (i + 2 < marks.length && c >= marks[i + 1].at) i++; const p = marks[i], q = marks[i + 1], k = clamp((c - p.at) / Math.max(1, q.at - p.at)); return { t: unstep(lerp(p.u, q.u, k)), d: lerp(p.d, q.d, k), y: lerp(p.y, q.y, k), eye: lerp(p.eye, q.eye, k), who: p.who }; }
  function open() { let best = 0, mid = .5, foot = 0; for (const g of gaps) { const r = g.getBoundingClientRect(), a = Math.max(0, r.top), b = Math.min(innerHeight, r.bottom); if (b - a > best) { best = b - a; mid = (a + b) / 2 / innerHeight; foot = b / innerHeight; } } return [best / innerHeight, mid, foot]; }

  /** Round and round the same bit of ground. On the last afternoon it stands still and looks. */
  function go(sim, q, dt, t) {
    const p = sim.p, k = p.kind, small1 = k === 'digger' || k === 'didelphodon', R = small1 ? 1.5 : 6.5, a = Math.atan2(p.z - G.z, p.x - G.x), last1 = t > -900 && t < 9000, to = a - (small1 ? .6 : .55), w = (r) => r * (1 + .12 * Math.sin(3 * to + 1)); let v = q.v * (small1 ? smooth(-.5, -.2, Math.sin(drift * .6)) : smooth(-.95, -.7, Math.sin(drift * .13 + 1))), aim = Math.atan2(-(G.z + w(R) * Math.sin(to) - p.z), G.x + w(R) * Math.cos(to) - p.x);
    if (last1) { const d = Math.hypot(p.x - G.x, p.z - G.z); v = d > 1.2 && t < 20 ? q.v * .8 : 0; aim = d > 1.2 ? Math.atan2(-(G.z - p.z), G.x - p.x) : DOWN + 1.35; } const e = wrapPi(aim - p.yaw), turn = small1 ? 2.4 : .5; p.yawRate = damp(p.yawRate || 0, clamp(e * 2, -turn, turn) * clamp((v + (last1 && Math.abs(e) > .2 ? .35 : 0)) * (small1 ? 8 : 3)), 4, dt); p.yaw = wrapPi(p.yaw + p.yawRate * dt); p.v = damp(p.v, v, 1.6, dt); p.x += Math.cos(p.yaw) * p.v * dt; p.z -= Math.sin(p.yaw) * p.v * dt; p.swim = 0; p.hp = 1;
    p.neck = damp(p.neck, last1 ? .75 * (t < SETS ? 1 : .6) : .1 + .2 * Math.sin(drift * .2), 1.5, dt); p.look = damp(p.look, last1 && t < 0 ? -.35 : .25 * Math.sin(drift * .23), 1.5, dt); const gone = small1 || k === 'mosasaur' ? 0 : smooth(4200, 5400, t); p.dead = gone; p.gone = !small1 && t > 4e6; sim.phase = 'life'; sim.quake = S.env.quake || 0;
  }
  function others(dt, t) { for (const b of herd) { const f = t > -60 && t < 6000; b.dead = smooth(1180 + 50 * b.seed, 1230 + 50 * b.seed, t); b.v = damp(b.v, b.dead > 0 ? 0 : f && t > 360 ? 2.4 * (.6 + b.seed) : .5 * smooth(-.2, .3, Math.sin(drift * .1 + b.hue * 30)), 1, dt); b.neck = damp(b.neck, f ? .6 : -.7 * smooth(.3, -.3, Math.sin(drift * .1 + b.hue * 30)), 1, dt); const r = Math.hypot(b.x - b.x0 || 0, b.z - b.z0 || 0); if (b.x0 == null) { b.x0 = b.x; b.z0 = b.z; } const e = r > 9 ? wrapPi(Math.atan2(-(b.z0 - b.z), b.x0 - b.x) - b.yaw) : .3 * Math.sin(drift * .2 + b.hue * 50); b.yawRate = damp(b.yawRate || 0, clamp(e, -.5, .5) * clamp(b.v * 2), 2, dt); b.yaw = wrapPi(b.yaw + b.yawRate * dt); b.x += Math.cos(b.yaw) * b.v * dt; b.z -= Math.sin(b.yaw) * b.v * dt; } return t < 7000 && !WHO[now]?.at ? herd : []; }

  /** It is a dot to begin with, so the page says which dot. */
  let was = ''; const point = (t, eye) => { if (!rock) return; const on = t > -780 && t < SETS + 2 && !D.call; let s = ''; if (on) { const a = asteroid(t), q = S.project(eye.map((v, i) => v + a.dir[i] * 900)); if (q.front) { rock.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`; const k = a.km > 3000 ? 100 : 10; s = `${(Math.round(a.km / k) * k).toLocaleString('en')} km away`; } } rock.classList.toggle('on', !!s); if (s && s !== was) { was = s; rock.lastChild.textContent = s; } };
  function frame(t0) {
    if (!D.run) return; requestAnimationFrame(frame); if (small && (odd ^= 1)) return; const ms = Math.min(200, t0 - last), dt = Math.min(.05, ms / 1000); last = t0; if (document.hidden) return; S.tune(small ? ms / 2 : ms);
    if (end.getBoundingClientRect().top < -40) { tell(null); return; } const wide = innerWidth >= 1000, V = innerHeight, q = where(), t = q.t, name = D.call || q.who, H = WHO[name]; D.t = t; drift += dt; W.hold(t, D.call ? .33 : q.d, D.call ? .3 : q.y); D.who = name;
    if (name !== now) { const was = S.sim, sim = star(name); if (now) { wash.classList.remove('go'); void wash.offsetWidth; wash.classList.add('go'); } if (was !== sim) { S.attach(sim, false); C.yaw = DOWN + .2; } if (H.at === 'river') C.yaw = .2 + 1.25; T = null; now = name; } const sim = S.sim, p = sim.p, river = H.at === 'river'; if (river && !p.wetted) { const x = G.x + 120; p.x = x; p.z = mainZ(x); p.yaw = .2; p.wetted = true; } else if (!river && Math.hypot(p.x - G.x, p.z - G.z) > 30) { p.x = G.x + 4; p.z = G.z; }
    if (river) { const x = p.x + 14, e = wrapPi(Math.atan2(-(mainZ(x) - p.z), 14) - p.yaw); p.yawRate = clamp(e, -.4, .4); p.yaw = wrapPi(p.yaw + p.yawRate * dt); p.v = damp(p.v, H.v, 1, dt); p.x += Math.cos(p.yaw) * p.v * dt; p.z -= Math.sin(p.yaw) * p.v * dt; if (p.x > G.x + 700) { p.x = G.x + 100; p.z = mainZ(p.x); } p.swim = 1; const d = W.at(p.x) - ground(p.x, p.z); p.y = W.at(p.x) - clamp(.20 + .34 * Math.sin(drift * .3), -.08, Math.max(.3, d - .7)); } else go(sim, H, dt, t); const extras = others(dt, t);
    // ---- where to stand
    const top = scrollY < V * .55, o3 = open(), clear = o3[0], mid = top ? (wide ? .46 : .30) : o3[1], tx = wide ? .41 : 0, ty = clear > .12 || top ? clamp((.5 - mid) * 1.9, -.7, .7) : 0, k = ready ? 1 - Math.exp(-4 * dt) : 1; ax += (tx - ax) * k; ay += (ty - ay) * k; open0 = o3;
    const m = river ? 1.5 : mid1(p), want = [p.x + Math.cos(p.yaw) * m, river ? W.at(p.x) + H.up : ground(p.x, p.z) + H.up * (1 - .55 * p.dead), p.z - Math.sin(p.yaw) * m]; T = T ? T.map((v, i) => damp(v, want[i], i === 1 ? 2 : 5, dt)) : want;
    const day1 = !D.call && !river && t > -700 && t < 7000, smallOne = sim.digs || p.kind === 'didelphodon', side = wide ? lerp(.14, -.26, smooth(.35, .7, clear)) : .02; if (C.idle > 4) { if (day1) C.yaw = wrapPi(C.yaw + clamp(wrapPi(aimAt(t) + side - C.yaw), -.6, .6) * (ready ? 1 - Math.exp(-dt * 2.2) : 1)); else C.yaw = wrapPi(C.yaw + dt * (river ? 0 : .04)); } if (river && C.idle > 2) C.yaw = wrapPi(C.yaw + clamp(wrapPi(p.yaw + 1.2 + .2 * Math.sin(drift * .1) - C.yaw), -.4, .4) * dt);
    const tall = clamp(V / innerWidth - .7, 0, 1.5), fov = .84 + .14 * tall + .85 * q.eye, D0 = H.far * (1 + .42 * tall) * (1 - .3 * q.eye) * (wide ? 1.2 * Math.max(1, 1.75 * V / innerWidth) ** .8 : 1) * (D.call ? (wide ? 1.25 : 1.1) : 1), lookUp = q.eye, rest = river ? .17 : smallOne ? .16 : day1 ? .05 : .12; if (C.idle > 4) C.pitch = damp(C.pitch, rest, .9, dt); const pitch = clamp(C.pitch, .02, 1), cp = Math.cos(pitch), h = Math.tan(fov / 2) * D0, rt = [Math.sin(C.yaw), Math.cos(C.yaw)], ox = -ax * h * innerWidth / V, oy = Math.max(0, -ay * h), down = Math.max(0, ay * h);
    const eye = [T[0] - Math.cos(C.yaw) * cp * D0 + rt[0] * ox, T[1] + Math.sin(pitch) * D0 + oy, T[2] + Math.sin(C.yaw) * cp * D0 + rt[1] * ox], at = [T[0] + rt[0] * ox, T[1] + oy, T[2] + rt[1] * ox], lo = Math.max(ground(eye[0], eye[2]), W.at(eye[0])) + (smallOne ? .10 : .4); if (eye[1] < lo) { at[1] += lo - eye[1]; eye[1] = lo; } at[1] -= down; if (lookUp > .002) at[1] += lookUp * D0;
    const qk = S.env.quake || 0; if (qk > .02 && !S.still && t > 0) { const j = .018 * qk * D0; for (let i = 0; i < 3; i++) at[i] += Math.sin(t0 * .001 * (23 + i * 9)) * j; }
    S.eye = eye; C.eye = eye; C.at = T.slice(); S.frame(dt, { mode: 'orbit', swing: 0, eye, at, fov, rain: 0, focus: [p.x, ground(p.x, p.z), p.z], shadowR: smallOne ? 7 : river ? 26 : 24, extras, clear: T, ms: small ? 2.4 : 3.2 });
    point(t, eye); tell(t, scrollY > V * .3); if (!ready) { ready = true; root.classList.add('live'); measure(); }
  }
  D.start = () => { if (D.run) return; D.run = true; last = performance.now(); requestAnimationFrame(frame); }; D.stop = () => { D.run = false; };
  measure(); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body); canvas.addEventListener('webglcontextlost', () => { D.stop(); root.classList.remove('live'); }); star('tyrannosaurus'); S.attach(A, false); S.R.age = 0; await S.R.settle([G.x, ground(G.x, G.z) + 3, G.z], null); S.sim = null; return D;
}
