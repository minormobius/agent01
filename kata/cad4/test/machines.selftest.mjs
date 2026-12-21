/* CAD⁴'s machines selftest: the pulley's cupped seat and four-cheeked block; the block and tackle; the room; the spinneret.
   node kata/cad4/test/machines.selftest.mjs   (~30 s) */
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), K = await import(path.join(here, "../js/kernel.js")), { PARTS, ORDER } = await import(path.join(here, "../js/parts.js"));
let checks = 0, fails = 0;
const ok = (c, msg) => { checks++; if (!c) { fails++; console.log("FAIL " + msg); } else console.log("ok   " + msg); };
const P = Math.PI, off = (a, b) => Math.abs(a / b - 1), pc = (x) => (x * 100).toFixed(2) + "%";

{ // the pulley: a rope's seat has to be a cup
  const T = PARTS.pulley, rest = T.check.map(([a, b]) => K.fit(T, a, b, {}, 18).overlap), way = (k, to, ov = {}) => Math.max(...T.check.filter((c) => c[0] === "rope").map(([a, b]) => K.sweep(T, a, b, [{ ...ov, [k]: 0 }, { ...ov, [k]: to }], 6, 16).worst)) > 0;
  const cup = ["rz", "rw"].every((k) => way(k, 0.6) && way(k, -0.6)), trough = way("rz", 0.6, { open: 0.7, guard: 0 }) && !way("rw", 1.6, { open: 0.7, guard: 0 }), flat = !way("rw", 1.6, { flange: 0, guard: 0 }), guarded = way("rw", 0.8, { flange: 0 }) && way("rw", -0.8, { flange: 0 });
  const spin = Math.max(...[["wheel", "pin"], ["wheel", "block"], ["rope", "wheel"]].map(([a, b]) => K.sweep(T, a, b, "turn", 0, 90, 3, 16).worst));
  ok(rest.every((v) => v === 0) && cup && trough && flat && guarded && spin === 0, "the pulley: nothing touches, and the wheel turns a quarter turn (it has four-fold symmetry) clear of pin, block and rope; in a cupped groove the rope cannot leave along z or w; open the groove along w (our groove) and it walks off through w; with no flange and a block like ours (cheeks across z only) it leaves through w; two more cheeks across w hold it");
}
{ // the block and tackle
  const T = PARTS.tackle, len = (lift) => { const P = T.ropePts.map((q) => q.map((v) => K.num(v, { lift }))); let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(...P[i].map((v, k) => v - P[i - 1][k])); return { l, hand: P[P.length - 1][1] }; };
  const a = len(0), b = len(0.6), c = len(1.2), clear = [0, 0.6, 1.2].every((lift) => T.check.every(([x, y]) => K.fit(T, x, y, { lift }, 16).overlap === 0));
  ok(clear && Math.abs(a.l - b.l) < 1e-9 && Math.abs(a.l - c.l) < 1e-9 && Math.abs(a.hand - c.hand - 2.4) < 1e-9, `the block and tackle: raised 1.2, nothing touches on the way, the rope keeps its length (${a.l.toFixed(3)}) and the hand comes down ${(a.hand - c.hand).toFixed(1)}: twice the lift, so half the pull`);
}
{ // the room
  const T = PARTS.room, s0 = K.compile(T, { open: 0 }).sdf, s1 = K.compile(T, { open: 100 }).sdf, swing = Math.max(K.sweep(T, "door", "house", "open", 0, 110, 11, 24).worst, K.sweep(T, "door", "ground", "open", 0, 110, 4, 20).worst);
  ok(swing === 0 && s0(2.24, 1, 0, 0) < 0 && s1(2.24, 1, 0, 0) > 0.2 && s1(2.1, 1, 0, 0) > 0.2 && s1(2.1, 1, 0, 1) < 0 && s1(2.1, 2.3, 0, 0) < 0 && s0(0, 1.3, 1, -1) > 0.5, "the room: the door swings from shut to 110° clear of the wall and the ground; shut, it fills the way out; open, the doorway is air at w = 0 and wall a metre ana of it and above the lintel");
}
{ // the spinneret: the spigot's shape is the product
  const T = PARTS.spinneret, s = K.compile(T), part = Object.fromEntries(T.show.map((n, i) => [n, s.parts[i].sdf]));
  const clear = [0.6, 3.2].every((draw) => T.check.every(([a, b]) => K.fit(T, a, b, { draw }, 18).overlap === 0));
  const way = (other, k, to) => K.sweep(T, "one", other, [{ [k]: 0 }, { [k]: to }], 8, 16).worst > 0, side = (other) => ["cx", "cz", "cw"].map((k) => (way(other, k, 1.2) ? "x" : ".") + (way(other, k, -1.2) ? "x" : ".")).join(" ");
  ok(clear && side("hose") === "xx xx xx" && side("band") === "xx xx .." && !way("hose", "cy", 1.5), `the spinneret: a fibre, a ribbon and a rope leave the plate without touching it, at any length; the hose from a shell-shaped gap holds the rope's middle fibre every sideways way (${side("hose")} along x, z, w) and lets it slide only along the rope; the band a ring-shaped gap would make lets it out along w (${side("band")})`);
  // the hose spigot's plug hangs on struts upstream; downstream of them the gap is open all the way round
  const gap = [[0.47, 0, 0], [0, 0.47, 0], [0, -0.47, 0], [0, 0, 0.47], [0, 0, -0.47], [0.33, 0.33, 0], [0.27, 0.27, 0.27]];
  ok(gap.every((d) => part.plate(1 + d[0], 0.1, d[1], d[2]) > 0.03) && part.plate(1, 0.4, 0.47, 0) < 0 && part.plate(1, 0.4, 0, -0.47) < 0 && part.plate(1.33, 0.4, 0.33, 0) > 0.03 && part.plate(1.1, 0.1, 0.05, 0.1) < 0 && part.hose(1.47, -1, 0, 0) < 0 && part.hose(1, -1, 0, 0.47) < 0 && part.hose(1, -1, 0, 0) > 0.3, "its plug is solid and stands in a gap that is open all round at the mouth, crossed only by struts upstream; what comes out is closed in x, z and w and hollow inside");
}
{ // the wings (papers/w2): the stretch op against a brute-force distance, the round wing's volume and its slices
  const E = K.compile({ op: "stretch", k: [0.5, 0.05], of: { op: "disc", r: 1 } }), ring = []; for (let i = 0; i < 40000; i++) { const t = (i / 40000) * 2 * Math.PI; ring.push([0.5 * Math.cos(t), 0.05 * Math.sin(t)]); }
  let over = 0, sign = true, seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 1.6 - 0.8;
  for (let n = 0; n < 400; n++) { const x = rnd(), y = rnd() * 0.3; let best = 1e9; for (const q of ring) best = Math.min(best, Math.hypot(x - q[0], y - q[1])); const f = E.sdf(x, y, 0, 0), inside = (x / 0.5) ** 2 + (y / 0.05) ** 2 < 1; if ((f < 0) !== inside) sign = false; over = Math.max(over, Math.abs(f) - best); }
  const W = K.compile(PARTS.wing, { alpha: 0 }), vol = K.measure(W, 80, 2).volume, exact = Math.PI * 0.5 * 0.05 * Math.PI * 16, at = (z, w) => W.sdf(0, 0, z, w) < 0;
  const names = ["wing", "wingspan", "wingelliptic", "wingsheet", "wingstrip", "wingellipse", "wingrect", "wingring"];
  ok(sign && over < 1e-3 && Math.abs(vol / exact - 1) < 0.12 && at(3.9, 0) && !at(4.1, 0) && at(2.6, 3) && !at(2.7, 3) && !at(0, 4.1) && names.every((k) => ORDER.includes(k)) && K.compile(PARTS.wingring).sdf(0, 0, 0, 0) > 0 && K.compile(PARTS.wingstrip).sdf(0, 0, 0, 5.9) < 0,
    `the wings: a stretched disc's function has the ellipse's sign and never exceeds the true distance (worst excess ${over.toExponential(1)}); the round wing's 4-volume is ${vol.toFixed(2)} against π²·0.4 = ${exact.toFixed(2)}; its slice at w = 3 has half-span √7 and it ends at w = 4; the ring has a hole and the strip runs on along w`);
}
console.log(`\n${checks - fails}/${checks} checks`);
process.exit(fails ? 1 : 0);
