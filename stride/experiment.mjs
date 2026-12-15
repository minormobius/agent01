// Run with a recent Node release. No package installation required.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import load from "./vendor/mujoco.js";
import { Walker, defaults } from "./walker.mjs";
const asset = (name, enc) =>
  readFileSync(new URL("./assets/" + name, import.meta.url), enc);
const mj = await load();
const weights = new Uint8Array(asset("stride.f32"));
const sim = new Walker(mj, asset("g1.xml", "utf-8"), weights.buffer);
assert.equal(sim.model.opt.timestep, 0.002);
assert.equal(sim.soles.length, 8);

// Push times are integer control ticks. No rendering or wall-clock dependencies.
function run(period, pushTick, grip = 0.16) {
  sim.param = { ...defaults, period, grip };
  sim.reset();
  let forceTicks = 0,
    lead = "",
    phase = "";
  for (let j = 0; j < 500 && !sim.fell; j++) {
    if (j === pushTick) {
      lead = ["neither", "L", "R", "both"][
        +sim.contact[0] + 2 * sim.contact[1]
      ];
      phase = (sim.phase % 1).toFixed(4);
      sim.nudge();
    }
    sim.tick();
    if (sim.frameForce > 0) {
      assert.ok(Math.abs(sim.frameForce - 150) < 1e-8);
      forceTicks++;
    }
  }
  assert.ok(Number.isFinite(sim.work + sim.distance));
  assert.equal(forceTicks, pushTick === null ? 0 : 6);
  return {
    period_s: period,
    mu: grip,
    command_m_s: sim.param.speed,
    push_s: pushTick === null ? "" : (pushTick / 50).toFixed(2),
    force_N: forceTicks ? 150 : 0,
    clock_phase: phase,
    prior_20ms_contact: lead,
    end_s: (sim.stepCount / 500).toFixed(3),
    upright_10s: +!sim.fell,
    path_m: sim.distance.toFixed(4),
    x_m: sim.data.qpos[0].toFixed(4),
    y_m: sim.data.qpos[1].toFixed(4),
    abs_work_j: sim.work.toFixed(2),
  };
}

const reference = run(0.8, 100, 1);
assert.equal(reference.upright_10s, 1);
assert.deepEqual(
  run(0.8, 100, 1),
  reference,
  "Unexpected state persisted across resets",
);
const check = run(0.8, 100);
assert.equal(check.upright_10s, 0);
assert.deepEqual(run(0.8, 100), check);
assert.equal(run(0.82, 100).upright_10s, 1);
if (!process.argv.includes("--sweep")) {
  console.log(
    "PASS. MuJoCo " +
      mj.mj_versionString() +
      ". Repeatability, impulse, floor and period checks passed.",
  );
} else {
  console.log(Object.keys(reference).join(","));
  const print = (row) => console.log(Object.values(row).join(","));
  print(reference);
  for (const period of [0.8, 0.82]) {
    print(run(period, null));
    let passed = 0;
    for (let tick = 80; tick <= 120; tick += 2) {
      const row = run(period, tick);
      passed += row.upright_10s;
      print(row);
    }
    console.error(
      "Period " +
        period.toFixed(2) +
        " s stayed up at " +
        passed +
        "/21 push times",
    );
  }
}
