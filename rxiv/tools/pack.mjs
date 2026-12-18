/* pack.mjs: the papers in papers.json → rxiv records and blobs, in rxiv/mirror/, exactly as the PDS will hold them.

     node rxiv/tools/pack.mjs           write rxiv/mirror/
     node rxiv/tools/pack.mjs --check   exit 1 if rxiv/mirror/ is not what the papers give now

   rxiv/mirror/
     index.json                                  what the front page lists: one line per paper
     <did, colons as _>/<collection>/<rkey>.json              { uri, cid, value }: what com.atproto.repo.getRecord returns
     blobs/<cid>                                 each blob's bytes, named by its CID

   The CIDs are the PDS's own (cid.js; checked against live records), so the mirror is content-addressed: a reader
   can check that a record or blob it fetched from the network is byte for byte the one built here, and
   publish.mjs refuses to go on if the PDS returns a different CID.

   Which files go inline: text no longer than INLINE_MAX bytes, while the record's inline text stays under
   INLINE_BUDGET. Everything else is a blob. (A PDS takes records of a few hundred kilobytes at most; we keep well
   under, so a version always fits.) */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { ADAPTERS, ROOT, mime } from "./adapters.mjs";
import { blobCid, recordCid, sha256hex } from "../js/cid.js";
import { render, plain } from "../js/pandoc.js";
import { normalize } from "../js/cite.js";
import { latexToMarkdown, parseBib } from "../js/latex.js";

const HERE = dirname(new URL(import.meta.url).pathname);
const MIRROR = join(HERE, "..", "mirror");
const CHECK = process.argv.includes("--check");
const INLINE_MAX = 8 * 1024, INLINE_BUDGET = 48 * 1024;
const NS = "com.minomobi.rxiv";
const te = new TextEncoder();

const cfg = JSON.parse(readFileSync(join(HERE, "papers.json"), "utf8"));
// The DID as a directory name with its colons as underscores: Workers Static Assets redirects any path with a ":" in a
// loop (307 to %3A and back), so a mirror directory named "did:plc:…" can never be fetched.
const DIR = cfg.repo.replaceAll(":", "_");
const out = new Map(); // path under mirror → bytes
const put = (p, bytes) => out.set(p, typeof bytes === "string" ? te.encode(bytes) : bytes);
const json = (v) => JSON.stringify(v, null, 1) + "\n";

async function blobRef(bytes, mimeType) {
  const cid = await blobCid(bytes);
  put(`blobs/${cid}`, bytes);
  return { $type: "blob", ref: { $link: cid }, mimeType, size: bytes.length };
}

/* A published version whose paper has moved on in the working tree: its record and blobs are taken from the mirror as
   they are, never rebuilt, since the adapter now reads the newer source. Each is checked against its CID. Mark a
   version "frozen": true in papers.json once a later version's source replaces its files. */
async function frozen(p, v) {
  const rkey = `${p.rkey}-v${v.version}`, at = `${DIR}/${NS}.version/${rkey}.json`;
  if (!existsSync(join(MIRROR, at))) throw new Error(`${rkey} is frozen, but the mirror has no record of it`);
  const { uri, cid, value } = JSON.parse(readFileSync(join(MIRROR, at), "utf8"));
  if ((await recordCid(value)) !== cid) throw new Error(`${rkey}: the frozen record does not hash to its CID`);
  let inlined = 0;
  for (const f of value.source.files) {
    if (f.text !== undefined) { inlined += te.encode(f.text).length; continue; }
    const bytes = new Uint8Array(readFileSync(join(MIRROR, "blobs", f.blob.ref.$link)));
    if ((await blobCid(bytes)) !== f.blob.ref.$link) throw new Error(`${rkey}: blob ${f.path} does not hash to its CID`);
    put(`blobs/${f.blob.ref.$link}`, bytes);
  }
  put(at, readFileSync(join(MIRROR, at)));
  return { ref: { uri, cid }, value, inlined };
}

const index = [];
for (const p of cfg.papers) {
  const versions = [];
  for (const v of p.versions) {
    if (v.frozen) { versions.push(await frozen(p, v)); continue; }
    const a = ADAPTERS[v.adapter]();
    // the files: inline or blob
    let inlined = 0;
    const files = [];
    for (const f of a.source.files) {
      const bytes = f.text !== undefined ? te.encode(f.text) : new Uint8Array(f.bytes);
      if (f.text !== undefined && /\{\{\w+\}\}/.test(f.text)) throw new Error(`${p.rkey} ${f.path}: an unfilled {{token}}; rebuild the paper first`);
      const mimeType = f.mimeType || mime(f.path);
      const entry = { path: f.path, mimeType, role: f.role };
      if (f.title) entry.title = f.title;
      if (f.text !== undefined && bytes.length <= INLINE_MAX && inlined + bytes.length <= INLINE_BUDGET) { entry.text = f.text; inlined += bytes.length; }
      else entry.blob = await blobRef(bytes, mimeType);
      entry.sha256 = await sha256hex(bytes);
      entry.size = bytes.length;
      files.push(entry);
    }
    // what the source shows: figures, and which references it cites (render every document once)
    // (a LaTeX source is converted first, exactly as the reader converts it)
    const latex = a.source.format === "latex";
    const textOf = (f) => (f.text !== undefined ? f.text : f.bytes ? new TextDecoder().decode(f.bytes) : null);
    const byPath = new Map(a.source.files.map((f) => [f.path, f]));
    const docs = a.source.files.filter((f) => f.path === a.source.entry || f.role === "supplement" && /\.(md|tex)$/.test(f.path) || !latex && f.role === "document");
    const bibFile = byPath.get(a.source.bibliography);
    const refs = !bibFile ? [] : /\.bib$/.test(bibFile.path) ? parseBib(textOf(bibFile)) : normalize(JSON.parse(textOf(bibFile)));
    const isKey = (k) => refs.some((r) => r.id === k);
    const figures = [], cited = new Set();
    for (const d of docs) {
      const md = latex && d.path.endsWith(".tex")
        ? latexToMarkdown(textOf(d), { read: (q) => (byPath.has(q) ? textOf(byPath.get(q)) : null), exists: (q) => byPath.has(q), bbl: d.path.replace(/\.tex$/, ".bbl") }).md
        : textOf(d);
      const r = render(md, { isKey });
      r.cited.forEach((k) => cited.add(k));
      if (d.path === a.source.entry) for (const f of r.figures) if (f.id) figures.push(f);
    }
    for (const f of figures) for (const pn of f.panels) if (!files.some((x) => x.path === pn.path)) throw new Error(`${p.rkey}: figure ${f.id} reads ${pn.path}, which the version does not carry`);
    const cites = refs.filter((r) => cited.has(r.id) || a.source.citationStyle === "label").map((r) => ({ key: r.id, ...(r.doi ? { doi: r.doi } : {}), ...(r.url && !r.doi ? { url: r.url } : {}) }));

    const rkey = `${p.rkey}-v${v.version}`;
    const value = {
      $type: `${NS}.version`,
      paper: `at://${cfg.repo}/${NS}.paper/${p.rkey}`,
      version: v.version,
      title: a.title,
      abstract: a.abstract,
      authors: a.authors,
      status: v.status,
      ...(a.statusNote ? { statusNote: a.statusNote } : {}),
      subjects: p.subjects,
      keywords: p.keywords,
      ...(p.license ? { license: p.license } : {}),
      source: { format: a.source.format, entry: a.source.entry, bibliography: a.source.bibliography, citationStyle: a.source.citationStyle, files },
      figures: figures.map((f) => ({
        id: f.id,
        label: (f.caption.match(/^(Figure \w+)\./) || [, ""])[1] || undefined,
        caption: f.caption.slice(0, 4000),
        panels: f.panels.map((pn) => ({ path: pn.path, ...(pn.label ? { label: plain(pn.label).slice(0, 400) } : {}), ...(pn.live ? { live: pn.live } : {}) })),
      })),
      cites,
      code: v.code,
      links: p.links,
      ...(versions.length ? { previous: versions[versions.length - 1].ref } : {}),
      ...(v.changes ? { changes: v.changes } : {}),
      createdAt: v.createdAt,
    };
    const clean = JSON.parse(JSON.stringify(value)); // drop undefined, as the wire will
    const cid = await recordCid(clean);
    const uri = `at://${cfg.repo}/${NS}.version/${rkey}`;
    put(`${DIR}/${NS}.version/${rkey}.json`, json({ uri, cid, value: clean }));
    versions.push({ ref: { uri, cid }, value: clean, inlined });
  }
  const latest = versions[versions.length - 1];
  const paper = {
    $type: `${NS}.paper`,
    title: latest.value.title,
    summary: p.summary,
    authors: latest.value.authors,
    latest: latest.ref,
    versions: versions.map((x) => x.ref),
    status: latest.value.status,
    subjects: p.subjects,
    series: p.series,
    ...(p.thumbnail ? { thumbnail: await blobRef(new Uint8Array(readFileSync(join(ROOT, p.thumbnail))), mime(p.thumbnail)) } : {}),
    createdAt: versions[0].value.createdAt,
    updatedAt: latest.value.createdAt,
  };
  const cid = await recordCid(paper), uri = `at://${cfg.repo}/${NS}.paper/${p.rkey}`;
  put(`${DIR}/${NS}.paper/${p.rkey}.json`, json({ uri, cid, value: paper }));
  index.push({ uri, cid, rkey: p.rkey, handle: cfg.handle, title: paper.title, summary: paper.summary, authors: paper.authors.map((x) => x.name), series: paper.series, status: paper.status, subjects: paper.subjects, updatedAt: paper.updatedAt, thumbnail: paper.thumbnail?.ref.$link, latest: latest.ref, versions: versions.length });
  const files = latest.value.source.files;
  console.error(`${p.rkey}: v${latest.value.version} ${latest.ref.cid.slice(0, 16)}…, ${files.length} files (${files.filter((f) => f.text !== undefined).length} inline, ${latest.inlined} B), ${latest.value.figures.length} figures, ${latest.value.cites.length} cites`);
}
put("index.json", json({ repo: cfg.repo, handle: cfg.handle, papers: index }));

// write, or check
const onDisk = new Map();
const walk = (d, rel = "") => { if (!existsSync(d)) return; for (const e of readdirSync(d, { withFileTypes: true })) { const r = rel ? `${rel}/${e.name}` : e.name; e.isDirectory() ? walk(join(d, e.name), r) : onDisk.set(r, readFileSync(join(d, e.name))); } };
walk(MIRROR);
const stale = [...out].filter(([p, b]) => !onDisk.has(p) || Buffer.compare(Buffer.from(b), onDisk.get(p)) !== 0).map(([p]) => p);
const extra = [...onDisk.keys()].filter((p) => !out.has(p));
if (CHECK) {
  if (stale.length || extra.length) { console.error(`rxiv mirror is stale (run node rxiv/tools/pack.mjs):\n  ${[...stale, ...extra.map((x) => "extra " + x)].join("\n  ")}`); process.exit(1); }
  console.error("rxiv mirror is what the papers give");
} else {
  for (const p of extra) rmSync(join(MIRROR, p));
  // and any directory that leaves empty (git does not track one, but the deploy would upload nothing from it)
  const prune = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { prune(join(d, e.name)); if (!readdirSync(join(d, e.name)).length) rmSync(join(d, e.name), { recursive: true }); } };
  if (existsSync(MIRROR)) prune(MIRROR);
  for (const [p, b] of out) { mkdirSync(dirname(join(MIRROR, p)), { recursive: true }); writeFileSync(join(MIRROR, p), b); }
  console.error(`wrote ${stale.length} of ${out.size} files to rxiv/mirror/, removed ${extra.length}`);
}
