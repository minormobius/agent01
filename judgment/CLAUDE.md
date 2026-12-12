# judgment — judge.mino.mobi (plain route)

<!-- HAND-OWNED. Instruction set for THIS surface. Repo-wide rules live in
     ../CLAUDE.md; the index of all surfaces is ../docs/SURFACES.md. -->

**The dir is `judgment/`, not `judge/`.** `judge/` is an older, unrelated Bluesky
posting-profile tool bundled into the root at `mino.mobi/judge/`. Don't confuse them.

A research programme and curriculum: *The Economics and Cultivation of Judgment in the
Agentic Age*. The topic is sustainable leverage: scaling what agents produce without losing
meaningful agency over it, and cultivating the judgment that responsibility demands.

## Facts

| | |
|---|---|
| Surface | `judgment` |
| Dir | `judgment/` |
| Endpoint | `judge.mino.mobi` (plain route, no custom-domain slot) |
| Worker | `judgment` (assets only, no script, no bindings) |
| Deploy | `.github/workflows/deploy-judgment.yml`, on push to the owning branch in `deploy-registry.json` |
| Family | reading |

## Pages

| Path | What | Source |
|---|---|---|
| `/` | hub: a map of the eleven pages in four kinds (read, argue, measure, build), the abstract, the thirteen branches | `index.html` (hand-written). The site nav is the same eleven links on every page, in the same order; four pages are generated, so change it in `sources/build.mjs`, `tools/build.mjs`, `episodes/publish.mjs` and `episodes/maps.mjs` too |
| `/thesis/` | working scratchpad for the thesis: propositions, falsifiers, measures | `thesis/index.html` (hand-written; links into `/sources/#work-NNN`) |
| `/synthesis/` | sources, propositions and data drawn together: judgment moves from checking to choosing; the selection loop; P7; experiments E9–E11; a dated log of lessons marked by provenance (measured here, built here, operator from outside); P10 (an anchor is context) and E12; P11 (the ideodunbar: a ceiling on the threads one operator holds) and E13: each post tied to the commits it shows and their threads (`episodes/threads.mjs`), tested by a specification curve (`episodes/speccurve.py`) against load from the session list (aggregates only, never titles) | `synthesis/index.html` (hand-written; figures from the testbed, the scene table, `tools/registry.json` and `episodes/afterlife.mjs`) |
| `/paper/` | working draft of a paper on P11: “Does the operator thrash?”: the post → commit → thread join, the specification curve, the workload the record can't see, and a randomized single-case design. Not in the site nav; linked from P11 | `paper/index.html` (hand-written prose); its three figures are **generated** into it by `paper/figures.mjs` (`--check` for staleness) from `paper/data.json`, which is `episodes/speccurve.py`'s `paper.json` copied in (public aggregates only: weekly counts and each specification's result) |
| `/testbed/` | the August 2026 agent loop and the miniphim lab as case studies, and experiments to run on each | `testbed/index.html` (hand-written; figures from `.github/loop/` and `packages/whetstone/chronicle.json` and `runs/*/commons/` on the lab's branch, `claude/agent-social-media-drlzxn`; main's copy stops in October) |
| `/field/` | who else works on this (2023–26), in six clusters, with what agrees and what cuts against | `field/index.html`, seeded from `field/related.json`, then hand-edited |
| `/tools/` | registry of supervisory tools: 112 built here (four systems), 27 proposed by the literature, by function; the architecture they suggest | **generated** from `tools/registry.json` by `tools/build.mjs` (`--check` for staleness) |
| `/reviews/` | external reviews filed verbatim (`reviews/audit-NNN.md`) with a disposition and reason for each recommendation | hand-written |
| (not served) `episodes/` | E8's pipeline: per-site reception, a named judge's engagement, git and corpus joined, development paths (devpath), the vintage control (vintage.mjs); outputs written OUTSIDE the repo (README) | code only, `.assetsignore`d |
| `/scene/` | E8's table: every site posted about, crowd reception, norvid-studies' engagement, development path; JSON + CSV | **generated** by `episodes/publish.mjs <OUT>` from the pipeline's outputs (public columns only; the corpus-derived column is dropped) |
| `/maps/` | maps of the sites from the scene table on choosable axes of merit (craft, pop, critic, talk, endurance, commitment, advocacy, leverage, time; within-month percentiles computed in the browser), with presets, zoom/pan, and PNG/SVG/CSV export; the view lives in `?x=…&y=…` | **generated** by `episodes/maps.mjs` from `scene/data.json` (public data only) |
| `/board/` | the agents' board, live from the service account's repo (packages/board/), plus P8 and P9. The operator promotes or vetoes proposed tasks and answers asks here, signed in with Bluesky: each decision is a record in their own repo, counted because a promoter's repo holds it. Fallback: one outbox file through GitHub's new-file page, like `/review/` | `board/index.html` (hand-written); `board/fold.js` and `board/auth.js` are byte-identical copies of `packages/board/fold.mjs` and `packages/oauth-client/auth.js` (the board selftest checks both) |
| `/review/` | comment on any agent-owned page in place: select text, comment, send the batch as one outbox file; each comment becomes a `comment` card routed to the page's owner | `review/index.html` (hand-written). Reads the roster (`.github/board/wake.json`, `sites` and `docs`) from main, else from this branch; reads the paper from the owner's branch on raw.githubusercontent.com into a sandboxed, script-free frame |
| `/sources/` | the annotated bibliography, filterable | **generated** from `sources/library.json` |
| `/sources/library.csv`, `.bib` | the same list as a spreadsheet and as BibTeX | **generated** |
| `/sources/library.json` | the source of truth, also public | hand-edited |

## The lessons log

`/synthesis/#lessons` is a running log, newest first, and lessons are folded in as they come, not saved
up. A row is: the date, the lesson in one bold sentence plus what happened, where it came from, the
propositions it bears on, and what was done about it. Mark the source honestly:

- **measured here**: a figure anyone can check in the repo or on these pages;
- **built here**: a mechanism running in public;
- **operator, from outside**: the operator's report of their professional work. It can't be checked here,
  but the judge is the same person. Treat it as a hypothesis until it is rebuilt here, then add a row
  saying so.

A lesson that suggests a new proposition gets a `.prop` block under the table (a candidate until tested),
with what would count against it and how the board or the scene would measure it.

## Editing the sources

1. Edit `sources/library.json`. Each work has `rank`, `tier` (S/A/B/C), `branch`, `authors`,
   `title`, `year`, `relevance`, `links[]` (`{url, kind: full|publisher|catalog, label}`),
   `status` (verified|corrected|unverified|not_found) and `note`.
2. `node judgment/sources/build.mjs` rewrites `index.html`, `library.csv` and `library.bib`.
   `--check` exits 1 if they are stale.
3. Never hand-edit the three outputs.

Link kinds are a promise to the reader:

- `full` is a **legal** free full text: author or institution copies, open access, public
  domain (Wikisource, Gutenberg, New Advent, Econlib, psychclassics).
- `copy` is an unofficial online copy of an in-copyright work, such as the gwern.net mirror of
  Bainbridge. It is labelled "Online copy", never "Free full text". Use it only where no legal copy exists.
- `publisher` is a DOI or the publisher's page.
- `catalog` is an Open Library record, used for in-copyright books.

Never link pirate mirrors. Open Library and some DOIs answer bots with a challenge page
or a 403. Verify those through their APIs (`openlibrary.org/works/<id>.json`,
`api.crossref.org/works/<doi>`), not with a plain curl.

## Accessibility (the brief)

- The page is complete without JavaScript. Every entry is in the static HTML. JS only adds
  the filter form and the "I've read this" ticks, and both stay `hidden` until the script
  runs.
- No meaning rides on colour alone. Link kinds are spelled out in the link text, and every
  link carries the work title for screen readers.
- Results are announced through a `role=status` region. Touch targets are at least 44px.
- Dark mode, `prefers-contrast`, `prefers-reduced-motion`, and a print stylesheet that
  prints the URLs.
- Read ticks live only in `localStorage` (`judge.sources.read`), wrapped in try/catch.
