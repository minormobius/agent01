// The year, worked out once: how much of the river bed holds water on a day, and
// where every band of animals has got to. The page's year figure turns through it.
import { courses, table } from '../engine/land.js';
import { World, YEAR } from '../engine/world.js';
import { lerp } from '../engine/maths.js';

let segs = null;
/** [kilometres of bed with water in it, kilometres of bed in all] */
export function wetKm(y) { if (!segs) { segs = []; for (const c of courses(40)) if (c.kind !== 'spur') for (let i = 1; i < c.pts.length; i++) { const a = c.pts[i - 1], b = c.pts[i]; segs.push([Math.min(a.bed, b.bed), Math.hypot(a.x - b.x, a.z - b.z)]); } } const w = table(Math.min(.9999, y)); let on = 0, all = 0; for (const [bed, l] of segs) { all += l; if (w - bed > .06) on += l; } return [Math.round(on / 1000), Math.round(all / 1000)]; }

/** Let the herds live one year and remember where they were. A few milliseconds at a time. */
export async function liveAYear(steps = 48) {
  const w = new World(4); w.t = 0; w._clock(); const shots = []; let t = performance.now();
  for (let i = 0; i <= steps; i++) { shots.push(w.bands.map((b) => [b.x, b.z])); if (i < steps) for (let k = 0; k < 2; k++) { w.skip(YEAR * .998 / steps / 2); if (performance.now() - t > 7) { await new Promise((r) => setTimeout(r)); t = performance.now(); } } }
  const bands = w.bands.map((b) => ({ ...b }));
  /** The valley at y, in the shape chart() wants. */
  return (y) => { const u = Math.min(.9999, Math.max(0, y)) * steps, i = Math.floor(u), f = u - i, a = shots[i], b = shots[Math.min(steps, i + 1)]; w.t = Math.min(.9999, y) * YEAR; w._clock(); w.ash = 0; bands.forEach((q, j) => { q.x = lerp(a[j][0], b[j][0], f); q.z = lerp(a[j][1], b[j][1], f); }); return { dry: w.dry, water: w.water, ash: 0, bands, bones: [], holes: [], nests: [] }; };
}
