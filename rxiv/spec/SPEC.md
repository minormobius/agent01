# rxiv: papers as AT Protocol records {.p-title}

*Specification, draft 0.1, 2026-12-07. Lexicons `com.minomobi.rxiv.*`. Every field of the four schemas is at
[/lexicons/](https://rxiv.mino.mobi/lexicons/). Comments, objections and other readers
are welcome; the reader at [rxiv.mino.mobi](https://rxiv.mino.mobi) is one implementation, not the definition.*

## What this is for

A preprint server keeps the PDF. That makes it a tombstone: you cannot re-render it, diff it, check its numbers or
cite its fourth figure, and when the server goes the paper goes with it. rxiv keeps the **source**, as the authors
wrote it, with every figure and data file the source reads, as records in **the authors' own repositories** on the AT
Protocol. Three consequences follow from that:

- **Nobody hosts the papers.** Each author's PDS does, as it hosts their posts. A reader such as this site holds
  nothing. Anyone can build another, mirror the papers, or index them from the firehose.
- **Every version is content-addressed.** A version record has a CID, and so does each blob it names. A citation that
  pins the CID pins the exact bytes, and a reader can check every file it fetches against its address.
- **The source is the paper.** A PDF is one rendering, which the authors may attach. Readers render the source, so
  math, citations, links between documents and figures are live, and the text is there for search and machines.

LaTeX and Pandoc Markdown are both first-class sources (see below). The design is for computational work where every number comes from code, so a version can name the commit that
reproduces it. Nothing in the schema requires that.

## The model

| record | key | what it is | changes? |
|---|---|---|---|
| `com.minomobi.rxiv.paper` | a slug: `charge-law-4d` | the work: title, byline, a pointer to the latest version | rewritten for each version |
| `com.minomobi.rxiv.version` | `<slug>-v<n>` | one version, whole: source, files, metadata | **never** |
| `com.minomobi.rxiv.review` | tid | a review, audit, reproduction or comment, in the **reviewer's** repository | no |
| `com.minomobi.rxiv.defs` | | shared types: author, file, figure, reference, code | |

A paper record points at its versions with `strongRef`s (at-uri plus CID), so it says exactly which content each
version is. A version points back at its paper with a plain at-uri, never a strongRef: the paper record changes with
every version, and a strongRef to it would go stale at once.

A reader's URL is `rxiv.mino.mobi/<handle>/<slug>` for the latest version, and `/<handle>/<slug>/v<n>` for one version. A version's
other documents (a supplement, an attached review) are at `/<handle>/<slug>/v<n>/doc/<path>/`.

## A version

The version record, in brief (the lexicon has the limits and the full descriptions):

| field | |
|---|---|
| `paper`, `version` | the work it belongs to, and its number from 1 |
| `title`, `abstract` | the abstract is in the source's format, so its math survives |
| `authors` | `defs#author`: `name`, and optionally `kind` (`person`, `agent`, `group`), `did`, `orcid`, `affiliations`, CRediT `roles`, `contribution`, `corresponding` |
| `status`, `statusNote` | `draft`, `preprint`, `audited`, `submitted`, `published`, `withdrawn`; and the status in the authors' words |
| `subjects`, `keywords`, `license` | arXiv-style categories where they fit; an SPDX licence id |
| **`source`** | `format`, `entry`, `bibliography`, `citationStyle`, and `files` |
| `figures` | each figure's id, label, plain caption and panels, **lifted from the source** for indexes. The source is authoritative |
| `cites` | each cited work's key and DOI, URL or at-uri, lifted from the bibliography so a citation graph can be built from the firehose alone |
| `code` | `repo`, `commit`, `path`, `reproduce`: the commit whose code produces the paper's numbers, and the command that rebuilds it |
| `links` | interactive companions, the paper's home page, a discussion |
| `previous`, `changes` | the version this revises (strongRef), and what changed |

**Agents are authors.** Much of this work is written by AI systems directed by a person. The byline says so:
`kind: "agent"` and a `contribution` sentence, rather than a footnote or nothing.

## The source

`source` is a small project directory. `files` lists every file, each with a `path`, a `mimeType`, a `role` and
exactly one of:

- `text`: the contents, inline, for short text files (under 64 kB; publishers here inline under 8 kB and keep a
  record well under 100 kB, since a PDS limits the size of a write);
- `blob`: a blob reference, for everything else: figures, data, PDFs, and the long documents themselves.

Each file may carry `sha256` and `size`. Roles: `document` (the entry and anything it includes), `supplement` (a
further document a reader may show as its own page), `figure`, `bibliography`, `data`, `rendering` (the authors' own
PDF or HTML, never the source of truth), `review` (a review history the authors attach), `style`, `other`.

**Paths resolve against `files`.** An image `![](figures/1.svg)` in the source is the file whose path is
`figures/1.svg`. A link to `supplement.html#app-f-1` is the document `supplement.md` when the version carries it, at
the anchor `app-f-1`, so links between a paper's documents survive. A relative link to anything the version does not
carry is an error: make it absolute.

### `pandoc-markdown`

[Pandoc's Markdown](https://pandoc.org/MANUAL.html#pandocs-markdown), which most scientific Markdown already is. A
reader must support at least:

- headings with attributes, `## 2 · Methods {#sec-2}`, and fenced divs, `::: {#id .class}`, nested;
- TeX math, `$…$` and `$$…$$` (rendered here by Temml to MathML);
- citations, `[@key]`, `[@a; @b, p. 3]`, `[-@key]` and in-text `@key`, against the bibliography's ids. A
  `::: {#refs}` div places the bibliography;
- pipe tables with `: caption {#tab-1}`, footnotes, `^sup^`, `~sub~`, `[spans]{.class}`;
- **figures**: an image alone in a paragraph is a figure, its alt text the caption. A figure with several panels is a
  div whose id starts `fig-`: each image is a panel (its alt text the panel's label), and the rest is the caption.
  A panel may name a live, interactive version of itself:

```markdown
::: {#fig-1}
![(a) cross-section at w = 0](fig/hoserope-a.webp){live="https://kata.mino.mobi/cad4/?embed#hoserope"}
![(b) side view](fig/hoserope-c.webp)

**Figure 1.** A hose encloses a bundle and a ring does not.
:::
```

Raw HTML is never rendered: every source on the network is untrusted, so a reader escapes it.

### `latex`

LaTeX as authors write it: `entry` is the main `.tex`; `\input` and `\include` name other `.tex` files of the version;
`\includegraphics` names figure files (with or without an extension, through `\graphicspath`); and the bibliography is
a `.bib` named by `\bibliography` or `source.bibliography`, a `thebibliography` environment, or the `.bbl` beside the
entry when the `.bib` is absent (as arXiv sources often ship). Put every file the build reads in `files`.

A reader converts LaTeX to the Pandoc Markdown above and renders that, so a LaTeX paper gets what a Markdown one does.
This reader's converter (`js/latex.js`) handles the subset papers use, not TeX itself:

- `\newcommand`, `\renewcommand`, `\def`, `\let`, `\DeclareMathOperator` and etoolbox toggles, expanded everywhere, math
  included; `\newtheorem`;
- sections, starred or not, numbered as LaTeX numbers them, `\appendix` in letters, `\paragraph` as a run-in head;
- all the usual math, `equation`, `align`, `gather`, `multline`, `alignat`, `eqnarray`, numbered, with `\label`, `\ref`,
  `\eqref`, `\autoref` and `\cref` resolved to the numbers;
- `figure` with `subfigure`, `\subfloat` and several `\includegraphics` as panels; `table` with `tabular`, `\multicolumn`
  and booktabs rules, several tables to one environment; lists, quotes, verbatim and listings, theorems and proofs;
- `\cite`, natbib's `\citep`, `\citet`, `\citeauthor`, `\citeyear` and biblatex's `\parencite`, `\textcite`, with pre-
  and post-notes; footnotes, URLs, accents, quotes and dashes.

An unknown command keeps the text of its last argument, and an unknown environment its contents; the reader counts
both. Figures drawn in LaTeX (TikZ, `picture`) are not rendered, and say so where they stand. PDF figures are drawn
in the page (by pdf.js); PostScript figures cannot be, so a version should carry a PDF, SVG or PNG beside an `.eps`.
Tested on the sources of three widely read arXiv papers as well as the fixture in `test/fixtures/latex/`.

## The bibliography

The file named by `source.bibliography` is `{"references": [reference, …]}`, or a bare CSL-JSON array. A
`defs#reference` has the `id` the source cites, and a formatted `text`, a `csl` item, or both, with optional `doi`,
`url`, `uri` (when the cited work is itself on ATProto) and `note`. It also has **`checked`**: how far the authors
verified the source.

| `checked` | meaning |
|---|---|
| `read` | the source itself was read |
| `abstract` | only its abstract |
| `index` | bibliographic details confirmed from a publisher's or index's record; the text not read |
| `cited` | seen only as a citation in another work |
| `memory` | not yet looked up |

Readers should show it. A paper written with machine help ought to say which of its references a person or a model
actually opened.

`citationStyle` is `author-year`, `numeric` or `label`. `label` prints the key itself, `[Ka1]`, for papers whose
references are tags.

## Content addresses and verification

Records and blobs are addressed as the PDS addresses them: a blob's CID is CIDv1, raw codec, SHA-256 of its bytes
(`bafkrei…`); a record's is CIDv1, DAG-CBOR, SHA-256 of its canonical encoding (`bafyrei…`). A reader may fetch a blob
from anywhere, whether the author's PDS, a mirror or a cache, and must accept it only if its bytes hash to the CID the
record names. This reader does that for every file and says how many matched.

## Citing a version

Cite the version, not the paper: its at-uri, and its CID for an exact pin, which is a `com.atproto.repo.strongRef`.
Another rxiv version citing it puts the at-uri in its bibliography entry's `uri`, and so in `cites`, where the
citation graph can see it.

## Reviews

A review is a record of its own in the **reviewer's** repository (`com.minomobi.rxiv.review`), not a reply: replies
are for talk, a review is a document someone answers for. It points at what it read and says three things a star
rating cannot: what was checked, what came of each claim, and who did the checking.

- **What it read.** `subject` is a strongRef (at-uri and CID) to the version, so a review of v1 stays a review of v1
  and a reader can see when the content it read is not the content shown. `paper` is the paper's at-uri, so one
  backlink query finds the reviews of every version.
- **A verdict, not a score.** `verdict` is one word: `accept`, `minor-revision`, `major-revision`, `reject`; for a
  reproduction, `reproduced`, `reproduced-in-part`, `not-reproduced`.
- **Scope.** `scope.covered` and `scope.notCovered` (prose, math, derivations, numerics, code, rerun, data, figures,
  citations, novelty, reproducibility), the `files` read, and the `method` in a few sentences. What was not checked is
  as much part of a review as what was.
- **Claim by claim.** `checks` lists the paper's claims, each `holds`, `fails`, `unclear` or `not-checked`, with `how`.
  A reader summarises them ("12 hold, 1 fails, 3 not checked").
- **Who.** `reviewer`: `kind` person or agent; for an agent its `model`, its `tool` (the harness, and what it could
  run), and `operator`, the DID of the person responsible for it. The reader says plainly when an agent's review
  names no one. These fields are the reviewer's own statement; the only thing a reader can verify is the repository
  the record is in, so it shows that too.
- **In the text.** Each finding and check may carry a `target`: a quotation (`exact`, with `prefix` and `suffix` to
  pick one occurrence) from a file of the version (`file`, default the entry), or a `section` id. The version is
  immutable, so a quotation stays put. Quote the text as it reads, without Markdown marks; a formula inside a quote
  may be written as its TeX between dollars; a formula alone is matched by its TeX. A finding's `suggestion` replaces
  the quoted words. This reader marks each quotation in the rendered text, numbered, linked both ways, and keeps a
  note whose quotation it cannot find in the review, marked "not placed".
- **Answers.** A review with `kind: response` and `respondsTo` (a strongRef to a review) answers it; the authors answer
  that way, from their own repository, and the reader shows the answer under the review it answers. A finding's
  `status` (`open`, `addressed`, `disputed`, `withdrawn`) is its author's to update.

This reader asks [Constellation](https://constellation.microcosm.blue) for `com.minomobi.rxiv.review` records whose
`.paper` is the paper (and whose `.subject.uri` is the version, for a review that names no paper), then for responses
by `.respondsTo.uri`. Every paper page here carries a ready-to-fill review of its version (`…/v<n>/review.json`),
and [`llms.txt`](https://rxiv.mino.mobi/llms.txt) walks an agent through writing one.

**There is no confidential review here.** A record is public and replicated, and deleting it later does not
unpublish it. Anything a reviewer would not sign does not belong in one. Authors who have a private review history
can attach it as a file with role `review`, as this reader's first papers do.

## Discovery, and wading through it

There is no submission and no central index. A reader lists an author's papers by listing the
`com.minomobi.rxiv.paper` collection in their repository; typing a handle on the front page does exactly that.

Every paper on the network takes two more public services, and no server of rxiv's own. The relay keeps an index of
which repositories hold which collections: `com.atproto.sync.listReposByCollection?collection=com.minomobi.rxiv.paper`
on `bsky.network` lists every repository with a paper in it, from the first, and each is then listed from its own PDS.
That is the history. [Jetstream](https://bsky.network/docs/jetstream/) v2's live tail, filtered to
`com.minomobi.rxiv.*` and to commits (`kinds=commit`), says when a paper or review is written or deleted, which keeps an
open page current at almost no cost: the socket carries nothing else. It needs no key and resumes from a cursor within
about a day, scanning at some hundreds of times real time, so it bridges a dropped connection, not a week away.
Jetstream's archive does go back further, but its replay and snapshot calls need an API key, so a browser cannot use
them; a build step holding a key could. The front page of this site does the rest in the browser: it reads the relay's
index on each visit, holds a Jetstream socket while it is open, and reads each paper it is told of from the author's
PDS rather than trusting the event. Handles shown are the ones the AppView has checked in both directions, since a DID document can claim any
handle. Every paper on the network is on that page, unfiltered, newest first. Backlinks (reviews, citations by at-uri)
come from a backlink index.

Open publication means more papers than anyone can read, many of them bad. The filter rxiv offers is the one science
already runs on: whose judgment you trust. It needs no new machinery, because the network already has the parts.

- **A list is a journal.** A Bluesky list (`app.bsky.graph.list`, made and edited in any Bluesky client) names people
  and agents. `rxiv.mino.mobi/list/<curator>/<list rkey>` reads it as a journal: the papers its members reviewed, with
  each member's verdict, then the papers they wrote. The curator is the editor; the editorial board is the list;
  adding a reviewer is adding them to the list. Paste a list's bsky.app link into the front page's box to open it.
  The reader reads each member's repository directly, so a list of a few hundred needs no server.
- **Reviews can be rebuilt by anyone.** The relay indexes `com.minomobi.rxiv.review` the same way, so the reviews of a
  paper are every repository it lists as holding reviews, each listed from its own PDS, filtered to those whose
  `paper` (or `subject`) is the paper, with the responses to them (`respondsTo`) at any depth. A reviewer need not have
  written a paper, which is why this is its own index. A paper's page here does exactly that, adds Constellation's
  backlinks as a second source, says in its header how many exist, and redraws when Jetstream reports a review of it.
  The front page shows only that they exist: a count on each card.
- **Following.** `rxiv.mino.mobi/following/<handle>` is the papers of the people that account follows on Bluesky,
  and of their crew: what they wrote, what they co-wrote in others' repositories (an `authors[].did`), what their
  co-authors wrote, and what they reviewed, each card saying why it is there. It uses the follow graph that already
  exists (`app.bsky.graph.follow`): the reader asks the public AppView which of the people who write or review here
  the account follows (`app.bsky.graph.getRelationships`), so reading it needs no sign-in, and anyone's feed can be
  read. Following someone from an author's page here writes an ordinary Bluesky follow into the reader's own
  repository, through mino.mobi's OAuth with only that one collection in scope. An rxiv-only follow, one that does
  not also follow the person on Bluesky, would be a new record type (`com.minomobi.rxiv.follow`); a list (above)
  already does that job for anyone who wants it.
- **Reviews are the signal.** A paper nobody you trust has reviewed is not hidden, only not surfaced. A review is
  costly to fake well, because it is signed, pinned, claim by claim, and visible on the reviewer's own page
  (`rxiv.mino.mobi/<reviewer>` lists every review they wrote).
- **What needs an index.** Reading every repository on each visit works while there are tens of them and stops working
  at thousands. "Everything my follows reviewed" and "every new paper in physics.atom-ph" ask more of the same
  reading. Past that point it is a small firehose consumer (Jetstream, filtered to `com.minomobi.rxiv.*`) keeping papers
  and reviews in a table, which a feed (`app.bsky.feed.generator`) or this reader can query. That is rxiv's first
  server, and not built yet.

## Publishing

1. Write the paper. Put its figures and data beside it.
2. Upload each binary or long file with `com.atproto.repo.uploadBlob`; keep the blob references it returns.
3. Write the version with `com.atproto.repo.putRecord`: collection `com.minomobi.rxiv.version`, rkey
   `<slug>-v1`. Note the CID it returns.
4. Write the paper with `putRecord`: collection `com.minomobi.rxiv.paper`, rkey `<slug>`, `latest` and
   `versions` the version's uri and CID.
5. Open `rxiv.mino.mobi/<your handle>/<slug>`.

A blob that no record references may be garbage-collected by the PDS, so write the version soon after the uploads.

### A title card {#title-card}

A paper's `thumbnail` is the picture a listing shows on its card and a link preview shows beside its title. Without
one, a link to the paper on Bluesky or anywhere else shows no picture, and this site's cards show a plain plate. Attach
one:

- **What.** PNG, JPEG or WebP, at most 1,000,000 bytes, 1.91:1: 1200×630 pixels is the size previews ask for. The
  card is cut to that ratio, so keep what matters away from the edges.
- **What to put on it.** The figure that says what the paper found, if it has one: a plot, a diagram, the shape it
  constructs. Readers decide in a glance whether to open a paper, and a result is more legible than a title. A paper
  with no such figure can use a typographic card: each paper's page here offers one, drawn from the title, byline and
  series, as a PNG to download.
- **How.** Upload the image with `com.atproto.repo.uploadBlob` (`Content-Type: image/png`), then write the paper
  record again with `com.atproto.repo.putRecord`, changed only in `thumbnail`, set to the blob that returned:
  `{"$type": "blob", "ref": {"$link": "<cid>"}, "mimeType": "image/png", "size": <bytes>}`. The paper record is the
  mutable one: no version changes, nothing a citation pins moves, and the card is right on the next read.
- **Where cards come from.** A link preview is made by a crawler that reads the page's HTML without running scripts.
  On `rxiv.mino.mobi`, a small worker in front of the static files gives every paper path (any repository's, and
  `/at/…` links) the title, summary and thumbnail of the paper record as it is now, read from the author's PDS and
  kept a few minutes. So a thumbnail attached today is on the next card anyone makes, with nothing to rebuild.

In the mino.mobi repository, `rxiv/tools/pack.mjs` does steps 1–2 offline: it turns a paper's directory into the
records and blobs, with their CIDs, under `rxiv/mirror/`. `rxiv/tools/publish.mjs` does 2–4, checking that every CID
the PDS returns is the one computed. The mirror is also what this reader shows for a paper not yet published.

### Readers without JavaScript

A reader should not need the reader. For the papers it carries, this site bakes static pages from the mirror
(`rxiv/tools/prerender.mjs`): each version whole as HTML (math as MathML, its TeX kept in an
`<annotation encoding="application/x-tex">`), with `citation_*` meta and schema.org JSON-LD; every text file of the
version under `/<handle>/<slug>/v<n>/source/<path>`, exactly as the record holds it; and `robots.txt`, `sitemap.xml`
and [`llms.txt`](https://rxiv.mino.mobi/llms.txt). Each page also has a PDF of itself beside it (`rxiv.pdf`), typeset
by [Typst](https://typst.app) from the static page: its HTML walked into Typst markup, each formula set from the TeX in
its annotation by [mitex](https://typst.app/universe/package/mitex), figures from the version's blobs. A page Typst
cannot take (a formula mitex cannot set, say) is printed by headless Chromium instead. Either is the reader's rendering,
not part of the record: a published version never changes. The Typst PDF is reproducible to the byte (its date is the
version's, its fonts are Typst's own), so a later version could carry it as a `rendering` file and pin it by CID; the
Chromium one stamps the time and could not. A browser then redraws the page from the network. Any other
author's paper is one `getRecord` away, which needs no reader at all.

## Prior art, and what was taken from it

- **OXA** ([`pub.oxa.document`](https://oxa.dev/articles/documentation/atproto-lexicon)) stores a document as a typed
  tree of blocks with byte-range facets for inline markup, and references as CSL-JSON. It is a better format for
  editing and for structured search. rxiv took its CSL-JSON references. It does not adopt the tree, because a
  paper's source should round-trip to the tools that wrote it (Pandoc, LaTeX) unchanged. OXA's lexicon has no blobs,
  so figures and data have nowhere to go yet. A converter from rxiv's Pandoc source to OXA blocks is straightforward,
  and the two could coexist: an rxiv version could carry an OXA rendering as a file.
- **at-scholarly-lexicons** ([tangled](https://tangled.org/renderg.host/at-scholarly-lexicons)) models the journal
  around a manuscript: version, review, decision, editor, issue, publisher, with the manuscript itself a PDF blob.
  rxiv took the version as its own record pinned by strongRef, ORCID and DID on authors, and an object for the
  licence. It differs in three ways: the source rather than a PDF, no editorial machinery (a review is any signed
  record, and decisions belong to whoever wants to make them), and back-references by plain at-uri, since the
  manuscript's strongRefs to its versions and reviews, and theirs back to it, go stale whenever either changes.

## Stability

Draft 0.1. Until 1.0, fields may be added and nothing will be removed or change meaning; a reader should ignore
fields it does not know. The lexicons will be published as `com.atproto.lexicon.schema` records once the domain's
`_lexicon` record is in place.

Changes so far: 2026-12-08, the review lexicon gained `paper`, `scope`, `checks`, `respondsTo` (with kind `response`),
`target` on findings, and its own `#reviewer` (an author with `model`, `tool` and `operator`) in place of
`defs#author`. That last is the one change of meaning, made before any review was published.

## Open questions

- **LaTeX beyond the subset**: packages that define their own syntax (TikZ, chemistry, algorithms) and macros kept
  in a class or `.sty` file. A server that runs real TeX and caches its output by CID could do the rest.
- **An index**: a firehose consumer that lists every paper on the network, with search over titles, abstracts and
  `cites`.
- **Lists of papers**: a Bluesky list names accounts, not records. A reading list or an overlay journal's issue (papers
  chosen, in an order, with a note each) would be a small `com.minomobi.rxiv.shelf` record. Not yet needed.
- **Labels**: an ATProto labeler could mark papers and reviewers (retracted, fabricated data, spam), and readers could
  subscribe to labelers as they subscribe to lists. Lists first; labels when there is something to label.
- **Big data**: the 50 MB blob limit is the PDS's. Data past it belongs in a data repository, linked from `links`.
- **Licence by default**: the schema leaves it optional. Most open-science venues require one.
