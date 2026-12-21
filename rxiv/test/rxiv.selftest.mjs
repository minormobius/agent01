/* rxiv.selftest.mjs: the reader's no-DOM parts and the mirror, checked.  node rxiv/test/rxiv.selftest.mjs  (~2 s)

   1. cid.js reproduces live CIDs (fixtures/known-records.json: records with the CIDs their PDS gave them)
   2. the lexicons are well formed, and every record in the mirror validates against them
   3. the mirror is content-addressed: each blob hashes to its name, each record to its cid, every blob a record
      names is present, every file a figure draws is in the version, and pack.mjs --check passes
   4. pandoc.js renders what the papers use, and never passes HTML or a script URL through
   5. cite.js prints the three styles
   (4b: latex.js converts the fixture paper in fixtures/latex, and the constructs real arXiv sources taught it) */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { execFileSync } from "node:child_process";
import { blobCid, recordCid } from "../js/cid.js";
import { tangledLink } from "../js/page.js";
import { render, safeUrl } from "../js/pandoc.js";
import { makeCiter } from "../js/cite.js";
import { latexToMarkdown, parseBib } from "../js/latex.js";

const HERE = dirname(new URL(import.meta.url).pathname), RXIV = join(HERE, "..");
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.error("✗ " + msg); } };
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));

const tangled = "https://tangled.org/morphyxmino.bsky.social/inventing-europa";
ok(tangledLink(tangled).includes(`href="${tangled}"`) && tangledLink(tangled).includes("Code on Tangled"), "Tangled study link beside the PDF");
for (const other of [undefined, "https://github.com/a/b", "https://tangled.org.example/a/b", "https://tangled.org@other.example/a/b"])
  ok(!tangledLink(other), "only label Tangled repositories as Tangled");

/* 1 ── CIDs */
for (const r of readJson(join(HERE, "fixtures/known-records.json")).records)
  ok((await recordCid(r.value)) === r.cid, `recordCid of ${r.uri}`);
ok((await blobCid(new TextEncoder().encode("hello world"))) === "bafkreifzjut3te2nhyekklss27nh3k72ysco7y32koao5eei66wof36n5e", "blobCid('hello world')");

/* 2 ── lexicons, and a validator for the subset they use */
const LEX = new Map();
for (const f of readdirSync(join(RXIV, "lexicons")).filter((f) => f.endsWith(".json"))) { const l = readJson(join(RXIV, "lexicons", f)); LEX.set(l.id, l); ok(f === l.id + ".json" && l.lexicon === 1, `lexicon file ${f}`); }
LEX.set("com.atproto.repo.strongRef", { id: "com.atproto.repo.strongRef", defs: { main: { type: "object", required: ["uri", "cid"], properties: { uri: { type: "string", format: "at-uri" }, cid: { type: "string", format: "cid" } } } } });
const graphemes = (s) => [...new Intl.Segmenter().segment(s)].length;
function resolve(ref, from) {
  const [nsid, def = "main"] = ref.startsWith("#") ? [from, ref.slice(1)] : ref.split("#");
  const l = LEX.get(nsid); if (!l || !l.defs[def]) throw new Error("unresolved ref " + ref);
  return [l.defs[def], nsid];
}
function validate(v, d, nsid, path, errs) {
  if (d.type === "ref") { const [dd, n] = resolve(d.ref, nsid); return validate(v, dd, n, path, errs); }
  if (d.type === "record") return validate(v, d.record, nsid, path, errs);
  const bad = (m) => errs.push(`${path}: ${m}`);
  switch (d.type) {
    case "object":
      if (typeof v !== "object" || v === null || Array.isArray(v)) return bad("not an object");
      for (const k of d.required || []) if (!(k in v)) bad(`missing ${k}`);
      for (const [k, x] of Object.entries(v)) {
        if (k === "$type") continue;
        if (!d.properties?.[k]) { bad(`unknown field ${k}`); continue; }
        validate(x, d.properties[k], nsid, `${path}.${k}`, errs);
      }
      return;
    case "array":
      if (!Array.isArray(v)) return bad("not an array");
      if (d.maxLength !== undefined && v.length > d.maxLength) bad(`more than ${d.maxLength} items`);
      if (d.minLength !== undefined && v.length < d.minLength) bad(`fewer than ${d.minLength} items`);
      v.forEach((x, i) => validate(x, d.items, nsid, `${path}[${i}]`, errs));
      return;
    case "string": {
      if (typeof v !== "string") return bad("not a string");
      const bytes = Buffer.byteLength(v);
      if (d.maxLength !== undefined && bytes > d.maxLength) bad(`${bytes} bytes > ${d.maxLength}`);
      if (d.maxGraphemes !== undefined && graphemes(v) > d.maxGraphemes) bad(`${graphemes(v)} graphemes > ${d.maxGraphemes}`);
      if (d.format === "at-uri" && !/^at:\/\/[^/]+(\/[^/]+(\/[^/]+)?)?$/.test(v)) bad("not an at-uri");
      if (d.format === "did" && !/^did:[a-z]+:[A-Za-z0-9._:%-]+$/.test(v)) bad("not a did");
      if (d.format === "datetime" && !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(v)) bad("not a datetime");
      if (d.format === "uri" && !/^[a-z][a-z0-9+.-]*:\S+$/i.test(v)) bad("not a uri");
      if (d.format === "cid" && !/^b[a-z2-7]{50,}$/.test(v)) bad("not a cid");
      return;
    }
    case "integer": if (!Number.isInteger(v)) bad("not an integer"); else if (d.minimum !== undefined && v < d.minimum) bad("below minimum"); return;
    case "boolean": if (typeof v !== "boolean") bad("not a boolean"); return;
    case "unknown": if (typeof v !== "object" || v === null) bad("unknown must be an object"); return;
    case "blob":
      if (v?.$type !== "blob" || !v.ref?.$link || typeof v.mimeType !== "string" || !Number.isInteger(v.size)) return bad("not a blob ref");
      if (d.maxSize && v.size > d.maxSize) bad(`blob ${v.size} > ${d.maxSize}`);
      if (d.accept && !d.accept.some((a) => a === "*/*" || a === v.mimeType || (a.endsWith("/*") && v.mimeType.startsWith(a.slice(0, -1))))) bad(`blob type ${v.mimeType} not accepted`);
      return;
    default: bad("validator does not know type " + d.type);
  }
}
for (const l of LEX.values()) for (const [name, d] of Object.entries(l.defs)) {
  // every ref resolves
  const walk = (x) => { if (x && typeof x === "object") { if (x.type === "ref") { try { resolve(x.ref, l.id); } catch (e) { ok(false, `${l.id}#${name}: ${e.message}`); } } Object.values(x).forEach(walk); } };
  walk(d);
}

/* 3 ── the mirror (absent from the tangled copy, which carries the code alone) */
const MIRROR = join(RXIV, "mirror");
if (existsSync(join(MIRROR, "index.json"))) {
const idx = readJson(join(MIRROR, "index.json"));
for (const f of readdirSync(join(MIRROR, "blobs"))) ok((await blobCid(new Uint8Array(readFileSync(join(MIRROR, "blobs", f))))) === f, `mirror blob ${f} hashes to its name`);
const blobsIn = (v, out = []) => { if (v && typeof v === "object") { if (v.$type === "blob") out.push(v.ref.$link); else Object.values(v).forEach((x) => blobsIn(x, out)); } return out; };
const have = new Set(readdirSync(join(MIRROR, "blobs")));
let records = 0;
const DIR = idx.repo.replaceAll(":", "_");
ok(!readdirSync(MIRROR).some((d) => d.includes(":")), "no colon in a mirror path (Static Assets redirects them in a loop)");
for (const col of readdirSync(join(MIRROR, DIR))) for (const f of readdirSync(join(MIRROR, DIR, col))) {
  const rec = readJson(join(MIRROR, DIR, col, f)); records++;
  ok(rec.value.$type === col, `${f}: $type is its collection`);
  ok((await recordCid(rec.value)) === rec.cid, `${col}/${f}: cid`);
  const errs = []; validate(rec.value, LEX.get(col).defs.main, col, col, errs);
  ok(!errs.length, `${col}/${f} against its lexicon:\n    ${errs.slice(0, 8).join("\n    ")}`);
  for (const c of blobsIn(rec.value)) ok(have.has(c), `${f} names blob ${c}, not in the mirror`);
  ok(Buffer.byteLength(JSON.stringify(rec.value)) < 64 * 1024, `${f}: record under 64 kB`);
  if (col.endsWith(".version")) {
    const paths = new Set(rec.value.source.files.map((x) => x.path));
    ok(paths.has(rec.value.source.entry) && paths.has(rec.value.source.bibliography), `${f}: entry and bibliography are files`);
    for (const fig of rec.value.figures) for (const p of fig.panels) ok(paths.has(p.path), `${f}: figure ${fig.id} panel ${p.path} is a file`);
    for (const x of rec.value.source.files) ok((x.text !== undefined) !== (x.blob !== undefined), `${f}: ${x.path} is text or blob, not both`);
  }
}
ok(records === idx.papers.length * 2 || records > idx.papers.length, "mirror holds the papers and their versions");
try { execFileSync("node", [join(RXIV, "tools/pack.mjs"), "--check"], { stdio: "pipe" }); ok(true); }
catch (e) { ok(false, "pack.mjs --check: " + String(e.stderr).trim()); }
// the static pages readers without JavaScript get: current with the mirror, whole, and not the app shell
try { execFileSync("node", [join(RXIV, "tools/prerender.mjs"), "--check"], { stdio: "pipe" }); ok(true); }
catch (e) { ok(false, "prerender.mjs --check: " + String(e.stderr).trim()); }
for (const p of idx.papers) {
  const f = join(RXIV, idx.handle, p.rkey, "v1", "index.html");
  const html = existsSync(f) ? readFileSync(f, "utf8") : "";
  ok(html.includes("<h2") && html.length > 20000 && !/<main id="main"[^>]*>\s*<p class="muted">loading/.test(html), `${p.rkey}: static page carries the paper`);
  ok(html.includes('name="citation_title"') && html.includes("/source/paper.md") && (!html.includes("<math") || html.includes('encoding="application/x-tex"')), `${p.rkey}: static page has citation meta, a source link, and the TeX of its math`);
}
// the lexicons page: every definition of every lexicon has its section, every field its row, every ref a target
{
  const { anchor } = await import("../tools/lexdoc.mjs");
  const f = join(RXIV, "lexicons", "index.html");
  const html = existsSync(f) ? readFileSync(f, "utf8") : "";
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [nsid, l] of [...LEX].filter(([n]) => n.startsWith("com.minomobi.rxiv."))) for (const [name, def] of Object.entries(l.defs)) {
    ok(ids.has(anchor(nsid, name)), `lexicons page: a section for ${nsid}#${name}`);
    for (const field of Object.keys((def.record || def).properties || {})) ok(html.includes(`<code class="lx-name">${field}</code>`), `lexicons page: ${nsid}#${name} lists ${field}`);
  }
  const dangling = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).filter((h) => !ids.has(h));
  ok(!dangling.length, `lexicons page: links to missing sections: ${dangling.join(", ")}`);
}
for (const f of ["robots.txt", "sitemap.xml", "llms.txt"]) ok(existsSync(join(RXIV, f)) && !readFileSync(join(RXIV, f), "utf8").includes("<main"), `${f} is real, not the shell`);
} else console.log("(no mirror/: skipping its checks)");

/* 3a ── other people's paper records, as the front page gets them: malformed ones are reduced or dropped, never thrown */
{
  const { cleanPaper, paperTime, card } = await import("../js/page.js");
  const u = "at://did:plc:abc/com.minomobi.rxiv.paper/x";
  const md = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  ok(cleanPaper({ uri: u, value: {} }) === null && cleanPaper({ uri: u, value: { title: 7 } }) === null && cleanPaper(null) === null, "cleanPaper: no title, no card");
  ok(cleanPaper({ uri: "https://evil", value: { title: "t" } }) === null, "cleanPaper: an at-uri or nothing");
  const bad = cleanPaper({ uri: u, value: { title: "t", authors: "x", thumbnail: { ref: { $link: "javascript:x" } }, summary: { a: 1 }, status: ["x"] } });
  ok(bad && Array.isArray(bad.value.authors) && !bad.value.authors.length && !bad.value.thumbnail && bad.value.summary === undefined && bad.value.status === undefined, "cleanPaper: wrong types dropped");
  let html = ""; try { html = card(bad, null, md, null, { repo: true }); } catch {}
  ok(html.includes('class="card"') && html.includes("did:plc:abc"), "cleanPaper: a reduced record still draws, linked by DID without a verified handle");
  const xss = cleanPaper({ uri: u, value: { title: "<img src=x onerror=alert(1)>", summary: "<script>", authors: [{ name: "<b>" }] } });
  ok(!/<img|<script|<b>/.test(card(xss, "h", md, null, { repo: true })), "cleanPaper + card: nothing from the record reaches the page unescaped");
  ok(paperTime({ value: { createdAt: "2999-01-01T00:00:00Z" } }, 1000) === 1000, "paperTime: a date in the future counts as now");
  // authors keep a DID (the following feed reads it), but only one shaped like a DID
  const dd = cleanPaper({ uri: u, value: { title: "t", authors: [{ name: "a", did: "did:plc:xyz" }, { name: "b", did: "<script>" }, { name: "c", did: 5 }] } });
  ok(dd.value.authors[0].did === "did:plc:xyz" && !("did" in dd.value.authors[1]) && !("did" in dd.value.authors[2]), "cleanPaper: an author's DID kept, a malformed one dropped");
  // a paper with no thumbnail gets a plate; its letter is escaped and its hue is the same every time
  const pl = card(cleanPaper({ uri: u, value: { title: "<x" } }), "h", md);
  ok(/class="thumb none" style="--h:\d+"/.test(pl) && !pl.includes("<x"), "card: a plate for a paper without a thumbnail, escaped");
  const { hueOf, followingHtml } = await import("../js/page.js");
  ok(hueOf(u) === hueOf(u) && hueOf(u) >= 0 && hueOf(u) < 360, "hueOf: a stable hue");
  const fh = followingHtml({ who: { did: "did:plc:a", handle: "<h>" }, followed: [], people: [{ did: "did:plc:b", handle: "<p>", followed: false }], cardsHtml: "" });
  ok(!/<h>|<p>/.test(fh) && fh.includes("Everyone here"), "followingHtml: handles escaped, everyone listed");
  const { plainTitle } = await import("../js/titlecard.js");
  ok(plainTitle("Squares in $\\mathbb{R}^4$ and $\\alpha_{12}$, *really*") === "Squares in ℝ⁴ and α₁₂, really", "titlecard: a title's TeX and Markdown as plain text");
}

/* 3c ── link cards: which paths name a paper, and a hostile record's card */
{
  const { target, cardOf, cardTags, citationTags } = await import("../worker/lib.js");
  const t = (p) => JSON.stringify(target(p));
  ok(t("/minomobi.com/wing-4d/") === '{"actor":"minomobi.com","slug":"wing-4d","n":null}', "card: a paper's path");
  ok(t("/MinoMobi.com/wing-4d/v2/") === '{"actor":"minomobi.com","slug":"wing-4d","n":2}' && target("/minomobi.com/wing-4d/v2/doc/AUDIT.md/")?.n === 2, "card: a version's path, and its documents");
  ok(t("/at/did%3Aplc%3Agd6m4mw3km2betcnbbs6362q/com.minomobi.rxiv.version/rope-4d-v1") === '{"actor":"did:plc:gd6m4mw3km2betcnbbs6362q","slug":"rope-4d","n":1}', "card: an at-uri path");
  ok(["/", "/minomobi.com", "/css/rxiv.css", "/spec/x", "/following/zzstoatzz.io", "/list/a.b/c", "/minomobi.com/wing-4d/v1/rxiv.pdf", "/minomobi.com/wing-4d/v1/source/paper.md", "/minomobi.com/wing-4d/v1/review.json", "/not_a_handle/x", "/a.b/..", "/a.b/%E0%A4%A"].every((p) => target(p) === null), "card: no card for files, the site's own pages, or junk");
  const evil = { title: '"><script>alert(1)</script> $x^2$ **t**', summary: "<img src=x onerror=alert(1)>" + "a".repeat(2000), authors: [{ name: "<b>" }, { name: 7 }], thumbnail: { ref: { $link: "javascript:alert(1)" } } };
  const c = cardOf({ paper: evil, did: "did:plc:aaaaaaaaaaaaaaaaaaaaaaaa", pds: "https://pds.example", handle: "a.b", path: "/a.b/x/" });
  const html = cardTags(c) + citationTags(c);
  ok(!/<script|<img|<b>|javascript:/.test(html) && !c.image && c.description.length <= 400 && c.authors.length === 1, "card: a hostile record is escaped, cut, and its image refused");
  const good = cardOf({ paper: { title: "T", thumbnail: { ref: { $link: "bafkreibihv5rhrhlqdr2tfcuwpnpj4etflu2dpz5czhzmh7d6ww7hmktem" } } }, did: "did:plc:aaaaaaaaaaaaaaaaaaaaaaaa", pds: "https://pds.example", path: "/a.b/x/" });
  ok(cardTags(good).includes('og:image" content="https://pds.example/xrpc/com.atproto.sync.getBlob?did=did%3Aplc%3Aaaaaaaaaaaaaaaaaaaaaaaaa&amp;cid=bafkrei') && cardTags(good).includes("summary_large_image"), "card: the thumbnail as a getBlob URL on the author's PDS");
  ok(cardOf({ paper: { title: "  " }, did: "d", pds: "p", path: "/" }) === null, "card: no title, no card");
}

/* 3b ── reviews: the fixture validates, a template validates once filled, quotes find their place */
{
  const { locate, normalizeWithMap, quoteText, MATH, texMatches, isTexOnly, reviewTemplate, reviewHtml, placedNotes } = await import("../js/page.js");
  const fx = readJson(join(RXIV, "test/fixtures/review.json"));
  let errs = []; validate(fx, LEX.get("com.minomobi.rxiv.review").defs.main, "com.minomobi.rxiv.review", "review", errs);
  ok(!errs.length, `review fixture against its lexicon:\n    ${errs.join("\n    ")}`);
  const vf = join(RXIV, "mirror/did_plc_gd6m4mw3km2betcnbbs6362q/com.minomobi.rxiv.version/charge-law-4d-v1.json");
  if (existsSync(vf)) {
    const t = reviewTemplate(readJson(vf));
    t.reviewer.operator = "did:plc:7zre4plmd5jllccww575j6sb"; t.createdAt = "2026-12-08T00:00:00.000Z";
    errs = []; validate(t, LEX.get("com.minomobi.rxiv.review").defs.main, "com.minomobi.rxiv.review", "template", errs);
    ok(!errs.length, `review template, filled, against its lexicon:\n    ${errs.join("\n    ")}`);
  }
  const txt = normalizeWithMap(`Gauss’s law gives charges a ${MATH} potential, under which no atom  has a ground state – no atom.`).s;
  ok(locate(txt, { exact: "Gauss's law" })?.start === 0, "a quote finds its text across a typographic apostrophe");
  ok(locate(txt, { exact: "$1/r^2$ potential, under which" }) !== null, "a quote with a formula finds it as one placeholder");
  ok(locate(txt, { exact: "no atom", suffix: "has" })?.start === txt.indexOf("no atom has"), "suffix picks the occurrence");
  ok(locate(txt, { exact: "no atom", prefix: "state -" })?.start === txt.lastIndexOf("no atom"), "prefix picks the occurrence");
  ok(locate(txt, { exact: "ground **state** -- no" }) !== null, "emphasis and -- fold away");
  ok(locate(txt, { exact: "nowhere at all" }) === null, "a quote that is not there places nothing");
  ok(isTexOnly("$$x^2 + 1$$") && !isTexOnly("so $x$ is") && texMatches("x^{2} + 1", "$x^{2}+1$"), "a formula alone is matched by its TeX");
  ok(quoteText("see [@ho2020; @b] and [the page](x.html)") === "see and the page", "citations and link targets drop from a quote");
  const fake = { uri: "at://did:plc:aaaa/com.minomobi.rxiv.review/3k", cid: "bafy", id: { did: "did:plc:aaaa", handle: "x.test" }, value: { ...fx, body: "<script>alert(1)</script>", reviewer: { ...fx.reviewer, name: "<img src=x onerror=1>" } } };
  const notes = placedNotes([fake], "paper.md", "paper.md");
  ok(notes.length === 6, "every check and finding with a target in the entry is a note");
  const html = reviewHtml({ r: fake, i: 0, version: { uri: fx.subject.uri, cid: fx.subject.cid }, md: (t) => render(t).html, inlineMd: (t) => render(t).html, notes, versionHref: () => "#" });
  ok(!/<script|<img src=x/.test(html) && html.includes("&lt;img") && html.includes("minor revision") && html.includes("↑1"), "a review card escapes what it is given and links its notes");
}

/* 4 ── the renderer */
const R = (md, o) => render(md, o).html;
ok(R("# T {#t .x}") === '<h1 id="t" class="x">T</h1>\n', "heading attributes");
ok(R("a <script>alert(1)</script> b").includes("&lt;script&gt;"), "raw HTML escaped");
ok(R("[x](javascript:alert(1))").includes('href="#"'), "javascript: link refused");
ok(safeUrl("data:text/html,x") === "#" && safeUrl("https://a.b/c") === "https://a.b/c" && safeUrl("fig/a.svg") === "fig/a.svg", "safeUrl");
ok(R("![c](a.svg){#fig-1}").startsWith('<figure id="fig-1"><img src="a.svg"'), "implicit figure");
const fd = render("::: {#fig-2}\n![(a) x](a.webp){live=\"https://e.x/y\"}\n![(b) y](b.webp)\n\n**Figure 2.** Two.\n:::");
ok(fd.figures[0].panels.length === 2 && fd.figures[0].panels[0].live === "https://e.x/y" && fd.html.includes("<figcaption><strong>Figure 2.</strong> Two.</figcaption>"), "figure div with panels and live link");
const grp = R("::: {#fig-3}\n![(a) Hose: cut at 0](a.webp)\n![(a) Hose: cut at 1](b.webp)\n![(b) Ring: cut](c.webp)\n\nCap.\n:::");
ok(grp.includes('<div class="panel-sub">(a) Hose</div>') && grp.includes('<span class="panel-label">cut at 1</span>') && grp.includes('alt="(a) Hose: cut at 1"') && grp.includes('<span class="panel-label">(b) Ring: cut</span>'), "panels sharing a label head are grouped under it");
ok(R("$x$ and $$y$$", { math: (t, d) => `[${d ? "D" : "i"}:${t}]` }) === "<p>[i:x] and [D:y]</p>\n", "inline and display math");
ok(R("costs $5 and $6", { math: () => "M" }) === "<p>costs $5 and $6</p>\n", "dollars that are not math");
const c = render("as @a said [@b; -@c, p. 3], mail x@y.z", { isKey: (k) => ["a", "b", "c"].includes(k) });
ok(c.cited.join() === "a,b,c" && c.html.includes("mail x@y.z"), "citations found, emails left alone");
ok(R("| a | b |\n|---|--:|\n| 1 | 2 |\n\n: cap\n  more {#tab-1}").includes('<table id="tab-1"><caption>cap\nmore</caption>'), "pipe table with a two-line caption");
ok(R("- a\n- b\n  - c\n").includes("<li>b\n<ul>\n<li>c</li>"), "nested list");
ok(R("x[^1]\n\n[^1]: note").includes('<li id="fn-1"><p>note'), "footnote");
ok(R("H~2~O 10^3^").includes("H<sub>2</sub>O 10<sup>3</sup>"), "sub and sup");
ok(R("[t](supplement.html#s-1)", { href: (u) => u.replace("supplement.html", "?doc=supplement.md") }).includes('href="?doc=supplement.md#s-1"'), "links rewritten by the reader");

/* 4b ── LaTeX: the fixture paper (test/fixtures/latex) converts to what pandoc.js renders, every reference resolved */
{
  const D = join(HERE, "fixtures/latex");
  const read = (p) => { try { return readFileSync(join(D, p), "utf8"); } catch { return null; } };
  const L = latexToMarkdown(read("main.tex"), { read, exists: (p) => existsSync(join(D, p)) });
  const md = L.md, has = (t, m) => ok(md.includes(t), `latex: ${m}\n    wanted ${JSON.stringify(t)}`);
  ok(L.title === "A Wire in Four Dimensions: Wakes and Anemometry" && L.authors.join() === "Ada Lovelace,Claude,minor mobius", "latex: title and authors (\\thanks dropped)");
  ok(!/\?\?/.test(md) && !Object.keys(L.unknown).length, "latex: every \\ref resolves and nothing is passed over: " + JSON.stringify(L.unknown));
  has("## 1 · Introduction {#sec-intro}", "\\input'ed section, numbered, with its label as id");
  has("$\\mathbb{R}^4$", "\\newcommand expanded in math");
  has("\\left\\lVert u \\right\\rVert", "a macro with an argument");
  has("\\operatorname{tr} A", "\\DeclareMathOperator");
  has("\\tag{1}$$", "equation numbered");
  has("\\begin{align*}", "align written starred: Temml's own numbering would not match LaTeX's");
  ok(/\\tag\{2\}\\\\ &\\le/.test(md) && !/\\tag\{3\}/.test(md), "align: one row numbered, the \\nonumber row not");
  has("Equation\u00a0[(1)](#eq-ns)", "\\eqref");
  has("panel\u00a0[1b](#fig-wake)", "a subfigure's label is its figure's number and letter");
  has("**Theorem 1 (Decay).**", "theorem with its name");
  has("::: {#fig-wake}\n![(a) Slice at $w=0$](fig/wake-a.svg)", "subfigures as panels, \\graphicspath and the .svg found for an extensionless path");
  has("| fine | pending |", "\\multicolumn");
  has(": **Table 1.** The grids. {#tab-grid}", "table caption and id");
  has("See @batchelor1967 [p.\u00a03] and [see @johnson1999; @batchelor1967, ch.\u00a02]", "natbib \\citet and \\citep with pre- and post-notes");
  has("Schrödinger’s and Poincaré’s", "accents and quotes");
  has("“four”", "``…'' quotes");
  has("Costs 5% of a run, or \\$3.", "\\% and \\$, the trailing comment dropped");
  has("^[See Section\u00a0[2](#sec-method).]", "footnote with a forward reference");
  has("## Appendix A · Proof details", "\\appendix letters");
  has("::: {#refs}", "the bibliography placed");
  ok(!/a comment line|an inline comment/.test(md) && /sphere---so its wake behaves/.test(md), "comments dropped without splitting the paragraph");
  const bib = parseBib(read("refs.bib"));
  const j = bib.find((r) => r.id === "johnson1999");
  ok(bib.length === 2 && j.csl["container-title"] === "Journal of Fluid Mechanics" && j.csl.page === "19–70" && j.csl.author[1].family === "Patel" && j.doi && j.csl.title.includes("Reynolds"), "parseBib: @string, names, pages, doi, braces");
  ok(bib[1].csl.author[0].family === "Batchelor" && bib[1].csl.author[0].given === "George Keith", "parseBib: First Last names");
  // what real papers do that the fixture does not
  const T = (tex) => latexToMarkdown(tex).md;
  ok(T("a $\\text{3$\\times$3}$ b").includes("$\\text{3\\(\\times\\)3}$"), "latex: math inside \\text inside math");
  ok(T("3$\\times$3 filters").includes("$\\times$\u20603"), "latex: math followed by a digit still closes");
  ok(T("$\\hat\\mathbf{x}_0$").includes("\\hat{\\mathbf{x}}"), "latex: an accent on an unbraced command");
  ok(T("\\newtoggle{hq}\\iftoggle{hq}{A}{B}").trim() === "B", "latex: etoolbox toggles");
  ok(T("\\cite{flow++}").includes("[@{flow++}]") && render("[@{flow++}]", { isKey: (k) => k === "flow++", cite: (it) => it.map((x) => x.key).join() }).html.includes("flow++"), "latex: a key ending in punctuation, braced");
  const two = T("\\begin{table}\\begin{tabular}{l}a\\\\\\end{tabular}\\caption{One}\\vspace{1em}\\label{t1}\\begin{tabular}{l}b\\\\\\end{tabular}\\caption{Two}\\label{t2}\\end{table}See \\ref{t1}, \\ref{t2}.");
  ok(two.includes("[1](#tab-t1), [2](#tab-t2)"), "latex: two tables in one environment, each with its label");
  ok(!R(T("x <b>y</b>")).includes("<b>") && R(T("\\href{javascript:alert(1)}{x}")).includes('href="#"'), "latex: no raw HTML, no script links");
}

/* 5 ── citations */
const refs = [{ id: "k1", csl: { author: [{ family: "Ehrenfest", given: "P." }], issued: { "date-parts": [[1918]] }, title: "T" } }, { id: "A1", text: "Daniels (1945)", checked: "read" }];
ok(makeCiter(refs, "author-year").cite([{ key: "k1" }], "intext").includes("Ehrenfest (<a"), "author-year in text");
ok(makeCiter(refs, "label").cite([{ key: "A1" }], "paren").includes(">A1</a>]"), "label style");
ok(makeCiter(refs, "numeric").cite([{ key: "A1" }, { key: "k1" }], "paren").includes(">2</a>]"), "numeric style");
ok(makeCiter(refs, "label").bibliography(["A1"]).includes("checked-read"), "checked status shown");

console.log(`rxiv selftest: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
