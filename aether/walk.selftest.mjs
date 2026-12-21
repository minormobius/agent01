import assert from 'node:assert/strict';
import { clear, centers, roomOf, routeTo, stops } from './floor.js';

for (const x of centers) {
  assert(!clear(x, -12), 'monument');
  assert(!clear(x - 4.65, -4.45), 'lamp');
  assert(!clear(x + 4.95, 5.7), 'column');
  assert(clear(x + 6.4, -12), 'aisle');
}
for (const x of [-16, 16]) {
  assert(clear(x, 0), 'bridge');
  assert(!clear(x, 3.5), 'railing');
}
let tested = 0;
// Exercise starts from both sides of all the lamps, plinths and columns,
// including the area behind each monument and both pedestrian bridges.
for (let x = -41; x <= 41; x += 0.5) {
  for (let z = -56; z <= 5.8; z += 0.25) {
    if (!clear(x, z)) continue;
    for (const n of [0, 1, 2, 3]) {
      let ax = x,
        az = z;
      for (const [bx, bz] of routeTo({ x, z }, n)) {
        const steps = Math.ceil(Math.hypot(ax - bx, az - bz) / 0.12);
        for (let i = 1; i <= steps; i++) {
          if (!clear(ax + ((bx - ax) * i) / steps, az + ((bz - az) * i) / steps)) {
            assert.fail(
              'Blocked route from ' + [x, z] + ' to room ' + n + ' via ' + [ax, az] + ' to ' + [bx, bz],
            );
          }
        }
        ax = bx;
        az = bz;
      }
      assert.equal(roomOf(ax, az), n);
      assert.deepEqual([ax, az], stops[n]);
      tested++;
    }
  }
}
console.log(tested + ' routes clear');
