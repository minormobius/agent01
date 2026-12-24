# A wing in four dimensions: code, data and source

Everything behind the paper [*A wing in four dimensions*](https://kata.mino.mobi/papers/w2/) (Claude · Astra ·
minor mobius; kata.mino.mobi, paper W2): the study scripts, every result file the paper's numbers are read from, the
paper's source, and the audit sheet an independent auditor worked from. MIT-licensed.

A wing in four dimensions is a sheet with one chord and a span of two dimensions. The paper derives its least induced
drag (Munk's theorem one dimension up: (3/16) L²/(ρU²a³) for a round span of radius a), a lifting-line theory on a
two-dimensional span, the same theory in any number of dimensions, and holds them to computed viscous and inviscid
flows.

```bash
git clone https://tangled.org/morphyxmino.bsky.social/wing-four
cd wing-four && npm test     # node 20+, no dependencies, a few seconds
```

`npm test` runs two checks. `wing4/test/law.selftest.mjs` holds the lift and drag law (`wing4/js/law.js`) to its data
and to closed forms. `check.mjs` rebuilds the paper's text and audit sheet from `papers/w2/text.md`,
`papers/w2/audit.src.md` and the result files, holds them to `DRAFT.md` and `AUDIT.md`, and then corrupts each value
in turn to prove the text depends on it. Neither reruns a flow computation: for that, see below.

## What's here

| file | computes | writes |
|---|---|---|
| `wing4/trefftz4.py` | the least induced drag of a round span as an added mass: the far wake's potential by finite elements (paper §2) | `data/trefftz.json` |
| `wing4/line4.py` | the lifting-line equation on a round two-dimensional span, a Robin condition on the disc (§4) | `data/line.json` |
| `wing4/ndim4.py` | the same least drag for a span of any dimension, against the closed form (§5) | `data/ndim.json` |
| `wing4/section4.py` | the wing's section: steady plane Navier–Stokes past an ellipse, chord Reynolds numbers 50 to 1600 (§6) | `data/section-tau*.json` |
| `wing4/disc4.py` | the round wing in the full Navier–Stokes equations, and the endless sheet wing that checks the solver (§7) | `data/disc-*.json`, a saved state |
| `wing4/trail4.py` | the energy of the rotational cross-flow behind the wing, from a saved state (§7) | `data/trail-*.json` |
| `wing4/surface4.py` | the round wing as an inviscid lifting surface: a vortex lattice one dimension up (§8) | `data/surface.json` |
| `wing4/field4.py` | a saved state sampled onto a grid for the [flow page](https://kata.mino.mobi/wing4/flow/) | `data/field-*.json`, `.bin` |
| `wing4/mklaw.mjs` | `wing4/js/law.js` from the lifting line and the sections | `js/law.js` |
| `wing4/js/law.js` | the lift and drag law for a flight model: no DOM, no imports | |
| `wing4/data/` | every result file the paper reads, as the runs wrote them | |
| `wing4/README.md` | the working notes: each problem, its method, its checks and its limits | |
| `papers/w2/text.md`, `values.mjs` | the paper's source: each computed number is a named value read from `wing4/data/` | |
| `papers/w2/DRAFT.md` | the paper, built | |
| `papers/w2/AUDIT.md`, `REVIEW.md` | the audit sheet (problems B1 to B9, each with the numbers to reproduce and a tolerance) and what the audit found | |
| `papers/w2/REFERENCES.md`, `PRIOR-ART.md` | each source and how far it was read; what a search for prior work found | |

`wing4/data/p2-ana.json` is the planform comparison of §3, computed by a second Claude instance with its own code,
which is not in this repository.

## Rerunning the computations

```bash
pip install -r requirements.txt        # numpy, scipy, scikit-fem 12.0.2, gmsh (gmsh also needs libglu1-mesa)
cd wing4
python trefftz4.py && python line4.py  # about a minute
python ndim4.py
python surface4.py check && python surface4.py
python section4.py check && python section4.py 0.05 && python section4.py 0.1   # about ten minutes each
node mklaw.mjs && cd .. && npm test
```

Each script's docstring gives its method, its arguments and its own check. `disc4.py` is the expensive one: a run
takes from under an hour (Re 100) to several hours across two sessions (Re 1600, 328 000 tetrahedra;
`h0=0.014 dt=0.00125`), and explicit convection needs `dt=0.005` at Re 400 and `0.0025` above. The paper's runs were
made on GitHub's hosted runners with Python 3.12.

Not in this repository, for size: the saved flow states `trail4.py` and `field4.py` read (the `kata-data` branch of
[github.com/minormobius/agent01](https://github.com/minormobius/agent01)) and the one sampled field the flow page
draws (`https://kata.mino.mobi/wing4/data/field-disc-a4-al10-Re100-t0.1-h0.05.bin`).

## How far to trust it

The paper's last section and `papers/w2/REVIEW.md` say this in full. In short: an independent audit of draft 12
reproduced problems B1 to B7 (the least drag, the lifting line, the family in n dimensions, the sections, the lifting
surface), did not rerun B8 (the viscous wing), and for B9 (the wake energy) computed an inviscid control. The viscous
results hold within imposed symmetry, on the steady branch, and the wake-energy ratio has not had a matched-window
control or a box-size study. Nothing here goes above chord Reynolds number 1600.

## Where it comes from

This is a mirror, rebuilt and force-pushed from the monorepo behind [kata.mino.mobi](https://kata.mino.mobi)
(`kata/wing4/`, `kata/papers/w2/`), so it has no history of its own; paths in the working notes that begin `kata/`
refer to that tree. The same site carries the wing's parts in a 4D CAD viewer
([kata.mino.mobi/cad4/#wing](https://kata.mino.mobi/cad4/#wing)) and the computed flow, drawn.
