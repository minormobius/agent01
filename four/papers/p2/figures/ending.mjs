/* Paper 4, figure 4 (section 5, how the stars end): (a) the hottest state of a standing four-dimensional core of one ash
   (data/hottest4.json, fusion/tools/hottest4.mjs; audit A10) against its mass in the Chandrasekhar estimate's units, a line
   per ash mass A, beside the ignition temperature of element 8, the lightest of the s ≤ 1.55 ash in the heavy rows, (atom/js/nucleidata.js heavy rows: the element with itself
   at our O + O pace) and the cold limit (the relativistic polytrope; open dots: each ash's limiting hottest state there, A10); (b) which aged stars' processed cores (data/cores4.json,
   fusion/tools/cores4.mjs, G 10⁻¹⁷) could reach that limit once grown by the declared factor g = 1–1.5 after their
   hydrogen. Writes ending.svg beside it.
     node four/papers/p2/figures/ending.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import { NUCLEI } from "../../../atom/js/nucleidata.js";
const J = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
const H = J("hottest4.json"), C = J("cores4.json");
const run = (A) => H.runs.find((r) => r.d === 4 && r.A === A), r20 = run(20);
// the cold limit and each ash's hottest state approached at it: A10's endpoint (data/hottest4-limit.json, audit 2026-12-20)
const LIM = J("hottest4-limit.json"), MC = LIM.cold4;
const ign = (Z) => NUCLEI.heavy.rows.find((x) => x.Z === Z).T / 1e9;
const W = 900, Ht = 470, AC = ["#56B4E9", "#009E73", "#E69F00", "#D55E00"];
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Ht}" font-family="system-ui, sans-serif" font-size="12"><rect width="${W}" height="${Ht}" fill="#fff"/>`;
const fx = (x, n = 2) => x.toFixed(n);

// (a) hottest states
{ const L = 60, R = 410, T = 50, B = 400, x0 = 0.9, x1 = 1.6, y0 = 0.4, y1 = 3.2;
  const X = (m) => L + ((m - x0) / (x1 - x0)) * (R - L), Y = (t) => B - ((t - y0) / (y1 - y0)) * (B - T);
  s += `<text x="${L - 40}" y="22" font-weight="600">(a) The hottest a standing core gets</text>`;
  for (let t = 0.5; t <= 3.01; t += 0.5) s += `<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" stroke="#eee"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end" fill="#555">${fx(t, 1)}</text>`;
  for (let m = 0.9; m <= 1.61; m += 0.1) s += `<line x1="${X(m)}" x2="${X(m)}" y1="${B}" y2="${B + 4}" stroke="#555"/><text x="${X(m)}" y="${B + 17}" text-anchor="middle" fill="#555">${fx(m, 1)}</text>`;
  s += `<text x="${(L + R) / 2}" y="${B + 36}" text-anchor="middle">core mass (Chandrasekhar estimate's units)</text>`;
  s += `<text transform="translate(${L - 38} ${(T + B) / 2}) rotate(-90)" text-anchor="middle">hottest central temperature (GK)</text>`;
  // Cold equilibria end at this limit.
  s += `<rect x="${X(MC)}" y="${T}" width="${R - X(MC)}" height="${B - T}" fill="#f3f3f3"/><line x1="${X(MC)}" x2="${X(MC)}" y1="${T}" y2="${B}" stroke="#333" stroke-dasharray="5 3"/>`;
  s += `<text x="${X(MC) + 5}" y="${T + 14}" fill="#333">cold limit ${fx(MC)}</text><text x="${X(MC) + 5}" y="${T + 28}" fill="#666">no cold equilibrium</text>`;
  // ignition lines
  { const t = ign(8); s += `<line x1="${L}" x2="${X(MC)}" y1="${Y(t)}" y2="${Y(t)}" stroke="#c0392b" stroke-width="1.4"/><text x="${L + 4}" y="${Y(t) - 4}" fill="#c0392b">element 8 lights: ${fx(t)} GK</text>`; }
  s += `<text x="${L + 4}" y="${T + 12}" fill="#c0392b">elements 9–14 light at ${fx(ign(9), 1)}–${fx(ign(14), 1)} GK (off the scale)</text>`;
  [12, 16, 20, 24].forEach((A, i) => { const r = run(A), e = LIM.edge.find((x) => x.A === A), pts = [...r.hottest.filter((h) => h.m < LIM.gridProxy4).sort((a, b) => a.m - b.m), { m: MC, TmaxGK: e.TmaxGK, edge: true }];
    s += `<polyline fill="none" stroke="${AC[i]}" stroke-width="2" points="${pts.map((h) => `${X(h.edge ? MC : MC * h.m / LIM.gridProxy4).toFixed(1)},${Y(h.TmaxGK).toFixed(1)}`).join(" ")}"/>`;
    for (const h of pts) s += `<circle cx="${X(h.edge ? MC : MC * h.m / LIM.gridProxy4).toFixed(1)}" cy="${Y(h.TmaxGK).toFixed(1)}" r="2.5" fill="${h.edge ? "#fff" : AC[i]}" stroke="${AC[i]}" stroke-width="1.4"/>`;
    s += `<rect x="${L + 10}" y="${T + 121 + i * 15}" width="14" height="3" fill="${AC[i]}"/><text x="${L + 30}" y="${T + 125 + i * 15}">ash of mass ${A} (element ${r.Z})</text>`; });
}
// (b) which cores reach the limit
{ const L = 520, R = 880, T = 50, B = 400, S = [...new Set(C.stars.map((x) => x.s))], y0 = 0, y1 = 4.4;
  const X = (s) => L + ((S.indexOf(s) + 0.5) / S.length) * (R - L), Y = (m) => B - ((m - y0) / (y1 - y0)) * (B - T);
  s += `<text x="${L - 40}" y="22" font-weight="600">(b) Which stars' cores reach it (G = 10⁻¹⁷)</text>`;
  for (let m = 0; m <= 4.01; m += 1) s += `<line x1="${L}" x2="${R}" y1="${Y(m)}" y2="${Y(m)}" stroke="#eee"/><text x="${L - 6}" y="${Y(m) + 4}" text-anchor="end" fill="#555">${m}</text>`;
  s += `<rect x="${L}" y="${T}" width="${R - L}" height="${Y(MC) - T}" fill="#f3f3f3"/><line x1="${L}" x2="${R}" y1="${Y(MC)}" y2="${Y(MC)}" stroke="#333" stroke-dasharray="5 3"/><text x="${R - 76}" text-anchor="end" y="${Y(MC) - 6}" fill="#333">cold limit</text>`;
  for (const sv of S) s += `<text x="${X(sv)}" y="${B + 17}" text-anchor="middle" fill="#555">${sv}</text>`;
  s += `<text x="${(L + R) / 2}" y="${B + 36}" text-anchor="middle">strength of the nucleon force, s</text>`;
  s += `<text transform="translate(${L - 30} ${(T + B) / 2}) rotate(-90)" text-anchor="middle">processed core (estimate's units)</text>`;
    for (const x of C.stars) { const grp = C.stars.filter((y) => y.s === x.s), k = grp.indexOf(x), cx = X(x.s) + (k - (grp.length - 1) / 2) * Math.min(7, (R - L) / S.length / grp.length), a = Y(x.mcore), b = Y(Math.min(y1, 1.5 * x.mcore)), hit = 1.5 * x.mcore >= MC, col = x.mcore >= MC ? "#c0392b" : hit ? "#E69F00" : "#999";
    s += `<line x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${a.toFixed(1)}" y2="${b.toFixed(1)}" stroke="${col}" stroke-width="2"/>`;
    s += `<circle cx="${cx.toFixed(1)}" cy="${a.toFixed(1)}" r="3.2" fill="${x.reached ? col : "#fff"}" stroke="${col}" stroke-width="1.4"/>`;
    if (x.m >= 2) s += `<text x="${(cx + 5).toFixed(1)}" y="${(b + 3).toFixed(1)}" font-size="9.5" fill="#555">${x.m}</text>`; }
  s += `<g font-size="10" transform="translate(200 0)"><circle cx="${L + 10}" cy="${T + 14}" r="3.2" fill="#999"/><text x="${L + 18}" y="${T + 18}">core at checkpoint</text>`;
  s += `<text x="${L + 18}" y="${T + 31}">bar: grown ×1.5 after it</text><circle cx="${L + 10}" cy="${T + 44}" r="3.2" fill="#fff" stroke="#999"/><text x="${L + 18}" y="${T + 48}">stopped early (lower bound)</text>`;
  s += `<rect x="${L + 6}" y="${T + 58}" width="8" height="3" fill="#c0392b"/><text x="${L + 18}" y="${T + 63}" fill="#c0392b">past the limit already</text>`;
  s += `<rect x="${L + 6}" y="${T + 72}" width="8" height="3" fill="#E69F00"/><text x="${L + 18}" y="${T + 77}" fill="#b07000">past it only if it grows</text></g>`;
  s += `<text x="${L}" y="${B + 54}" font-size="10.5" fill="#555">Stars increase in mass to the right in each group. Labels in M_Ch.</text>`;
}
s += "</svg>\n";
writeFileSync(new URL("./ending.svg", import.meta.url), s);
console.log("wrote ending.svg");
