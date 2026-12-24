// A snapshot until the next construction event. g C, g calcite and kg of water per day.
import { createWall, wallBand } from '../engine.mjs';
import { cases } from '../insulation/profile.mjs';
import { L, mol, rho, extent } from '../../../../descent/builders/network.mjs';
import added from './added.mjs';

const gC = 12.011e-6,
  seconds = 86400;
export const minerals = [
  { name: 'Calcite', formula: 'CaCO₃', density: rho, mass: mol * 1000 },
  { name: 'Silica', formula: 'SiO₂', density: 2.2, mass: 60.08 },
  { name: 'Brucite', formula: 'Mg(OH)₂', density: 2.36, mass: 58.32 },
];

// Recover net local C drawdown exactly as in engine.evaluate, including
// parallel paths. Root imports do not remove carbon from the wall parcel.
export function freeze(r) {
  const wall = createWall(r.strain, cases[r.test]);
  const { p, chem } = wall;
  const count = r.path / L;
  const s = { ...r, count, to: r.path - (wall.material.lag ?? 0), dead: false };
  let inlet = r.inlet_C,
    water = 0,
    local = 0,
    roots = 0,
    work = 0;
  const bands = [];
  for (let j = 0; j < count; j++) {
    const { b, kg, paths, fixed, cost } = wallBand(wall, s, j, inlet);
    const extra = Math.min(b.importC * seconds, Math.max(0, fixed - 300 * kg));
    const net = Math.max(0, fixed - extra - Math.min(cost, Math.max(0, fixed - 2 * p.leak * kg)));
    const copies = paths * r.n;
    const flow = kg * copies;
    bands.push({ T: b.T, flow, draw: net / kg });
    water += flow;
    local += (fixed - extra) * copies * gC;
    roots += extra * copies * gC;
    work += b.work * copies;
    inlet = b.out;
  }
  if (p.ca !== 5 || Math.abs(work - r.work_W) > 1e-7 || Math.abs(water - r.coldKg * r.n * seconds) > 1e-7)
    throw Error('Wall replay');
  const baseline = 0.23 * p.coat * p.capture;
  function mineral(dose = 0, capture = baseline) {
    if (!(dose >= 0 && dose < 100 && capture >= 0 && capture <= 1)) throw RangeError('Chemistry table');
    let gained = 0,
      lost = 0;
    for (const b of bands) {
      const draw = b.draw - dose;
      const x = draw < 0 ? extent(added, b.T, -draw) : extent(chem, b.T, draw);
      const grams = (x * b.flow * mol) / 1000;
      if (grams >= 0) gained += grams * capture * (1 - p.repair);
      else lost -= grams * 0.16;
    }
    return { gained, lost, net: gained - lost };
  }
  const base = mineral();
  if (Math.abs(base.net - r.mineral_g_day) > 1e-7 || r.gap_g <= 0 || r.spare_kg_C * 1000 < r.price_g_C)
    throw Error('Snapshot mismatch');
  const feed = r.meal_g_C;
  if (feed > r.rate_g_day) throw Error('Insufficient ration');
  const concentration = feed / (gC * water * 100);
  function scenario(percent = 0, payload = 0, capture = baseline) {
    if (!(percent >= 0 && percent <= 10 && payload >= 0 && payload <= 1000))
      throw RangeError('Service range');
    const dose = percent * concentration;
    const wall = mineral(dose, capture);
    // Payload is already recovered dry mass, external to this wall. No
    // credit for digging into the host and then returning its own skeleton.
    const cargo = r.adults * payload * 1e-6;
    const rate = wall.net + cargo;
    return {
      dose,
      wall,
      cargo,
      rate,
      days: rate > 0 ? r.gap_g / rate : Infinity,
      reward: feed,
      left: r.rate_g_day - feed,
      respired: (feed * percent) / 100,
      match: (Math.max(0, base.net - wall.net) * 1e6) / r.adults,
    };
  }
  // An equal volume comparison only. No thermal or strength equivalence.
  function targets(fraction) {
    if (!(fraction > 0 && fraction <= 1)) throw RangeError('Recovery');
    return minerals.map((m) => {
      const grams = (base.net * m.density) / rho;
      const retained = (1e6 * grams) / (m.mass * water);
      return { ...m, grams, retained, supply: retained / fraction };
    });
  }
  return {
    r,
    bands,
    base,
    water,
    local,
    roots,
    work,
    baseline,
    scenario,
    targets,
    days: r.gap_g / base.net,
    match: (base.net * 1e6) / r.adults,
  };
}
