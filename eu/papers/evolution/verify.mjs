import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (name) => readFileSync(new URL(name, import.meta.url));

// Audit the draft's denominators and the exceptions in the tables. Use
// archived results here so CI does not need to integrate the full ensemble.
function table(name) {
  const [keys, ...lines] = read(name + ".csv")
    .toString()
    .trim()
    .split("\n");
  const cols = keys.split(",");
  return lines.map((line) => {
    const fields = line.split(",");
    assert.equal(fields.length, cols.length);
    return Object.fromEntries(
      fields.map((v, i) => [
        cols[i],
        v === "" ? null : cols[i] === "law" ? v : +v,
      ]),
    );
  });
}
const draws = table("thermal"),
  stress = table("stress"),
  wet = draws.filter((r) => r.at_cut_ocean_km > 0);
const both = draws.filter((r) => r.early_pass && r.late_pass);
const count = (rows, test) => rows.filter(test).length;
assert.equal(draws.length, 4096);
assert.equal(stress.length, draws.length);
assert(draws.every((r, i) => r.id === i + 1 && r.id === stress[i].id));
assert.equal(both.length, 540);

// Reconstruct the masks from the reported quantities, including failed draws.
const inertiaOK = (x) => x >= 0.3523 && x <= 0.3571;
const iceOK = (x) => x >= 19 && x <= 39;
for (const [arm, nWet, nPass] of [
  ["early", 4083, 675],
  ["late", 4026, 601],
]) {
  const liquid = draws.filter((r) => r[arm + "_ocean_km"] > 0);
  assert.equal(liquid.length, nWet);
  assert(liquid.every((r) => iceOK(r[arm + "_ice_km"])));
  const passed = (r) => inertiaOK(r[arm + "_inertia"]);
  assert.equal(count(draws, passed), nPass);
  assert(draws.every((r) => +passed(r) === r[arm + "_pass"]));
  assert(draws.filter(passed).every((r) => r[arm + "_ocean_km"] > 0));
}
const sweep = table("sensitivity");
assert.equal(sweep.length, 72);
assert.equal(
  count(sweep, (r) => r.screen),
  35,
);
assert(sweep.every((r) => +inertiaOK(r.inertia) === r.screen));
assert(
  sweep.filter((r) => r.screen).every((r) => r.ocean_km > 0 && iceOK(r.ice_km)),
);
const lids = both
  .map((r) => Math.abs(r.early_ice_km - r.late_ice_km))
  .sort((a, b) => a - b);
assert.equal(((lids[269] + lids[270]) / 2).toFixed(2), "0.52");
console.log(
  "Inertia alone selects the same 540 of 4,096 pairs. Median ice difference is 0.52 km.",
);
assert.equal(
  count(both, (r) => r.early_core_km > 0 && !r.late_core_km),
  62,
);
assert.equal(
  count(both, (r) => r.late_first50_Myr !== null && r.late_first50_Myr < 3500),
  440,
);
assert.equal(wet.length, 4082);
assert.equal(
  count(wet, (r) => !r.cut_ocean_km),
  941,
);
assert.equal(
  count(wet, (r) => r.rock_support >= 1 === r.cut_ocean_km > 0),
  4064,
);
assert.equal(
  count(both, (r) => !r.cut_ocean_km),
  0,
);
assert.equal(
  count(stress, (r) => r.strong_loss_ocean_km === 0),
  145,
);
assert.equal(
  count(draws, (r) => r.early_peak_melt > 0),
  2,
);
assert.equal(
  count(stress, (r) => r.lower_solidus_peak > 0),
  131,
);
assert.equal(
  count(stress, (r) => r.refined_cut_ocean_km != null),
  227,
);
for (const [i, row] of stress.entries())
  if (row.refined_cut_ocean_km != null)
    assert.equal(row.refined_cut_ocean_km > 0, draws[i].cut_ocean_km > 0);
const ocean = table("circulation"),
  neutral = table("neutral");
assert.equal(ocean.length, 512);
assert.equal(neutral.length, 256);
for (const law of ["fixed", "varied", "neutral"]) {
  const subset = [...ocean, ...neutral].filter((r) => r.law === law);
  const pairs = subset
    .filter((r) => r.onset === 0.5)
    .map((a, i) => [a, subset[2 * i + 1]]);
  assert.equal(pairs.length, 128);
  for (const [i, [a, b]] of pairs.entries()) {
    assert.equal(a.id, both[i].id);
    assert.equal(a.id, b.id);
    assert.equal(a.seed, b.seed);
    assert.equal(b.onset, 3.5);
    assert(a.bed_residual_m < 1e-6 && b.bed_residual_m < 1e-6);
  }
  assert.equal(
    count(pairs, ([a, b]) => b.rms_cm_s > a.rms_cm_s),
    law === "neutral" ? 2 : 128,
  );
  assert.equal(
    count(pairs, ([a, b]) => b.matched_rms_cm_s > a.rms_cm_s),
    2,
  );
  assert.equal(
    count(pairs, ([a, b]) => b.export_m < a.export_m),
    law === "varied" ? 36 : 128,
  );
  if (law === "varied")
    assert.deepEqual(
      pairs.filter(([a, b]) => a.export_m < b.export_m).map(([a]) => a.id),
      [567],
    );
}
console.log(
  "Verified thermal histories, heat-loss and solidus tests and paired current results.",
);
