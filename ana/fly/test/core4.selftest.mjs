// CORE⁴'s selftest: each claim CORE4.md makes about a city on a 3D ground, checked by counting, and the native city
// checked against the plan it is supposed to follow.
import * as Y from '../js/fly.js';
import * as P from '../js/core4.js';
import * as T from '../js/traffic.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// 1. Kelvin's cell: in the BCC lattice (all-even or all-odd integer points) the origin's Voronoi cell has 14 faces,
//    8 across the near neighbours and 6 across the far ones, and 24 corners, each shared by 4 cells
{
  const L = []; for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) if ((x & 1) === (y & 1) && (y & 1) === (z & 1) && (x || y || z)) L.push([x, y, z]);
  const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
  // a neighbour is a face if the midpoint is nearer the two of them than any other lattice point
  const faces = L.filter((n) => { const m = n.map((x) => x / 2), d = d2(m, [0, 0, 0]); return L.every((q) => q === n || d2(m, q) > d + 1e-9); });
  const near = faces.filter((n) => d2(n, [0, 0, 0]) === 3).length, far = faces.filter((n) => d2(n, [0, 0, 0]) === 4).length;
  // corners: the permutations of (0, ±½, ±1); count the lattice points (origin included) nearest each
  const corners = []; for (const [i, j, k] of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) for (const s of [0.5, -0.5]) for (const u of [1, -1]) { const v = [0, 0, 0]; v[j] = s; v[k] = u; corners.push(v); }
  const share = corners.map((v) => { const all = [[0, 0, 0], ...L], dm = Math.min(...all.map((q) => d2(v, q))); return all.filter((q) => Math.abs(d2(v, q) - dm) < 1e-9).length; });
  const own = corners.every((v) => d2(v, [0, 0, 0]) <= Math.min(...L.map((q) => d2(v, q))) + 1e-9);
  const Km = 1 + corners.length / share[0], Kt = 1 + faces.length / 2, Ka = 1 + faces.length;
  ok(faces.length === 14 && near === 8 && far === 6 && corners.length === 24 && own && share.every((s) => s === 4) && P.KELVIN.length === 14,
    `Kelvin's cell: a BCC centre has ${faces.length} neighbours across its faces (${near} hexagons, ${far} squares) and ${corners.length} corners each shared by ${share[0]} cells, so Christaller's three principles give K = ${Km} (market), ${Kt} (transport), ${Ka} (administration), against 3, 4, 7 on a plane`);
  // the transport principle's centres are the BCC lattice at half the spacing: K = 8 exactly, spacing ratio 2
  const half = new Set(); for (const n of faces) half.add(n.map((x) => x / 2).join());
  const isHalfBCC = [...half].every((k) => { const v = k.split(',').map(Number).map((x) => x * 2); return (v[0] & 1) === (v[1] & 1) && (v[1] & 1) === (v[2] & 1); });
  ok(isHalfBCC && Kt === 8, `the transport principle: the midpoints of every road to a neighbour lie on the same lattice at half the spacing (all ${half.size}), 8 centres for each one above, spacing ratio 8^⅓ = 2`);
}
// 2. a grid is a worse detour in 3D: |x| + |y| + |z| over the straight line averages 3/2 over all directions, against
//    4/π in the plane; the worst case is √3 against √2
{
  let s3 = 0, s2 = 0, w3 = 0; const n = 200000;
  for (let i = 0; i < n; i++) {
    const z = 2 * rnd() - 1, a = 2 * Math.PI * rnd(), q = Math.sqrt(1 - z * z), v = [q * Math.cos(a), q * Math.sin(a), z];
    const l1 = Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]); s3 += l1; w3 = Math.max(w3, l1);
    const b = 2 * Math.PI * rnd(); s2 += Math.abs(Math.cos(b)) + Math.abs(Math.sin(b));
  }
  ok(Math.abs(s3 / n - 1.5) < 0.005 && Math.abs(s2 / n - 4 / Math.PI) < 0.005 && w3 < Math.sqrt(3) + 1e-12 && w3 > 1.72, `a grid's detour: ${(s3 / n).toFixed(3)} on average in 3D (3/2), ${(s2 / n).toFixed(3)} in 2D (4/π); at worst √3 = 1.732 against √2. A 3D grid needs its diagonals more`);
}
// 2b. one model in 2D and 3D: N people on a square or cubic lattice, gravity demand, the same growth. The mean trip
//     grows as N^(1/D); the 3D network detours more and concentrates more; the arterials grow sublinearly in both
{
  const sizes = [500, 1000, 2000, 4000], run = (D) => sizes.map((N) => P.lattice(D, N));
  const a = run(2), b = run(3), ex = (rs, f) => P.slope(rs.map((r) => r.N), rs.map(f));
  const t2 = ex(a, (r) => r.trip), t3 = ex(b, (r) => r.trip), r2 = ex(a, (r) => r.arterial), r3 = ex(b, (r) => r.arterial);
  const d2 = a[a.length - 1].detour, d3 = b[b.length - 1].detour, c2 = a[a.length - 1].top5, c3 = b[b.length - 1].top5;
  ok(Math.abs(t2 - 1 / 2) < 0.07 && Math.abs(t3 - 1 / 3) < 0.05 && d3 > d2 && c3 > c2 && r2 < 0.8 && r3 < 0.8,
    `one model, two dimensions (N = ${sizes.join(', ')}): the mean trip grows as N^${t2.toFixed(2)} in 2D and N^${t3.toFixed(2)} in 3D (1/2 and 1/3); at N ≈ 4000 the grown network detours ${d2.toFixed(2)}× in 2D and ${d3.toFixed(2)}× in 3D, and its busiest 5% of roads carry ${Math.round(100 * c2)}% and ${Math.round(100 * c3)}% of the flux; the roads carrying 70% of the vehicle-distance grow as N^${r2.toFixed(2)} and N^${r3.toFixed(2)}`);
}
// 3. the city's districts are the core and its 14 neighbours, and land value peaks at each centre
const wd = Y.buildWorld(1, { cities: 1, cars: 0 }), t = wd.cities[0], D = t.D;
{
  const order = [0, 0, 0]; D.forEach((A) => order[A.order]++);
  const r1 = D.filter((A) => A.order === 1).map((A) => Math.hypot(...A.s)), r2 = D.filter((A) => A.order === 2).map((A) => Math.hypot(...A.s));
  const peaks = D.every((A) => { const v = P.prior(D, A.s); return [[8, 0, 0], [0, 8, 0], [0, 0, 8], [-8, 0, 0], [0, -8, 0], [0, 0, -8]].every((d) => P.prior(D, A.s.map((x, i) => x + d[i])) < v); });
  const vc = P.prior(D, [0, 0, 0]), v1 = Math.max(...D.filter((A) => A.order === 1).map((A) => P.prior(D, A.s)));
  ok(order[0] === 1 && order[1] === 8 && order[2] === 6 && Math.max(...r1) < Math.min(...r2) + 30 && peaks && vc > v1,
    `the districts: the core, 8 near centres ${Math.min(...r1).toFixed(0)}–${Math.max(...r1).toFixed(0)} m out and 6 far ones ${Math.min(...r2).toFixed(0)}–${Math.max(...r2).toFixed(0)} m; land value peaks at every centre, highest at the core (${vc.toFixed(2)} against ${v1.toFixed(2)})`);
}
// 4. the arterials are grown: with μ > 1 Physarum concentrates the flux (μ < 1 spreads it), and the high streets
//    form one network reaching from the core to most of the near centres
{
  // on the bare lattice (no avenues), so the dial is measured alone
  const lo = P.grow(t, Y.CITY4, { mu: 0.5 }), hi = P.grow(t, Y.CITY4), one = P.grow(t, Y.CITY4, { rounds: 1 });
  // the share of all flux carried by the busiest 5% of roads
  const top = (g) => { const f = g.net.edges.map((e, i) => i).filter((i) => g.roadOf[i] === i).map((i) => g.flux[i]).sort((a, b) => b - a); return f.slice(0, Math.round(f.length * 0.05)).reduce((a, b) => a + b, 0) / f.reduce((a, b) => a + b, 0); };
  const gl = top(lo), gh = top(hi), g1 = top(one);
  // the high streets' component holding the core
  const E = hi.net.edges, max = Math.max(...hi.flux), art = (i) => hi.flux[hi.roadOf[i]] / max >= hi.cut;
  const core = hi.net.nodes.reduce((b, n, i) => (Math.hypot(...n.p) < Math.hypot(...hi.net.nodes[b].p) ? i : b), 0);
  const seen = new Set([core]), stack = [core];
  while (stack.length) { const u = stack.pop(); for (const ei of hi.net.nodes[u].out) if (art(ei) && !seen.has(E[ei].to)) { seen.add(E[ei].to); stack.push(E[ei].to); } }
  const reach = D.filter((A) => A.order === 1).filter((A) => [...seen].some((i) => Math.hypot(...hi.net.nodes[i].p.map((x, j) => x - A.s[j])) < 45)).length;
  ok(gh > 2 * g1 && gh > gl + 0.05 && reach >= 5, `grown arterials: the busiest 5% of roads carry ${Math.round(100 * g1)}% of the flux before the roads adapt, ${Math.round(100 * gh)}% once grown (μ = ${P.PLAN.mu}), ${Math.round(100 * gl)}% if growth is sublinear (μ = 0.5, parallel streets kept); the high streets from the core reach ${reach} of the 8 near centres`);
}
// 4b. avenues are planned, not grown: offered every body diagonal (to be cleared first, so at half conductance), or
//     even free, Physarum keeps to the lattice it has already reinforced; the planner's avenues (the core's 8
//     diagonals to the near centres, theirs back, and a tie across each border) are then the busiest roads it has
{
  const offer = (unbuilt) => { const u0 = P.PLAN.unbuilt; P.PLAN.unbuilt = unbuilt; const a = P.avenues(t, Y.CITY4); P.PLAN.unbuilt = u0; return a; };
  const half = offer(0.5), free = offer(1);
  const g = t.grown, E = g.net.edges, roads = [];
  E.forEach((e, i) => { if (g.roadOf[i] === i) roads.push({ f: g.flux[i], av: !!e.diag }); });
  const tot = roads.reduce((a, r) => a + r.f, 0), avF = roads.filter((r) => r.av).reduce((a, r) => a + r.f, 0), avN = roads.filter((r) => r.av).length;
  // the trips: mean route length over straight distance between crossings, with and without the avenues
  const detour = (net) => {
    const lit = net.nodes.map((n, i) => i).filter((i) => !net.nodes[i].free); let sum = 0, n = 0; let sd = 5;
    const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let s = 0; s < 40; s++) {
      const o = lit[Math.floor(r() * lit.length)], dist = new Float64Array(net.nodes.length).fill(Infinity); dist[o] = 0; const h = [[0, o]];
      while (h.length) { h.sort((a, b) => b[0] - a[0]); const [d, u] = h.pop(); if (d > dist[u]) continue; for (const ei of net.nodes[u].out) { const e = net.edges[ei], nd = d + e.len; if (nd < dist[e.to]) { dist[e.to] = nd; h.push([nd, e.to]); } } }
      for (let j = 0; j < 30; j++) { const q = lit[Math.floor(r() * lit.length)], st = Math.hypot(...net.nodes[q].p.map((x, i) => x - net.nodes[o].p[i])); if (st > 60 && isFinite(dist[q])) { sum += dist[q] / st; n++; } }
    }
    return sum / n;
  };
  const core = (net) => { // from the core's square to the near centres' squares
    let sum = 0, n = 0; const near = (p) => net.nodes.reduce((b, nd, i) => (!nd.free && Math.hypot(...nd.p.map((x, j) => x - p[j])) < Math.hypot(...net.nodes[b].p.map((x, j) => x - p[j])) ? i : b), 0);
    const o = near([0, 0, 0]), dist = new Float64Array(net.nodes.length).fill(Infinity); dist[o] = 0; const h = [[0, o]];
    while (h.length) { h.sort((a, b) => b[0] - a[0]); const [d, u] = h.pop(); if (d > dist[u]) continue; for (const ei of net.nodes[u].out) { const e = net.edges[ei], nd = d + e.len; if (nd < dist[e.to]) { dist[e.to] = nd; h.push([nd, e.to]); } } }
    for (const A of D) if (A.order === 1) { const q = near(A.s); sum += dist[q] / Math.hypot(...net.nodes[q].p.map((x, j) => x - net.nodes[o].p[j])); n++; }
    return sum / n;
  };
  const bare = T.network(t, Y.CITY4), built = T.network(t, Y.CITY4, undefined, { diagonals: t.plan.keys, ties: t.plan.ties });
  const d0 = detour(bare), d1 = detour(built), c0 = core(bare), c1 = core(built);
  ok(half.lines.length === 0 && free.lines.length === 0 && avF / tot > 10 * (avN / roads.length) && c1 < c0 - 0.15,
    `avenues are planned, not grown: offered all ${half.offered} body diagonals at half conductance, growth takes ${half.chosen}, and even free ${free.chosen}, never ${P.PLAN.avenue} in a line. The planner's ${avN} avenues are ${(100 * avN / roads.length).toFixed(1)}% of the roads and carry ${Math.round(100 * avF / tot)}% of the grown flux; the core to the near centres goes from ${c0.toFixed(2)}× the straight line to ${c1.toFixed(2)}× (any two crossings: ${d0.toFixed(2)}× → ${d1.toFixed(2)}×)`);
}
// 5. the burgage cycle: the dearer the land the later its building and the newer its style; villages and villas
//    hold out on cheap land; no building passes its style's height
{
  const L = [...t.lots.values()].filter(Boolean), mean = (xs, f) => xs.reduce((s, x) => s + f(x), 0) / xs.length;
  const byStyle = (s) => L.filter((b) => b.name === s);
  const vG = mean(byStyle('glass'), (b) => b.value), vM = mean(byStyle('modern'), (b) => b.value), vH = mean(byStyle('haussmann'), (b) => b.value), vV = mean(byStyle('villa'), (b) => b.value);
  const caps = { village: 3, villa: 3, medieval: 5, georgian: 5, haussmann: 8, modern: 26, glass: 26, civic: 12 };
  const capped = L.every((b) => b.storeys <= caps[b.name]);
  const free = L.filter((b) => b.name !== 'medieval' && b.name !== 'civic'), dear = free.filter((b) => b.value > 0.45), cheap = free.filter((b) => b.value < 0.15), old = byStyle('medieval');
  ok(vG > vM && vM > vH && vH > vV && capped && mean(dear, (b) => b.built) > mean(cheap, (b) => b.built) + 40 && old.length > 100 && mean(old, (b) => b.value) > vH,
    `the burgage cycle: mean land value ${vG.toFixed(2)} under glass, ${vM.toFixed(2)} modern, ${vH.toFixed(2)} haussmann, ${vV.toFixed(2)} villas; outside the listed old town and civic buildings, dear plots (> 0.45) were last built in ${mean(dear, (b) => b.built).toFixed(0)} on average, cheap ones (< 0.15) in ${mean(cheap, (b) => b.built).toFixed(0)}; ${old.length} medieval buildings hold out on land worth ${mean(old, (b) => b.value).toFixed(2)}; every building within its style's height`);
}
// 5b. a square at every centre: open ground in a ball round it, and civic buildings facing it
{
  let open = 0, n = 0, faced = 0;
  for (const A of D) {
    for (let i = 0; i < 300; i++) {
      const z = 2 * rnd() - 1, ang = 2 * Math.PI * rnd(), q = Math.sqrt(1 - z * z), r = A.sq * Math.cbrt(rnd()) * 0.98, p = [A.s[0] + q * Math.cos(ang) * r, A.s[1] + q * Math.sin(ang) * r, A.s[2] + z * r];
      n++; const b = Y.buildingAt(wd, Y.cityPoint(t, p)); if (!b || b.car) open++;
    }
    if ([...t.lots.values()].some((b) => b && b.civic === D.indexOf(A))) faced++;
  }
  const civ = [...t.lots.values()].filter((b) => b && b.name === 'civic');
  ok(open === n && faced >= D.length - 1, `a square at every centre: ${open} of ${n} points inside the ${D.length} squares (${P.PLAN.square.join(', ')} m round by order) are open ground, and ${faced} of them are faced by civic buildings (${civ.length} in all, listed since their town was founded)`);
}
// 6. the fringe belt: where the wall stood the town is held open, a shell of parks round the old town
{
  const B = Y.cityBlocks(t);
  const bands = [[P.PLAN.wall - 16, P.PLAN.wall], [P.PLAN.wall, P.PLAN.wall + P.PLAN.belt], [P.PLAN.wall + P.PLAN.belt, P.PLAN.wall + P.PLAN.belt + 16]].map(([a, b]) => {
    let n = 0, built = 0;
    for (let i = 0; i < 40000; i++) {
      const z = 2 * rnd() - 1, ang = 2 * Math.PI * rnd(), q = Math.sqrt(1 - z * z), r = a + (b - a) * rnd(), p = [q * Math.cos(ang) * r, q * Math.sin(ang) * r, z * r];
      n++; if (Y.buildingAt(wd, Y.cityPoint(t, p))) built++;
    }
    return built / n;
  });
  ok(bands[1] < 0.5 * bands[0] && bands[1] < 0.5 * bands[2] && B.length > 3000, `the fringe belt: built share ${bands.map((x) => Math.round(100 * x) + '%').join(' → ')} across the old wall at ${P.PLAN.wall} m (inside, the belt, outside)`);
}
// 7. determinism: the same seed, the same plan
{
  const w2 = Y.buildWorld(1, { cities: 1, cars: 0 }), t2 = w2.cities[0], a = Y.cityBlocks(t), b = Y.cityBlocks(t2);
  ok(a.length === b.length && a.every((x, i) => x.h === b[i].h && x.style === b[i].style && x.lo.every((v, j) => v === b[i].lo[j])), `deterministic: built twice from one seed, the ${a.length} buildings agree`);
}
console.log(`${fails ? '✗' : '✓'} core4: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
