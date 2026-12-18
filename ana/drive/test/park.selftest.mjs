// PARK's selftest: the claims of ../PARKING.md, each checked on the car model (exact arcs), not on the formulas alone.
import * as P from '../ed/js/park.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };
const TAU = 2 * Math.PI, wrap = (x) => x - TAU * Math.round(x / TAU);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// P1a. the cap manoeuvre: closes, twists by θ, and is exactly as long as the bound
{
  let gap = 0, terr = 0, lerr = 0;
  for (const th of [0.05, 0.5, 1, 2, Math.PI, -1, -2.5]) {
    const m = P.capManoeuvre(th, 4000), { S, L } = P.run(m.segs), t = P.twistAt(S);
    gap = Math.max(gap, t.gap, t.off); terr = Math.max(terr, Math.abs(wrap(t.twist - th))); lerr = Math.max(lerr, Math.abs(L - P.bound(th)));
  }
  ok(gap < 1e-6 && terr < 1e-6 && lerr < 1e-6,
    `P1 upper: the cap manoeuvre (heading once round a circle, gears + − + − by quarter) returns to place and heading (${gap.toExponential(1)}), twists by θ (${terr.toExponential(1)} rad) and is √(θ(4π−θ))·R long, for θ from −2.5 to π; a half-turn twist costs ${P.bound(Math.PI).toFixed(3)}R`);
}
// P1b. the lemma the bound rests on: the twist is the area the heading's loop encloses (mod 2π), whatever the gears
{
  let worst = 0;
  for (let k = 0; k < 20; k++) {
    const n = 3 + Math.floor(rnd() * 6), pts = [[1, 0, 0]];
    for (let i = 1; i < n; i++) { const v = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1], m = Math.hypot(...v); pts.push(v.map((x) => x / m)); }
    // subdivide each edge along its great circle so the polygon is the curve the car drives
    const dense = [];
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; for (let j = 0; j < 64; j++) { const f = j / 64, v = a.map((x, q) => x * (1 - f) + b[q] * f), m = Math.hypot(...v); dense.push(v.map((x) => x / m)); } }
    const gear = (s) => (Math.sin(13 * s + k) > 0 ? 1 : -1);
    const { segs } = P.driveCurve(dense, 6000, gear), { S } = P.run(segs), t = P.twistAt(S);
    worst = Math.max(worst, Math.abs(wrap(t.twist - P.sphereArea(dense))));
  }
  ok(worst < 1e-5, `P1 lemma: on 20 random heading loops driven with random reversing, the twist is the enclosed area on the sphere mod 2π (worst ${worst.toExponential(1)} rad: Gauss–Bonnet; reversing doesn't change it)`);
}
// P1c. the inequality used: ℓ² ≥ A(4π − A) for closed curves on the unit sphere (Bernstein–Schmidt), on random polygons
{
  let worst = Infinity;
  for (let k = 0; k < 2000; k++) {
    const n = 3 + Math.floor(rnd() * 8), pts = [];
    const c = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1], spread = rnd() * 2;
    for (let i = 0; i < n; i++) { const v = c.map((x) => x + spread * (rnd() * 2 - 1)), m = Math.hypot(...v); pts.push(v.map((x) => x / m)); }
    let ell = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ell += Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))); }
    let A = Math.abs(P.sphereArea(pts)); A = Math.min(A, 4 * Math.PI - A);
    worst = Math.min(worst, ell * ell - A * (4 * Math.PI - A));
  }
  ok(worst >= -1e-9, `P1 inequality: 2,000 random spherical polygons all satisfy ℓ² ≥ A(4π − A) (smallest slack ${worst.toExponential(1)})`);
}
// P1d. the twist alone is Boscain & Rossi's sub-Riemannian distance on SO(3) (2008, Theorem 2, read on SU(2)):
// the frame (h, r, a) is a point of SO(3) steered by two unit-rate rotations (h toward r, h toward a), the k+p
// structure with k the twist. On SU(2), d(Id, diag(α, ᾱ)) = 2√(arg α (2π − arg α)), arg α ∈ [0, 2π]; a twist by θ
// lifts to α = e^{iθ/2} and to −e^{iθ/2}, and SO(3)'s distance is the smaller. Equal to bound(θ) everywhere.
{
  const br = (argA) => { const a = ((argA % TAU) + TAU) % TAU; return 2 * Math.sqrt(a * (TAU - a)); };
  let worst = 0;
  for (let k = 0; k <= 400; k++) {
    const th = -TAU + (2 * TAU * k) / 400, d = Math.min(br(th / 2), br(th / 2 + Math.PI));
    worst = Math.max(worst, Math.abs(d - P.bound(th)));
  }
  ok(worst < 1e-12, `P1 is known without position: Boscain & Rossi's SO(3) distance to a twist θ equals the bound for θ from −2π to 2π (worst ${worst.toExponential(1)}); the cap manoeuvre shows the reverse gear closes position at no extra length`);
}
// P2. forward only: θ comes at third order and length at second, so the cost of a small twist goes as θ^(2/3)
{
  const eq = (N) => 2 * N * Math.sin(Math.PI / N), r1 = P.forwardAlong(-0.05), r2 = P.forwardAlong(-0.1);
  const tw = r2.twist / r1.twist, dl = (r2.L - eq(2048)) / (r1.L - eq(2048));
  const e = -0.3147, r = P.forwardAlong(e, 4096), drv = P.driveCurve(r.P, 20000), run = P.run(drv.segs), t = P.twistAt(run.S);
  const c = (r.L - eq(4096)) / Math.pow(0.1, 2 / 3);
  ok(Math.abs(tw - 8) < 0.3 && Math.abs(dl - 4) < 0.1 && Math.abs(t.twist - 0.1) < 1e-3 && t.gap < 1e-3 && Math.abs(c - 3.2) < 0.1,
    `P2 forward only: doubling the shape's size multiplies the twist by ${tw.toFixed(2)} (cube: 8) and the extra length by ${dl.toFixed(2)} (square: 4); the best shape found twists by ${t.twist.toFixed(4)} driven forward only, closes to ${t.gap.toExponential(1)}, and is 2π + ${c.toFixed(2)}·θ^(2/3) long (${run.L.toFixed(3)}R, against ${P.bound(0.1).toFixed(3)}R with reverse)`);
}
console.log(`${fails ? '✗' : '✓'} park: ${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
