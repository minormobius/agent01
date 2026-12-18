// CAR⁴: a car for a four-dimensional world, worked out from the wheel up (theory: ../VEHICLE.md).
//
// The ground is 3D (forward, right, ana); up is the fourth direction. Ground vectors here are [x, y, z]; a point of the
// car in its own frame is [x forward, y right, z ana, u up]. A rotation turns a plane and holds the plane orthogonal to
// it still, so a wheel spinning in (forward, up) has a whole plane for an axle: the natural wheel is a DRUM, a disc in
// (forward, up) times a square in (right, ana). A thin DISC wheel is the same with the square shrunk to a tyre's width.
// The car's heading is a point on a sphere (any direction of the 3D ground), so it steers with a stick, not a wheel:
// steer = [right, ana], its length the lock, its direction the way the heading turns. Node-only; no DOM.

export const RHO = 0.45;            // wheel radius (m)
export const LOCK = 0.6;            // full steering lock (rad, 34°)
export const COM_H = 0.85;          // centre of mass above the ground (m)
const DISC = [0.08, 0.08];          // a thin tyre's half-widths, right and ana

// layouts: where the wheels are, which steer (+1 with the stick, −1 against it, 0 fixed), the drums' half-widths
export const LAYOUTS = {
  two: { name: 'two drums', note: 'a drum at each end, as wide as the car', drum: [0.8, 0.8],
    wheels: [{ p: [1.55, 0, 0], steer: 1 }, { p: [-1.55, 0, 0], steer: 0 }] },
  trike: { name: 'trike⁴', note: 'one wheel steering in front, three in a triangle behind: the fewest points that stand', drum: [0.28, 0.28],
    wheels: [{ p: [1.6, 0, 0], steer: 1 }, ...[90, 210, 330].map((d) => ({ p: [-1.5, 0.9 * Math.cos((d * Math.PI) / 180), 0.9 * Math.sin((d * Math.PI) / 180)], steer: 0 }))] },
  octa: { name: 'octa (six)', note: 'a pair in each ground direction: front and back steer against each other, the four round the middle are fixed', drum: [0.26, 0.26],
    wheels: [{ p: [1.75, 0, 0], steer: 1 }, { p: [-1.75, 0, 0], steer: -1 }, { p: [0, 1.05, 0], steer: 0 }, { p: [0, -1.05, 0], steer: 0 }, { p: [0, 0, 1.05], steer: 0 }, { p: [0, 0, -1.05], steer: 0 }] },
  box: { name: 'box (eight)', note: 'a wheel at each corner of a box: four steer in front, four fixed behind', drum: [0.24, 0.24],
    wheels: [1, -1].flatMap((x) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([y, z]) => ({ p: [1.5 * x, 0.95 * y, 0.95 * z], steer: x > 0 ? 1 : 0 }))) },
};

// ---- vectors -------------------------------------------------------------------------------------------------------
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const add = (a, b) => a.map((x, i) => x + b[i]);
export const sub = (a, b) => a.map((x, i) => x - b[i]);
export const mul = (a, k) => a.map((x) => x * k);
export const norm = (a) => Math.sqrt(dot(a, a));
export const unit = (a) => mul(a, 1 / (norm(a) || 1));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Turn every vector of `frame` by angle th in the plane (e1, e2) (e1, e2 orthonormal): e1 goes toward e2. */
export function turnIn(v, e1, e2, th) {
  const p = dot(v, e1), q = dot(v, e2), c = Math.cos(th) - 1, s = Math.sin(th);
  return v.map((x, i) => x + c * (p * e1[i] + q * e2[i]) + s * (p * e2[i] - q * e1[i]));
}

// ---- the car -------------------------------------------------------------------------------------------------------
/** A car at rest at `p`, heading h, its right r and ana a (ground vectors, orthonormal). */
export function makeCar(layout = 'two', wheel = 'drum', p = [0, 0, 0]) {
  return { layout, wheel, p: [...p], h: [1, 0, 0], r: [0, 1, 0], a: [0, 0, 1], v: 0, steer: [0, 0], roll: 0, odo: 0, n: 0 };
}
/** The wheels of a car: position, steer sign, half-widths. */
export function wheelsOf(car) {
  const L = LAYOUTS[car.layout];
  return L.wheels.map((w) => ({ ...w, half: car.wheel === 'drum' ? L.drum : DISC }));
}
/** Where the car turns about: the fixed wheels' plate x0, the steering wheels' x, and the wheelbase between. A turn is
 *  a rotation of the ground in the plane (forward, û), and that fixes a LINE: the turn's axis, lying in the plate of
 *  the fixed wheels, at R = wheelbase / tan(lock) along û. If the fixed wheels are not all in one plate, no axis
 *  satisfies them all and some must scrub (`scrubs`). */
export function geometry(car) {
  const W = wheelsOf(car), fixed = W.filter((w) => w.steer === 0), fwd = W.filter((w) => w.steer === 1);
  const x0 = fixed.length ? fixed.reduce((s, w) => s + w.p[0], 0) / fixed.length : 0;
  const xf = fwd.reduce((s, w) => s + w.p[0], 0) / fwd.length;
  return { x0, xf, base: xf - x0, scrubs: fixed.some((w) => Math.abs(w.p[0] - x0) > 1e-9), rmin: (xf - x0) / Math.tan(LOCK) };
}
/** The stick as a lock angle and a direction in the car's own (right, ana): û = [0, ur, ua] in the car frame. */
export function lockOf(steer) {
  const m = Math.hypot(steer[0], steer[1]);
  return m < 1e-6 ? { d: 0, u: [0, 1, 0] } : { d: Math.min(1, m) * LOCK, u: [0, steer[0] / m, steer[1] / m] };
}
/** The turn's axis for a stick (car frame): a point c and direction w, and the radius R at the fixed plate. */
export function turnAxis(car, steer = car.steer) {
  const g = geometry(car), { d, u } = lockOf(steer);
  if (d === 0) return null;
  const R = g.base / Math.tan(d);
  return { c: [g.x0, R * u[1], R * u[2]], w: [0, -u[2], u[1]], u, R };
}
/** Each wheel's heading as the stick sets it, and the heading it ought to have to roll without scrub (Ackermann: its
 *  velocity in the turn, ω × its offset from the axis). Car frame; err in radians. */
export function wheelHeadings(car, steer = car.steer) {
  const { d, u } = lockOf(steer), ax = turnAxis(car, steer);
  return wheelsOf(car).map((w) => {
    const head = [Math.cos(w.steer * d), u[1] * Math.sin(w.steer * d), u[2] * Math.sin(w.steer * d)];
    let ideal = [1, 0, 0];
    if (ax) { const q = sub(w.p, ax.c); ideal = unit(sub(mul(ax.u, q[0]), mul([1, 0, 0], dot(q, ax.u)))); }
    return { ...w, head, ideal, err: Math.acos(Math.max(-1, Math.min(1, dot(head, ideal)))) };
  });
}

/** Contact: each wheel's patch on the ground as corner points (car frame, ground coordinates). A drum's patch is a
 *  rectangle in (right, ana); a disc's is nearly a point. */
export function contacts(car, steer = car.steer) {
  return wheelHeadings(car, steer).flatMap((w) => {
    const l1 = unit(sub([0, 1, 0], mul(w.head, w.head[1]))), l2 = cross(w.head, l1);   // the patch's two lateral axes, ⊥ head
    return [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => add(w.p, add(mul(l1, i * w.half[0]), mul(l2, j * w.half[1]))));
  });
}
/** Static stability: the convex hull of the contacts must enclose the point under the centre of mass, in all three
 *  ground directions (4 points not in one plane at least, against 3 not in a line on a 2D ground). margin is the
 *  shortest way from that point to the hull's boundary; the car tips when leaned by atan(margin / COM_H). */
export function stability(car, steer = [0, 0]) {
  const P = [];
  for (const q of contacts(car, steer)) if (!P.some((p) => norm(sub(p, q)) < 1e-6)) P.push(q);
  const faces = []; let margin = Infinity;
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) {
    let n = cross(sub(P[j], P[i]), sub(P[k], P[i])); const m = norm(n); if (m < 1e-9) continue; n = mul(n, 1 / m);
    let pos = 0, neg = 0;
    for (let l = 0; l < P.length; l++) { const s = dot(n, sub(P[l], P[i])); if (s > 1e-7) pos++; else if (s < -1e-7) neg++; }
    if (pos && neg) continue;
    if (!pos && !neg) continue;                                   // all coplanar: no volume
    if (pos) n = mul(n, -1);                                       // outward
    faces.push([P[i], P[j], P[k]]);
    margin = Math.min(margin, -dot(n, sub([0, 0, 0], P[i])));
  }
  if (!faces.length || margin === Infinity) margin = 0;
  margin = Math.max(0, margin);
  const tip = Math.atan2(margin, COM_H);
  return { points: P, faces, margin, tip, verdict: tip > 0.26 ? 'stands' : tip > 0.14 ? 'tippy' : 'falls at a nudge: it must be balanced, like a bike' };
}

// ---- driving -------------------------------------------------------------------------------------------------------
/** One step of the kinematic car: the reference point (on the fixed plate) rolls along h; with lock d toward û, the
 *  frame turns in the plane (h, û) at v·tan(d)/base and the point moves on the exact arc. */
export function step(car, dt, { go = 0, brake = 0, steer = car.steer } = {}) {
  car.steer = steer;
  const acc = go * 4.5 - brake * 9 * Math.sign(car.v || 1) - 0.05 * car.v - 0.0016 * car.v * Math.abs(car.v);
  car.v = Math.max(-4, Math.min(26, car.v + acc * dt));
  if (brake && Math.abs(car.v) < 0.3 && !go) car.v = 0;
  return arc(car, car.v * dt, steer);
}
/** Drive the car a signed distance ds with the stick held: an exact circular arc of radius base / tan(lock). */
export function arc(car, ds, steer = car.steer) {
  const { d, u } = lockOf(steer), g = geometry(car);
  if (d > 1e-6 && ds !== 0) {
    const R = g.base / Math.tan(d), th = ds / R, uw = add(mul(car.r, u[1]), mul(car.a, u[2]));
    car.p = add(car.p, add(mul(car.h, R * Math.sin(th)), mul(uw, R * (1 - Math.cos(th)))));
    const h0 = car.h;
    car.h = turnIn(car.h, h0, uw, th); car.r = turnIn(car.r, h0, uw, th); car.a = turnIn(car.a, h0, uw, th);
  } else car.p = add(car.p, mul(car.h, ds));
  car.roll += ds / RHO; car.odo += Math.abs(ds);
  if (++car.n % 64 === 0) orthonormalise(car);
  return car;
}
export function orthonormalise(car) {
  car.h = unit(car.h); car.r = unit(sub(car.r, mul(car.h, dot(car.r, car.h)))); car.a = cross(car.h, car.r);
}
/** The twist: how far the car's right has turned about its heading, against where it would be if the heading had come
 *  straight (along a great circle) from h0. Drive a loop on the sphere of headings and this is the solid angle the loop
 *  encloses: the holonomy. Radians, positive from right toward ana. */
export function twist(car, h0 = [1, 0, 0], r0 = [0, 1, 0]) {
  const c = dot(h0, car.h); if (c < -0.999) return NaN;
  const ax = cross(h0, car.h), s = norm(ax);
  let rr = r0;
  if (s > 1e-9) { const e2 = unit(sub(car.h, mul(h0, c))); rr = turnIn(r0, h0, e2, Math.atan2(s, c)); }
  return Math.atan2(dot(cross(rr, car.r), car.h), dot(rr, car.r));
}
/** A target's bearing in the driver's own sky: angle off the heading, and which way (radians, 0 = right, π/2 = ana). */
export function bearing(car, q) {
  const d = sub(q, car.p), m = norm(d); if (m < 1e-9) return { off: 0, dir: 0, dist: 0 };
  const f = dot(d, car.h) / m, x = dot(d, car.r) / m, y = dot(d, car.a) / m;
  return { off: Math.acos(Math.max(-1, Math.min(1, f))), dir: Math.atan2(y, x), dist: m, side: [x, y] };
}
/** The trainer's autopilot: point the stick at the target in the driver's sky, harder the further off it is. */
export function pilot(car, q, cruise = 9) {
  const b = bearing(car, q), k = Math.min(1, b.off * 2.2), m = Math.hypot(...b.side) || 1;
  const slow = b.off > 0.9 ? 4 : cruise;
  return { steer: [(b.side[0] / m) * k, (b.side[1] / m) * k], go: car.v < slow ? 1 : 0, brake: car.v > slow + 2 ? 0.6 : 0 };
}

// ---- twisting in place: the mechanisms (VEHICLE.md §7, "A mechanism that twists") -----------------------------------
// The twist turns the car in its (right, ana) plane and holds (forward, up) still: the line along the heading under the
// centre stays put, and a point at lateral offset (y right, z ana) moves at ω·(−z, y). Kinematics only: each wheel's
// patch is sampled, the wheel rolls freely along its heading at whatever rate suits it best, and whatever velocity is
// left over is sliding. Loads shared evenly; Coulomb friction μN on the slide.
export const MU = 0.9, MASS = 1200, G = 9.81;
const J = (v) => [0, -v[2], v[1]];                                    // velocity of a body point per unit twist rate
export const MECHS = {
  drive: { name: 'drive it', note: 'no hardware: earn the twist from holonomy, the shortest way (PARKING.md P1): the heading once round a circle on the sphere, forward, reverse, forward, reverse.' },
  skid: { name: 'skid steer', note: 'a tank\'s trick: drive the wheels at different speeds. Every wheel pushes along the heading, and a push along the heading turns the car about the heading not at all.' },
  bearing: { name: 'twist bearing', note: 'a turntable in each hub, in the (right, ana) plane: the wheels stand still on the ground and a motor turns the body between them. Free for wheels on the heading line; the rest are dragged sideways.' },
  carousel: { name: 'carousel', note: 'every wheel off the heading line steers to roll round it (square to its offset, 90° at full), as heavy transporters and Hyundai\'s e-Corner do; wheels on the line pivot on a hub bearing.' },
  turntable: { name: 'turntable', note: 'the bay does it: a cylinder in the ground, turning about the bay\'s long axis, carries every wheel round.' },
};
/** Each wheel's state for a twist mechanism: heading d and patch axes e1, e2 (car frame), whether it sits on a hub
 *  bearing, its slide per radian of twist (mean and worst over its patch, metres), and what it can push with.
 *  tw (the twist so far) only turns the patches of wheels on bearings, which stay put in the world. `rolls`: something
 *  pushes the twist and every wheel's centre rolls true; what is left is the patch's width scrubbing, as in any turn
 *  (VEHICLE.md §6). */
export function twistPlan(car, mech, { lock = Math.PI / 2, tw = 0, n = 12 } = {}) {
  const W = wheelsOf(car), N = (MASS * G) / W.length, Y = [0, 1, 0], Z = [0, 0, 1], X = [1, 0, 0];
  const wheels = W.map((w) => {
    const off = Math.hypot(w.p[1], w.p[2]), onLine = off < 1e-9;
    let d = X, e1 = Y, e2 = Z, bearing = false, steer = 0;
    if (mech === 'bearing' || (mech === 'carousel' && onLine)) { bearing = true; e1 = turnIn(Y, Y, Z, -tw); e2 = turnIn(Z, Y, Z, -tw); }
    else if (mech === 'carousel') { const t = unit(J(w.p)); steer = Math.min(lock, Math.PI / 2); d = turnIn(X, X, t, steer); e1 = turnIn(Y, X, t, steer); e2 = turnIn(Z, X, t, steer); }
    const pts = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pts.push(add(w.p, add(mul(e1, ((2 * i + 1) / n - 1) * w.half[0]), mul(e2, ((2 * j + 1) / n - 1) * w.half[1]))));
    const vel = pts.map((q) => (mech === 'turntable' ? [0, 0, 0] : J(bearing ? w.p : q)));
    const s = vel.reduce((t, v) => t + dot(v, d), 0) / vel.length;   // the rolling rate that leaves the least slide
    const slide = vel.map((v) => norm(sub(v, mul(d, s))));
    const vc = mech === 'turntable' ? [0, 0, 0] : J(w.p), centre = norm(sub(vc, mul(d, dot(vc, d))));
    const grip = bearing ? MU * N * pts.reduce((t, q) => t + norm(sub(q, w.p)), 0) / pts.length : 0;
    return { ...w, d, e1, e2, bearing, steer, onLine, roll: s, slideMean: slide.reduce((a, b) => a + b, 0) / slide.length,
      slideMax: Math.max(...slide), centre, lever: w.p[1] * d[2] - w.p[2] * d[1], grip, N };
  });
  const worst = Math.max(...wheels.map((w) => w.slideMean)), energy = wheels.reduce((t, w) => t + MU * w.N * w.slideMean, 0);
  // can anything push the twist? a wheel's drive force along d has twist lever y·d_z − z·d_y; a hub motor reacts on
  // its patch's grip; a turntable is driven from the ground
  const lever = Math.max(...wheels.map((w) => Math.abs(w.lever))), grip = wheels.reduce((t, w) => t + w.grip, 0);
  const pushes = mech === 'turntable' || mech === 'drive' || lever > 1e-9 || grip > 0;
  const R = Math.max(...wheels.flatMap((w) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => Math.hypot(...add(w.p, add(mul(w.e1, i * w.half[0]), mul(w.e2, j * w.half[1]))).slice(1)))));
  const xs = wheels.flatMap((w) => [w.p[0] - RHO, w.p[0] + RHO]);
  const centres = Math.max(...wheels.map((w) => w.centre));
  return { mech, wheels, worst, energy, lever, grip, pushes, centres, rolls: pushes && centres < 1e-9, table: { radius: R, length: Math.max(...xs) - Math.min(...xs) } };
}
/** Turn the car about its own heading by dth (right toward ana), in place: the frame turns in its (right, ana) plane. */
export function twistBy(car, dth) {
  const r0 = car.r, a0 = car.a;
  car.r = turnIn(r0, r0, a0, dth); car.a = turnIn(a0, r0, a0, dth); car.tw = (car.tw || 0) + dth;
  return car;
}
/** A car parked twisted: at the origin, facing +x, its right turned by th from +y toward ana (+z), so untwisting it by
 *  -th squares it up. */
export function twistedCar(layout, wheel, th) {
  const c = makeCar(layout, wheel); twistBy(c, th); c.tw = 0; return c;
}

// ---- the lessons ---------------------------------------------------------------------------------------------------
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export const LESSONS = [
  { id: 'go', name: '1 · go', brief: 'W to go, S to brake. Drive through the gates ahead.', gates: [[30, 0, 0], [75, 0, 0]] },
  { id: 'right', name: '2 · right', brief: 'Push the stick right (→ or D) and the heading turns right, in the slice you see.', gates: [[30, 0, 0], [55, 16, 0], [60, 48, 0]] },
  { id: 'ana', name: '3 · ana', brief: 'The next gate is ana of you: out of the slice, so you cannot see it. The sphere can. Push the stick up (↑) to turn ana, and the slice turns with you until the gate comes into view.', gates: [[30, 0, 0], [55, 0, 16], [60, 0, 48]] },
  { id: 'between', name: '4 · between', brief: 'A heading can turn any way at all: the stick points it. Put the stick on the yellow dot in the sphere.', gates: [[30, 10, 10], [52, 34, 30], [50, 62, 66], [80, 70, 90]] },
  { id: 'twist', name: '5 · the twist', brief: 'Right a quarter turn, ana a quarter turn, then back to where you started heading. You end facing the way you began, and your right has turned a quarter turn about it. Nobody twisted the car: the turns did.', gates: [[20, 0, 0], [34, 14, 0], [34, 30, 0], [34, 44, 14], [34, 44, 30], [48, 44, 44], [80, 44, 44]], twist: true },
  { id: 'lot', name: '6 · the lot', brief: 'Eight gates anywhere in a ball of ground 120 m round. Against the clock.', gates: null },
];
export function gatesOf(lesson, seed = 1) {
  if (lesson.gates) return lesson.gates.map((g) => [...g]);
  const r = rng(seed * 7919 + 13), out = []; let last = [0, 0, 0];
  while (out.length < 8) {
    const g = [0, 1, 2].map(() => (r() * 2 - 1) * 110);
    if (norm(g) > 115 || norm(sub(g, last)) < 30 || norm(sub(g, last)) > 120) continue;
    out.push(g); last = g;
  }
  return out;
}
export const GATE_R = 3, PASS_R = 4.2;

// ---- cutting the car: the slice through it -------------------------------------------------------------------------
// A part is the product of two convex polygons: P in a plane (U1, U2) and Q in a plane (V1, V2), about a centre C (4D,
// car frame). Its boundary is made of the facets (edge of P) × Q and P × (edge of Q). The slice is the 3D space
// through the car holding forward, up and the lateral l = (cos φ) right + (sin φ) ana, moved by w0 along its normal.
const at = (C, U1, U2, V1, V2, p, q) => C.map((c, i) => c + p[0] * U1[i] + p[1] * U2[i] + q[0] * V1[i] + q[1] * V2[i]);
export function part(P, Q, C, U1, U2, V1, V2, look) {
  const facets = [], nP = P.length, nQ = Q.length;
  const out2 = (A, i) => { const a = A[i], b = A[(i + 1) % A.length]; return [b[1] - a[1], a[0] - b[0]]; };   // CCW polygons
  for (let i = 0; i < nP; i++) {
    const i2 = (i + 1) % nP, E = [], nn = out2(P, i);
    for (let j = 0; j < nQ; j++) { const j2 = (j + 1) % nQ; E.push([at(C, U1, U2, V1, V2, P[i], Q[j]), at(C, U1, U2, V1, V2, P[i2], Q[j])], [at(C, U1, U2, V1, V2, P[i], Q[j]), at(C, U1, U2, V1, V2, P[i], Q[j2])], [at(C, U1, U2, V1, V2, P[i2], Q[j]), at(C, U1, U2, V1, V2, P[i2], Q[j2])]); }
    facets.push({ E, n: add(mul(U1, nn[0]), mul(U2, nn[1])), kind: 'P', i, look });
  }
  for (let j = 0; j < nQ; j++) {
    const j2 = (j + 1) % nQ, E = [], nn = out2(Q, j);
    for (let i = 0; i < nP; i++) { const i2 = (i + 1) % nP; E.push([at(C, U1, U2, V1, V2, P[i], Q[j]), at(C, U1, U2, V1, V2, P[i2], Q[j])], [at(C, U1, U2, V1, V2, P[i], Q[j2]), at(C, U1, U2, V1, V2, P[i2], Q[j2])], [at(C, U1, U2, V1, V2, P[i], Q[j]), at(C, U1, U2, V1, V2, P[i], Q[j2])]); }
    facets.push({ E, n: add(mul(V1, nn[0]), mul(V2, nn[1])), kind: 'Q', j, look });
  }
  return facets;
}
const sq = (a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]];
const BODY = [[2.25, 0.62], [2.25, 0.98], [1.0, 1.18], [-2.05, 1.18], [-2.25, 1.0], [-2.25, 0.62]];
const CABIN = [[0.85, 1.18], [0.25, 1.72], [-1.25, 1.72], [-1.75, 1.18]];
/** The car as parts: body, cabin, and its wheels as the stick and the roll set them. */
export function carParts(car, steer = car.steer) {
  const parts = [];
  const X = [1, 0, 0, 0], Y = [0, 1, 0, 0], Z = [0, 0, 1, 0], U = [0, 0, 0, 1];
  parts.push(part(BODY, sq(0.82, 0.82), [0, 0, 0, 0], X, U, Y, Z, 'body'));
  parts.push(part(CABIN, sq(0.7, 0.7), [0, 0, 0, 0], X, U, Y, Z, 'cabin'));
  const N = 16, disc = Array.from({ length: N }, (_, i) => { const t = (i / N) * 2 * Math.PI - car.roll; return [RHO * Math.cos(t), RHO * Math.sin(t)]; });
  for (const w of wheelHeadings(car, steer)) {
    const h = [...w.head, 0], l1 = unit(sub([0, 1, 0], mul(w.head, w.head[1]))), l2 = cross(w.head, l1);
    parts.push(part(disc, sq(w.half[0], w.half[1]), [...w.p, RHO], h, U, [...l1, 0], [...l2, 0], 'wheel'));
  }
  return parts;
}
/** Cut parts by the slice (φ, w0): polygons in slice coordinates [s forward, t lateral, u up], each with its normal. */
export function cut(parts, phi = 0, w0 = 0) {
  const c = Math.cos(phi), s = Math.sin(phi);
  const toS = (P) => [P[0], P[1] * c + P[2] * s, P[3]], off = (P) => -P[1] * s + P[2] * c - w0;
  const polys = [];
  parts.forEach((facets, pi) => {
    for (const f of facets) {
      const pts = [];
      for (const [A, B] of f.E) {
        const a = off(A), b = off(B);
        if ((a > 0 && b > 0) || (a < 0 && b < 0) || a === b) continue;
        const t = a / (a - b), P = A.map((x, i) => x + (B[i] - x) * t), q = toS(P);
        if (!pts.some((p) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 1e-6)) pts.push(q);
      }
      if (pts.length < 3) continue;
      let n = toS(f.n); if (norm(n) < 1e-6) continue; n = unit(n);
      const m = mul(pts.reduce(add), 1 / pts.length), e1 = unit(sub(pts[0], m)), e2 = cross(n, e1);
      pts.sort((p, q) => Math.atan2(dot(sub(p, m), e2), dot(sub(p, m), e1)) - Math.atan2(dot(sub(q, m), e2), dot(sub(q, m), e1)));
      polys.push({ pts, n, look: f.look, part: pi, tread: f.kind === 'P' ? f.i : -1 });
    }
  });
  return polys;
}
