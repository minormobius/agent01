// DRIVERS ED's selftest: every claim the page makes about the 4D car, checked on car4.js.
import * as C from '../ed/js/car4.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };
const deg = (x) => (x * 180) / Math.PI;

// 1. standing: four contacts not in one plane; drums stand in pairs, thin discs don't
{
  const v = {}; for (const L of Object.keys(C.LAYOUTS)) for (const w of ['drum', 'disc']) v[`${L}/${w}`] = C.stability(C.makeCar(L, w));
  const flat = C.stability({ ...C.makeCar('two', 'drum'), layout: 'two' }, [0, 0]);
  ok(v['two/drum'].tip > 0.26 && v['two/disc'].tip <= 0.14 && ['trike', 'octa', 'box'].every((L) => v[`${L}/drum`].tip > 0.26 && v[`${L}/disc`].tip > 0.26) && flat.faces.length > 0,
    `standing: two drums stand (tip at ${deg(v['two/drum'].tip).toFixed(0)}°), two thin discs fall at a nudge (${deg(v['two/disc'].tip).toFixed(1)}°: a bicycle); trike⁴, octa and box stand on discs or drums (${['trike', 'octa', 'box'].map((L) => deg(v[`${L}/disc`].tip).toFixed(0) + '°').join(', ')} on discs)`);
  // three contacts can't enclose a 3D region however placed; four not in a plane can
  const pts3 = [[1, 0, 0], [-1, 1, 0], [-1, -1, 0]], pts4 = [[1, 0, 0], [-1, 1, -0.6], [-1, -1, -0.6], [-1, 0, 1.2]];
  const hullOK = (P) => { for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) { const n = C.cross(C.sub(P[j], P[i]), C.sub(P[k], P[i])); if (C.norm(n) < 1e-9) continue; const s = P.map((p) => C.dot(n, C.sub(p, P[i]))); if (s.some((x) => Math.abs(x) > 1e-9)) return true; } return false; };
  ok(!hullOK(pts3) && hullOK(pts4), 'on a 3D ground three contacts always lie in one plane (no volume to stand on), four need not');
}

// 2. the turn: driving at constant lock closes a circle of radius base / tan(lock), in any direction of the stick
{
  let worst = 0, orth = 0;
  for (const st of [[1, 0], [0, 1], [-0.6, 0.6], [0.3, -0.9]]) {
    const car = C.makeCar('two', 'drum'), g = C.geometry(car), R = g.base / Math.tan(Math.min(1, Math.hypot(...st)) * C.LOCK);
    const L = 2 * Math.PI * R, dt = 0.0005;
    while (car.odo < L - 1e-9) { car.v = Math.min(5, (L - car.odo) / dt + 0.3); C.step(car, dt, { steer: st }); }
    worst = Math.max(worst, C.norm(car.p), C.norm(C.sub(car.h, [1, 0, 0])));
    orth = Math.max(orth, Math.abs(C.dot(car.h, car.r)), Math.abs(C.dot(car.h, car.a)), Math.abs(C.dot(car.r, car.a)), Math.abs(C.norm(car.a) - 1));
  }
  ok(worst < 0.02 && orth < 1e-9, `a turn is a rotation of the ground about a line: at constant lock the car comes back to where it started, every way the stick points (worst ${worst.toExponential(1)} m), its frame orthonormal to ${orth.toExponential(1)}`);
}

// 3. the twist: right a quarter, ana a quarter, back to the first heading → turned a quarter about it (holonomy)
{
  const c = C.makeCar(), q = Math.PI / 2, turn = (e2, th) => { const h0 = c.h; c.h = C.turnIn(c.h, h0, e2, th); c.r = C.turnIn(c.r, h0, e2, th); c.a = C.turnIn(c.a, h0, e2, th); };
  turn(c.r, q); turn(c.a, q); turn(C.mul(c.r, -1), q);
  const tw = C.twist(c);
  // a small loop: the twist is the solid angle it encloses
  const d = C.makeCar(), e = 0.2, tt = (e2, th) => { const h0 = d.h; d.h = C.turnIn(d.h, h0, e2, th); d.r = C.turnIn(d.r, h0, e2, th); d.a = C.turnIn(d.a, h0, e2, th); };
  tt(d.r, e); tt(d.a, e); tt(d.r, -e); tt(d.a, -e);
  const area = C.twist(d);
  ok(C.norm(C.sub(c.h, [1, 0, 0])) < 1e-12 && Math.abs(deg(tw) - 90) < 1e-9 && Math.abs(Math.abs(area) - e * e) < e * e * 0.05,
    `the twist: right, ana and back leaves the heading where it began (${C.norm(C.sub(c.h, [1, 0, 0])).toExponential(0)}) and the right turned ${deg(tw).toFixed(6)}° about it, the triangle's area on the sphere (π/2); a small square of turns twists by its area (${Math.abs(area).toFixed(4)} against ${(e * e).toFixed(4)})`);
}

// 4. Ackermann one dimension up: wheels spread along the turn's axis need no correction, wheels across it do
{
  const car = C.makeCar('box', 'drum'), wh = C.wheelHeadings(car, [1, 0]), front = wh.filter((w) => w.steer === 1), rear = wh.filter((w) => w.steer === 0);
  const pairs = front.map((w) => front.find((v) => v.p[1] === w.p[1] && v.p[2] === -w.p[2]));
  const alongSame = front.every((w, i) => Math.abs(w.err - pairs[i].err) < 1e-12), acrossDiff = Math.abs(front[0].err - front.find((w) => w.p[1] === -front[0].p[1]).err) > 0.01;
  const ax = C.turnAxis(car, [1, 0]), onAxis = wh.every((w) => Math.abs(C.dot(C.sub(w.p, ax.c), C.cross(ax.w, ax.u))) >= 0);
  // ideal headings: each perpendicular to its offset from the axis line
  let perp = 0; for (const w of wh) { const q = C.sub(w.p, ax.c), radial = C.sub(q, C.mul(ax.w, C.dot(q, ax.w))); perp = Math.max(perp, Math.abs(C.dot(w.ideal, radial)) / C.norm(radial)); }
  ok(alongSame && acrossDiff && rear.every((w) => w.err < 1e-12) && perp < 1e-12 && onAxis,
    `Ackermann: turning right, the box car's fixed wheels roll true, every ideal heading is square to its offset from the turn's axis (${perp.toExponential(0)}); front wheels ana and kata of each other need the same angle, wheels right and left of each other don't (${deg(front[0].err).toFixed(1)}° vs ${deg(front.find((w) => w.p[1] === -front[0].p[1]).err).toFixed(1)}° off)`);
}

// 5. the cut: a drum cut through its middle is a disc as wide as the drum; the box car's wheels are all off the centre
//    slice and all four of a diagonal come in at 45°
{
  const two = C.cut(C.carParts(C.makeCar('two', 'drum')), 0).filter((p) => p.look === 'wheel'), pts = two.flatMap((p) => p.pts);
  const sMax = Math.max(...pts.map((p) => p[0] - 1.55).filter((x) => x < 1)), uMax = Math.max(...pts.map((p) => p[2])), tMax = Math.max(...pts.map((p) => Math.abs(p[1])));
  const box0 = new Set(C.cut(C.carParts(C.makeCar('box', 'drum')), 0).filter((p) => p.look === 'wheel').map((p) => p.part)).size;
  const box45 = new Set(C.cut(C.carParts(C.makeCar('box', 'drum')), Math.PI / 4).filter((p) => p.look === 'wheel').map((p) => p.part)).size;
  const octa0 = new Set(C.cut(C.carParts(C.makeCar('octa', 'drum')), 0).filter((p) => p.look === 'wheel').map((p) => p.part)).size;
  ok(Math.abs(sMax - C.RHO) < 0.02 && Math.abs(uMax - 2 * C.RHO) < 1e-9 && Math.abs(tMax - 0.8) < 1e-9 && box0 === 0 && box45 === 4 && octa0 === 4,
    `the slice: a drum through its middle is a wheel ${(2 * C.RHO).toFixed(2)} m tall and ${(2 * tMax).toFixed(1)} m wide; the box car shows ${box0} of its 8 wheels in the centre slice and ${box45} swung 45°; the octa shows ${octa0} of 6 (ana and kata ones out of view)`);
}

// 6. the lessons: the instructor (stick pointed at the next gate in the driver's sky) passes every gate of every lesson,
//    in every car that stands, and the twist lesson ends facing the start twisted a quarter turn
{
  const res = [];
  let all = true, twistDeg = 0;
  for (const L of Object.keys(C.LAYOUTS)) for (const les of C.LESSONS) {
    const car = C.makeCar(L, 'drum'), G = C.gatesOf(les, 3); let i = 0, T = 0;
    while (i < G.length && T < 400) { C.step(car, 0.02, C.pilot(car, G[i])); T += 0.02; if (C.norm(C.sub(car.p, G[i])) < C.PASS_R) i++; }
    if (i < G.length) all = false;
    if (les.twist && L === 'two') twistDeg = deg(C.twist(car));
    if (L === 'two') res.push(`${les.id} ${T.toFixed(0)} s`);
  }
  ok(all && Math.abs(twistDeg - 90) < 8, `the lessons: the instructor drives all ${C.LESSONS.length} in all ${Object.keys(C.LAYOUTS).length} cars (two drums: ${res.join(', ')}); the twist lesson ends twisted ${twistDeg.toFixed(0)}°, a quarter turn as the page says`);
}

console.log(`${fails ? '✗' : '✓'} drivers ed: ${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
