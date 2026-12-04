#!/usr/bin/env node
/* kata/wing4/js/law.js against the data it was made from and the closed forms. < 1 s. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { coefficients, leastInducedDrag, DISC } from "../js/law.js";
const here = path.dirname(fileURLToPath(import.meta.url)), J = (f) => JSON.parse(fs.readFileSync(path.join(here, "../data", f), "utf8"));
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? "ok   " : "FAIL ") + m); };
const L = J("line.json"), T = J("trefftz.json"), near = (a, b, t) => Math.abs(a / b - 1) < t;
ok(near(T.k_half, 3 / 16, 1e-3) && T.rows.every((r) => r.k >= T.k_half - 1e-9), `the far-wake energy at the semi-elliptic loading is 3/16 (${T.k_half.toFixed(5)}) and no other loading of the family is lower`);
ok(near(T.Mprime_over_rho_a3, 8 / 3, 1e-3), `a disc's broadside added mass comes out as (8/3) rho a^3 (${T.Mprime_over_rho_a3.toFixed(4)})`);
ok(L.elliptic.every((r) => near(r.CLalpha, r.CLalpha_pencil, 5e-4) && near(r.CDi_over_CL2, r.CDi_pencil, 1e-3)), "the elliptic-chord round wing matches its closed form: lift slope 2 pi / (1 + pi^2 c0 / 8a), C_Di = (pi c0 / 16a) C_L^2");
ok(L.constant.every((r) => { const c = coefficients({ kind: "disc", aOverC: r.a_over_c }, 0.1); return near(c.slope, r.CLalpha, 1e-4) && near(c.k, r.CDi_over_CL2, 1e-4); }) && DISC.length === L.constant.length, "law.js's table is line4.py's, row for row");
ok(L.constant.every((r) => r.efficiency < 1 && r.efficiency > 0.8 && r.CDi_over_CL2 > r.CDi_round_formula), "a constant chord always costs more than the least drag, and never more than a fifth more for a/c up to 16");
{ const c = coefficients({ kind: "disc-elliptic", aOverC0: 4 }, 0.1), S = (2 * Math.PI / 3) * (1 / 4), Lf = 0.5 * c.CL * S, D = 0.5 * (c.CD) * S;
  ok(near(D, leastInducedDrag(Lf, 1, 1, 1), 1e-9), "the elliptic-chord wing's drag is exactly the least induced drag for its lift (rho = U = a = 1)"); }
{ const s = coefficients({ kind: "strip", AR: 6 }, 0.1); ok(near(s.slope, 2 * Math.PI / (1 + 2 / 6), 1e-12) && near(s.k, 1 / (6 * Math.PI), 1e-12), "the strip planform is our own finite wing"); }
ok(coefficients({ kind: "disc", aOverC: 4 }, 0.5, { alphaStall: 0.2 }).CL === coefficients({ kind: "disc", aOverC: 4 }, 0.2).CL && coefficients({ kind: "disc", aOverC: 4 }, 0.1).Cm === null, "a stall angle, if supplied, only holds the lift; nothing here pretends to a computed stall or moment");
console.log(`\n${n - bad}/${n} checks`); process.exit(bad ? 1 : 0);
