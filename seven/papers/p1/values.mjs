/* The paper's numbers, by name. text.md carries {{name}} tokens and build.mjs fills them from here.
   Two kinds. COMPUTED values are worked out below, on every build, from a formula or from the page's own modules.
   MEASURED values are literals copied from the output of a lab script; each carries the command that prints it
   (run from seven/lab/) so the audit can rerun it. test/ledger.selftest.mjs checks the computed ones against the
   page's code and that every measured value names its source. Numbers quoted from other people's work are literals
   in text.md. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeStair } from "../../stair.js";
import { CIRCLE as PAGE_SHEET } from "../../circle/data-d4.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const sci = (x, d = 1) => { const [m, e] = x.toExponential(d).split("e"); return `${m}·10${String(+e).replace("-", "⁻").replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c])}`; };

/* ---- counting ---- */
export const fib = (n) => { let a = 0n, b = 1n; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };
export const lucas = (n) => fib(n - 1) + fib(n + 1);
export const corners = (n) => 7n * fib(2 * n + 1) - 6n;            // corners within n steps: |B_n|
export const triangles = (n) => 7n * (lucas(2 * n) - 2n);          // triangles in n layers
export const PHI = (1 + Math.sqrt(5)) / 2;
/* the last layer a sheet can reach if corners not joined by an edge stay c apart, in R^d (Proposition 2) */
export function lastLayer(d, c) { let n = 1; while ((c / 2) ** d * Number(corners(n + 1)) <= (n + 1 + c / 2) ** d) n++; return n; }
/* the largest clearance the count allows at n layers in R^d: c <= 2n / (|B_n|^(1/d) - 1) */
export const ceiling = (d, n) => Math.min(1, (2 * n) / (Number(corners(n)) ** (1 / d) - 1));
/* Proposition 3: with k edge vectors the count C(n+k, k) >= |B_n| first fails at this layer */
export function directionsFail(k) { const C = (n) => { let r = 1n; for (let i = 1n; i <= BigInt(k); i++) r = (r * (BigInt(n) + i)) / i; return r; }; let n = 1; while (C(n) >= corners(n)) n++; return n; }

/* ---- the base surface, from data/base.json (written by lab/sos_check.py's own construction; see the appendix) ---- */
export const BASE = JSON.parse(fs.readFileSync(path.join(here, "data/base.json"), "utf8"));
const root = (v) => "(" + v.map((x) => (x < 0 ? "−" + -x : String(x))).join(",") + ")";
/* data/base.json has the two levels at w = -1 and 0. The table moves every corner by the lattice vector (-1, 0, 0, 1), so the levels read 0 and 1
   and every corner is still a point with even coordinate sum. */
function baseTable() {
  const rows = BASE.corners.map((c, i) => `| ${i} | ${root(c.at.map((x, j) => (j === 3 ? x + 1 : j === 0 ? x - 1 : x)))} | ${c.ring.map(([v, k]) => `${k} ${root(v)}`).join(" · ")} |`);
  return ["| corner | at | its seven neighbours in order round it: corner, and the step to it |", "|---|---|---|", ...rows].join("\n");
}

/* ---- measured: [value, command or file that gives it] ---- */
const M = {
  // the certificate (sos_check.py) and Astra's independent exact value
  sosRows: ["84", "python3 sos_check.py"], sosTerms: ["95,256", "python3 sos_check.py"], sosWindows: ["18", "python3 sos_check.py"],
  sosDiag: ["0.004983612", "python3 sos_check.py"], sosOff: ["7.2·10⁻¹¹", "python3 sos_check.py (prints 7.133e-11)"],
  mu: ["0.0024918", "python3 sos_check.py; Astra's exact value 3012408755766615655311 / 1208925819614629174706176"],
  sigma: ["0.0499", "python3 sos_check.py (0.04991799, rounded down)"],
  sosDiagN: ["6024817597768608492765", "python3 sos_check.py, the line that begins 'exactly'"], sosOffN: ["86235377182143", "same"], muCert: ["3012408755766615655311/1208925819614629174706176", "same; Astra's independent verifier gives the same fraction"], lamSdp: ["0.002493", "python3 sos.py --d 2"],
  charMin: ["0.0559", "python3 sheetgap.py characters (a search, not a proven minimum); Astra 0.0558984"], trivMin: ["0.09998", "python3 sheetgap.py characters"],
  gap4: ["0.1857", "python3 sheetgap.py sheet 4 13"], gap8: ["0.1179", "python3 sheetgap.py sheet 4 13"], gap13: ["0.0958", "python3 sheetgap.py sheet 4 13"], edges13: ["3,275,006", "python3 sheetgap.py sheet 4 13"],
  // the shadow (shadow_exact.py)
  shEdge: ["168", "python3 shadow_exact.py"], shCorner: ["672", "python3 shadow_exact.py"], shFar: ["435,008", "python3 shadow_exact.py"], shTranslates: ["139", "python3 shadow_exact.py"], shResidues: ["437,360", "python3 shadow_exact.py"],
  // the lattice search (d4base.py)
  d4Found: ["41", "python3 d4base.py"], d4Full: ["6", "python3 d4base.py; congruent by Astra's exact Gram matrices"],
  // the regime of the theorem, seen at one small connection (circle.py on the archived solution)
  nearEta: ["0.0189", "python3 circle.py plain --load sheets/circle_d4_near.npz --layers 8 --pairs"], nearErr: ["1.4·10⁻¹⁴", "same"], nearEtaS: ["0.0226", "largest spectral norm of M - 1 in sheets/circle_d4_near.npz (0.02256); Astra's fourth audit, recomputed here"],
  nearD: ["0.00332", "largest length of the four-vector D_a over 16,384 angles, from the coefficients in sheets/circle_d4_near.npz (0.003315); Astra's fourth audit, recomputed here. Draft 2 printed the fourth component alone"], nearD1: ["0.00504", "the same for the derivative (0.005031)"],
  nearTestL: ["0.076", "Astra's fourth audit, numbers.md: the two sides of the inequality that ends Lemma 4, from sampled norms"], nearTestR: ["0.0038", "same"],
  nearRise: ["0.196", "same"], nearFold: ["0.1107", "same"], nearUnit: ["6·10⁻¹⁵", "same"], nearPairs: ["8,216,299", "python3 verify4.py on the sheet written by the same command with --sheet"], nearClose: ["8.5·10⁻⁸", "same"],
  // the sheet drawn on the page: lattice base, matrices 0.47 from the identity, start angle 0.3 (sheets/circle_d4_8.json)
  pageEta: ["0.47", "python3 circle.py plain --load sheets/circle_d4_128.npz --layers 8 --pairs (largest entry of M - 1, 0.4723)"], pageEtaS: ["0.57", "largest spectral norm of M - 1 in sheets/circle_d4_128.npz (0.5704); Astra's fourth audit, recomputed here"], pagePairs: ["7,995,790", "python3 verify4.py sheets/circle_d4_8.json"], pageClose: ["2.0·10⁻⁶", "python3 verify4.py sheets/circle_d4_8.json (1.979e-6)"],
  pageSpan: ["11.4 by 10.7 by 11.4", "extent of sheets/circle_d4_8.json along x, y, z: 11.387, 10.713, 11.403"], pageThick: ["1.13", "extent of sheets/circle_d4_8.json along w"], pageStack: ["22", "the page's eight layers: triangles grouped by the three corners of B they lie over; the largest group"], pageBand: ["0.127", "the same group: the spread of its centres along w (0.12749)"],
  pageStackStep: ["0.00035", "the same group: least step between centres along w (0.000348)"], pageStackR: ["0.0047", "the same group: centres of the shadows, farthest from their mean (0.004704; the farthest two are 0.0083 apart)"],
  hyp4: ["53 of 61", "Astra's fourth audit, numbers.md: pairs of corners over one place whose relative transport has two fixed directions"], hyp5: ["361 of 421", "same"], hyp6: ["2,152 of 2,444", "same"],
  shCoplanar: ["48", "Astra's fourth audit: pairs of neighbouring triangles of the shadow that are coplanar, of 84"],
  // sheets grown by a solver
  r3Close7: ["0.083", "python3 verify.py sheets/grown_7.json; Astra 0.083206"], r3Close6: ["0.312", "python3 verify.py sheets/grown_6.json; Astra 0.312126"],
  r4Close8: ["0.348", "python3 verify4.py sheets/four_held35_8.json (0.34837, 0 of 2,457,650 pairs)"], r4Open6: ["0.82", "lab/README.md, Four dimensions"],
  r4Close8h: ["0.498", "python3 verify4.py sheets/four_held50_8.json (0.49839, 0 of 1,703,957 pairs; runner round four-4)"], r4Pairs8h: ["1,703,957", "same"], r4Thick8h: ["8.7", "same: extent along w"],
  // the equation on 24 circles at the page's connection (circle.py, lattice base, even modes)
  circErr8: ["7.2·10⁻⁴", "python3 circle.py plain --eta 0.15 --even --base sheets/base_d4.npz --K 128 (the level log)"], circErr128: ["1.4·10⁻⁹", "same"],
};
/* closest approach of the page's sheet, layer by layer (circle.py --load sheets/circle_d4_128.npz --layers n --pairs, start angle 0.3) */
export const SERIES = { page: [[3, 1.558e-3], [4, 5.706e-4], [5, 2.615e-5], [6, 1.398e-5], [7, 4.857e-6], [8, 1.979e-6], [9, 1.011e-6]],
  r3: [[2, 0.82], [3, 0.82], [4, 0.79], [5, 0.59], [6, 0.312], [7, 0.083]],
  r4: [[4, 0.35], [5, 0.35], [6, 0.350], [7, 0.350], [8, 0.348]] };

export const V = { baseTable: baseTable() };
for (const [k, [v]] of Object.entries(M)) V[k] = v;
for (let n = 1; n <= 13; n++) { V["T" + n] = commas(triangles(n)); V["B" + n] = commas(corners(n)); }
for (const d of [3, 4, 5]) for (const c of [0.5, 0.35, 0.1, 0.01]) V[`last${d}_${String(c).replace("0.", "")}`] = String(lastLayer(d, c));
V.last4_35t = String(lastLayer(4, 0.35) + 1); V.last4_5t = String(lastLayer(4, 0.5) + 1);   // for the gap between triangles: one layer later (section 3)
V.rate3 = (PHI ** (-2 / 3)).toFixed(2); V.rate4 = (PHI ** (-2 / 4)).toFixed(2); V.dirRate = (Math.floor(100 * (2 * Math.log2(PHI) - 1)) / 100).toFixed(2);
V.dirFcc = String(directionsFail(12)); V.dirD4 = String(directionsFail(24)); V.dir120 = String(directionsFail(120));
V.gamma = Math.sqrt(1 / 6).toFixed(4); V.level = Math.SQRT1_2.toFixed(3);
V.seriesPage = SERIES.page.map(([n, c]) => `${sci(c)} at ${n}`).join(", ");
// the staircase as the page and figures 2 and 3 show it, worked out here from the stored sheet (../../stair.js)
export const STAIR = (() => {
  const A = makeStair(PAGE_SHEET), kinds = new Map();
  for (const l of A.loops()) { const k = l.trace.toFixed(3); kinds.set(k, (kinds.get(k) || []).concat([l])); }
  const order = [...kinds.keys()].sort((a, b) => b - a), first = kinds.get(order[0])[0], last = kinds.get(order[order.length - 1])[0];
  const ratio = (l) => { const t = Math.abs(l.trace), lam = (t + Math.sqrt(t * t - 4)) / 2; return 1 / lam / lam; };
  // rise: the step in the fourth coordinate from one return to the walk's first corner to the next, over the 16 laps of figure 2
  const R = A.ribbon(first, 8, 8, 1), m = first.corners.length, climb = A.ribbon(last, 8, 8).rise.map(Math.abs), settle = R.rise.map(Math.abs);
  let side = 0; for (let i = 0; i < 16; i++) { const a = R.pts[R.path[i * m]], b = R.pts[R.path[(i + 1) * m]]; side = Math.max(side, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  return { most: A.most, loops: [...kinds.values()].reduce((n, v) => n + v.length, 0), each: kinds.get(order[0]).length, order, ratio: ratio(first), ratio3: ratio(kinds.get(order[2])[0]), climb, settle, side };
})();
V.stairMost = String(STAIR.most[7]); V.stairMost4 = String(STAIR.most[3]); V.stairMost6 = String(STAIR.most[5]);
V.loopCount = String(STAIR.loops); V.loopKinds = String(STAIR.order.length); V.loopEach = String(STAIR.each);
V.loopTraces = STAIR.order.slice(0, -1).join(", ") + " and " + STAIR.order[STAIR.order.length - 1];
V.rampRatio = STAIR.ratio.toFixed(2); V.rampRatio3 = STAIR.ratio3.toFixed(2); V.rampSide = STAIR.side.toFixed(3); V.rampBig = Math.max(...STAIR.settle).toFixed(3); V.rampSmall = sci(Math.min(...STAIR.settle));
V.climbLo = Math.min(...STAIR.climb).toFixed(3); V.climbHi = Math.max(...STAIR.climb).toFixed(3);
export const SOURCES = M;

export function fill(text) { const missing = []; const out = text.replace(/\{\{([A-Za-z0-9_]+)\}\}/g, (m, k) => (k in V ? V[k] : (missing.push(k), m))); return { out, missing: [...new Set(missing)] }; }
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) for (const [k, v] of Object.entries(V)) if (k !== "baseTable") console.log(k.padEnd(14), v);
