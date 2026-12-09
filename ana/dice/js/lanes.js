// LANES: what a road's cross-section holds, in a 2D city (our world: a road is a strip) and a 3D one (a 4D world: a
// road is a tube). No DOM. The write-up is ../../drive/VEHICLE.md §9; the checks are ../test/dice.selftest.mjs.
//
// A lane is a line along the road; a cross-section through the road is a map of its lanes. Cars that must not tip are
// about as wide one way across as the other (VEHICLE.md §3), so their cross-sections are squares, and a road of side
// W holds an n × n grid of lane cells (n = ⌊W/d⌋, pitch d). In a 2D city the cross-section is a segment: n cells.

export const PITCH = 3.0;          // m, one lane cell: a 2.4 m car and its clearance

/** The cells of a road's cross-section and what each is for: the ring parks (the kerb is the tube's whole sheath),
 *  the core carries traffic. dim = 2 (a strip of n) or 3 (a tube of n × n). */
export function crossSection(n, dim = 3) {
  const cells = [];
  if (dim === 2) {
    for (let i = 0; i < n; i++) cells.push({ c: [i], park: n >= 3 && (i === 0 || i === n - 1) });
  } else {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cells.push({ c: [i, j], park: n >= 3 && (i === 0 || j === 0 || i === n - 1 || j === n - 1) });
  }
  const park = cells.filter((c) => c.park).length, travel = cells.length - park;
  return { n, dim, cells, park, travel };
}
/** Every parking cell must be reachable: next to a travel cell, edge or corner (a 4D car changes lane any way across). */
export function everySpaceReached(cs) {
  const travel = cs.cells.filter((c) => !c.park);
  return cs.cells.filter((c) => c.park).every((p) => travel.some((t) => Math.max(...p.c.map((v, k) => Math.abs(v - t.c[k]))) <= 1));
}
/** Parking spaces per metre of street (one car length + gap per space) and lanes, against a 3D street as wide. */
export function perMetre(n, dim = 3, slot = 5.5) {
  const cs = crossSection(n, dim);
  return { spacesPerM: cs.park / slot, lanes: cs.travel };
}

// ---- round tubes: the straws problem --------------------------------------------------------------------------------
// Unit circles in the smallest circle: the container's radius, for k = 1..10. Optimal values from the literature
// (Graham, Lubachevsky et al. 1998; Friedman's Packing Center), closed forms where known. The selftest checks that a
// configuration of each size fits (feasibility); optimality is cited, not proved here.
export const CIRCLES_IN_CIRCLE = [
  { k: 1, r: 1 }, { k: 2, r: 2 }, { k: 3, r: 1 + 2 / Math.sqrt(3) }, { k: 4, r: 1 + Math.SQRT2 },
  { k: 5, r: 1 + 1 / Math.sin(Math.PI / 5) }, { k: 6, r: 3 }, { k: 7, r: 3 }, { k: 8, r: 1 + 1 / Math.sin(Math.PI / 7) },
  { k: 9, r: 1 + Math.sqrt(2 * (2 + Math.SQRT2)) }, { k: 10, r: 3.813026 },
];
/** A configuration for k = 1..9 (rings round a centre or not), centres of unit circles. */
export function ringConfig(k) {
  const ring = (m, R, off = 0) => Array.from({ length: m }, (_, i) => [R * Math.cos(off + (2 * Math.PI * i) / m), R * Math.sin(off + (2 * Math.PI * i) / m)]);
  if (k === 1) return [[0, 0]];
  if (k <= 5) return ring(k, 1 / Math.sin(Math.PI / k));
  if (k === 6) return ring(6, 2);                           // 6 round the rim of radius 3 (also 7 with a centre)
  if (k <= 8) return [[0, 0], ...ring(k - 1, 1 / Math.sin(Math.PI / (k - 1)))];
  if (k === 9) return [[0, 0], ...ring(8, 1 / Math.sin(Math.PI / 8))];
  return null;
}
/** The lane count of a round tube of radius ρ (in units of half a lane pitch): the largest k whose packing fits. */
export const lanesInRoundTube = (rho) => CIRCLES_IN_CIRCLE.filter((e) => e.r <= rho + 1e-12).reduce((m, e) => Math.max(m, e.k), 0);

// ---- crossings ------------------------------------------------------------------------------------------------------
// Where roads on different axes meet, a cell of one road's cross-section is a line through the node. In a 2D city an
// x-lane (at height y = a) and a y-lane (x = c) always meet, at (c, a): every crossing conflicts, so a node needs
// signals or a bridge. In a 3D city an x-lane is a line (y = a, z = b) and a y-lane (x = c, z = e): they meet only if
// b = e. Lines in 3D space generally miss each other, and lanes can be laid out so that through traffic on all three
// axes never meets at all. The free plan: x-lanes use y ∈ Yx, z ∈ Zx; y-lanes x ∈ Xy, z ∈ Zy; z-lanes x ∈ Xz,
// y ∈ Yz; with Zx ∩ Zy = Yx ∩ Yz = Xy ∩ Xz = ∅. Lanes per axis: |Yx||Zx|, |Xy||Zy|, |Xz||Yz|. Their product is
// (|Yx||Yz|)(|Zx||Zy|)(|Xy||Xz|) ≤ (⌊m/2⌋⌈m/2⌉)³ on m cells a side, so the best is ⌊m²/4⌋ each: a quarter of the core.

/** Do two lanes conflict in a node? A lane: { axis: 0|1|2, at: the other two coordinates in axis order }. */
export function conflicts(A, B) {
  if (A.axis === B.axis) return false;                       // parallel: separate cells never meet
  const third = 3 - A.axis - B.axis;                         // the coordinate both lanes fix
  const get = (L, ax) => L.at[[0, 1, 2].filter((k) => k !== L.axis).indexOf(ax)];
  return get(A, third) === get(B, third);
}
/** The free plan for an m × m core (cells 0..m−1 on each axis): every axis gets ⌊m/2⌋⌈m/2⌉ lanes, none meeting. */
export function freePlan(m) {
  const h = Math.floor(m / 2), lo = [...Array(h).keys()], hi = [...Array(m - h).keys()].map((i) => i + h);
  // x-lanes: y ∈ hi, z ∈ lo; y-lanes: x ∈ lo, z ∈ hi; z-lanes: x ∈ hi, y ∈ lo (each pair of axes splits a coordinate)
  const lanes = [];
  for (const y of hi) for (const z of lo) lanes.push({ axis: 0, at: [y, z] });
  for (const x of lo) for (const z of hi) lanes.push({ axis: 1, at: [x, z] });
  for (const x of hi) for (const y of lo) lanes.push({ axis: 2, at: [x, y] });
  return lanes;
}
/** Brute force, small m: the best min-over-axes lane count of any conflict-free choice (projections suffice: a lane
 *  set conflicts only through the coordinates it uses). */
export function bestFree(m) {
  const subsets = [...Array(1 << m).keys()], size = (s) => s.toString(2).split('').filter((c) => c === '1').length;
  let best = 0;
  for (const Zx of subsets) for (const Yx of subsets) {
    const Zy = ((1 << m) - 1) & ~Zx, Yz = ((1 << m) - 1) & ~Yx;          // the rest go to the others: never worse
    for (const Xy of subsets) { const Xz = ((1 << m) - 1) & ~Xy; best = Math.max(best, Math.min(size(Yx) * size(Zx), size(Xy) * size(Zy), size(Xz) * size(Yz))); }
  }
  return best;
}
