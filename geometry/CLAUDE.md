# math — math.mino.mobi

<!-- SEEDED by scripts/gen-surface-docs.mjs from deploy-registry.json.
     This file is now HAND-OWNED — edit it directly; the script will not
     overwrite it. It is the instruction set for THIS surface. Repo-wide rules
     live in ../CLAUDE.md; the index of all surfaces is ../docs/SURFACES.md. -->

Hub for the extremal-geometry pack. Family-resemblance table sortable by era, technique, status — and an explicit roadmap of next entries (szemerédi–trotter, heilbronn, borsuk, viazovska, ...). Read this first if you want the lay of the series.

## Facts

| | |
|---|---|
| Surface | `math` |
| Dir | `geometry/` |
| Endpoint | `math.mino.mobi` |
| Type | frontend |
| Owning branch | `claude/math-label-and-law` |
| Deploy | `.github/workflows/deploy-math.yml` |
| Uses | — |
| Provides | — |

Machine-readable entry: [`deploy-registry.json`](../deploy-registry.json) → `surfaces[]` where `surface == "math"`.

## How it works

Math/explainer pack (grows beyond geometry): hub geometry/ + scattered top-level explainer dirs + elements/. conjectures/ is a math-NATIVE new member (data-driven index of 193 open conjectures ranked by difficulty — the modelled odds each still stands in 2126 — with per-conjecture context pages, plus the CONJECTURE MACHINE at /generate: a generator that mints new statements from the same grammar and an executable REALITY ENGINE that actually runs them over small cases before a solvability oracle rates them; engine.selftest.mjs + reality.selftest.mjs gate both. Canonical URL math.mino.mobi/conjectures/, NOT served by root — no cross-link rewrite needed since it uses relative links). DEFERRED on-split work: the OTHER (root-shared) members cross-link by ABSOLUTE https://mino.mobi/<x>/ URLs — rewrite those to relative in all members + the hub, THEN carve these dirs out of root.serves + deploy-root.yml paths so root stops shipping them.

## Deploy status

MANAGED — additive launch via deploy-math.yml (Worker `math`, custom_domain math.mino.mobi). Members are STAGED from root at build time, not moved; root still serves the canonical mino.mobi/<x>/ URLs so nothing breaks.

## The geometry pack (`/geometry/` + siblings) — interactive math explainers

Single-file static canvas pages on extremal-geometry results, sharing a scaffold (crumb → mino.mobi, accent colour, sister crossref, tabs, docs). Hub at `/geometry/` (sortable resemblance table + roadmap in `geometry/IDEAS.md`). Members: `erdos`, `guthkatz`, `hadwiger`, `runner`, `kakeya`, `capset`, `szemeredi-trotter`, `heilbronn`, `borsuk`, `viazovska`, `cohomology`, `voronoi`, `arnold`, `szilassi`, `csaszar`, `equivelar`, `chair44`, `grad`, `commit`, `seven`; plus the adjacent `/elements/` periodic-table mandala. Pure static — deploy with the root Pages site. When adding one: follow `geometry/IDEAS.md` anti-patterns, validate the math in the commit body, add to the root `index.html` PROJECTS array, and re-run `scripts/generate-search-catalog.mjs` + `scripts/generate-og-card.mjs`.

## `/conjectures/`: claimed resolutions (`claims.js`)

`data.js` was written on 2026-07-24 and lists open problems only. **`claims.js`**
(hand-edited, `window.CONJECTURE_CLAIMS`) records what has been *claimed* since,
keyed by conjecture id: kind (proof, disproof, partial), what exactly is claimed
against the index's own statement, the date, the source, the papers, whether a
Lean formalization is published, and what the claim does not cover. The index
shows a dashed pill under the name and a "claimed since" filter chip. Each
`c.html` page gets a "Claimed since this entry was written" panel.

- **A claim never edits an entry.** Status and odds stay as written until a
  result is accepted (refereed, or checked independently). Only then move it
  out of the list or change its status.
- The first pass (2026-12-10) covered the openai/math release (mapped by
  reading every family's summary and abstracts; proofs.mino.mobi's `conj` flag
  marks those families) and other claims from 2024 to Dec 2026, every one resolved
  at its primary link (arXiv's API, a clone, or a fetch). Five predate the
  entry and were missed when it was written (unit distance, Borsuk 63, Jacobian,
  cycle double cover, lonely runner); their caveats say so.
- Left out on purpose: abc, Bombieri–Lang and Skolem, announced on 2026-12-07
  with only Lean statements ending in `sorry`; and Zauner, where the sources
  disagree about scope.

```bash
node conjectures/claims.selftest.mjs   # every key in data.js, kinds, dates, sources, paper dirs and Lean flags against proofs/data.js
```

## `/cohomology/` — the one page with its own engine module

`cohomology/` breaks the pack's single-file rule on purpose, following
`conjectures/`: the maths lives in **`cohomology/hodge.js`** (an ES module the
page loads with `<script type="module">`) so that **`cohomology/hodge.selftest.mjs`
imports the exact same file the browser runs**. There is no second copy to drift.

Run it before touching anything in that directory:

```bash
node cohomology/hodge.selftest.mjs   # ~20 s, 362 checks over 18 mesh configs
```

It asserts, per configuration: the complex is manifold and every face is
counterclockwise; d₁∘d₀ = 0; ω = exact + coexact + harmonic to machine
precision; the three summands are mutually orthogonal and Pythagoras holds;
d₀ᵀh = d₁h = 0; b₁ from the Euler characteristic equals both the number of voids
punched *and* the numerically measured rank of the harmonic space; ∮h is
constant on a homology class while ∮dα is identically zero; the period matrix is
nonsingular and its dual basis satisfies ∮ₖhₘ = δₖₘ; and the Whitney
interpolation drawn on screen integrates back to the cochain it came from.
`scripts/preflight.mjs` picks it up automatically for changed dirs.

Things worth knowing before editing the engine:

- **The mesh is a structured staggered lattice, not a Delaunay.** An earlier
  Bowyer–Watson version was O(n·T) and took minutes at the densities the slider
  offers. The lattice is O(n), and — more importantly — deleting a connected
  disk of triangles from a disk adds exactly 1 to b₁ every time, so the topology
  is not left to a filtering heuristic. Circular voids come from projecting the
  rim vertices onto the circle afterwards; the rim is found from **edge
  incidence**, never a distance threshold (missing one rim vertex leaves a
  visible notch), and every vertex move is rejected if it would invert a
  triangle.
- **`mesh.b1` is always measured**, never the requested hole count. `buildMesh`
  retries with a nudged seed if they disagree, but reports what it got.
- **h is never solved for.** It is ω minus the two projections, which is why the
  ledger's residuals are evidence rather than assertion. Don't "improve" this by
  projecting onto a harmonic basis — it would make the certificate circular.
- Both Laplacians are applied as compositions of `applyD0`/`applyD0T` and
  `applyD1`/`applyD1T` rather than assembled, so a change to an operator cannot
  desynchronise from its Laplacian.

## `/voronoi/` — the second engine module, and the pack's procgen entry

`voronoi/` follows `cohomology/` in breaking the single-file rule on purpose:
the engine is **`voronoi/life.js`**, an ES module the page loads with
`<script type="module">`, so **`voronoi/life.selftest.mjs` imports the exact file
the browser runs**. Same rule, same reason — no second copy to drift.

```bash
node voronoi/life.selftest.mjs   # ~1.5 s, 154 checks
```

Conway's Game of Life on a periodic Voronoi tessellation. `B3/S23` is a fact
about squares having eight neighbours, so the rule is restated as a *fraction*
of whatever neighbourhood a cell drew (4–8 sides, mean exactly 6) — a
generalisation that specialises back to Conway on a degree-8 Moore grid, which
the selftest holds it to cell-for-cell against a naive implementation.

It is also where this pack keeps a **procgen** page: two seeds generate
everything, a permalink reproduces a universe bit-for-bit, and a hunt tab rolls
soups until one clears an explicit emergence score. Six specimens found by an
offline sweep ship in `specimens.js` and are re-measured from their own links by
the selftest on every run.

Full notes, and the four things not to break in the engine, are in
[`../voronoi/CLAUDE.md`](../voronoi/CLAUDE.md). The short version: the cell
construction's stopping rule is a proof rather than a tolerance, adjacency is
tagged at the cut rather than matched by distance afterwards, and **Σdeg = 6n
exactly** (Euler on a torus with trivalent vertices) is the invariant that
catches everything else.

## `/arnold/` — the third engine module: a square filling a cube

`arnold/` follows the same rule as `cohomology/` and `voronoi/`: the maths is
**`arnold/surface.js`**, an ES module the page loads, and
**`arnold/surface.selftest.mjs` imports the exact file the browser runs**.

```bash
node arnold/surface.selftest.mjs   # ~1 s, ~1670 checks
```

Badger–Palmer's (2/3)-Hölder surjection from the square onto the cube
(arXiv:2608.21246, Arnold's problem 1988–5) rendered as a colour image, with the
paper's clipping replaced by a fold that makes the colour histogram flat — exactly
flat, to the pixel, at lattice-aligned sizes, which the selftest asserts. The page
draws it on the GPU from a GLSL port of the same tables, and a *GPU = CPU?*
button compares the two. Seeds vary the image only through area-preserving maps
of the torus and cube symmetries, so the flatness is never lost. Full notes and
the four things not to break in [`../arnold/CLAUDE.md`](../arnold/CLAUDE.md).

## `/szilassi/` — the fourth engine module, and the pack's one 3-D object

`szilassi/` follows `cohomology/`, `voronoi/` and `arnold/`: the maths is
**`szilassi/poly.js`**, an ES module the page loads, and
**`szilassi/poly.selftest.mjs` imports the exact file the browser runs**.

```bash
node szilassi/poly.selftest.mjs   # ~1 s, 449 checks
```

The Szilassi polyhedron — 7 hexagons on a torus, every one of the 21 face pairs
sharing an edge — as a WebGL model laid out for a phone: object in the top two
thirds, controls in the bottom third. It is the pack's first page whose subject
*is* a solid, and its engine rests on one observation: every corner is 3-valent,
so every corner is where three face planes cross, and there are only seven
faces. **Seven planes are the whole object**, nothing is solved for, and the
faces are planar by construction rather than by tolerance.

That also answers the obvious question with a number: 21 plane parameters minus
7 similarities of space is a **14-parameter family**, 7 of them if you hold the
180° symmetry, both measured as a Jacobian rank on the shape on screen. The
sliders are those freedoms, and pushing them far enough stops the hexagons
bounding a solid — which the page detects exactly and names.

Full notes, and the things not to break, in
[`../szilassi/CLAUDE.md`](../szilassi/CLAUDE.md). The short version: the
published coordinates are exact and are not to be tidied, the acopticity test
must stay the line-walk (the cheap one-sided test is wrong on this very solid),
and the camera fit is silhouette-based over a whole turn on purpose.

## `/csaszar/` — the dual of `/szilassi/`, and the pack's first pair

`csaszar/` is the same solid seen from the other side: 7 corners, 21 edges, 14
triangles, and **no diagonals** — every segment between two of its corners is
already an edge of it. Its engine is **`csaszar/poly.js`**, and
**`csaszar/poly.selftest.mjs` imports both that and `../szilassi/poly.js`**,
because the duality is one of the things it checks.

```bash
node csaszar/poly.selftest.mjs   # ~3 s, 168 checks
```

The two pages invert each other and are meant to be read as a pair. Szilassi is
seven *planes*, and flatness is the thing that has to be bought; Császár is
seven *points*, and flatness is free because three points are always coplanar.
Both come out at 21 numbers and, after the similarities, **14** shape freedoms.

Where Szilassi's extra content is the acoptic region, Császár's is a
classification: the 35 signs of the oriented matroid cannot change while the
shape stays a solid, so its realizations fall into separate connected pieces
that no deformation joins. Four ship, from Szilassi's own models; the count in
the literature is 72, and the shipped census finds 62 of them.

Full notes in [`../csaszar/CLAUDE.md`](../csaszar/CLAUDE.md). The short
version: keep the acopticity line-walk (distinct parallel planes are fine,
coincident ones are not), keep the selftest's second independent verdict, and
remember that `symmetrize()` rotates displacements rather than copying them.

## `/equivelar/` — eight faces all touching, and what that does and does not settle

`equivelar/` is the sequel to the open question `/szilassi/` prints in its own
unsolved box. Eight planar nonagons on a genus-3 surface with every one of the
28 face pairs adjacent — the first solid known past seven — from an integer
certificate published in September 2026 (arXiv:2609.17700).

```bash
node equivelar/poly.selftest.mjs   # ~2 s, 288 checks
```

That is a v1 preprint whose own acknowledgments mention model-assisted
calculation, so **the selftest re-derives the entire certificate from the
published integers before anything uses it**, in exact integer arithmetic with
no tolerance anywhere, plus an independent 30 000-point resampling of the 28
crossing lines. It all checks out.

The thing to get right when talking about it: it beats the classical count
`h = (f−4)(f−3)/12` by breaking that count's hidden assumption. Eight of the 28
pairs share **two** edges, not one — Grünbaum & Szilassi's *overarching* case,
which they set aside by hypothesis. So it answers the question as usually
written and leaves `f = 12, h = 6` exactly where it was.

Engine is the `/szilassi/` architecture with one more plane (every corner is
3-valent, so eight planes are the whole solid) giving **17** shape freedoms
against Szilassi's 14 — but with only 4.1% clearance it is a far more fragile
object. Full notes in [`../equivelar/CLAUDE.md`](../equivelar/CLAUDE.md); the
two that bite are that the pair test must compare against a *set* of shared
edges, and that the symmetry is a rotary reflection (S₄, det −1), so the lock
flips the tilt sign round each orbit instead of copying it.

## `/chair44/` — the first 3D einstein, and the census its proof rests on

`chair44/` shows Chair44, the strongly aperiodic monotile in space that Ioannis
Tsiokos found with an AI model in September 2026 (arXiv:2609.19214). Felix
Flicker (arXiv:2609.23783) and Chaim Goodman-Strauss (arXiv:2609.24779) have
since reproduced and simplified it. It is a seven-cube chair with 192 signed
square pyramids, and the recipe is Figure 3 of the preprint.

```bash
node chair44/tile.selftest.mjs   # ~2 s, 320 checks
```

Same architecture as its siblings: `tile.js` is the only copy of the maths, and
the selftest and the page both import it. Everything is integer arithmetic in
eighths of a cube edge. The selftest recomputes the preprint's **finite** census
from the recipe and checks the 44 legal contacts against the paper's Figure 7
pose by pose. It does **not** check the continuous-geometry registration
lemmas, and the page says so. Full notes in [`../chair44/CLAUDE.md`](../chair44/CLAUDE.md).

## `/seven/` — seven triangles at every corner

`seven/` takes Robert Fathauer's game (unit equilateral triangles, seven at every
corner, none passing through another) and asks whether it can go on forever. With
handles it can, and the page builds three such surfaces. Without handles it is an
open problem, and the page shows what can be proved on a lattice: four layers and
no fifth in 3D, five in 4D. A mason agent lays triangles one at a time; the one that
never stops first works out a closed list of 56. In 4D a single corner can be a
trefoil knot.

```bash
node seven/seven.selftest.mjs   # ~13 s, 147 checks
```

Same architecture as its siblings: `lattice.js`, `fold.js` and `knot.js` are the
only copy of the maths, imported by both the page and the selftest. Full notes,
including what was explored and deliberately not claimed, in
[`../seven/CLAUDE.md`](../seven/CLAUDE.md).

## `/grad/` — Grad's conjecture, disproved in closed form

`grad/` shows Landreman's two explicit families of smooth, non-symmetric MHD
equilibria with nested flux surfaces (arXiv:2609.26742, Sept 2026). They are
counterexamples to Grad's 1967 conjecture, after Gómez-Serrano et al.'s
existence proof earlier the same year.

```bash
node grad/field.selftest.mjs   # ~5 s, 128 checks
```

Same architecture as the siblings: `field.js` is the only copy of the maths.
Nothing in it solves an equilibrium. B, ψ and the surfaces are closed forms,
and the numerics are all *checks*: finite-difference force balance, field lines
traced through B alone, and the rotational-transform ODE. Full notes in
[`../grad/CLAUDE.md`](../grad/CLAUDE.md).

## `/commit/` — coin flipping by telephone, and the first page of the label-and-the-law track

`commit/` follows the engine rule: **`commit/commit.js`** is the only copy of
the maths, and **`commit/commit.selftest.mjs`** imports the exact file the page
runs.

```bash
node commit/commit.selftest.mjs   # ~2 s, 11,170 checks
```

Blum's protocol (1981) played for real with SHA-256, then the trade-off it rests
on, made countable: shrink a commitment to k output bits and r nonce bits and
the page lays out every case. The theorem the stage shows is **p ≥ 1 − δ**:
δ is the statistical distance between the commitment distributions for the two
bits (Bob's edge), p is the chance an honest commitment could be opened the
other way (Alice's), and the overlap Σ min(D₀, D₁) is exactly 1 − δ. It is a
counting fact, so the selftest checks it on random functions as well as the
three schemes. Full notes in [`../commit/CLAUDE.md`](../commit/CLAUDE.md).
This page opens the "label and the law" roadmap in [`IDEAS.md`](IDEAS.md);
`/zk-colour/` is next and will import `commit.js`.

## Deploying

Pushes to `claude/math-label-and-law` (the owner since 2026-11-03, taken with `take-ownership.mjs` to ship `/commit/`; before that `claude/3d-einstein-tile-math-n4t93d`, and before that `claude/landing-page-merge-candidate-8sp0fv`) that touch this surface's paths trigger [`.github/workflows/deploy-math.yml`](../.github/workflows/deploy-math.yml).
The sandbox cannot reach Cloudflare — **push to a trigger branch, don't `wrangler deploy` locally**.
Read [`docs/DEPLOYS.md`](../docs/DEPLOYS.md) first, especially the golden rule:
the `wrangler.jsonc` `name` must be the worker that owns the live custom domain,
or the deploy goes green while the site never changes.
