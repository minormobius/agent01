# rxiv — rxiv.mino.mobi

<!-- Seeded by scripts/gen-surface-docs.mjs, now hand-owned. Repo-wide rules live in ../CLAUDE.md. -->

Papers as AT Protocol records. A paper's **source** (Pandoc Markdown, TeX math, citations) is a
`com.minomobi.rxiv.version` record in its authors' own repository, with every figure, data file and
long document beside it as a blob. This site is a reader: it fetches records and blobs from the
author's PDS in the browser, checks every byte against its CID, and renders the source. It holds no
papers itself, except `mirror/`, the content-addressed copy of the papers this repo publishes.

The design and every field: [`spec/SPEC.md`](spec/SPEC.md) (served at `/spec/`). The lexicons:
[`lexicons/`](lexicons/).

## Facts

| | |
|---|---|
| Surface | `rxiv` |
| Endpoint | `rxiv.mino.mobi` (plain route, no custom-domain slot) |
| Worker | `rxiv`, assets only, `not_found_handling: single-page-application` |
| Owning branch | `claude/hopeful-carson-z6wo62` |
| Deploy | `.github/workflows/deploy-rxiv.yml`: selftest, `route-dns.mjs --apply`, `wrangler deploy`, then the host must serve `/` and `/mirror/index.json` and must **not** serve `/tools/` |
| Publish | `.github/workflows/rxiv-publish.yml`, by hand, dry run unless `apply`. **Danger zone**: writes public records |
| Tangled | `.github/workflows/mirror-rxiv-tangled.yml` → `morphyxmino.bsky.social/rxiv` (MIT; skipped with a notice until the repo exists) |
| Bindings, secrets | none for the site. Publishing needs `RXIV_HANDLE`, `RXIV_APP_PASSWORD` |

## Layout

| path | |
|---|---|
| `index.html` | the SPA shell; absolute paths, because every route serves it |
| `js/app.js` | router and pages: `/`, `/<actor>`, `/<actor>/<slug>[/v<n>]`, `?doc=<path>` (another document of the version), `?file=<path>`, `/at/<did>/<collection>/<rkey>` |
| `js/pandoc.js` | the Pandoc-Markdown subset renderer, no DOM. **Raw HTML is always escaped and `safeUrl` refuses script and data URLs**: every source on the network is untrusted. Keep it that way |
| `js/latex.js` | LaTeX → the same Pandoc Markdown, then rendered as above: macros, numbering and `\ref`, figures and subfigures, tables, natbib/biblatex citations, `.bib` (`parseBib`), `thebibliography`, a `.bbl` for a missing `.bib`. What it passes over is counted in `unknown` (logged by the reader). Hardened on three arXiv sources; add a failing construct to the selftest's 4b before fixing it |
| `vendor/pdfjs/` | pdf.js 4.10.38 (Apache-2.0), loaded only for a paper with PDF figures, `isEvalSupported: false` |
| `js/cite.js` | references (CSL-JSON or `text`) in author-year, numeric, label styles, with `checked` badges |
| `js/cid.js` | blob CIDs (raw) and record CIDs (DAG-CBOR); proven against live records in `test/fixtures/` |
| `js/net.js` | handle → DID → PDS; `getRecord`/`listRecords`/`getBlob` network-first with `mirror/` fallback; every blob verified; reviews via Constellation backlinks |
| `vendor/temml/` | Temml 0.14.0 (MIT), TeX → MathML |
| `mirror/` | **generated** by `tools/pack.mjs`: `index.json`, `<did with : as _>/<collection>/<rkey>.json` (`{uri, cid, value}`, the getRecord shape) and `blobs/<cid>` |
| `tools/papers.json` | the papers this repo carries: slug, series, links, thumbnail, and one entry per version (status, date, the code commit) |
| `tools/adapters.mjs` | turns each paper's directory (`four/papers/p1/v1`, `kata/papers/r1`, `kata/papers/w1`) into a source tree; the conversion rules for each are commented there |
| `tools/publish.mjs` | puts the mirror to the PDS; see below |
| `tools/serve.mjs` | local server with SPA fallback, `:8787` |
| `test/rxiv.selftest.mjs` | CIDs, lexicon validation of every mirror record, mirror integrity, `pack --check`, renderer and citation units |
| `tangled/` | README and LICENSE for the Tangled copy |

`.assetsignore` keeps `tools/`, `test/`, `tangled/`, this file, `package.json` and `wrangler.jsonc` off the site.

## Changing a paper

A published version is **never** changed: its CID is what citations pin. So:

- the paper's source changed → add a `versions` entry in `papers.json` (next number, new `code.commit`), run
  `node rxiv/tools/pack.mjs`, run the selftest, commit, then run rxiv-publish (dry run, read it, then apply);
- only the paper's card changed (summary, links, thumbnail) → edit `papers.json`, pack, publish: the paper
  record is mutable, the versions are untouched.

`pack.mjs` is deterministic: `pack.mjs --check` (and the selftest) fails if `mirror/` is stale. A version
whose source tree changed under an existing version number shows up as a CID change in `git diff mirror/`;
until that version is published that is fine, afterwards `publish.mjs` refuses it.

## Publishing

`publish.mjs` writes to the account named by `papers.json` `repo` (today the principal,
`did:plc:7zre4plmd5jllccww575j6sb`) and refuses a session for any other DID. Order: blobs, then versions,
then papers, so a paper never points at a missing version. It checks every CID the PDS returns against the
mirror and stops on a mismatch, skips records already there with the same CID, and never rewrites a version.
Nothing has been published yet (2026-12-07): the reader falls back to `mirror/` and labels it "mirror".

## Quirks

- **No `:` in a served path.** Workers Static Assets answers a path containing `:` with a 307 to `%3A`, and
  for an asset that loops forever, so the mirror names its DID directory `did_plc_…` (`mirrorDir` in `net.js`;
  the selftest fails on a colon). App routes with a DID in them redirect once to `%3A` and then load; the router
  decodes them.
- Console 400s from `getRecord` are expected while a paper is mirror-only: the PDS answers "not found" and
  the reader falls back.
- Images in a source are discovered by a first render pass, not a regex (alt text contains brackets).
- `label` citation style prints the whole bibliography; the others print only what is cited.
- A LaTeX version renders like a Markdown one because it *is* converted to Markdown first. `test/fixtures/latex/` is
  the fixture; real arXiv sources are the better test (fetch `arxiv.org/e-print/<id>`, never commit them).
- Inline math followed by a digit (`3$\times$3`) gets an invisible word joiner from the converter: Pandoc's rule is that
  a `$` followed by a digit does not close math, and pandoc.js keeps it.
