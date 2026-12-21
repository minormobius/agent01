// Map coordinates use east longitude from 0°. The evolution and ocean grids
// start at -180°. Keep arrays in their native order, including the frost grid.
import { evolve } from '../evolution/history.mjs';
import { relief, templates, column, width, height } from '../evolution/terrain.mjs';
import { basin, flow, integrate, lat, lon, W, H, N } from '../ocean/model.mjs';
import { rhoIce as rho, rhoWater as water, gravity } from './flexure.mjs';
import { stress } from '../ice/mechanics.mjs';

const rad = Math.PI / 180;
export function location(lat, lng, w, west = -180) {
  const x = Math.floor((((((lng - west) % 360) + 360) % 360) * w) / 360);
  const y = Math.min(w / 2 - 1, Math.max(0, Math.floor(((90 - lat) * w) / 360)));
  return y * w + x;
}

// Same mean, parallel-ray direction used in surface/world.mjs, local ENU.
export function jupiter(lat, lng) {
  const p = lat * rad,
    l = lng * rad;
  const east = -Math.sin(l),
    north = -Math.sin(p) * Math.cos(l),
    up = Math.cos(p) * Math.cos(l);
  const altitude = Math.asin(Math.max(-1, Math.min(1, up))) / rad;
  const bearing =
    Math.hypot(east, north) < 1e-10 || Math.abs(lat) === 90
      ? null
      : (360 + Math.atan2(east, north) / rad) % 360;
  return { altitude, bearing };
}

// Maximum in-plane shear over both plane orientation and one orbit.
// The deviatoric pair is A [cos phase,sin phase]. Its maximum norm is
// the largest singular value of A. This is a stress, not a shear strain.
export function peakShear(phi, lambda, ecc = 0.0094) {
  const [e, n, s] = stress(phi, lambda, 0, ecc),
    [f, m, t] = stress(phi, lambda, Math.PI / 2, ecc);
  const a = (e - n) / 2,
    b = (f - m) / 2;
  const u = a * a + s * s,
    v = b * b + t * t,
    d = a * b + s * t;
  return Math.sqrt((u + v + Math.hypot(u - v, 2 * d)) / 2);
}

const free = 1 - rho / water;
export function geometry(frame, seed) {
  const out = {};
  const grid = relief(templates(seed), frame);
  for (const key of ['ice', 'rock', 'ocean', 'floor', 'roof', 'freeboard', 'draft', 'pressure'])
    out[key] = new Float32Array(width * height);
  for (let i = 0; i < out.ice.length; i++) {
    const { ice, gap, depth } = column(frame, grid, i);
    out.ice[i] = ice;
    out.rock[i] = depth;
    out.ocean[i] = gap;
    out.floor[i] = grid.floor[i];
    out.roof[i] = grid.roof[i];
    // Separate floating-column diagnostic. Do not move the atlas datum,
    // distort measured stereo posts or feed these offsets into the ocean.
    out.freeboard[i] = (ice - frame.ice) * 1000 * free;
    out.draft[i] = (ice * rho) / water;
    out.pressure[i] = (ice * rho * gravity) / 1000; // km -> MPa
  }
  return out;
}

// Extend the existing regional forcing convention across the wet sphere.
// The analytic eclipse-day frost experiment is a separate, fixed scenario.
export function circulation(frame, fields, config) {
  const w = flow(frame, fields, config);
  if (!w.wet) throw Error('No wet basin');
  const out = {};
  for (const key of ['current', 'east', 'north', 'heat', 'melt', 'spread', 'sx', 'sy', 'lid', 'tide', 'drag'])
    out[key] = new Float32Array(N);
  const h = new Float64Array(N);
  for (let k = 0; k < N; k++) {
    out.current[k] = w.speed[k] * 1000;
    out.east[k] = -w.east[k] * 1000;
    out.north[k] = -w.north[k] * 1000;
    out.heat[k] = w.heating[k] * 1000;
    out.melt[k] = w.melt[k] * 31557600 * 1000;
    out.drag[k] = water * 0.0025 * w.speed[k] ** 2 * 1e6;
    const raw = frame.ice * 1000 - w.roof[k];
    const change = (w.heating[k] / (water * 334000) + w.melt[k]) * 31557600 * 1e6;
    h[k] = raw - Math.min(raw * 0.1, Math.max(-raw * 0.1, change));
    out.lid[k] = h[k] / 1000;
    out.tide[k] = peakShear(lat(Math.floor(k / W)), lon(k % W), frame.eccentricity) / 1000;
  }
  const dy = 2 * rad * 1560800;
  for (let j = 0; j < H; j++) {
    const dx = dy * Math.cos(lat(j) * rad);
    for (let i = 0; i < W; i++) {
      const k = j * W + i;
      // Centered north differences are undefined at the outer two rows.
      if (!j || j === H - 1) {
        out.sx[k] = out.sy[k] = out.spread[k] = NaN;
        continue;
      }
      const head = (-rho * gravity * free * h[k]) / 1000;
      out.sx[k] = (head * (h[i === W - 1 ? k - W + 1 : k + 1] - h[i ? k - 1 : k + W - 1])) / (2 * dx);
      out.sy[k] = (head * (h[k - W] - h[k + W])) / (2 * dy);
      out.spread[k] = Math.hypot(out.sx[k], out.sy[k]);
    }
  }
  return out;
}
export function generate(world, send, history = false) {
  const config = { ...world.input, onset: world.onset };
  const frames = evolve(config),
    frame = frames.at(-1);
  const fields = basin(config.seed);
  if (!history) {
    send(geometry(frame, config.seed));
    send(circulation(frame, fields, config));
  } else {
    const { bed, lid, gross } = integrate(frames, fields, config).at(-1);
    send({ bed, shift: lid, gross });
  }
}
