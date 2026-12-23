// Same six feed nodes. Change only coordinates and local bed elevation.
// An en echelon fissure with seep margins, and nested arcs around a hollow.
import { random } from '../model.mjs';
export function relocate(R, fault, height) {
  const seed = R.seed,
    L = R.rock[1].x,
    Rx = R.rock[4].x;
  const Z = fault(Rx, seed);
  R.centers = [
    { name: 'Rook Rift', x: L, z: fault(L, seed) },
    { name: 'Sill Ring', x: Rx, z: Z },
  ];
  const placed = [];
  for (const s of R.sites) {
    const k = s.i % 16,
      j = s.j % 3,
      rand = (a, m = 0) => random(seed, s.i, a, m + 32307) - 0.5;
    for (let m = 0; m < 400; m++) {
      let x, z;
      if (s.j < 3) {
        const u = k < 6 ? k : ((k - 6) % 5) + 0.45;
        x = L + 29 * (j - 1) + (u - 2.5) * 4.58 + 2 * rand(2, m);
        const offset = k < 6 ? 0 : (k < 11 ? -1 : 1) * (6.5 + 4 * rand(3, m));
        z = 0.46 * fault(x, seed) + 0.54 * fault(L, seed) + offset + (j - 1) * 2 + 2.4 * rand(4, m);
      } else {
        const q = k < 6 ? k / 6 : (k - 6 + 0.4) / 10;
        const ang = 2 * Math.PI * ((j + q) / 3 + 0.04) + 0.08 * rand(5, m);
        const rad = k < 6 ? 11.2 + 2.4 * rand(6, m) : 20.3 + 6 * rand(6, m);
        x = Rx + rad * Math.cos(ang);
        z = Z + 0.91 * rad * Math.sin(ang);
      }
      if (m > 50) {
        x += 12 * rand(8, m);
        z += 12 * rand(9, m);
      }
      if (placed.every((v) => Math.hypot(v.x - x, v.z - z) > 2.8)) {
        s.x = x;
        s.z = z;
        s.y = height(x, z, seed);
        placed.push(s);
        break;
      }
      if (m === 399) throw Error('collision ' + s.i);
    }
  }
}
