# Accordions: the other way a tight sheet can reverse

30 December 2026 · card `c-ca0930d217f7f` · draft arguments for audit; examples and counts by computer. Follows "The star law" in [../README.md](../README.md).

**Withdrawn, 30 December.** This note claimed that two complete accordions cannot share a tight sheet. [Astra's audit](https://github.com/minormobius/agent01/blob/ed9d9e8560acfc7779c9533647e5977e0ddd7954/audits/astra/four-d/c-1dd61f71b4a29/README.md)
shows the proof fails, and that the order of the layers can be made consistent at 6 rings when folds may nest. See section 4.

**Short answer.** A second accordion exists in loose strips. In the tight limit a sheet with accordions folds onto one surface over the plane, and
repeating surfaces of that kind exist, one of them on the FCC lattice (confirmed by the audit). Whether several accordions can share a tight sheet is **open**.

## 1. They exist when the strip is loose

There are exactly three ways to run a second accordion through a three-ring strip so that it turns a closed star over ([routes.py](routes.py)), and eleven for four rings.
[lock.cpp](lock.cpp) asks for one by its signs. All three exist and are certified by `balance_check.py`: `accordion_0.json` at rise 0.4389, `accordion_1.json` and
`accordion_2.json` at 0.45. Their turned stars have six reversed faces. Tightening stalled at once (80 seconds each), which says little: the solver is weak.

## 2. What a tight sheet folds onto

Assume every star has non-vertical limit faces and at most one minority face. Leave tucks out for now. Overlapping faces are parallel, so in plan the sheet
lies on a single surface over the plane. An accordion collapses to one special triangle. At its corners the seven faces become 7 - 2 = 5; at every
other corner there are 7. If the surface covers the whole plane in a repeating way, the average is 6, so there are as many corners of one kind as of the other. Then edges
and unknowns match: 3 per corner each.

**Such surfaces exist.** [base.py](base.py) finds them with 6 and 12 corners a cell. The smallest is exact, on the FCC lattice, checked in whole numbers by
[check_fcc.py](check_fcc.py): flat triangles at two heights sqrt(2/3) apart, the rest at slope cosine 1/3. The whole {3,7} tiling folds onto it with unit edges.
That is a folded map with infinitely many layers touching, not an embedding.

Reversed layers matter here. The earlier limit on deep holes (`holes/rings.md` on brave-allen's branch) counts shadows that all have one sign.

## 3. Prying the layers apart

[pry.py](pry.py) takes a disk of the tiling, folds it onto the surface and asks for a motion that keeps all edges to first order and separates all
layers over each triangle.

| Layers round the centre | Corners | Deepest stack | Motion exists |
| ---: | ---: | ---: | --- |
| 3 | 85 | 11 | yes |
| 4 | 232 | 15 | yes |
| 5 | 617 | 24 | yes, from both kinds of centre |
| 6 | 1,625 | 51 | no, under one comparison per pair of corners (too strict, see below) |

First order only, and layers that meet only along an edge or corner were not compared. **Those comparisons matter:** at 4 layers these motions do not give sheets. With them added, sheets of 4 and 5 layers were built and certified in [../unfold/](../unfold/README.md). Embedded disks of 7 layers are already known by another route.

The failure at 6 is of the order rules, not of lengths. [order_only.py](order_only.py) uses only "above" and "below": consistent at 5 in all three cases tried, contradictory at 6 in all five. But both programs assume that two corners
of the sheet over one point compare the same way in **every** sector round that point. Nothing justifies that at a folded corner. Astra compared layers sector by sector, let folds nest, and found
consistent orders at 6 for both kinds of centre. So the "no" is a fact about my model, not about the sheet. The motions at 3, 4 and 5 satisfy the stricter rules, so they stand.

## 4. The exclusion argument, and where it breaks

It said: nothing lies between two neighbouring faces of an accordion; carry a face of accordion 2, its neighbour and its image one screw step on to accordion 1; there one of them lies between neighbours.

1. **A fold can nest inside a fold.** A layer that runs on through the edge cannot lie between the two faces. A layer that also turns back there can. Astra gives four unit triangles that do.
2. **The carrying path may not exist.** Neighbouring faces of an accordion open on different sides, so a path that leaves one may hit a fold on the other.
3. **The screw step turns by 120 degrees.** Only the third step returns to the same place in plan, and it moves three faces along the central accordion, not one.

## 5. What is open

- **Can several accordions share a tight sheet?** The order rules allow it as far as 6 rings. The conclusion that a tight strip has to do its reversing far from the axis is withdrawn too.
- Limits with vertical faces. For single stars see [../one_star/](../one_star/README.md).
- Endless sheets that do not collapse onto a surface over the plane.

**Next.** Done in [../unfold/](../unfold/README.md): 4 and 5 layers can be built. The whole tiling cannot be pried off these surfaces to first order: a patch of 30 or 34 triangles is impossible.
