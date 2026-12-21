import { W, H, radius, scale } from './model.mjs';
import { clamp } from '../evolution/history.mjs';

export const point = (x) => ((x % W) + W) % W;
export function sample(a, x, y) {
  const fx = Math.floor(x - 0.5),
    fy = Math.floor(y - 0.5);
  const rx = x - 0.5 - fx,
    ry = y - 0.5 - fy;
  const j = clamp(fy, 0, H - 1) * W,
    k = clamp(fy + 1, 0, H - 1) * W;
  const i = fx < 0 ? W - 1 : fx,
    r = (i + 1) % W;
  return (1 - ry) * (a[j + i] * (1 - rx) + a[j + r] * rx) + ry * (a[k + i] * (1 - rx) + a[k + r] * rx);
}

// Return unwrapped cell coordinates for a short segment on a cylindrical
// display. A negative time follows the opposing layer of the two-layer flow.
export const metersPerCell = (radius * Math.PI) / H;
export function advect(field, x, y, t, result) {
  const start = point(x);
  const dy = -sample(field.north, start, y) * t;
  const dx = (sample(field.east, start, y) * t) / scale[Math.floor(y)];
  const mx = point(x + 0.5 * dx);
  const my = clamp(y + 0.5 * dy, 0.01, H - 0.01);
  result[0] = x + (sample(field.east, mx, my) * t) / scale[Math.floor(my)];
  result[1] = y - sample(field.north, mx, my) * t;
}
