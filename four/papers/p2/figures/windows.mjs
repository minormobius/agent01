/* Paper 2, figure 1: the strong–weak plane (data/windows.json, tools/windows4.mjs). x the strong force's strength s,
   y log₁₀ G₄ over G_F/M_W. Shaded where p + p makes no deuteron; lines where the first minutes leave half the hydrogen,
   one per clock (above a line, more than half survives); points where the network ran, coloured by what a Sun-paced
   core's hydrogen burning makes, with the core's temperature; where the second mass model (burnAlt) makes something
   else, the point is split, the default model's outcome on the left and the other's on the right. A star marks our
   world's forces carried over (the deuteron binds as ours, G₄ = G_F/m_e). Writes windows.svg.
     node four/papers/p2/figures/windows.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const D = JSON.parse(readFileSync(new URL("../data/windows.json", import.meta.url), "utf8"));
const W = 760, H = 520, L = 70, R = 170, T = 30, B = 60, x0 = 1.40, x1 = 1.90, y0 = 3, y1 = 7;
const X = (s) => L + ((s - x0) / (x1 - x0)) * (W - L - R), Y = (g) => H - B - ((g - y0) / (y1 - y0)) * (H - T - B);
const COL = { "past helium": "#E69F00", helium: "#56B4E9", "helium-3": "#CC79A7", mixed: "#999999" }, CLK = ["#0072B2", "#009E73", "#000000", "#D55E00", "#8C7A00"];
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="system-ui, sans-serif" font-size="12"><rect width="${W}" height="${H}" fill="#fff"/>`;
// p + p closed (B_d < m_n − m_p + m_e)
const sOpen = D.S.find((v) => D.Bd[v] > D.PP_MIN);
s += `<rect x="${X(x0)}" y="${Y(y1)}" width="${X(sOpen) - X(x0)}" height="${Y(y0) - Y(y1)}" fill="#ddd"/><text x="${(X(x0) + X(sOpen)) / 2}" y="${Y(6.6)}" text-anchor="middle" fill="#555" transform="rotate(-90 ${(X(x0) + X(sOpen)) / 2} ${Y(6.6)})">p + p → d e⁺ν closed</text>`;
s += `<line x1="${X(D.S_DIPROTON)}" y1="${Y(y0)}" x2="${X(D.S_DIPROTON)}" y2="${Y(y1)}" stroke="#555" stroke-dasharray="4 3"/><text x="${X(D.S_DIPROTON) - 4}" y="${Y(3.15)}" text-anchor="end" fill="#555">dineutron binds →</text>`;
// the first minutes: for each clock, the least G₄ that leaves half the hydrogen, against s
D.rows.forEach((r, ci) => { const pts = []; D.S.forEach((sv, i) => { if (D.Bd[sv] <= 0) return; const j = r.grid[i].findIndex((c) => c.Y <= 0.5); if (j > 0) { const a = r.grid[i][j - 1].Y, b = r.grid[i][j].Y, g = D.GX[j - 1] + ((a - 0.5) / (a - b)) * (D.GX[j] - D.GX[j - 1]); pts.push([X(sv), Y(g)]); } else if (j === 0) pts.push([X(sv), Y(y0)]); });
  s += `<polyline fill="none" stroke="${CLK[ci]}" stroke-width="2" points="${pts.map((p) => p.join(",")).join(" ")}"/>`; const p = pts.at(-1); s += `<text x="${W - R + 8}" y="${p[1] + 4}" fill="${CLK[ci]}">clock ${r.t1} s</text>`; });
const ours = D.burn.find((x) => x.asOurs), nearStar = (b) => ours && b.s === ours.s && Y(b.gx) > Y(ours.gx) && Y(b.gx) - Y(ours.gx) < 34;
// the network's points (split where the two mass models disagree: the default left, the other right)
const alt = (b) => D.burnAlt?.find((a) => a.s === b.s && a.gx === b.gx);
const half = (cx, cy, r, side, fill) => `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 ${side < 0 ? 0 : 1} ${cx} ${cy + r} Z" fill="${fill}" stroke="#333" stroke-width="0.6"/>`;
for (const b of D.burn.filter((x) => !x.asOurs)) { const a = alt(b), cx = X(b.s), cy = Y(b.gx), tip = `s ${b.s}, G₄ 10^${b.gx}: ${b.kind}, ${(b.T / 1e6).toFixed(1)} MK (${D.mass} masses)${a ? `; ${a.kind}, ${(a.T / 1e6).toFixed(1)} MK (${D.massAlt})` : ""}`;
  if (a && a.kind !== b.kind) s += `<g><title>${tip}</title>${half(cx, cy, 7, -1, COL[b.kind])}${half(cx, cy, 7, 1, COL[a.kind])}</g>${nearStar(b) ? `<text x="${cx + 10}" y="${cy + 4}" font-size="9" fill="#333">` : `<text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="9" fill="#333">`}${(b.T / 1e6).toFixed(0)}|${(a.T / 1e6).toFixed(0)}</text>`;
  else s += `<circle cx="${cx}" cy="${cy}" r="7" fill="${COL[b.kind]}" stroke="#333" stroke-width="0.6"><title>${tip}</title></circle>${nearStar(b) ? `<text x="${cx + 10}" y="${cy + 4}" font-size="9" fill="#333">` : `<text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="9" fill="#333">`}${(b.T / 1e6).toFixed(0)}</text>`; }
// our world's point: both forces matched to ours (the deuteron binds as ours; G₄ = G_F/m_e), a star split as the points are
const star = (cx, cy, R, r = R * 0.45) => Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; return `${(cx + q * Math.cos(t)).toFixed(1)},${(cy + q * Math.sin(t)).toFixed(1)}`; }).join(" ");
if (ours) { const a = alt(ours), cx = X(ours.s), cy = Y(ours.gx), split = a && a.kind !== ours.kind, R = 15;
  const tip = `forces as ours: s ${ours.s} (the deuteron binds as ours), G₄ = G_F/m_e (10^${ours.gx.toFixed(2)}): ${ours.kind}, ${(ours.T / 1e6).toFixed(1)} MK (${D.mass} masses)${a ? `; ${a.kind}, ${(a.T / 1e6).toFixed(1)} MK (${D.massAlt})` : ""}`;
  s += `<defs><clipPath id="oursL"><rect x="${cx - R - 2}" y="${cy - R - 2}" width="${R + 2}" height="${2 * R + 4}"/></clipPath><clipPath id="oursR"><rect x="${cx}" y="${cy - R - 2}" width="${R + 2}" height="${2 * R + 4}"/></clipPath></defs>`;
  s += `<g><title>${tip}</title>${split ? `<polygon points="${star(cx, cy, R)}" fill="${COL[ours.kind]}" clip-path="url(#oursL)"/><polygon points="${star(cx, cy, R)}" fill="${COL[a.kind]}" clip-path="url(#oursR)"/>` : `<polygon points="${star(cx, cy, R)}" fill="${COL[ours.kind]}"/>`}<polygon points="${star(cx, cy, R)}" fill="none" stroke="#000" stroke-width="1.6"/></g>`;
  const lx = cx - R - 6; s += `<rect x="${lx - 74}" y="${cy - 20}" width="76" height="36" rx="3" fill="#fff" fill-opacity="0.92"/><text x="${lx}" y="${cy - 6}" text-anchor="end" font-size="11" font-weight="600">ours, carried</text><text x="${lx}" y="${cy + 9}" text-anchor="end" font-size="10" fill="#333">${(ours.T / 1e6).toFixed(0)}${split ? `|${(a.T / 1e6).toFixed(0)}` : ""} MK</text>`; }
// axes
s += `<line x1="${L}" y1="${Y(y0)}" x2="${W - R}" y2="${Y(y0)}" stroke="#333"/><line x1="${L}" y1="${Y(y0)}" x2="${L}" y2="${Y(y1)}" stroke="#333"/>`;
for (let v = 1.4; v <= 1.9001; v += 0.1) s += `<text x="${X(v)}" y="${Y(y0) + 18}" text-anchor="middle">${v.toFixed(1)}</text>`;
for (let g = 3; g <= 7; g++) s += `<text x="${L - 8}" y="${Y(g) + 4}" text-anchor="end">${g}</text>`;
s += `<text x="${(L + W - R) / 2}" y="${H - 18}" text-anchor="middle">the strong force's strength s (the deuteron binds as ours at 1.5152)</text>`;
s += `<text x="18" y="${(T + H - B) / 2}" text-anchor="middle" transform="rotate(-90 18 ${(T + H - B) / 2})">log₁₀ G₄ / (G<tspan baseline-shift="sub" font-size="9">F</tspan>/M<tspan baseline-shift="sub" font-size="9">W</tspan>)</text>`;
// legend
let ly = T + 20; s += `<text x="${W - R + 8}" y="${ly - 16}" font-weight="600">hydrogen burning makes</text>`;
const shown = new Set([...D.burn, ...(D.burnAlt ?? [])].map((b) => b.kind)); // only the outcomes that occur (helium-3 left the map with its capture)
for (const [k, c] of Object.entries(COL).slice(0, 3).filter(([k]) => shown.has(k))) { s += `<circle cx="${W - R + 14}" cy="${ly}" r="6" fill="${c}" stroke="#333" stroke-width="0.6"/><text x="${W - R + 26}" y="${ly + 4}">${k}</text>`; ly += 20; }
if (D.burnAlt) { s += `${half(W - R + 14, ly, 6, -1, COL.helium)}${half(W - R + 14, ly, 6, 1, COL["past helium"])}<text x="${W - R + 26}" y="${ly + 4}" font-size="10">${D.mass} masses | ${D.massAlt}</text>`; ly += 20; }
if (ours) { s += `<polygon points="${star(W - R + 14, ly, 8)}" fill="#fff" stroke="#000" stroke-width="1.4"/><text x="${W - R + 26}" y="${ly + 4}" font-size="10">forces as ours</text>`; ly += 20; }
// the neutrino layer (node windows.mjs nu=<out.svg>; data/neutrino4.json `windows`, fusion/tools/neutrino4.mjs scan): where
// a collapsing core's neutrinos heat its gain layer at least as well as ours do, with the neutrinosphere settled at a layer
// depth of 0.5 (solid) or 1 (pale): a window in G4X, computed at the three marked strengths only and not joined; at
// G 10⁻¹⁷ (red) and 10⁻¹¹ (blue, a decade of G4X higher). Until 2026-12-24 this drew a half-plane from a G read as SI.
const nuOut = process.argv.slice(2).find((a) => a.startsWith("nu="))?.slice(3);
if (nuOut) { const N = JSON.parse(readFileSync(new URL("../data/neutrino4.json", import.meta.url), "utf8")), LAY = [[1e-17, "#B2182B", -5, "10⁻¹⁷"], [1e-11, "#2166AC", 5, "10⁻¹¹"]];
  if (!N.windows) throw new Error("neutrino4.json has no windows: neutrino4.mjs scan");
  for (const [G, col, dx, name] of LAY) for (const s0 of new Set(N.windows.map((w) => w.s))) for (const cap of [1, 0.5]) { const w = N.windows.find((q) => q.s === s0 && q.cap === cap), sh = Math.log10(G / 1e-17) / 6;
    if (!w.window) { if (cap === 1) s += `<text x="${X(s0) - 4}" y="${Y(4.25 + sh) + 4}" text-anchor="end" font-size="10" fill="${col}">none, ${name}</text>`; continue; }
    const [a, b] = w.window.map((g) => g + sh); s += `<rect x="${X(s0) + dx - 4}" y="${Y(b)}" width="8" height="${Y(a) - Y(b)}" fill="${col}" fill-opacity="${cap === 1 ? 0.35 : 0.95}" stroke="#fff" stroke-width="0.8"><title>s ${s0}, G ${G}, depth ${cap}: G4X ${a.toFixed(2)}–${b.toFixed(2)}</title></rect>`; }
  ly += 2; for (const [, col, , name] of LAY) { s += `<rect x="${W - R + 10}" y="${ly - 6}" width="8" height="12" fill="${col}"/><text x="${W - R + 26}" y="${ly + 4}" font-size="10" fill="${col}">heats as ours, G ${name}</text>`; ly += 16; }
  s += `<text x="${W - R + 26}" y="${ly + 2}" font-size="9" fill="#555">pale: a layer twice as deep</text>`; ly += 18; }
s += `<text x="${W - R + 8}" y="${ly + 10}" font-size="10" fill="#555">numbers: the core's MK</text><text x="${W - R + 8}" y="${H - B + 22}" font-size="10" fill="#555">above a clock's line, the first</text><text x="${W - R + 8}" y="${H - B + 35}" font-size="10" fill="#555">minutes leave over half hydrogen</text></svg>`;
const outF = nuOut ? new URL(nuOut, `file://${process.cwd()}/`) : new URL("./windows.svg", import.meta.url); writeFileSync(outF, s); console.log(`wrote ${outF.pathname}`);
