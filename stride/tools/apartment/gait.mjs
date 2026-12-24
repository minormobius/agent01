import { pathToFileURL, fileURLToPath } from "node:url";
const base = fileURLToPath(new URL("../../", import.meta.url));
const { Walker } = await import(pathToFileURL(base + "/walker.mjs").href);
const { default: load } = await import(pathToFileURL(base + "/vendor/mujoco.js").href);
import fs from "node:fs";
const path = base + "/assets/";
const mj = await load();
const w = new Walker(
  mj,
  fs.readFileSync(path + "g1.xml", "utf8"),
  new Uint8Array(fs.readFileSync(path + "stride.f32")).buffer,
);
const frames = [];
for (let t = 0; t < 201; t++) {
  if (t > 0) w.tick();
  if (!t || t >= 160) {
    let q = w.data.xquat,
      p = w.data.xpos;
    let pose = Array.from({ length: 14 }, (_, j) =>
      [
        p[j * 3] - p[3],
        p[j * 3 + 1] - p[4],
        p[j * 3 + 2],
        q[j * 4 + 1],
        q[j * 4 + 2],
        q[j * 4 + 3],
        q[j * 4],
      ].map((x) => +x.toFixed(5)),
    );
    frames.push(pose);
  }
}
fs.writeFileSync(base + "apartment/assets/gait.json", JSON.stringify({ frames }));
