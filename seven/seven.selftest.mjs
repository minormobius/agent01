// seven/seven.selftest.mjs: every number the page states, recomputed by the modules the page runs.
//   node seven/seven.selftest.mjs
import * as L from './lattice.js';
import * as F from './fold.js';
import * as D from './data.js';
import * as K from './knot.js';
import { GROWN, GROWN_LAYERS } from './grown.js';
import { CIRCLE } from './circle/data.js';
import { CIRCLE as CIRCLE_D4 } from './circle/data-d4.js';
import { makeSheet } from './circle/sheet.js';
import { makeStair } from './stair.js';

let pass = 0, fail = 0;
const ok = (cond, what) => { if (cond) pass++; else { fail++; console.log('  FAIL ' + what); } };
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), `${what}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
const section = (s) => console.log('· ' + s);
const clean = (a) => a.notEquilateral === 0 && a.edgesOverfull === 0 && a.wrongVertices === 0;

section('how fast the sheet grows, and how much room a lattice has');
{
  const rings = L.ringSizes(10), fib = [0, 1]; while (fib.length < 24) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  eq(rings.slice(0, 7), [1, 7, 21, 56, 147, 385, 1008], 'vertices at each distance');
  for (let r = 1; r <= 10; r++) ok(rings[r] === 7 * fib[2 * r], `ring ${r} is 7·Fib(${2 * r})`);
  eq(L.cumulative(rings).slice(0, 6), [1, 8, 29, 85, 232, 617], 'vertices within each distance');
  const faces = [1, 2, 3, 4, 5].map((n) => L.disk(n).tris.length);
  eq(faces, [7, 35, 112, 315, 847], 'triangles in the sheet of n layers');
  for (let n = 1; n <= 5; n++) { const d = L.disk(n); ok(d.V === L.cumulative(rings)[n], `disk(${n}) has the counted vertices`); }
  eq(L.latticeBall(3, 6), [1, 13, 55, 147, 309, 561, 923], 'FCC points within n steps');
  eq(L.latticeBall(4, 6), [1, 25, 169, 625, 1681, 3721, 7225], 'D4 points within n steps');
  // where the sheet outgrows the lattice
  const need = L.cumulative(rings), first = (dim) => { const b = L.latticeBall(dim, 10); for (let n = 0; n <= 10; n++) if (need[n] > b[n]) return n; };
  eq(first(3), 5, 'FCC: the sheet no longer fits at distance');
  eq(first(4), 10, 'D4: the sheet no longer fits at distance');
  eq(L.neighbours(3).length, 12, 'FCC neighbours'); eq(L.neighbours(4).length, 24, 'D4 neighbours');
}

section('the stars a lattice allows');
{
  const s3 = L.stars(3), census = {}; for (const r of s3) { const k = L.starShape(r); census[k] = (census[k] || 0) + 1; }
  eq(s3.length, 120, 'rings of seven round an FCC point');
  eq(census, { 2424266: 24, 2446644: 24, 2464666: 48, 2466664: 24 }, 'their four shapes');
  const s4 = L.stars(4); eq(s4.length, 37728, 'rings of seven round a D4 point');
  eq(new Set(s4.map(L.starShape)).size, 26, 'their shapes');
  // No finite closed sheet on FCC: push a plane in from far away in a direction no lattice step is
  // perpendicular to. The first vertex it meets has every neighbour on the far side. Only half
  // of the twelve steps point that way, and seven are needed.
  const rand = L.mulberry32(7); let worst3 = 0, min4 = 99;
  for (let i = 0; i < 200; i++) {
    const u3 = [rand() - 0.5, rand() - 0.5, rand() - 0.5], u4 = [...u3, rand() - 0.5];
    worst3 = Math.max(worst3, L.neighbours(3).filter((d) => d[0] * u3[0] + d[1] * u3[1] + d[2] * u3[2] > 0).length);
    min4 = Math.min(min4, L.neighbours(4).filter((d) => d.reduce((s, x, j) => s + x * u4[j], 0) > 0).length);
  }
  eq(worst3, 6, 'FCC steps on one side of a generic plane'); eq(min4, 12, 'D4 steps on one side of a generic hyperplane');
  const u = [1, 0.31, 0.17, 0.05];
  ok(s4.some((r) => r.every((d) => d.reduce((s, x, j) => s + x * u[j], 0) > 0)), 'in D4 a whole star does fit on one side, so the argument stops at three dimensions');
  ok(!s3.some((r) => r.every((d) => d[0] + 0.31 * d[1] + 0.17 * d[2] > 0)), 'in FCC none does');
}

section('the lattice sheet that never rejoins: four layers in 3D, five in 4D');
{
  const s3 = L.layDisk(3, D.FCC_DISK_4, 4), a3 = s3.audit();
  ok(clean(a3), '3D witness is a legal sheet');
  eq([a3.triangles, a3.vertices, a3.finished], [315, 232, 85], '3D witness: triangles, points, finished');
  eq(a3.vertices - a3.edges + a3.triangles, 1, '3D witness is a disk (Euler characteristic)');
  eq(new Set(D.FCC_DISK_4.map(L.key)).size, 232, '3D witness never visits a point twice');
  ok(D.FCC_DISK_4.every((p) => p.reduce((s, x) => s + x, 0) % 2 === 0), '3D witness is on the FCC lattice');
  const s4 = L.layDisk(4, D.D4_DISK_5, 5), a4 = s4.audit();
  ok(clean(a4), '4D witness is a legal sheet');
  eq([a4.triangles, a4.vertices, a4.finished], [847, 617, 232], '4D witness: triangles, points, finished');
  eq(a4.vertices - a4.edges + a4.triangles, 1, '4D witness is a disk');
  eq(new Set(D.D4_DISK_5.map(L.key)).size, 617, '4D witness never visits a point twice');
  ok(D.D4_DISK_5.every((p) => Math.abs(p[3]) <= 1), '4D witness stays in three layers of w');
  ok(D.D4_DISK_5.some((p) => p[3] === 1) && D.D4_DISK_5.some((p) => p[3] === -1), '4D witness uses both sides');
  ok(L.cumulative(L.ringSizes(5))[5] > L.latticeBall(3, 5)[5], 'the fifth layer needs 617 points and FCC has 561 in reach');
}

section('the sheet grown off the lattice');
{
  const N = GROWN_LAYERS, d = L.disk(N), need = L.cumulative(L.ringSizes(N));
  ok(N >= 6, 'the grown sheet is at least six layers deep');
  eq(GROWN.length, need[N], 'one position for every corner of the sheet');
  const a = F.audit({ P: GROWN, T: d.tris });
  eq(a.triangles, d.tris.length, 'grown sheet: triangles');
  eq([a.badLengths, a.edgesOverfull, a.wrongVertices, a.cuts], [0, 0, 0, 0], 'grown sheet: unit edges, no edge shared by three, no bad corner, no collision');
  eq(a.finished, need[N - 1], 'grown sheet: every corner inside the last layer has seven triangles in one ring');
  eq(a.vertices - a.edges + a.triangles, 1, 'grown sheet: one simple piece (Euler number 1)');
  // the same again without the grid audit() uses to find near triangles: every pair, one by one
  const T = d.tris, P = GROWN, cen = T.map((t) => [0, 1, 2].map((i) => (P[t[0]][i] + P[t[1]][i] + P[t[2]][i]) / 3));
  let hits = 0, pairs = 0;
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    if (Math.hypot(cen[i][0] - cen[j][0], cen[i][1] - cen[j][1], cen[i][2] - cen[j][2]) > 1.16) continue;   // two unit triangles this far apart cannot touch
    const common = T[i].filter((v) => T[j].includes(v)), rest = (t) => t.filter((v) => !common.includes(v));
    pairs++;
    if (F.trianglesCollide([...common, ...rest(T[i])].map((v) => P[v]), [...common, ...rest(T[j])].map((v) => P[v]), common.length)) hits++;
  }
  eq(hits, 0, 'grown sheet: no collision, pair against pair');
  ok(pairs > 10 * T.length, 'the pairwise pass really compared near triangles');
  // corners that are not joined by an edge keep their distance
  const joined = new Set(); for (const t of T) for (let i = 0; i < 3; i++) { const x = t[i], y = t[(i + 1) % 3]; joined.add(x < y ? x * 1e6 + y : y * 1e6 + x); }
  let closest = Infinity;
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { if (joined.has(i * 1e6 + j)) continue; const q = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]); if (q < closest) closest = q; }
  ok(closest > 0.05, `grown sheet: corners not joined by an edge stay apart (closest ${closest.toFixed(3)})`);
  // a control: the same test must object when the sheet is spoiled
  const bad = P.map((p) => p.slice()); bad[d.V - 1] = bad[0].map((x, i) => x + (i === 0 ? 0.3 : 0.2));
  const b = F.audit({ P: bad, T: d.tris });
  ok(b.badLengths > 0, 'control: a moved corner is reported as a wrong edge length');
}

section('the lattice sheets that go on forever');
{
  for (const [name, card, census] of [['plain', D.CARD_PLAIN, { 2464666: 24 }], ['mixed', D.CARD_MIXED, { 2446644: 6, 2464666: 18 }]]) {
    const st = new L.Stencil(3, D.CARD_PERIOD, card), a = st.torus.audit();
    ok(st.complete(), `${name} card closes up`);
    eq([a.triangles, a.vertices, a.edges], [56, 24, 84], `${name} card: triangles, vertices, edges`);
    eq(a.vertices - a.edges + a.triangles, -4, `${name} card has genus 3 per period`);
    const c = {}; for (const v of st.torus.verts.values()) { const k = st.torus.shape(v.p); c[k] = (c[k] || 0) + 1; }
    eq(c, census, `${name} card: shapes of its vertices`);
    // unroll a block and audit it from scratch
    const s = new L.Sheet(3); let refused = 0;
    for (const t of st.block(-6, 10)) { if (s.canLay(...t)) s.lay(...t); else refused++; }
    const b = s.audit(); let inner = 0, innerDone = 0;
    for (const v of s.verts.values()) if (v.p.every((x) => x >= -4 && x < 8)) { inner++; if (v.n === 7 && s.ringOf(v.p)) innerDone++; }
    ok(refused === 0 && clean(b), `${name} card unrolls legally`);
    ok(inner > 600 && inner === innerDone, `${name} card: all ${inner} inner vertices of the block have their seven`);
  }
}

section('the surface of icosahedra and tunnels');
{
  const g0 = F.icosaOcta(0); eq(g0.T.length, 56, 'one repeating unit');
  eq([g0.kind.filter((k) => k === 'I').length, g0.kind.filter((k) => k === 'O').length], [32, 24], 'icosahedron and tunnel triangles in it');
  const g1 = F.icosaOcta(1), a1 = F.audit(g1);
  eq([a1.triangles, a1.finished, a1.badLengths, a1.edgesOverfull, a1.wrongVertices, a1.cuts], [1512, 567, 0, 0, 0, 0], '27 units: triangles, finished, bad lengths, crowded edges, wrong vertices, cuts');
  const g2 = F.icosaOcta(2), a2 = F.audit(g2);
  eq([a2.triangles, a2.finished, a2.badLengths, a2.edgesOverfull, a2.wrongVertices, a2.cuts], [7000, 2775, 0, 0, 0, 0], '125 units');
  ok(Math.abs(g1.period[0] - 3.8016394) < 1e-6, 'repeat distance');
  // every vertex with its seven has four icosahedron triangles and three tunnel triangles
  const at = g1.P.map(() => ({ I: 0, O: 0 })); g1.T.forEach((t, i) => t.forEach((v) => at[v][g1.kind[i]]++));
  ok(at.filter((c) => c.I + c.O === 7).every((c) => c.I === 4 && c.O === 3), 'four and three at every finished vertex');
  // the collision test itself
  const A = [[0, 0, 0], [1, 0, 0], [0, 1, 0]];
  ok(F.trianglesCollide(A, [[0.2, 0.2, -1], [0.2, 0.2, 1], [1, 1, 1]]), 'a pierced triangle is caught');
  ok(!F.trianglesCollide(A, [[0.2, 0.2, 1], [0.2, 0.3, 1], [1, 1, 1]]), 'a distant one is not');
  ok(!F.trianglesCollide(A, [[0, 0, 0], [1, 0, 0], [0, 0.5, 0.8]], 2), 'two triangles folded on a shared edge are fine');
  ok(F.trianglesCollide(A, [[0, 0, 0], [1, 0, 0], [0.2, 0.9, 0]], 2), 'folded flat onto each other is a collision');
  ok(F.trianglesCollide(A, [[0, 0, 0], [0.6, 0.6, -1], [0.6, 0.6, 1]], 1), 'a triangle through a neighbour at a shared corner is caught');
  ok(!F.trianglesCollide(A, [[0, 0, 0], [-1, 0, 1], [0, -1, 1]], 1), 'touching at a corner only is fine');
}

section('fold rules: each one ends');
{
  const best = {}; let ended = 0, runs = 0, cuts = 0, gaps = 0;
  for (const rule of ['zigzag', 'twos', 'cup']) {
    best[rule] = [0, 0];
    for (let deg = 10; deg <= 80; deg++) {
      const g = F.grow({ theta: deg * Math.PI / 180, rule, maxTriangles: 3000 }); runs++;
      if (g.end.why !== 'limit') ended++;
      if (g.end.why === 'cut') cuts++; if (g.end.why === 'gap') gaps++;
      if (g.T.length > best[rule][0]) best[rule] = [g.T.length, deg];
      const a = F.audit(g); if (a.badLengths || a.edgesOverfull || a.wrongVertices || a.cuts) { ok(false, `${rule} at ${deg}° built something illegal: ${JSON.stringify(a)}`); }
    }
  }
  eq(ended, runs, 'every rule at every whole angle from 10° to 80° stops');
  eq(best, { zigzag: [82, 59], twos: [57, 41], cup: [47, 15] }, 'the longest run of each rule, and its angle');
  eq([cuts, gaps], [213, 0], 'and every one of them stops because the next triangle would pass through another');
  const d = F.grow({ theta: 62 * Math.PI / 180, rule: 'zigzag', dodge: true, maxTriangles: 3000 });
  eq([d.T.length, d.end.why], [151, 'cut'], 'zigzag at 62° allowed to dodge');
  let dodgeBest = 0, dodgeEnded = 0;
  for (const rule of ['zigzag', 'twos', 'cup']) for (let deg = 10; deg <= 80; deg++) { const g2 = F.grow({ theta: deg * Math.PI / 180, rule, dodge: true, maxTriangles: 3000 }); if (g2.end.why !== 'limit') dodgeEnded++; dodgeBest = Math.max(dodgeBest, g2.T.length); }
  eq([dodgeEnded, dodgeBest], [213, 151], 'with dodging every run still stops, and none gets past 151');
  const g = F.grow({ theta: 59 * Math.PI / 180, rule: 'zigzag' });
  ok(g.end.why === 'cut' && g.end.through >= 0 && g.ghost.length === 3, 'a cut names the triangle and what it runs into');
}

section('the mason');
{
  const hermit = [], explorer = [];
  for (let seed = 1; seed <= 6; seed++) {
    for (const [brain, out] of [['hermit', hermit], ['explorer', explorer]]) {
      const s = new L.Sheet(3), m = new L.Mason(s, { brain, seed }); m.run(4000);
      ok(!!m.dead && m.dead.why !== 'closed', `${brain} ${seed} stops`); ok(clean(s.audit()), `${brain} ${seed} built a legal sheet`);
      if (brain === 'hermit') { const a = s.audit(); ok(a.vertices - a.edges + a.triangles === 1 && m.welds === 0, `hermit ${seed} kept a disk`); }
      out.push(s.tris.size);
    }
  }
  console.log('    hermit stopped at', hermit.join(', '), '· explorer at', explorer.join(', '));
  ok(Math.max(...hermit) < 847, 'no hermit passes the lattice bound');
  for (let seed = 1; seed <= 4; seed++) {
    const card = L.think(3, [4, 4, 4], seed);
    ok(card && card.complete(), `habit ${seed}: the card closes up`);
    eq(card.triangles.length, 56, `habit ${seed}: card size`);
    const s = new L.Sheet(3), m = new L.Mason(s, { brain: 'habit', seed, stencil: card }); m.run(3000);
    const a = s.audit();
    ok(!m.dead && a.triangles === 3000 && clean(a), `habit ${seed}: 3000 triangles laid and still going`);
    ok(a.finished > 1000, `habit ${seed}: ${a.finished} vertices finished`);
  }
  // why it can never stop: every triangle it lays is on the card, and on a card that closes up
  // every vertex's seven are all on the card, so there is always a next triangle to lay
  const card = L.think(3, [4, 4, 4], 1), s = new L.Sheet(3), m = new L.Mason(s, { brain: 'habit', seed: 1, stencil: card }); m.run(1500);
  ok([...s.tris.values()].every((t) => card.has(...t)), 'every triangle the habit mason laid is on its card');
  let okAll = true; for (const v of s.verts.values()) if (v.n < 7 && s.completions(v.p, { allow: (a, b, c) => card.has(a, b, c), limit: 2 }).length !== 1) okAll = false;
  ok(okAll, 'every unfinished vertex has exactly one way on, and the card supplies it');
}

section('four dimensions: the count of freedoms');
{
  eq(L.freedom(24, 3), -18, 'a closed sheet of 24 vertices in 3D');
  eq(L.freedom(24, 4), 2, 'the same in 4D');
  eq([L.freedom(100, 3, 6) + 6, L.freedom(100, 4, 8) + 10], [0, 0], 'the tipping point is six round a vertex in 3D and eight in 4D');
}

section('four dimensions: a knotted corner');
{
  const curve = (f) => Array.from({ length: 240 }, (_, i) => f(2 * Math.PI * i / 240));
  const tre = curve((t) => [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -Math.sin(3 * t)]);
  const fig8 = curve((t) => [(2 + Math.cos(2 * t)) * Math.cos(3 * t), (2 + Math.cos(2 * t)) * Math.sin(3 * t), Math.sin(4 * t)]);
  const ring = curve((t) => [Math.cos(t), Math.sin(t), 0.1 * Math.sin(3 * t)]);
  for (const dir of [[0.1, 0.2, 1], [1, 0.3, 0.2], [0.4, -1, 0.3]]) {
    eq(K.knotView(tre, dir).determinant, 3, 'the test knows a trefoil');
    eq(K.knotView(fig8, dir).determinant, 5, 'the test knows a figure-eight');
    eq(K.knotView(ring, dir).determinant, 1, 'the test knows a plain ring');
  }
  for (const [n, U, room] of [[7, D.KNOT_CORNER_7, 0.2], [6, D.KNOT_CORNER_6, 0.05]]) {
    eq(U.length, n, `corner of ${n}: triangles`);
    ok(K.cornerError(U) < 1e-12, `corner of ${n}: every triangle is unit equilateral`);
    ok(K.clearance(U, 200) > room, `corner of ${n}: triangles that are not neighbours stay more than ${room} apart`);
    const kn = K.cornerKnot(U, L.mulberry32(11), 24);
    eq([kn.determinant, kn.fewestCrossings, kn.views], [3, 3, 24], `corner of ${n}: determinant 3 in every one of 24 views, and three crossings in the plainest`);
    ok(U.every((u) => u[0] > 0), `corner of ${n}: the loop lies in half of the sphere`);
  }
  // five or fewer cannot knot (their loop is shorter than a great circle, so it sits in half the
  // sphere and flattens to a polygon of at most five sticks); a spot check that the code agrees
  const rand = L.mulberry32(3); let tried = 0, knotted = 0;
  for (let i = 0; i < 1500; i++) { const U = K.randomCorner(rand, 5); if (!U) continue; tried++; const kn = K.cornerKnot(U, rand, 2); if (kn.determinant !== 1) knotted++; }
  ok(tried > 1000 && knotted === 0, `${tried} random corners of five: none knotted`);
  // and knotted corners of seven are not rare flukes
  let seen = 0, hit = 0;
  for (let i = 0; i < 6000; i++) { const U = K.randomCorner(rand, 7); if (!U) continue; seen++; const one = K.cornerKnot(U, rand, 1); if (one.determinant === 1) continue; if (K.cornerKnot(U, rand, 6).determinant === 3) hit++; }
  ok(hit >= 2, `${hit} of ${seen} random corners of seven are knotted`);
  console.log(`    random corners of seven: ${hit} of ${seen} knotted`);
}

for (const [file, DATA, tol, bareMin] of [['data.js', CIRCLE, 5e-9, 0.02], ['data-d4.js', CIRCLE_D4, 2e-9, 0.05]]) {
  section(`the sheet on 24 circles (circle/${file}): a 4D sheet with a circle of shapes`);
  const S = makeSheet(DATA), n = S.layers, V = S.V, T = S.T, rings = L.ringSizes(n), cum = L.cumulative(rings);
  eq(S.triangles, [7, 35, 112, 315, 847, 2240, 5887, 15435].slice(0, n), 'triangles by layer');
  eq(S.corners, cum.slice(1, n + 1), 'corners by layer are the counted ones');
  // it is the never-rejoining sheet: seven triangles at every corner within n - 1 steps, two at most on an edge, Euler number 1
  const deg = new Int32Array(V), onEdge = new Map(); let over = 0;
  for (let i = 0; i < T.length; i += 3) for (let k = 0; k < 3; k++) { deg[T[i + k]]++; const a = T[i + k], b = T[i + (k + 1) % 3], key = Math.min(a, b) * V + Math.max(a, b), c = (onEdge.get(key) || 0) + 1; onEdge.set(key, c); if (c > 2) over++; }
  let seven = 0; for (let v = 0; v < S.corners[n - 2]; v++) if (deg[v] === 7) seven++;
  ok(seven === S.corners[n - 2] && over === 0, `seven triangles at each of the ${seven} inner corners, no edge with three`);
  eq(V - onEdge.size + T.length / 3, 1, 'Euler number');
  ok(S.par.every((p, v) => p < v) && S.edges.length / 2 === onEdge.size, 'parents come first; the edge list is complete');
  let worst = 0, flat = 0, bare = Infinity, order = 0, copies = 0;
  for (const th of [0.3, 1.1, 2.5, -0.7]) {
    S.build(th); const [lo, hi] = S.lengths(); worst = Math.max(worst, 1 - lo, hi - 1);
    // the angle does not depend on the path: every edge carries it, not only the edges to parents
    for (let i = 0; i < S.edges.length; i += 2) { const a = S.edges[i], b = S.edges[i + 1]; flat = Math.max(flat, Math.abs(S.turn(S.cls[a], S.cls[b], S.t[a]) - S.t[b])); }
    // copies of one triangle of the base surface are in the same order of angle at all three corners (why the uncorrected sheet cannot cross itself)
    const by = new Map();
    for (let i = 0; i < T.length; i += 3) { const c = [T[i], T[i + 1], T[i + 2]].sort((a, b) => S.groupOf[a] - S.groupOf[b]), key = c.map((v) => S.groupOf[v]).join(','); if (!by.has(key)) by.set(key, []); by.get(key).push(c.map((v) => S.t[v])); }
    for (const list of by.values()) { list.sort((a, b) => a[0] - b[0]); copies = Math.max(copies, list.length); for (let i = 1; i < list.length; i++) if (!(list[i][0] > list[i - 1][0] && list[i][1] > list[i - 1][1] && list[i][2] > list[i - 1][2])) order++; }
    S.build(th, { correct: false }); const [l0, h0] = S.lengths(); bare = Math.min(bare, Math.max(1 - l0, h0 - 1));
  }
  ok(worst < tol, `all ${S.edges.length / 2} edges within ${worst.toExponential(1)} of 1 at four start angles`);
  ok(bare > bareMin, `control: without the correction they are off by at least ${bare.toFixed(3)}`);
  ok(flat < 1e-12, `angles agree along every edge (${flat.toExponential(1)})`);
  ok(order === 0 && copies > 5, `up to ${copies} copies over one base triangle, none out of order`);
  S.build(0.3); const x0 = Float64Array.from(S.x); S.build(0.3 + Math.PI); let d = 0; for (let i = 0; i < x0.length; i++) d = Math.max(d, Math.abs(S.x[i] - x0[i]));
  ok(d < 1e-12, 'half a turn more of the start angle gives the same sheet: the family is a circle');
  S.build(0.3); S.build(0.3 + 1, {}); let moved = 0; for (let i = 0; i < x0.length; i++) moved = Math.max(moved, Math.abs(S.x[i] - x0[i]));
  ok(moved > 0.05, `and in between it really moves (a corner by ${moved.toFixed(2)})`);
  // storeys over one place swap order as the start angle turns: the family passes through sheets that have joined up
  const nv = S.corners[3], pairs = []; for (let u = 0; u < nv; u++) for (let v = u + 1; v < nv; v++) if (S.groupOf[u] === S.groupOf[v]) pairs.push([u, v]);
  const sign = new Int8Array(pairs.length); let swaps = 0;
  for (let k = 0; k <= 4000; k++) { S.build((Math.PI * k) / 4000, { nv, correct: false }); pairs.forEach(([u, v], i) => { const sg = S.t[u] > S.t[v] ? 1 : -1; if (k && sg !== sign[i]) swaps++; sign[i] = sg; }); }
  ok(pairs.length > 20 && swaps > pairs.length && swaps % 2 === 0, `four layers: ${pairs.length} pairs of corners over one place swap order ${swaps} times in one turn`);
  console.log(`    ${n} layers, ${T.length / 3} triangles, edges within ${worst.toExponential(1)} of 1; a corner moves up to ${moved.toFixed(2)} for one radian of start angle; ${swaps} swaps a turn at four layers`);
  if (S.lattice) {
    // the base surface is on the D4 lattice exactly: corner v of class c at flat place P is the point q[c] + ((P - flat[c]) / 4) . p
    const Lt = S.lattice, P = DATA.P, Z = new Int32Array(S.V * 4); let offGrid = 0, odd = 0, roots = 0, off = 0;
    for (let v = 0; v < S.V; v++) {
      const c = S.cls[v], m = [0, 1, 2].map((k) => (P[v * 3 + k] - Lt.flat[c * 3 + k]) / 4); if (m.some((x) => !Number.isInteger(x))) offGrid++;
      for (let d = 0; d < 4; d++) Z[v * 4 + d] = Lt.q[c * 4 + d] + m[0] * Lt.p[d] + m[1] * Lt.p[4 + d] + m[2] * Lt.p[8 + d];
      if ((Z[v * 4] + Z[v * 4 + 1] + Z[v * 4 + 2] + Z[v * 4 + 3]) % 2) odd++;
    }
    for (let i = 0; i < S.edges.length; i += 2) { const a = S.edges[i] * 4, b = S.edges[i + 1] * 4; if ([0, 1, 2, 3].map((k) => Math.abs(Z[a + k] - Z[b + k])).sort().join('') === '0011') roots++; }
    ok(offGrid === 0 && odd === 0, 'lattice base: every corner lies over a point of D4');
    eq(roots, S.edges.length / 2, 'lattice base: every edge of the base is a root of D4');
    eq([Lt.nu, [0, 1, 2].map((i) => Lt.p[i * 4 + 3])], [[0, 0, 0, 1], [0, 0, 0]], 'lattice base: the stacking direction is the fourth axis and the three periods lie across it');
    // and the floating point base the sheet is built on is that lattice surface (coordinates over sqrt 2, up to a shift)
    const c0 = [0, 1, 2, 3].map((k) => S.base[k] - Z[k] * Math.SQRT1_2);
    for (let i = 0; i < S.V * 4; i++) off = Math.max(off, Math.abs(S.base[i] - Z[i] * Math.SQRT1_2 - c0[i & 3]));
    ok(off < 1e-12, `lattice base: the base used is that surface (${off.toExponential(1)})`);
    const hs = new Set(); for (let v = 0; v < S.V; v++) hs.add(Z[v * 4 + 3]);
    eq([...hs].sort((a, b) => a - b), [0, 1], 'lattice base: its corners are on two neighbouring levels of w');
  }
}

{
  section('the staircase as the main page shows it (stair.js): floor plan, storeys, ramps');
  const A = makeStair(CIRCLE_D4), S = A.S, d4 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]);
  // the floor plan: 24 corners with seven neighbours each, 56 unit triangles to a repeat, every edge on exactly two of them
  eq([A.star.filter((r) => r && r.length === 7).length, A.cell.length], [24, 56], 'floor plan: 24 corners, 56 triangles to a repeat');
  let bad = 0; const onEdge = new Map();
  for (const tri of A.cell) for (let k = 0; k < 3; k++) {
    const [a, pa] = tri[k], [b, pb] = tri[(k + 1) % 3];
    if (Math.abs(d4(A.at(a, pa), A.at(b, pb)) - 1) > 1e-12) bad++;
    const key = a < b ? `${a}|${b}|${pb.map((q, c) => q - pa[c])}` : `${b}|${a}|${pa.map((q, c) => q - pb[c])}`;
    onEdge.set(key, (onEdge.get(key) || 0) + 1);
  }
  eq([bad, onEdge.size, [...onEdge.values()].filter((c) => c !== 2).length], [0, 84, 0], 'floor plan: unit triangles, 84 edges, each on exactly two triangles, so it has no rim');
  const per = A.periods.map((p) => { const a = A.at(0, p), b = A.at(0, [0, 0, 0]); return a.map((q, c) => Math.round((q - b[c]) * Math.SQRT2)); });
  eq(per, [0, 1, 2].map((i) => CIRCLE_D4.lattice.p.slice(i * 4, i * 4 + 4)), 'floor plan: the three periods are the lattice base\'s');
  const B = A.block(3), keys = new Set(B.map((q) => q.map((c) => c.map((x) => x.toFixed(6)).join()).sort().join('|')));
  ok(B.length === keys.size && B.length > 300 && B.every((q) => [0, 1, 2].every((k) => Math.abs(d4(q[k], q[(k + 1) % 3]) - 1) < 1e-12)), `floor plan: a block of ${B.length} triangles, none twice, all unit`);
  // the storeys
  eq(A.most, [1, 1, 2, 2, 5, 8, 13, 30], 'most corners of the sheet over one place, by layer');
  let dev = 0; for (let v = 0; v < S.V; v++) dev = Math.max(dev, Math.hypot(A.x[v * 4] - S.base[v * 4], A.x[v * 4 + 1] - S.base[v * 4 + 1], A.x[v * 4 + 2] - S.base[v * 4 + 2]));
  ok(dev < 0.1, `every corner is within 0.10 of its place on the floor plan, in the three directions drawn (${dev.toFixed(3)})`);
  // tunnels: six-edge loops that are not the rim of a patch, in six kinds; five settle and one climbs
  const loops = A.loops(), kinds = new Map();
  for (const l of loops) { const k = l.trace.toFixed(3); kinds.set(k, (kinds.get(k) || []).concat([l])); }
  eq(A.periods, [[4, 0, 0], [0, 4, 0], [0, 0, 4]], 'the periods are 4 along each place coordinate (loops are named with that)');
  eq([loops.length, [...kinds.values()].map((v) => v.length)], [84, [14, 14, 14, 14, 14, 14]], '84 six-edge loops round tunnels to a repeat, 14 of each of six kinds');
  eq([A.loops(4).length, A.loops(5).length], [0, 0], 'no shorter loop goes round a tunnel');
  eq([...kinds.keys()].map(Number).sort((a, b) => b - a).map((t) => t > 2), [true, true, true, true, true, false], 'five kinds turn the height like a stretch (it settles), one like a rotation (it climbs)');
  let worst = 0, close = Infinity, same = 0;
  for (const [k, list] of kinds) {
    const R = A.ribbon(list[0], 12, 12), tr = +k, step = R.turn.map(Math.abs), climb = R.rise.map(Math.abs);   // turn: eps times the angle's step, which the matrix governs; rise: the step in the fourth coordinate itself
    for (const t of R.tris) for (let j = 0; j < 3; j++) worst = Math.max(worst, Math.abs(d4(R.pts[t[j]], R.pts[t[(j + 1) % 3]]) - 1));
    for (let i = 6; i < R.path.length; i += 1) { const g = d4(R.pts[R.path[i]], R.pts[R.path[i - 6]]); if (g < close) close = g; }   // one lap on, over the same place
    ok(R.rise.every((r) => r * R.rise[0] > 0) && R.turn.every((r) => r * R.rise[0] > 0), `kind ${k}: every lap goes the same way, in angle and in the fourth coordinate`);
    if (tr > 2) {
      const lam = (tr + Math.sqrt(tr * tr - 4)) / 2, sum = step.reduce((a, b) => a + b, 0);
      ok(Math.abs(step[23] / step[22] * lam * lam - 1) < 0.12 && Math.abs(step[0] / step[1] * lam * lam - 1) < 0.12, `kind ${k}: at both ends the steps shrink by ${(1 / lam / lam).toFixed(3)} a lap (${(step[23] / step[22]).toFixed(3)}, ${(step[0] / step[1]).toFixed(3)})`);
      ok(sum < S.eps * Math.PI, `kind ${k}: 24 laps rise ${sum.toFixed(3)} in all, under eps pi`);
    } else ok(Math.min(...climb) > 0.004, `kind ${k}: the ribbon climbs at least ${Math.min(...climb).toFixed(4)} in the fourth coordinate every lap`);
    const one = A.ribbon(list[0], 2, 2, 1), other = A.ribbon(list[0], 2, 2, 2), both = A.ribbon(list[0], 2, 2);
    if (one.tris.length + other.tris.length === both.tris.length && one.tris.length && other.tris.length) same++;
  }
  // the steps in the fourth coordinate from one return to the walk's first corner to the next, over the 16 laps the paper draws (Astra's fourth audit recomputed these)
  const drawn = [...kinds.keys()].sort((a, b) => b - a).filter((_, i) => [0, 2, 5].includes(i)).map((k) => { const r = A.ribbon(kinds.get(k)[0], 8, 8, 1).rise.map(Math.abs); return [Math.min(...r).toFixed(8), Math.max(...r).toFixed(8)]; });
  eq(drawn, [['0.00012658', '0.07739190'], ['0.00377187', '0.04129717'], ['0.00888899', '0.02434308']], 'steps in the fourth coordinate over the 16 laps drawn, for the three tunnels of the paper\'s figure 2');
  ok(worst < 2e-9, `ribbons of 24 laps round each kind of tunnel: every edge within 2e-9 of 1 (${worst.toExponential(1)})`);
  ok(close > 1e-7, `no lap of a ribbon lands on the lap before (closest ${close.toExponential(1)})`);
  eq(same, 6, 'the two sides of a walk split its collar');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
