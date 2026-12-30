// One glass box, three independent modules. Run with Node 24 from any directory.
import assert from 'node:assert/strict';
import { compile } from '../../kata/cad4/js/kernel.js';
import { box, span, add, refract, norm } from '../../ana/prism/js/optics.js';
import { fresnel, reflectUnpolarized } from '../../four/lumen/js/optics.js';

const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-12, `${x} != ${y}`);
const size = [4, 6, 8, 2];
const solid = compile({ op: 'box', size });       // CAD4 uses full lengths
const glass = box(size.map(s => s / 2));          // PRISM uses half lengths
const start = [0, 0, 0, -2];

function enter(theta) {
  const ray = [Math.sin(theta), 0, 0, Math.cos(theta)];
  const [t, , face] = span(glass, start, ray);
  const point = add(start, ray, t);
  near(point[3], -1);
  near(solid.sdf(...point), 0);
  assert.ok(solid.sdf(...add(point, ray, -1e-6)) > 0);
  assert.ok(solid.sdf(...add(point, ray, 1e-6)) < 0);
  const { d, tir } = refract(ray, glass.faces[face].n, 1, 1.5);
  assert.equal(tir, false);
  near(norm(d), 1);
  near(1.5 * d[0], ray[0]);
  assert.ok(d[3] > 0);
  return { point, d, R: reflectUnpolarized(theta, 1, 1.5, 4) };
}

near(enter(0).R, 0.04);
const theta = Math.PI / 6;
const hit = enter(theta);
near(hit.d[0], 1 / 3);
const { Rs, Rp } = fresnel(theta, 1, 1.5);
near(hit.R, (2 * Rs + Rp) / 3);
console.log('30° from air to glass', hit);

// From inside the same box, head toward the +w face above the critical angle.
const ray = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
const reflected = refract(ray, [0, 0, 0, -1], 1.5, 1);
assert.ok(reflected.tir && fresnel(Math.PI / 4, 1.5, 1).tir);
near(reflected.d[3], -ray[3]);
near(reflectUnpolarized(Math.PI / 4, 1.5, 1, 4), 1);
console.log('4D reuse checks passed');
