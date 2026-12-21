/* adapters.mjs: paper 4 in rxiv's source form, for rxiv's own packer (rxiv/tools/pack.mjs on the rxiv surface's
   branch, which imports ADAPTERS, ROOT and mime from the adapters.mjs beside it; pack.mjs here puts a one-line shim
   there that re-exports this file). It reads the frozen version (papers/p2/v<N>/, written by ../freeze.mjs from
   ../build.mjs's drafts) and never reruns the build. Modelled on rxiv's own four-p1 adapter.

   The text is already Pandoc Markdown with TeX math and [@key] citations. The changes are mechanical; nothing is
   reworded:
     - each of the reading draft's five figures gets an id (fig-1, fig-2, fig-3a, fig-3b, fig-4), so rxiv lists it;
     - a relative link to a file the version does not carry → absolute, under four.mino.mobi/papers/p2/v<N>/ (a link
       to X.html counts as carried when X.md is);
     - the bibliography is pandoc's CSL (v<N>/references.json) with each entry's checked status from ../refs.json
       (`secondary`, checked as another source quotes it, is rxiv's `cited`).
   The methods page, supplements S1–S6 and the status page go with it as supplements; the audit sheet as the authors'
   own review record. */
import { readFileSync, readdirSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), P2 = join(HERE, "..");
export const ROOT = join(HERE, "../../../../");   // the repository: papers.json's thumbnail is a path from here
const MIME = { ".md": "text/markdown", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".pdf": "application/pdf" };
export const mime = (p) => MIME[extname(p).toLowerCase()] || "application/octet-stream";
export const CONFIG = JSON.parse(readFileSync(join(HERE, "papers.json"), "utf8"));

/* the byline: the programme's three, with what each did on this paper */
const PRINCIPAL = "did:plc:7zre4plmd5jllccww575j6sb"; // minormobius.bsky.social
const PEOPLE = {
  Claude: { name: "Claude", kind: "agent", roles: ["methodology", "software", "formal-analysis", "investigation", "visualization", "writing-original-draft"], contribution: "Wrote the nuclear, burning and stellar-structure codes and their checks on our world, ran the calculations and wrote the text, in sessions directed by the PI. An AI system (Anthropic)." },
  Astra: { name: "Astra", kind: "agent", roles: ["audit", "validation"], contribution: "Audited the paper item by item (A1–A10) with independent computations, then the whole paper and its release; the findings and what each changed are on the audit sheet. An auditor instance directed by the PI; an AI system." },
  "minor mobius": { name: "minor mobius", kind: "person", did: PRINCIPAL, roles: ["conceptualization", "supervision", "writing-review-editing"], contribution: "Chose the questions and the laws, judged the results and directed the work.", corresponding: true },
};
const title = (md) => ((md.match(/^# (.+?)\s*(\{[^}]*\})?\s*$/m) || [])[1] || "");
function section(md, name) {
  const m = md.match(new RegExp(`^## ${name}\\b.*$`, "m"));
  if (!m) return "";
  const rest = md.slice(m.index + m[0].length), end = rest.search(/^#{1,2} /m);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}
function absolutize(md, have, home) {
  return md.replace(/(!?\[[^\]]*\]\()([^)\s#]*)(#[^)\s]*)?(\))/g, (all, pre, url, frag = "", post) => {
    if (!url || /^[a-z][a-z0-9+.-]*:/i.test(url)) return all;
    if (have.has(url) || have.has(url.replace(/\.html$/, ".md"))) return all;
    return pre + new URL(url, home).href + frag + post;
  });
}

const FIGS = [["windows", "fig-1"], ["path", "fig-2"], ["lifetimes-a", "fig-3a"], ["ages", "fig-3b"], ["ending", "fig-4"]];
const SUPP = [
  ["methods.md", "supplement", "How the stars are modelled: each link of the chain, its checks on our world, its code"],
  ["stages.md", "supplement", "Supplement S1: every stage of the work that changed a result"],
  ["windows.md", "supplement", "Supplement S2: the windows in full"],
  ["lifetimes.md", "supplement", "Supplement S3: zero-age stars in full"],
  ["ageing.md", "supplement", "Supplement S4: the ageing in full"],
  ["endmodel.md", "supplement", "Supplement S5: the ending model in full"],
  ["abundances.md", "supplement", "Supplement S6: abundances on the earlier network, conditional"],
  ["status.md", "supplement", "Where it stands: what is established, what it means, what comes next"],
  ["audit.md", "review", "The audit sheet: each item, our numbers, the tolerance, and what the auditor found"],
];

function fourP2(n = 1) {
  const dir = join(P2, `v${n}`), home = `https://four.mino.mobi/papers/p2/v${n}/`;
  const text = (f) => readFileSync(join(dir, f), "utf8");
  let paper = text("paper.md");
  for (const [svg, id] of FIGS) {
    const at = `](figures/${svg}.svg)`;
    if (paper.split(at).length !== 2) throw new Error(`paper.md: figure ${svg}.svg is not there exactly once`);
    paper = paper.replace(at, `${at}{#${id}}`);
  }
  const files = [
    { path: "paper.md", text: paper, role: "document" },
    ...SUPP.map(([f, role, t]) => ({ path: f, text: text(f), role, title: t })),
    ...readdirSync(join(dir, "figures")).filter((f) => f.endsWith(".svg")).sort().map((f) => ({ path: `figures/${f}`, bytes: readFileSync(join(dir, "figures", f)), mimeType: "image/svg+xml", role: "figure" })),
    { path: "provenance.json", bytes: readFileSync(join(P2, "provenance.json")), mimeType: "application/json", role: "data", title: "The ledger: every stage of the work, its runs and the checks that hold it" },
  ];
  const status = new Map(JSON.parse(readFileSync(join(P2, "refs.json"), "utf8")).refs.map((r) => [r.key, r]));
  const CHECKED = { read: "read", index: "index", secondary: "cited", abstract: "abstract" };
  const refs = JSON.parse(text("references.json")).map((c) => {
    const s = status.get(c.id) || {};
    return { id: c.id, csl: c, doi: c.DOI, url: c.URL, checked: CHECKED[s.status], note: s.role };
  });
  files.push({ path: "references.json", text: JSON.stringify({ references: refs }, null, 1), role: "bibliography" });
  const have = new Set(files.map((f) => f.path));
  for (const f of files) if (f.text !== undefined && f.path.endsWith(".md")) f.text = absolutize(f.text, have, home);
  return {
    title: title(paper),
    abstract: section(paper, "Abstract"),
    authors: paper.match(/::: p-authors\n(.+)\n:::/)[1].split("·").map((x) => PEOPLE[x.trim()] || { name: x.trim() }),
    statusNote: "Version 1, frozen 2026-12-21. Audited by Astra in ten items (A1–A10), then a review of the whole paper and of the release; each finding and what it changed is on the audit sheet. Built so that every number is read from the code and data that ran: the code, data and text are at tangled.org/morphyxmino.bsky.social/first-stars (MIT), where one command recomputes them.",
    source: { format: "pandoc-markdown", entry: "paper.md", bibliography: "references.json", citationStyle: "author-year", files },
  };
}

export const ADAPTERS = { "four-p2": () => fourP2(1) };
