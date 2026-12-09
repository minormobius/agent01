// DICE's selftest: the lane maths (VEHICLE.md §11) and the traffic simulation, against their published results.
import * as L from '../js/lanes.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };

// 1. the cross-section: a ring of parking round a core of lanes; every space reachable
{
  const rows = [3, 4, 5, 6, 8].map((n) => ({ n, ...L.crossSection(n) }));
  const formula = rows.every((r) => r.park === 4 * (r.n - 1) && r.travel === (r.n - 2) ** 2);
  const reach = [3, 4, 5, 6, 8].every((n) => L.everySpaceReached(L.crossSection(n)));
  const s3 = L.perMetre(4, 2), s4 = L.perMetre(4, 3);
  ok(formula && reach && Math.abs(s4.spacesPerM / s3.spacesPerM - 6) < 1e-9,
    `a tube n × n lanes across parks its ring (4(n−1) rows) and drives its core ((n−2)²), every space next to a lane; a 12 m 4D street has ${s4.spacesPerM.toFixed(2)} spaces a metre and ${s4.lanes} lanes, a 12 m 3D street ${s3.spacesPerM.toFixed(2)} and ${s3.lanes}: six times the parking`);
}
// 2. round tubes: the straws problem's known optimum radii admit a configuration (feasibility)
{
  let worst = Infinity;
  for (const e of L.CIRCLES_IN_CIRCLE.filter((e) => e.k <= 9)) {
    const P = L.ringConfig(e.k);
    const fits = Math.max(...P.map((p) => Math.hypot(...p) + 1)) <= e.r + 1e-9;
    let gap = Infinity; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) gap = Math.min(gap, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) - 2);
    if (P.length !== e.k || !fits) worst = -1; else worst = Math.min(worst, gap);
  }
  ok(worst >= -1e-9, `round tubes: k = 1…9 lanes fit at the published optimal radii (2.15, 2.41, 2.70, 3, 3, 3.30, 3.61 half-pitches for 3…9); circles touching at worst ${worst.toExponential(1)}; no regular pattern until the hexagonal 0.907`);
}
// 3. crossings: in a 2D city every pair of crossing lanes meets; in a 3D one a quarter of the core runs free on every axis
{
  const exact = [1, 2, 3, 4, 5].every((m) => L.bestFree(m) === Math.floor((m * m) / 4));
  let clean = true, counts = true;
  for (const m of [2, 3, 4, 6, 8]) {
    const P = L.freePlan(m);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (L.conflicts(P[i], P[j])) clean = false;
    for (const ax of [0, 1, 2]) if (P.filter((l) => l.axis === ax).length !== Math.floor((m * m) / 4)) counts = false;
  }
  // all lanes of a full core, signals needed: every x-lane meets m of the y-lanes
  const m = 4, all = []; for (const ax of [0, 1, 2]) for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) all.push({ axis: ax, at: [a, b] });
  const meets = all.filter((l) => l.axis === 1 && L.conflicts({ axis: 0, at: [0, 0] }, l)).length;
  ok(exact && clean && counts && meets === m,
    `crossings: lanes on different axes meet only where they share a coordinate, so ⌊m²/4⌋ lanes a core m across can cross on all three axes without ever meeting (brute force for m ≤ 5, the plan checked to m = 8); a 2D city's crossing lanes always meet`);
}
console.log(`${fails ? '✗' : '✓'} dice: ${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
