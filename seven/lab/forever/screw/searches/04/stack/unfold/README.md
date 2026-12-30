# Unfolding: real sheets built from the folded surface

30 December 2026 · card `c-ca0930d217f7f` · continues [../accordion/README.md](../accordion/README.md)

**Short answer.** The {3,7} disks of 4 and 5 layers can be folded flat onto the FCC surface and then pried apart into real sheets: exactly unit edges, nothing touching.
Five layers take ten seconds, checks included. **At 6 layers this stops.** A patch of about 30 triangles already forces one fold to sit inside another, and nearly every way of doing that is impossible to first order.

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

## Why it stops at 6

With strict orders (no fold inside a fold) 6 layers is contradictory on all three surfaces tried, now also when each sector has its own order. Moving the last folds at the rim lowers the number of nested places from 8 to 4 on the FCC surface, not to 0.

[mincore.py](mincore.py) finds the reason: 27, 31 and 56 triangles out of 2,240 already force a nested fold. Joined up they are the patches in `patches/`, of 30, 34 and 57 triangles.
[nestall.py](nestall.py) lists every minimal way to nest on them: 12, 12 and 8. [smt.py](smt.py) then settles each one, over all layer orders:

- **31 of the 32 ways are impossible** (`patches/verdicts.txt`). That includes every way with a fold inside a fold along an edge. The inner fold has to be level with the outer one and slide into it, and
  the neighbouring layers push the other way. In the simplest case this happens at a single pair of corners.
- **One is undecided**: a corner inside a mouth that is joined at the corner only (FCC surface, corners 5 and 696).

**What this does not prove.** "Impossible" means strictly, to first order, near these three folded surfaces, with the rim folds as given. It leaves open:
- motions where some gaps open only to second order;
- nestings that contain a smaller listed one;
- other surfaces, and sheets not close to any folded surface. The known 7-layer disks are of that kind, as far as we know.

[corner_rule.py](corner_rule.py) adds to Astra's rules that every pair of corners needs one displacement that suits all triangles around it. In its weak form (valid in the limit) it still allows 6 layers on all three surfaces.

## Next

1. Settle the undecided corner nesting. If it works, 6 layers may go through.
2. Look for a repeating or irregular surface whose 6-layer disk needs no nesting. The number needed varies between surfaces and centres (8 to 48 before moving rim folds).
3. If every surface forces an impossible nesting, that would show large disks cannot be tight, and the exclusion withdrawn on 30 December would return in a correct form.
