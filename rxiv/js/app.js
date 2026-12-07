/* app.js: rxiv's pages. One shell (index.html) serves every path; this reads the path and draws.

     /                               the papers, and the box to open anyone's
     /<handle|did>                   an author's papers (their com.minomobi.rxiv.paper records)
     /<handle|did>/<paper>           the paper's latest version
     /<handle|did>/<paper>/v<n>      one version
       /doc/<path>                   another of its documents (a supplement, a review file); ?doc=<path> also works
     /at/<did>/<collection>/<rkey>   any rxiv record by its at-uri

   Everything is rendered here from the records: the source by pandoc.js, math by Temml (to MathML), citations by
   cite.js, into the markup page.js draws (the same markup tools/prerender.mjs bakes into static pages for readers
   without JavaScript; on those pages this takes over and redraws from the network). Nothing the source says is
   trusted as HTML. */

import temml from "../vendor/temml/temml.mjs";
import { render, esc, plain } from "./pandoc.js";
import { card, homeHtml, authorHtml, paperHtml, cleanBody, tocOf, linkRewriter, readableDocs, getRecordUrl } from "./page.js";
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

/* A prerendered page carries its content in #main for readers without JavaScript. While this redraws it from the
   network, that content stays up instead of a "loading" line; anything else (another route) shows progress. */
const norm = (p) => p.replace(/\/+$/, "") || "/";
const busy = (html) => { if (main.dataset.prerendered && norm(main.dataset.prerendered) === norm(location.pathname)) return; main.innerHTML = html; };
const draw = (html) => { delete main.dataset.prerendered; main.innerHTML = html; };

function setTitle(t) { document.title = t ? `${t} · ${SITE}` : `${SITE} · open papers on the AT Protocol`; }
function fail(e) {
  delete main.dataset.prerendered;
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
  // /<actor>/<slug>/v<n>/doc/<path>: another document of the version, as a path (the prerendered pages use it)
  const doc = v && parts[3] === "doc" ? parts.slice(4).join("/") : null;
  return paperView(parts[0], parts[1], v ? +v[1] : null, null, doc).catch(fail);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute("download")) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || /\/source\/|\.(txt|xml|md|tex|bib|json)$/.test(u.pathname) || u.pathname.startsWith("/spec") || u.pathname.startsWith("/mirror") || u.pathname.startsWith("/lexicons")) return;
  if (u.pathname === location.pathname && u.search === location.search && u.hash) return; // an anchor in this page
  e.preventDefault();
  history.pushState(null, "", u.pathname + u.search + u.hash);
  route().then?.(() => { if (u.hash) document.getElementById(decodeURIComponent(u.hash.slice(1)))?.scrollIntoView(); });
});
window.addEventListener("popstate", route);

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
async function hydrateThumbs() {
  for (const el of document.querySelectorAll(".thumb[data-cid]")) {
    getBlob(el.dataset.did, el.dataset.cid).then(({ bytes }) => {
      el.style.backgroundImage = `url(${URL.createObjectURL(new Blob([bytes]))})`;
    }).catch(() => el.classList.add("none"));
  }
}

async function home() {
  setTitle("");
  busy(homeHtml(`<p class="muted">loading…</p>`)); // a prerendered front page keeps its cards until these arrive
  wireOpenBox();
  const idx = await mirrorIndex();
  const { id, records } = await listRecords(idx.repo || idx.handle, `${NS}.paper`);
  const order = new Map(idx.papers.map((p, i) => [p.rkey, i]));
  records.sort((a, b) => (order.get(parseUri(a.uri).rkey) ?? 99) - (order.get(parseUri(b.uri).rkey) ?? 99));
  $("#cards").innerHTML = records.map((r) => card(r, id.handle, inlineMd)).join("") || `<p class="muted">No papers yet.</p>`;
  delete main.dataset.prerendered;
  hydrateThumbs();
}

/* ─────────── an author ─────────── */
async function author(actor) {
  busy(`<p class="muted">resolving ${esc(actor)}…</p>`);
  const { id, records } = await listRecords(actor, `${NS}.paper`);
  setTitle(id.handle || id.did);
  records.sort((a, b) => (b.value.updatedAt || "").localeCompare(a.value.updatedAt || ""));
  draw(authorHtml(id, records.map((r) => card(r, id.handle, inlineMd)).join("")));
  hydrateThumbs();
}

/* ─────────── a paper ─────────── */
async function versionByUri(uri) {
  const { repo, rkey } = parseUri(uri);
  const v = await getRecord(repo, `${NS}.version`, rkey);
  const p = parseUri(v.value.paper);
  return paperView(p.repo, p.rkey, v.value.version, v);
}

async function paperView(actor, rkey, n = null, versionRec = null, docFromPath = null) {
  busy(`<p class="muted">loading ${esc(actor)}/${esc(rkey)}…</p>`);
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
  const docPath = new URLSearchParams(location.search).get("doc") || docFromPath || V.source.entry;
  const doc = byPath.get(docPath);
  if (!doc) throw new Error(`this version has no file ${docPath}`);
  setTitle(plain(V.title));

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

  busy(`<p class="muted">loading the source (${files.length} files)…</p>`);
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

  const fileHref = (f) => `${base}/?file=${encodeURIComponent(f.path)}`;
  const out = render(src, {
    math, href: linkRewriter(base, V, fileHref), src: (p) => urls.get(p) || p,
    isKey: citer.isKey, cite: citer.cite, bibliography: style === "label" ? () => citer.bibliography(refList.map((r) => r.id)) : citer.bibliography,
  });

  const fromNote = v.from === "network"
    ? `<span class="ok">from the author's repository</span>${v.mirrorCid ? (v.mirrorCid === v.cid ? ` · <span class="ok">identical to the mirror</span>` : ` · <span class="warn">differs from the mirror</span>`) : ""}`
    : `<span class="warn">mirror: not yet in the author's repository</span>`;
  const recordLinks = v.from === "network" && id.pds
    ? `<a target="_blank" rel="noopener" href="${esc(getRecordUrl(id.pds, id.did, `${NS}.version`, parseUri(v.uri).rkey))}">the record, as JSON</a>`
    : `<a target="_blank" href="/mirror/${esc(mirrorDir(id.did))}/${NS}.version/${esc(parseUri(v.uri).rkey)}.json">the record, as JSON (mirror)</a>`;
  draw(paperHtml({
    paper, v, handle, rkey, refs, doc, inlineMd, fileHref, recordLinks, pinned,
    body: cleanBody(out.html, V, inlineMd(V.statusNote || "")), toc: tocOf(out), provenance: fromNote,
  }));
  const body = $("#body");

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
      ${attached.length ? `<p class="muted">Attached by the authors: ${attached.map((f) => `<a href="${esc(linkRewriter(base, V, fileHref)(f.path))}">${esc(f.title || f.path)}</a>`).join(", ")}. Reviews written as <code>${NS}.review</code> records in a reviewer's own repository appear here by themselves.</p>` : ""}`;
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
