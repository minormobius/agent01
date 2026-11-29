/* Paper 2, figure 4: the gas a galaxy of first-generation stars leaves (data/galaxy4.json, fusion/tools/galaxy4.mjs).
   Horizontal: age (Gyr); vertical: the gas's share of elements past helium, Z (log). A line per strength of the nucleon
   force at the middle choice; the shaded band at the two strengths nearest ours spans every declared choice (inflow,
   outflow, mass function, star formation's pace, the endings, the core-edge criterion). The dashed line at Z 0.01 is the
   edge of what is computed: past it the gas's own stars burn several times more slowly than the first-generation stars
   this galaxy is built from. Writes galaxy.svg beside it.
     node four/papers/p2/figures/galaxy.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const D = JSON.parse(readFileSync(new URL("../data/galaxy4.json", import.meta.url), "utf8"));
const C = ["#0072B2", "#56B4E9", "#009E73", "#E69F00", "#D55E00", "#CC79A7"], W = 760, Ht = 440, L = 70, R = 600, T = 40, B = 380;
const t1 = 60, z0 = -5, z1 = 0;
const X = (t) => L + (t / t1) * (R - L), Y = (z) => B - ((Math.log10(Math.max(z, 10 ** z0)) - z0) / (z1 - z0)) * (B - T);
const sup = (e) => String(e).replace("-", "−").split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(c)] ?? (c === "−" ? "⁻" : c)).join("");
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Ht}" font-family="system-ui, sans-serif" font-size="12"><rect width="${W}" height="${Ht}" fill="#fff"/>`;
s += `<text x="${L}" y="${T - 18}" font-weight="600">The gas of a galaxy of first-generation stars (G = 10${sup(Math.round(Math.log10(D.G)))} × ours): its share past helium against age</text>`;
for (let e = z0; e <= z1; e++) s += `<line x1="${L}" x2="${R}" y1="${Y(10 ** e)}" y2="${Y(10 ** e)}" stroke="#eee"/><text x="${L - 6}" y="${Y(10 ** e) + 4}" text-anchor="end" fill="#555">10${sup(e)}</text>`;
for (const t of [0, 10, 20, 30, 40, 50, 60]) s += `<text x="${X(t)}" y="${B + 16}" text-anchor="middle" fill="#555">${t}</text>`;
s += `<text x="${(L + R) / 2}" y="${B + 34}" text-anchor="middle">age of the galaxy (Gyr)</text>`;
s += `<text transform="translate(${L - 44},${(T + B) / 2}) rotate(-90)" text-anchor="middle">Z, the gas's share past helium</text>`;
// the band over every choice, at the two strengths nearest ours
D.strengths.filter((x) => x.s <= 1.55).forEach((x) => { const i = D.strengths.indexOf(x), up = x.band.map((b) => `${X(b.t).toFixed(1)},${Y(b.Zhi).toFixed(1)}`), dn = x.band.slice().reverse().map((b) => `${X(b.t).toFixed(1)},${Y(b.Zlo).toFixed(1)}`);
  s += `<polygon points="${[...up, ...dn].join(" ")}" fill="${C[i]}" fill-opacity="0.12" stroke="none"/>`; });
s += `<line x1="${L}" x2="${R}" y1="${Y(0.01)}" y2="${Y(0.01)}" stroke="#555" stroke-dasharray="5 4"/><text x="${R - 4}" y="${Y(0.01) - 6}" text-anchor="end" fill="#444">Z 0.01: past it the gas's own stars burn slower (not yet followed)</text>`;
s += `<line x1="${L}" x2="${L}" y1="${T}" y2="${B}" stroke="#333"/><line x1="${L}" x2="${R}" y1="${B}" y2="${B}" stroke="#333"/>`;
D.strengths.forEach((x, i) => { const pts = x.middle.track.filter((r) => r.t > 0 && +r.Z > 0).map((r) => `${X(r.t).toFixed(1)},${Y(+r.Z).toFixed(1)}`);
  s += `<polyline points="${pts.join(" ")}" fill="none" stroke="${C[i]}" stroke-width="1.8"/>`;
  s += `<line x1="${R + 22}" x2="${R + 44}" y1="${T + 10 + 20 * i}" y2="${T + 10 + 20 * i}" stroke="${C[i]}" stroke-width="2"/><text x="${R + 50}" y="${T + 14 + 20 * i}">s = ${x.s}</text>`; });
const ly = T + 20 * D.strengths.length + 24;
s += `<rect x="${R + 22}" y="${ly - 9}" width="22" height="10" fill="#0072B2" fill-opacity="0.12"/><text x="${R + 50}" y="${ly}">every choice,</text><text x="${R + 50}" y="${ly + 14}">s ≤ 1.55</text>`;
s += `<text x="${R + 22}" y="${ly + 40}" fill="#555">lines: the middle</text><text x="${R + 22}" y="${ly + 54}" fill="#555">choice</text>`;
s += `</svg>\n`;
writeFileSync(new URL("galaxy.svg", import.meta.url), s);
console.log(`wrote figures/galaxy.svg (${D.strengths.length} strengths)`);
