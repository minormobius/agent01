// Coordinates in metres. The annex is through the nave behind the press.
// Centres of the six open bays on the east wall of the Observatory.
export const negatives = [-18, -14, -10, -6, -2, 2];
export const centers = [-32, 0, 32];
export const ANNEX = 3;
export const stops = [
  [-32, 0],
  [0, 0],
  [32, 0],
  [0, -36],
];
export const roomOf = (x, z = 0) => (z < -26 ? ANNEX : x < -16 ? 0 : x > 16 ? 2 : 1);
export const columns = [-20, 6.6];
export const lampX = 4.65,
  lampZ = -4.45;
const barriers = [];
for (const x of centers)
  for (const i of [-1, 1]) {
    for (const z of columns) barriers.push([x + i * 4.95, z, 1.23]);
    barriers.push([x + i * lampX, lampZ, 0.58]);
  }
export function clear(x, z) {
  if (z < -19.15) {
    if (z > -33) return Math.abs(x) <= 3.52;
    if (Math.hypot(x, z + 44) > 11.65) return false;
    return Math.abs(x) >= 4.36 || Math.abs(z + 44) >= 4.36;
  }
  const delta = Math.abs(x - centers[roomOf(x)]);
  if (Math.abs(x) > 41.1 || z > 5.8) return false;
  if (delta > 8.75 && Math.abs(z) > 2.3) return false;
  if (delta < 5.53 && Math.abs(z + 12) < 4.55) return false;
  return !barriers.some(([bx, bz, r]) => (x - bx) ** 2 + (z - bz) ** 2 < r * r);
}

export function routeTo(p, n) {
  const route = [];
  const side = p.x < 0 ? -1 : 1;
  // Circumnavigate the still, meet the colonnade, then skirt the press.
  if (p.z < -19.15) {
    if (p.z <= -39.64) {
      if (Math.abs(p.x) < 4.36) route.push([0, -50], [side * 6, -50]);
      else if (p.z < -44) route.push([side * 6, -44]);
      route.push([side * 6, -38]);
    }
    if (n === ANNEX) return [...route, stops[n]];
    if (p.z <= -33) route.push([0, -36]);
    route.push([0, -18], [side * 6.5, -18], [side * 6.5, 0]);
  } else {
    const cx = centers[roomOf(p.x)];
    let x = p.x;
    const wing = x < cx ? -1 : 1;
    if (p.z <= -16.55 && Math.abs(x - cx) < 5.85) {
      if (p.z < -18.35) route.push([x, -18.35]);
      x = cx + wing * 6.5;
      route.push([x, Math.max(p.z, -18.35)]);
    }
    const lamp = cx + wing * lampX;
    if (p.z <= lampZ && Math.abs(x - lamp) < 0.75) {
      x = lamp + (x < lamp ? -0.81 : 0.81);
      route.push([x, p.z]);
    }
    if (n === ANNEX) {
      if (Math.abs(x) > 8.75 || Math.abs(x) < 5.8) {
        if (p.z > 2.2 || p.z < -2.2) route.push([x, 0]);
        route.push([side * 6.5, 0]);
      }
      route.push([side * 6.5, -18], [0, -18]);
    } else if (Math.abs(p.z) > 2.2) route.push([x, 0]);
  }
  route.push(stops[n]);
  return route;
}
