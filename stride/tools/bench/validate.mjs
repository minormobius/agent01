import assert from "node:assert/strict";
import fs from "node:fs";
import load from "../../vendor/mujoco.js";
import { Workbench, tip } from "../../bench/sim.mjs";
const file = (name) => fs.readFileSync(new URL("../../bench/assets/" + name, import.meta.url));
const data = JSON.parse(file("forms.json"));
const bin = file("forms.bin");
assert.equal(data.forms.length, 37);
for (const { nv, nf, offset } of data.forms) {
  assert(offset + nv * 24 + nf * 6 <= bin.length);
  for (let k = 0; k < nf * 3; k++) assert(bin.readUInt16LE(offset + 24 * nv + 2 * k) < nv);
}
const m = await load(),
  b = new Workbench(m, file("bench.xml").toString(), data);
function finish() {
  for (let i = 0; i < 2300 && b.cycle; i++) {
    b.tick();
    if (i % 25 === 0) {
      assert(b.d.qpos.every(Number.isFinite));
      for (let j = 0; j < 31; j++)
        assert(Math.abs(b.d.actuator_force[j]) <= b.joints[j].limit + 1e-6);
    }
  }
  assert(!b.cycle);
}
assert.equal(b.model.nu, 31);
for (const s of ["left", "right"]) {
  const p = tip(b.d, s);
  assert(Math.hypot(...b.targets[s].map((x, i) => x - p[i])) < 0.0001);
}
function press(offset, k = 240, depth = 22) {
  b.offset = offset;
  b.k = k;
  b.depth = depth;
  b.start("press");
  finish();
  assert(b.travel < 0.1);
  return b.peak;
}
const centered = press(0);
assert(centered > 19.9 && centered < 21);
assert.equal(centered, press(0));
assert(press(45) < 0.01);
assert(press(0, 600) < centered);
assert(press(0, 240, 5) < centered);
console.log("Press (mm)", centered, "miss", press(45));
b.start("sweep");
finish();
console.log("Peak horizontal displacement (mm)", b.distance);
assert(b.distance > 125 && b.distance < 240);
assert(Math.abs(b.block[2] + 0.015) < 0.001);
b.reset();
const poses = [Array.from(b.goal)];
for (let i = 0; i < 31; i++) {
  const angle = b.goal[i] + (b.goal[i] + 0.035 > b.joints[i].range[1] ? -0.035 : 0.035);
  b.setJoint(i, angle);
  assert.equal(b.goal[i], angle);
}
poses.push(Array.from(b.goal));
b.sequence(poses, 0.8);
finish();
assert.deepEqual(Array.from(b.goal), poses[1]);
assert(b.work > 0);
b.reset();
assert.equal(b.trace.length, 0);
console.log("31 axes, two-pose playback and reset passed");
