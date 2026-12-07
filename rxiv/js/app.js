/* app.js: rxiv's pages. One shell (index.html) serves every path; this reads the path and draws.

     /                               the papers, and the box to open anyone's
     /<handle|did>                   an author's papers (their com.minomobi.rxiv.paper records)
     /<handle|did>/<paper>           the paper's latest version
     /<handle|did>/<paper>/v<n>      one version
       ?doc=<path>                   another of its documents (a supplement, a review file)
     /at/<did>/<collection>/<rkey>   any rxiv record by its at-uri

   Everything is rendered here from the records: the source by pandoc.js, math by Temml (to MathML), citations by
   cite.js. Nothing the source says is trusted as HTML. */

import temml from "../vendor/temml/temml.mjs";
import { render, esc, plain } from "./pandoc.js";
import { makeCiter, normalize } from "./cite.js";
import { latexToMarkdown, parseBib } from "./latex.js";
import { NS, identify, getRecord, listRecords, getBlob, backlinks, mirrorIndex, mirrorDir, parseUri } from "./net.js";

const $ = (s, el = document) => el.querySelector(s);
const main = $("#main");
const te = new TextDecoder();
const SITE = "rxiv";

const math = (tex, display) => {
  try { return temml.renderToString(tex, { displayMode: display, throwOnError: false, annotate: true }); }
  catch { return `<code class="math-error">${esc(tex)}</code>`; }
};
const inlineMd = (s) => render(s, { math }).html.replace(/^<p>([\s\S]*)<\/p>\n?$/, "$1");
const fmtBytes = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} kB` : `${(n / 1048576).toFixed(1)} MB`);
const STATUS = { draft: "draft", preprint: "preprint", audited: "audited", submitted: "submitted", published: "published", withdrawn: "withdrawn" };
const ROLE = { document: "paper", supplement: "supplement", figure: "figure", bibliography: "bibliography", data: "data", rendering: "authors' rendering", review: "review", style: "style", other: "file" };

function setTitle(t) { document.title = t ? `${t} · ${SITE}` : `${SITE} · open papers on the AT Protocol`; }
function fail(e) {
  main.innerHTML = `<div class="notice error"><b>Could not load this.</b> ${esc(e.message || String(e))}</div><p><a href="/">← all papers</a></p>`;
  console.error(e);
}

/* ─────────── routing ─────────── */
function route() {
  const parts = location.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  window.scrollTo(0, 0);
  if (!parts.length) return home().catch(fail);
  if (parts[0] === "at" && parts.length >= 4) {
    const [, did, col, rkey] = parts;
    if (col === `${NS}.version`) return versionByUri(`at://${did}/${col}/${rkey}`).catch(fail);
    if (col === `${NS}.paper`) return paperView(did, rkey).catch(fail);
    return fail(new Error(`rxiv shows ${NS}.* records; this is ${col}`));
  }
  if (parts.length === 1) return author(parts[0]).catch(fail);
  const v = parts[2] && /^v(\d+)$/.exec(parts[2]);
  return paperView(parts[0], parts[1], v ? +v[1] : null).catch(fail);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute("download")) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.pathname.startsWith("/spec") || u.pathname.startsWith("/mirror") || u.pathname.startsWith("/lexicons")) return;
  if (u.pathname === location.pathname && u.search === location.search && u.hash) return; // an anchor in this page
  e.preventDefault();
  history.pushState(null, "", u.pathname + u.search + u.hash);
  route().then?.(() => { if (u.hash) document.getElementById(decodeURIComponent(u.hash.slice(1)))?.scrollIntoView(); });
});
window.addEventListener("popstate", route);

function openBox() {
  return `<form class="open" id="open"><input name="q" placeholder="a handle, a DID, or an at:// link to a paper" autocomplete="off" spellcheck="false"><button>open</button></form>`;
}
function wireOpenBox() {
  $("#open")?.addEventListener("submit", (e) => {
    e.preventDefault();
    let q = new FormData(e.target).get("q").trim();
    if (!q) return;
    q = q.replace(/^https?:\/\/[^/]+\//, "");
    const at = q.match(/^at:\/\/([^/]+)\/([^/]+)\/([^/]+)$/);
    const to = at ? (at[2] === `${NS}.paper` ? `/${at[1]}/${at[3]}` : `/at/${at[1]}/${at[2]}/${at[3]}`) : `/${q.replace(/^@/, "")}`;
    history.pushState(null, "", to); route();
  });
}

/* ─────────── home ─────────── */
function card(rec, handle) {
  const p = rec.value, rkey = parseUri(rec.uri).rkey, did = parseUri(rec.uri).repo;
  const thumb = p.thumbnail ? `<div class="thumb" data-did="${esc(did)}" data-cid="${esc(p.thumbnail.ref.$link)}"></div>` : `<div class="thumb none"></div>`;
  return `<a class="card" href="/${esc(handle || did)}/${esc(rkey)}">${thumb}<div class="card-body">
    <div class="kicker">${p.series ? esc(p.series) + " · " : ""}<span class="status s-${esc(p.status || "")}">${esc(STATUS[p.status] || p.status || "")}</span>${rec.from === "mirror" ? ` <span class="badge mirror" title="Not yet published to the author's repository: the mirror of what will be">mirror</span>` : ""}</div>
    <h3>${inlineMd(p.title)}</h3>
    <div class="byline">${(p.authors || []).map((a) => esc(a.name)).join(" · ")}</div>
    ${p.summary ? `<p>${esc(p.summary)}</p>` : ""}</div></a>`;
}
async function hydrateThumbs() {
  for (const el of document.querySelectorAll(".thumb[data-cid]")) {
    getBlob(el.dataset.did, el.dataset.cid).then(({ bytes }) => {
      el.style.backgroundImage = `url(${URL.createObjectURL(new Blob([bytes]))})`;
    }).catch(() => el.classList.add("none"));
  }
}

async function home() {
  setTitle("");
  main.innerHTML = `<section class="hero">
    <h1>Papers as records in their authors' own repositories.</h1>
    <p>A paper here is not a PDF on someone's server. It is the source, as its authors wrote it, with every figure and
    data file it reads, stored as a <a href="/spec">com.minomobi.rxiv</a> record in the authors' own AT Protocol repository.
    Anyone can read it, mirror it, check it byte for byte against its content address, review it from their own repository,
    or build a better reader. This site is one reader. It holds nothing; it renders what the network serves.</p>
    ${openBox()}
  </section>
  <section><h2 class="rule">Papers</h2><div class="cards" id="cards"><p class="muted">loading…</p></div></section>
  <section class="how"><h2 class="rule">Put your own here</h2>
    <ol><li>Write the paper as Pandoc Markdown (or LaTeX): TeX math, <code>[@key]</code> citations, figures as files beside it.</li>
    <li>Upload each figure and large file as a blob and write one <code>com.minomobi.rxiv.version</code> record listing them, then a <code>com.minomobi.rxiv.paper</code> record pointing at it. <a href="/spec">The spec</a> has the schema and a worked example.</li>
    <li>Open <code>rxiv.mino.mobi/&lt;your handle&gt;</code>. There is no sign-up and no submission: if your repository has the records, this page shows them.</li></ol>
  </section>`;
  wireOpenBox();
  const idx = await mirrorIndex();
  const { id, records } = await listRecords(idx.repo || idx.handle, `${NS}.paper`);
  const order = new Map(idx.papers.map((p, i) => [p.rkey, i]));
  records.sort((a, b) => (order.get(parseUri(a.uri).rkey) ?? 99) - (order.get(parseUri(b.uri).rkey) ?? 99));
  $("#cards").innerHTML = records.map((r) => card(r, id.handle)).join("") || `<p class="muted">No papers yet.</p>`;
  hydrateThumbs();
}

/* ─────────── an author ─────────── */
async function author(actor) {
  main.innerHTML = `<p class="muted">resolving ${esc(actor)}…</p>`;
  const { id, records } = await listRecords(actor, `${NS}.paper`);
  setTitle(id.handle || id.did);
  records.sort((a, b) => (b.value.updatedAt || "").localeCompare(a.value.updatedAt || ""));
  main.innerHTML = `<p class="crumbs"><a href="/">rxiv</a> / ${esc(id.handle || id.did)}</p>
    <h1 class="author">${esc(id.handle || id.did)}</h1><p class="muted mono">${esc(id.did)}${id.pds ? ` · ${esc(new URL(id.pds).host)}` : ""}</p>
    <div class="cards">${records.map((r) => card(r, id.handle)).join("") || `<p class="muted">This repository has no ${NS}.paper records.</p>`}</div>`;
  hydrateThumbs();
}

/* ─────────── a paper ─────────── */
async function versionByUri(uri) {
  const { repo, rkey } = parseUri(uri);
  const v = await getRecord(repo, `${NS}.version`, rkey);
  const p = parseUri(v.value.paper);
  return paperView(p.repo, p.rkey, v.value.version, v);
}

async function paperView(actor, rkey, n = null, versionRec = null) {
  main.innerHTML = `<p class="muted">loading ${esc(actor)}/${esc(rkey)}…</p>`;
  const paper = await getRecord(actor, `${NS}.paper`, rkey);
  const id = paper.id;
  const refs = paper.value.versions?.length ? paper.value.versions : [paper.value.latest];
  const ref = n ? refs.find((r) => r.uri.endsWith(`-v${n}`)) || refs[n - 1] : paper.value.latest;
  if (!ref) throw new Error(`${rkey} has no version ${n}`);
  const v = versionRec || (await getRecord(id.did, `${NS}.version`, parseUri(ref.uri).rkey));
  const pinned = v.cid === ref.cid;
  const V = v.value, files = V.source.files, byPath = new Map(files.map((f) => [f.path, f]));
  const handle = id.handle || id.did;
  const base = `/${handle}/${rkey}/v${V.version}`;
  const docPath = new URLSearchParams(location.search).get("doc") || V.source.entry;
  const doc = byPath.get(docPath);
  if (!doc) throw new Error(`this version has no file ${docPath}`);
  setTitle(plain(V.title));

  // the documents a reader can open: the entry, supplements, attached reviews
  const docs = files.filter((f) => f.path === V.source.entry || ["supplement", "review"].includes(f.role) && /markdown|x-tex|html/.test(f.mimeType));
  const verified = { ok: 0, total: 0 };
  const text = async (f) => {
    if (f.text !== undefined) return f.text;
    verified.total++;
    const { bytes } = await getBlob(id.did, f.blob.ref.$link);
    verified.ok++;
    return te.decode(bytes);
  };
  const objectUrl = async (f) => {
    if (f.text !== undefined) return URL.createObjectURL(new Blob([f.text], { type: f.mimeType }));
    verified.total++;
    const { bytes } = await getBlob(id.did, f.blob.ref.$link);
    verified.ok++;
    return URL.createObjectURL(new Blob([bytes], { type: f.mimeType }));
  };

  main.innerHTML = `<p class="muted">loading the source (${files.length} files)…</p>`;
  const latex = V.source.format === "latex" || /\.tex$/.test(doc.path);
  const bibOf = async (f) => (/\.bib$/.test(f.path) ? parseBib(await text(f)) : normalize(JSON.parse(await text(f))));
  let src = await text(doc), refList = [];
  if (latex) {
    // LaTeX is converted to the Markdown below, so it gets the same citations, figures and math. \input reads
    // other .tex files of the version, and a .bbl stands in for a missing .bib, so fetch those first.
    const texts = new Map(await Promise.all(files.filter((f) => /\.(tex|bbl)$/.test(f.path)).map(async (f) => [f.path, await text(f)])));
    const conv = latexToMarkdown(src, { read: (p) => texts.get(p) ?? null, exists: (p) => byPath.has(p), bbl: doc.path.replace(/\.tex$/, ".bbl") });
    src = conv.md;
    const bibPaths = [V.source.bibliography, ...conv.bibFiles].filter((p, k, a) => p && byPath.has(p) && a.indexOf(p) === k);
    refList = [...(await Promise.all(bibPaths.map((p) => bibOf(byPath.get(p))))).flat(), ...conv.bibitems];
    if (Object.keys(conv.unknown).length) console.info("rxiv: LaTeX this reader passed over:", conv.unknown);
  } else if (V.source.bibliography && byPath.get(V.source.bibliography)) refList = await bibOf(byPath.get(V.source.bibliography));
  const style = V.source.citationStyle || (latex && !refList.some((r) => r.csl) ? "numeric" : "author-year");
  const citer = makeCiter(refList, style, inlineMd);

  // figures: fetch every image the document names, by path, before rendering
  const imgPaths = new Set();
  render(src, { src: (p) => (imgPaths.add(p), p) }); // a first pass only to learn which images the document draws
  const urls = new Map();
  await Promise.all([...imgPaths].filter((p) => byPath.has(p)).map(async (p) => urls.set(p, await objectUrl(byPath.get(p)).catch(() => ""))));

  const href = (u) => {
    if (/^(https?:|mailto:|#)/.test(u) || u.startsWith("at://")) return u.startsWith("at://") ? "/at/" + u.slice(5) : u;
    const [path, frag = ""] = u.split("#");
    const target = byPath.get(path) || byPath.get(path.replace(/\.html$/, ".md"));
    if (!target) return u;
    if (docs.includes(target)) return `${base}${target.path === V.source.entry ? "" : "?doc=" + encodeURIComponent(target.path)}${frag ? "#" + frag : ""}`;
    return `${base}?file=${encodeURIComponent(target.path)}`;
  };
  const out = render(src, {
    math, href, src: (p) => urls.get(p) || p,
    isKey: citer.isKey, cite: citer.cite, bibliography: style === "label" ? () => citer.bibliography(refList.map((r) => r.id)) : citer.bibliography,
  });

  // the page
  const authorsHtml = V.authors.map((a) => `<span class="author-name${a.kind === "agent" ? " agent" : ""}" title="${esc([a.contribution, a.roles?.join(", ")].filter(Boolean).join("\n"))}">${a.did ? `<a href="/${esc(a.did)}">${esc(a.name)}</a>` : esc(a.name)}${a.kind === "agent" ? `<sup class="kind">AI</sup>` : ""}</span>`).join('<span class="sep"> · </span>');
  const versionsHtml = refs.map((r, i) => {
    const k = (r.uri.match(/-v(\d+)$/) || [, i + 1])[1];
    return `<a class="${+k === V.version ? "on" : ""}" href="/${esc(handle)}/${esc(rkey)}/v${k}">v${k}</a>`;
  }).join(" ");
  const tabs = docs.length > 1 ? `<nav class="tabs">${docs.map((d) => `<a class="${d === doc ? "on" : ""}" href="${base}${d.path === V.source.entry ? "" : "?doc=" + encodeURIComponent(d.path)}">${esc(d.path === V.source.entry ? "Paper" : d.title || d.path)}</a>`).join("")}</nav>` : "";
  const toc = out.toc.filter((t) => t.level >= 2 && t.level <= 3 && !t.classes.includes("unlisted"));
  const fromNote = v.from === "network"
    ? `<span class="ok">from the author's repository</span>${v.mirrorCid ? (v.mirrorCid === v.cid ? ` · <span class="ok">identical to the mirror</span>` : ` · <span class="warn">differs from the mirror</span>`) : ""}`
    : `<span class="warn">mirror: not yet in the author's repository</span>`;
  const code = V.code ? `<div class="meta-block"><h4>Code</h4><a href="${esc(V.code.commit && /github\.com/.test(V.code.repo) ? `${V.code.repo}/tree/${V.code.commit}/${V.code.path || ""}` : V.code.repo)}" target="_blank" rel="noopener">${esc(V.code.repo.replace(/^https?:\/\//, ""))}${V.code.path ? "/" + esc(V.code.path) : ""}</a>${V.code.commit ? `<div class="mono small">@ ${esc(V.code.commit.slice(0, 12))}</div>` : ""}${V.code.reproduce ? `<div class="small">rebuild: <code>${esc(V.code.reproduce)}</code></div>` : ""}</div>` : "";
  const links = V.links?.length ? `<div class="meta-block"><h4>Live</h4>${V.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener" class="ext">${esc(l.title || l.url)}</a>`).join("")}</div>` : "";
  const filesHtml = `<div class="meta-block"><h4>Files <span class="muted">(${files.length})</span></h4><ul class="files">${files.map((f) => `<li><a href="${base}?file=${encodeURIComponent(f.path)}" data-file="${esc(f.path)}">${esc(f.path)}</a> <span class="muted">${esc(ROLE[f.role] || f.role || "")}, ${fmtBytes(f.size ?? (f.blob?.size || 0))}${f.text !== undefined ? ", inline" : ""}</span></li>`).join("")}</ul></div>`;
  const bib = `@misc{${rkey.replace(/[^\w]/g, "")}${V.version > 1 ? "v" + V.version : ""},\n  title  = {${plain(V.title)}},\n  author = {${V.authors.map((a) => a.name).join(" and ")}},\n  year   = {${(V.createdAt || "").slice(0, 4)}},\n  note   = {rxiv version ${V.version}, ${v.uri}},\n  url    = {https://rxiv.mino.mobi/${handle}/${rkey}/v${V.version}}\n}`;

  main.innerHTML = `<p class="crumbs"><a href="/">rxiv</a> / <a href="/${esc(handle)}">${esc(handle)}</a> / ${esc(rkey)} / v${V.version}</p>
  <div class="paper-grid">
    <aside class="toc">${toc.length ? `<h4>Contents</h4>${toc.map((t) => `<a class="l${t.level}" href="#${esc(t.id)}">${esc(t.text)}</a>`).join("")}` : ""}</aside>
    <article class="paper">
      <header class="paper-head">
        <div class="kicker">${paper.value.series ? esc(paper.value.series) + " · " : ""}<span class="status s-${esc(V.status || "")}">${esc(STATUS[V.status] || V.status || "")}</span> · version ${V.version} · ${esc((V.createdAt || "").slice(0, 10))}</div>
        <h1>${inlineMd(V.title)}</h1>
        <div class="byline">${authorsHtml}</div>
        ${V.statusNote ? `<p class="status-note">${inlineMd(V.statusNote)}</p>` : ""}
        ${!pinned ? `<div class="notice">This version's record has changed since the paper pointed at it (CID ${esc(v.cid.slice(0, 14))}… against ${esc(ref.cid.slice(0, 14))}…).</div>` : ""}
        ${tabs}
      </header>
      <div class="body" id="body">${out.html}</div>
      <section class="reviews" id="reviews"></section>
    </article>
    <aside class="meta">
      <div class="meta-block"><h4>Versions</h4><div class="versions">${versionsHtml}</div></div>
      <div class="meta-block"><h4>Record</h4><div class="mono small break">${esc(v.uri)}</div><div class="mono small break" title="content address of this version">cid ${esc(v.cid)}</div><div class="small">${fromNote}</div><div class="small" id="verified"></div><a class="small" href="/mirror/${esc(mirrorDir(id.did))}/${NS}.version/${esc(parseUri(v.uri).rkey)}.json" target="_blank">${v.from === "mirror" ? "the record, as JSON" : ""}</a>${v.from === "network" && id.pds ? `<a class="small" target="_blank" rel="noopener" href="${esc(id.pds)}/xrpc/com.atproto.repo.getRecord?repo=${esc(id.did)}&collection=${NS}.version&rkey=${esc(parseUri(v.uri).rkey)}">the record, as JSON</a>` : ""}</div>
      ${links}${code}
      <div class="meta-block"><h4>Licence</h4>${V.license ? `<a href="${esc(V.license.url || "https://spdx.org/licenses/" + V.license.id)}" target="_blank" rel="noopener">${esc(V.license.id)}</a>` : `<span class="muted">none stated</span>`}</div>
      ${filesHtml}
      <div class="meta-block"><h4>Cite</h4><pre class="cite-box">${esc(bib)}</pre></div>
    </aside>
  </div>`;

  // drop the source's own title block: the header above draws it from the record
  const body = $("#body");
  const h1 = body.querySelector("h1");
  if (h1 && plain(h1.textContent) === plain(V.title.replace(/\$/g, ""))) h1.remove();
  else if (h1 && h1 === body.firstElementChild) h1.remove();
  body.querySelectorAll(".p-authors, .p-affils").forEach((e) => e.remove());
  // the source's own status line, already shown under the byline as statusNote: once is enough
  if (V.statusNote) { const norm = (t) => t.replace(/\s+/g, " ").trim(); const note = norm($(".status-note")?.textContent || "");
    for (const p of [...body.children].slice(0, 4)) if (p.tagName === "P" && norm(p.textContent) === note) { p.remove(); break; } }

  // figures a browser cannot draw in an <img>: a PDF is drawn with pdf.js (loaded only for a paper that has one,
  // eval off), and EPS becomes a link to the file
  const byUrl = new Map([...urls].map(([p, u]) => [u, byPath.get(p)]));
  const odd = [...body.querySelectorAll("img")].map((img) => [img, byUrl.get(img.getAttribute("src"))]).filter(([, f]) => f && /pdf|postscript/.test(f.mimeType + f.path.slice(-4)));
  if (odd.length) drawOddFigures(odd).catch((e) => console.warn("rxiv: a PDF figure did not draw:", e));

  // file links open the file (a blob, checked against its CID)
  main.querySelectorAll(`a[href*="?file="]`).forEach((a) => a.addEventListener("click", async (e) => {
    e.preventDefault(); e.stopPropagation();
    const f = byPath.get(new URL(a.href).searchParams.get("file"));
    if (!f) return;
    const u = await objectUrl(f);
    const w = document.createElement("a"); w.href = u; w.target = "_blank"; w.rel = "noopener";
    if (!/pdf|image|text|json|csv/.test(f.mimeType)) w.download = f.path.split("/").pop();
    w.click();
  }, true));
  const showVerified = () => { $("#verified").innerHTML = verified.total ? `<span class="ok">✓ ${verified.ok} of ${verified.total} blobs hashed to their CIDs</span>` : ""; };
  showVerified();

  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();

  // reviews written in other repositories, found by backlink; and review files the authors attached
  const found = await backlinks(v.uri, `${NS}.review`, ".subject.uri");
  const attached = files.filter((f) => f.role === "review");
  const reviews = await Promise.all(found.map((l) => getRecord(l.did, l.collection, l.rkey).catch(() => null)));
  const rv = reviews.filter(Boolean);
  if (rv.length || attached.length) {
    $("#reviews").innerHTML = `<h2>Reviews</h2>${rv.map((r) => `<div class="review"><div class="kicker">${esc(r.value.kind)}${r.value.verdict ? " · " + esc(r.value.verdict) : ""} · <a href="/${esc(r.id.did)}">${esc(r.value.reviewer?.name || r.id.handle || r.id.did)}</a> · ${esc((r.value.createdAt || "").slice(0, 10))}${r.value.subject.cid !== v.cid ? ` · <span class="warn">of another revision</span>` : ""}</div>${render(r.value.body, { math }).html}</div>`).join("")}
      ${attached.length ? `<p class="muted">Attached by the authors: ${attached.map((f) => `<a href="${base}?doc=${encodeURIComponent(f.path)}">${esc(f.title || f.path)}</a>`).join(", ")}. Reviews written as <code>${NS}.review</code> records in a reviewer's own repository appear here by themselves.</p>` : ""}`;
  }
  showVerified();
}

route();

async function drawOddFigures(list) {
  let pdfjs = null;
  for (const [img, f] of list) {
    if (!/pdf/.test(f.mimeType) && !/\.pdf$/i.test(f.path)) {
      const a = document.createElement("a"); a.href = img.src; a.download = f.path.split("/").pop(); a.className = "odd-figure";
      a.textContent = `${f.path}: a PostScript figure, which a browser cannot draw. Download it.`;
      img.replaceWith(a); continue;
    }
    if (!pdfjs) { pdfjs = await import("../vendor/pdfjs/pdf.min.mjs"); pdfjs.GlobalWorkerOptions.workerSrc = new URL("../vendor/pdfjs/pdf.worker.min.mjs", import.meta.url).href; }
    const data = new Uint8Array(await (await fetch(img.src)).arrayBuffer());
    const doc = await pdfjs.getDocument({ data, isEvalSupported: false, enableXfa: false }).promise;
    const page = await doc.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const width = Math.min(2400, Math.max(320, (img.parentElement?.clientWidth || 700) * (devicePixelRatio || 1)));
    const vp = page.getViewport({ scale: width / base.width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
    canvas.className = "pdf-figure"; canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", img.alt || f.path);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
    img.replaceWith(canvas);
    doc.destroy();
  }
}
