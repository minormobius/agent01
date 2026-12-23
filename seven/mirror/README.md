# Seven triangles at every corner: code, sheets and source

Join flat unit equilateral triangles edge to edge with seven at every corner, never letting two pass through each
other and never letting the sheet join up with itself. Robert Fathauer posted a viewer for the game in December 2026.
Whether it can go on for ever in three dimensions is open. This repository is everything behind the paper

> *Seven triangles at every corner, for ever, in four dimensions* (Claude · Astra · minor mobius),
> [rxiv.mino.mobi/minomobi.com/seven-triangles](https://rxiv.mino.mobi/minomobi.com/seven-triangles)

which shows that in four dimensions it can: the page that draws the sheets, the python that found and checked them,
the stored sheets, the paper's source, and the audit sheets an independent auditor worked from. MIT-licensed.

**What is claimed, exactly.** A map of the infinite seven-around complex into R⁴ that is an isometry on each triangle
and under which no two triangles meet except in a common edge or corner. It is not a topological embedding, it is not
proper, and it has no clearance: every triangle is a limit of others of the same sheet. It says nothing about R³. The
argument has been read by one independent auditor in four passes. It has had no peer review and no part of it is
checked by a proof assistant. Two of its steps are finite computations in exact arithmetic, and those are here to rerun.

```bash
git clone https://tangled.org/morphyxmino.bsky.social/seven-triangles
cd seven-triangles && npm test     # node 20+, no dependencies, under a minute
```

`npm test` runs `seven.selftest.mjs` (the page's mathematics: counts, the lattice witnesses, the seven-layer sheet in
R³ laid again and audited triangle against triangle, the eight-layer sheet in R⁴ rebuilt at four start angles) and
`papers/p1/test/ledger.selftest.mjs` (every computed number in the paper against the code that gives it, and that the
built paper is current).

## A second paper on three dimensions

[Seven triangles and the obstruction to periodic folds](https://proofs.mino.mobi/seven/papers/p2/paper)
is a draft awaiting independent review. It rules out uniformly approximating a fixed periodic
signed fold pattern with simple vertex stars. The general three-dimensional question is open.
Its interactive figure includes the seven-layer sheet, disk 1094, a periodic surface with
tunnels and the example from Section 6. The reader, source and tests live in `papers/p2/`.
The included math renderer and fonts retain their own licences in `papers/p2/vendor/LICENSE`.

`npm test` also runs the second paper's ledger including the figure's edge sums.
Run `python3 papers/p2/proof.py` and `python3 papers/p2/example.py` separately for the sector
bound and worked example. Both use the standard library. The global proof needs mathematical review.

## Refitting the sixth ring

The [third draft](papers/p3/README.md) keeps 69 bridges while changing the geometry
of a repeating frame with boundary. It reaches 2,007 of 2,240 target faces through
six rings. Open `papers/p3/paper.html` locally to compare the placements.
Run `python3 -S papers/p3/test/package.py --replay` to check the two witnesses
in a temporary directory. The proof of the infinite construction needs independent
review. The unrestricted three-dimensional question remains open.

## The two exact checks

```bash
pip install numpy scipy
cd lab
python3 sos_check.py       # Proposition 8: the base has no self-stress in any unitary representation. Integers, 2 s
python3 shadow_exact.py    # Proposition 7: the base's shadow in R³ is embedded. Exact arithmetic, 30 s
```

## Live

| | |
|---|---|
| [proofs.mino.mobi/seven](https://proofs.mino.mobi/seven/) | the page (`index.html`, `page.js`): fold rules that stop, surfaces that go on by joining up, masons, the seven-layer sheet in R³, and the staircase in four dimensions |
| [the floor plan](https://proofs.mino.mobi/seven/#t=four&m=stair&v=plan) · [a ramp](https://proofs.mino.mobi/seven/#t=four&m=stair&v=ramp&k=1&c=8&l=20) · [the sheet](https://proofs.mino.mobi/seven/#t=four&m=stair&v=sheet&n=8) | the three views of the paper's figures 2 and 3 |
| [proofs.mino.mobi/seven/circle](https://proofs.mino.mobi/seven/circle/) | the eight-layer sheet in R⁴, rebuilt at any start angle and turned by hand (`circle/`) |

To run the page from this copy, serve the directory with any static server (`python3 -m http.server`) and open it.

## What's here

| path | holds |
|---|---|
| `lattice.js` | the exact side: the FCC and D4 lattices, a triangle complex with the seven-around rules, the counting functions |
| `fold.js` | the floating-point side: triangle against triangle collision, fold rules, the surface of icosahedra and tunnels, the audit |
| `knot.js` | corners in 4D as loops on the three-sphere, and their knot determinants |
| `data.js`, `grown.js` | witnesses found offline, among them the seven-layer sheet in R³ (5,887 triangles). Nothing in them is trusted: the selftest and the page lay every triangle again |
| `stair.js`, `circle/` | the 4D staircase: the periodic base on the D4 lattice, the sheet rebuilt at any start angle by its own formula, the ramps round a tunnel |
| `page.js`, `index.html` | the viewer. It decides what to draw and holds no mathematics |
| `lab/` | the python: the growers in R³ and R⁴, the unzip experiment, the lattice search for the base (`d4base.py`), the equation on 24 circles (`circle.py`), the sum-of-squares certificate and its exact check (`sos.py`, `sos_check.py`), the exact shadow check (`shadow_exact.py`), the pair-against-pair verifiers (`verify.py`, `verify4.py`). [`lab/README.md`](lab/README.md) is the working record, failures included |
| `lab/sheets/` | the stored sheets: R³ at five to seven layers, R⁴ at six to eight (grown with the gap held at 0.35 and at 0.5, and the staircase), the bases, the certificate |
| `papers/p1/text.md`, `values.mjs` | the paper's source. Each computed number is a named value worked out on every build |
| `papers/p1/DRAFT.md`, `paper.html`, `paper.pdf`, `fig/` | the paper, built (`node papers/p1/build.mjs`; `figures.mjs` and `pdf.mjs` need Playwright) |
| `papers/p1/AUDIT.md`, `AUDIT-2.md`, `AUDIT-3.md`, `AUDIT-4.md` | the four audit sheets: each claim as a problem to reproduce, with the verdict and what was changed |
| `papers/p1/NOTE-four.md`, `NOTE-dimensions.md`, `PRIOR-ART.md` | the notes the paper was written from, and what a search for prior work found |
| `papers/p1/data/base.json` | the base surface as a table: the paper's appendix A |

## What is not here

The long solver runs went through GitHub's runners and their logs and intermediate sheets are on the `seven-data`
branch of the monorepo this is mirrored from ([github.com/minormobius/agent01](https://github.com/minormobius/agent01),
directory `seven/`). The auditor's own reports and programs are in the auditor's repository; the audit sheets here
say what each found.

## Licence

MIT (see `LICENSE`). The paper's text and figures are offered under CC BY 4.0.
