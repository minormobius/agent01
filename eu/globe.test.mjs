import { sphere, wrap } from './public/map/sphere.mjs';
import assert from 'node:assert/strict';
let count = 0;
for (const lat of [-90, -78, -22, 0, 36, 85, 90])
  for (const lng of [0, 87, 180, 293, 359.999]) {
    const g = sphere({ lat, lng }, 315, 290, 257);
    assert.equal(g.project(-lat, lng + 180), null);
    assert.equal(g.pick(315 + 258, 290), null);
    const center = g.pick(315, 290);
    assert(Math.abs(center.lat - lat) < 1e-6);
    const east = g.pick(315 + 257, 290);
    assert(Math.abs(east.lat) < 1e-7 && Math.abs(wrap(east.lng - lng) - 90) < 1e-7);
    for (let x = 60; x < 570; x += 17)
      for (let y = 34; y < 540; y += 13) {
        const p = g.pick(x, y);
        if (!p) continue;
        const q = g.project(p.lat, p.lng);
        assert(q && Math.hypot(q.x - x, q.y - y) < 1e-6);
        assert(p.lng >= 0 && p.lng < 360 && Math.abs(p.lat) <= 90 && p.depth >= 0);
        count++;
      }
  }
console.log(count, 'orthographic round trips, longitude wrap, poles and hidden hemisphere passed');
