// All calculations in SI. The interface uses kilometres, GW, K and MPa.
export const R = 1560800;
export const G = 6.6743e-11;
export const GM = 3202.7121e9; // JPL JUP365
export const MASS = GM / G;
const PI4 = 4 * Math.PI;
const cube = (x) => x * x * x;
export const bounds = {
  ice: [10, 45, 1],
  water: [75, 145, 1],
  core: [0, 600, 10],
  power: [100, 275, 5],
  salt: [0, 4, 0.1],
};
export const defaults = { ice: 29, water: 110, core: 450, power: 225, salt: 1.8 };
export const names = ['Ice shell', 'Liquid ocean', 'Rocky mantle', 'Metallic core'];
export const inks = ['#ddf4ff', '#4ec2ff', '#dd875c', '#ffcd6e'];

// IAPWS R14-08(2011), §3.1 Eq. 1. Invert the ice Ih melting line
// by bisection. Pressure in Pa, temperature in kelvin.
export function meltingPoint(p) {
  if (p < 611.657 || p > 208566000) throw new RangeError('Pressure outside the ice Ih melting curve');
  let a = 251.165,
    b = 273.16;
  for (let i = 0; i < 44; i++) {
    const mid = (a + b) / 2,
      t = mid / 273.16;
    const pressure =
      611.657 *
      (1 + 1195393.37 * (1 - t ** 3) + 80818.3159 * (1 - t ** 25.75) + 3338.2686 * (1 - t ** 103.75));
    if (pressure > p) a = mid;
    else b = mid;
  }
  return (a + b) / 2;
}

// Uniform-density shells. The adjustable silicate density is a mass balance,
// not a measured property of the silicates.
export function interior(options = {}) {
  const values = { ...defaults, ...options };
  for (const [k, [min, max]] of Object.entries(bounds))
    if (!Number.isFinite(values[k]) || values[k] < min || values[k] > max) throw RangeError(k);
  const a = R - values.ice * 1000,
    b = R - values.water * 1000,
    c = values.core * 1000;
  const radii = [R, a, b, c, 0];
  const volume = radii.slice(1).map((r, i) => (PI4 / 3) * (cube(radii[i]) - cube(r)));
  const rho = [930, 1030, 0, 7000];
  rho[2] = (MASS - rho[0] * volume[0] - rho[1] * volume[1] - rho[3] * volume[3]) / volume[2];
  const moment =
    rho.reduce((sum, d, i) => sum + ((2 * PI4) / 15) * d * (radii[i] ** 5 - radii[i + 1] ** 5), 0) /
    (MASS * R * R);
  // Within a layer GM(r) = k*r³ + u. Integrate rho*g analytically to
  // avoid a centre singularity and preserve pressure at every boundary.
  const k = rho.map((d) => (PI4 * G * d) / 3),
    u = [0, 0, 0, 0];
  for (let i = 2; i >= 0; i--) u[i] = u[i + 1] + (k[i + 1] - k[i]) * cube(radii[i + 1]);
  const column = (r, i) =>
    rho[i] * (radii[i] - r) * (0.5 * k[i] * (radii[i] + r) + (r > 0 ? u[i] / (r * radii[i]) : 0));
  const P = [0];
  for (let i = 0; i < 4; i++) P.push(P[i] + column(radii[i + 1], i));

  const Ts = 100,
    Tb = meltingPoint(P[1]) - values.salt;
  // A nearly mixed ocean. Adiabatic compression with constant alpha and cp.
  const oceanT = (p) => Tb * Math.exp((1e-4 * (p - P[1])) / (rho[1] * 4000));
  const Tf = oceanT(P[2]);
  const power = values.power * 1e9;
  // Integral of (s³ - h³)/s² from h to r, divided by the layer's
  // cubic volume factor. Stable near both the interface and the origin.
  const source = (r, h, top) =>
    r === 0 ? 0 : ((r - h) ** 2 * (r + 2 * h)) / (2 * r * (cube(top) - cube(h)));
  const rockRise = power / (PI4 * 3.5);
  const rockT = (r) => Tf + rockRise * (source(b, c, b) - source(r, c, b));
  const Tc = rockT(c);
  // Conductive ice k = 651/T. Solve for the uniform shell heat source
  // needed to place the melting boundary at the requested depth. Rock
  // power crosses the ocean without additional steady sources or sinks.
  const icePower = (PI4 * 651 * Math.log(Tb / Ts) - power * (1 / a - 1 / R)) / source(R, a, R);
  const iceT = (r) => Tb * Math.exp(-(power * (1 / a - 1 / r) + icePower * source(r, a, R)) / (PI4 * 651));
  const depths = radii.map((r) => (R - r) / 1000);
  function at(depth) {
    depth = Math.min(R / 1000, Math.max(0, depth));
    const r = Math.max(0, R - depth * 1000);
    const i = r >= a ? 0 : r >= b ? 1 : r >= c ? 2 : 3;
    const p = P[i] + column(r, i);
    const temp = i === 0 ? iceT(r) : i === 1 ? oceanT(p) : i === 2 ? rockT(r) : Tc;
    return {
      depth,
      radius: r / 1000,
      layer: i,
      pressure: p / 1e6,
      temp,
      g: r ? k[i] * r + u[i] / (r * r) : 0,
    };
  }
  return {
    values,
    at,
    depths,
    radii,
    volume,
    rho,
    moment,
    icePower,
    flux: (icePower + power) / (PI4 * R * R),
    mass: MASS,
  };
}
