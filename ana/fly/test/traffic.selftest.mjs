// Traffic's selftest: the road lattice of FLY's native city, and the deterministic traffic on it.
import * as Y from '../js/fly.js';
import * as T from '../js/traffic.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };
const wd = Y.buildWorld(1), city = wd.cities.find((t) => t.kind === 'native'), net = city.net, tr = city.traffic;
const P4 = (p) => { const q = city.C.map((x, i) => x + (p[0] * city.e[0][i] + p[1] * city.e[1][i] + p[2] * city.e[2][i]) / Y.R0), l = Math.hypot(...q); return q.map((x) => x / l); };
const noCars = { ...wd, cities: wd.cities.map((t) => ({ ...t, traffic: null })) };
const onStreet = (p) => !Y.buildingAt(noCars, P4(p));

// the lattice: every road in the open (a street sheet's line), three axes, six ways out
{
  let bad = 0, samples = 0;
  for (const e of net.edges) { if (e.dir < 0) continue; const a = net.nodes[e.from].p; for (const f of [0, 0.25, 0.5, 0.75, 1]) { samples++; if (!onStreet(a.map((x, j) => x + e.e[j] * e.len * f))) bad++; } }
  const lit = net.nodes.filter((n) => !n.free), six = lit.filter((n) => n.out.filter((o) => net.edges[o].ax >= 0 && net.edges[o].ax < 3).length === 6).length, axes = new Set(net.edges.filter((e) => e.ax >= 0 && e.ax < 3).map((e) => e.ax)), av = net.edges.filter((e) => e.ax === 3).length / 2;
  ok(bad === 0 && axes.size === 3 && six > lit.length * 0.3, `the roads are the lines where street sheets cross: ${lit.length} crossings, ${net.edges.length / 2} roads on 3 axes (${net.links} of them links across border sheets) and ${av} avenues (CORE⁴'s diagonals and their ties), all ${samples} points sampled along them in the open; ${six} crossings have all six ways out`);
  // the links make one city: from any crossing you can drive to any other (strongly connected, on lanes)
  const reach = (start, fwd) => { const seen = new Set([start]), st = [start]; while (st.length) { const n = st.pop(); for (const e of net.edges) { const [a, b] = fwd ? [e.from, e.to] : [e.to, e.from]; if (a === n && !seen.has(b)) { seen.add(b); st.push(b); } } } return seen; };
  const f = reach(0, true), b = reach(0, false), both = [...f].filter((n) => b.has(n)).length, dist = new Set(net.nodes.map((n) => n.k));
  ok(both / net.nodes.length > 0.97 && net.links >= dist.size - 1, `one city: ${net.links} links join its ${dist.size} districts; ${both} of ${net.nodes.length} crossings reach each other both ways`);
}
// run five minutes, watching everything
const before = tr.cars.map((c) => ({ e: c.e, s: c.s })), passed = new Array(tr.cars.length).fill(0), lastE = tr.cars.map((c) => c.e);
let overlap = 0, offRoad = 0, clash = 0, crossLastMinute = 0, checks = 0, tSim = performance.now();
for (let k = 0; k < 3000; k++) {
  T.step(tr, 0.1);
  tr.cars.forEach((c, i) => { if (c.e !== lastE[i]) { passed[i]++; lastE[i] = c.e; if (k >= 2400) crossLastMinute++; } });
  if (k % 10 === 0) {
    for (const e of net.edges) for (let i = 1; i < e.cars.length; i++) if (e.cars[i - 1].s - e.cars[i].s < T.CAR.length - 1e-6) overlap++;
    if (k % 50 === 0) for (const c of tr.cars) { checks++; if (!onStreet(c.p)) offRoad++; }
    // inside a crossing (within 3 m of its centre), two cars that came in on different axes at once (a car turning
    // out counts by the axis it came in on: its turn is part of that axis's green)
    const near = new Map();
    for (const c of tr.cars) { const e = net.edges[c.e]; let n = -1, ax = e.ax; if (c.s < 3) { n = e.from; ax = c.inAx ?? e.ax; } else if (e.len - c.s < 3) n = e.to; if (n < 0 || net.nodes[n].free) continue; const s = near.get(n) || new Set(); s.add(ax); near.set(n, s); }
    for (const s of near.values()) if (s.size > 1) clash++;
  }
}
tSim = performance.now() - tSim;
const moved = passed.filter((x) => x > 0).length;
ok(overlap === 0, `no car ever inside the one ahead: checked every second for 5 minutes, ${tr.cars.length} cars`);
ok(offRoad === 0, `every car always on a road: ${checks} positions, none inside a building or a plot`);
ok(clash === 0, `the lights hold: no two cars that came in on different axes inside a crossing at once (300 checks of ${net.nodes.filter((n) => !n.free).length} crossings; the border crossings have none)`);
ok(moved > tr.cars.length * 0.97 && crossLastMinute > tr.cars.length, `no gridlock: ${moved} of ${tr.cars.length} cars got through at least one crossing, and ${crossLastMinute} crossings were made in the fifth minute; 5 minutes simulated in ${Math.round(tSim)} ms`);
// three-phase lights: each axis green 9 s of every 33, never two at once
{
  const n = net.nodes[0]; let counts = [0, 0, 0], red = 0;
  for (let t = 0; t < 33; t += 0.01) { const g = T.green(n, t); if (g < 0) red++; else counts[g]++; }
  ok(counts.every((c) => Math.abs(c - 900) < 3) && Math.abs(red - 600) < 3, `a crossing's lights: three phases, one axis green at a time (${counts.map((c) => (c / 100).toFixed(1)).join(', ')} s of 33), ${(red / 100).toFixed(1)} s all-red clearance`);
}
// deterministic: the same seed gives the same traffic
{
  const a = Y.buildWorld(1).cities[0].traffic, b = Y.buildWorld(1).cities[0].traffic;
  for (let k = 0; k < 600; k++) { T.step(a, 0.1); T.step(b, 0.1); }
  const same = a.cars.every((c, i) => c.e === b.cars[i].e && c.s === b.cars[i].s);
  ok(same, 'deterministic: two cities from one seed have every car in the same place after a minute');
}
// FLY sees them: a car's centre is a car to buildingAt, a point beside it on its road is not
{
  let hit = 0, miss = 0, tried = 0;
  for (const c of tr.cars.slice(0, 200)) {
    tried++; const b = Y.buildingAt(wd, P4(c.p)); if (b && b.car === c && b.top - b.base === T.CAR.height) hit++;
    const e = net.edges[c.e], side = net.D[e.k].R[(e.ax + 2) % 3], q = c.p.map((x, j) => x + side[j] * 3); const b2 = Y.buildingAt(wd, P4(q)); if (!b2 || b2.car !== c) miss++;
  }
  ok(hit === tried && miss === tried, `FLY sees the cars: each car's centre is that car to buildingAt (${hit}/${tried}), 1.5 m tall; 3 m to its side is not (${miss}/${tried})`);
}
// routes: the shortest way between two crossings, each step an exit of the last; an autopilot car follows it there
{
  const w2 = Y.buildWorld(1), t2 = w2.cities[0], tr2 = t2.traffic, n2 = t2.net, me = tr2.cars[0];
  T.drive(tr2, me, 'auto');
  let goal = -1, far = 0; for (let i = 0; i < n2.nodes.length; i++) { const d = Math.hypot(...n2.nodes[i].p.map((x, j) => x - me.p[j])); if (!n2.nodes[i].free && d > far && n2.nodes[i].k !== n2.edges[me.e].k) { far = d; goal = i; } }
  const r = T.route(n2, me.e, goal), chain = r && r.every((x, i) => T.exits(n2, i ? r[i - 1] : me.e).includes(x)) && n2.edges[r[r.length - 1]].to === goal;
  me.plan = r; T.rechoose(tr2, me); let arrived = -1;
  me.arrive = (_, c) => { if (arrived < 0 && n2.edges[c.prev].to === goal) arrived = tr2.t; };
  for (let k = 0; k < 6000 && arrived < 0; k++) T.step(tr2, 0.1);
  const len = r.reduce((a, x) => a + n2.edges[x].len, 0);
  ok(chain && arrived > 0, `a route: ${r.length} roads, ${Math.round(len)} m, to the crossing farthest away in another district (${Math.round(far)} m off); on autopilot, through the lights, it arrives in ${Math.round(arrived)} s`);
  // by hand: full throttle, lights ignored, still never inside the car ahead; reds counted
  const hand = tr2.cars[1]; T.drive(tr2, hand, 'hand'); hand.ctl.throttle = 1; let over = 0, top = 0;
  for (let k = 0; k < 1200; k++) { T.step(tr2, 0.1); top = Math.max(top, hand.v); for (const e of n2.edges) for (let i = 1; i < e.cars.length; i++) if (e.cars[i - 1].s - e.cars[i].s < T.CAR.length - 1e-6) over++; }
  ok(over === 0 && top <= T.HAND.top && top > 10, `by hand: two minutes at full throttle, top speed ${top.toFixed(1)} m/s (limit ${T.HAND.top}), ${hand.reds || 0} red lights run, and still never inside the car ahead`);
}
// the drivers follow the high streets: exits are chosen by CORE⁴'s grown weight, so cars spend more of their time on
// the heavy roads than uniform choice puts there, with no more of them standing
{
  const run = (flat) => {
    const w2 = Y.buildWorld(1, { cities: 1, cars: 600 }), t2 = w2.cities[0], E = t2.net.edges;
    E.forEach((e) => { e.heavy = e.w >= 2; if (flat) e.w = 1; });
    const tr2 = flat ? T.traffic(t2.net, 600, 1) : t2.traffic;
    let heavy = 0, n = 0, stopped = 0;
    for (let k = 0; k < 1200; k++) { T.step(tr2, 0.1); if (k % 10 === 0) for (const c of tr2.cars) { n++; if (E[c.e].heavy) heavy++; if (c.v < 0.1) stopped++; } }
    let hl = 0, l = 0; E.forEach((e) => { l += e.len; if (e.heavy) hl += e.len; });
    return { share: heavy / n, stopped: stopped / n, len: hl / l };
  };
  const a = run(false), b = run(true);
  ok(a.share > b.share + 0.08 && a.stopped < b.stopped + 0.05, `drivers follow the high streets: the roads CORE⁴ grew heaviest are ${Math.round(100 * a.len)}% of the length and hold ${Math.round(100 * a.share)}% of the cars' time (${Math.round(100 * b.share)}% if exits were chosen evenly), with ${Math.round(100 * a.stopped)}% of cars standing at any moment (${Math.round(100 * b.stopped)}% evenly)`);
}
console.log(`${fails ? '✗' : '✓'} traffic: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
