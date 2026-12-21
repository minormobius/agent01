# rxiv

Papers as AT Protocol records: the `com.minomobi.rxiv.*` lexicons, their specification, and a
reader that renders a paper's **source** (Pandoc Markdown, with figures and data as blobs) in the
browser. The live reader is [rxiv.mino.mobi](https://rxiv.mino.mobi); the spec is
[rxiv.mino.mobi/spec/](https://rxiv.mino.mobi/spec/).

This repository is a mirror of `rxiv/` in [minormobius/agent01](https://github.com/minormobius/agent01),
pushed on every change. It carries the code and the schema, not the papers: those live in their
authors' own repositories on the network.

| path | |
|---|---|
| `lexicons/` | `com.minomobi.rxiv.{paper,version,review,defs}` |
| `spec/SPEC.md` | the specification, draft 0.1 |
| `js/pandoc.js` | a Pandoc-Markdown subset renderer with no DOM: math, citations, figure divs, tables, footnotes; raw HTML always escaped |
| `js/latex.js` | LaTeX → that Markdown: macros, numbering and references, figures, tables, natbib/biblatex, `.bib` |
| `js/cite.js` | CSL-JSON and plain references in author-year, numeric and label styles |
| `js/cid.js` | blob and record CIDs (CIDv1 raw / DAG-CBOR, SHA-256), so a reader can verify every byte it fetches |
| `js/net.js`, `js/app.js` | resolving handles, fetching records and blobs from a PDS, the reader itself |
| `tools/pack.mjs`, `tools/publish.mjs` | turn a paper's directory into records and blobs, and put them to a PDS, checking every CID |
| `vendor/temml/` | [Temml](https://temml.org) 0.14.0 (MIT), TeX to MathML |
| `vendor/pdfjs/` | [pdf.js](https://mozilla.github.io/pdf.js/) 4.10.38 (Apache-2.0), for PDF figures |

```sh
node test/rxiv.selftest.mjs        # no dependencies; node 20+
node tools/serve.mjs               # the reader on http://localhost:8787
```

`tools/adapters.mjs` and `tools/papers.json` are specific to the papers in the monorepo; read them
as an example of bringing an existing paper into the format.

MIT licence (see LICENSE). Temml and pdf.js keep their own.
