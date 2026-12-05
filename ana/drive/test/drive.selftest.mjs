// DRIVE's selftest: the slice it draws is the city FLY says is there, exactly; the driven car's view is smooth and
// square through every turn; the turns are where the page says they are.
import * as Y from '../../fly/js/fly.js';
import * as T from '../../fly/js/traffic.js';
import * as S from '../js/scene.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const wd = Y.buildWorld(1, { cities: 1, cars: 600 }), t = wd.cities[0], tr = t.traffic, net = t.net;
const city = S.prepare(t, Y.cityBlocks(t));
const noCars = { ...wd, cities: wd.cities.map((c) => ({ ...c, traffic: null })) };
const me = tr.cars[0]; T.drive(tr, me, 'auto');

// 1. the buildings: in several slices (straight, swung, in a turn), a point is inside a cut polygon exactly when FLY's
//    buildingAt finds a building there, and the polygon's height is that building's
{
  let n = 0, agree = 0, hOk = 0, hN = 0, slices = 0, cut = 0;
  for (let k = 0; k < 6; k++) {
    for (let j = 0; j < 40; j++) T.step(tr, 0.1);
    const v = S.carView(tr, me, [0, 0.4, Math.PI / 4, -0.9, 1.3, 0.2][k]), pl = S.plane(v.p, v.frame[0], v.frame[1]), secs = S.sections(city, pl);
    slices++; cut += secs.length;
    for (let i = 0; i < 5000; i++) {
      const x = (rnd() * 2 - 1) * 330, y = (rnd() * 2 - 1) * 330, s = S.inside(secs, x, y), b = Y.buildingAt(noCars, S.point4(t, pl, x, y));
      n++; if (!!s === !!b) agree++;
      if (s && b) { hN++; if (Math.abs(s.h - (b.top - b.base)) < 1e-9) hOk++; }
    }
  }
  ok(agree / n > 0.999 && hOk === hN, `the buildings are cut exactly: in ${slices} slices (${cut} buildings cut), ${agree} of ${n} random points agree with FLY's buildingAt about whether a building stands there (the rest where three districts meet), and every height matches (${hOk}/${hN})`);
}
// 2. where a point lands: `world` (the shader's twin) is cityPoint, seen in the slice's basis
{
  const v = S.carView(tr, me, 0.3), pl = S.plane(v.p, v.frame[0], v.frame[1]), B = S.basis4(t, pl); let err = 0;
  for (let i = 0; i < 500; i++) {
    const x = (rnd() * 2 - 1) * 900, y = (rnd() * 2 - 1) * 900, w = S.world(pl, x, y, 0), l = Math.hypot(...w), P = S.point4(t, pl, x, y);
    const q = [0, 1, 2, 3].map((m) => (w[0] * B.F4[m] + w[1] * B.g4[m] + w[2] * B.R4[m]) / l); err = Math.max(err, Math.hypot(...q.map((a, m) => a - P[m])));
  }
  const orth = Math.max(...[[B.F4, B.R4], [B.F4, B.g4], [B.R4, B.g4]].map(([a, b]) => Math.abs(a.reduce((s, x, i) => s + x * b[i], 0))));
  ok(err < 1e-12 && orth < 1e-12, `the view is the slice: 500 points out to 900 m land where FLY's cityPoint puts them, seen in the slice's orthonormal basis (error ${err.toExponential(1)})`);
}
// 3. the cars: a point in the plane is inside a car's cut body exactly when the traffic's carAt says so
{
  const v = S.carView(tr, me, 0.5), pl = S.plane(v.p, v.frame[0], v.frame[1]), cs = S.carSections(tr, pl);
  let n = 0, agree = 0;
  for (const c of cs) {
    const body = c.parts.find((p) => p.part === 'body'); if (!body) continue;
    const [cx, cy] = S.toPlane(pl, c.car.p);
    for (let i = 0; i < 200; i++) {
      const x = cx + (rnd() * 2 - 1) * 4, y = cy + (rnd() * 2 - 1) * 4, inB = !!S.inside([{ poly: body.poly }], x, y), hit = T.carAt(tr, ...S.fromPlane(pl, x, y));
      n++; if (inB === !!(hit && hit.car === c.car)) agree++;
    }
  }
  ok(n > 0 && agree === n, `the cars are cut exactly: ${cs.length} cars in a swung slice, ${agree}/${n} points round them agree with the traffic's carAt`);
}
// 4. the driven car's view through a long autopilot drive: square, smooth, and the plane always through the car
{
  const w2 = Y.buildWorld(1, { cities: 1, cars: 600 }), t2 = w2.cities[0], tr2 = t2.traffic, n2 = t2.net, c = tr2.cars[0];
  T.drive(tr2, c, 'auto');
  const far = n2.nodes.reduce((b, n, i) => (!n.free && Math.hypot(...n.p.map((x, j) => x - c.p[j])) > Math.hypot(...n2.nodes[b].p.map((x, j) => x - c.p[j])) ? i : b), 0);
  c.plan = T.route(n2, c.e, far); T.rechoose(tr2, c);
  let worstOrth = 0, worstTurn = 0, worstArc = 0, tightest = Infinity, hairpins = new Set(), worstJump = 0, turns = 0, ana = 0, last = null, lastE = c.e, steps = 0;
  for (let k = 0; k < 4000; k++) {
    T.step(tr2, 0.05); steps++;
    const v = S.carView(tr2, c, 0), [F, R, A] = v.frame;
    const m = [[F, F, 1], [R, R, 1], [A, A, 1], [F, R, 0], [F, A, 0], [R, A, 0]].reduce((x, [a, b, e]) => Math.max(x, Math.abs(dot(a, b) - e)), 0);
    const hand = dot([F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]], A);
    worstOrth = Math.max(worstOrth, m, Math.abs(hand - 1));
    if (last) { const moved = Math.hypot(...v.p.map((x, j) => x - last.p[j])), along = Math.hypot(...v.cl.map((x, j) => x - last.cl[j])); if (along > 0.05) { const rate = Math.acos(Math.min(1, dot(F, last.frame[0]))) / along; if (v.radius) { worstArc = Math.max(worstArc, rate * v.radius); if (v.angle > 1.75) { hairpins.add(c.e); tightest = Math.min(tightest, v.radius); } } if (!v.angle || v.angle < 1.75) worstTurn = Math.max(worstTurn, rate); } worstJump = Math.max(worstJump, moved - c.v * 0.05 * 1.6); }
    if (c.e !== lastE) { const a = n2.edges[lastE], b = n2.edges[c.e]; if (dot(a.e, b.e) < 0.99) { turns++; if (Math.abs(dot(b.e, last.frame[2])) > 0.3) ana++; } lastE = c.e; }
    last = v;
  }
  ok(worstOrth < 1e-9 && worstJump < 0.05 && worstTurn < 0.25 && worstArc < 1.2 && turns > 2, `the view through ${steps * 0.05} s of autopilot and ${turns} turns (${ana} of them partly ana or kata): forward, right and ana stay square (${worstOrth.toExponential(1)}), the car never jumps, and the view turns with each turn's arc (within ${Math.round(100 * (worstArc - 1))}% of its curvature: the whole frame turns, not only forward): at most ${worstTurn.toFixed(3)} rad a metre of road up to a right angle (a curve ${(1 / worstTurn).toFixed(1)} m round)${hairpins.size ? `, and ${hairpins.size} hairpin${hairpins.size > 1 ? 's' : ''} where a border link doubles back, ${tightest.toFixed(1)} m round` : ''}`);
}
// 5. the turns: at a crossing with all six ways, straight on the slice through the road and its lanes' diagonal
//    holds none of the four turns (each half across, half ana or kata); swung 45°, two of them lie in it
{
  const e = net.edges.find((x) => x.ax >= 0 && T.exits(net, net.edges.indexOf(x)).length === 5), ei = net.edges.indexOf(e);
  const comps = (swing) => T.exits(net, ei).map((x) => { const d = net.edges[x].e, [F, R, A] = S.frameOf(e, swing); return [dot(d, F), dot(d, R), dot(d, A)]; }).filter((c) => c[0] < 0.9);
  const a = comps(0), b = comps(Math.PI / 4);
  const diag = a.every((c) => Math.abs(Math.abs(c[1]) - Math.SQRT1_2) < 1e-9 && Math.abs(Math.abs(c[2]) - Math.SQRT1_2) < 1e-9);
  const inSlice = b.filter((c) => Math.abs(c[2]) < 1e-9).length, out = b.filter((c) => Math.abs(Math.abs(c[2]) - 1) < 1e-9).length;
  ok(a.length === 4 && diag && inSlice === 2 && out === 2, `the turns: straight on, all four are half right or left and half ana or kata (|r| = |a| = 1/√2); swung 45°, ${inSlice} lie in the slice and ${out} are straight ana or kata`);
}
// 6. both lanes in view: on the default slice the oncoming lane's cars are cut whole
{
  const v = S.carView(tr, me, 0), pl = S.plane(v.p, v.frame[0], v.frame[1]);
  const e = net.edges[me.e], back = net.edges.find((x) => x.from === e.to && x.to === e.from);
  const off = Math.abs(dot(back.o, pl.A) - dot(e.o, pl.A));
  ok(off < 1e-12, `both lanes in view: on the default slice the oncoming lane lies in it (${off.toExponential(1)} m out of it), so oncoming cars are cut through their middles`);
}
// 7. the ground: the city's plateau is level under the slice, and the land beyond is fly.js's
{
  const v = S.carView(tr, me, 0), pl = S.plane(v.p, v.frame[0], v.frame[1]), [cx, cy] = S.toPlane(pl, v.p), ter = S.terrain(wd, t, pl, cx, cy);
  let lvl = 0, nIn = 0, err = 0;
  for (let i = 0; i < ter.pos.length / 4; i++) {
    const x = ter.pos[i * 4], y = ter.pos[i * 4 + 1], h = ter.pos[i * 4 + 2], r = Math.hypot(...S.fromPlane(pl, x, y));
    if (r < Y.CITY4.radius) { nIn++; lvl = Math.max(lvl, Math.abs(h - t.base)); }
    if (i % 37 === 0) { const g = Y.ground(wd, S.point4(t, pl, x, y), false); err = Math.max(err, Math.abs(Math.max(g.land, wd.sea) - h)); }
  }
  ok(nIn > 100 && lvl < 2e-5 && err < 1e-3, `the ground: ${nIn} vertices under the city all at its plateau (within ${lvl.toExponential(1)} m, a float32 at 108 m), and the land round it is fly.js's to ${err.toExponential(1)} m`);
}
console.log(`${fails ? '✗' : '✓'} drive: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
