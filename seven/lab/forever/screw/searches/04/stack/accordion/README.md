# Accordions: the other way a tight sheet can reverse

30 December 2026 · card `c-ca0930d217f7f` · draft arguments for audit; examples and counts by computer. Follows "The star law" in [../README.md](../README.md).

**Short answer.** A second accordion exists in loose strips. In the tight limit a sheet with accordions folds onto one surface over the plane, and
repeating surfaces of that kind exist, one of them on the FCC lattice. But **two complete accordions cannot share a tight sheet**: the order of the
layers contradicts itself. So a corkscrew cannot do its reversing near the axis as its rise goes to 0.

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
| 6 | 1,625 | 51 | **no: the order of the layers contradicts itself** |

First order only. No sheet was built from these motions, and layers that meet only along an edge were not compared. Embedded disks of 7 layers are already known by another route.

The failure at 6 has nothing to do with lengths. [order_only.py](order_only.py) uses only "above" and "below". Three different surfaces, five centres: consistent at
5 in all three cases tried, contradictory at 6 in all five. Control: without comparing accordion faces that open on different sides, so that the fold rule below is
not used, the two cases tried at 6 are consistent.

## 4. Why: two complete accordions exclude each other (draft)

1. Two neighbouring faces of an accordion share an edge and lie on each other. A layer between them would have to end at that edge or cross it. So
   **nothing lies between neighbouring accordion faces**.
2. Take two layers over one point and carry both along the same path in plan. As long as both stay inside the sheet, the upper one stays the upper one.
3. Let x be a face of accordion 2, hx its neighbour above it. Let g be one step along accordion 1 (for a corkscrew, the central one and the screw step), taken upward,
   so gx is above x. By 1, gx is not between x and hx. So the order is x, hx, gx.
4. Carry all three to accordion 1. There x and gx become neighbouring faces of accordion 1, and hx a layer strictly between them. That contradicts 1.

It needs only a finite piece: both accordions, and beyond accordion 2 as much sheet as lies between the two. Tucks do not stop a path in plan from being followed.

## 5. What this does and does not rule out

**Does (if the draft stands).** In the tight limit of a corkscrew strip, a second accordion at some distance from the core needs less than that distance of
sheet beyond it. So it can only run through roughly the outer half of the strip. In the inner half the only reversals are tucks, at most 1 face in 7. A
proper endless corkscrew must be half reversed far out. So along any family of endless corkscrews with rise going to 0, the reversing moves off
to an unlimited number of rings from the axis.

**Does not.**
- Corkscrews with a rise that is not small. No explicit bound follows.
- Limits with vertical faces. Two minority faces at a star are now excluded apart from one pattern with vertical faces ([../one_star/](../one_star/README.md)), but the layer argument in section 4 has not been redone for vertical faces.
- Endless sheets that do not collapse onto a surface over the plane.

**Next.** The vertical faces are the main gap. Then: put a number on "small". The contradiction is finite (6 layers), so an explicit rise below which an
inner accordion is impossible should be within reach.
