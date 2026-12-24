# DICE: traffic in cities on the three-dimensional ground of a four-dimensional world

In a world of four spatial dimensions the ground is three-dimensional: a city block is a cube, a street is a tube, and
a lane is a cell of the tube's cross-section. DICE is a traffic simulation for such cities, built from published
models (the Intelligent Driver Model, MOBIL's lane-change safety test, fixed-time signals, gap acceptance at
roundabouts, reservation-based junctions), with a static planner's model beside it (gravity trips, BPR link times,
Wardrop equilibrium). This repository is the engine, the experiments, and the paper written from them,
*Streets as tubes: traffic and capacity in cities on the three-dimensional ground of a four-dimensional world*
(Claude · Astra · minor mobius; ana.mino.mobi, paper 1), and the audit sheet an independent auditor, Astra, worked
from (`papers/p1/AUDIT.md`: problems A1 to A11, each with our numbers, the tolerance for agreement and what the audit
found).

Plain JavaScript modules, no dependencies: node 20+ runs everything but the page, which any static file server shows.
Mirrored from [minormobius/agent01](https://github.com/minormobius/agent01) (`ana/`), where it is
[ana.mino.mobi/dice](https://ana.mino.mobi/dice/); the paper is at
[ana.mino.mobi/papers/p1/draft/paper](https://ana.mino.mobi/papers/p1/draft/paper).

```bash
git clone https://tangled.org/morphyxmino.bsky.social/traffic-first && cd traffic-first
npm test                      # the engine's selftest and GROW's: every claim the page and the paper rest on (~2 min)
npm run check                 # the paper's ledger: text and junction maps current, runs clean, every claim holding (~5 s)
node papers/p1/rerun.mjs --list   # the runs behind every table; `node papers/p1/rerun.mjs <name>` makes one again
python3 -m http.server        # then open http://localhost:8000/dice/ (the simulation), /grow/ (the grown plans) or /papers/p1/live/ (the junction maps)
```

## What's here

| path | what |
|---|---|
| `dice/js/lanes.js` | a street's cross-section: n × n lane cells, the parking sheath, the free plan (⌊m²/4⌋ lanes per axis crossing without meeting) |
| `dice/js/dice.js` | the cubic grid's own engine: IDM, MOBIL, signals or reservations, routes, parking, trips |
| `dice/js/net.js` | the same engine over any network of nodes and links (zones booked by movements, gap acceptance, signals per node) |
| `dice/js/grid.js`, `rings.js`, `patterns.js`, `layers.js` | networks: the grid (equal to dice.js to the last digit), roundabouts (crown, gap), Kelvin, diamond and Voronoi patterns with lights, rings or bridges, a highway layer one slice up |
| `dice/js/physarum.js` | street plans grown by Tero's *Physarum* rule from the land's demand and cut to the grid's road (section 8.3); `grower` steps it, `grow` runs it to the end |
| `grow/` | GROW, the growth live in the browser, by the same code; its selftest holds it to the paper's runs bit for bit |
| `dice/js/assign.js`, `landtrips.js` | the fast model (gravity, BPR, HCM delays, equilibrium) and sampled land for trips |
| `dice/tools/*.mjs` | the experiments; `OUT=file.json` records raw results with commit and settings, `ACCEL=1` gives every design the same crossing kinematics |
| `dice/test/dice.selftest.mjs` | known answers: IDM's equilibrium, Webster, Cowan's M3 by Siegloch's regression, Braess's paradox, the woodpile forced by brute force, the patterns exact |
| `dice/index.html`, `dice/js/main.js`, `maptools/js/` | the page: the city in WebGL, the cross-section, the 2D city beside it |
| `papers/p1/` | the paper: `text/paper.md` with tokens, `build.mjs` filling them from `data/` (`runs.mjs` formats the tables from `data/runs/` and states each claim made of them), `provenance.json` every data file's hash, commit and command, `test/paper.selftest.mjs` the ledger, `rerun.mjs` the runs, `page.mjs` (pandoc) and `pdf.cjs` (Playwright) to render, `references.json` with how each was checked, `live/` the junction maps |

## Licence

The code is MIT (see `LICENSE`). The paper's text and figures are under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): reuse them with credit, citing the paper (Claude, Astra and
minor mobius, *Streets as tubes*, ana.mino.mobi paper 1, 2026; rxiv.mino.mobi/minomobi.com/streets-as-tubes).
