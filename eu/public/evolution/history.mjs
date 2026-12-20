// Two thermal reservoirs, fixed mass, spherical reference volumes.
// SI inside the time step. Public controls use the units below.
import { R, G, MASS } from '../interior/model.mjs';
export const version = 'eu-evolution-1';
export const span = 4500;
const Myr = 365.25 * 86400 * 1e6;
const pi = Math.PI,
  area = 4 * pi * R ** 2;
const latent = 334000,
  capacity = 1400,
  Ts = 100,
  Tm = 268;
const warm = capacity * (Tm - Ts);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const controls = {
  start: ['Starting rock temperature', 'K', 180, 600, 10],
  water: ['Total water', 'wt%', 3, 8.5, 0.1],
  bound: ['Water bound in rock', '%', 0, 90, 5],
  metal: ['Metal in dry interior', '%', 0, 12, 0.5],
  radio: ['Radioactive inventory', '×', 0.25, 2, 0.05],
  ecc: ['Orbital eccentricity', '', 0, 0.016, 0.0001],
  onset: ['Tidal onset', 'Gyr', 0, 4, 0.1],
  viscosity: ['Rock viscosity at 1,600 K', 'log₁₀ Pa s', 17, 22, 0.25],
  perm: ['Seafloor permeability', 'log₁₀ m²', -15, -8, 0.25],
};
export const defaults = {
  start: 250,
  water: 6.5,
  bound: 55,
  metal: 6,
  radio: 1,
  ecc: 0.0094,
  onset: 0.5,
  viscosity: 19,
  perm: -10,
};
export const presets = {
  reference: { ...defaults },
  quiet: { ...defaults, start: 200, radio: 0.4, ecc: 0.0015, onset: 2, viscosity: 21, perm: -14 },
  active: {
    ...defaults,
    start: 560,
    bound: 25,
    radio: 2,
    ecc: 0.014,
    onset: 0.2,
    viscosity: 18.5,
    perm: -8.75,
  },
  late: {
    ...defaults,
    start: 210,
    bound: 85,
    radio: 1.15,
    ecc: 0.0094,
    onset: 3.5,
    viscosity: 20,
    perm: -12,
  },
};
export function parseConfig(input = {}) {
  const config = {};
  for (const [key, [, , lo, hi, step]] of Object.entries(controls)) {
    const raw = input[key];
    config[key] =
      raw !== '' && raw != null && Number.isFinite(+raw)
        ? +clamp(Math.round(+raw / step) * step, lo, hi).toFixed(5)
        : defaults[key];
  }
  return config;
}
const radius = (volume) => Math.cbrt((volume * 3) / (4 * pi));
const sphere = (r) => (4 * pi * r ** 3) / 3;
const period = 3.551 * 86400;
const tideFactor = ((10.5 * ((2 * pi * R) / period) ** 5) / G) * 0.00135;
const isotopes = [
  [0.4, 4468.3],
  [0.017, 703.8],
  [0.383, 14000],
  [0.2, 1248],
];
export function forcing(c, dry, time) {
  let activity = 0;
  for (const [weight, half] of isotopes) activity += weight * 2 ** ((span - time) / half);
  const radio = c.radio * 3.5e-12 * dry * activity;
  const ramp = clamp((time - c.onset * 1000) / 200);
  const eccentricity = c.ecc * ramp * ramp * (3 - 2 * ramp);
  // Optional counterfactual for the paper. Cut dissipation at the specified
  // time while keeping the imposed orbit and radiogenic sources unchanged.
  const tides = time >= c.stopMyr ? 0 : tideFactor * eccentricity ** 2;
  return { radio, tides, eccentricity };
}

// A constant-density, water-equivalent outer layer. Warming a frozen
// shell uses an effective heat capacity. Further energy melts it from below.
function hydrosphere(energy, mass, lossFactor = 1) {
  const base = Ts + Math.min(warm, energy / mass) / capacity;
  const liquid = Math.max(0, (energy - mass * warm) / latent);
  const iceMass = mass - liquid;
  const B = radius(sphere(R) - mass / 1000);
  const A = radius(sphere(R) - iceMass / 1000);
  const loss = (lossFactor * 4 * pi * 651 * A * R * Math.log(base / Ts)) / Math.max(0.01, R - A);
  return { base, liquid, B, A, loss };
}
function transport(T, water, c, core) {
  const dT = T - water.base,
    D = water.B - core;
  const logEta = clamp(c.viscosity + (300000 / (8.314 * Math.LN10)) * (1 / T - 1 / 1600), 15, 40);
  const ra = (3400 * 1.2 * 3e-5 * Math.max(dT, 0) * D ** 3) / (1e-6 * 10 ** logEta);
  const nu = Math.max(1, Math.cbrt(ra / 1e8));
  const power = (4 * pi * water.B ** 2 * 3.5 * dT * nu) / (water.B / 5);
  return { power, nu, ra, logEta };
}
function composition(config) {
  const inventory = (MASS * config.water) / 100,
    dry = MASS - inventory;
  const bound = (inventory * config.bound) / 100,
    metal = (dry * config.metal) / 100;
  return { inventory, dry, bound, metal };
}
function phases(T, p, old, solidus) {
  const released = Math.max(old.released, clamp((T - 620) / 280));
  const separated = Math.max(old.separated, clamp((T - 1400) / 300));
  const melt = clamp((T - solidus) / 500);
  const enthalpy =
    p.dry * 1000 * T +
    p.bound * 2.5e6 * released +
    p.metal * 250000 * separated +
    (p.dry - p.metal) * 400000 * melt;
  return { T, released, separated, melt, enthalpy };
}
function geometry(p, rock) {
  const mass = p.inventory - p.bound * (1 - rock.released);
  const core = radius((p.metal * rock.separated) / 7000);
  return { mass, core };
}
function sample(c, p, rock, water, time, imbalance) {
  const { mass, core } = geometry(p, rock);
  const { B, A, base } = water;
  const { ra, nu, logEta, power } = transport(rock.T, water, c, core);
  const forcingNow = forcing(c, p.dry, time);
  const flux = power / (4 * pi * B * B);
  const rho = (MASS - mass - sphere(core) * 7000) / (sphere(B) - sphere(core));
  const moment =
    (((8 * pi) / 15) * (1000 * (R ** 5 - B ** 5) + rho * (B ** 5 - core ** 5) + 7000 * core ** 5)) /
    (MASS * R ** 2);
  // Idealized porous bed heated from below. A screen for the onset of
  // buoyant flow when connected pores and liquid water are available.
  const dT = (Math.max(0, flux) * 500) / 3.5;
  const darcy = (1000 * 1.3 * 2e-4 * dT * 10 ** c.perm * 500) / (1e-3 * 1e-6);
  const ocean = (A - B) / 1000;
  return {
    time,
    temperature: rock.T,
    base,
    ice: (R - A) / 1000,
    ocean,
    core: core / 1000,
    rockRadius: B / 1000,
    water: (mass / MASS) * 100,
    locked: ((p.inventory - mass) / MASS) * 100,
    metalFraction: p.metal ? rock.separated : 0,
    melt: rock.melt,
    logEta,
    ra,
    nu,
    darcy,
    flow: ocean > 0 && darcy > 4 * pi * pi,
    moment,
    rockDensity: rho,
    rockFlux: flux * 1000,
    surfaceFlux: (water.loss / area) * 1000,
    radio: forcingNow.radio / 1e9,
    tides: forcingNow.tides / 1e9,
    eccentricity: forcingNow.eccentricity,
    imbalance,
  };
}

export function evolve(input = {}, step = 1, { stopMyr = Infinity, lossAfterStop = 1, solidus = 1650 } = {}) {
  const c = parseConfig(input),
    p = composition(c);
  if (!Number.isInteger(span / step) || step < 0.05 || step > 2)
    throw Error('Use a step from 0.05 to 2 Myr dividing 4500.');
  if (
    stopMyr !== Infinity &&
    (!Number.isFinite(stopMyr) || stopMyr < 0 || stopMyr > span || !Number.isInteger(stopMyr / step))
  )
    throw Error('Choose a stopping time on the integration grid.');
  if (!Number.isFinite(lossAfterStop) || lossAfterStop <= 0 || !Number.isFinite(solidus) || solidus < 900)
    throw Error('Invalid material assumptions.');
  c.stopMyr = stopMyr;
  let rock = phases(c.start, p, { released: 0, separated: 0 }, solidus);
  let E = capacity * (Math.min(c.start, Tm) - Ts) * (p.inventory - p.bound);
  let water = hydrosphere(E, p.inventory - p.bound);
  const initial = rock.enthalpy + E,
    dt = step * Myr;
  let inputJ = 0,
    outputJ = 0;
  // Accumulated forcing for the one-way relief model. Units are Gyr,
  // normalized by 1 TW for tides and by the conductive flux for Nu.
  let heatDose = 0,
    stirDose = 0;
  const frames = [{ ...sample(c, p, rock, water, 0, 0), heatDose, stirDose }];
  for (let i = 1; i <= span / step; i++) {
    const time = i * step;
    const { radio, tides } = forcing(c, p.dry, time - step / 2);
    const { core } = geometry(p, rock);
    const exchange = transport(rock.T, water, c, core).power;
    const target = rock.enthalpy + (radio + 0.08 * tides - exchange) * dt;
    // The two irreversible transitions can overlap reversible melting.
    // Invert energy directly rather than clipping the temperature.
    let low = 0,
      high = target / (1000 * p.dry);
    for (let k = 0; k < 42; k++) {
      const mid = (low + high) / 2;
      if (phases(mid, p, rock, solidus).enthalpy < target) low = mid;
      else high = mid;
    }
    rock = phases((low + high) / 2, p, rock, solidus);
    const { mass } = geometry(p, rock);
    const lossFactor = time > stopMyr ? lossAfterStop : 1;
    const available = E + dt * (exchange + 0.92 * tides);
    // Backward Euler for the cooling term. At zero energy loss is zero,
    // at full melt it diverges. Solve for the new stored enthalpy.
    low = 0;
    high = Math.min(available, mass * (warm + latent));
    for (let k = 0; k < 42; k++) {
      const mid = (low + high) / 2;
      if (mid + dt * hydrosphere(mid, mass, lossFactor).loss < available) low = mid;
      else high = mid;
    }
    E = (low + high) / 2;
    water = hydrosphere(E, mass, lossFactor);
    inputJ += dt * (radio + tides);
    outputJ += dt * water.loss;
    const error = (rock.enthalpy + E - initial - inputJ + outputJ) / (initial + inputJ);
    heatDose += ((step / 1000) * tides) / 1e12;
    const last = frames.at(-1);
    stirDose += (step / 1000) * (last.nu - 1 + last.melt);
    const frame = sample(c, p, rock, water, time, error);
    frame.heatDose = heatDose;
    frame.stirDose = stirDose;
    frames.push(frame);
  }
  return frames;
}
export function events(frames) {
  const crossed = [
    ['ocean', 'Ocean reaches 1 km', (s) => s.ocean >= 1],
    ['release', 'Water release begins', (s) => s.temperature > 620 && frames[0].locked > 0],
    ['core', 'Metal starts to separate', (s) => s.core > 0],
    ['convection', 'Rock convection threshold', (s) => s.nu > 1],
    ['flow', 'Porous flow threshold', (s) => s.flow],
    ['melt', 'Silicate melting threshold', (s) => s.melt > 0],
  ];
  return crossed
    .flatMap(([id, label, test]) => {
      const f = frames.find(test);
      return f ? [{ time: f.time, label, id }] : [];
    })
    .sort((a, b) => a.time - b.time);
}
