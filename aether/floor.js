// One walkable map for the visitor and the guided routes.
export const centers = [-32, 0, 32];
export const roomOf = (x) => (x < -16 ? 0 : x > 16 ? 2 : 1);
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
  const delta = Math.abs(x - centers[roomOf(x)]);
  if (Math.abs(x) > 41.1 || z > 5.8 || z < -19.15) return false;
  if (delta > 8.75 && Math.abs(z) > 2.3) return false;
  if (delta < 5.53 && Math.abs(z + 12) < 4.55) return false;
  return !barriers.some(([bx, bz, r]) => (x - bx) ** 2 + (z - bz) ** 2 < r * r);
}

export function routeTo(p, n) {
  const cx = centers[roomOf(p.x)],
    end = centers[n];
  const route = [];
  // Always clear the back columns before going around a plinth. A
  // second detour gives a straight approach past either floor lamp.
  let x = p.x;
  const side = x < cx ? -1 : 1;
  if (p.z <= -16.55 && Math.abs(x - cx) < 5.85) {
    if (p.z < -18.35) route.push([x, -18.35]);
    x = cx + side * 6.5;
    route.push([x, Math.max(p.z, -18.35)]);
  }
  const lamp = cx + side * lampX;
  if (p.z <= lampZ && Math.abs(x - lamp) < 0.75) {
    x = lamp + (x < lamp ? -0.81 : 0.81);
    route.push([x, p.z]);
  }
  if (Math.abs(p.z) > 2.2) route.push([x, 0]);
  route.push([end, 0]);
  return route;
}
