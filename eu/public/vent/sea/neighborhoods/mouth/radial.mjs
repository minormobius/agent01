// A heritable growth rule. All distances are mm of duct or collector.
// Loci are individual bytes, so a URL carries a program, not a saved mesh.
import { span, filters } from './branch.mjs';
const { sin, cos, atan2, hypot, PI, max, min, round, floor } = Math;

export const founder = 'a43ca41259838c52962098af6489578596ac74695686';
export const valid = (g) => typeof g === 'string' && g.length === founder.length && /^[0-9a-f]+$/.test(g);
// Matched intervention: suppress new whorls but keep the original
// pioneer's timing, shoot architecture, hot bends and bridge rules.
export function withoutTiers(genes = founder) {
  if (!valid(genes)) throw RangeError('Growth program');
  const loci = genes.match(/../g);
  loci[5] = '00'; // initial density
  loci[7] = '00'; // no positive density gradient
  return loci.join('');
}
export function traits(genes = founder) {
  if (!valid(genes)) throw RangeError('Growth program');
  const v = genes.match(/../g).map((x) => parseInt(x, 16) / 255);
  return {
    flare: v[0] > 0.2,
    fork: v[0] > 0.49,
    stem: 18 + 3 * round(44 * v[1]),
    spread: v[2],
    first: 12 + 3 * round(32 * v[3] ** 2),
    spacing: 9 + 3 * round(24 * v[4]),
    density: v[5],
    twist: v[6] - 0.5,
    gradient: 2 * v[7] - 1,
    reach: 24 + 120 * v[8],
    taper: 1.8 * v[9] - 0.9,
    width: 1.3 + 4.7 * v[10],
    cross: v[11],
    wind: 1.4 * v[12] - 0.7,
    slope: v[13] - 0.45,
    curl: v[14] - 0.5,
    depth: min(2, floor(3 * v[15])),
    angle: 0.12 + 0.74 * v[16],
    fringe: round(4 * v[17]),
    bridge: v[18] < 0.4 ? 0 : 12 + 28 * v[18],
    brake: 0.95 * v[19] ** 2,
    stagger: v[20],
    pioneer: max(0, (v[21] - 0.3) / 0.7),
  };
}
const move = (a, phi, r, dy) => [a[0] + cos(phi) * r, max(3, a[1] + dy), a[2] + sin(phi) * r];
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// Grow in paid increments alongside the hot wall. The engine requests a
// quotation for one lift and then either accepts it or ends the history.
export function radial(s, genes, speed, efficiency) {
  const t = traits(genes),
    axes = span(s, 'evolve', t.spread, t);
  const split = t.stem + 72;
  const water = filters(s.radius + 9, speed, efficiency);
  const queue = new Map();
  let edges = [],
    buds = 0,
    levels = 0,
    last,
    tick,
    tickPath;
  function schedule(at, job) {
    if (!queue.has(at)) queue.set(at, []);
    queue.get(at).push(job);
  }
  function blade(a, b, width, born, kind, route, origin) {
    const length = dist(a, b);
    const edge = { a, b, width, born, kind, length, origin, route: route + length * 0.5 };
    edges.push(edge);
    water.add(edge);
    return length;
  }
  // A shoot pays for one segment now. Daughter branches and distal
  // pinnae only contribute after subsequent lifts have paid their bills.
  function extend(a, phi, run, step, route, path, hand, origin = a[1]) {
    const r = run * [0.4, 0.33, 0.27][step],
      width = t.width * (1 - 0.17 * step);
    const b = move(a, phi, r, r * (t.slope + 0.22 * hand));
    const len = blade(a, b, width, path, 'root', route, origin);
    if (step < 2) {
      for (const side of step < t.depth ? [-1, 1] : [0]) {
        schedule(tick + 6, () =>
          extend(
            b,
            phi + t.curl + (side * t.angle) / (1 + step),
            run,
            step + 1,
            route + len,
            tickPath,
            side || hand,
            origin,
          ),
        );
      }
    } else if (t.fringe) {
      schedule(tick + 6, () => {
        for (let j = 1; j <= t.fringe; j++) {
          const u = j / (1 + t.fringe),
            side = j % 2 ? 1 : -1;
          const c = lerp(a, b, u),
            d = move(c, phi + side * 1.06, run * 0.14, side * run * 0.045);
          blade(c, d, width * 0.55, tickPath, 'feather', route + len * u, origin);
        }
      });
    }
  }
  function sprout(a, age, path) {
    const theta = atan2(a[2], a[0]);
    // Turn toward broadside exposure and/or into the current.
    const phi = theta + t.cross * 0.72 * sin(2 * theta) + t.wind * sin(theta);
    const run = t.reach * max(0.22, 1 + age * t.taper);
    buds++;
    extend(a, phi, run, 0, 0, path, 0);
  }
  function whorl(path, level, previous) {
    const pts = axes.points(path),
      n = pts.length;
    // More or fewer shoots as the axis lengthens. Buds rotate between
    // tiers and can be staggered along the axis, including on daughters.
    const age = min(1, (path - t.first) / 240);
    const count = min(n, max(0, round(n * (t.density + age * t.gradient))));
    if (count && (!previous.imported || previous.used >= previous.imported * t.brake)) {
      for (let j = 0; j < count; j++) {
        const index = ((round(n * (level * t.twist + j / count)) % n) + n) % n;
        const lag = 3 * floor(((j / count) * t.stagger * t.spacing) / 3);
        const when = path + lag;
        schedule(tick + lag, () => {
          const sites = lag ? axes.points(when) : pts;
          const a = sites[sites.length === n ? index : 2 * index + (j % 2)];
          sprout(a, age, when);
        });
      }
      levels++;
    }
    // A tie is another cold-water filter between reachable hot axes.
    if (t.bridge && path > t.stem && t.flare) {
      for (let i = 0; i < n; i++) {
        const a = pts[i],
          b = pts[(i + 1) % n],
          d = dist(a, b);
        const radius = n > s.count ? 3 : 4.3;
        if (d > 2 * radius + 2 && d <= t.bridge)
          blade(lerp(a, b, radius / d), lerp(b, a, radius / d), t.width, path, 'bridge', path);
      }
    }
  }
  return (path, n, previous) => {
    if (last?.path === path && last.sectors === n) return last;
    if (n === 2) return null;
    // A paid sector, then each 3 mm lift, advances the lateral shoots.
    // Closing the roof alone does not advance the developmental clock.
    tick = 3 * (n - 2) + path - 9;
    tickPath = path;
    const level = (path - t.first) / t.spacing;
    const start = Number.isInteger(level) && level >= 0;
    if (path === 9 || start || queue.has(tick)) edges = edges.slice();
    if (path === 9 && t.pioneer > 0) {
      const sites = axes.points(6);
      // Only spend on the two initial sectors when the third is bought.
      for (let i = n === 3 ? 0 : n - 1; i < n; i++) {
        if (round((i + 1) * t.pioneer) > round(i * t.pioneer)) sprout(sites[i], 0, path);
      }
    }
    if (start) whorl(path, level, previous);
    for (const job of queue.get(tick) || []) job();
    queue.delete(tick);
    if (path === 9 && !edges.length) return null;
    const flux = water.flux(),
      tips = axes.points(path).slice(0, n * (path > split && t.fork ? 2 : 1));
    last = {
      ...flux,
      mg: flux.area * 0.085 * 2.71 + flux.length * 0.22 * 2.71,
      edges,
      levels,
      buds,
      sectors: n,
      axes: path === 9 ? axes.paths.filter((p) => p.start === 0).slice(0, n) : axes.paths,
      form: 'evolve',
      spread: t.spread,
      stem: t.stem,
      flare: t.flare,
      forkAt: split,
      fork: t.fork && path > split,
      path,
      tips,
      height: tips[0][1],
    };
    return last;
  };
}
