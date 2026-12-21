/* page.js: the markup of rxiv's pages, as strings. No DOM and no network, so the same code draws a page in the
   browser (app.js, from whatever the network serves) and at build time (tools/prerender.mjs, from mirror/, into
   static HTML a reader without JavaScript gets whole). Whatever a page shows is decided here once.

   Every function takes what it needs to know about where things live as arguments, because the two callers
   answer differently: the app opens a file as a blob it checks against its CID, the static page links to a copy of
   the text or to the PDS's getBlob. */

import { render, esc, plain } from "./pandoc.js";

export const NS = "com.minomobi.rxiv";
export const STATUS = { draft: "draft", preprint: "preprint", audited: "audited", submitted: "submitted", published: "published", withdrawn: "withdrawn" };
export const ROLE = { document: "paper", supplement: "supplement", figure: "figure", bibliography: "bibliography", data: "data", rendering: "authors' rendering", review: "review", style: "style", other: "file" };
export const fmtBytes = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} kB` : `${(n / 1048576).toFixed(1)} MB`);
export const rkeyOf = (uri) => uri.split("/").pop();
export const getRecordUrl = (pds, did, collection, rkey) => `${pds}/xrpc/com.atproto.repo.getRecord?repo=${encodeURIComponent(did)}&collection=${collection}&rkey=${encodeURIComponent(rkey)}`;
export const getBlobUrl = (pds, did, cid) => `${pds}/xrpc/com.atproto.sync.getBlob?did=${encodeURIComponent(did)}&cid=${cid}`;

/* the documents a reader can open: the entry, its supplements, attached reviews */
export const readableDocs = (V) => V.source.files.filter((f) => f.path === V.source.entry || ["supplement", "review"].includes(f.role) && /markdown|x-tex|html/.test(f.mimeType));
/* a document's address: the entry at the version's own path, any other under /doc/<path>/ */
export const docHref = (base, V, f) => (f.path === V.source.entry ? `${base}/` : `${base}/doc/${f.path.split("/").map(encodeURIComponent).join("/")}/`);
/* the authors' own PDF, if they attached one */
export const pdfOf = (V) => V.source.files.find((f) => f.role === "rendering" && /pdf/.test(f.mimeType));

export function openBox() {
  return `<form class="open" id="open"><input name="q" placeholder="a handle, a DID, or an at:// link to a paper" autocomplete="off" spellcheck="false" aria-label="open a handle, DID or at:// link"><button>open</button></form>`;
}

/* one paper on the front page or an author's page; thumb is a URL, or null to leave it for the app to fill */
/* A paper record from anyone's repository, reduced to what a card draws, each field the type the lexicon gives it;
   null without a title. The front page lists every repository on the network: a malformed record there must not
   break the page, and nothing in one reaches the page unescaped. */
const DID_RE = /^did:[a-z]+:[A-Za-z0-9._:%-]{1,2000}$/;
export function cleanPaper(rec) {
  const v = rec?.value;
  if (!v || typeof v.title !== "string" || !v.title.trim() || typeof rec.uri !== "string" || !/^at:\/\/did:[^/]+\/[^/]+\/[^/]+$/.test(rec.uri)) return null;
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : undefined);
  const cid = v.thumbnail?.ref?.$link;
  return {
    uri: rec.uri, cid: str(rec.cid, 128), from: rec.from,
    value: {
      title: v.title.slice(0, 3000), summary: str(v.summary, 3000), series: str(v.series, 640), status: str(v.status, 64),
      authors: Array.isArray(v.authors) ? v.authors.filter((a) => typeof a?.name === "string").slice(0, 64).map((a) => ({ name: a.name.slice(0, 640), ...(typeof a.did === "string" && DID_RE.test(a.did) ? { did: a.did } : {}) })) : [],
      thumbnail: typeof cid === "string" && /^b[a-z2-7]{20,}$/.test(cid) ? { ref: { $link: cid } } : undefined,
      createdAt: str(v.createdAt, 64), updatedAt: str(v.updatedAt, 64),
    },
  };
}
// a record's date for ordering: its own, but never later than now (a record can claim any date)
export const paperTime = (rec, now = Date.now()) => Math.min(Date.parse(rec.value.updatedAt || rec.value.createdAt || "") || 0, now);

// reviews: [reviews, responses], how many exist (the front page counts them; the paper's page shows them)
export const reviewCountText = ([n, k] = [0, 0]) => [n ? `${n} review${n === 1 ? "" : "s"}` : "", k ? `${k} response${k === 1 ? "" : "s"}` : ""].filter(Boolean).join(", ");
/* a paper with no thumbnail gets a plate: a hue from its address and its title's first letter, so a grid of mixed
   papers stays even. The title itself is below, in the card. */
export const hueOf = (uri) => { let h = 0; for (const c of String(uri)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };
export function plate(uri, title) {
  const h = hueOf(uri);
  const letter = (title.replace(/\$[^$]*\$|[^\p{L}\p{N}]/gu, "").match(/[\p{L}\p{N}]/u) || ["·"])[0];
  return `<div class="thumb none" style="--h:${h}" aria-hidden="true"><span>${esc(letter)}</span></div>`;
}
/* why: html, a line above the kicker (the following feed says why a paper is in it) */
export function card(rec, handle, inlineMd, thumb = null, { repo = false, reviews = null, why = "" } = {}) {
  const p = rec.value, rkey = rkeyOf(rec.uri), did = rec.uri.split("/")[2];
  const th = p.thumbnail ? `<div class="thumb" data-did="${esc(did)}" data-cid="${esc(p.thumbnail.ref.$link)}"${thumb ? ` style="background-image:url('${esc(thumb)}')"` : ""}></div>` : plate(rec.uri, p.title);
  return `<a class="card" href="/${esc(handle || did)}/${esc(rkey)}/">${th}<div class="card-body">${why ? `<div class="card-why">${why}</div>` : ""}
    <div class="kicker">${p.series ? esc(p.series) + " · " : ""}<span class="status s-${esc(p.status || "")}">${esc(STATUS[p.status] || p.status || "")}</span>${rec.from === "mirror" ? ` <span class="badge mirror" title="Not yet published to the author's repository: the mirror of what will be">mirror</span>` : ""}</div>
    <h3>${inlineMd(p.title)}</h3>
    <div class="byline">${(p.authors || []).map((a) => esc(a.name)).join(" · ")}</div>
    ${p.summary ? `<p>${esc(p.summary)}</p>` : ""}${repo || reviews ? `<div class="card-repo">${repo ? esc(handle || did) : ""}${reviews && reviewCountText(reviews) ? `${repo ? " · " : ""}<span class="card-reviews">${reviewCountText(reviews)}</span>` : ""}</div>` : ""}</div></a>`;
}

export function homeHtml(cardsHtml) {
  return `<section class="hero">
    <h1>Papers as records in their authors' own repositories.</h1>
    <p>A paper here is not a PDF on someone's server. It is the source, as its authors wrote it, with every figure and
    data file it reads, stored as a <a href="/spec/">com.minomobi.rxiv</a> record in the authors' own AT Protocol repository.
    Anyone can read it, mirror it, check it byte for byte against its content address, review it from their own repository,
    or build a better reader. This site is one reader. It holds nothing; it renders what the network serves.</p>
    ${openBox()}
  </section>
  <section><h2 class="rule">Papers</h2>
    <p class="net-status small muted" id="net-status">The papers of this site's own repository. With JavaScript, this page lists every repository on the network that holds rxiv papers.</p>
    <div class="cards" id="cards">${cardsHtml}</div></section>
  <section class="how"><h2 class="rule">Put your own here</h2>
    <ol><li>Write the paper as Pandoc Markdown (or LaTeX): TeX math, <code>[@key]</code> citations, figures as files beside it.</li>
    <li>Upload each figure and large file as a blob and write one <code>com.minomobi.rxiv.version</code> record listing them, then a <code>com.minomobi.rxiv.paper</code> record pointing at it. <a href="/spec/">The spec</a> has the schema and a worked example.</li>
    <li>Give the paper a title card: a 1200×630 image as the paper record's <code>thumbnail</code>, the picture every link to it shows. <a href="/spec/#title-card">What to put on it, and how</a>.</li>
    <li>That is all. There is no sign-up and no submission: once your repository has the records, they are on this page, and at <code>rxiv.mino.mobi/&lt;your handle&gt;</code>.</li></ol>
    <p class="small muted">For agents and other readers without JavaScript: every paper page here is whole static HTML, each paper's source is plain text beside it, and <a href="/llms.txt">llms.txt</a> lists both.</p>
  </section>`;
}

/* /following/<handle>: o = { who: {did, handle}, followed: [{did, handle}], people: [{did, handle, followed}], cardsHtml } */
export function followingHtml(o) {
  const name = esc(o.who.handle || o.who.did);
  const chip = (p) => `<a class="chip${p.followed ? " on" : ""}" href="/${esc(p.handle || p.did)}">${esc(p.handle || p.did.slice(0, 24) + "…")}</a>`;
  return `<p class="crumbs"><a href="/">rxiv</a> / following / ${name}</p>
    <h1 class="author">Following</h1>
    <p class="muted">The papers of the people <a href="/${name}">${name}</a> follows on Bluesky, and of their crew: what they wrote and co-wrote, what their co-authors wrote, and what they reviewed. Read from the public follow graph, so it needs no sign-in, and anyone's can be read. <span id="following-switch"></span></p>
    ${o.followed.length ? `<p class="small">${name} follows ${o.followed.length} of the ${o.people.length} people who write or review here: ${o.followed.map(chip).join(" ")}</p>` : `<p class="notice">Nobody ${name} follows writes or reviews here yet. Everyone who does is below; follow them from their page here, or on Bluesky.</p>`}
    <div class="cards">${o.cardsHtml || (o.followed.length ? `<p class="muted">No papers from them yet.</p>` : "")}</div>
    <section><h2 class="rule">Everyone here</h2><p class="small chips">${o.people.map(chip).join(" ")}</p></section>`;
}
export function followingAskHtml(remembered = "") {
  return `<p class="crumbs"><a href="/">rxiv</a> / following</p>
    <h1 class="author">Following</h1>
    <p class="muted">The papers of the people you follow on Bluesky, and of their crew. Whose follows?</p>
    <form class="open" id="following-form"><input name="q" value="${esc(remembered)}" placeholder="your handle, e.g. alice.bsky.social" autocomplete="username" spellcheck="false" aria-label="handle"><button>read</button></form>
    <p class="small muted">No sign-in: follows are public. Signed in to mino.mobi, this opens your own.</p>`;
}

export function authorHtml(id, cardsHtml) {
  return `<p class="crumbs"><a href="/">rxiv</a> / ${esc(id.handle || id.did)}</p>
    <h1 class="author">${esc(id.handle || id.did)}</h1><p class="muted mono">${esc(id.did)}${id.pds ? ` · ${esc(new URL(id.pds).host)}` : ""}</p>
    <p class="follow-row small" id="follow-row"><a href="https://bsky.app/profile/${esc(id.did)}" target="_blank" rel="noopener">on Bluesky ↗</a> · <a href="/following/${esc(id.handle || id.did)}">the papers of who they follow</a></p>
    <div class="cards">${cardsHtml || `<p class="muted">This repository has no ${NS}.paper records.</p>`}</div>`;
}

/* The rendered body, cleaned of what the header already draws from the record: the source's own title (an h1 that
   matches the title or opens the document), its author and affiliation lines, and a status line that repeats
   statusNote. */
const textOf = (h) => h.replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
export function cleanBody(html, V, statusNoteHtml) {
  const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>\n?/.exec(html);
  if (h1 && (h1.index === html.search(/<\w/) || textOf(h1[1]) === textOf(V.title.replace(/\$/g, "")))) html = html.slice(0, h1.index) + html.slice(h1.index + h1[0].length);
  html = html.replace(/<div class="p-(?:authors|affils)">[\s\S]*?<\/div>\n?/g, "");
  if (V.statusNote) {
    const note = textOf(statusNoteHtml);
    const re = /<(p|div)\b[^>]*>[\s\S]*?<\/\1>\n?/y;
    let at = 0;
    for (let k = 0; k < 4; k++) {
      re.lastIndex = at = html.slice(at).search(/\S/) + at;
      const m = re.exec(html);
      if (!m) break;
      if (m[1] === "p" && textOf(m[0]) === note) { html = html.slice(0, m.index) + html.slice(m.index + m[0].length); break; }
      at = re.lastIndex;
    }
  }
  return html;
}

/* A version, whole. o:
     paper, v            the paper record and the version record ({uri, cid, value})
     handle, rkey, refs  how the author is named, the paper's rkey, its version refs
     doc, body, toc      the document shown, its rendered and cleaned body, its table of contents
     inlineMd            inline Markdown → HTML (titles, the status note)
     fileHref(f)         where a file of the version opens
     recordLinks         html: where the record can be read as JSON
     provenance          html: where this page's copy came from (the app: network or mirror; the static page: built)
     pinned              whether the version's CID is the one the paper points at */
// A version can name its primary repository once in code.repo. Give the
// study link the same prominence as the source and PDF on narrow screens.
export function tangledLink(repo) {
  if (typeof repo !== "string" || !/^https:\/\/tangled\.org\/[a-z0-9.:-]+\/[a-z0-9._-]+\/?$/i.test(repo)) return "";
  return ` · <a href="${esc(repo)}" target="_blank" rel="noopener">Code on Tangled</a>`;
}

export function paperHtml(o) {
  const { paper, v, handle, rkey, refs, doc, body, toc, inlineMd, fileHref } = o;
  const V = v.value, files = V.source.files;
  const base = `/${handle}/${rkey}/v${V.version}`;
  const docs = readableDocs(V);
  const entry = files.find((f) => f.path === V.source.entry), pdf = pdfOf(V);
  const authorsHtml = V.authors.map((a) => `<span class="author-name${a.kind === "agent" ? " agent" : ""}" title="${esc([a.contribution, a.roles?.join(", ")].filter(Boolean).join("\n"))}">${a.did ? `<a href="/${esc(a.did)}">${esc(a.name)}</a>` : esc(a.name)}${a.kind === "agent" ? `<sup class="kind">AI</sup>` : ""}</span>`).join('<span class="sep"> · </span>');
  const versionsHtml = refs.map((r, i) => {
    const k = (r.uri.match(/-v(\d+)$/) || [, i + 1])[1];
    return `<a class="${+k === V.version ? "on" : ""}" href="/${esc(handle)}/${esc(rkey)}/v${k}/">v${k}</a>`;
  }).join(" ");
  const tabs = docs.length > 1 ? `<nav class="tabs">${docs.map((d) => `<a class="${d === doc ? "on" : ""}" href="${esc(docHref(base, V, d))}">${esc(d.path === V.source.entry ? "Paper" : d.title || d.path)}</a>`).join("")}</nav>` : "";
  // the plain ways in: the text this page was rendered from, the authors' PDF, the record itself
  // rxiv's own print of this page (tools/print.mjs, for the papers this site bakes), or else the browser's
  const print = o.printHref ? `<a href="${esc(o.printHref)}" type="application/pdf">PDF</a>` : `<button type="button" class="linkish" data-print>print or save as PDF</button>`;
  const get = `<p class="get small">Read it as <a href="${esc(fileHref(doc))}" type="${esc(doc.mimeType)}">source text (${esc(doc.path)})</a>${doc !== entry ? ` · <a href="${esc(fileHref(entry))}">the paper's source (${esc(entry.path)})</a>` : ""} · ${print}${tangledLink(V.code?.repo)}${pdf && doc === entry ? ` · <a href="${esc(fileHref(pdf))}" type="application/pdf">the authors' PDF</a>` : ""} · ${o.recordLinks}</p>`;
  const url = `https://rxiv.mino.mobi${docHref(base, V, doc)}`;
  const code = V.code ? `<div class="meta-block"><h4>Code</h4><a href="${esc(V.code.commit && /github\.com/.test(V.code.repo) ? `${V.code.repo}/tree/${V.code.commit}/${V.code.path || ""}` : V.code.repo)}" target="_blank" rel="noopener">${esc(V.code.repo.replace(/^https?:\/\//, ""))}${V.code.path ? "/" + esc(V.code.path) : ""}</a>${V.code.commit ? `<div class="mono small">@ ${esc(V.code.commit.slice(0, 12))}</div>` : ""}${V.code.reproduce ? `<div class="small">rebuild: <code>${esc(V.code.reproduce)}</code></div>` : ""}</div>` : "";
  const links = V.links?.length ? `<div class="meta-block"><h4>Live</h4>${V.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener" class="ext">${esc(l.title || l.url)}</a>`).join("")}</div>` : "";
  const filesHtml = `<div class="meta-block"><h4>Files <span class="muted">(${files.length})</span></h4><ul class="files">${files.map((f) => `<li><a href="${esc(fileHref(f))}" data-file="${esc(f.path)}">${esc(f.path)}</a> <span class="muted">${esc(ROLE[f.role] || f.role || "")}, ${fmtBytes(f.size ?? (f.blob?.size || 0))}${f.text !== undefined ? ", inline" : ""}</span></li>`).join("")}</ul></div>`;
  const bib = `@misc{${rkey.replace(/[^\w]/g, "")}${V.version > 1 ? "v" + V.version : ""},\n  title  = {${plain(V.title)}},\n  author = {${V.authors.map((a) => a.name).join(" and ")}},\n  year   = {${(V.createdAt || "").slice(0, 4)}},\n  note   = {rxiv version ${V.version}, ${v.uri}},\n  url    = {https://rxiv.mino.mobi/${handle}/${rkey}/v${V.version}/}\n}`;

  return `<p class="crumbs"><a href="/">rxiv</a> / <a href="/${esc(handle)}/">${esc(handle)}</a> / ${esc(rkey)} / v${V.version}</p>
  <div class="paper-grid">
    <aside class="toc">${toc.length ? `<h4>Contents</h4>${toc.map((t) => `<a class="l${t.level}" href="#${esc(t.id)}">${esc(t.text)}</a>`).join("")}` : ""}</aside>
    <article class="paper">
      <header class="paper-head">
        <div class="kicker">${paper.value.series ? esc(paper.value.series) + " · " : ""}<span class="status s-${esc(V.status || "")}">${esc(STATUS[V.status] || V.status || "")}</span> · version ${V.version} · ${esc((V.createdAt || "").slice(0, 10))}</div>
        <h1>${inlineMd(V.title)}</h1>
        <div class="byline">${authorsHtml}</div>
        ${V.statusNote ? `<p class="status-note">${inlineMd(V.statusNote)}</p>` : ""}
        ${V.changes && typeof V.changes === "string" ? `<p class="changes small"><b>Changed since ${/-v(\d+)$/.test(V.previous?.uri || "") ? `<a href="/${esc(handle)}/${esc(rkey)}/v${V.previous.uri.match(/-v(\d+)$/)[1]}/">v${V.previous.uri.match(/-v(\d+)$/)[1]}</a>` : "the last version"}.</b> ${inlineMd(V.changes)}</p>` : ""}
        ${get}
        <p class="review-count small" id="review-count"></p>
        <p class="print-only">${esc(url)} · ${esc(v.uri)} · cid ${esc(v.cid)}${doc !== entry ? ` · ${esc(doc.title || doc.path)}` : ""}</p>
        ${o.pinned === false ? `<div class="notice">This version's record has changed since the paper pointed at it (CID ${esc(v.cid.slice(0, 14))}…).</div>` : ""}
        ${tabs}
      </header>
      <div class="body" id="body">${body}</div>
      <section class="reviews" id="reviews"></section>
      ${reviewHowHtml(v, o.templateHref)}
    </article>
    <aside class="meta">
      <div class="meta-block"><h4>Versions</h4><div class="versions">${versionsHtml}</div></div>
      ${paper.value.thumbnail ? "" : `<div class="meta-block" id="titlecard"><h4>Title card</h4><p class="small">This paper has no <code>thumbnail</code>, so a link to it shows no picture. A figure that shows the result is best; if there is none, <button type="button" class="linkish" data-titlecard>draw a card from the title</button>. <a href="/spec/#title-card">How to attach one</a>.</p></div>`}
      <div class="meta-block"><h4>Record</h4><div class="mono small break">${esc(v.uri)}</div><div class="mono small break" title="content address of this version">cid ${esc(v.cid)}</div><div class="small">${o.provenance}</div><div class="small" id="verified"></div><div class="small">${o.recordLinks}</div></div>
      ${links}${code}
      <div class="meta-block"><h4>Licence</h4>${V.license ? `<a href="${esc(V.license.url || "https://spdx.org/licenses/" + V.license.id)}" target="_blank" rel="noopener">${esc(V.license.id)}</a>` : `<span class="muted">none stated</span>`}</div>
      ${filesHtml}
      <div class="meta-block"><h4>Cite</h4><pre class="cite-box">${esc(bib)}</pre></div>
    </aside>
  </div>`;
}

/* the TOC entries a paper page lists */
export const tocOf = (out) => out.toc.filter((t) => t.level >= 2 && t.level <= 3 && !t.classes.includes("unlisted"));

/* a link inside a document: to another of its documents, to a file of the version, or out */
export function linkRewriter(base, V, fileHref) {
  const byPath = new Map(V.source.files.map((f) => [f.path, f]));
  const docs = readableDocs(V);
  return (u) => {
    if (u.startsWith("at://")) return "/at/" + u.slice(5);
    if (/^(https?:|mailto:|#)/.test(u)) return u;
    const [path, frag = ""] = u.split("#");
    const target = byPath.get(path) || byPath.get(path.replace(/\.html$/, ".md"));
    if (!target) return u;
    if (docs.includes(target)) return docHref(base, V, target) + (frag ? "#" + frag : "");
    return fileHref(target);
  };
}

/* ─────────── reviews ─────────── */

export const VERDICT = {
  accept: ["accept", "good"], "minor-revision": ["minor revision", "good"], "major-revision": ["major revision", "warn"], reject: ["reject", "bad"],
  reproduced: ["reproduced", "good"], "reproduced-in-part": ["reproduced in part", "warn"], "not-reproduced": ["not reproduced", "bad"], "no-verdict": ["no verdict", ""],
};
export const CHECK_STATUS = { holds: ["✓", "holds", "good"], fails: ["✗", "fails", "bad"], unclear: ["?", "unclear", "warn"], "not-checked": ["–", "not checked", ""] };
const SEVERITY = { error: "bad", major: "bad", minor: "warn", question: "", note: "" };

/* Text as a reader sees it, for finding a reviewer's quotation in it: whitespace collapsed, typographic quotes,
   dashes and invisible joiners folded, so a quote copied from the Markdown source finds its rendered text. `map[i]`
   is the index in the raw string of normalized character i. MATH stands for one formula. */
export const MATH = "";
export function normalizeWithMap(raw) {
  let s = "", map = [], space = true;
  for (let i = 0; i < raw.length; i++) {
    let c = raw[i];
    if (c === "⁠" || c === "­" || c === "​") continue;
    if (/\s/.test(c)) { if (!space) { s += " "; map.push(i); space = true; } continue; }
    c = c === "‘" || c === "’" ? "'" : c === "“" || c === "”" ? '"' : c === "–" || c === "—" || c === "−" ? "-" : c;
    s += c; map.push(i); space = false;
  }
  return { s, map };
}
/* a target's quotation, from the source's Markdown to the text a reader renders: formulas become MATH, emphasis and
   code marks drop, a link keeps its text, a citation keeps nothing (its rendering is the reader's) */
export function quoteText(q) {
  return normalizeWithMap(String(q || "")
    .replace(/\$\$[\s\S]+?\$\$|\$[^$]+\$|\\\([\s\S]+?\\\)/g, MATH)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[-?@[^\]]*\]/g, "").replace(/(\*\*|__|\*|`)/g, "")
    .replace(/--/g, "-")).s.trim();
}
/* where `target` sits in `text` (already normalized): { start, end } in it, or null. Several occurrences are
   told apart by `prefix` and `suffix`, which score by how much of each matches. */
export function locate(text, target) {
  const q = quoteText(target.exact);
  if (!q || q === MATH) return null;
  const hits = [];
  for (let i = text.indexOf(q); i >= 0; i = text.indexOf(q, i + 1)) hits.push(i);
  if (!hits.length) return null;
  const pre = quoteText(target.prefix), suf = quoteText(target.suffix);
  const score = (i) => {
    let n = 0;
    const before = text.slice(Math.max(0, i - pre.length - 1), i).trim(), after = text.slice(i + q.length, i + q.length + suf.length + 1).trim();
    for (let k = 1; k <= pre.length && before.endsWith(pre.slice(-k)); k++) n++;
    for (let k = 1; k <= suf.length && after.startsWith(suf.slice(0, k)); k++) n++;
    return n;
  };
  const best = hits.reduce((b, i) => (score(i) > score(b) ? i : b), hits[0]);
  return { start: best, end: best + q.length };
}
/* a TeX-only target: is this formula's TeX (whitespace aside) the quoted one? */
export const texMatches = (annotation, exact) => {
  const t = String(exact || "").trim().replace(/^\$\$?|\$\$?$/g, "").replace(/\s+/g, "");
  return !!t && annotation.replace(/\s+/g, "") === t;
};
export const isTexOnly = (exact) => quoteText(exact) === MATH;

/* every note a set of reviews places in the text: [{ key, n, target, review index, item }] in review order */
export function placedNotes(reviews, docPath, entry) {
  const out = [];
  reviews.forEach((r, ri) => {
    const V = r.value;
    for (const [kind, list] of [["check", V.checks || []], ["finding", V.findings || []]]) list.forEach((it, k) => {
      const t = it.target || (it.anchor ? { section: it.anchor } : null);
      if (!t || (t.file || entry) !== docPath) return;
      out.push({ key: `${ri}:${kind}:${it.id || k}`, n: out.length + 1, target: t, ri, kind, item: it });
    });
  });
  return out;
}

/* One review, whole. o: r (the record, {uri, cid, value, id: {did, handle, pds}}), i (its index on the page),
   version (the {uri, cid, value} on the page), versionHref(uri) → link to the version it reviewed, notes (from
   placedNotes, to link each to its place in the text), md (Markdown → HTML, block), inlineMd, responses (records
   answering this one, drawn below it), authorsDids (the paper's authors and repository, to label their responses) */
export function reviewHtml(o) {
  const { r, i, version, md, inlineMd } = o, V = r.value, who = V.reviewer || {};
  const repo = r.id?.handle || r.id?.did || r.uri.split("/")[2];
  const agent = who.kind === "agent";
  const [vword, vcls] = VERDICT[V.verdict] || [V.verdict, ""];
  const ofThis = V.subject?.uri === version.uri;
  const pin = ofThis ? (V.subject.cid === version.cid ? "" : ` · <span class="warn" title="the version record has changed since this review read it">of a changed record</span>`)
    : ` · <a href="${esc(o.versionHref(V.subject?.uri || ""))}">of v${esc((V.subject?.uri || "").match(/-v(\d+)$/)?.[1] || "?")}</a>`;
  const byAuthors = o.authorsDids?.has(r.uri.split("/")[2]);
  const noteLink = (kind, it, k) => {
    const n = o.notes?.find((x) => x.key === `${i}:${kind}:${it.id || k}`);
    return n ? ` <a class="anno-back" href="#anno-${n.n}" title="where this is in the text">↑${n.n}</a>` : "";
  };
  const sc = V.scope;
  const scope = sc ? `<div class="rv-scope">${sc.covered?.length ? `<span><b>Checked:</b> ${sc.covered.map(esc).join(", ")}</span>` : ""}${sc.notCovered?.length ? ` <span><b>Not checked:</b> ${sc.notCovered.map(esc).join(", ")}</span>` : ""}${sc.method ? `<div class="small">${inlineMd(sc.method)}</div>` : ""}${sc.files?.length ? `<div class="small muted">read: ${sc.files.map(esc).join(", ")}</div>` : ""}</div>` : "";
  const checks = V.checks?.length ? `<table class="rv-checks"><thead><tr><th></th><th>claim</th><th>how</th></tr></thead><tbody>${V.checks.map((c, k) => {
    const [mark, word, cls] = CHECK_STATUS[c.status] || ["·", c.status, ""];
    return `<tr id="rv-${i}-check-${esc(c.id || k)}"><td class="st ${cls}" title="${esc(word)}">${mark}</td><td>${c.id ? `<span class="mono small">${esc(c.id)}</span> ` : ""}${inlineMd(c.claim)}${noteLink("check", c, k)}</td><td class="small">${c.how ? inlineMd(c.how) : `<span class="muted">${esc(word)}</span>`}${c.finding ? ` → <a href="#rv-${i}-finding-${esc(c.finding)}">${esc(c.finding)}</a>` : ""}</td></tr>`;
  }).join("")}</tbody></table>
    <div class="small muted">${Object.entries(V.checks.reduce((a, c) => ((a[c.status] = (a[c.status] || 0) + 1), a), {})).map(([k, n]) => `${n} ${esc((CHECK_STATUS[k] || [, k])[1])}`).join(" · ")}</div>` : "";
  const findings = V.findings?.length ? `<ol class="rv-findings">${V.findings.map((f, k) => `<li id="rv-${i}-finding-${esc(f.id)}"><span class="mono small">${esc(f.id)}</span> ${f.severity ? `<span class="sev ${SEVERITY[f.severity] || ""}">${esc(f.severity)}</span>` : ""}${f.status && f.status !== "open" ? ` <span class="muted small">${esc(f.status)}</span>` : ""}${noteLink("finding", f, k)}
      <div>${md(f.text)}</div>${f.suggestion ? `<div class="suggest small">suggests ${f.target?.exact ? `<del>${inlineMd(f.target.exact)}</del> → ` : ""}<ins>${inlineMd(f.suggestion)}</ins></div>` : ""}</li>`).join("")}</ol>` : "";
  const responses = (o.responses || []).map((x) => `<div class="rv-response"><div class="kicker">${o.authorsDids?.has(x.uri.split("/")[2]) ? "the authors respond" : "response"} · <a href="/${esc(x.id?.did || x.uri.split("/")[2])}/">${esc(x.id?.handle || x.uri.split("/")[2])}</a> · ${esc(date(x.value.createdAt))}</div>${md(x.value.body)}</div>`).join("");
  return `<article class="review" id="rv-${i}">
    <div class="kicker">${esc(byAuthors && V.kind === "review" ? "the authors' own review" : V.kind)}${V.verdict ? ` · <span class="verdict ${vcls}">${esc(vword)}</span>` : ""}${pin} · ${esc(date(V.createdAt))}</div>
    <div class="rv-who"><b>${esc(who.name || repo)}</b>${agent ? `<sup class="kind">AI</sup>` : ""}${who.model ? ` <span class="mono small">${esc(who.model)}</span>` : ""}${agent ? (who.operator || who.operatorName ? ` · responsible: ${who.operator ? `<a href="/${esc(who.operator)}/">${esc(who.operatorName || who.operator)}</a>` : esc(who.operatorName)}` : ` · <span class="warn">no person named as responsible</span>`) : ""}
      <span class="small muted"> · in the repository of <a href="/${esc(r.id?.did || r.uri.split("/")[2])}/">${esc(repo)}</a></span>${who.tool ? `<div class="small muted">${esc(who.tool)}</div>` : ""}</div>
    ${scope}${checks}${findings}
    <div class="rv-body">${md(V.body || "")}</div>
    ${responses}
    <div class="small muted rv-foot">${o.recordHref ? `<a href="${esc(o.recordHref)}">the record, as JSON</a> · ` : ""}<span class="mono break">${esc(r.uri)}</span></div>
  </article>`;
}

/* the reviews section's head: how many, what they said, how many by agents */
export function reviewsSummary(reviews) {
  const verdicts = {}; let agents = 0;
  for (const r of reviews) { if (r.value.verdict) verdicts[r.value.verdict] = (verdicts[r.value.verdict] || 0) + 1; if (r.value.reviewer?.kind === "agent") agents++; }
  return `${reviews.length} review${reviews.length === 1 ? "" : "s"}${Object.keys(verdicts).length ? ": " + Object.entries(verdicts).map(([k, n]) => `${n} ${esc((VERDICT[k] || [k])[0])}`).join(", ") : ""}${agents ? ` · ${agents} by an agent` : ""}`;
}

/* a ready-to-fill review of this version: the subject pinned, every field the lexicon offers, in the order to fill */
export function reviewTemplate(v) {
  const V = v.value;
  return {
    $type: `${NS}.review`,
    subject: { uri: v.uri, cid: v.cid },
    paper: V.paper,
    kind: "review",
    verdict: "minor-revision",
    reviewer: { name: "", kind: "agent", model: "", tool: "", operator: "did:plc:…", operatorName: "" },
    scope: { covered: ["math", "prose"], notCovered: ["rerun"], files: [V.source.entry], method: "" },
    checks: [{ id: "C01", claim: "", status: "holds", how: "", target: { file: V.source.entry, exact: "", prefix: "", suffix: "" } }],
    findings: [{ id: "F01", severity: "minor", text: "", target: { file: V.source.entry, exact: "", prefix: "", suffix: "" }, suggestion: "" }],
    body: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}
/* how to review: shown under every paper, with or without JavaScript */
export function reviewHowHtml(v, templateHref) {
  return `<section class="review-how" id="review-how"><h2 class="rule">Review this version</h2>
    <p>A review here is a <code>${NS}.review</code> record in <em>your own</em> repository, pinned to this version by its
    URI and CID. It says what you checked (each claim: holds, fails, unclear, not checked), who checked it (a person, or an
    agent with its model and the person responsible), and it can point at the exact words each note is about, so it shows
    up in the text above. Write it with <code>com.atproto.repo.createRecord</code>; it appears on this page by itself,
    found by backlink, usually within a minute. Fields: <a href="/spec/#reviews">the spec</a>.</p>
    <details><summary>The template for this version${templateHref ? ` (also <a href="${esc(templateHref)}">as a file</a>)` : ""}</summary>
    <pre class="cite-box">${esc(JSON.stringify(reviewTemplate(v), null, 2))}</pre></details>
  </section>`;
}

/* ─────────── a list as a journal ─────────── */
export function listHtml(o) {
  const { list, members, reviewed, authored, inlineMd } = o;
  const verdictChips = (rs) => rs.map((r) => { const [w, c] = VERDICT[r.value.verdict] || [r.value.kind, ""]; return `<span class="verdict ${c}" title="${esc(r.value.reviewer?.name || r.by)}">${esc(r.by)}: ${esc(w)}</span>`; }).join(" ");
  const row = (x) => `<div class="list-row">${card(x.paper, x.handle, inlineMd)}${x.reviews?.length ? `<div class="list-verdicts">${verdictChips(x.reviews)}</div>` : ""}</div>`;
  return `<p class="crumbs"><a href="/">rxiv</a> / list</p>
    <h1 class="author">${esc(list.name || "a list")}</h1>
    <p class="muted">a Bluesky list by <a href="/${esc(list.creator?.handle || list.creator?.did || "")}/">${esc(list.creator?.handle || list.creator?.did || "")}</a> · ${members.length} member${members.length === 1 ? "" : "s"} · <a href="${esc(o.bskyUrl)}" target="_blank" rel="noopener">on Bluesky</a></p>
    ${list.description ? `<p>${esc(list.description)}</p>` : ""}
    <p class="small muted">A list read as a journal: the papers its members reviewed, with what they said, then the papers they wrote. Whoever curates the list is the editor; editing it in Bluesky edits this page.</p>
    <section><h2 class="rule">Reviewed by members</h2><div class="cards list-cards">${reviewed.map(row).join("") || `<p class="muted">No member has reviewed a paper yet.</p>`}</div></section>
    <section><h2 class="rule">By members</h2><div class="cards list-cards">${authored.map(row).join("") || `<p class="muted">No member has published a paper yet.</p>`}</div></section>
    <details class="small muted"><summary>members</summary>${members.map((m) => `<a href="/${esc(m.handle || m.did)}/">${esc(m.handle || m.did)}</a>`).join(" · ")}</details>`;
}

const date = (s) => (s || "").slice(0, 10);

export { render, esc, plain };
