#!/usr/bin/env node
/* The paper's build (after kata/papers/w2/build.mjs): text.md -> DRAFT.md and paper.html. {{tokens}} are filled from
   values.mjs; [[fig:N]] markers become the figures (figures.mjs draws them). Edit text.md only.
     node seven/papers/p1/build.mjs           write
     node seven/papers/p1/build.mjs --check   exit 1 if a token has no value or the files on disk are stale
   Text conventions: a line indented four spaces is a displayed formula; x_y and x_(...) are subscripts, x^y and
   x^(...) superscripts (outside code); the adjoint is written with the glyph "∗" so "*" is free for italics. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fill } from "./values.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), CHECK = process.argv.includes("--check");
/* a panel is [file, label, width %, live]: live is the view of the page the picture was taken from (figures.mjs, SHOTS) */
export const PAGE = "https://proofs.mino.mobi/seven/";
export const FIG = {
  1: { rows: [[["r3-1.png", "a", 0, "#t=ends&m=free"], ["r3-3.png", "b", 0, "#t=ends&m=free"], ["r3-7.png", "c", 0, "#t=ends&m=free"]]], cap: "The question, in three dimensions. (a) Seven unit triangles at one corner do not lie flat. (b) Three layers, {{T3}} triangles. (c) Seven layers, {{T7}} triangles: the largest sheet of this kind we know of, grown by a solver (section 9). Colour is the layer. Each layer has about 2.6 times the triangles of the one before, and space has room for only a fixed power of the radius." },
  2: { rows: [[["plan.png", "a", 0, "#t=four&m=stair&v=plan"], ["ramp-1.png", "b", 0, "#t=four&m=stair&v=ramp&k=1&c=8&l=20"], ["ramp-3.png", "c", 0, "#t=four&m=stair&v=ramp&k=3&c=8&l=20"], ["ramp-6.png", "d", 0, "#t=four&m=stair&v=ramp&k=6&c=8&l=30"]]], cols: "2fr 1fr 1fr 1fr", cap: "The staircase. (a) The floor plan: a block of the base surface B with the fourth coordinate dropped, one side blue and the other orange. B has seven unit triangles at every corner; with the fourth coordinate dropped, the half of its edges that join its two levels are drawn short. It repeats in three directions and joins up with itself through its tunnels. (b) to (d) Ramps. A closed walk of six edges round a tunnel of B (red), and the triangles on one side of it, followed through the sheet of section 8 for 16 laps. In the three directions of (a) the laps lie almost on top of each other. Here each corner is moved along the tunnel by 20 times its height above B in the fourth direction (30 times in (d)), so the laps come apart. In (b) and (c) the steps shrink toward both ends, and the ribbon winds for ever between two heights. In (d) it climbs for ever. The sheet is such a ramp at every tunnel at once." },
  3: { rows: [[["sheet-4.png", "a", 0, "#t=four&m=stair&v=sheet&n=4"], ["sheet-6.png", "b", 0, "#t=four&m=stair&v=sheet&n=6"], ["sheet-8.png", "c", 0, "#t=four&m=stair&v=sheet&n=8"]], [["side.png", "d"]], [["stack.svg", "e", 44]]], cap: "The sheet of section 8. (a) to (c) Four, six and eight layers ({{T4}}, {{T6}} and {{T8}} triangles), with each corner drawn at its place on B. As layers are added the sheet runs out through the tunnels and comes back over ground it has covered, on a new storey each time. Colour counts the corners of the sheet over each place: at most {{stairMost4}}, {{stairMost6}} and {{stairMost}}. (d) The eight layers seen edge-on to the fourth axis, to scale: {{pageSpan}} edge lengths in the three directions of the base and {{pageThick}} tall, of which {{level}} is the base's own two levels. The girder pattern is the lattice. (e) The {{pageStack}} copies of one triangle of B in the eight layers, by height: the storeys over one place. In the endless sheet there are infinitely many, and every one is a limit of others." },
  4: { narrow: true, rows: [[["clearance.svg", ""]]], cap: "Closest approach of two parts of a sheet that share no corner, against the number of layers. Dashed: the ceiling Proposition 2 puts on any sheet, in R³ and in R⁴ (its bound for corners, taken one layer in, as section 3 explains). The sheets grown by a solver stay near it as far as they go. The staircase is far below it from the start, and falls faster than it must." },
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const script = (s) => s.replace(/_(\(([^)]*)\)|[A-Za-z0-9πσθ♯′]+)/g, (m, a, b) => `<sub>${b !== undefined ? b : a}</sub>`).replace(/\^(\(([^)]*)\)|[A-Za-z0-9♯]+)/g, (m, a, b) => `<sup>${b !== undefined ? b : a}</sup>`);
const prose = (part) => script(part).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*(.+?)\*(?=[\s).,;:]|$)/g, "$1<i>$2</i>").replace(/\[([A-Za-z]{1,4}\d?)\]/g, '<a class="cite" href="#ref-$1">[$1]</a>').replace(/\b(figure) (\d)\b/gi, '<a href="#fig$2">$1 $2</a>');
/* [words](https://…) is a link; its address is kept away from the subscript and citation rules */
const linked = (part) => part.split(/(\[[^\]]+\]\(https?:[^)\s]+\))/).map((x, i) => { const m = i % 2 && x.match(/^\[([^\]]+)\]\((.+)\)$/); return m ? `<a href="${m[2]}">${prose(m[1])}</a>` : prose(x); }).join("");
const inline = (s) => esc(s).split(/(`[^`]*`)/).map((part, i) => (i % 2 ? `<code>${part.slice(1, -1)}</code>` : linked(part))).join("");
function build() {
  const filled = fill(fs.readFileSync(path.join(here, "text.md"), "utf8")), md = filled.out, out = [], L = md.split("\n"); let i = 0, title = "", inRefs = false;
  const figure = (n) => { const f = FIG[n], cap = fill(f.cap).out; return `<figure class="fig wide" id="fig${n}"${f.narrow ? ' style="max-width:78%"' : ""}>${f.rows.map((r) => `<div class="frow n${r.length}"${f.cols && r.length > 2 ? ` style="grid-template-columns:${f.cols}"` : ""}>${r.map(([src, l, w, live]) => { const img = `<img class="chart" src="fig/${src}" alt="${esc(cap)}" style="width:100%">`; return `<div${w ? ` style="max-width:${w}%;margin:0 auto"` : ""}>${live ? `<a class="live" href="${esc(PAGE + live)}" title="open this view live">${img}</a>` : img}${l ? `<span>(${l})</span>` : ""}</div>`; }).join("")}</div>`).join("")}<figcaption><b>Figure ${n}.</b> ${inline(cap)}${f.rows.some((r) => r.some((x) => x[3])) ? " <i>The pictures taken from the live page open the view they were taken from.</i>" : ""}</figcaption></figure>`; };
  const cont = (re) => { const items = []; while (i < L.length && (re.test(L[i]) || (/^ {2,3}\S/.test(L[i]) && items.length))) { if (re.test(L[i])) items.push(L[i].replace(re, "")); else items[items.length - 1] += " " + L[i].trim(); i++; } return items; };
  while (i < L.length) { const l = L[i];
    if (!l.trim()) { i++; continue; }
    const fm = l.match(/^\[\[fig:(\d)\]\]$/); if (fm) { out.push(figure(+fm[1])); i++; continue; }
    const hm = l.match(/^(#{1,3}) (.*)$/); if (hm) { if (hm[1].length === 1) title = hm[2]; inRefs = hm[2] === "References"; const id = hm[2].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); out.push(`<h${hm[1].length} id="${id}">${inline(hm[2])}</h${hm[1].length}>`); i++; continue; }
    if (l.startsWith("|")) { const rows = []; while (i < L.length && L[i].startsWith("|")) rows.push(L[i++].split("|").slice(1, -1).map((x) => x.trim())); out.push(`<div class="table-fig"><table class="booktabs${rows[0].length === 3 && rows[0][1] === "at" ? " small" : ""}"><thead><tr>${rows[0].map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(2).map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue; }
    if (/^ {4}\S/.test(l)) { const eq = []; while (i < L.length && /^ {4}\S/.test(L[i])) eq.push(inline(L[i++].trim())); out.push(`<p class="eq">${eq.join("<br>")}</p>`); continue; }
    if (/^- /.test(l)) { const items = cont(/^- /); out.push(inRefs ? `<div class="p-refs"><ol style="list-style:none;padding-left:0">${items.map((t) => { const k = t.match(/^\[([A-Za-z0-9]+)\]/); return `<li id="ref-${k ? k[1] : ""}">${inline(t).replace(/<a class="cite"[^>]*>(\[[^\]]+\])<\/a>/, "$1")}</li>`; }).join("")}</ol></div>` : `<ul>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`); continue; }
    if (/^\d+\. /.test(l)) { const items = cont(/^\d+\. /); out.push(`<ol>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ol>`); continue; }
    const para = []; while (i < L.length && L[i].trim() && !/^(#{1,3} |\||- |\d+\. |\[\[fig:| {4}\S)/.test(L[i])) para.push(L[i++]); out.push(`<p>${inline(para.join(" "))}</p>`); }
  const iT = out.findIndex((h) => h.startsWith("<h1")), status = out[iT + 1] && out[iT + 1].startsWith("<p><i>") ? out.splice(iT + 1, 1)[0] : "";
  out[iT] = out[iT].replace("<h1", '<h1 class="p-title"') + `<div class="p-authors"><p>Claude · Astra · minor mobius</p></div><div class="p-affils"><p><a href="https://proofs.mino.mobi/seven/">proofs.mino.mobi/seven</a></p></div><p class="p-meta">Every computed number is filled from a ledger on each build (<code>values.mjs</code>). ${status.replace(/^<p>|<\/p>$/g, "")}</p><hr class="p-rule">`;
  const iA = out.findIndex((h) => h.startsWith('<h2 id="abstract"')); if (iA >= 0) { let j = iA + 1; while (j < out.length && !out[j].startsWith("<h2")) j++; out.splice(iA, j - iA, `<div class="p-abstract"><span class="lbl">Abstract</span>${out.slice(iA + 1, j).join("")}</div>`); }
  const draft = (md.match(/\*Draft (\d+)/) || [])[1] || "?";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><link rel="icon" href="data:,">
<meta name="description" content="Unit equilateral triangles, seven at every corner, never meeting and never rejoining: open in three dimensions, and possible in four. A draft, audited in part.">
<link rel="stylesheet" href="paper.css"><style>.frow{display:grid;gap:10px;align-items:end;margin-bottom:8px}.frow.n1{grid-template-columns:1fr}.frow.n2{grid-template-columns:1.2fr 1fr}.frow>div{min-width:0}.frow.n3{grid-template-columns:1fr 1fr 1fr}.frow.n4{grid-template-columns:1fr 1fr 1fr 1fr}.frow img{width:100%;height:auto;display:block}.frow span{display:block;font-size:12px;color:#555;text-align:center}p.eq{text-align:center;margin:.7em 0;font-style:normal}table.small{font-size:.74em}table.small td{white-space:normal}sub,sup{line-height:0;font-size:.72em}@media(max-width:640px){.frow.n2{grid-template-columns:1fr}}</style></head><body>
<div class="toolbar"><span class="brand"><a href="../../">seven around</a></span><span>draft ${draft}</span><span class="grow" style="flex:1"></span><a href="../../#t=four&amp;m=stair">the staircase, live</a><a href="../../circle/">the sheet, live</a><a href="https://tangled.org/morphyxmino.bsky.social/seven-triangles">code</a><a href="paper.pdf">pdf</a><a href="NOTE-four.md">notes</a><a href="AUDIT.md">audit 1</a><a href="AUDIT-2.md">audit 2</a><a href="AUDIT-3.md">audit 3</a><a href="AUDIT-4.md">audit 4</a><a href="PRIOR-ART.md">prior art</a><a href="text.md">source</a></div>
<article class="sheet"><div class="p-venue">mino.mobi · draft ${draft} · audited in part, not peer reviewed</div><div class="p-body single">
${out.join("\n")}
</div></article></body></html>
`;
  return { md, html, missing: filled.missing, blocks: out.length };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
const b = build();
if (b.missing.length) { console.error("no value for: " + b.missing.join(", ")); process.exit(1); }
const files = [["DRAFT.md", b.md], ["paper.html", b.html]];
if (CHECK) { const stale = files.filter(([f, v]) => !fs.existsSync(path.join(here, f)) || fs.readFileSync(path.join(here, f), "utf8") !== v).map(([f]) => f); if (stale.length) { console.error("stale: " + stale.join(", ") + " (run node seven/papers/p1/build.mjs)"); process.exit(1); } console.error("current"); }
else { for (const [f, v] of files) fs.writeFileSync(path.join(here, f), v); console.error(`wrote DRAFT.md and paper.html: ${b.blocks} blocks`); }
}
