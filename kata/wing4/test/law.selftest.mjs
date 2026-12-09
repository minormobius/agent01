#!/usr/bin/env node
/* kata/wing4/js/law.js against the data it was made from and the closed forms. < 1 s. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { coefficients, span, leastInducedDrag, DISC, SECTIONS } from "../js/law.js";
import { spawnSync } from "node:child_process";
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
{ const before = fs.readFileSync(path.join(here, "../js/law.js"), "utf8"), r = spawnSync(process.execPath, [path.join(here, "../mklaw.mjs")], { encoding: "utf8" }), after = fs.readFileSync(path.join(here, "../js/law.js"), "utf8"); fs.writeFileSync(path.join(here, "../js/law.js"), before);
  ok(r.status === 0 && before.replace(/\d{4}-\d\d-\d\d/g, "") === after.replace(/\d{4}-\d\d-\d\d/g, ""), "js/law.js is what mklaw.mjs makes from the data (dates aside)"); }
{ const all = [0.1, 0.05].flatMap((tau) => J(`section-tau${tau}.json`).rows.map((r) => ({ tau, ...r })));
  ok(all.length === 84 && all.every((r) => { const p = SECTIONS[r.tau + "@" + r.Re].polar.find((q) => q[0] === r.alpha); return p && near(p[2], r.CD, 1e-4) && Math.abs(p[1] - r.CL) < 1e-4; }), "every computed section point (2 thicknesses, 3 Reynolds numbers, 8 angles) is in law.js");
  ok(all.filter((r) => r.alpha === 0).every((r) => Math.abs(r.CL) < 2e-3) && all.every((r) => r.residual < 1e-8), "a symmetric section at zero incidence lifts nothing, and every Newton solve converged");
  ok(Object.values(SECTIONS).every((s) => s.a0 > 3 && s.a0 < 4.6) && Object.values(SECTIONS).filter((s) => s.Re <= 200).every((s) => s.a0 < 4.0), "the section's lift slope is 3.1 to 3.9 per radian at chord Reynolds numbers of 50 to 200, about half of 2 pi, and no more than 4.5 by 1600"); }
{ const s = { kind: "disc", aOverC: 4 }, a = span(s), b = span(s, Math.PI), c = span({ kind: "disc", aOverC: 8 });
  ok(near(b.slope, c.slope / 2, 1e-12) && near(b.k, c.k * 2, 1e-12) && near(span({ kind: "disc-elliptic", aOverC0: 4 }, 3).k, Math.PI / 64, 1e-12), "halving the section's lift slope is the same lifting line as doubling a/c (the equation knows only a0 c), and the elliptic wing's k does not depend on a0");
  const w = coefficients(s, 0.1, { section: { tau: 0.05, Re: 200 } }), aEff = 0.1 - w.k * w.CL; ok(w.CL > 0 && aEff > 0 && aEff < 0.1 && w.CD > SECTIONS["0.05@200"].polar[0][2], "with a computed section the wing sees less than its set angle and pays the section's drag plus the induced drag"); }
console.log(`\n${n - bad}/${n} checks`); process.exit(bad ? 1 : 0);
