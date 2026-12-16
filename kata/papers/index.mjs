/* kata's paper register: papers.json + each paper's own files -> papers/index.html and papers/<id>/index.html.
   One place to find every paper, its draft, its audit sheet and where the audit stands.
     node kata/papers/index.mjs            write
     node kata/papers/index.mjs --check    exit 1 if a written file is stale */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), CHECK = process.argv.includes("--check"), R = JSON.parse(fs.readFileSync(path.join(here, "papers.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const has = (id, f) => fs.existsSync(path.join(here, id, f));
const AUD = { none: ["not audited", "none"], out: ["out for audit", "out"], part: ["audited in part", "part"], done: ["audited", "done"] };
/* documents, in reading order: label, file, what it is for. Listed only where the file exists. */
const DOCS = [["paper", "paper.html", "the paper"], ["full account", "full.html", "every method, table and check"], ["PDF", "paper.pdf", "one column"], ["PDF, journal", "paper-journal.pdf", "two columns"],
  ["figures", "figures.html", "drawn and turnable"], ["charts", "results.html", "each with its method"], ["audit sheet", "AUDIT.md", "what to reproduce, with tolerances"], ["review", "REVIEW.md", "what the audits found and what changed"],
  ["sources", "REFERENCES.md", "how far each was checked"], ["prior art", "PRIOR-ART.md", "what a search found"], ["plan", "PLAN.md", "the problems and who owns each"], ["text", "DRAFT.md", "the paper as Markdown"]];
function draft(id) { const m = fs.readFileSync(path.join(here, id, "DRAFT.md"), "utf8").match(/^\*Draft (\d+), (\d{4}-\d{2}-\d{2})/m); if (!m) throw new Error(id + ": DRAFT.md has no '*Draft N, date' line"); return { n: m[1], date: m[2] }; }
const CSS = `:root{--bg:#07080c;--panel:#0e1017;--text:#e9e4da;--dim:#9a958c;--border:#262833;--ice:#6fe0ff;--gold:#ffd27a;--rose:#ff86c6;--mono:ui-monospace,'JetBrains Mono',Menlo,Consolas,monospace;--sans:-apple-system,BlinkMacSystemFont,'Inter',system-ui,sans-serif}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--text);font-family:var(--sans)}main{max-width:760px;margin:0 auto;padding:calc(32px + env(safe-area-inset-top)) 16px 60px}
h1{font:800 30px/1.1 var(--mono);letter-spacing:.1em;margin:0 0 6px}.sub{font:600 12px var(--mono);color:var(--dim);letter-spacing:.08em;margin:0 0 24px}.sub a,footer a{color:var(--text)}
p{line-height:1.55;color:#c9c3b8;margin:8px 0;font-size:15px}.card{border:1px solid var(--border);border-radius:14px;padding:16px 18px;background:var(--panel);margin:0 0 14px}
.card h2{font:700 19px/1.25 var(--sans);margin:0 0 8px}.card h2 a{color:var(--text);text-decoration:none}.card h2 a:hover{color:var(--gold)}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.tag{font:600 11px var(--mono);letter-spacing:.06em;padding:3px 8px;border-radius:6px;border:1px solid var(--border);color:var(--dim)}
.tag.out{color:var(--gold);border-color:var(--gold)}.tag.part{color:var(--ice);border-color:var(--ice)}.tag.done{color:#8fe39a;border-color:#8fe39a}.tag.none{color:var(--rose);border-color:var(--rose)}
.docs{display:flex;flex-wrap:wrap;gap:6px 14px;margin:10px 0 0;padding:0;list-style:none;font-size:14px}.docs a{color:var(--ice)}.note{font-size:13px;color:var(--dim)}.note a{color:var(--ice)}code{font:12px var(--mono);color:var(--gold)}footer{margin-top:28px;font:11px/1.6 var(--mono);color:var(--dim)}`;
const rows = R.papers.map((p) => { const d = draft(p.id), [label, cls] = AUD[p.audit]; if (!has(p.id, "paper.html")) throw new Error(p.id + ": no paper.html");
  const docs = DOCS.filter(([, f]) => has(p.id, f)).map(([l, f, t]) => `<li><a href="${p.id}/${f}" title="${esc(t)}">${esc(l)}</a></li>`), pages = (p.pages || []).map(([l, u]) => `<li><a href="${esc(u)}">${esc(l)}</a></li>`);
  const card = p.card ? ` <a href="${esc(R.board)}">On the board</a> as <code>${esc(p.card)}</code>.` : "";
  return { p, d, html: `<section class="card" id="${p.id}"><h2><a href="${p.id}/paper.html">${esc(p.title)}</a></h2><div class="tags"><span class="tag">${p.id.toUpperCase()}</span><span class="tag">draft ${d.n} · ${d.date}</span><span class="tag ${cls}">${label}</span></div><p>${esc(p.what)}</p><p class="note">${esc(p.auditNote)}${card}</p><ul class="docs">${docs.concat(pages).join("")}</ul></section>` }; });
const index = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#07080c">
<meta name="description" content="The papers of kata.mino.mobi: each one's current draft, its audit sheet, and where its audit stands.">
<title>kata — papers</title><link rel="icon" href="data:,"><style>${CSS}</style></head><body><main>
<h1>PAPERS</h1><p class="sub"><a href="../">kata</a> · four dimensions, written up · <a href="${esc(R.board)}">the board</a></p>
<p>Every paper here is built from its data: each number in the text is read from the computation that produced it. Each card gives the current draft, where the audit stands, and every document that goes with the paper.</p>
${rows.map((r) => r.html).join("\n")}
<footer>Generated by <code>kata/papers/index.mjs</code> from <code>papers.json</code> and each paper's own files. The independent auditor is Astra; audits are asked for and answered on the board.</footer>
</main></body></html>
`;
const out = [["index.html", index]];
for (const { p } of rows) out.push([path.join(p.id, "index.html"), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="0; url=paper.html"><link rel="canonical" href="paper.html"><title>${esc(p.title)}</title></head>
<body><p><a href="paper.html">${esc(p.title)}</a> · <a href="../#${p.id}">every document for this paper</a></p></body></html>
`]);
if (CHECK) { const stale = out.filter(([f, v]) => !fs.existsSync(path.join(here, f)) || fs.readFileSync(path.join(here, f), "utf8") !== v).map(([f]) => f); if (stale.length) { console.error("stale: " + stale.join(", ") + " (run node kata/papers/index.mjs)"); process.exit(1); } console.error("current"); }
else { for (const [f, v] of out) fs.writeFileSync(path.join(here, f), v); console.error(`wrote ${out.length} files: ${rows.map((r) => `${r.p.id} draft ${r.d.n}`).join(", ")}`); }
