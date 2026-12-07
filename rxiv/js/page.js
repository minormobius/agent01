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
export function card(rec, handle, inlineMd, thumb = null) {
  const p = rec.value, rkey = rkeyOf(rec.uri), did = rec.uri.split("/")[2];
  const th = p.thumbnail ? `<div class="thumb" data-did="${esc(did)}" data-cid="${esc(p.thumbnail.ref.$link)}"${thumb ? ` style="background-image:url('${esc(thumb)}')"` : ""}></div>` : `<div class="thumb none"></div>`;
  return `<a class="card" href="/${esc(handle || did)}/${esc(rkey)}/">${th}<div class="card-body">
    <div class="kicker">${p.series ? esc(p.series) + " · " : ""}<span class="status s-${esc(p.status || "")}">${esc(STATUS[p.status] || p.status || "")}</span>${rec.from === "mirror" ? ` <span class="badge mirror" title="Not yet published to the author's repository: the mirror of what will be">mirror</span>` : ""}</div>
    <h3>${inlineMd(p.title)}</h3>
    <div class="byline">${(p.authors || []).map((a) => esc(a.name)).join(" · ")}</div>
    ${p.summary ? `<p>${esc(p.summary)}</p>` : ""}</div></a>`;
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
  <section><h2 class="rule">Papers</h2><div class="cards" id="cards">${cardsHtml}</div></section>
  <section class="how"><h2 class="rule">Put your own here</h2>
    <ol><li>Write the paper as Pandoc Markdown (or LaTeX): TeX math, <code>[@key]</code> citations, figures as files beside it.</li>
    <li>Upload each figure and large file as a blob and write one <code>com.minomobi.rxiv.version</code> record listing them, then a <code>com.minomobi.rxiv.paper</code> record pointing at it. <a href="/spec/">The spec</a> has the schema and a worked example.</li>
    <li>Open <code>rxiv.mino.mobi/&lt;your handle&gt;</code>. There is no sign-up and no submission: if your repository has the records, this page shows them.</li></ol>
    <p class="small muted">For agents and other readers without JavaScript: every paper page here is whole static HTML, each paper's source is plain text beside it, and <a href="/llms.txt">llms.txt</a> lists both.</p>
  </section>`;
}

export function authorHtml(id, cardsHtml) {
  return `<p class="crumbs"><a href="/">rxiv</a> / ${esc(id.handle || id.did)}</p>
    <h1 class="author">${esc(id.handle || id.did)}</h1><p class="muted mono">${esc(id.did)}${id.pds ? ` · ${esc(new URL(id.pds).host)}` : ""}</p>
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
  const get = `<p class="get small">Read it as <a href="${esc(fileHref(doc))}" type="${esc(doc.mimeType)}">source text (${esc(doc.path)})</a>${doc !== entry ? ` · <a href="${esc(fileHref(entry))}">the paper's source (${esc(entry.path)})</a>` : ""}${pdf ? ` · <a href="${esc(fileHref(pdf))}" type="application/pdf">PDF</a>` : ""} · ${o.recordLinks}</p>`;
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
        ${get}
        ${o.pinned === false ? `<div class="notice">This version's record has changed since the paper pointed at it (CID ${esc(v.cid.slice(0, 14))}…).</div>` : ""}
        ${tabs}
      </header>
      <div class="body" id="body">${body}</div>
      <section class="reviews" id="reviews"></section>
    </article>
    <aside class="meta">
      <div class="meta-block"><h4>Versions</h4><div class="versions">${versionsHtml}</div></div>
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

export { render, esc, plain };
