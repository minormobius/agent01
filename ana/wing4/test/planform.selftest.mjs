// W2 P2's selftest: the screen solver against what is known in closed form, and the data file against the solver.
import { readFileSync } from 'node:fs';
import * as P from '../js/planform.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };
// the inner integral, exact, against a brute-force sum, inside and outside the triangle and either orientation
{
  const A = [0, 0], B = [1, 0.2], C = [0.3, 0.9], n = 600, ar = 0.5 * Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]));
  const brute = (px, py) => { let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { const u = (i + 1 / 3) / n, v = (j + 1 / 3) / n; s += 1 / Math.hypot(A[0] + u * (B[0] - A[0]) + v * (C[0] - A[0]) - px, A[1] + u * (B[1] - A[1]) + v * (C[1] - A[1]) - py); } return (s * ar) / ((n * n) / 2); };
  let worst = 0;
  for (const p of [[0.4, 0.35], [2, 1], [-0.5, 0.3], [1.5, 0.3], [0.5, -1]]) worst = Math.max(worst, Math.abs(P.triPotential(A, B, C, ...p) / brute(...p) - 1), Math.abs(P.triPotential(A, C, B, ...p) / brute(...p) - 1));
  ok(worst < 2e-3, `∫T dA/|x − p| by the edge formula agrees with a 180,000-point sum inside and outside the triangle, either way round (worst ${(worst * 100).toFixed(2)}%, the sum's own error)`);
}
// the disc: Lamb's 8/3, approached from below as the mesh refines (Galerkin on a maximum principle)
const d = [4, 6, 8].map((N) => P.addedMass(P.starMesh(P.disc, N)).M);
ok(d[0] < d[1] && d[1] < d[2] && d[2] < 8 / 3, `disc: M′ = ${d.map((x) => x.toFixed(4)).join(' < ')} < 8/3, from below, as a lower bound must`);
const rich = (16 * d[2] - 9 * d[1]) / 7; // error ∝ N^-2, from N = 6 and 8
ok(Math.abs(rich / (8 / 3) - 1) < 2e-3, `disc: extrapolated from N = 6 and 8, M′ = ${rich.toFixed(4)}, Lamb's 8/3 a³ = 2.6667 within 0.2%`);
// g on the disc is (4/π)√(1 − r²)
{
  const m = P.starMesh(P.disc, 8), r = P.addedMass(m);
  let worst = 0;
  m.nodes.forEach(([x, y], i) => { const r2 = x * x + y * y; if (r2 < 0.8) worst = Math.max(worst, Math.abs(r.g[i] - (4 / Math.PI) * Math.sqrt(1 - r2))); });
  ok(worst < 0.03, `disc: the potential jump is (4/π)√(a² − r²) to ${worst.toFixed(3)} (of 1.27) inside r² < 0.8`);
}
// an ellipse, which the solver was not tuned on: shape dependence, not just a constant
{
  const e = [6, 8].map((N) => P.addedMass(P.starMesh(P.ellipse(1, 0.5), N)).M), x = (16 * e[1] - 9 * e[0]) / 7, ex = P.ellipseExact(1, 0.5);
  ok(Math.abs(x / ex - 1) < 3e-3, `ellipse b/a = 0.5: M′ = ${x.toFixed(4)} against (4π/3)ab²/E(k) = ${ex.toFixed(4)}`);
  ok(Math.abs(P.ellipticE(0) - Math.PI / 2) < 1e-15 && Math.abs(P.ellipticE(Math.sqrt(0.5)) - 1.3506438810476755) < 1e-13, 'E(k) by the AGM: E(0) = π/2, E(1/√2) = 1.350643881047676');
}
// the square: the tabulated broadside added mass of a square plate, C_A = 0.579 × ρπs³/4 = 0.4547 ρs³
{
  const s = [6, 8].map((N) => P.addedMass(P.starMesh(P.rectangle(1, 1), N)).M), x = (16 * s[1] - 9 * s[0]) / 7;
  ok(Math.abs(x / 8 / 0.4547 - 1) < 5e-3, `square, side 2: M′ = ${x.toFixed(4)} = ${(x / 8).toFixed(4)} ρs³, against the table's 0.4547 (C_A 0.579, given to 3 figures)`);
}
// the data file: every row comes from this solver, the disc is the best, and the ring is worse the thinner it is
{
  const D = JSON.parse(readFileSync(new URL('../data/p2.json', import.meta.url))).rows;
  const disc = D.find((r) => r.shape === 'disc');
  ok(D.every((r) => r.merit <= disc.merit + 1e-9), `data/p2.json: no planform of the ${D.length} beats the disc at equal span area (${D.map((r) => `${r.shape} ${r.merit.toFixed(3)}`).join(', ')})`);
  const ring = D.filter((r) => r.shape.startsWith('annulus')).map((r) => r.merit);
  ok(ring.every((m, i) => i === 0 || m < ring[i - 1]), 'and the ring wing loses more the thinner its ring');
  const r = D.find((x) => x.shape === 'ellipse b/a = 0.5'), again = P.addedMass(P.starMesh(P.ellipse(1, 0.5), 8)).M;
  ok(Math.abs(again - r.M_N) < 1e-12, 'its ellipse row recomputes to the digit from this file (the data is this solver\'s)');
}
console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
