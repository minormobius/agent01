# Unfolding: real sheets built from the folded surface

30 December 2026 · card `c-ca0930d217f7f` · continues [../accordion/README.md](../accordion/README.md)

**Short answer.** The {3,7} disks of 4 and 5 layers can be folded flat onto the FCC surface and then pried apart into real sheets: exactly unit edges, nothing touching. Five layers take ten seconds, checks included.

**First order stops there, second order does not.** On all four repeating surfaces we have, a patch of 30 or 34 triangles cannot be pried apart to first order, whatever the order of the layers and however the folds nest. But all four patches **do open to second order**: real sheets
exist as close to the fold as we looked, with gaps that shrink like the square of the distance. So nothing found so far closes this route. A 6-layer disk has not been built this way yet.

These are not record disks. Seven layers are known by growing ([seven/lab/README.md](../../../../../../README.md)). What is new is the route: it starts from a surface that carries the whole infinite tiling.

## The sheets

| File | Layers | Triangles | Closest parts that share no corner | Exact sheet within | Ball |
| --- | ---: | ---: | ---: | ---: | ---: |
| `sheets/four_a.json` | 4 | 315 | 3.7e-5 | 4.9e-14 | 3.62 |
| `sheets/four_b.json` | 4 | 315 | 2.2e-4 | 7.5e-14 | 3.18 |
| `sheets/five.json` | 5 | 847 | 1.9e-4 | 2.2e-13 | 4.13 |

Checked three ways: [relabel.py](relabel.py) shows it is the same abstract disk as `disk.py`; the lab's `verify.py` finds no edge through a triangle among all pairs; [certify.py](certify.py) gives an exact unit-edge sheet next to the
stored one (Newton-Kantorovich), far closer than the smallest gap. The residual is exact, the singular value and the gaps are in double precision with factors of 1e8 to spare.

`bash run.sh 1 5` rebuilds the five-layer sheet from nothing.

## How

1. Fold the disk onto the surface. Up to 24 layers lie on each other.
2. Pick an order of the layers ([nest.py](nest.py), a logic solver with Astra's rules).
3. Look for a small motion that keeps every edge to first order and separates every two layers that meet, **over a triangle, an edge or a corner**. The earlier `pry.py` compared only layers over a common triangle. That
   was not enough: at 4 layers its motions always left 22 to 36 edges passing through faces.
4. Two layers that meet at an edge or corner can pass each other on several sides. [flip.py](flip.py) picks one side each and changes only choices named in the linear programme's own certificate of failure.
5. Step along the motion (largest move 0.3) and bring the edges back to 1 with Newton.

## Why first order stops

With strict orders (no fold inside a fold) 6 layers is contradictory on all four surfaces. [mincore.py](mincore.py) finds a small set of triangles that already forces a nested fold. [whole.py](whole.py) then takes that patch and
lets one solver choose everything: the order of the layers, which folds nest, which side each mouth opens, and which plane separates layers that meet at an edge or corner.

| Surface | Patch | Answer | Clashes |
| --- | ---: | --- | ---: |
| FCC, 6 corners a cell | 34 triangles | impossible | 70 |
| `base_12_1` | 30 | impossible | 85 |
| `base_12_2` | 30 | impossible | 74 |
| `base_12_11` (new) | 30 | impossible | 83 |

`bash blocked.sh` repeats this and the controls below.

**The patch** is two special triangles (the ones covered by folds) joined by a chain of plain ones. The fold fixes it completely, and every centre of a surface lies in the same infinite fold, so no first-order motion opens the whole tiling there. Taking other centres of
these surfaces gave another 16 impossible patches and one that can be built (below).

**Checks.**
- Each clash is a non-negative mix of "gap at least 1" conditions that the exact edges cancel; the error is at most 5e-12. A second logic solver agrees that the clashes and the order rules together have no solution, and the order rules alone do have one.
- The nesting conditions are not too strict. Two bare nested folds come out possible and were built. So was a joined patch of 37 triangles with two nested corner pairs (`sheets/nested_37.json`, certified, closest parts 7.1e-4).
- Put the rest of their stars back on those two bare folds and nesting becomes impossible: 20 of the 21 kinds of 5-corner on the four surfaces, with the last one unsettled (the solver stopped without an answer).

**What this does not prove.**
- "Impossible" is strict and first order only. The next section shows that these same patches open to second order.
- Four surfaces are not all surfaces. That every such surface has a blocked patch is a guess.
- A finite disk has freedom at its rim, so 6 layers from these surfaces with some other choice of rim folds is open. One choice was tried here (57 triangles) and is impossible too.
- Sheets not close to a folded surface are untouched. The known 7-layer disks are of that kind, as far as we know.

## Second order: the patches open

[near.py](near.py) pins the opening to a small size, lets every pair of touching triangles have its own tilting plane, and raises the gaps with the edges held at exactly 1. Then it pulls the open sheet back towards the fold while keeping a given gap.

| Surface | Gap kept / farthest corner from the fold | ... | ... | Closest pull | Gap goes like distance to the power |
| --- | --- | --- | --- | --- | ---: |
| FCC | 1.5e-2 / .176 | 1.7e-3 / .052 | 1.7e-4 / .015 | 1.7e-5 / .0048 | 1.7 to 2.0 |
| `base_12_1` | 1.0e-3 / .082 | 1.1e-4 / .031 | 1.1e-5 / .010 | 1.1e-6 / .0033 | about 2.2 |
| `base_12_2` | 2.2e-2 / .170 | 2.5e-3 / .061 | 2.5e-4 / .021 | 2.5e-5 / .0072 | 2.1 to 2.2 |
| `base_12_11` | 2.6e-2 / .199 | 2.8e-3 / .069 | 2.8e-4 / .025 | 2.8e-5 / .0087 | 2.0 to 2.3 |

The layer order never changes on the way in, two corner pairs stay nested, and no edge passes through a triangle. A gap that shrinks like the square is invisible to first order, so this agrees with the table of NOs. `bash opens.sh` repeats all of it in about a minute.
Both ends of each pull are in `sheets/patch_open_*` and `sheets/patch_near_*`, certified (closest parts at least 2.2e-6, exact sheet within 1e-14).

**How it was found.** Of the 15,200 mouth patterns, the ones with only two nested places were tried first. Between 2 and 10 of the first 26 to 210 orders opened, depending on the surface.
**Controls.** The 37-triangle patch opens with its known order. Two whole stars with nested folds also open to second order, though not to first. The method can miss: from its own known order it failed to open the plain 3-layer disk, which does open. So a NO from `near.py` means nothing; only its sheets count.

**What this does not show.** That whole disks of 6 or more layers open: many patches would have to open at once. "As close as we looked" is 0.003 to 0.009, not a proof of the limit.

## Corrections

**06:05 on 30 December.** That version concluded that the whole folded tiling "cannot be pried off" these surfaces and proposed loose sheets instead. The first-order statement stands. The conclusion was too strong.

**05:49 on 30 December.** The first version of this note said that 31 of 32 "minimal ways to nest" were impossible and listed one as undecided. That list was incomplete: the program fixed one mouth per nested corner and left out larger nestings. One patch alone has 15,200 mouth
patterns. The table above replaces it and covers all of them.

[corner_rule.py](corner_rule.py) adds to Astra's rules that every pair of corners needs one displacement that suits all triangles around it. In its weak form (valid in the limit) it still allows 6 layers on three surfaces.

## Next

1. A 6-layer disk to second order: order the layers so that nesting appears only in patches like these, start from the first-order motion that ignores the nested places (it exists), and repair with `near.py`'s method, adding triangle pairs only as they come close.
2. Find the second-order rule behind the patch by hand. If the opening can be repeated wherever two special triangles meet, that is a candidate for the infinite construction.
