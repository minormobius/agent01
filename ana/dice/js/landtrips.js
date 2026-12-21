// LANDTRIPS: the micro simulation's trips drawn from land use, as the fast model's are. No DOM.
//
// net.js on its own sends a random parked car to a random free space. With useLand, a city's homes and jobs
// (assign.js sampleLand, on the same streets the fast model uses as zones) decide instead: parked cars start out
// where the homes are, a trip starts on a street chosen by its homes, and goes to a street chosen by the gravity model
// on free-flow times (P(j | i) ∝ J_j e^(−β c_ij), the origin-constrained form: each car decides alone). A full street
// sends the driver to another draw, the way parking spills over in a real city. The morning commute, car by car.
import * as A from './assign.js';
import { pickSlot } from './net.js';

/** Put land under a micro simulation C (from net.js makeSim): re-park its cars by homes and draw its trips. */
export function useLand(C, land, { beta = 1 / 120 } = {}) {
  const G = A.fromNet(C.net), { H, J } = A.landOnZones(G, land.homes, land.jobs), Z = G.roads.length;
  const zoneOf = new Map(G.roads.map((L, i) => [L.id, i]));
  const cost = A.equilibrium(G, { od: new Float64Array(Z * Z) }, { iters: 1 }).cost;
  const cum = (w) => { const c = new Float64Array(w.length); let s = 0; for (let i = 0; i < w.length; i++) c[i] = s += w[i]; return c; };
  const draw = (c) => { const x = C.rnd() * c[c.length - 1]; let lo = 0, hi = c.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < x) lo = m + 1; else hi = m; } return lo; };
  const homes = cum(H), rows = new Map();
  const destRow = (i) => { if (!rows.has(i)) rows.set(i, cum(Float64Array.from(J, (Jj, j) => (j === i ? 0 : Jj * Math.exp(-beta * cost[i * Z + j]))))); return rows.get(i); };
  // re-park: every car to a street drawn by homes, where there is room
  for (const L of G.roads) for (const sl of L.slots) sl.spots.fill(null);
  for (const car of C.cars) {
    for (let k = 0; k < 200; k++) {
      const L = G.roads[draw(homes)]; if (!L.slots.length) continue;
      const si = Math.floor(C.rnd() * L.slots.length), sl = L.slots[si], j = Math.floor(C.rnd() * sl.spots.length);
      if (sl.spots[j] !== null) continue;
      sl.spots[j] = car.id; car.link = L.id; car.slot = [si, j]; break;
    }
  }
  const parkedOn = (L) => { for (let k = 0; k < 30; k++) { const si = Math.floor(C.rnd() * L.slots.length), sl = L.slots[si]; if (!sl) return null; const id = sl.spots[Math.floor(C.rnd() * sl.spots.length)]; if (typeof id === 'number') { const c = C.byId.get(id); if (c && c.state === 'parked') return c; } } return null; };
  const slotNear = (i, avoid) => { for (let k = 0; k < 8; k++) { const j = draw(destRow(i)), d = pickSlot(C, avoid, G.roads[j].id); if (d) return d; } return pickSlot(C, avoid); };
  C.trips = {
    H, J, G, zoneOf,
    start(C) {
      let car = null;
      for (let k = 0; k < 8 && !car; k++) car = parkedOn(G.roads[draw(homes)]);
      if (!car) { C.stats.noCar = (C.stats.noCar || 0) + 1; return null; }
      const dest = slotNear(zoneOf.get(car.link), car.link); if (!dest) return null;
      car.dest = dest; car.state = 'leaving'; car.path = null; C.active.add(car); car.since = C.t; car.tripStart = C.t; car.dist = 0;
      return car;
    },
    // a driver who missed a space tries the same street first, then the streets the gravity model puts near it
    slotFor(C, car, avoid = -1) { const z = zoneOf.get(car.dest?.link); if (z === undefined) return pickSlot(C, avoid); return (car.dest.link !== avoid && pickSlot(C, -1, car.dest.link)) || slotNear(z, avoid); },
  };
  return C.trips;
}
