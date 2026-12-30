# Unfolding: real sheets built from the folded surface

30 December 2026 · card `c-ca0930d217f7f` · continues [../accordion/README.md](../accordion/README.md)

**Short answer.** The {3,7} disks of 4 and 5 layers can be folded flat onto the FCC surface and then pried apart into real sheets: exactly unit edges, nothing touching. Five layers take ten seconds, checks included.

**It does not go on for ever.** On all four repeating surfaces we have, a patch of 30 or 34 triangles cannot be pried apart to first order, whatever the order of the layers and however the folds nest. The whole folded tiling contains that patch.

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

## Why it stops

With strict orders (no fold inside a fold) 6 layers is contradictory on all four surfaces. [mincore.py](mincore.py) finds a small set of triangles that already forces a nested fold. [whole.py](whole.py) then takes that patch and
lets one solver choose everything: the order of the layers, which folds nest, which side each mouth opens, and which plane separates layers that meet at an edge or corner.

| Surface | Patch | Answer | Clashes |
| --- | ---: | --- | ---: |
| FCC, 6 corners a cell | 34 triangles | impossible | 70 |
| `base_12_1` | 30 | impossible | 85 |
| `base_12_2` | 30 | impossible | 74 |
| `base_12_11` (new) | 30 | impossible | 83 |

`bash blocked.sh` repeats this and the controls below.

**The patch** is two special triangles (the ones covered by folds) joined by a chain of plain ones. The fold fixes it completely, and every centre of a surface lies in the same infinite fold, so this rules out the whole tiling there, not only one disk. Taking other centres of
these surfaces gave another 16 impossible patches and one that can be built (below).

**Checks.**
- Each clash is a non-negative mix of "gap at least 1" conditions that the exact edges cancel; the error is at most 5e-12. A second logic solver agrees that the clashes and the order rules together have no solution, and the order rules alone do have one.
- The nesting conditions are not too strict. Two bare nested folds come out possible and were built. So was a joined patch of 37 triangles with two nested corner pairs (`sheets/nested_37.json`, certified, closest parts 7.1e-4).
- Put the rest of their stars back on those two bare folds and nesting becomes impossible: 20 of the 21 kinds of 5-corner on the four surfaces, with the last one unsettled (the solver stopped without an answer).

**What this does not prove.**
- "Impossible" is strict and first order. A motion where some gap opens only to second order is not excluded.
- Four surfaces are not all surfaces. That every such surface has a blocked patch is a guess.
- A finite disk has freedom at its rim, so 6 layers from these surfaces with some other choice of rim folds is open. One choice was tried here (57 triangles) and is impossible too.
- Sheets not close to a folded surface are untouched. The known 7-layer disks are of that kind, as far as we know.

**Correction.** The first version of this note (30 December, 05:49) said that 31 of 32 "minimal ways to nest" were impossible and listed one as undecided. That list was incomplete: the program fixed one mouth per nested corner and left out larger nestings. One patch alone has 15,200 mouth
patterns. The table above replaces it and covers all of them.

[corner_rule.py](corner_rule.py) adds to Astra's rules that every pair of corners needs one displacement that suits all triangles around it. In its weak form (valid in the limit) it still allows 6 layers on three surfaces.

## Next

1. Second order: can the 30-triangle patch open when some gaps are allowed to vanish to first order? If not, sheets close to these surfaces are ruled out altogether.
2. Do two special triangles near each other always make a blocked patch? A yes would close the tight route for every repeating surface.
3. If both close, the construction has to be loose: gaps that do not shrink to zero.
