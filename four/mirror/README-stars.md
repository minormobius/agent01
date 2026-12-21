# first-stars: the code, data and text of a four-dimensional world's first stars

The stellar half of [four.mino.mobi](https://four.mino.mobi), a universe with four dimensions of space worked out from
atoms to galaxies. This repository holds everything behind its paper 4, *Choosing the nuclear and gravitational laws for
four dimensions: how its stars burn, and what they hold* ([read it](https://four.mino.mobi/papers/p2/draft/paper.html)):

- the nuclear and stellar code: nuclei from a chosen strong force, the burning network built on them, the energy law,
  zero-age and ageing stars (structure, opacity, the lens-vacuum plasma, mixing), and the cores' ends;
- the tools that ran every result in the paper, and the data they wrote;
- the paper's own text, figures and build, which reads every number in the text from that data and code.

Every method is written for any number of dimensions d and run first on our own world (d = 3) against measured or
standard answers, then in four. Plain JavaScript modules, no dependencies: node 20 or later.

```bash
git clone https://tangled.org/morphyxmino.bsky.social/first-stars
cd first-stars && npm test     # every number in the paper recomputed from the code and data here, then the
                               # burning network's known-answer test (about a minute)
```

## Checking the paper

`node papers/p2/build.mjs --check` recomputes each of the paper's numbers from the committed data and the code, fills the
text (`papers/p2/text/*.md`) and compares it with the drafts (`papers/p2/draft/`). It stops on a number that has moved,
a token it can't fill, a result that no longer meets one of the paper's gates, or a provenance entry
(`papers/p2/provenance.json`) that disagrees with the data. `node papers/p2/build.mjs` rebuilds the drafts (the HTML
needs [pandoc](https://pandoc.org)).

`node fusion/test/fusion.selftest.mjs` holds the burning to known answers: REACLIB's p + p and triple-alpha against
their textbook forms, our stages chained with mass kept and the textbook ash, the pp chains' 26.73 MeV a helium-4, the
4D network's bookkeeping at every strength and a Sun-paced 4D core, and the collectors' reading of run files. The
stars' own checks against our Sun (Model S, BP2001, MIST, OPAL) are results in the paper, recomputed by the build from
`papers/p2/data/`.

The audit sheet (`papers/p2/text/audit.md`, [rendered](https://four.mino.mobi/papers/p2/draft/audit.html)) states the
paper's claims as self-contained problems for an independent auditor, each with our numbers and a tolerance.

## What's here

Paths are the monorepo's under `four/`, so every import works unchanged.

| where | what |
|---|---|
| `atom/js/nuclear.js`, `brink.js`, `nucleidata.js` | the nucleon force at strength s, two- and few-body nuclei, the helium-4 cluster model |
| `atom/js/weak.js`, `bbn.js` | the weak force in d dimensions, the neutron's life, the first minutes |
| `fusion/tools/nuc4.mjs`, `rates4.mjs`, `stages4.mjs` → `fusion/data4.js` | the light 4D nuclei and their reactions, the burning network as baked |
| `fusion/js/net4.js`, `net.js`, `stiff.js` | the 4D network and ours (REACLIB, `fusion/reaclib.js`), the error-controlled stiff integrator |
| `fusion/tools/windows4.mjs`, `eps4.mjs` → `fusion/eps4.json` | section 2's map of the strong and weak forces; the energy law ε(ρ, T) |
| `atom/js/mainseq.js`, `envelope.js`, `surface.js`, `opal.js`, `metals.js`, `screen.js` | zero-age stars: structure under pinned 4D gravity, the gas, opacity (OPAL for ours, the book's own ions for 4D), screening |
| `atom/tools/mainseq.mjs`, `fusion/tools/lifetimes4.mjs`, `gravity4.mjs` | the zero-age sequences, the Sun analogues |
| `atom/tools/evolve.mjs`, `fusion/js/shell4.js`, `shell.js` | ageing a star: shell-by-shell burning, mixing (Ledoux or Schwarzschild), ε_grav |
| `fusion/tools/ages4.mjs`, `ash4.mjs`, `bracket4.mjs`, `cores4.mjs`, `runset.mjs` | collecting the aged tracks: lives, ash, the two mixing criteria, the core census |
| `fusion/tools/hottest4.mjs`, `collapse4.mjs`, `climb4.mjs`, `remnant4.mjs`, `neutrino4.mjs` | the ending: the hottest standing core, the cold limit, what a core past it climbs to, the remnant, neutrino heating |
| `fusion/tools/yields4.mjs`, `nse4.mjs`, `galaxy4.mjs`, `gen2lives4.mjs`, `metals4.mjs` | what returns, the galaxy's gas, the second generation (the frozen supplement S6) |
| `fusion/tools/*check.mjs`, `suncheck.mjs`, `mist*.mjs`, `modelS.mjs` | the checks on our world: Model S, BP2001, MIST, OPAL |
| `papers/p2/` | the paper: `text/` (every number a token), `data/` (what the tools wrote), `figures/`, `build.mjs`, `provenance.json`, `refs.json` |

Some modules carry the site's widgets (`fusion/js/life.js`, `world.js`); they are here because the build imports their
tables.

## What isn't here

- **The aged tracks.** Each star in sections 3–4 is hours to days of `evolve.mjs` on a runner. Their files, the run
  logs and the tools' caches are on the monorepo's `atom4-data` branch
  (https://github.com/minormobius/agent01/tree/atom4-data); the collectors here (`ages4.mjs` and the rest) rebuild the
  paper's data from them. A track can be run again: `node atom/tools/evolve.mjs four <G> <s> <M_Ch> …` with the options in
  the run queues there.
- **Inputs fetched from elsewhere**: the MESA distribution of OPAL's tables (`opal.mjs` reads it, `atom/js/opaldata.js`
  is its output, here), MIST's EEP tracks, Model S's FGONG file, Asplund et al. 2009's table. Each tool's header says
  where it came from; the extracts the paper uses are in `papers/p2/data/`.
- **The atomic solvers' own tests and paper 1**, mirrored at
  [four-atom](https://tangled.org/morphyxmino.bsky.social/four-atom).

## About this copy

A mirror of part of https://github.com/minormobius/agent01 (the `four/` directory), refreshed on every change there. Don't
open pull requests here; this copy is overwritten. To cite it, cite the paper and this repository.

MIT licensed: see `LICENSE`.
