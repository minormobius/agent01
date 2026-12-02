/* Paper 2, figure 5: a galaxy's gas against age (data/galaxy4.json and galaxy4-gen2.json, fusion/tools/galaxy4.mjs).
   (a) the gas's share of elements past helium, Z (log): a line per strength of the nucleon force at the middle choice,
   solid for a galaxy of first-generation stars alone; the shaded band at the two strengths nearest ours spans every
   declared choice (inflow, outflow, mass function, star formation's pace, the endings, the core-edge criterion). Dashed, at
   those two strengths: the same middle choice with the gas's own metals slowing its stars (second-generation lives),
   computed to Z 0.1 (the dotted line). The dashed line at Z 0.01 is where the solid lines stop being self-consistent.
   (b) how much gas is left, as a share of the galaxy's starting mass: what Z is a share of. Past ~15 Gyr it is a few per
   cent and falling, so a late rise in Z is mostly a small reservoir, not more metal made.
   Writes galaxy.svg beside it.
     node four/papers/p2/figures/galaxy.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const D = JSON.parse(readFileSync(new URL("../data/galaxy4.json", import.meta.url), "utf8")), D2 = JSON.parse(readFileSync(new URL("../data/galaxy4-gen2.json", import.meta.url), "utf8"));
const C = ["#0072B2", "#56B4E9", "#009E73", "#E69F00", "#D55E00", "#CC79A7"], W = 800, L = 70, R = 600, t1 = 60;
const PA = { T: 40, B: 380, z0: -5, z1: 0 }, PB = { T: 450, B: 640, z0: -4, z1: 0 }, Ht = 700;
const X = (t) => L + (t / t1) * (R - L), Yp = (P) => (z) => P.B - ((Math.log10(Math.max(z, 10 ** P.z0)) - P.z0) / (P.z1 - P.z0)) * (P.B - P.T);
const sup = (e) => String(e).replace("-", "−").split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(c)] ?? (c === "−" ? "⁻" : c)).join("");
const line = (pts, col, dash) => `<polyline points="${pts.join(" ")}" fill="none" stroke="${col}" stroke-width="1.8"${dash ? ' stroke-dasharray="6 4"' : ""}/>`;
const axes = (P, Y, label) => { let s = ""; for (let e = P.z0; e <= P.z1; e++) s += `<line x1="${L}" x2="${R}" y1="${Y(10 ** e)}" y2="${Y(10 ** e)}" stroke="#eee"/><text x="${L - 6}" y="${Y(10 ** e) + 4}" text-anchor="end" fill="#555">${e === 0 ? "1" : "10" + sup(e)}</text>`;
  for (const t of [0, 10, 20, 30, 40, 50, 60]) s += `<text x="${X(t)}" y="${P.B + 16}" text-anchor="middle" fill="#555">${t}</text>`;
  s += `<text transform="translate(${L - 46},${(P.T + P.B) / 2}) rotate(-90)" text-anchor="middle">${label}</text><line x1="${L}" x2="${L}" y1="${P.T}" y2="${P.B}" stroke="#333"/><line x1="${L}" x2="${R}" y1="${P.B}" y2="${P.B}" stroke="#333"/>`; return s; };
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Ht}" font-family="system-ui, sans-serif" font-size="12"><rect width="${W}" height="${Ht}" fill="#fff"/>`;
// (a) Z against age
{ const Y = Yp(PA);
  s += `<text x="${L}" y="${PA.T - 18}" font-weight="600">(a) A galaxy's gas (G = 10${sup(Math.round(Math.log10(D.G)))} × ours): its share past helium against age</text>`;
  s += axes(PA, Y, "Z, the gas's share past helium");
  D.strengths.filter((x) => x.s <= 1.55).forEach((x) => { const i = D.strengths.indexOf(x), up = x.band.map((b) => `${X(b.t).toFixed(1)},${Y(b.Zhi).toFixed(1)}`), dn = x.band.slice().reverse().map((b) => `${X(b.t).toFixed(1)},${Y(b.Zlo).toFixed(1)}`);
    s += `<polygon points="${[...up, ...dn].join(" ")}" fill="${C[i]}" fill-opacity="0.12" stroke="none"/>`; });
  s += `<line x1="${L}" x2="${R}" y1="${Y(0.01)}" y2="${Y(0.01)}" stroke="#555" stroke-dasharray="5 4"/><text x="${R - 4}" y="${Y(0.01) - 6}" text-anchor="end" fill="#444">Z 0.01: solid lines past here ignore that the gas's stars burn slower</text>`;
  s += `<line x1="${L}" x2="${R}" y1="${Y(0.1)}" y2="${Y(0.1)}" stroke="#555" stroke-dasharray="1 3"/><text x="${L + 6}" y="${Y(0.1) + 15}" fill="#444">Z 0.1: dashed lines computed to here</text>`;
  D.strengths.forEach((x, i) => { s += line(x.middle.track.filter((r) => r.t > 0 && +r.Z > 0).map((r) => `${X(r.t).toFixed(1)},${Y(+r.Z).toFixed(1)}`), C[i]);
    const x2 = D2.strengths.find((q) => q.s === x.s); if (x2) s += line(x2.middle.track.filter((r) => r.t > 0 && +r.Z > 0).map((r) => `${X(r.t).toFixed(1)},${Y(+r.Z).toFixed(1)}`), C[i], true);
    s += `<line x1="${R + 22}" x2="${R + 44}" y1="${PA.T + 10 + 20 * i}" y2="${PA.T + 10 + 20 * i}" stroke="${C[i]}" stroke-width="2"/><text x="${R + 50}" y="${PA.T + 14 + 20 * i}">s = ${x.s}</text>`; });
  const ly = PA.T + 20 * D.strengths.length + 24;
  s += `<rect x="${R + 22}" y="${ly - 9}" width="22" height="10" fill="#0072B2" fill-opacity="0.12"/><text x="${R + 50}" y="${ly}">every choice,</text><text x="${R + 50}" y="${ly + 14}">s ≤ 1.55, solid</text>`;
  s += `<text x="${R + 22}" y="${ly + 40}" fill="#555">lines: the middle choice</text><line x1="${R + 22}" x2="${R + 44}" y1="${ly + 58}" y2="${ly + 58}" stroke="#555" stroke-width="1.8"/><text x="${R + 50}" y="${ly + 62}" fill="#555">first-generation</text><text x="${R + 50}" y="${ly + 76}" fill="#555">stars only</text>`;
  s += `<line x1="${R + 22}" x2="${R + 44}" y1="${ly + 96}" y2="${ly + 96}" stroke="#555" stroke-width="1.8" stroke-dasharray="6 4"/><text x="${R + 50}" y="${ly + 100}" fill="#555">the gas's metals</text><text x="${R + 50}" y="${ly + 114}" fill="#555">slowing its stars</text>`; }
// (b) the gas left
{ const Y = Yp(PB);
  s += `<text x="${L}" y="${PB.T - 14}" font-weight="600">(b) the gas left, as a share of the galaxy's starting mass (the middle choice)</text>`;
  s += axes(PB, Y, "gas left");
  s += `<text x="${(L + R) / 2}" y="${PB.B + 34}" text-anchor="middle">age of the galaxy (Gyr)</text>`;
  D.strengths.forEach((x, i) => { s += line(x.middle.track.filter((r) => r.t > 0).map((r) => `${X(r.t).toFixed(1)},${Y(+r.gas).toFixed(1)}`), C[i]);
    const x2 = D2.strengths.find((q) => q.s === x.s); if (x2) s += line(x2.middle.track.filter((r) => r.t > 0).map((r) => `${X(r.t).toFixed(1)},${Y(+r.gas).toFixed(1)}`), C[i], true); });
  s += `<text x="${R + 22}" y="${PB.T + 14}" fill="#555">Z is a share of this:</text><text x="${R + 22}" y="${PB.T + 28}" fill="#555">past ~15 Gyr a late rise</text><text x="${R + 22}" y="${PB.T + 42}" fill="#555">in Z is mostly a small</text><text x="${R + 22}" y="${PB.T + 56}" fill="#555">reservoir, not more</text><text x="${R + 22}" y="${PB.T + 70}" fill="#555">metal made</text>`; }
s += `</svg>\n`;
writeFileSync(new URL("galaxy.svg", import.meta.url), s);
console.log(`wrote figures/galaxy.svg (${D.strengths.length} strengths, ${D2.strengths.length} with the second generation)`);
