# /seven/ — seven equilateral triangles at every corner

Part of the **math** surface (`math.mino.mobi`). See [`../geometry/CLAUDE.md`](../geometry/CLAUDE.md)
for the pack it belongs to and [`../CLAUDE.md`](../CLAUDE.md) for repo-wide rules.

Join unit equilateral triangles edge to edge with seven at every corner and never
let one pass through another. Can it go on forever? Robert Fathauer posted a viewer
for the game in December 2026 and guessed no. The answer depends on whether the
sheet may join up with itself:

- **May join: yes.** Icosahedra at diamond-lattice sites joined by octahedral
  tunnels (a pseudo-Platonic polyhedron in *The Symmetries of Things*) is a
  seven-around surface that fills space.
- **May not join (the hyperbolic {3,7} tiling folded into space): open.** Mark Howison's
  Berkeley CS285 report (2007) quotes Schwartz and Banchoff calling it open and reaches 810
  triangles. Liu, Kim, Shiau and Séquin (Bridges 2015) reach 1,321 in the paper and 2,197 in
  the talk, with a symmetric sheet centred on a triangle. Lee's infinite {3,7} surface
  (arXiv:2112.10246) is immersed, not embedded. This page's own sheet (`grown.js`) is 7 full
  layers, 5,887 triangles.

**Where it is live.** It belongs to the math surface, whose owning branch has not shipped
it yet. Until it does, `deploy-proofs.yml` stages this directory into the proofs surface at
deploy time, so the live URL is `proofs.mino.mobi/seven/` (unlisted on the proofs index).
There is one source, this directory; nothing is copied in git. `page.js` points the crumb at
whichever host is serving. When `math.mino.mobi/seven/` is live, remove the staging step,
the `seven/**` trigger path and the verify step from `deploy-proofs.yml`, `seven/**` from
the proofs registry entry, and the lines in `proofs/.assetsignore`. The math deploy copies
this directory whole, so keep `seven/lab/` and `seven/papers/` out of what it serves there too.

**Paper 1 is published** (2026-12-20, at the PI's request) as two ATProto records in `minomobi.com`'s repository:
[rxiv.mino.mobi/minomobi.com/seven-triangles](https://rxiv.mino.mobi/minomobi.com/seven-triangles), version 1, status
`audited`, no licence stated. Its home copy is `proofs.mino.mobi/seven/papers/p1/paper.html` with its figures, PDF,
source and audit sheets; `proofs/.assetsignore` keeps the build scripts, tests, probes, plan, `mirror/` and `rxiv/` off.
The code is mirrored to [tangled.org/morphyxmino.bsky.social/seven-triangles](https://tangled.org/morphyxmino.bsky.social/seven-triangles)
(MIT) by `mirror-seven-tangled.yml` on every push that touches `seven/`.

**Paper 2** is a draft for independent review at `/seven/papers/p2/paper`. Its result concerns
uniform approximation to a fixed periodic signed fold pattern with simple vertex stars. The
unrestricted problem in three dimensions stays open. There is no rxiv record for this draft.
The static reader and PDF share `papers/p2/paper.tex`. Edit `reader.html.in` for the page shell.
The viewer loads the same seven-layer sheet and periodic construction as this page. It also
calculates the cancellation on the original 1094 disk and the example in Section 6.
The copy of Temml and its fonts comes from `rxiv/vendor/temml` and keeps its own licences.

From `seven/papers/p2/` run `node build.mjs` for the HTML and `python3 test/package.py` for
the ZIP. Run `pdflatex -output-directory=/tmp paper.tex` twice, then copy the PDF back.
Check with `node test/ledger.selftest.mjs`, `python3 test/package.py --check`, `python3 proof.py`
and `python3 example.py`. The last two verify the local estimate and the example only.
Use `node seven/mirror/build.mjs --check` at the repo root with all new files staged.

**Paper 3** is a computational draft for independent review. It concerns a repeating
frame with boundary on disk 1094. The 2,007-face count refers to the target through
six rings. There are also 635 faces outside the target. Keep the paper's witness
fixed when testing extensions in `lab/`. From `seven/papers/p3/`, rebuild the table
and viewer with `python3 -S tabulate.py` and `python3 -S viewer.py`. Run
`python3 -S test/package.py` to refresh the offline archive, then
`python3 -S test/package.py --replay` and `node test/ledger.selftest.mjs`.
See its README for the PDF sources, integer checks and optional browser test.

The page is a WebGL viewer in the chair44 layout with five tabs: `ends`, `forever`,
`mason`, `4D`, `about`.

## Run this first

```bash
node seven/seven.selftest.mjs    # ~17 s, 217 checks
```

`preflight.mjs` picks it up automatically for changed dirs. After touching the paper: `node seven/papers/p1/build.mjs && node seven/papers/p1/pdf.mjs && node seven/papers/p1/test/ledger.selftest.mjs`.

## Files

| file | holds |
|---|---|
| `lattice.js` | the exact side: FCC (3D) and D4 (4D) lattices, `Sheet` (a triangle complex with the seven-around rules), `disk(n)`, `Stencil` (a closed list of triangles on a torus), `Mason`, `think()`, `stars()`, the counting functions |
| `fold.js` | the floating-point side: `trianglesCollide`, `grow()` (fold rules), `icosaOcta()`, `audit()` |
| `knot.js` | corners in 4D: the loop a corner draws on S³, its clearance, and its knot determinant |
| `data.js` | witnesses found offline (SAT solver, random search). Nothing in it is trusted; the selftest and the page lay every triangle again |
| `grown.js` | the 7-layer never-rejoining sheet grown off the lattice by `lab/`: one position per corner, in `disk(7)` order. Not trusted either; `fold.js` audits it on the page and in the selftest |
| `page.js` | the viewer. It decides what to draw and holds no mathematics |
| `stair.js` | the 4D staircase as the main page shows it, built on `circle/sheet.js` and `circle/data-d4.js`: the floor plan (the periodic base surface: stars, the 56 triangles of a repeat, a block of repeats), how many corners of the sheet lie over each place, the six kinds of six-edge loop round a tunnel, and `ribbon()`, the collar round such a loop followed lap after lap through the endless sheet by the sheet's own formula. No drawing |
| `circle/` | a second page, `/seven/circle/`: the 4D sheet on 24 circles (`lab/circle.py` over the base from `lab/base4.py`), eight layers, turned by hand, over either of two bases: `data-d4.js` (the default: a base on the D4 lattice, from `lab/d4base.py`) and `data.js` (the curved base from `lab/base4.py`, `?base=curved`). Both are written by `lab/export_circle.py` and are not trusted; `sheet.js` rebuilds the sheet at any start angle (no drawing); `main.js` draws it. The slice, twist pad and ana/kata lever are copied from kata's TENTACLE (`kata/tentacle/`, on the kata branch), because a page cannot import across surfaces |
| `lab/` | python (numpy, scipy) that made `grown.js`: the unzip experiment and the growers (`grow.py`; `grow2.py`, which can go back and resume; `finish.py`, the small-step method that closed layer 7), and the four-dimensional side: `four.py` (the grower in R^4), `unzip4.py` (unzip in R^4), `leaf4.py` (a 4D sheet from a formula, edges nearly unit), `circle.py` (the equation on 24 circles that would make it exactly unit), `base4.py` (a periodic base surface in R^4 with no self-stress, for `circle.py --base`), `d4base.py` (the same with every corner on the D4 lattice, by exhaustive search), `sos.py` and `sos_check.py` (a sum-of-squares certificate that the lattice base has no self-stress in any unitary representation of its surface group, and its exact check), `shadow_exact.py` (the lattice base's shadow is embedded, in exact arithmetic), `sheetgap.py` and `verify4.py`. Not served. Long runs go through `.github/compute/seven.json` to GitHub's runners and come back on the `seven-data` branch. Read [`lab/README.md`](lab/README.md) |
| `mirror/` | the Tangled copy: `build.mjs` stages every tracked file under `seven/` at its own path (less this file, the plan and `papers/p1/rxiv/`) with `README.md` and `LICENSE`, and `--check` runs the two selftests in the staged copy. Not served |
| `papers/p1/rxiv/` | the paper as rxiv records: `adapters.mjs` turns `DRAFT.md` into rxiv's source form (its header lists the mechanical changes), `papers.json` is the paper's card, links and versions, `pack.mjs --rxiv <rxiv dir at its PIN> --out <scratch>` packs with the rxiv surface's own `pack.mjs` and checks the records against rxiv's lexicons and `expected.json`. Not served |
| `papers/p1/` | the plan for a paper on this problem ([`PLAN.md`](papers/p1/PLAN.md)), its prior-art note, the argument for d ≥ 5 written out (`NOTE-dimensions.md`), three unaudited arguments about what an endless sheet cannot be and a nearly-unit sheet in R^4 that goes on for ever (`NOTE-four.md`; `probe/rep.py` and `lab/leaf4.py` check its numbers), the first audit sheet (`AUDIT.md`, asked of Astra by board card `c-71dfbed7cf1d4` on `four-d`), the second, for four dimensions (`AUDIT-2.md`, card `c-a0b3edfda7318`), a third for the argument for a unit sheet in R^4 (`AUDIT-3.md`, card `c-e446a0a837c57`), a fourth for the draft paper itself (`AUDIT-4.md`, card `c-7a614b3ce9995`), and `probe/greedy.py`, random growth in d dimensions. Not served. Astra answered all four (2026-12-19 and 20); the verdicts and what was changed are at the top of each sheet. **The paper's draft (draft 3, which answers the fourth audit) is here too**: edit `text.md` only; `values.mjs` is the ledger of its numbers (computed ones worked out on each build, measured ones with the lab command that prints them), `figures.mjs` draws `fig/` (the charts by hand as SVG, and the pictures of figures 1 to 3 by opening `../../index.html` in a headless browser, so rerun it after changing what the page's `ends` → `grown` or `4D` → `staircase` views draw), `build.mjs` writes `DRAFT.md` and `paper.html`, `pdf.mjs` prints `paper.pdf`, and `test/ledger.selftest.mjs` (26 checks) fails if the built files are stale. `data/base.json` is the lattice base as a table, the paper's appendix A |

## What the selftest pins

| claim | value |
|---|---|
| corners at distance n in the never-rejoining sheet | 1, 7, 21, 56, 147, 385 = 7·Fib(2n) |
| triangles in n layers | 7, 35, 112, 315, 847 |
| FCC / D4 points within n steps | 1, 13, 55, 147, 309, 561 / 1, 25, 169, 625, 1681, 3721 |
| FCC: four layers exist (witness, 315 triangles), five cannot | 617 corners needed, 561 points in reach |
| D4: five layers exist (witness, 847 triangles, in the slab \|w\| ≤ 1); counting allows 9 | |
| off the lattice: seven layers exist (`grown.js`) | 5,887 unit triangles, 1,625 finished corners, Euler number 1, no collision by the grid test and again pair against pair, corners not joined by an edge more than 0.05 apart |
| ways to set seven round a lattice point | FCC 120 in 4 shapes; D4 37,728 in 26 |
| closed sheets on the FCC torus (4,4,4) | two, 56 triangles on 24 corners, genus 3 per period |
| icosahedron surface, 125 units | 7,000 triangles, 2,775 full corners, 0 collisions |
| fold rules, 3 rules × 71 angles | all 213 stop on a collision; longest 82 (zigzag, 59°); 151 with dodge at 62° |
| masons | hermit and explorer stop on every seed tested; habit lays 3,000 and has exactly one way on at every open corner |
| unknowns − equations for a closed sheet of 24 corners | −18 in 3D, +2 in 4D |
| knotted corners in 4D | explicit corners of 7 and of 6 with determinant 3 in 24 views, 3 crossings in the plainest; no knotted corner of 5 in 1,000+ tries |
| the sheets on 24 circles (`circle/data.js`, `circle/data-d4.js`) | each: 8 layers, 15,435 triangles, seven at each of 4,264 corners, Euler number 1; all 26,607 edges within 5e-9 (2e-9 on the lattice base) of 1 at four start angles, off by over 2% (5%) without the correction; angles agree along every edge; copies over one base triangle in the same order at all three corners; half a turn more of the start angle gives the same sheet; at four layers the 61 pairs of corners over one place swap order 106 times as the start angle runs through one period π (one turn of the page's ring) |
| the staircase views (`stair.js`) | floor plan: 24 corners, 56 unit triangles to a repeat, 84 edges each on two triangles, periods equal to the lattice base's; most corners over one place by layer 1, 1, 2, 2, 5, 8, 13, 30; every corner within 0.10 of its place on the floor plan; 84 six-edge tunnel loops to a repeat (and none shorter), 14 of each of six kinds, five that settle (matrix trace above 2) and one that climbs (below 2); ribbons of 24 laps round each kind have every edge within 2e-9 of 1; a settling ribbon's angle steps (`turn`) shrink at both ends by the ratio its matrix gives and come to less than eps·pi in all; the climbing one rises at least 0.004 in the fourth coordinate (`rise`) every lap; the fourth-coordinate steps of the three ribbons in the paper's figure 2 are the ones Astra recomputed |
| the lattice base (`circle/data-d4.js`) | every corner lies over a point of D4 and every base edge is a root, in integer arithmetic; the three periods lie across w; corners on the two levels w = 0, 1; the floating point base equals it to 1e-12 |

## Things that bite

- **"Layers" are layers of triangles.** `disk(n)` has every corner within n−1 steps
  finished and the corners at distance n on its rim. Howison's "rings" count
  differently and his table is wrong from the fourth entry (Euler's formula and the
  coordination sequence both give 315 and 847).
- **Lattice triangles are never tested for collision, on purpose.** Every unit
  triangle of FCC is a face of the tetrahedron–octahedron packing, and every unit
  triangle of D4 is a 2-face of the 16-cell honeycomb, so two of them meet in a
  shared face or not at all. What `Sheet` enforces is combinatorial: at most two
  triangles on an edge, one fan per lattice point, a ring that closes only as the
  seventh. A lattice point used by two different parts of the sheet is refused by
  `linkOk`.
- **`linkOk` needs the fan count.** Without `v.n + 1 + fans <= 7` a corner can reach
  seven triangles as two open fans, which is not a finished corner and crashes
  `ringOf`.
- **The habit mason's guarantee is the closed list, not luck.** `Stencil.complete()`
  checks the torus sheet has no open edge. Then every corner of the unrolled surface
  has all seven triangles on the list, and the selftest checks each open corner has
  exactly one completion. Period (4,4,4) and (4,4,8) are found in under a second;
  (4,6,6) and larger blow the `think()` budget, though a SAT solver finds them.
- **The habit mason joins the sheet to itself.** It answers the "may join" case. No
  mason here never rejoins and provably never stops, and the page says so. Do not
  word it as solving the open problem.
- **`grown.js` is a finite sheet and settles nothing about forever.** Seven layers is where
  the lab's procedure has got to, not where the sheet must stop. Do not word it as progress on the
  open problem beyond "seven full layers exist". To replace it, run the lab and
  `export_page.py`; the selftest takes the layer count from the file.
- **The unzip idea is recorded in `lab/README.md`, with its failures.** It works for 2 to 4
  layers, jams at 5 in that solver, and is not a first-order effect. The page says so in
  one bullet of the about tab.
- **Fold rules are this page's own**, not Fathauer's presets (his growth rule is not
  published). The three rules are a sample, not a classification.
- **The knot check is a determinant**, so it can prove a loop knotted but not
  unknotted. "Trefoil" is justified by determinant 3 together with a view that has
  only three crossings. Clearance is sampled; the stored corners clear by 0.23 and
  0.055, far above the sampling error at m = 200.
- **Explored offline and deliberately not claimed on the page**: unit-triangle
  realisations of Klein's quartic in R⁴ (a 2-parameter family exists numerically;
  200 samples all self-intersect), a finite closed surface on D4 (box 3⁴ is UNSAT,
  4·4·4·3 did not finish in 25 minutes). Whether the open problem is easier in 4D is being measured in
  `lab/` (`four.py`; first results in `lab/README.md`, "Four dimensions"): six layers with the gap still at 0.82, eight with it held at 0.35, eight at 0.498 with it held at 0.5 (`lab/sheets/four_held50_8.json`), eight at 0.597 with it held at 0.6 (`lab/sheets/four_held60_8.json`), and nine at 0.249 with it held at 0.25 (`lab/sheets/four_held25_9.json`, 40,432 triangles). The last two were found after version 1 of the paper, so they are not in it.
  Finite sheets; not on the main page. (The staircase sheet is: see `4D` under "The page".)
- **`circle/` shows a computed sheet and checks only edge lengths.** That triangles do not cross was checked offline
  (`lab/verify4.py`, eight layers at start angle 0.3); the page says so and says it is not a proof. With the slice
  squared up the storeys lie on top of each other in the shadow, which is correct: they are apart along w. The page holds
  the sheet's mean height still (`hold` in `sheet.js`), so one turn of the ring returns it exactly; the ring shows twice
  the angle because the family has period pi. To change the sheet, rerun `lab/export_circle.py`.
- **As the ring turns, storeys pass through each other.** Two corners over one point of the base coincide when the
  angle is a fixed point of the loop between them: hundreds of times a turn at five layers. At those angles the sheet has
  joined up with itself, so "never rejoining" holds for all but a countable set of start angles, and at a good angle
  the storeys still come close (the page's bottom line shows the closest two). Do not word the page or the notes as if
  turning the ring were a motion through embedded sheets.
- **Version 1 of the paper is published and cannot change.** Its record pins `DRAFT.md`, the figures, `paper.pdf`, the
  audit sheets and the notes as they were at commit `bf35b6301` (run 50691764727, after dry run 50691494809). Any edit
  to one of those files changes what `rxiv/pack.mjs` gives, so it stops with a CID mismatch against `expected.json`:
  that is the guard, not a bug. A changed paper is **version 2**: add a `versions` entry to `rxiv/papers.json` (new
  `code.commit`, a `changes` line), mark version 1 `"frozen": true` and put its record and blobs into the scratch
  mirror from the PDS before packing (rxiv's packer copies a frozen version from the mirror; ours starts empty),
  rerun `pack.mjs --write`, read the diff of `expected.json`, then publish through
  `.github/rxiv/seven-publish-request.json`: `apply` false first, read the log, then true, then back to false.
  `paper.html` is not in the record (its toolbar links and og: tags changed after publishing). The link card is
  `papers/p1/og.png` (drawn by `og.mjs` from the page's `sheet` view), the paper record's thumbnail: that record is the
  mutable one, so a new card or summary is a republish of it alone (run 50692774210 did exactly that), not a version. Do not rerun `pdf.mjs` unless
  a new version is intended: Chromium stamps the time, so the bytes change.
- **Proposition E in `papers/p1/NOTE-four.md` is an audited argument, not a published theorem.** Its two finite
  parts are exact (`lab/sos_check.py`, 2 s; `lab/shadow_exact.py`, 30 s; neither is in the node selftest) and
  Astra re-derived both. Astra would defend the result with repairs to Lemmas 2 and 4, which are made, and said so again of the paper's Theorem 1 in the fourth audit. Word it
  as that: one independent audit, no peer review, no formal verification. And word the result exactly: no two
  triangles meet except in a common edge or corner. It is not a topological embedding, not proper and has no
  clearance: every triangle is a limit of others of its own sheet. It says nothing about R^3.
- **A ramp's step is measured in the fourth coordinate, at returns to the walk's first corner.** `ribbon().rise` is that;
  `ribbon().turn` is eps times the angle's step alone, which is what the 1/λ² ratio is about, and only in the limit at
  either end. Draft 2 printed `turn` as if it were the height step; Astra caught it. Laps are not exact copies shifted
  along w: the correction moves a returning corner sideways by up to 0.015.
- **No sheet of the construction lies in a slab, and the bad start angles are dense.** Both are Astra's arguments
  (fourth audit), written into the paper's sections 7 and 8 by us and not read back. The slope of a sheet can still be
  made as small as wanted; the two do not conflict.
- **The base being a lattice is not the sheet being one.** `data-d4.js` has its base on D4 exactly. The sheet's corners
  are on no lattice (Proposition A in `papers/p1/NOTE-four.md`), and an exact base is one of four things a proof needs.

## The page

- `#t=<tab>&m=<mode>&s=<seed>&a=<angle>` permalinks the view.
- `ends`: three fold rules with a fold-angle slider, a scrub over the laying order,
  a bar chart of triangles-before-stopping by angle (tap to pick), `lattice`,
  the four-layer FCC witness with the room table, and `grown` (`m=free`), the
  seven-layer sheet from `grown.js` with a layers slider.
- `forever`: the icosahedron surface (audited live, collisions included) and the two
  lattice surfaces, at 1, 27 or 125 units.
- `mason`: hermit, explorer, habit, long habit; seeded. The habit mason pauses at
  12,000 triangles to spare phones.
- `circle/` (its own page): kata's conventions. `?base=curved&a=<angle>&n=<layers>&frame=square|wup&dist=<d>&play=1`;
  `window.CIRCLE4` exposes the state for tests.
- `4D`, mode `staircase` (the default): the sheet of `papers/p1` in three views, `#t=four&m=stair&v=plan|ramp|sheet`.
  `plan` is the periodic base surface, one side blue and the other orange (the shader's `uBack`, which a scene sets
  with `back`). `ramp` (`&k=<tunnel 1-6>&c=<laps each way>&l=<lift>`) is the collar on one side of a six-edge loop round
  a tunnel, followed for laps both ways, with each corner moved along the tunnel by its height in w times the lift and
  the walk itself drawn as a red rod. `sheet` (`&n=<layers>`) is the eight computed layers with each corner drawn at
  its place on the floor plan and colour counting the corners over that place. The lift is not a projection: it
  magnifies the height above the floor plan only, and the note under the picture says so. Ribbons go beyond the eight
  layers that were checked for crossings; the page says the crossing check covers the sheet view only.
- `4D`, the other modes: the five-layer D4 witness as a shadow (a rotation in the plane of w and the
  body diagonal, then drop w), and the knotted corners of 7 and 6 drawn as their loop
  on S³ under stereographic projection.

## Explorer collection

The header links to `seven/explore/`. Its directory is in `library.js`. The two motion tracks and three individual poses are exact copies of `papers/p22/view.json` and `papers/p22/poses.json` on the research branch. Regenerate them with `python3 -S view.py` and `python3 -S triple.py --write` in Paper 22, copy both into `explore/` as `tracks.json` and `poses.json`, and run `node seven/mirror/explorers.selftest.mjs`. The three individual poses have no interpolation. The two sweeps use 81 samples each. The historic views and Lattice Lab are self-contained under `explore/history/` and `explore/lattice/`.
