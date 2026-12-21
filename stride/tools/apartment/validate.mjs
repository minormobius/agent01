import { space, obstacles, stops } from "./src/path.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const o = JSON.parse(readFileSync(new URL("../../apartment/assets/objects.json", import.meta.url)));
let count = 0;
for (let x = -25; x <= 25; x += 5) {
  const { plan, radius } = space(obstacles(o, x / 100));
  const a = stops.Kitchen,
    b = stops.Window;
  const p = plan(a, b);
  console.log(x, p?.limit, p?.length.toFixed(2), p?.pinch, plan(a, stops.Sofa)?.limit);
  if (!x) assert.equal(p.limit, 48);
  for (let u of Object.values(stops))
    for (let v of Object.values(stops)) {
      if (u === v) continue;
      const r = plan(u, v);
      assert.ok(r);
      for (let i = 1; i < r.points.length; i++) {
        const a = r.points[i - 1],
          b = r.points[i];
        for (let j = 0; j <= 5000; j++)
          assert(
            radius(a[0] + (j / 5000) * (b[0] - a[0]), a[1] + (j / 5000) * (b[1] - a[1])) >=
              r.limit / 200,
          );
      }
      count++;
    }
}
console.log(count, "paths checked");

assert.equal(count, 220);
for (const [cm, limit] of [
  [9, 39],
  [22, 53],
]) {
  const p = space(obstacles(o, cm / 100)).plan(stops.Kitchen, stops.Window);
  assert.equal(p.limit, limit);
}
