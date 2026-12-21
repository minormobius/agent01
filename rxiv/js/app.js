/* app.js: rxiv's pages. One shell (index.html) serves every path; this reads the path and draws.

     /                               the papers, and the box to open anyone's
     /<handle|did>                   an author's papers (their com.minomobi.rxiv.paper records)
     /<handle|did>/<paper>           the paper's latest version
     /<handle|did>/<paper>/v<n>      one version
       /doc/<path>                   another of its documents (a supplement, a review file); ?doc=<path> also works
     /at/<did>/<collection>/<rkey>   any rxiv record by its at-uri
     /list/<handle|did>/<rkey>       a Bluesky list read as a journal: what its members reviewed and wrote
     /following[/<handle|did>]       the papers of whom an account follows on Bluesky, and of their crew

   Everything is rendered here from the records: the source by pandoc.js, math by Temml (to MathML), citations by
   cite.js, into the markup page.js draws (the same markup tools/prerender.mjs bakes into static pages for readers
   without JavaScript; on those pages this takes over and redraws from the network). Nothing the source says is
   trusted as HTML. */

import temml from "../vendor/temml/temml.mjs";
import { render, esc, plain } from "./pandoc.js";
import { card, hueOf, followingHtml, followingAskHtml, cleanPaper, paperTime, reviewCountText, homeHtml, authorHtml, paperHtml, cleanBody, tocOf, linkRewriter, readableDocs, getRecordUrl, docHref, reviewHtml, reviewsSummary, placedNotes, normalizeWithMap, locate, isTexOnly, texMatches, MATH, listHtml, VERDICT } from "./page.js";
import { makeCiter, normalize } from "./cite.js";
import { latexToMarkdown, parseBib } from "./latex.js";
import { NS, identify, getRecord, listRecords, getBlob, backlinks, mirrorIndex, mirrorDir, parseUri, getList, reposWith, handlesOf, watch, forget, pool, allReviews, followsAmong } from "./net.js";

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
  live.stop(); live.stop = () => {}; live.gen++; // the front page's Jetstream and fills end here
  const parts = location.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  window.scrollTo(0, 0);
  if (!parts.length) return home().catch(fail);
  if (parts[0] === "at" && parts.length >= 4) {
    const [, did, col, rkey] = parts;
    if (col === `${NS}.version`) return versionByUri(`at://${did}/${col}/${rkey}`).catch(fail);
    if (col === `${NS}.paper`) return paperView(did, rkey).catch(fail);
    return fail(new Error(`rxiv shows ${NS}.* records; this is ${col}`));
  }
  if (parts[0] === "list" && parts.length >= 3) return listView(parts[1], parts[2]).catch(fail);
  if (parts[0] === "following") return following(parts[1]).catch(fail);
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
  if (u.origin !== location.origin || /\/source\/|\.(txt|xml|md|tex|bib|json|pdf|csv)$/.test(u.pathname) || u.pathname.startsWith("/spec") || u.pathname.startsWith("/mirror") || u.pathname.startsWith("/lexicons")) return;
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
    const bl = q.match(/bsky\.app\/profile\/([^/]+)\/lists\/([^/?#]+)/) || q.match(/^at:\/\/([^/]+)\/app\.bsky\.graph\.list\/([^/]+)$/);
    if (bl) { history.pushState(null, "", `/list/${bl[1]}/${bl[2]}`); return route(); }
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

/* The front page lists every paper on the network, not only this site's. Which repositories hold papers comes from
   the relay's collection index (listReposByCollection): that is the whole history. Each repository's papers are then
   read from its own PDS (this site's own merged with the mirror, as everywhere). While the page is open, Jetstream
   (v2, commits to com.minomobi.rxiv.* only, so a quiet socket) says when a paper or review is written or deleted, and
   the record is read again from its PDS: the event is a prompt, never the content. Each card says how many reviews
   the paper has, from the relay's index of reviewers. The last list is kept in localStorage, so a return visit draws
   at once. */
const NET_KEY = "rxiv:network:v2"; // v2: authors keep their DIDs (the following feed reads them)
const live = { stop: () => {}, state: "off", gen: 0 };

/* every paper on the network, once: the relay's index for which repositories, then each one's papers from its PDS */
async function scanNetwork(idx) {
  let dids = [], note = "";
  try { dids = await reposWith(`${NS}.paper`); }
  catch { note = "the relay's index did not answer, so this may not be every paper"; }
  if (idx.repo && !dids.includes(idx.repo)) dids.unshift(idx.repo);
  const handles = await handlesOf(dids);
  const found = new Map(), answered = new Set();
  await pool(dids, 6, async (did) => {
    try {
      const { records, answered: ok } = await listRecords(did, `${NS}.paper`);
      if (ok) answered.add(did);
      for (const r of records) { const x = cleanPaper(r); if (x) found.set(x.uri, x); }
    } catch {}
  });
  return { found, answered, handles, note };
}
const saveNetwork = (papers, handles) => { try { localStorage.setItem(NET_KEY, JSON.stringify({ at: Date.now(), papers: [...papers.values()], handles: [...handles] })); } catch {} };
function loadNetwork(papers, handles) {
  try {
    const c = JSON.parse(localStorage.getItem(NET_KEY) || "null");
    if (!c || Date.now() - c.at > 30 * 864e5) return 0;
    for (const r of c.papers || []) { const x = cleanPaper(r); if (x) papers.set(x.uri, { ...x, from: r.from === "mirror" ? "mirror" : undefined }); }
    for (const [d, h] of c.handles || []) if (typeof d === "string" && typeof h === "string" && !handles.has(d)) handles.set(d, h);
    return c.at;
  } catch { return 0; }
}
// a repository that did not answer keeps what it had; one that answered is exactly what it now holds
function mergeScan(papers, handles, s) {
  for (const u of [...papers.keys()]) if (s.answered.has(u.split("/")[2]) && !s.found.has(u)) papers.delete(u);
  s.found.forEach((r, u) => papers.set(u, r));
  s.handles.forEach((h, d) => handles.set(d, h));
}
/* [reviews, responses] per paper at-uri */
function countOf(reviews) {
  const m = new Map();
  for (const r of reviews) {
    const p = reviewedPaper(r.value); if (!p) continue;
    const [n, k] = m.get(p) || [0, 0];
    m.set(p, r.value.kind === "response" && r.value.respondsTo ? [n, k + 1] : [n + 1, k]);
  }
  return m;
}

async function home() {
  setTitle("");
  busy(homeHtml(`<p class="muted">loading…</p>`)); // a prerendered front page keeps its cards until these arrive
  wireOpenBox();
  const gen = live.gen; // this drawing of the front page; a later route makes it stale
  const idx = await mirrorIndex();
  const papers = new Map(), handles = new Map(), fresh = new Set();
  let reviewCount = new Map(); // paper at-uri → [reviews, responses]
  if (idx.repo && idx.handle) handles.set(idx.repo, idx.handle);
  let note = "";

  const status = () => {
    const el = $("#net-status"); if (!el || gen !== live.gen) return;
    const repos = new Set([...papers.keys()].map((u) => u.split("/")[2])).size;
    const liveTxt = { live: `<span class="live-dot"></span>live`, reconnecting: "reconnecting…", off: "" }[live.state];
    el.innerHTML = `${papers.size} paper${papers.size === 1 ? "" : "s"} from ${repos} repositor${repos === 1 ? "y" : "ies"} on the network${liveTxt ? " · " + liveTxt : ""}${note ? ` · ${note}` : ""}
      <span class="why" title="Found by the relay's index of repositories holding ${NS}.paper records (bsky.network), kept current by Jetstream, and read from each author's own PDS.">how?</span>`;
  };
  const paint = () => {
    if (gen !== live.gen || !$("#cards") || !papers.size) return;
    const now = Date.now();
    const list = [...papers.values()].sort((a, b) => paperTime(b, now) - paperTime(a, now));
    $("#cards").innerHTML = list.map((r) => {
      const did = r.uri.split("/")[2];
      const html = card(r, handles.get(did), inlineMd, null, { repo: true, reviews: reviewCount.get(r.uri) });
      return fresh.has(r.uri) ? html.replace('<a class="card"', '<a class="card new"') : html;
    }).join("");
    delete main.dataset.prerendered;
    hydrateThumbs();
    status();
  };
  const save = () => saveNetwork(papers, handles);

  // what we knew last time, at once
  if (loadNetwork(papers, handles)) paint();

  // the whole network, from the relay's index
  const fill = async () => {
    const s = await scanNetwork(idx);
    note = s.note;
    mergeScan(papers, handles, s);
    if (gen !== live.gen) return;
    if (!papers.size && $("#cards")) $("#cards").innerHTML = `<p class="muted">No papers yet.</p>`;
    paint(); save();
  };

  // how many reviews each paper has: the existence of reviews, not their content (that is on the paper's page)
  const countReviews = async (refresh) => {
    reviewCount = countOf(await allReviews({ refresh }).catch(() => [])); paint();
  };

  // and what changes while the page is open
  const onCommit = async (c) => {
    if (c.collection === `${NS}.review`) return countReviews(true);
    const uri = `at://${c.did}/${c.collection}/${c.rkey}`;
    if (c.operation === "delete") { if (papers.delete(uri)) { paint(); save(); } return; }
    forget(c.did, c.collection, c.rkey);
    const r = await getRecord(c.did, c.collection, c.rkey).catch(() => null);
    const x = r && r.from === "network" ? cleanPaper(r) : null;
    if (!x || gen !== live.gen) return;
    if (!handles.has(c.did)) (await handlesOf([c.did])).forEach((h, d) => handles.set(d, h));
    papers.set(x.uri, x); fresh.add(x.uri); paint(); save();
  };
  live.stop();
  live.stop = watch([`${NS}.paper`, `${NS}.review`], onCommit, {
    onState: (st) => { live.state = st; status(); },
    onGap: () => { fill().catch(() => {}); countReviews(true); }, // too long away to replay: read the network again
  });
  countReviews(false);
  await fill();
}

/* the paper a review is of: its `paper`, or else (an older review naming only the version) the paper by the version's
   record key, <slug>-v<n> in the same repository, which is the convention every rxiv version follows */
function reviewedPaper(v) {
  if (typeof v?.paper === "string" && v.paper.startsWith("at://")) return v.paper;
  const m = typeof v?.subject?.uri === "string" && v.subject.uri.match(/^(at:\/\/[^/]+)\/[^/]+\.version\/(.+)-v\d+$/);
  return m ? `${m[1]}/${NS}.paper/${m[2]}` : null;
}

/* ─────────── an author ─────────── */
async function author(actor) {
  busy(`<p class="muted">resolving ${esc(actor)}…</p>`);
  const { id, records } = await listRecords(actor, `${NS}.paper`);
  setTitle(id.handle || id.did);
  records.sort((a, b) => (b.value.updatedAt || "").localeCompare(a.value.updatedAt || ""));
  draw(authorHtml(id, records.map((r) => card(r, id.handle, inlineMd)).join("")));
  hydrateThumbs();
  followRow(id).catch((e) => console.warn("rxiv: follow", e));
  // the reviews this repository wrote, each linked to the version it read
  const { records: rv } = await listRecords(id.did, `${NS}.review`);
  if (!rv.length) return;
  rv.sort((a, b) => (b.value.createdAt || "").localeCompare(a.value.createdAt || ""));
  const rows = await Promise.all(rv.map(async (r) => {
    const s = r.value.subject?.uri ? parseUri(r.value.subject.uri) : null;
    const ver = s ? await getRecord(s.repo, s.collection, s.rkey).catch(() => null) : null;
    const [w, c] = VERDICT[r.value.verdict] || [r.value.kind, ""];
    const href = ver ? `/${ver.id.handle || ver.id.did}/${parseUri(ver.value.paper).rkey}/v${ver.value.version}/#reviews` : `/at/${(r.value.subject?.uri || "").slice(5)}`;
    return `<li><span class="verdict ${c}">${esc(w)}</span> <a href="${esc(href)}">${ver ? inlineMd(ver.value.title) : esc(r.value.subject?.uri || "?")}</a> <span class="muted small">${esc(r.value.kind)} · ${esc((r.value.createdAt || "").slice(0, 10))}${r.value.reviewer?.kind === "agent" ? ` · by ${esc(r.value.reviewer.name || "an agent")}${r.value.reviewer.model ? " (" + esc(r.value.reviewer.model) + ")" : ""}` : ""}</span></li>`;
  }));
  main.insertAdjacentHTML("beforeend", `<section><h2 class="rule">Reviews written here</h2><ul class="rv-list">${rows.join("")}</ul></section>`);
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
  const mi = await mirrorIndex();
  const ours = mi.repo === id.did && mi.handle === handle && (v.from === "mirror" || v.mirrorCid === v.cid); // a version this site baked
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
    // the papers this site bakes have their print and their review template beside the static page (tools/print.mjs)
    ...(ours ? { templateHref: `${base}/review.json`, printHref: `${docHref(base, V, doc)}rxiv.pdf` } : {}),
    body: cleanBody(out.html, V, inlineMd(V.statusNote || "")), toc: tocOf(out), provenance: fromNote,
  }));
  const body = $("#body");
  main.querySelector("[data-print]")?.addEventListener("click", () => print());
  main.querySelector("[data-titlecard]")?.addEventListener("click", (e) => titleCard(e.target, { paper, V, handle, rkey }).catch(fail));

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

  // Reviews live in their reviewers' repositories. They are gathered here two ways and merged: every repository the
  // relay lists as holding rxiv reviews, read from its own PDS (complete, and needs nobody's index but the relay's),
  // and Constellation's backlinks to the paper and its versions (the one way to find a review in a repository the
  // relay does not crawl). The header says how many exist at once; the section below shows them; Jetstream redraws
  // it when a review of this paper is written or deleted while the page is open.
  const paperUri = V.paper || paper.uri;
  const versionUris = new Set([...refs.map((r) => r.uri), v.uri]);
  const attached = files.filter((f) => f.role === "review");
  const authorsDids = new Set([id.did, ...V.authors.map((a) => a.did).filter(Boolean)]);
  const md = (t) => render(t || "", { math }).html;
  const gen = live.gen;
  let shown = new Set();
  const showReviews = async (refresh) => {
    const g = await gatherReviews(paperUri, versionUris, refresh);
    if (gen !== live.gen) return;
    shown = new Set(g.records.map((r) => r.uri));
    const responses = new Map();
    for (const r of g.records) if (r.value.kind === "response" && r.value.respondsTo?.uri) responses.set(r.value.respondsTo.uri, [...(responses.get(r.value.respondsTo.uri) || []), r]);
    const reviews = g.records.filter((r) => !(r.value.kind === "response" && r.value.respondsTo?.uri && shown.has(r.value.respondsTo.uri)))
      .sort((a, b) => (b.value.subject?.uri === v.uri) - (a.value.subject?.uri === v.uri) || (a.value.createdAt || "").localeCompare(b.value.createdAt || ""));
    const nResp = g.records.length - reviews.length;
    // existence, in the header: how many, and where they were found
    const count = reviewCountText([reviews.length, nResp]);
    $("#review-count").innerHTML = count
      ? `<a href="#reviews">${count}</a> <span class="muted">· in the reviewers' own repositories</span>`
      : `<span class="muted">No reviews found in any repository yet.</span> <a href="#review-how">Review this version</a>`;
    // notes placed in the text: only from reviews of exactly this content
    const here = reviews.map((r, i) => [r, i]).filter(([r]) => r.value.subject?.uri === v.uri && r.value.subject?.cid === v.cid);
    const notes = placedNotes(here.map(([r]) => r), doc.path, V.source.entry).map((n) => ({ ...n, key: n.key.replace(/^\d+/, String(here[n.ri][1])), ri: here[n.ri][1] }));
    unplaceNotes(body);
    if (!reviews.length && !attached.length) { $("#reviews").innerHTML = ""; return; }
    $("#reviews").innerHTML = `<h2>Reviews</h2>
      ${reviews.length ? `<p class="small">${reviewsSummary(reviews)}${nResp ? ` · ${reviewCountText([0, nResp])}` : ""}${notes.length ? ` · <label><input type="checkbox" id="show-notes" checked> <span id="notes-count"></span> shown in the text</label>` : ""}</p>
        <p class="small muted">${esc(g.how)}${g.onlyLinks ? `; ${g.onlyLinks} found only by Constellation` : ""}${g.onlyRelay ? `; ${g.onlyRelay} found only by reading the repositories` : ""}.</p>` : ""}
      ${reviews.map((r, i) => reviewHtml({ r, i, version: v, md, inlineMd, notes, responses: responses.get(r.uri), authorsDids,
        versionHref: (u) => `/${handle}/${rkey}/v${(u.match(/-v(\d+)$/) || [, 1])[1]}/`,
        recordHref: r.id?.pds ? getRecordUrl(r.id.pds, r.id.did, `${NS}.review`, parseUri(r.uri).rkey) : null })).join("")}
      ${attached.length ? `<p class="muted">Attached by the authors: ${attached.map((f) => `<a href="${esc(linkRewriter(base, V, fileHref)(f.path))}">${esc(f.title || f.path)}</a>`).join(", ")}.</p>` : ""}`;
    const n = placeNotes(body, notes, reviews);
    if ($("#notes-count")) $("#notes-count").textContent = `${n} note${n === 1 ? "" : "s"}`;
    // a note whose quotation is not in the text keeps no link to it, and says so
    $("#reviews").querySelectorAll("a.anno-back").forEach((a) => { if (!document.getElementById(a.getAttribute("href").slice(1))) a.outerHTML = `<span class="small muted" title="its quotation was not found in this text">(not placed)</span>`; });
    $("#show-notes")?.addEventListener("change", (e) => body.classList.toggle("notes-off", !e.target.checked));
  };
  $("#review-count").innerHTML = `<span class="muted">looking for reviews…</span>`;
  await showReviews(false);
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  showVerified();
  // live: a review written or deleted anywhere; the record is read from its PDS to see whether it is of this paper
  live.stop();
  live.stop = watch([`${NS}.review`], async (c) => {
    const uri = `at://${c.did}/${c.collection}/${c.rkey}`;
    if (c.operation === "delete") { if (shown.has(uri)) showReviews(true); return; }
    forget(c.did, c.collection, c.rkey);
    const r = await getRecord(c.did, c.collection, c.rkey).catch(() => null);
    if (r && (reviewIsOf(r.value, paperUri, versionUris) || shown.has(r.value?.respondsTo?.uri))) showReviews(true);
  }, { onGap: () => showReviews(true) });
}

const reviewIsOf = (val, paperUri, versionUris) => reviewedPaper(val) === paperUri || versionUris.has(val?.subject?.uri);

/* the reviews of a paper, and the responses to them at any depth, from the relay's index and Constellation, merged by
   uri: { records, how, relayOk, onlyRelay, onlyLinks } */
async function gatherReviews(paperUri, versionUris, refresh) {
  const linksTo = async (target, path) => (await backlinks(target, `${NS}.review`, path)).map((l) => `at://${l.did}/${l.collection}/${l.rkey}`);
  const [relay, linked] = await Promise.all([
    allReviews({ refresh }).catch(() => null),
    Promise.all([linksTo(paperUri, ".paper"), ...[...versionUris].map((u) => linksTo(u, ".subject.uri"))]).then((x) => x.flat()),
  ]);
  const all = new Map((relay || []).map((r) => [r.uri, r]));
  const fromRelay = new Set(), fromLinks = new Set(linked), out = new Map();
  for (const r of all.values()) if (reviewIsOf(r.value, paperUri, versionUris)) { out.set(r.uri, r); fromRelay.add(r.uri); }
  // responses, to any depth: in the relay's set by respondsTo, and by Constellation's backlinks to each review found
  for (let grew = true, done = new Set(); grew;) {
    grew = false;
    for (const r of all.values()) if (!out.has(r.uri) && out.has(r.value?.respondsTo?.uri)) { out.set(r.uri, r); fromRelay.add(r.uri); grew = true; }
    const ask = [...out.keys()].filter((u) => !done.has(u)); ask.forEach((u) => done.add(u));
    for (const u of (await Promise.all(ask.map((u) => linksTo(u, ".respondsTo.uri")))).flat()) fromLinks.add(u);
    for (const u of fromLinks) if (!out.has(u)) {
      const p = parseUri(u), r = all.get(u) || (await getRecord(p.repo, p.collection, p.rkey).catch(() => null));
      if (r?.value?.$type === `${NS}.review`) { out.set(u, r); grew = true; }
    }
  }
  const records = [...out.values()];
  const onlyLinks = records.filter((r) => fromLinks.has(r.uri) && !fromRelay.has(r.uri)).length;
  const onlyRelay = records.filter((r) => fromRelay.has(r.uri) && !fromLinks.has(r.uri)).length;
  const how = relay ? "Found by reading every repository the relay lists as holding rxiv reviews, and by Constellation's backlinks"
    : "Found by Constellation's backlinks alone: the relay's index did not answer, so there may be more";
  return { records, how, relayOk: !!relay, onlyRelay, onlyLinks };
}

/* undo placeNotes, so the notes can be placed again after the reviews change */
function unplaceNotes(body) {
  body.querySelectorAll("a.anno-ref").forEach((a) => a.remove());
  body.querySelectorAll("mark.anno").forEach((m) => m.replaceWith(...m.childNodes));
  body.querySelectorAll("math.anno-math").forEach((m) => m.classList.remove("anno-math", "finding", "check"));
  body.normalize();
}

/* Each review note that quotes the text gets a mark there and a numbered link to the note. The quote is found in
   the text as rendered (page.js locate: whitespace, quotes and dashes folded, each formula one placeholder); a quote
   of a formula alone marks that formula by its TeX. A note naming only a section marks the section's heading. A note
   whose quote is not found stays in its review, unmarked. */
function placeNotes(body, notes, reviews) {
  // the body's text, with every formula as one MATH character
  const segs = []; let raw = "";
  const walk = (el) => {
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { segs.push({ node: n, at: raw.length }); raw += n.data; }
      else if (n.nodeType === 1 && n.localName === "math") { segs.push({ math: n, at: raw.length }); raw += MATH; }
      else if (n.nodeType === 1 && !n.classList.contains("anno-ref")) walk(n);
    }
  };
  walk(body);
  const { s, map } = normalizeWithMap(raw);
  const ref = (n) => { const a = document.createElement("a"); a.className = "anno-ref"; a.id = `anno-${n.n}`; a.href = `#rv-${n.ri}-${n.kind}-${n.key.split(":")[2]}`; a.textContent = n.n;
    const r = reviews[n.ri].value; a.title = `${r.reviewer?.name || "review"}: ${(n.item.claim || n.item.text || "").slice(0, 200)}`; return a; };
  const placed = [];
  for (const n of notes) {
    const t = n.target;
    if (t.exact && isTexOnly(t.exact)) {
      const m = [...body.querySelectorAll("math")].find((m) => texMatches(m.querySelector("annotation")?.textContent || "", t.exact));
      if (m) { const mk = document.createElement("mark"); mk.className = `anno ${n.kind}`; m.replaceWith(mk); mk.append(m, ref(n)); }
      continue;
    }
    const hit = t.exact ? locate(s, t) : null;
    if (hit) { placed.push({ n, from: map[hit.start], to: map[hit.end - 1] + 1 }); continue; }
    const h = t.section && document.getElementById(t.section);
    if (h && body.contains(h)) h.append(ref(n));
  }
  // a formula inside a quotation is outlined, not wrapped
  for (const { n, from, to } of placed) for (const g of segs) if (g.math && g.at >= from && g.at < to) g.math.classList.add("anno-math", n.kind);
  // wrap from the end, so earlier offsets stay good; one <mark> per text node the quote crosses
  placed.sort((a, b) => b.from - a.from);
  for (const { n, from, to } of placed) {
    let last = null;
    for (const g of segs.filter((g) => g.node && g.at < to && g.at + g.node.data.length > from).reverse()) {
      const a = Math.max(0, from - g.at), b = Math.min(g.node.data.length, to - g.at);
      const r = document.createRange(); r.setStart(g.node, a); r.setEnd(g.node, b);
      const mk = document.createElement("mark"); mk.className = `anno ${n.kind}`;
      try { r.surroundContents(mk); } catch { continue; }
      last ||= mk;
    }
    last?.after(ref(n));
  }
  return body.querySelectorAll("a.anno-ref").length;
}

/* ─────────── a list, read as a journal ─────────── */
async function listView(actor, rkey) {
  busy(`<p class="muted">reading the list…</p>`);
  const who = await identify(actor);
  const uri = `at://${who.did}/app.bsky.graph.list/${rkey}`;
  const { list, members } = await getList(uri);
  setTitle(list?.name || "list");
  busy(`<p class="muted">reading ${members.length} members' repositories…</p>`);
  // every member's papers and reviews, a few repositories at a time
  const byPaper = new Map(), authored = [];
  const queue = [...members];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let m; (m = queue.shift()); ) {
      const [p, r] = await Promise.all([listRecords(m.did, `${NS}.paper`).catch(() => ({ records: [] })), listRecords(m.did, `${NS}.review`).catch(() => ({ records: [] }))]);
      for (const x of p.records) authored.push({ paper: x, handle: m.handle });
      for (const x of r.records) {
        const pu = x.value.paper || (x.value.subject?.uri ? (await getRecord(...Object.values(parseUri(x.value.subject.uri))).catch(() => null))?.value.paper : null);
        if (!pu) continue;
        byPaper.set(pu, [...(byPaper.get(pu) || []), { ...x, by: m.handle || m.did }]);
      }
    }
  }));
  const reviewed = (await Promise.all([...byPaper].map(async ([pu, reviews]) => {
    const { repo, rkey: k } = parseUri(pu);
    const paper = await getRecord(repo, `${NS}.paper`, k).catch(() => null);
    return paper && { paper, handle: paper.id.handle, reviews, last: reviews.map((r) => r.value.createdAt || "").sort().pop() };
  }))).filter(Boolean).sort((a, b) => b.last.localeCompare(a.last));
  authored.sort((a, b) => (b.paper.value.updatedAt || "").localeCompare(a.paper.value.updatedAt || ""));
  draw(listHtml({ list: list || {}, members, reviewed, authored, inlineMd, bskyUrl: `https://bsky.app/profile/${who.did}/lists/${rkey}` }));
  hydrateThumbs();
}

/* ─────────── following ─────────── */
/* The papers of the people an account follows on Bluesky, and of their crew. The follow graph is public, so this reads
   anyone's and needs no sign-in: the AppView says which of the people who write or review here the account follows
   (getRelationships), and the rest is the network the front page already reads. Crew: whoever wrote a paper with
   someone followed (as its repository or an author with a DID), and the papers the followed reviewed. */
const ME_KEY = "rxiv:me";
async function following(actor) {
  if (!actor) {
    setTitle("following");
    busy(`<p class="muted">…</p>`);
    const u = (await getAuth().catch(() => null))?.getUser();
    if (u?.did) { history.replaceState(null, "", `/following/${u.handle || u.did}`); return following(u.handle || u.did); }
    let remembered = ""; try { remembered = localStorage.getItem(ME_KEY) || ""; } catch {}
    draw(followingAskHtml(remembered));
    $("#following-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = String(new FormData(e.target).get("q") || "").trim().replace(/^@/, "");
      if (!q) return;
      try { localStorage.setItem(ME_KEY, q); } catch {}
      history.pushState(null, "", `/following/${encodeURIComponent(q)}`); route();
    });
    return;
  }
  busy(`<p class="muted">resolving ${esc(actor)}…</p>`);
  const who = await identify(actor);
  const whoName = who.handle || who.did;
  setTitle(`following · ${whoName}`);
  busy(`<p class="muted">reading the network…</p>`);
  const papers = new Map(), handles = new Map();
  const cachedAt = loadNetwork(papers, handles);
  const [, reviews] = await Promise.all([
    Date.now() - cachedAt > 15 * 60e3 || !papers.size ? scanNetwork(await mirrorIndex()).then((s) => { mergeScan(papers, handles, s); saveNetwork(papers, handles); }) : null,
    allReviews().catch(() => []),
  ]);
  const writersOf = (r) => { const w = new Set([r.uri.split("/")[2]]); for (const a of r.value.authors || []) if (a.did) w.add(a.did); return w; };
  const people = new Set();
  for (const r of papers.values()) writersOf(r).forEach((d) => people.add(d));
  for (const rv of reviews) people.add(rv.uri.split("/")[2]);
  people.delete(who.did);
  busy(`<p class="muted">asking whom ${esc(whoName)} follows among the ${people.size} people here…</p>`);
  const follows = await followsAmong(who.did, [...people]);

  const crew = new Map(); // did → the followed person they wrote with
  for (const r of papers.values()) {
    const w = writersOf(r), f = [...w].find((d) => follows.has(d));
    if (f) for (const d of w) if (!follows.has(d) && d !== who.did && !crew.has(d)) crew.set(d, f);
  }
  const unnamed = [...new Set([...people, ...crew.keys()])].filter((d) => !handles.has(d));
  (await handlesOf(unnamed)).forEach((h, d) => handles.set(d, h));
  const name = (d) => esc(handles.get(d) || d.slice(0, 24) + "…");

  const items = new Map(), now = Date.now();
  const add = (rec, why, t) => {
    const it = items.get(rec.uri) || { rec, why: [], t: 0 };
    if (!it.why.includes(why)) it.why.push(why);
    it.t = Math.max(it.t, t); items.set(rec.uri, it);
  };
  for (const r of papers.values()) {
    const repo = r.uri.split("/")[2], w = writersOf(r), t = paperTime(r, now);
    const f = [...w].filter((d) => follows.has(d));
    for (const d of f) add(r, d === repo ? `by ${name(d)}` : `co-written by ${name(d)}`, t);
    if (!f.length) for (const d of w) if (crew.has(d)) add(r, `by ${name(d)}, who wrote with ${name(crew.get(d))}`, t);
  }
  for (const rv of reviews) {
    const d = rv.uri.split("/")[2]; if (!follows.has(d)) continue;
    const pu = reviewedPaper(rv.value), r = pu && papers.get(pu); if (!r || writersOf(r).has(d)) continue; // an author answering their own reviewers is not news
    const verdict = VERDICT[rv.value.verdict]?.[0];
    add(r, `${rv.value.kind === "response" ? "answered by" : "reviewed by"} ${name(d)}${verdict && rv.value.kind !== "response" ? ` (${esc(verdict)})` : ""}`, Math.min(Date.parse(rv.value.createdAt || "") || 0, now));
  }
  const counts = countOf(reviews);
  const cardsHtml = [...items.values()].sort((a, b) => b.t - a.t)
    .map((it) => card(it.rec, handles.get(it.rec.uri.split("/")[2]), inlineMd, null, { repo: true, reviews: counts.get(it.rec.uri), why: it.why.join(" · ") })).join("");
  const list = [...people].map((d) => ({ did: d, handle: handles.get(d), followed: follows.has(d) }))
    .sort((a, b) => (b.followed - a.followed) || (a.handle || a.did).localeCompare(b.handle || b.did));
  draw(followingHtml({ who, followed: list.filter((p) => p.followed), people: list, cardsHtml }));
  hydrateThumbs();
  try { localStorage.setItem(ME_KEY, whoName); } catch {}
}

/* Signing in is only for following someone from here: an app.bsky.graph.follow in the reader's own repository,
   through the shared OAuth worker (auth.mino.mobi), asking for that one collection. The client loads on the pages
   that offer it. */
const FOLLOW = "app.bsky.graph.follow";
let authP = null;
const getAuth = () => (authP ??= import("../vendor/auth/auth.js").then(async ({ AuthClient }) => { const a = new AuthClient(); await a.init(); return a; }));
if (new URLSearchParams(location.search).has("__auth_session")) getAuth().catch(() => {}); // back from signing in

async function followRow(id) {
  const row = $("#follow-row"); if (!row) return;
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "follow"; btn.textContent = "Follow"; btn.disabled = true;
  row.prepend(btn);
  const auth = await getAuth().catch(() => null);
  const me = auth?.getUser() || null;
  if (me?.did === id.did) { btn.remove(); return; }
  let uri = me ? (await followsAmong(me.did, [id.did]).catch(() => new Map())).get(id.did) || null : null;
  const show = () => {
    btn.disabled = !auth; btn.classList.toggle("on", !!uri); btn.textContent = uri ? "Following" : "Follow";
    btn.title = !auth ? "Sign-in is unreachable just now; follow on Bluesky" : !me ? "Sign in with your Bluesky handle to follow" : uri ? "Unfollow, on Bluesky too" : "Follow on Bluesky, from your own repository";
  };
  show();
  btn.addEventListener("click", async () => {
    if (!me) {
      const f = document.createElement("form");
      f.innerHTML = `<input name="h" placeholder="your handle" autocomplete="username" spellcheck="false" aria-label="your handle"><button class="follow">sign in</button>`;
      btn.replaceWith(f); f.h.focus();
      f.addEventListener("submit", (e) => { e.preventDefault(); const h = f.h.value.trim().replace(/^@/, ""); if (h) auth.login(h, { scope: `atproto repo:${FOLLOW}` }); });
      return;
    }
    if (!auth.hasScope(`repo:${FOLLOW}`)) return auth.ensureScope(`repo:${FOLLOW}`); // a session from another site: add this one collection
    if (uri && !confirm(`Unfollow ${id.handle || id.did}? This unfollows on Bluesky too.`)) return;
    btn.disabled = true;
    try {
      if (uri) { await auth.pds.deleteRecord(FOLLOW, uri.split("/").pop()); uri = null; }
      else uri = (await auth.pds.createRecord(FOLLOW, { $type: FOLLOW, subject: id.did, createdAt: new Date().toISOString() })).uri || null;
    } catch (e) { row.insertAdjacentHTML("beforeend", `<span class="warn">${esc(e.message || String(e))}</span>`); }
    show();
  });
}

/* ─────────── a title card, for a paper with no thumbnail ─────────── */
async function titleCard(button, { paper, V, handle, rkey }) {
  const { drawTitleCard, toPng } = await import("./titlecard.js");
  const canvas = drawTitleCard(document.createElement("canvas"), {
    title: paper.value.title || V.title, authors: (V.authors || []).map((a) => a.name), series: paper.value.series || paper.value.status, handle, slug: rkey, hue: hueOf(paper.uri),
  });
  const png = await toPng(canvas);
  const out = document.createElement("div");
  out.className = "titlecard-out small";
  out.append(canvas);
  out.insertAdjacentHTML("beforeend", `<a download="${esc(rkey)}-card.png" href="${URL.createObjectURL(png)}">Download the PNG</a> <span class="muted">(1200×630, ${Math.ceil(png.size / 1024)} KB)</span>
    <ol><li>Upload it: <code>com.atproto.repo.uploadBlob</code>, <code>Content-Type: image/png</code>.</li>
    <li>Write the paper record again, changed only in <code>thumbnail</code>, set to the blob that returned: <code>putRecord</code>, collection <code>${NS}.paper</code>, rkey <code>${esc(rkey)}</code>. No version changes.</li></ol>`);
  button.closest("p").after(out);
  button.disabled = true;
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
