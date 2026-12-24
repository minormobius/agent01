// node proofs/exotic/exotic.selftest.mjs
// Holds exotic.js to known values and to itself: ball volumes, the Kervaire–Milnor formula
// against the Θ table, and Khovanov homology three ways (its Euler characteristic is the Jones
// polynomial computed independently; the Jones polynomials match the Knot Atlas; a twist of either
// sign leaves the whole table unchanged).
import * as X from './exotic.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
const t0 = Date.now();

// ---- balls and spheres
near(X.ballVolume(2), Math.PI, 1e-12, 'V2 = π');
near(X.ballVolume(3), 4 * Math.PI / 3, 1e-12, 'V3 = 4π/3');
near(X.ballVolume(5), 8 * Math.PI ** 2 / 15, 1e-12, 'V5 = 8π²/15');
{ let best = 0; for (let n = 1; n <= 30; n++) if (X.ballVolume(n) > X.ballVolume(best)) best = n; ok(best === 5, `the unit ball is largest in dimension 5 (${best})`); }
ok(X.ballVolume(30) < 1e-4, 'the unit ball shrinks toward 0');
near(X.sphereSize(1), 2 * Math.PI, 1e-12, 'circumference of S¹');
near(X.sphereSize(2), 4 * Math.PI, 1e-12, 'area of S²');
near(X.sphereSize(3), 2 * Math.PI ** 2, 1e-12, 'size of S³ is 2π²');
// slicing: integrating slice sizes recovers the sphere's size (S² from circles, with the slant factor 1/ρ)
{ let s = 0, n = 200000; for (let i = 0; i < n; i++) { const h = -1 + 2 * (i + 0.5) / n, r = X.sliceRadius(h); s += X.sphereSize(1, r) / r * (2 / n); } near(s, 4 * Math.PI, 1e-3, 'circles of S² add up to its area'); }
near(X.stereo(Math.PI), 0, 1e-12, 'the south pole lands at 0');
near(X.stereo(Math.PI / 2), 1, 1e-12, 'the equator lands at ±1');
ok(X.stereo(1e-6) > 1e5, 'near the north pole the shadow runs off to infinity');

// ---- Kervaire–Milnor: bP_{4k} from Bernoulli numbers, and the Θ table
const B = (n) => X.bernoulli(n).map(String).join('/');
ok(B(2) === '1/6' && B(4) === '-1/30' && B(6) === '1/42' && B(8) === '-1/30' && B(10) === '5/66' && B(12) === '-691/2730', 'Bernoulli numbers B2…B12');
ok(X.bP(2) === 28n && X.bP(3) === 992n && X.bP(4) === 8128n && X.bP(5) === 261632n, `bP₈ = 28, bP₁₂ = 992, bP₁₆ = 8128, bP₂₀ = 261632 (${[2, 3, 4, 5].map(X.bP)})`);
for (const k of [2, 3, 4, 5]) ok(BigInt(X.THETA[4 * k - 1]) % X.bP(k) === 0n, `bP${4 * k} divides |Θ${4 * k - 1}|`);
ok(X.THETA[7] === 28 && X.THETA[4] === null, 'Θ₇ has 28 elements; Θ₄ is the open case');
ok(X.genericDim(2, 2, 4) === 0 && X.genericDim(2, 2, 5) < 0 && X.genericDim(1, 1, 3) < 0 && X.genericDim(1, 1, 2) === 0, 'general position');

// ---- the Poincaré conjecture by dimension
{ const P = Array.from({ length: 20 }, (_, i) => X.poincare(i + 1));
  ok(P.every((r) => r.top.ok === true), 'the topological version is true in every dimension 1–20');
  ok(P[3].smooth.ok === null && P.filter((r) => r.smooth.ok === null).length === 1, 'the smooth version is open in dimension 4 only');
  ok(P.filter((r) => r.n >= 5 && r.smooth.ok).map((r) => r.n).join() === '5,6,12', `smooth version true for n ≥ 5 exactly in 5, 6, 12 (of 5–20): ${P.filter((r) => r.n >= 5 && r.smooth.ok).map((r) => r.n)}`);
  ok(P[6].smooth.ok === false && P[6].smooth.by.startsWith('28 '), 'dimension 7: false, 28 smooth spheres');
  ok(P.slice(0, 3).every((r) => r.smooth.ok === true), 'dimensions 1–3: smooth agrees with topological'); }

// ---- knots: signs, Jones, Khovanov
const map = (m) => JSON.stringify([...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
const V = (obj) => new Map(Object.entries(obj).map(([e, c]) => [+e, c]));
const KNOWN = {   // Knot Atlas, for the codes in KNOTS (3₁ there is the left-handed one)
  '3_1': V({ '-4': -1, '-3': 1, '-1': 1 }),
  '4_1': V({ '-2': 1, '-1': -1, 0: 1, 1: -1, 2: 1 }),
  '5_1': V({ '-7': -1, '-6': 1, '-5': -1, '-4': 1, '-2': 1 }),
  '5_2': V({ '-6': -1, '-5': 1, '-4': -1, '-3': 2, '-2': -1, '-1': 1 }),
  '6_1': V({ '-4': 1, '-3': -1, '-2': 1, '-1': -2, 0: 2, 1: -1, 2: 1 }),
};
ok(X.crossingSign([1, 1, 2, 2], 2) === 1 && X.crossingSign([1, 2, 2, 1], 2) === -1, 'the two one-crossing twists have opposite signs');
for (const [id, { pd }] of Object.entries(X.KNOTS)) {
  const J = X.jones(pd), K = X.khovanov(pd);
  if (KNOWN[id]) ok(map(J) === map(KNOWN[id]), `${id}: Jones polynomial ${X.polyString(J)} matches the Knot Atlas`);
  ok(map(X.eulerChar(K)) === map(X.jonesHat(J)), `${id}: Euler characteristic of Khovanov homology is (q + q⁻¹)·V(q²)`);
  const total = [...K.values()].reduce((a, b) => a + b, 0);
  ok(total === 2 * X.determinant(J) || id === 'unknot' && total === 2, `${id}: total F2 rank ${total} = 2·det = ${2 * X.determinant(J)} (thin knots)`);
  // invariance: a twist of either sign on every edge changes nothing
  for (let e = 1; e <= 2 * pd.length; e++) for (const s of [1, -1]) {
    const K2 = X.khovanov(X.addKink(pd, e, s));
    ok(map(K2) === map(K), `${id}: a ${s > 0 ? 'positive' : 'negative'} twist on edge ${e} leaves Khovanov homology unchanged`);
  }
}
ok(map(X.khovanov(X.KNOTS.unknot.pd)) === map(X.khovanov([[1, 1, 2, 2]])) && map(X.khovanov([[1, 2, 2, 1]])) === map(X.khovanov([])), 'one-crossing twists are unknots');
ok(map(X.khovanov(X.KNOTS['3_1'].pd)) !== map(X.khovanov([])), 'the trefoil is not the unknot');
// mirror: the left trefoil's table sits at negative degrees
ok([...X.khovanov(X.KNOTS['3_1'].pd).keys()].every((k) => +k.split(',')[1] < 0), 'the left-handed trefoil lives in negative quantum degrees');

// ---- knots as curves (knot3d.js): the drawing on screen is the code the table is computed from
{
  const K = await import('./knot3d.js');
  const rank = (m) => [...m.values()].reduce((a, b) => a + b, 0);
  const views = [[0.4, 0.3], [1.2, -0.5], [2.5, 0.9], [4.0, 0.2], [5.1, -1.1]];
  for (const id of Object.keys(K.CURVES)) {
    const want = map(X.khovanov(X.KNOTS[id].pd)), P = K.sample(id, 360);
    const D0 = K.diagram(K.view(P, ...K.VIEW[id]));
    ok(D0.pd.length === X.KNOTS[id].pd.length, `${id}: its default view shows the minimal ${X.KNOTS[id].pd.length} crossings (${D0.pd.length})`);
    ok(map(X.khovanov(D0.pd)) === want, `${id}: the code read off the curve gives the Knot Atlas table (chirality included)`);
    let tried = 0;
    for (const v of views) { const D = K.diagram(K.view(P, ...v)); if (D.pd.length > 9) continue; tried++; ok(map(X.khovanov(D.pd)) === want, `${id}: turned to ${v}, its ${D.pd.length}-crossing drawing gives the same table`); }
    ok(tried >= 2 || id === 'unknot', `${id}: at least two other views were computable (${tried})`);
    const C = K.curlIn(P, ...K.VIEW[id]), DC = K.diagram(K.view(C, ...K.VIEW[id]));
    ok(DC.pd.length === D0.pd.length + 1 && map(X.khovanov(DC.pd)) === want, `${id}: a drawn twist adds one crossing and leaves the table unchanged (${DC.pd.length})`);
  }
  for (const id of ['3_1', '4_1', '5_2']) {
    const V = K.view(K.sample(id, 360), ...K.VIEW[id]), D = K.diagram(V), n = D.pd.length, N = 2 * n; let agree = 0;
    for (let s = 0; s < 1 << n; s++) {
      const par = Array.from({ length: N + 1 }, (_, x) => x), f = (x) => (par[x] === x ? x : (par[x] = f(par[x])));
      D.pd.forEach(([i, j, k, l], c) => { if ((s >> c) & 1) { par[f(i)] = f(l); par[f(j)] = f(k); } else { par[f(i)] = f(j); par[f(k)] = f(l); } });
      const want = new Set(Array.from({ length: N }, (_, e) => f(e + 1))).size, S = K.smoothing(V, D, s);
      if (S.count === want && S.bridges.length === 2 * n && Object.keys(S.edges).length === N) agree++;
    }
    ok(agree === 1 << n, `${id}: every one of the ${1 << n} drawn smoothings has the engine's circle count (${agree})`);
  }
  // the 4D move (as in CAD⁴'s "a knot that isn't")
  const site = K.moveSite('3_1'), TOUCH = 0.1, c = (l, p) => K.clearance(K.moved('3_1', site, l, p, 360, 0.5), site);
  const steps = Array.from({ length: 41 }, (_, i) => i / 40);
  ok(c(0, 0) > 3 * TOUCH, `the strands start well apart (${c(0, 0).toFixed(3)})`);
  ok(Math.min(...steps.map((p) => c(0, p))) < TOUCH, `pushed with no lift, the strands touch (${Math.min(...steps.map((p) => c(0, p))).toFixed(3)})`);
  ok(Math.min(...steps.map((p) => c(1, p))) > 3 * TOUCH, `lifted into w, they never come close (${Math.min(...steps.map((p) => c(1, p))).toFixed(3)})`);
  ok(steps.every((p) => c(1, p) >= c(0, p) - 1e-9), 'lifting never brings them closer');
  const shadow = (l, p) => X.khovanov(K.diagram(K.view(K.moved('3_1', site, l, p, 360, 0.5), ...K.VIEW['3_1'])).pd);
  ok(map(shadow(0, 0)) === map(X.khovanov(X.KNOTS['3_1'].pd)), 'before the move: the trefoil');
  ok(rank(shadow(0, 1)) === 2 && map(shadow(0, 1)) === map(X.khovanov([])), 'after lift, push and set down: the unknot');
  ok(c(0, 1) > 3 * TOUCH, `set down after the push, the strands are apart again (${c(0, 1).toFixed(3)})`);
}

// ---- knot surgery: the Wirtinger group dies, the Alexander polynomial survives
{
  const K3 = await import('./knot3d.js');
  const ALEX = { unknot: [1], '3_1': [1, -1, 1], '4_1': [-1, 3, -1], '5_1': [1, -1, 1, -1, 1], '5_2': [2, -3, 2], '6_1': [-2, 5, -2] };
  for (const [id, { pd }] of Object.entries(X.KNOTS)) {
    const D = X.alexander(pd), want = JSON.stringify(ALEX[id]);
    ok(JSON.stringify(D) === want, `Δ(${id}) by Fox calculus = ${want} (${JSON.stringify(D)})`);
    ok(D.reduce((s, c) => s + c, 0) === 1, `Δ(${id})(1) = 1`);
    ok(Math.abs(D.reduce((s, c, i) => s + c * (i % 2 ? -1 : 1), 0)) === X.determinant(X.jones(pd)), `|Δ(${id})(−1)| is the determinant, read off Jones`);
    ok(JSON.stringify(D) === JSON.stringify(D.slice().reverse()), `Δ(${id}) is symmetric`);
    const W = X.wirtinger(pd);
    ok(W.arcs === Math.max(1, pd.length), `${id}: as many arcs as crossings (${W.arcs})`);
    let mono = true; for (let e = 2; e <= 2 * pd.length; e++) if (W.arcOf[e] < W.arcOf[e - 1] && W.arcOf[e] !== 0) mono = false;
    ok(mono, `${id}: arcs are numbered along the orientation`);
    // killing one meridian kills the group: walk the relations from arc 0
    const dead = new Set([0]); let grew = true;
    while (grew) { grew = false; for (const r of W.rel) { if (dead.has(r.a) !== dead.has(r.b)) { dead.add(r.a); dead.add(r.b); grew = true; } } }
    ok(dead.size === W.arcs, `${id}: one meridian set to 1 forces every generator to 1`);
    const seen = new Set();
    for (const [y, p] of [K3.VIEW[id], [0.7, 0.3], [2.1, -0.9]]) for (const kink of [0, 1]) {
      let P = K3.sample(id, 360); if (kink) P = K3.curlIn(P, y, p);
      seen.add(JSON.stringify(X.alexander(K3.diagram(K3.view(P, y, p)).pd)));
    }
    ok(seen.size === 1 && seen.has(want), `Δ(${id}) is the same read off the curve from every view, twisted or not (${[...seen]})`);
  }
  ok([...X.alexanderSym([-1, 3, -1])].join(';') === '-1,-1;0,3;1,-1', 'Δ symmetric form: 4₁ is −t⁻¹ + 3 − t');
}

// ---- the recipe (recipe.js), transcribed from the Khovanov paper's construction section
{
  const R = await import('./recipe.js');
  const key = (a, b) => [Math.min(a, b), Math.max(a, b)].join('');
  ok(R.SLOTS.length === 11 && R.SEAMS.length === 8, 'eight seams meeting along eleven slots');
  const deg = R.SEAMS.map((s) => R.SLOTS.filter(([a, b]) => a === s.id || b === s.id).length);
  ok(R.SEAMS.every((s, i) => deg[i] === (s.cable ? 2 : 3)), `six product seams over pants meet three slots; the two cable seams (annulus with a cone point) meet two (${deg})`);
  const used = R.CIRCUITS.flatMap((c) => c.slots.map(([a, b]) => key(a, b))).sort();
  ok(used.join() === R.SLOTS.map(([a, b]) => key(a, b)).sort().join() && new Set(used).size === 11, 'the four circuits use every slot exactly once');
  for (const c of R.CIRCUITS) { const m = R.twistProduct(c); ok(m[0][0] === -1 && m[1][1] === -1 && m[0][1] === 0 && m[1][0] === 0, `circuit ${c.j}: the twist product is −I, as the paper states`); }
  ok(R.BARS.map((b) => b.seams.join('')).join() === '03,12,45,67', 'bars pair seams 03, 12, 45, 67');
  const perm = (l) => JSON.stringify(Object.entries(R.permutation(l)).sort());
  ok(perm('B') === JSON.stringify([['p', 'q'], ['q', 'p'], ['y', 'y']]), 'round B, holes p and q change places');
  ok(perm('C') === JSON.stringify([['p', 'p'], ['q', 'q'], ['y', 'y']]), 'round C (a full twist), every hole comes home');
  ok(perm('A') === perm('B'), 'round A, p and q change places again (A undoes B then C)');
  { let ok2 = true; for (const l of ['A', 'B', 'C']) for (let i = 0; i <= 40; i++) { const P = R.holesAt(l, i / 40), pts = Object.values(P); for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) if (Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]) < 0.4) ok2 = false; if (pts.some(([x, z]) => (x / R.OUTER[0]) ** 2 + (z / R.OUTER[1]) ** 2 > 0.85)) ok2 = false; }
    ok(ok2, 'the holes never collide and stay inside the fiber throughout every lap'); }
  ok(R.closeUp([1, 1, 1, 1]).sphere && R.closeUp([1, 1, 1, 1]).pi1 === '1', 'all caps 1: trivial π₁, a homotopy sphere');
  ok(R.closeUp([2, 1, 0, 3]).pi1 === 'ℤ/2 * ℤ * ℤ/3' && !R.closeUp([2, 1, 0, 3]).sphere, 'caps 2, 1, 0, 3: π₁ = ℤ/2 * ℤ * ℤ/3');
  const K = await import('./knot3d.js');
  for (const id of ['3_1', '4_1']) {
    const P = K.sample(id, 300), [a, b] = R.parallelStrands(P, 0.07);
    const d = Math.min(...a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1], p[2] - b[i][2])));
    ok(Math.abs(d - 0.14) < 1e-6, `${id}: the knot bar's two strands stay 2r apart (${d.toFixed(4)})`);
    const D = K.diagram(K.view(a, ...K.VIEW[id]));
    ok(map(X.khovanov(D.pd)) === map(X.khovanov(X.KNOTS[id].pd)), `${id}: each strand is itself the knot`);
  }
}

// ---- the recipe one and two dimensions down (assembly.js)
{
  const A = await import('./assembly.js');
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const area = (tris) => tris.reduce((s2, t) => s2 + Math.hypot(...cr(t[1].map((v, k) => v - t[0][k]), t[2].map((v, k) => v - t[0][k]))) / 2, 0);
  const end = A.act1(1, 30), all = end.pieces.flatMap((p) => p.tris);
  ok(all.every((t) => t.every((q) => Math.abs(Math.hypot(...q) - 1) < 1e-9)), 'act 1 ends on the round unit sphere');
  ok(Math.abs(area(all) - 4 * Math.PI) < 0.05, `the core and three caps tile the whole sphere (area ${area(all).toFixed(3)} vs 4π)`);
  ok(end.pieces.length === 4 && end.pieces.every((p) => p.tris.length > 0), 'one core and three caps');
  const start = A.act1(0, 30);
  ok(start.seams.filter((x) => x.side === 'cap').every((cap, k) => { const core = start.seams.find((x) => x.side === 'core' && x.id === k); return Math.hypot(...cap.pts[0].map((v, m) => v - core.pts[0][m])) > 0.9; }), 'at the start each cap is apart from its hole');
  ok(end.seams.filter((x) => x.side === 'cap').every((cap, k) => { const core = end.seams.find((x) => x.side === 'core' && x.id === k); return cap.pts.every((p, i) => Math.hypot(...p.map((v, m) => v - core.pts[i][m])) < 1e-9); }), 'at the end each cap\'s rim lies exactly on its hole\'s');
  ok(A.lens(1).sphere && A.lens(0).pi1 === 'ℤ' && A.lens(2).pi1 === 'ℤ/2' && A.lens(3).name.includes('L(3, 1)'), 'caps winding 1, 0, 2, 3: S³, S² × S¹, ℝP³, L(3, 1)');
  // the drawn core is exactly the middle Clifford torus, so the nested tori really continue it
  const mid = A.cliffordTorus(Math.PI / 4, 6, 48).flatMap((c) => c.pts);
  ok(mid.every((p) => { const rho = Math.hypot(p[0], p[2]); return Math.abs(Math.hypot(rho - A.TOR.R, p[1]) - A.TOR.r) < 1e-9; }), 'the middle Clifford torus, projected, is the drawn core\'s boundary');
  for (const e of [0.2, 0.45, 0.98, 1.1]) { const P = A.cliffordTorus(e, 4, 24).flatMap((c) => c.pts), R0 = A.SC / Math.cos(e), r0 = A.SC * Math.tan(e);
    ok(P.every((p) => Math.abs(Math.hypot(Math.hypot(p[0], p[2]) - R0, p[1]) - r0) < 1e-9), `the torus at η = ${e} is round, centre ${R0.toFixed(2)}, tube ${r0.toFixed(2)} (${e < Math.PI / 4 ? 'inside: core' : 'outside: cap'})`); }
  const C1 = A.capCurve(1, 1), wind = (P, f) => { let w = 0; for (let i = 1; i < P.length; i++) { let d = f(P[i]) - f(P[i - 1]); d = Math.atan2(Math.sin(d), Math.cos(d)); w += d; } return Math.round(w / (2 * Math.PI)); };
  for (const d of [0, 1, 2, 3]) { const P = A.capCurve(d, 1); ok(Math.abs(wind(P, (p) => Math.atan2(p[2], p[0]))) === d && Math.abs(wind(P, (p) => Math.atan2(p[1], Math.hypot(p[0], p[2]) - A.TOR.R))) === 1, `the cap curve for d = ${d} winds ${d} times the long way and once the short way`); }
}

// ---- the recipe in four-space, sliced (four.js)
{
  const F = await import('./four.js'), R = await import('./recipe.js'), TAU = 2 * Math.PI;
  const inBase = (y, w) => y * y + w * w <= 1 && Math.hypot(y - F.BASE.B[0], w) >= F.BASE.r && Math.hypot(y - F.BASE.C[0], w) >= F.BASE.r;
  // the core's holes over the whole base: never touching, and continuous along every slice
  let sep = Infinity, jump = 0;
  for (let i = 0; i < 160; i++) for (let j = 0; j < 160; j++) { const y = -1 + (2 * i) / 159, w = -1 + (2 * j) / 159; if (y * y + w * w > 1) continue; const H = F.holesOver(y, w), P = [H.p, H.q, H.y]; for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) sep = Math.min(sep, Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1])); }
  ok(sep > 4 * F.HOLE, `the three holes stay apart over the whole base (closest ${sep.toFixed(3)} > ${4 * F.HOLE})`);
  for (const w of [-0.9, -0.4, -0.05, 0.02, 0.3, 0.85]) { let prev = null; for (let i = 0; i <= 3000; i++) { const y = -0.99 + (1.98 * i) / 3000; if (!inBase(y, w)) { prev = null; continue; } const H = F.holesOver(y, w), P = [H.p, H.q, H.y]; if (prev) for (const a of P) jump = Math.max(jump, Math.min(...prev.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))); prev = P; } }
  ok(jump < 0.01, `the holes move continuously up every slice (largest step ${jump.toFixed(4)})`);
  // the monodromy: follow the holes once round a loop in the base, matching nearest each step
  const lap = (c, r) => { let T = null, T0 = null; for (let i = 0; i <= 4000; i++) { const a = (TAU * i) / 4000, H = F.holesOver(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)); if (!T) { T = { p: H.p, q: H.q, y: H.y }; T0 = { ...T }; continue; } const used = new Set(), P = [H.p, H.q, H.y]; for (const k of ['p', 'q', 'y']) { let b = -1, bd = Infinity; P.forEach((x, m) => { if (!used.has(m)) { const d = Math.hypot(x[0] - T[k][0], x[1] - T[k][1]); if (d < bd) { bd = d; b = m; } } }); used.add(b); T[k] = P[b]; } } return { end: T, start: T0 }; };
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6, Hm = R.HOLES;
  const lb = lap(F.BASE.B, 0.35), lc = lap(F.BASE.C, 0.35), la = lap([0, 0], 0.97);
  const swapped = (L, a, b, c) => near(L.end[a], L.start[b]) && near(L.end[b], L.start[a]) && near(L.end[c], L.start[c]);
  ok(near(lb.start.p, Hm.p) && swapped(lb, 'p', 'q', 'y'), 'once round B in the 4D core: p and q change places (the half-twist)');
  ok(['p', 'q', 'y'].every((k) => near(lc.end[k], lc.start[k])), 'once round C: every hole home (a full twist)');
  ok(swapped(la, 'p', 'q', 'y'), 'once round the outside, A: p and q swapped, as B then C gives');
  // the slice of the base and the seams and slots it shows
  const b0 = F.baseSlice(0), b5 = F.baseSlice(0.5);
  ok(b0.length === 3 && b0.map((v) => v.end1 + v.end2).join() === 'AB,BC,CA' && b5.length === 1 && F.baseSlice(1.05).length === 0, 'the slice w = 0 cuts the base in three pieces (between A, B, C); w = 0.5 in one; |w| > 1 misses it');
  const s0 = F.scene(0, 0), slots = new Set(s0.items.filter((x) => x.slot).map((x) => x.slot)), seams = new Set(s0.items.filter((x) => x.key && x.key.startsWith('seam')).map((x) => +x.key.slice(4)));
  ok(slots.size === 11 && R.SLOTS.every(([i, j]) => slots.has(i + ',' + j)), 'the slice w = 0 shows all eleven slots as curves, and no others');
  ok(seams.size === 8, 'and all eight seams as surfaces');
  const hasCorner = (w) => F.scene(0, w).items.some((x) => x.key === 'corner');
  ok(hasCorner(0) && !hasCorner(0.5), 'the filled corner shows where the slice crosses C, and not beside it');
  // the marching cut agrees with the analytic one: at w = 0.5 the core spans y = ±√(1 − w²) of the base
  const ys = F.scene(0, 0.5).items.filter((x) => x.key === 'seam2').flatMap((x) => x.tris.flat().map((p) => p[1]));
  ok(Math.abs(Math.max(...ys) / F.YS - Math.sqrt(0.75)) < 0.02 && Math.abs(Math.min(...ys) / F.YS + Math.sqrt(0.75)) < 0.02, `cut by marching prisms, the core at w = 0.5 spans the base's chord (${(Math.max(...ys) / F.YS).toFixed(3)} vs ${Math.sqrt(0.75).toFixed(3)})`);
  // the bars: spun pieces show twice, mirror images; past their extent in w they are gone; a cap thins to nothing
  const done = F.scene(F.TIMES.closed, 0.05), pl = F.placed(1), part = (w) => pl.find((x) => x.what === w);
  const zs = done.items.filter((x) => x.key === 'bar03' && x.kind === 'segs').flatMap((x) => x.segs.flat().map((p) => p[2]));
  ok(zs.length > 10 && Math.abs(Math.max(...zs) + Math.min(...zs)) < 1e-9 && Math.min(...zs) < -0.2, 'a knot bar S¹ × H(K) shows up twice in a level slice, as mirror images');
  const cutAll = (pc, off, E = F.ident()) => pc.patches.flatMap((P) => F.cut(P, E, off, pc.Tr));
  ok(cutAll(part('bar 03'), F.BAR_SPIN + F.RB + 0.01).length === 0 && cutAll(part('bar 67'), F.CABLE_WHALF + 0.01).length === 0, 'past their extent in w, the bars are gone from the slice');
  ok(cutAll(part('cap 0'), F.CAP.wHalf + 0.01).length === 0 && cutAll(part('cap 0'), 0.1).length > 0, 'a cap T² × D² is a torus shell inside its disc, and nothing past its edge');
  // a tilted slice: turning it back gives the level slice again, and a full turn changes nothing
  let E1 = F.ident(); const n0 = F.scene(0.5, 0.23).items.reduce((a, x) => a + (x.tris || x.segs).length, 0);
  for (let i = 0; i < 20; i++) E1 = F.turn(E1, [1, 0, 0, 0], [0, 0, 0, 1], TAU / 20);
  const n1 = F.sceneIn(0.5, E1, 0.23).items.reduce((a, x) => a + (x.tris || x.segs).length, 0);
  ok(n0 === n1 && E1.every((v, i) => v.every((x, k) => Math.abs(x - (i === k ? 1 : 0)) < 1e-9)), 'turning the slice once round the x–w plane brings back the same slice');
  const tilt = F.sceneIn(0.79, F.turn(F.ident(), [1, 0, 0, 0], [0, 0, 0, 1], 0.6), 0);
  ok(tilt.items.length > 0 && tilt.items.every((x) => (x.tris || x.segs).flat().every((p) => p.every(Number.isFinite))), 'a slice tilted into w cuts the pieces too, with finite points');
  ok(Object.keys(F.scene(F.TIMES.closed, 0).lit).length === 8 && Object.keys(F.scene(F.TIMES.closed, 0).glow).length === 11, 'assembled: all eight seams carry a bar, all eleven slots are closed by a cap');
  ok(F.BARS4.every((b) => R.BARS.some((r) => r.seams.join() === b.seams.join())), 'the 4D bars glue onto the paper\'s seam pairs');
  let fin = true, inside = true;
  for (const t of [0, 0.1, 0.3, 0.5, 0.7, 0.85, 1]) for (const w of [-1.2, -0.6, -0.1, 0, 0.2, 0.7, 1.2]) { const sc = F.scene(t, w); for (const it of sc.items) for (const p of (it.tris || it.segs).flat()) { if (!p.every(Number.isFinite)) fin = false; if (sc.relax === 1 && Math.hypot(...F.squish(p, 1, w)) > F.ballRadius(w) + 1e-9) inside = false; } }
  ok(fin, 'every slice at every stage draws finite points');
  ok(inside, 'relaxed, every point lies in the ball the slice cuts from the round 4-ball');
}

// ---- the references: every key a slide names exists, every entry is used, links have the right shape
{
  const R = await import('./refs.js');
  const { readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { dirname, join } = await import('node:path');
  const here = dirname(fileURLToPath(import.meta.url));
  const html = readFileSync(join(here, 'index.html'), 'utf8');
  const named = new Set();
  for (const m of html.matchAll(/\n  refs: \[([^\]]*)\]/g)) for (const k of m[1].match(/'(\w+)'/g).map((x) => x.slice(1, -1))) { named.add(k); ok(k in R.REFS, `slide reference "${k}" is in refs.js`); }
  const groups = new Set(R.GROUPS.map((g) => g[0]));
  for (const [k, r] of Object.entries(R.REFS)) {
    ok(named.has(k), `refs.js "${k}" is cited by some slide`);
    ok(groups.has(r.g) && r.a && r.t && r.v, `refs.js "${k}" has a group, authors, title and venue`);
    ok(/^https:\/\/(doi\.org\/10\.\d{4,5}\/\S+|arxiv\.org\/abs\/[\w./-]+\d|dlmf\.nist\.gov\/|katlas\.org\/|github\.com\/openai\/math\/blob\/main\/)/.test(r.url), `refs.js "${k}" links a DOI, arXiv, or a named source (${r.url})`);
    if (r.arxiv) ok(/^https:\/\/arxiv\.org\/abs\//.test(r.arxiv), `refs.js "${k}" open copy is arXiv`);
  }
  ok(R.REFS.smale61.url.endsWith('10.2307/1970239'), "Smale's DOI is 1970239 (the Khovanov paper's 1970234 is Harrold's paper)");
  const fam = JSON.parse(readFileSync(join(here, '..', 'data.js'), 'utf8').replace(/^[^{]*/, '').replace(/;?\s*$/, '')).families.find((f) => f.id === '381');
  for (const p of fam.papers) ok(Object.values(R.REFS).some((r) => r.url.includes(encodeURIComponent(p.dir).replace(/%2C/g, ','))), `the 2026 paper "${p.t}" is in the bibliography`);
}

// ---- the core's tunnels never jump: no cell blends the braided fiber with the resting one across a cut
{
  const F = await import('./four.js');
  const section = (items, h) => { const pts = []; for (const it of items) for (const t of it.tris) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3]; if ((a[1] - h) * (b[1] - h) < 0) { const u = (h - a[1]) / (b[1] - a[1]); pts.push([a[0] + u * (b[0] - a[0]), a[2] + u * (b[2] - a[2])]); } } return pts; };
  const gap = (P, Q) => { let g = 0; for (const p of P) { let m = Infinity; for (const q of Q) m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])); g = Math.max(g, m); } return g; };
  let worst = [0];
  for (let w = -0.9; w <= 0.91; w += 0.06) {
    const items = F.sceneIn(0, F.ident(), w).items.filter((it) => it.kind === 'tris' && (it.key === 'seam0' || it.key === 'seam1'));
    for (let h = -0.8; h < 0.8; h += 0.02) { const A = section(items, h), B = section(items, h + 0.01); if (A.length && B.length) { const g = Math.max(gap(A, B), gap(B, A)); if (g > worst[0]) worst = [g, w, h]; } }
  }
  ok(worst[0] < 0.045, `four.js: the tunnels move continuously through every level slice (worst step ${worst[0].toFixed(3)} at w ${(+worst[1] || 0).toFixed(2)}, y ${(+worst[2] || 0).toFixed(2)}; the pinch at the middle was 0.25)`);
}

// ---- the deck: narration and context current, a script for every slide, headings that name their sections
{
  const { spawnSync } = await import('node:child_process');
  const { readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { dirname, join } = await import('node:path');
  const here = dirname(fileURLToPath(import.meta.url));
  const run = (...a) => spawnSync(process.execPath, a, { encoding: 'utf8' });
  let r = run(join(here, '..', 'deck', 'build-narration.mjs'), here, '--check');
  ok(r.status === 0, `exotic/narration.js is current (${(r.stderr || r.stdout).trim().split('\n').pop()})`);
  r = run(join(here, 'build-context.mjs'), '--check');
  ok(r.status === 0, `exotic/context.txt is current (${(r.stderr || r.stdout).trim()})`);
  const html = readFileSync(join(here, 'index.html'), 'utf8');
  const { LECTURE } = await import('./lecture.js');
  const slides = (html.match(/\n\s*ch: '/g) || []).length;
  ok(LECTURE.length === slides, `lecture.js has a script for every slide (${LECTURE.length} of ${slides})`);
  for (const [i, lines] of LECTURE.entries()) for (const l of lines) ok(!/[0-9ζπσ√½³⁴]/.test(l.say), `slide ${i + 1}: "say" is words only: ${l.say}`);
  const heads = [...html.matchAll(/<h[23]>([^<$]+)<\/h[23]>/g)].map((m) => m[1]);
  for (const m of html.matchAll(/\bt: '((?:[^'\\]|\\.)+)'/g)) heads.push(m[1].replace(/\\'/g, "'"));
  for (const h of heads) ok(!/^(why|what|how|watch|play|where to)\b/i.test(h.trim()) && !h.trim().endsWith('?'), `heading "${h}" should say what the section contains (law 14)`);
}

console.log(`${fail ? 'FAILED' : 'ok'}: ${pass} passed, ${fail} failed, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
