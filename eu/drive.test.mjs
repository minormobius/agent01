import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { advance, camera, gravity, limit, mph, pulse, truck } from './public/surface/drive.mjs';
import { terrain } from './public/surface/world.mjs';
import { scenario } from './public/ice/scene.mjs';
import { selectHistory } from './public/ice/history.mjs';
const near = (a, b, tol = 1e-6) => assert(Math.abs(a - b) < tol, a + ' vs ' + b);
const flat = { height: () => 0, ground: () => 0 };
const t = truck(0, 0, 0, flat);
advance(t, flat, 6, 1, 0);
near(t.speed / mph, 500);
near(t.clearance, 0);
assert(!t.airborne);
pulse(t);
advance(t, flat, 3, 1, 0);
near(t.clearance, 30 - 4.5 * gravity);
near(t.jump, limit * 3);
pulse(t);
advance(t, flat, 2, 1, 0);
assert(!t.airborne && !t.drop && t.best > 900);
near(t.clearance, 0);
advance(t, flat, 5, -1, 0);
assert(t.speed < 0);
const ramp = { height: (x, z) => Math.max(0, Math.min(12, (-z - 40) * 0.17)) };
const jump = truck(0, 0, 0, ramp);
advance(jump, ramp, 4, 1, 0);
assert(jump.airborne && jump.clearance > 3);
const file = (name) => readFileSync(new URL('./public/' + name, import.meta.url));
const survey = JSON.parse(file('data/sites.json')).find((s) => s.id === 'inset');
const bytes = file('data/inset.bin');
survey.data = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
const plates = scenario(selectHistory(JSON.parse(file('ice/forcing.json')), new URLSearchParams())).plates;
const ice = terrain([9, 85.5], survey, 1, 'shear', plates);
const depart = () => truck(...ice.frame.local(8.981645, 85.720824), 258, ice);
const a = depart(),
  b = depart();
for (let i = 0; i < 1800; i++) {
  const turn = i >= 600 && i < 720 ? 0.6 : 0;
  advance(a, ice, 1 / 30, 1, turn);
  advance(b, ice, 1 / 60, 1, turn);
  advance(b, ice, 1 / 60, 1, turn);
  near(a.y, b.y);
  assert(a.y >= a.floor && a.speed <= limit);
  if (i === 179) assert(a.best > 250 && a.airborne);
  for (const hood of [true, false]) {
    const shot = camera(a, ice, 0.5, { yaw: 0, pitch: 0, hood });
    assert(shot.eye.every(Number.isFinite));
    assert(shot.eye[1] > ice.ground(shot.eye[0], shot.eye[2]));
  }
}
assert(a.distance > 12000 && a.heading !== 258);
near(a.distance, b.distance);
// Reused mesh rows must give the exact fresh mesh even after wraparound,
// changes of direction or an origin reset.
const saved = globalThis.self;
try {
  let result;
  globalThis.self = { postMessage: (r) => (result = r) };
  await import('./public/surface/mesh.mjs');
  const start = { origin: [9, 85.5], site: survey, seed: 1, style: 'shear', plates, driving: true };
  self.onmessage({ data: { ...start, x: a.x, z: a.z } });
  for (const [x, z] of [
    [a.x + 12, a.z - 16],
    [-1900, -1400],
    [-1920, -1380],
  ]) {
    self.onmessage({ data: { x, z } });
    const { vertex, indices } = result;
    self.onmessage({ data: { ...start, x, z } });
    assert(Buffer.from(result.vertex.buffer).equals(Buffer.from(vertex.buffer)));
    assert(Buffer.from(result.indices.buffer).equals(Buffer.from(indices.buffer)));
  }
} finally {
  if (saved === undefined) delete globalThis.self;
  else globalThis.self = saved;
}
console.log(
  'Rocket truck passed. Ice contacts, flight, two frame rates, camera clearance and rolling mesh.',
);
