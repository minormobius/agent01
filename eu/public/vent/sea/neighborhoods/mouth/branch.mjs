// Geometry of a colony in mm. x is downstream, y is up, z is cross-stream.
// One template supplies the simulation, sectional drawing and swim geometry.
const { sin, cos, PI, sqrt, max, min, hypot, abs } = Math;
const turn = 2 * PI;
export const forms = { collar: 'Collar', roots: 'Roots', fan: 'Fan', fork: 'Forks', web: 'Web' };
export const stem = 72,
  forkAt = 144;
const norm = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const radial = (r, a, y) => [r * cos(a), y, r * sin(a)];
const offset = (p, a, r, y) => [p[0] + r * cos(a), p[1] + y, p[2] + r * sin(a)];
const interpolate = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
export function span(s, form, spread, traits) {
  const bend = traits?.stem ?? stem,
    divide = bend + 72;
  const r = s.radius + 4.5,
    n = s.count;
  const flare = traits?.flare ?? (form !== 'roots' && form !== 'collar'),
    fork = traits?.fork ?? (form === 'fork' || form === 'web');
  // The duct lumen divides into equal areas. All paths have the same arclength
  // and elevation, so parallel flows match even in an asymmetric plan.
  const paths = [],
    collectors = [];
  const points = (l) =>
    paths
      .filter((p) => p.start < l && p.end >= l)
      .map((p) => interpolate(p.a, p.b, (l - p.start) / (p.end - p.start)));
  function segment(a, b, start) {
    const end = start + Math.round(norm(a, b));
    paths.push({ a, b, start, end });
    return b;
  }
  function duct(a, angle, length, slope, start) {
    return segment(a, offset(a, angle, length * slope, length * sqrt(1 - slope * slope)), start);
  }
  // A vertical strip on a thin carbonate spine. Position at attachment
  // fixes its cost and which fresh streamlines cross it.
  function blade(a, b, width, born, kind, route) {
    const length = norm(a, b);
    collectors.push({ a, b, width, born, kind, length, route: route + length * 0.5 });
  }
  for (let i = 0; i < n; i++) {
    const theta = (i * turn) / n,
      base = radial(r, theta, 0);
    if (!traits) {
      // Basal feeder trees. Allocate more length across the current. The
      // upstream turn is bounded so even the longest roots stay off the axis.
      const scale = 1 + spread * (0.58 * sin(theta) ** 2 - 0.23 - 0.18 * cos(theta));
      let a = radial(r, theta, 12 + 3 * (i % 3));
      const direction = theta + 0.35 * spread * sin(theta);
      const b = offset(a, direction, 24 * scale, 4);
      blade(a, b, 4, 60, 'root', 0);
      for (const side of [-1, 1]) {
        const psi = direction + side * min(0.36, PI / n);
        const c = offset(b, psi, 29 * scale, side * 6 + 4);
        blade(b, c, 3.4, 87, 'root', norm(a, b));
        for (const k of [-1, 1]) {
          const phi = psi + k * 0.17;
          const d = offset(c, phi, 33 * scale, k * 8 + 6);
          blade(c, d, 2.7, 117, 'root', norm(a, b) + norm(b, c));
          // Fine lateral pinnae on the distal roots.
          for (let t = 1; t <= 5; t++) {
            const x = interpolate(c, d, t / 6),
              e = offset(x, phi + 0.72 * k, 8 + 4 * sin((PI * t) / 6), side * 3.7);
            blade(x, e, 1.45, 150, 'feather', norm(a, b) + norm(b, c) + norm(c, x));
          }
        }
      }
    }
    if (!flare) {
      duct(base, theta, 6000, 0, 0);
      continue;
    }
    let p = duct(base, theta, bend, 0, 0);
    const phi = theta + 0.44 * spread * sin(theta);
    p = duct(p, phi, 30, 0.34, bend);
    p = duct(p, phi, 42, 0.69, bend + 30);
    for (const k of fork ? [-1, 1] : [0]) {
      // The initial Y opens quickly, then the daughter follows the fan.
      let q = duct(p, phi + k * 0.97, 12, 0.61, divide);
      q = duct(q, phi + k * min(0.17, 1.65 / n), 54, 0.48, divide + 12);
      q = duct(q, phi + k * min(0.17, 1.65 / n), 60, 0.23, divide + 66);
      duct(q, phi + k * min(0.17, 1.65 / n), 6000, 0.037, divide + 126);
    }
  }
  if (form === 'web') {
    // Only bridge reachable, non-sibling outlets in angular order. These
    // exchange with cold water, never shunt hot water across the bores.
    for (let level = 174; level <= 600; level += 54) {
      const tips = points(level);
      for (let i = 0; i < n; i++) {
        const a = tips[i * 2 + 1],
          b = tips[(i * 2 + 2) % tips.length],
          d = norm(a, b);
        if (d > 8 && d <= 38)
          blade(interpolate(a, b, 3 / d), interpolate(b, a, 3 / d), 4, level, 'bridge', level);
      }
    }
  }
  return { paths, collectors, points, flare, fork, spread, form };
}
// Frontal projection in the y,z plane. Rasterize each strip and integrate
// serial interception through overlapping filters with no replenishment.
// |z| inside the original core belongs to the existing wall allowance.
export function interception(edges, core, speed, efficiency = 0.18, cell = 1) {
  const bank = filters(core, speed, efficiency, cell);
  for (const edge of edges) bank.add(edge);
  return bank.flux();
}
// Insert each new strip in flow order. Only cells touched by a new
// collector need updating, including their downstream transport costs.
export function filters(core, speed, efficiency, cell = 1) {
  let intercepted = 0,
    transport = 0;
  // Rows grow lazily on the two sides of the core. Interleave the signs
  // to index arrays with nonnegative integers on either side of zero.
  const field = [];
  let cells = 0;
  const index = (x) => (x < 0 ? -2 * x - 1 : 2 * x);
  let area = 0,
    length = 0,
    independent = 0,
    bridges = 0;
  function add(e) {
    const { a, b, width } = e;
    const dz = abs(b[2] - a[2]);
    const surface = width * e.length;
    area += surface;
    length += e.length;
    if (e.kind === 'bridge') bridges++;
    if (!dz) return;
    // Subdivide partial cells exactly in z and y. Carry transport cost
    // separately, with longer paths costing more per delivered micromole.
    const l = min(a[2], b[2]),
      r = max(a[2], b[2]);
    for (let z = Math.floor(l / cell); z * cell < r; z++) {
      const lo = max(l, z * cell, z < 0 ? -Infinity : core),
        hi = min(r, (z + 1) * cell, z < 0 ? -core : Infinity);
      if (hi <= lo) continue;
      const t = ((hi + lo) * 0.5 - a[2]) / (b[2] - a[2]),
        y = a[1] + t * (b[1] - a[1]);
      for (let j = Math.floor((y - width / 2) / cell); j * cell < y + width / 2; j++) {
        const cover =
          ((hi - lo) * (min(y + width / 2, (j + 1) * cell) - max(y - width / 2, j * cell))) / (cell * cell);
        const key = index(z),
          row = (field[index(j)] ??= []),
          x = a[0] + t * (b[0] - a[0]);
        const take = cover * efficiency;
        independent += take;
        let prev,
          node = row[key],
          left = 1;
        if (!node) cells++;
        while (node && node.x <= x) {
          left *= 1 - node.take;
          prev = node;
          node = node.next;
        }
        const insert = { x, take, cost: 0.04 + 0.00035 * e.route, next: node };
        if (prev) prev.next = insert;
        else row[key] = insert;
        // A new catch displaces part of each later catch. The remaining
        // increment was formerly passing through the cell uncollected.
        let gain = left * take;
        transport += gain * insert.cost;
        for (; node; node = node.next) {
          transport -= gain * node.take * node.cost;
          gain *= 1 - node.take;
        }
        intercepted += gain;
      }
    }
  }
  function flux() {
    const supply = 1030 * speed * cell * cell * 1e-6 * 300;
    return {
      area,
      length,
      bridges,
      available: cells * supply,
      delivery: intercepted * supply,
      shadow: independent ? max(0, 1 - intercepted / independent) : 0,
      cost: intercepted ? transport / intercepted : 0,
    };
  }
  return { add, flux };
}
export function architecture(s, form, spread, speed, efficiency) {
  const tree = span(s, form, spread);
  // Reuse the stream calculation until another set of blades appears.
  const shelves = [...new Set(tree.collectors.map((a) => a.born))].sort((a, b) => a - b);
  const cache = new Map();
  return (path) => {
    if (path < 60) return null;
    const level = shelves.filter((v) => v <= path).at(-1);
    if (!cache.has(level)) {
      const edges = tree.collectors.filter((e) => e.born <= level);
      const flux = interception(edges, s.radius + 9, speed, efficiency);
      cache.set(level, { ...flux, edges, mg: flux.area * 0.085 * 2.71 + flux.length * 0.22 * 2.71 });
    }
    const fork = tree.fork && path > forkAt;
    const tips = tree.points(path);
    return { ...cache.get(level), form, spread, flare: tree.flare, fork, path, tips, height: tips[0][1] };
  };
}
export function geometry(s, f) {
  const { form, spread, path, edges } = f.tree;
  const lines = (f.tree.axes ?? span(s, form, spread).paths)
    .filter((p) => p.start < path)
    .map((p) =>
      p.end <= path
        ? p
        : { ...p, end: path, b: interpolate(p.a, p.b, (path - p.start) / (p.end - p.start)) },
    );
  return { lines, edges };
}
