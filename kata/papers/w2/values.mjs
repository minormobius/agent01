/* W2's values: every number the paper takes from a computation, by name. text.md carries {{name}} tokens and the build
   fills them from here. kata's come from ../../wing4/data (trefftz4.py, line4.py); ana's planform numbers from
   ../../wing4/data/p2-ana.json, a copy of ana/wing4/data/p2.json on claude/epic-mayer-y28tpl. Numbers quoted from
   other people's work are literals in text.md. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), D = path.join(here, "../../wing4/data"), J = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const f2 = (x) => x.toFixed(2), f3 = (x) => x.toFixed(3), f4 = (x) => x.toFixed(4), f5 = (x) => x.toFixed(5), pct = (x) => "+" + (100 * x).toFixed(x < 0.1 ? 1 : 0) + "%";
export const T = J("trefftz.json"), L = J("line.json"), P = J("p2-ana.json");
const tp = (p) => T.rows.find((r) => r.p === p), lc = (ac) => L.constant.find((r) => r.a_over_c === ac), le = (c0) => L.elliptic.find((r) => r.c0 === c0), pm = (s) => P.rows.find((r) => r.shape === s);
export const V = { kHalf: f5(T.k_half), kErr: (100 * Math.abs(T.k_half / (3 / 16) - 1)).toFixed(2) + "%", mPrime: f4(T.Mprime_over_rho_a3), nodes: String(T.nodes), rout: String(T.Rout),
  k025: f4(tp(0.25).k), k045: f4(tp(0.45).k), k055: f4(tp(0.55).k), k075: f4(tp(0.75).k), k1: f4(tp(1).k), k2: f4(tp(2).k), over1: pct(tp(1).k / T.k_half - 1), over2: pct(tp(2).k / T.k_half - 1),
  anaDisc: f4(pm("disc").M), anaSquare: pct(1 / pm("square").merit - 1), anaE75: pct(1 / pm("ellipse b/a = 0.75").merit - 1), anaE5: pct(1 / pm("ellipse b/a = 0.5").merit - 1), anaE25: pct(1 / pm("ellipse b/a = 0.25").merit - 1),
  anaR2: pct(1 / pm("rectangle 2:1").merit - 1), anaR4: pct(1 / pm("rectangle 4:1").merit - 1), anaA25: pct(1 / pm("annulus inner/outer = 0.25").merit - 1), anaA5: pct(1 / pm("annulus inner/outer = 0.5").merit - 1), anaA75: "×" + (1 / pm("annulus inner/outer = 0.75").merit).toFixed(1),
  mSquare: f3(pm("square").merit), mE5: f3(pm("ellipse b/a = 0.5").merit), mA5: f3(pm("annulus inner/outer = 0.5").merit) };
for (const c0 of [0.5, 0.25, 0.125]) { const k = String(c0).replace("0.", "p"); V["el" + k] = f4(le(c0).CLalpha); V["elx" + k] = f4(le(c0).CLalpha_pencil); }
for (const ac of [1, 2, 3, 4, 6, 8, 12, 16]) { const r = lc(ac); V["cs" + ac] = f2(r.CLalpha); V["ck" + ac] = f3(r.CDi_over_CL2); V["ce" + ac] = f3(r.efficiency); }
V.lose16 = (100 * (1 - lc(16).efficiency)).toFixed(0) + "%";
export function fill(text, vals = V) { const missing = []; return { out: text.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vals ? vals[k] : (missing.push(k), m))), missing }; }
if (process.argv[1] && process.argv[1].endsWith("values.mjs")) console.log(V);
