// The sea behind the page. Scrolling takes one animal down from the sky to the
// floor; the sliders and buttons on the page change which animal, and how big.
import { Stage } from '../engine/stage.js';
import { Sim, CAST, SPAN } from '../engine/sim.js';
import { swell, bed } from '../engine/sea.js';
import { clamp, damp, lerp, wrapPi } from '../engine/maths.js';

const C3 = (a, b, u) => a.map((x, i) => Math.round(lerp(x, b[i], u))).join(' ');
/** stops: elements with data-y, top to bottom. end: the element that hides it all. */
export async function dive({ canvas, url, stops, gaps, end, wash, gauge, small, keep }) {
  const S = await Stage.open(canvas, { url, small, keep, maxDpr: small ? 1.35 : 1.6 }), root = document.documentElement;
  const sky = new Sim('ptera', { seed: 3, sex: 'm', day: .30 }), sea = new Sim('tylo', { seed: 8, day: .42 }); for (const s of [sky, sea]) s.phase = 'page'; Object.assign(sky.p, { L: 5.8, s: 5.8 / SPAN, flap: 0 });
  const D = { S, sky, sea, want: { k: 'tylosaurus', L: 5.4 }, y: 44, a: 0, off: [0, 0], run: false, cast };
  let now = null, last = 0, marks = [], odd = 0, asideX = 0, asideY = 0, ready = false;

  function cast(k, L) { D.want = { k, L }; const p = sea.p; if (p.kind === k) { p.L = L; p.s = L / CAST[k].L; return; } sea.p = { ...p, id: 'page-' + k, kind: k, L, s: L / CAST[k].L, v: CAST[k].go, hp: 1, bite: 0, roll: 0, pitch: 0, turn: 0, climb: 0, effort: .3 }; if (now === sea) { const C = S.cam; S.rigs.clear(); C.d = 0; C.ox = 0; } }
  function measure() { const t = scrollY; marks = stops.map((e) => [e.getBoundingClientRect().top + t, +e.dataset.y]); marks.push([end.getBoundingClientRect().top + t, -60]); }
  /** How deep the middle of the window is. */
  function depth() { const c = scrollY + innerHeight * .5; if (c <= marks[0][0] + innerHeight * .6) return marks[0][1]; for (let i = 0; i + 1 < marks.length; i++) if (c < marks[i + 1][0]) return lerp(marks[i][1], marks[i + 1][1], clamp((c - marks[i][0]) / (marks[i + 1][0] - marks[i][0]))); return -60; }
  /** The clearest stretch of open water on the screen: how much of it, and where its middle is. */
  function open() { let best = 0, mid = .5; for (const g of gaps) { const r = g.getBoundingClientRect(), a = Math.max(0, r.top), b = Math.min(innerHeight, r.bottom); if (b - a > best) { best = b - a; mid = (a + b) / 2 / innerHeight; } } return [best / innerHeight, mid]; }

  function step(s, dt, yT) {
    const p = s.p, t = s.t, air = p.kind === 'pteranodon', C = CAST[p.kind], go = air ? 11 : C.go * .85; const turn = (air ? .10 : .13) * Math.sin(t * .17) + .05 * Math.sin(t * .41), top = swell(p.p[0], p.p[2], t);
    const floor = air ? top + 1.6 : bed(p.p[0], p.p[2]) + 1.4 + p.L * .09, roof = air ? 400 : -1.2 - p.L * .11, y = clamp(yT + (air ? .7 : .35) * Math.sin(t * .5), floor, roof), vy = clamp((y - p.p[1]) * 1.5, -26, 26), old = p.pitch;
    p.turn = damp(p.turn, turn, 1.2, dt); p.yaw = wrapPi(p.yaw + p.turn * dt); p.v = damp(p.v, go + Math.abs(vy) * .5, 2, dt); p.pitch = damp(p.pitch, clamp(Math.atan2(vy, p.v + 3), -1.0, .8), 3, dt); p.climb = clamp((p.pitch - old) / Math.max(dt, .001), -1.2, 1.2); p.roll = damp(p.roll, air ? -p.turn * 2.2 : -p.turn * .8, 2, dt); p.effort = damp(p.effort ?? .3, .25 + clamp(Math.abs(vy) / 8) * .7, 3, dt);
    if (air) { p.state = 'air'; p.flap = damp(p.flap, vy > 1.2 ? 1 : Math.sin(t * .31) > .86 ? .8 : 0, 3, dt); p.fold = damp(p.fold, vy < -9 ? .8 : 0, 4, dt); p.sit = p.dip = 0; }
    p.p[0] += Math.cos(p.yaw) * Math.cos(p.pitch) * p.v * dt; p.p[2] -= Math.sin(p.yaw) * Math.cos(p.pitch) * p.v * dt; p.p[1] += vy * dt;
    s.pop = (s.pop || 0) - dt; if (s.pop <= 0) { s.pop = 1.1; s._populate(false); } s.step(dt, {});
    for (const e of s.drain()) if (e.type !== 'note') try { S.see(e); } catch { /* an event about a player this page does not have */ }
  }
  function frame(t) {
    if (!D.run) return; requestAnimationFrame(frame); if (small && (odd ^= 1)) return; const ms = Math.min(200, t - last), dt = Math.min(.05, ms / 1000); last = t; if (document.hidden) return; S.tune(small ? ms / 2 : ms);
    const r = end.getBoundingClientRect().top; if (r < -40) { gauge.classList.remove('on'); return; } const yT = D.y = depth(), want = yT > 0 ? sky : sea;
    if (want !== now) { if (now) { wash.classList.remove('go'); void wash.offsetWidth; wash.classList.add('go'); want.p.p[1] = want === sky ? 2 : -3; } now = want; S.attach(want); S.cam.yaw = want.p.yaw + (want === sky ? 2.1 : -.95); }
    const top = scrollY < innerHeight * .55, [clear, mid0] = open(), mid = top ? mid0 - (innerWidth >= 1000 ? .17 : .20) : mid0, wide = innerWidth >= 1000, a = clamp(1.12 - clear * 1.9), W = innerWidth, H = innerHeight; D.a = damp(D.a, a, 7, dt); root.style.setProperty('--a', D.a.toFixed(3)); root.style.setProperty('--c', yT > 0 ? '226 236 232' : C3([11, 84, 98], [5, 36, 45], clamp(-yT / 45)));
    const ax = wide ? (top ? .27 : .25) * W / H : 0; asideX = damp(asideX, ax, 3, dt); asideY = damp(asideY, clear > .12 ? clamp((mid - .5) / .78, -.55, .55) : wide ? 0 : -.1, 5, dt); if (!ready) { asideX = ax; asideY = clamp((mid - .5) / .78, -.55, .55); }
    step(want, dt, yT); S.frame(dt, { mode: 'orbit', swing: .045, aside: [asideX, asideY], day: want.clock, zoom: wide ? 1.08 : .98 });
    gauge.textContent = yT > 0 ? `${Math.round(Math.max(2, want.p.p[1]))} m up` : `${Math.round(-want.p.p[1])} m down`; gauge.classList.toggle('on', scrollY > innerHeight * .3); root.classList.toggle('busy', D.a > .5); if (!ready) { ready = true; root.classList.add('live'); measure(); }
  }
  D.start = () => { if (D.run) return; D.run = true; last = performance.now(); requestAnimationFrame(frame); }; D.stop = () => { D.run = false; };
  measure(); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body); canvas.addEventListener('webglcontextlost', () => { D.stop(); root.classList.remove('live'); }); cast(D.want.k, D.want.L); return D;
}
