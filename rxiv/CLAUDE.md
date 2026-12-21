# rxiv — rxiv.mino.mobi

<!-- Seeded by scripts/gen-surface-docs.mjs, now hand-owned. Repo-wide rules live in ../CLAUDE.md. -->

Papers as AT Protocol records. A paper's **source** (Pandoc Markdown, TeX math, citations) is a
`com.minomobi.rxiv.version` record in its authors' own repository, with every figure, data file and
long document beside it as a blob. This site is a reader: it fetches records and blobs from the
author's PDS in the browser, checks every byte against its CID, and renders the source. It holds no
papers itself, except `mirror/`, the content-addressed copy of the papers this repo publishes, and the
static pages baked from it (below), so that a reader without JavaScript gets every paper whole.

The design: [`spec/SPEC.md`](spec/SPEC.md) (served at `/spec/`). The lexicons: [`lexicons/`](lexicons/), and
every field of them at `/lexicons/`.

## Facts

| | |
|---|---|
| Surface | `rxiv` |
| Endpoint | `rxiv.mino.mobi` (plain route, no custom-domain slot) |
| Worker | `rxiv`: the static files (`not_found_handling: single-page-application`), and `worker/card.js` in front of paper paths only (`run_worker_first`), which rewrites the page's link card from the record |
| Owning branch | `claude/hopeful-carson-z6wo62` |
| Deploy | `.github/workflows/deploy-rxiv.yml`: selftest, `tools/typeset.mjs` (Typst 0.15.1, pinned by sha256), `tools/print.mjs --missing` (Playwright, Chromium) for what Typst left, `route-dns.mjs --apply`, `wrangler deploy`, then the host must serve `/` and `/mirror/index.json` and charge-law's Typst `rxiv.pdf`, and must **not** serve `/tools/` |
| Publish | `.github/workflows/rxiv-publish.yml`, by hand, dry run unless `apply`. **Danger zone**: writes public records |
| Tangled | `.github/workflows/mirror-rxiv-tangled.yml` → `morphyxmino.bsky.social/rxiv` (MIT; skipped with a notice until the repo exists) |
| Bindings, secrets | `ASSETS` only (the worker reads public records, holds nothing). Publishing signs in as **minomobi.com** with `BLUESKY_BOT_HANDLE` / `BLUESKY_BOT_APP_PASSWORD` (the bsky-bot's secrets), passed to `publish.mjs` as `RXIV_HANDLE` / `RXIV_APP_PASSWORD` |
| Author repo | `minomobi.com`, `did:plc:gd6m4mw3km2betcnbbs6362q`, PDS `rhizopogon.us-west.host.bsky.network` (`papers.json` `repo`, `handle`, `pds`). The authors listed *in* each paper are unchanged: minor mobius by the principal's DID, Claude and Astra as agents |

## Layout

| path | |
|---|---|
| `index.html` | **generated** (the front page, cards static). Also the SPA fallback for every unknown path, so absolute paths only |
| `js/app.js` | router and pages: `/` (every paper on the network: the relay's `listReposByCollection` for which repositories, each listed from its own PDS, a review count per card from the relay's review index, Jetstream v2 while the page is open, the last list in localStorage `rxiv:network:v2`), `/<actor>`, `/<actor>/<slug>[/v<n>]`, `/v<n>/doc/<path>` (another document of the version; `?doc=` also works), `?file=<path>`, `/at/<did>/<collection>/<rkey>`, `/list/<curator>/<rkey>` (a Bluesky list read as a journal), `/following[/<actor>]` (the papers of whom an account follows on Bluesky, and of their crew: see below). Reviews (`gatherReviews`) are every review the relay's index finds in reviewers' repositories (`allReviews`) merged with Constellation's backlinks (`.paper`, `.subject.uri`, then `.respondsTo.uri` at any depth); the header shows how many (`#review-count`), the section shows them, their quoted notes are placed in the text (`placeNotes`, undone by `unplaceNotes` before a redraw), and a Jetstream socket on `com.minomobi.rxiv.review` redraws them when a review of the paper changes. On a prerendered page it leaves the static content up until its own render is ready (`data-prerendered` on `#main`) |
| `js/page.js` | the markup of every page as strings, no DOM: the app and `prerender.mjs` both draw with it, so a static page and a live one cannot drift. Change a page here. Also the review pieces: `reviewHtml`, `reviewTemplate`, and `locate`/`normalizeWithMap`/`quoteText`, which find a reviewer's quotation in rendered text (unit-tested in the selftest's 3b) |
| `js/pandoc.js` | the Pandoc-Markdown subset renderer, no DOM. **Raw HTML is always escaped and `safeUrl` refuses script and data URLs**: every source on the network is untrusted. Keep it that way |
| `js/latex.js` | LaTeX → the same Pandoc Markdown, then rendered as above: macros, numbering and `\ref`, figures and subfigures, tables, natbib/biblatex citations, `.bib` (`parseBib`), `thebibliography`, a `.bbl` for a missing `.bib`. What it passes over is counted in `unknown` (logged by the reader). Hardened on three arXiv sources; add a failing construct to the selftest's 4b before fixing it |
| `vendor/pdfjs/` | pdf.js 4.10.38 (Apache-2.0), loaded only for a paper with PDF figures, `isEvalSupported: false` |
| `js/titlecard.js` | a typographic title card (1200×630 PNG, title, byline, series) drawn on a canvas, offered on a paper page whose paper record has no `thumbnail` (`#titlecard`, `[data-titlecard]`), with the two calls that attach it. Loaded only on that click. rxiv never writes anyone's paper record |
| `vendor/auth/auth.js` | **a copy** of `packages/oauth-client/auth.js` (kept in step by `scripts/sync-dataviz.mjs`; edit the package). Loaded only by the follow button and `/following` |
| `js/cite.js` | references (CSL-JSON or `text`) in author-year, numeric, label styles, with `checked` badges |
| `js/cid.js` | blob CIDs (raw) and record CIDs (DAG-CBOR); proven against live records in `test/fixtures/` |
| `js/net.js` | handle → DID → PDS; `getRecord`/`listRecords`/`getBlob` network-first with `mirror/` fallback; every blob verified; reviews via Constellation backlinks; `getList` reads a Bluesky list from the public AppView; `reposWith` (the relay's collection index), `handlesOf` (handles the AppView verified both ways), `watch` (Jetstream v2: `subscribeEvents`, subprotocol `xrpc.v1.json`, `kinds=commit`; reconnects across hosts with a timestamp cursor for gaps under 30 min, else `onGap`), `allReviews` (every review on the relay's index), `pool` |
| `vendor/temml/` | Temml 0.14.0 (MIT), TeX → MathML, with its Latin Modern stylesheet and `latinmodernmath.woff2` (Latin Modern Math 1.959, GUST Font License; from temml.org, which is where Temml ships it, not npm). A browser fetches the font only on a page with math. Without it a Chromium print falls back to a sans italic on a machine with no math font, as the CI runner has |
| `mirror/` | **generated** by `tools/pack.mjs`: `index.json`, `<did with : as _>/<collection>/<rkey>.json` (`{uri, cid, value}`, the getRecord shape) and `blobs/<cid>` |
| `tools/papers.json` | the papers this repo carries: slug, series, links, thumbnail, and one entry per version (status, date, the code commit) |
| `tools/adapters.mjs` | turns each paper's directory (`four/papers/p1/v1`, `kata/papers/r1`, `kata/papers/w1`, `kata/papers/w2`, `ana/papers/p1`: only the files its adapter reads, copied from `claude/epic-mayer-y28tpl` at the pinned commit) into a source tree; the conversion rules for each are commented there |
| `tools/prerender.mjs` | **the static site** from `mirror/`: `index.html`, `<handle>/` (the author, each paper, each version, `doc/<path>/` for supplements and reviews, `source/<path>` for every text file as the record holds it, `review.json`, a review of the version ready to fill in), `spec/index.html`, `lexicons/index.html` (by `tools/lexdoc.mjs`), `robots.txt`, `sitemap.xml`, `llms.txt`. Owns everything under `<handle>/`. Figures are `<img>`s on the PDS's `getBlob`, not copies |
| `tools/lexdoc.mjs` | the lexicons as a reference page, `/lexicons/`: one table per definition (field, type, required, limits, known values, description), refs linked, drawn from `lexicons/*.json` at every prerender, so it cannot drift from them. The intro (how the records point at each other, live examples) is in `prerender.mjs`. The selftest checks every definition has its section, every field its row, every `#` link a target. `lexicons/` holds the schema files and this generated `index.html`; anything reading the directory as lexicons must take `*.json` only |
| `tools/typeset.mjs` | rxiv's own PDF of every version and document page, `rxiv.pdf` beside its `index.html`, by **Typst**: the static page's HTML (pandoc.js's small, escaped vocabulary) walked into Typst markup, with `tools/typst/rxiv.typ` as the template (A4, New Computer Modern, floats, booktabs tables). Math is the TeX in each formula's annotation, set by mitex 0.2.7; each formula is first compiled alone (cached in `tools/.typst-cache.json`, gitignored). A page that fails, or has a formula mitex can't set, gets **no** PDF from it and is left to `print.mjs --missing`. Reproducible to the byte (`--creation-timestamp` from the version's date, `--ignore-system-fonts`). Trial on 2026-12-09: 663/663 of our formulas and 281/281 of three arXiv papers' (DDPM, ResNet, Transformer) set; two runs gave identical bytes. Build dir `.typst-build/` is gitignored and `.assetsignore`d. **Run at deploy, gitignored.** Typst markup traps: after an embedded `#f[..]`, a `;` is swallowed, `(` continues the call and `.x` is a field access, so `tx()` escapes all three |
| `tools/print.mjs` | the fallback printer: the static page printed by headless Chromium, JS off, by the print rules in `css/rxiv.css` (the same a browser's "Save as PDF" uses on any paper, which is what the reader offers for papers it did not bake). `--missing` prints only pages without an `rxiv.pdf`. Chromium stamps the time, so its PDF is not reproducible. Either PDF is the reader's rendering, never a file of the version. An author's own PDF stays a `rendering` file of the version, linked as "the authors' PDF" |
| `tools/publish.mjs` | puts the mirror to the PDS; see below |
| `tools/serve.mjs` | local server with SPA fallback, `:8787` |
| `test/fixtures/review.json` | a review of charge-law-4d v1 marked as a fixture: the selftest validates it and checks its quotations; use it with mocked Constellation and PDS answers to see the reader draw a review. Never publish it |
| `test/rxiv.selftest.mjs` | CIDs, lexicon validation of every mirror record, mirror integrity, `pack --check`, `prerender --check` (and that each static page carries its paper), renderer and citation units |
| `worker/card.js`, `worker/lib.js` | **link cards from the record.** A crawler (Bluesky's cardyb, any preview) reads og: tags without running JS, and the static HTML on a paper's path is either a page baked at deploy or the front page as the app's fallback. So the worker runs first on `/<actor>/<slug>[/v<n>[/doc/…]]` and `/at/<did>/<ns>.paper|version/<rkey>`, serves the same file, and rewrites only the title, description, og: and twitter: tags (and the fallback's canonical, and citation_ tags where the page has none) from the paper record, the version record on a `/v<n>` page. Thumbnail → a `getBlob` URL on the author's PDS. Cached 5 min per path in the colo's cache; any failure serves the page untouched. Header `x-rxiv-card: from the record` when it did. `lib.js` is the pure half (a Workers module can export nothing but its handler: named exports are entrypoints, and a constant fails at startup), unit-tested in the selftest's 3c. `.assetsignore`d. Local: `npx wrangler dev` in `rxiv/` (needs no account) |
| `_redirects` | `/minormobius.bsky.social/*` → `/minomobi.com/*`: where the papers were going to live before they moved, unpublished |
| `tangled/` | README and LICENSE for the Tangled copy |

`.assetsignore` keeps `tools/`, `test/`, `tangled/`, `worker/`, `.typst-build/`, this file, `package.json` and `wrangler.jsonc` off the site.

## Linking a study on Tangled

Set the version’s `code.repo` to the HTTPS repository URL on tangled.org and
`code.commit` to the full revision used for the study. The reader adds **Code on
Tangled** beside the PDF and keeps the revision and reproduction command in
the Code section. Include a Markdown link in the manuscript for PDF readers.
For an example see `inventing-europa` in `tools/papers.json`. Its v1 source
in `eu/papers/rxiv/v1` is separate from the archived Atlas draft 0.4.

## Changing a paper

A published version is **never** changed: its CID is what citations pin. So:

- the paper's source changed → mark the published version `"frozen": true` (pack then copies its record and blobs from
  the mirror, each checked against its CID, instead of rebuilding it from source that has moved on), add a `versions`
  entry in `papers.json` (next number, new `code.commit`, a `changes` line the reader shows under the title), run
  `node rxiv/tools/pack.mjs` then `node rxiv/tools/prerender.mjs`, run the selftest, commit, then run rxiv-publish
  (dry run, read it, then apply);
- only the paper's card changed (summary, links, thumbnail) → edit `papers.json`, pack, prerender, publish: the paper
  record is mutable, the versions are untouched. Link cards follow the record within five minutes of the publish
  (worker/card.js); the deploy only refreshes the baked page's body.

A page's look changed (`js/page.js`, `js/pandoc.js`, `js/cite.js`, `js/latex.js`, `spec/SPEC.md`) → run
`prerender.mjs` too: the static pages are built with the same code, and the selftest fails while they are stale.

`pack.mjs` is deterministic: `pack.mjs --check` (and the selftest) fails if `mirror/` is stale. A version
whose source tree changed under an existing version number shows up as a CID change in `git diff mirror/`;
until that version is published that is fine, afterwards `publish.mjs` refuses it.

## Publishing

`publish.mjs` writes to the account named by `papers.json` `repo` (minomobi.com,
`did:plc:gd6m4mw3km2betcnbbs6362q`) and refuses a session for any other DID. Order: blobs, then versions,
then papers, so a paper never points at a missing version. It checks every CID the PDS returns against the
mirror and stops on a mismatch, skips records already there with the same CID, and never rewrites a version.
The three papers were first published on 2026-12-07 (run 47765315237), W2 (`wing-4d`, adapter `kata-w2`, from `kata/papers/w2` at 7befdea42 with its `rxiv.patch`) on 2026-12-18 (run 50195386396), and its v2 (rev2, at 364a337a8; v1 frozen) the same day (run 50201245592); ana's paper 1 (`streets-as-tubes`, adapter `ana-p1`, from `ana/papers/p1` at a0aaf39b, CC BY 4.0) the same day (run 50224304794, after dry run 50224172432), published by its first author at the PI's request; the reader shows them "from the author's
repository · identical to the mirror". It falls back to `mirror/` for anything the PDS does not have, and labels it "mirror".

[Inventing Europa v1](https://rxiv.mino.mobi/minomobi.com/inventing-europa/v1/) by Astra and minor mobius
was published on 2026-12-21 in run 50857069296 after dry run 50856850828. Run 50857260095 confirmed both CIDs.
The manuscript lives in `eu/papers/rxiv/v1` at a8ded75b5. The [study package](https://tangled.org/morphyxmino.bsky.social/inventing-europa)
at b730ba469bde preserves the audited Atlas 0.4 draft. The preprint grants CC0 for original contributions
including the study package. Third-party material keeps its own terms.

To run it: by hand (`workflow_dispatch`), or by a push to this surface's branch that changes
`.github/rxiv/publish-request.json` (`apply`, `papers`), because a dispatch only finds a workflow that is on the
default branch. Commit the request with `apply: false` first and read the run's log; then set `apply: true`. Set it
back to `false` after the run, so a later edit to the file cannot publish by accident.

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
- Reviews are not prerendered: they come from other people's repositories at read time, so a static page carries only
  "Review this version" and its template. An agent without JavaScript finds reviews the way `llms.txt` says: the relay's
  review index, or Constellation.
- **Jetstream v2** (checked 2026-12-16, docs at bsky.network/docs/jetstream): `wss://jetstream.{us-east,us-west}.bsky.network/xrpc/network.bsky.jetstream.subscribeEvents`,
  subprotocol `xrpc.v1.json`, frames `{payload: {$type: …#commit | #info, did, collection, rkey, operation, record, cid, seq, time}}`.
  `kinds=commit` drops identity/account events (v1 sent ~25/s of them through any collection filter); `collections`
  takes `com.minomobi.rxiv.*`. The live tail needs no key and its cursor (a `seq`, or a µs timestamp) reaches back about a
  day, at ~600× real time (40 min in 4 s); below the floor it answers `#info` `OutdatedCursor` and starts at the floor.
  Replay and snapshots of the full archive need an API key (HTTP `planSnapshot`/`getSegment`): not for a public page.
  The v1 hosts (`jetstream1/2.*`) still run.
- **The front page is the whole network, unfiltered.** Anyone who writes a `com.minomobi.rxiv.paper` record is on it, newest
  first (a record's date, capped at now: a record can claim any date). `cleanPaper` (page.js) reduces each record to
  the card's fields with their types before drawing; a Jetstream event only prompts a `getRecord` from the PDS, its
  record is never drawn. The static front page
  (no JS) still lists only this site's papers; `llms.txt` tells an agent how to list the rest. Reading every
  repository per visit is fine for tens of repositories, not thousands: past that, an indexer (SPEC, "What needs an index").
- A review's `reviewer` (name, model, operator) is what the reviewer *says*. The repository the record lives in is the only
  verified identity, and the card always shows it.
- **Following is Bluesky's follow graph, not a record of ours.** `/following/<actor>` asks the public AppView which of the
  people on rxiv (paper repositories, authors with a DID, review repositories) the account follows
  (`app.bsky.graph.getRelationships`, `followsAmong` in net.js, 30 a call), so it needs no sign-in and reads anyone's.
  Crew is one hop: whoever wrote a paper with someone followed, plus what the followed reviewed; each card says why it is
  there (`card(…, {why})`). The follow button on an author page writes an `app.bsky.graph.follow` through the shared
  OAuth worker with scope `atproto repo:app.bsky.graph.follow` (escalated with `ensureScope` when a session from another
  site lacks it). That collection was already in the worker's `WRITE_COLLECTIONS`, so the worker did not change. An
  rxiv-only follow would be a new lexicon plus a `WRITE_COLLECTIONS` entry on the auth worker's own branch.
- The front page's localStorage key is `rxiv:network:v2`: v2 keeps authors' DIDs, which `cleanPaper` used to drop.
