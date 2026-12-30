// Arcade chassis in the Atlas east/up/south frame. Height is radial, so
// gravity doesn't accelerate the truck down the tangent-plane horizon.
import { clamp, rad, R, mod } from './world.mjs';
export const gravity = 1.315,
  mph = 0.44704,
  limit = 500 * mph;
export const track = 1.94,
  axle = 2.33,
  wheel = 1.24;
const { sin, cos, abs, min, max, atan2 } = Math;
const ease = (x, y, k) => x + (y - x) * (1 - Math.exp(-k));
const move = (x, y, d) => x + clamp(y - x, -d, d);

// Fit the four contact patches. The cross difference is twist, absorbed
// independently by the wheel travel. Keep a skid plate under the centre.
function bed(t, model) {
  const a = t.heading * rad,
    s = sin(a),
    c = cos(a);
  const at = (u, v) => model.height(t.x + c * u + s * v, t.z + s * u - c * v);
  const h = t.feet;
  h[0] = at(-track, axle);
  h[1] = at(track, axle);
  h[2] = at(-track, -axle);
  h[3] = at(track, -axle);
  const center = at(0, 0);
  t.slope = (h[0] + h[1] - h[2] - h[3]) / (4 * axle);
  t.bank = (h[1] + h[3] - h[0] - h[2]) / (4 * track);
  const mean = (h[0] + h[1] + h[2] + h[3]) / 4;
  const twist = abs(h[0] + h[3] - h[1] - h[2]) / 4;
  return max(center - 0.68, mean + max(0, twist - 0.29));
}
export function truck(x, z, heading, model) {
  const t = {
    x,
    z,
    heading,
    speed: 0,
    vy: 0,
    feet: [0, 0, 0, 0],
    suspension: [0, 0, 0, 0],
    throttle: 0,
    turn: 0,
    brake: 0,
    spin: 0,
    distance: 0,
    air: 0,
    clearance: 0,
    drop: false,
    airborne: false,
    impact: 0,
    peak: 0,
    apex: 0,
    jump: 0,
    best: 0,
    time: 0,
    landed: -10,
    clock: 0,
    lastJump: 0,
    lastAir: 0,
    record: false,
    boost: -10,
  };
  t.y = t.floor = bed(t, model);
  t.pitch = clamp(Math.atan(t.slope), -0.7, 0.7);
  t.roll = clamp(Math.atan(t.bank), -0.55, 0.55);
  flex(t, 1);
  return t;
}
function flex(t, dt) {
  for (let i = 0; i < 4; i++) {
    const dy =
      t.feet[i] - t.y - (i < 2 ? 1 : -1) * axle * sin(t.pitch) - (i % 2 ? 1 : -1) * track * sin(t.roll);
    t.suspension[i] = ease(t.suspension[i], clamp(dy, -0.38, 0.43), dt * 30);
  }
}
export function pulse(t) {
  if (t.airborne) {
    t.drop = true;
    return;
  }
  t.boost = t.time;
  t.vy = max(0, t.vy) + 10;
  t.airborne = true;
}
const step = 1 / 120;
export function advance(t, model, dt, throttle, turn, stop = false) {
  t.clock += dt;
  while (t.clock + 1e-10 >= step) {
    t.clock -= step;
    integrate(t, model, step, clamp(throttle, -1, 1), clamp(turn, -1, 1), stop);
  }
}
function integrate(t, model, dt, throttle, turn, stop) {
  t.time += dt;
  t.turn = ease(t.turn, turn, dt * 9);
  t.brake = Number(throttle < 0 || (stop && t.speed !== 0));
  t.throttle = ease(t.throttle, max(0, throttle), dt * 13);
  // Vectoring thrusters provide steering in flight and braking on ice.
  const drive =
    throttle > 0 ? limit * throttle : throttle < 0 && (!t.airborne || t.speed < 0) ? 22 * throttle : 0;
  const accel = stop ? 68 : throttle < 0 ? (t.speed > 0 ? 68 : 12) : throttle > 0 ? 40 : t.airborne ? 0 : 4;
  t.speed = move(t.speed, drive, dt * accel);
  const v = abs(t.speed);
  t.heading = mod(
    t.heading + dt * t.turn * (t.speed < 0 ? -1 : 1) * min(98, 6400 / (v + 36)) * (t.airborne ? 0.76 : 1),
  );
  const travel = t.speed * dt;
  t.x += sin(t.heading * rad) * travel;
  t.z -= cos(t.heading * rad) * travel;
  t.distance += abs(travel);
  t.spin = (t.spin + travel / wheel) % (2 * Math.PI);
  const floor = bed(t, model);
  t.floor = floor;
  const fall = gravity + (t.drop ? 23 : 0);
  t.y += (t.vy - 0.5 * fall * dt) * dt;
  t.vy -= fall * dt;
  t.impact *= Math.exp(-dt * 7);
  if (t.y <= floor) {
    // A rising slope redirects part of the drive speed upward. Limit the
    // impulse on sharp creases. Descending terrain cannot pull us down.
    const ramp = clamp(t.speed * t.slope, -0.38 * v, 0.17 * v);
    if (t.airborne) {
      t.impact = clamp((ramp - t.vy) / 21);
      if (t.air > 0.45) {
        t.landed = t.time;
        t.peak = t.apex;
        t.record = t.jump > t.best;
        t.best = max(t.best, t.jump);
        t.lastAir = t.air;
        t.lastJump = t.jump;
      }
    }
    t.y = floor;
    t.vy = max(0, ramp * 0.76);
    t.airborne = t.drop = false;
    t.air = t.apex = t.jump = 0;
  } else {
    t.airborne ||= t.y - floor > 0.4;
    if (t.airborne) {
      t.air += dt;
      t.jump += abs(travel);
      t.apex = max(t.apex, t.y - floor);
    }
  }
  t.clearance = max(0, t.y - floor);
  const contact = clamp(1 - t.clearance / 0.85);
  const pitch =
    contact * clamp(Math.atan(t.slope), -0.7, 0.7) +
    (1 - contact) * clamp(atan2(t.vy, v + 28), -0.31, 0.38);
  t.pitch = ease(t.pitch, pitch + 0.024 * t.throttle - 0.05 * t.brake, dt * (6 + 10 * contact));
  t.roll = ease(
    t.roll,
    contact * clamp(Math.atan(t.bank), -0.55, 0.55) - 0.12 * t.turn * clamp(v / 30),
    dt * 10,
  );
  flex(t, dt);
}
// The radial drop is applied only for drawing. Follow the vehicle from
// behind, raising the chase camera if a crest comes between it and the cab.
export function camera(t, model, ratio, look) {
  const a = (t.heading + look.yaw) * rad;
  const y = t.y + Math.sqrt(R * R - t.x * t.x - t.z * t.z) - R;
  const pos = [t.x, y, t.z];
  const speed = abs(t.speed) / limit;
  const fov = (ratio < 1 ? 52 : 69) + 8 * speed;
  const lens = Math.tan((fov * rad) / 2) / Math.min(1.55, ratio);
  if (look.hood) {
    const dist = 3.93;
    const x = t.x + dist * sin(t.heading * rad),
      z = t.z - dist * cos(t.heading * rad);
    return {
      pos,
      eye: [x, max(y + 2.93 + dist * sin(t.pitch), model.ground(x, z) + 1.05), z],
      pitch: clamp(look.pitch - 6 + t.pitch * 23, -70, 70),
      heading: a / rad,
      fov: 76 + 8 * speed,
    };
  }
  const d = ((ratio < 1 ? 15.8 : 19.2) + 6.2 * speed + (look.short ? 3.4 : 0)) * (look.zoom ?? 1);
  const tilt = clamp(14.5 + look.pitch + min(19, t.clearance * 0.26) - t.pitch * 14, 7, 76) * rad;
  const dx = -d * sin(a) * cos(tilt),
    dz = d * cos(a) * cos(tilt);
  const base = y + 1.94 - 0.23 * t.impact;
  let h = d * sin(tilt);
  for (let i = 1; i <= 9; i++) {
    const u = i / 9;
    h = max(h, (model.ground(t.x + dx * u, t.z + dz * u) + 0.56 + u * 0.8 - base) / u);
  }
  const pitch =
    -atan2(h, d * cos(tilt)) / rad + Math.atan(lens * (look.short ? 0.078 : ratio < 1 ? 0.12 : 0.2)) / rad;
  return { pos, eye: [t.x + dx, base + h, t.z + dz], pitch, heading: a / rad, fov };
}
