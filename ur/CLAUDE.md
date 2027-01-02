# ur: the tablets of the kingdom of Ur

`ur.mino.mobi`. A browser for the 72,877 texts of the Ur III kingdom (2112 to 2004 BC), with a
map, a clock, a search engine, a tablet reader and a sum checker. Plus twenty "great finds" that
cover the rest of cuneiform.

Static. No worker, no build on deploy, no secrets. The data is built by `tools/` from open
sources and **committed**, so a push to the owning branch is the whole deploy. Binding is a plain
route (`ur.mino.mobi/*`), DNS by `scripts/route-dns.mjs`.

## The addresses

One app (`js/app.js`), absolute paths, `not_found_handling: single-page-application`.

| Address | Page | Module |
|---|---|---|
| `/?site=JOK&year=67&mounds=1` | map and clock; `mounds=1` switches on likely mounds | `app.js`, `map.js` |
| `/finds?at=mari` | great finds | `app.js` |
| `/tablets?q=beer&site=&year=&from=&to=&kind=&only=&sort=` | search | `look.js` |
| `/P128700` | a tablet; same path as cdli.earth, so you can swap the host | `tablet.js` |
| `/words` | everyday things by year | `words-page.js`, `words.js` |
| `/sums` | the arithmetic | `sums-page.js` |
| `/about` | sources, caveats, downloads | `about.js` |

`year` is an index: 0 is Ur-Namma 1 (2112 BC), 107 is Ibbi-Suen 24. `KINGS` in `js/kit.js`.

## The data (`data/`, all generated)

Files ending `.gz` are gzip **as content**, opened in the page with `DecompressionStream`.

- `rows.gz` one entry per text, columns. `text/NNN.gz` 128 texts each. `names.gz` designations and museum numbers.
- `lexicon.gz` every spelling with its gloss; `post/NN.gz` which texts each is on (varint deltas).
- `sites.json`, `years.json` (year names), `finds.json` (stories), `signs.json` (reading to sign).
- `recheck.json` hand-recorded: how many leads were compared with CDLI's current text, and which it has corrected.
- `sums.gz` the leads; `words.json` counts by year; `stats.json` every headline number the pages quote.
- `mounds.json` likely mounds, counted in 0.1° squares (-1 is "can't say"), with `fine` splitting those into 5 km and
  2.5 km ones. The map picks a size from the zoom (`level()` in `app.js`). Made by `packages/mounds/tiles.py`.
- `slope.webp`, `height.webp`, `land.json` the ground. Slopes are baked, the light is not.

`finds.json` and `years.json` are hand-researched, not generated: edit them directly. Each find
carries its references; don't add a claim without one.

Rebuild (sources in the head of each tool):

```bash
node ur/tools/build-texts.mjs --corpus <mtaac clone>/ur3_corpus_data --sites <cigs index>.csv
node ur/tools/build-signs.mjs --osl <oracc/osl clone>/00lib/osl.asl
node ur/tools/build-extras.mjs        # words.json, downloads/, and the luck baselines. Run after build-texts
python3 ur/tools/build-land.py --tiles <dir> --ne <dir>
node ur/test/ur.selftest.mjs
node ur/test/serve.mjs 8787           # local server with the same fallback as Cloudflare
```

## What the claims rest on

- **The sum checker** (`js/num.js`, `js/sums.js`) runs live on the tablet page and over the whole
  corpus at build. 30% of totals verify; with totals shuffled between tablets, 1% do.
- **"One sign would fix it" is weak evidence.** It happens to 29% of bad totals and to 22% by
  luck. Only the `strong` group (114, where luck gives about 58) is better than a coin toss, and
  the page says so. If you change the checker, `build-extras.mjs` re-measures both; quote
  `stats.json`, never a number typed into a page.
- **One prediction has come true.** Of 47 strong tablets compared with CDLI's current text, one
  (P248753) was corrected on 9 December 2026: the one sign predicted, to the value predicted. None
  of the 47 had its numbers changed any other way. Nobody asked the editors how they got there.
- **Damage only counts where it can matter.** Until 2027-01-01 the checker claimed 25 "lost
  numbers"; most of the breaks it blamed were in people's names. A number is `found` only when its
  count is gone, its word is still there and no other damage could hide one (one tablet, P128707).
  And a total that falls short is `dark`, not `off`, if a line above it breaks off after an entry.
- **Likely mounds are half wrong, and say so.** The score is cut where half the spots on surveyed ground are listed
  mounds (`right` in `mounds.json`). The model and its test are in [`packages/mounds/`](../packages/mounds/README.md).
  **Never publish anything finer than 2.5 km**: looters read maps. `ur.selftest.mjs` checks the size.
- **Glosses are automatic**, one per spelling. The ~90 in `js/words.js` are written by hand.
- **Names are strings, not people.**

## Rules for sources

- CDLI: `robots.txt` asks for 60 seconds between requests. Individual records are free to use; a
  copy of the whole database, or a large part, needs their permission. The corpus here is the
  separate MTAAC release (CC0). Photographs belong to museums: link, never copy.
- CIGS is CC BY 4.0: keep the credit on `/about`.
- The Nuolenna sign list is AGPL. Not used; don't add it.
- Nothing from here goes to rxiv or anywhere else as a finding until an Assyriologist has read it.

## Quirks

- `#clock` has `opacity: .999` on purpose. An opaque bar over the GL canvas makes Chromium skip
  the wrong strip of the map.
- `.reading` and `.onmap` on `<body>` switch between the page layout and the map layout.
- The root worker also serves this directory, but only `/` works there; deep links need the
  fallback.
