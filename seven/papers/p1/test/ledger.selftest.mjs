#!/usr/bin/env node
/* The paper's ledger: the computed values against the page's own code, the base table against its definition,
   every measured value has a source, and the built files are current.   node seven/papers/p1/test/ledger.selftest.mjs */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { disk, ringSizes, cumulative, latticeBall, freedom } from "../../../lattice.js";
import { V, SOURCES, BASE, corners, triangles, lastLayer, fill } from "../values.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)); let pass = 0, fail = 0;
const ok = (c, what) => { if (c) pass++; else { fail++; console.error("FAIL " + what); } };
// counts: the formulas against the abstract disk built triangle by triangle
const cum = cumulative(ringSizes(8));
for (let n = 1; n <= 6; n++) { const d = disk(n); ok(BigInt(d.tris.length) === triangles(n), `triangles in ${n} layers`); ok(BigInt(d.V) === corners(n) && d.V === cum[n], `corners within ${n}`); }
ok(V.T7 === "5,887" && V.T8 === "15,435" && V.B5 === "617" && V.B8 === "11,173", "the quoted counts");
ok(latticeBall(3, 5).at(-1) === 561, "561 FCC points within five steps"); ok(freedom(24, 3) === -18 && freedom(24, 4) === 2, "unknowns less equations, 24 corners");
// Proposition 2's table, against the first audit's cut-offs in R^3
ok([0.5, 0.1, 0.01, 0.002].map((c) => lastLayer(3, c)).join() === "9,16,24,30", "last layers in R^3: 9, 16, 24, 30");
// the base table: 24 corners, each with seven D4 roots in a ring; every step is answered by its reverse; 56 triangles; closes up modulo the periods
const isRoot = (v) => v.map(Math.abs).sort().join() === "0,0,1,1", sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]);
ok(BASE.corners.length === 24 && BASE.corners.every((c) => c.ring.length === 7 && c.ring.every(([v]) => isRoot(v)) && new Set(c.ring.map(([v]) => v.join())).size === 7), "24 corners, seven different roots each");
ok(BASE.corners.every((c, i) => c.ring.every(([v, k]) => BASE.corners[k].ring.some(([u, j]) => j === i && u.every((x, t) => x === -v[t])))), "every step has its reverse");
ok(BASE.corners.every((c) => c.ring.every(([v], i) => isRoot(sub(c.ring[(i + 1) % 7][0], v)))), "consecutive neighbours are joined: unit triangles");
const tri = new Set(); BASE.corners.forEach((c, i) => c.ring.forEach(([v, k], j) => tri.add([i, k, c.ring[(j + 1) % 7][1]].sort((a, b) => a - b).join() + "|" + [0, 1, 2, 3].map((t) => v[t] ** 2 + c.ring[(j + 1) % 7][0][t] ** 2).join())));
ok(BASE.corners.reduce((s, c) => s + c.ring.length, 0) === 168, "84 edges"); ok(tri.size >= 56, "at least 56 different triangles named");
const P = BASE.periods, inLattice = (d) => { for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) if ([0, 1, 2, 3].every((t) => a * P[0][t] + b * P[1][t] + c * P[2][t] === d[t])) return true; return false; };
ok(BASE.corners.every((c) => c.ring.every(([v, k]) => inLattice(sub(add(c.at, v), BASE.corners[k].at)))), "positions agree modulo the periods");
ok(new Set(BASE.corners.map((c) => c.at[3])).size === 2 && P.every((p) => p[3] === 0), "two levels along w, periods across it");
// every measured value names where it comes from; every token in the text has a value; the built files are current
ok(Object.values(SOURCES).every(([v, src]) => v && src && src.length > 3), "every measured value has a source");
const f = fill(fs.readFileSync(path.join(here, "../text.md"), "utf8")); ok(f.missing.length === 0, "no token without a value: " + f.missing.join(", "));
try { execFileSync("node", [path.join(here, "../build.mjs"), "--check"], { stdio: "pipe" }); ok(true); } catch (e) { ok(false, "DRAFT.md and paper.html are current (run build.mjs)"); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
