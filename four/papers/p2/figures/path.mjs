/* Paper 4, figure 2 (section 2): the burning path, a schematic of the four-dimensional network's main routes, with its
   numbers read from what the text reads: helium-3's capture half-life in a core and ceryllium-8's binding over two
   helium-4s (fusion/data4.js, the network as baked), the closing step of a would-be cycle (fusion/qbound4.json, the
   free-cluster bound at its stiffest K), and the elements the Sun analogues' centres climb to (data/lifetimes.json).
   Writes path.svg beside it.
     node four/papers/p2/figures/path.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const NET4 = (await import("../../../fusion/data4.js")).NET4, NB = Object.entries(NET4).map(([s, b]) => ({ s: +s, b })).sort((a, b) => a.s - b.s);
const B = (b, k) => b.species.find((x) => x.key === k).B;
const ce = NB.map(({ b }) => B(b, "4-8") - 2 * B(b, "2-4")), he3 = NB.map(({ b }) => b.species.find((x) => x.key === "2-3").half / 3.15576e7);
const QB = JSON.parse(readFileSync(new URL("../../../fusion/qbound4.json", import.meta.url), "utf8")).bounds;
const best = (sv) => QB.filter((q) => q.d === 4 && Math.abs(q.s - sv) < 1e-4).sort((a, b) => b.K - a.K)[0].Qupper;
const qLo = -best(NB[0].s), qHi = -best(NB.at(-1).s);
const L = JSON.parse(readFileSync(new URL("../data/lifetimes.json", import.meta.url), "utf8")).runs.filter((r) => r.sun && r.mass !== "grid" && r.sun.burn.kind === "past helium");
const Zs = L.map((r) => +r.sun.burn.top.find(([k]) => +k.split("-")[1] >= 8)[0].split("-")[0]), sPast = Math.max(...L.map((r) => r.s));
const f0 = (x) => x.toFixed(0);
const W = 900, H = 420, C = { ink: "#222", soft: "#666", he: "#0072B2", ce: "#E69F00", no: "#c0392b", e: "#009E73" };
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="system-ui, sans-serif" font-size="13"><rect width="${W}" height="${H}" fill="#fff"/>`;
s += `<defs>${Object.entries(C).map(([k, c]) => `<marker id="a-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join("")}</defs>`;
const box = (x, y, w, label, col = C.ink, sub = "") => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="8" fill="#fff" stroke="${col}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + (sub ? 15 : 22)}" text-anchor="middle" fill="${col}" font-weight="600">${label}</text>${sub ? `<text x="${x + w / 2}" y="${y + 28}" text-anchor="middle" fill="${col}" font-size="10.5">${sub}</text>` : ""}`;
const arr = (x1, y1, x2, y2, col = C.ink, dash = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="1.6" ${dash ? `stroke-dasharray="${dash}"` : ""} marker-end="url(#a-${Object.keys(C).find((k) => C[k] === col)})"/>`;
const lab = (x, y, t, col = C.soft, anchor = "middle", size = 11.5) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${col}" font-size="${size}">${t}</text>`;
s += `<text x="20" y="26" font-weight="600" font-size="14">The four-dimensional burning path: the hydrogen chain always finishes, and the climb has no cycle</text>`;
// row 1: the chain
const y1 = 95;
s += box(20, y1, 90, "p + p") + box(170, y1, 60, "d") + box(290, y1, 70, "³He") + box(560, y1, 80, "⁴He", C.he);
s += arr(110, y1 + 17, 168, y1 + 17) + lab(139, y1 + 8, "β⁺ or pep") + arr(230, y1 + 17, 288, y1 + 17) + lab(259, y1 + 8, "+ p");
s += `<path d="M 340 ${y1} C 380 ${y1 - 38}, 520 ${y1 - 38}, 575 ${y1 - 2}" fill="none" stroke="${C.ink}" stroke-width="1.6" marker-end="url(#a-ink)"/>` + lab(455, y1 - 30, "³He + ³He → ⁴He + 2p (slow where cores are cool)");
// helium-3's capture
s += box(400, y1 + 70, 70, "1-3", C.e) + `<path d="M 340 ${y1 + 34} C 350 ${y1 + 70}, 370 ${y1 + 87}, 398 ${y1 + 87}" fill="none" stroke="${C.e}" stroke-width="1.6" marker-end="url(#a-e)"/>`;
s += lab(325, y1 + 62, "+ e⁻ (capture)", C.e, "end") + lab(325, y1 + 76, `half-life ${f0(Math.min(...he3))}–${f0(Math.max(...he3))} yr`, C.e, "end", 10.5);
s += arr(470, y1 + 87, 575, y1 + 36, C.e) + lab(540, y1 + 82, "+ p", C.e);
s += lab(435, y1 + 124, "helium-3 swallows an electron, so the chain ends at ⁴He", C.e, "middle", 11);
// row 2: helium burns to a bound ceryllium-8, protons climb from it
const y2 = 265;
s += box(540, y2, 120, "⁸Ce", C.ce, `bound by ${f0(Math.min(...ce))}–${f0(Math.max(...ce))} MeV`);
s += arr(600, y1 + 34, 600, y2 - 2, C.he) + lab(610, (y1 + 34 + y2) / 2, "⁴He + ⁴He", C.he, "start") + lab(610, (y1 + 34 + y2) / 2 + 14, "(no Hoyle state needed)", C.soft, "start", 10.5);
s += box(740, y2, 140, `elements ${Math.min(...Zs)}–${Math.max(...Zs)}`, C.ce, "proton captures");
s += arr(660, y2 + 17, 738, y2 + 17, C.ce) + lab(699, y2 + 8, "+ p, + p …", C.ce);
s += lab(810, y2 - 26, `in hot cores: every Sun analogue`, C.soft, "middle", 10.5) + lab(810, y2 - 13, `at s ≤ ${sPast} somewhere in gravity`, C.soft, "middle", 10.5);
// the closed step
s += `<path d="M 760 ${y2 + 34} C 720 ${y2 + 110}, 600 ${y2 + 110}, 590 ${y2 + 36}" fill="none" stroke="${C.no}" stroke-width="1.6" stroke-dasharray="6 4" marker-end="url(#a-no)"/>`;
s += lab(675, y2 + 112, `5-11 + p → ⁸Ce + ⁴He: closed, ${f0(qLo)}–${f0(qHi)} MeV short`, C.no, "middle", 11.5) + lab(675, y2 + 127, "no cycle like CNO: the would-be catalysts climb on as ash", C.no, "middle", 10.5);
// ours, for contrast
s += `<g transform="translate(20 ${y2 - 10})">${lab(0, 0, "In our world, for contrast:", C.ink, "start", 12)}${lab(0, 18, "⁸Be is unbound (by 0.09 MeV), so helium waits", C.soft, "start", 11)}${lab(0, 33, "for the Hoyle state at ~10⁸ K; ³He is stable;", C.soft, "start", 11)}${lab(0, 48, "the CNO cycle closes through ¹⁵N(p, α)¹²C.", C.soft, "start", 11)}</g>`;
s += lab(20, H - 12, `Numbers over the network's strengths s = ${NB[0].s}–${NB.at(-1).s}; the half-life is in a core at the electron-matched weak force.`, C.soft, "start", 10.5);
s += "</svg>\n";
writeFileSync(new URL("./path.svg", import.meta.url), s);
console.log("wrote path.svg");
