// CORE⁴'s selftest: each claim CORE4.md makes about a city on a 3D ground, checked by counting, and the native city
// checked against the plan it is supposed to follow.
import * as Y from '../js/fly.js';
import * as P from '../js/core4.js';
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
  const lo = P.grow(t, Y.CITY4, { mu: 0.5 }), hi = t.grown, one = P.grow(t, Y.CITY4, { rounds: 1 });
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
// 5. the burgage cycle: the dearer the land the later its building and the newer its style; villages and villas
//    hold out on cheap land; no building passes its style's height
{
  const L = [...t.lots.values()].filter(Boolean), mean = (xs, f) => xs.reduce((s, x) => s + f(x), 0) / xs.length;
  const byStyle = (s) => L.filter((b) => b.name === s);
  const vG = mean(byStyle('glass'), (b) => b.value), vM = mean(byStyle('modern'), (b) => b.value), vH = mean(byStyle('haussmann'), (b) => b.value), vV = mean(byStyle('villa'), (b) => b.value);
  const caps = { village: 3, villa: 3, medieval: 5, georgian: 5, haussmann: 8, modern: 26, glass: 26 };
  const capped = L.every((b) => b.storeys <= caps[b.name]);
  const free = L.filter((b) => b.name !== 'medieval'), dear = free.filter((b) => b.value > 0.45), cheap = free.filter((b) => b.value < 0.15), old = byStyle('medieval');
  ok(vG > vM && vM > vH && vH > vV && capped && mean(dear, (b) => b.built) > mean(cheap, (b) => b.built) + 40 && old.length > 100 && mean(old, (b) => b.value) > vH,
    `the burgage cycle: mean land value ${vG.toFixed(2)} under glass, ${vM.toFixed(2)} modern, ${vH.toFixed(2)} haussmann, ${vV.toFixed(2)} villas; outside the listed old town, dear plots (> 0.45) were last built in ${mean(dear, (b) => b.built).toFixed(0)} on average, cheap ones (< 0.15) in ${mean(cheap, (b) => b.built).toFixed(0)}; ${old.length} medieval buildings hold out on land worth ${mean(old, (b) => b.value).toFixed(2)}; every building within its style's height`);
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
