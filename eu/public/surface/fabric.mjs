// Illustration on the Conamara tangent plane. Boundary geometry is
// synthetic. No inversion of the Galileo elevation samples is attempted.
import { local } from '../ice/mechanics.mjs';
const sat = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
const sq = (x) => x * x;
function crest(x) {
  const d = Math.abs(x);
  return Math.exp(-sq((d - 0.32) * 5)) - 0.42 * Math.exp(-sq(d * 10));
}
export function fabric(plates, seed) {
  const cells = plates.map((b) => ({
    ...b,
    c: Math.cos(b.turn),
    s: Math.sin(b.turn),
    nx: Math.cos(b.a),
    ny: Math.sin(b.a),
    ex: Math.cos(b.axis),
    ey: Math.sin(b.axis),
  }));
  // Cache the possible closest two centres for each 4 km bin. The triangle
  // inequality gives the extra search radius for points near a corner.
  const bins = new Map();
  function near(x, y) {
    const i = Math.floor(x / 4),
      j = Math.floor(y / 4),
      key = i + 1000 * j;
    if (!bins.has(key)) {
      const q = (b) => Math.hypot(b.x - 4 * i - 2, b.y - 4 * j - 2);
      const order = [...cells].sort((a, b) => q(a) - q(b));
      const limit = q(order[1]) + Math.sqrt(32);
      bins.set(
        key,
        order.filter((b) => q(b) <= limit),
      );
    }
    return bins.get(key);
  }
  return function at(lat, lon) {
    const [x, y] = local(lat, lon);
    const weight = ease((50 - Math.max(Math.abs(x), Math.abs(y))) / 4);
    if (!weight) return { weight, relief: 0, u: 0, v: 0, damage: 0 };
    let first,
      second,
      lo = Infinity,
      hi = Infinity;
    for (const b of near(x, y)) {
      const d = sq(x - b.x) + sq(y - b.y);
      if (d < lo) {
        hi = lo;
        second = first;
        lo = d;
        first = b;
      } else if (d < hi) {
        hi = d;
        second = b;
      }
    }
    const b = first;
    const dist = (500 * (hi - lo)) / Math.hypot(b.x - second.x, b.y - second.y);
    const edge = Math.exp(-sq(dist / 92));
    const slip = Math.min(1, Math.hypot(b.dx - second.dx, b.dy - second.dy) / 3);
    // Restore a pre-event material coordinate attached to this raft.
    const u = 1000 * (b.x - b.dx + (x - b.x) * b.c + (y - b.y) * b.s);
    const v = 1000 * (b.y - b.dy - (x - b.x) * b.s + (y - b.y) * b.c);
    const across = u * b.nx + v * b.ny,
      along = v * b.nx - u * b.ny;
    const warp = 2.7 * Math.sin(along * 0.029 + seed) + 0.45 * Math.sin(along * 0.14 + seed);
    const old = crest(Math.sin((u * 0.38 + v * 0.925 + 17 * Math.sin(0.002 * u)) * 0.009 + seed) * 2.1);
    const fracture = crest(Math.sin((across + warp) * 0.074 + seed) * 3.5);
    // A second generation opens perpendicular to positive principal stretch.
    // Use present coordinates since these fissures postdate rigid motion.
    const normal = 1000 * (x * b.ex + y * b.ey),
      tangent = 1000 * (y * b.ex - x * b.ey);
    const phase = 0.033 * (normal + 3.7 * Math.sin(tangent * 0.012) + 0.65 * Math.sin(tangent * 0.114));
    const fissure = sat(3 * b.extension) * Math.exp(-sq(15 * Math.sin(phase + seed)));
    const damage = sat(
      0.05 +
        0.4 * b.damage +
        0.11 * sat(2 * b.shear) +
        0.45 * fissure +
        edge * (0.6 + 0.4 * slip) +
        0.32 * Math.max(0, fracture),
    );
    const relief =
      ease(dist / 35) *
        (old * 3.5 +
          fracture * (0.25 + 0.58 * damage) +
          0.09 * Math.sin((across + warp) * 0.4) -
          0.95 * fissure) +
      edge * (2 + slip * 6) * crest(dist / 135);
    return {
      weight,
      relief: weight * relief,
      u: across,
      v: along,
      damage,
      angle: Math.atan2(-b.c * b.ny - b.s * b.nx, b.c * b.nx - b.s * b.ny) + Math.PI / 2,
    };
  };
}
