// The valley behind the page. Scrolling turns the year: the river drops, the days
// go by, and the animal you are reading about walks in the space between the words.
import { Stage } from '../engine/stage.js';
import { Sim } from '../engine/sim.js';
import { World, YEAR } from '../engine/world.js';
import { findPools, ground, heightAt, table } from '../engine/land.js';
import { ANIMALS } from '../engine/anatomy.js';
import { clamp, lerp, wrapPi } from '../engine/maths.js';

/** A world that stands still at whatever moment the page has reached. */
class Held extends World { _clock() { if (this.at0 != null) this.t = this.at0; super._clock(); this.flood = 0; if (this.hush) this.rain = 0; } hold(y) { this.at0 = y * YEAR; this._clock(); } }

/** stops: elements with data-y (the year), data-d (the day) and data-who. */
export async function vale({ canvas, url, stops, gaps, end, wash, gauge, small, keep }) {
  const S = await Stage.open(canvas, { url, small, keep, maxDpr: small ? 1.35 : 1.6 }), root = document.documentElement, C = S.cam;
  // ---- a spot where the last water lies, with firm open ground beside it
  const F = S.R.F, clear4 = (x, z, r) => !F.treesNear(x, z, r).length, lowest = table(.92), edge = (p, a) => { let r = 0; while (r < 40 && heightAt(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r) < lowest + .12) r += .4; return r; };
  const pool = findPools().filter((p) => !p.old && Math.abs(p.z) < 4200 && p.bed < -2.1).map((p) => { let best = null; for (let a = 0; a < 6.28; a += .26) { const e = edge(p, a); for (const d of [e + 6, e + 9, e + 12]) { const at = (q, o = 0) => [p.x + Math.cos(a) * q - Math.sin(a) * o, p.z + Math.sin(a) * q + Math.cos(a) * o], [x, z] = at(d), h = heightAt(x, z), rough = [[d, 8], [d, -8], [d + 9, 0], [d - 4, 0]].reduce((s, q) => s + Math.abs(heightAt(...at(...q)) - h), 0); if (h < .45 || h > 3 || !clear4(x, z, 7) || !clear4(...at(d, 8), 4) || !clear4(...at(d, -8), 4) || !clear4(...at(d + 8), 6) || !clear4(...at(d / 2), 4)) continue; const bad = rough + Math.abs(e - 8) * .25 + 2.6 * (1 + Math.sin(a)) + .8 * (1 - Math.cos(a)); /* and the light behind us */ if (!best || bad < best.bad) best = { x, z, bad, p, a }; } } return best; }).filter(Boolean).sort((a, b) => a.bad - b.bad)[0];
  const ca = Math.cos(pool.a), sa = Math.sin(pool.a), side = (d, o = 0) => ({ x: pool.x + ca * d - sa * o, z: pool.z + sa * d + ca * o }), toPool = Math.atan2(sa, -ca);
  const world = (crowd) => { const w = new Held(4); w.hush = true; w.hold(.17); w.bands = []; for (const [k, n, d, o] of crowd) { const s = side(d, o); w.band(k, s.x, s.z, n); } return w; };
  const home = side(0), H = new Sim('herrerasaurus', { world: world([['hyperodapedon', 7, -4, 34], ['hyperodapedon', 5, 6, -58], ['exaeretodon', 4, -2, -32], ['ischigualastia', 2, 20, 52], ['aetosauroides', 1, -3, 22], ['eoraptor', 2, 4, -20]]), seed: 3, calm: 99, x: home.x, z: home.z, yaw: toPool + 1.5 });
  const nest = side(1, 3), N = new Sim('chiniquodon', { world: world([['hyperodapedon', 5, 10, 60]]), seed: 3, calm: 99, x: nest.x, z: nest.z, yaw: toPool - 1.5 }); for (const s of [H, N]) s.size(s.p, 1); const me = H.p; H.walk = [side(0, 7), side(1, -7)]; N.walk = [side(0, 5.4), side(0, .2)];
  const D = { S, H, N, want: null, run: false, call: null, y: .17, day: .13, set };
  let now = null, last = 0, marks = [], odd = 0, ax = 0, ay = 0, ready = false, born = false, gathered = false, drift = 0;

  function measure() { const t = scrollY; marks = stops.map((e) => ({ at: e.getBoundingClientRect().top + t, y: +e.dataset.y, d: +e.dataset.d, who: e.dataset.who })); const m = marks.at(-1); marks.push({ ...m, at: end.getBoundingClientRect().top + t }); }
  /** What the middle of the window has come to. */
  function where() { const c = scrollY + innerHeight * .5; let i = 0; while (i + 2 < marks.length && c >= marks[i + 1].at) i++; const a = marks[i], b = marks[i + 1], u = clamp((c - a.at) / Math.max(1, b.at - a.at)); return { y: lerp(a.y, b.y, u), d: lerp(a.d, b.d, u), who: a.who }; }
  function open() { let best = 0, mid = .5, foot = 0; for (const g of gaps) { const r = g.getBoundingClientRect(), a = Math.max(0, r.top), b = Math.min(innerHeight, r.bottom); if (b - a > best) { best = b - a; mid = (a + b) / 2 / innerHeight; foot = b / innerHeight; } } return [best / innerHeight, mid, foot]; }
  /** Bring another animal to the same place. */
  function set(kind) { if (H.p.kind === kind) return; const p = kind === me.kind ? me : { ...me, kind, id: 'page-' + kind }; p.x = H.p.x; p.z = H.p.z; p.yaw = H.p.yaw; p.v = 0; H.p = p; H.size(p, 1); S.rigs.clear(); }

  /** Up and down beside the water, with a stop at each end. */
  function stroll(s, dt) {
    const p = s.p, w = s.w.water, to = s.walk[s.leg ||= 0], dx = to.x - p.x, dz = to.z - p.z, d = Math.hypot(dx, dz), A = ANIMALS[p.kind], slow = A.hip < .4 ? .34 : .42; s.rest = Math.max(0, (s.rest || 0) - dt); if (d < 1.1 + A.L * .12) { s.leg = 1 - s.leg; s.rest = 2.6; }
    const a = Math.atan2(-dz, dx), ahead = ground(p.x + Math.cos(a) * 2, p.z - Math.sin(a) * 2); s.calm = 99; s.suit = 99; s.dread = 99; p.food = p.water = .9; p.hp = 1; s.step(Math.min(dt, .05), { mag: s.rest > 0 || ahead < w - .2 ? 0 : slow, dir: a, sniff: s.rest > 1.2 && s.rest < 1.3 }); for (const e of s.drain()) if (e.type === 'dirt') S.see(e);
  }
  /** At the end of the dry season everybody is at the water. In the green months they are not. */
  function gather(on) { if (gathered === on) return; gathered = on; const all = H.beasts.filter((b) => b.band && b.hp > 0); if (on) all.forEach((b, i) => { b.was = [b.x, b.z]; const a = pool.a + Math.PI + (i / all.length - .5) * 2.5, e = edge(pool.p, a) + .5 + (i * 7 % 5) * .9; b.x = pool.p.x + Math.cos(a) * e; b.z = pool.p.z + Math.sin(a) * e; b.yaw = Math.atan2(-(pool.p.z - b.z), pool.p.x - b.x) + ((i * 5) % 7 - 3) * .2; b.v = 0; b.band.gx = pool.p.x; b.band.gz = pool.p.z; }); else for (const b of all) if (b.was) { [b.x, b.z] = b.was; b.band.gx = b.x; b.band.gz = b.z; } S.rigs.clear(); }
  function den(inside) { if (inside && !N.p.in) { if (!born) { born = true; N.due = -1; } N.enter(N.hole); N.drain(); S.cam.at = null; } else if (!inside && N.p.in) { N.leave(); N.drain(); S.cam.at = null; } }

  function frame(t) {
    if (!D.run) return; requestAnimationFrame(frame); if (small && (odd ^= 1)) return; const ms = Math.min(200, t - last), dt = Math.min(.05, ms / 1000); last = t; if (document.hidden) return; S.tune(small ? ms / 2 : ms);
    if (end.getBoundingClientRect().top < -40) { gauge.classList.remove('on'); return; } const W = innerWidth, V = innerHeight, q = where(), who = D.call && q.who !== 'chiniquodon' && q.who !== 'den' ? D.call : q.who; D.y = q.y; D.day = q.d - Math.floor(q.d);
    const sim = who === 'chiniquodon' || who === 'den' ? N : H, key = who === 'den' ? 'den' : sim === N ? 'n' : who; for (const s of [H, N]) s.w.hold(q.y);
    if (key !== now) { if (now && (key === 'den' || now === 'den' || (key === 'n') !== (now === 'n'))) { wash.classList.remove('go'); void wash.offsetWidth; wash.classList.add('go'); } const was = S.sim; now = key; if (sim === H) set(who); else den(who === 'den'); if (was !== sim) { S.attach(sim, false); } if (sim === H) gather(q.y > .85); if (!ready || was !== sim || S.cam.at == null) C.yaw = toPool + .3; }
    const top = scrollY < V * .55, [clear, mid0, foot] = open(), wide = W >= 1000, mid = top ? (wide ? .46 : .27) : mid0;
    const tx = wide ? .46 : 0, ty = clear > .12 || top ? clamp((.5 - mid) * 1.9, -.7, .7) : 0, k = ready ? 1 - Math.exp(-4 * dt) : 1; ax += (tx - ax) * k; ay += (ty - ay) * k;
    stroll(sim, dt); drift += dt; if (C.idle > 5 && who !== 'den') { const to = toPool + .42 * Math.sin(drift * .07), e = wrapPi(to - C.yaw); C.yaw = wrapPi(C.yaw + clamp(e * .5, -.2, .2) * dt); } const kind = sim.p.kind, L = ANIMALS[kind].L, big = clamp(L / 4.3, .3, 1.6); S.frame(dt, { mode: who === 'den' ? 'follow' : 'orbit', swing: 0, aside: [ax, ay], day: D.day, zoom: (wide ? 1.12 : 1.0) * (sim === N ? 1.1 : lerp(1, .96, big)), pitch: who === 'den' ? null : wide ? .12 : .26, ms: small ? 2.2 : 3 });
    const m = Math.min(12, Math.floor(q.y * 12) + 1); gauge.textContent = `Month ${m}, ${D.day > .60 && D.day < .97 ? 'night' : D.day < .12 || D.day >= .97 ? 'dawn' : D.day < .24 ? 'morning' : D.day < .40 ? 'midday' : D.day < .53 ? 'afternoon' : 'evening'}`; gauge.classList.toggle('on', scrollY > V * .3); root.classList.toggle('busy', foot < .94); if (!ready) { ready = true; root.classList.add('live'); measure(); }
  }
  D.start = () => { if (D.run) return; D.run = true; last = performance.now(); requestAnimationFrame(frame); }; D.stop = () => { D.run = false; };
  measure(); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body); canvas.addEventListener('webglcontextlost', () => { D.stop(); root.classList.remove('live'); }); S.attach(H, false); await S.R.settle([home.x, ground(home.x, home.z) + 3, home.z], null); return D;
}
