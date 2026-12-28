# The four flaps can cross the cutoff separately

28 December 2026 · Computer-assisted proof draft for independent review

[Shifted center and a three-copy bound](strict_gap.md) ·
[30-vertex core](free_flaps.md) · [High-angle obstruction](wide_flaps.md) ·
[Checker](mixed_flaps.py) · [Weights](mixed_flaps.json) ·
[Move the four flaps](https://proofs.mino.mobi/seven/explore/contact#mixed)

## Result

Choose **each** of the four outer angles in the entire interval

    2 arctan(7/8) ≤ β ≤ π,     approximately 82.37° through 180°.

Keep the [central triangle positions and intersection branches](free_flaps.md#2-the-four-parameters)
fixed. In any one placement, at most one marked occurrence on an
embedded sheet fits the resulting template within **1/10,000,000**
of an edge at every one of the 30 vertices. Two disjoint embedded
copies cannot both fit either. No order is prescribed.

For example one sector can have a flap at each extreme and
the other sector can reverse them. The earlier [three ranges](wide_flaps.md)
give ten times the tolerance when all four angles lie in one
range. They leave the mixed example out.

This theorem does not require that any single occurrence exists.
It rules out repetition near a specified family of completed joins.
It gives no uniform ceiling on layers with other central geometries
or with other choices of the sphere intersections.

## Choose the gaps one flap at a time

Use two charts, each with parameter s in [0,1].

| Bit | Formula | Endpoints as s increases |
| --- | --- | --- |
| 0 | tan(β/2) = 7/8 + 17s/16 | 82.37° to 125.40° |
| 1 | cot(β/2) = 16s/31 | 180° to 125.40° |

At the common endpoint either choice works. Use one bit per flap.
Start with the 22 gaps of the core proof. For each 1 bit on the
positive side, omit the corresponding strip's V₄ and W₂ gaps.
On the negative side omit V₋₄ and W₋₄ instead. Write D for the
maximum length of a remaining gap. The eight shared sites, four
outer E and two X are always measured. In particular D > 0 because
coincidence at the common joining triangles identifies the marking.
The fit test still uses all 30 vertices.

The checker verifies the noncentral opposite-tip separations and
the three absolute determinants above 1/4 on every sector. Thus
[order propagates](wide_flaps.md#use-only-14-gaps) over both bands,
the caps and even central faces. Keep each one-sided row at a
measured site, even if another corner goes unmeasured. A corner
estimate uses just the gap at that corner. Keep only the two-sided
rows with both endpoints measured. In every surviving four-step
chord the middle even site is shared, so all three even gaps are
bounded by D. This is exactly what the
[opposite-order argument](free_flaps.md#1-why-the-outer-band-on-the-far-side-is-unnecessary)
uses. Hence the costs are still 12ηD for a one-sided test and
at most 9ηD for a two-sided test at vertex error η. The same
arguments apply to overlapping occurrences on one sheet.

## Four sector types and ten ways to join them

Take the [shared and sector matrices](free_flaps.md#3-how-the-two-halves-can-be-certified-separately).
Read a sector's two bits in strip order A,B. A 1 removes six
private scalar coordinates and the scalar projection of V₀ used
only by its deleted chord. Remove every row involving an omitted
coordinate. All one-sided rows precede all two-sided rows.

| Block | One-sided | Two-sided | Coordinates |
| --- | ---: | ---: | ---: |
| Shared | 24 | 15 | 24 |
| 00 | 26 | 17 | 32 |
| 01 or 10 | 22 | 12 | 25 |
| 11 | 18 | 7 | 18 |

Assign each type a fixed linear functional on the shared variables.
In the 11 interface slots the coefficients of omitted projections
are zero. Extend by zeros on private slots. Over the **whole**
parameter square for that type the checker produces weights with
Mᵀw equal to this functional, where M is the sector matrix. Thus
each side presents a fixed contribution to the shared equations
regardless of the two angles.

For types a,b use the two contributions in the shared coordinates,
reflecting the second in y = 0 and exchanging the positive and
negative index sites. In shared site order the permutation is
(2,1,0,4,3,5,7,6), indexed from zero. The shared weights cancel
their sum with coefficient 1-norm error below 3 · 10⁻⁷. There
are ten unordered pairs. Reversing indices on both strips and
reflecting the whole configuration exchanges the two sectors
and preserves the template, including the rule for ordering
normals. In detail Vᵢ and Eᵢ go to index −i, Wᵢ goes to −i−2,
and X₂ exchanges with X₋₂. The reversal of triangle order
compensates for the reflection. Thus the ten checks cover all
16 assignments, including unequal types on the two sides.

## Quantitative contradiction

Use the [integer interval correction](free_flaps.md#4-checking-the-continuous-square)
on each sector. In all three blocks the checker enforces

    Σ |wᵢ| ≤ 12000,    ‖I − RM‖∞ ≤ 1/2,    ‖R‖∞ ≤ 256,
    wᵢ > 0 and maxⱼ |Rⱼᵢ| ≤ 5 wᵢ on one-sided rows.

Here matrix infinity norms are maximum absolute row sums.
For h = Mx the total weighted positive part on one-sided rows
in all blocks together is at most

    (3 · 10⁻⁷ + 3 · 12000 · 12η) D.

Indeed the shared residual is applied to components bounded by D.
All remaining contributions are bounded below by minus their
absolute weights times 12ηD. Applying R to the positive part costs
at most five times the displayed bound, and its action on the
remaining part costs at most 256 · 12ηD. Absorb the defect by
a factor two. All three components of every retained gap occur
in one of the blocks, up to reflection. Therefore

    D ≤ 2√3 [5 (3 · 10⁻⁷ + 432000η) + 256 · 12η] D < 0.75 D

for η ≤ 10⁻⁷, a contradiction.

## Counting fitted layers

Allow each layer to choose its own four angles and placement.
Count a layer if it is one of the 36 core faces and all 30 vertex
errors are at most **1/40,000,000**. Use the same projected disk of
radius 1/64 and center heights within 1/256 as in the
[thin-stack count](free_flaps.md#5-thin-stacks).

Bin the angles themselves. This avoids counting chart choices.
In radians a moving W has speed √3/2. The determinant test
bounds each inverse column for E and X by four. Only one parent
moves in each solve for each angle. Thus per angle every site has
speed at most 8√3 < 14. The formulas agree at the chart boundary,
so this estimate holds across it as well. At most two angles
affect a site. The interval length π/2 + 2 arctan(1/15) is less
than 12/7. With 1.2 billion equal bins per angle, moving to the
four midpoints costs at most 2 · 10⁻⁸ per site.

Take translation balls of radius 3 · 10⁻⁸ and rotation-vector
balls of radius 10⁻⁸. All sites are within 2.5 of the origin at
the joining edge midpoint. If two products meet for the same
face, handedness and bins, the common pose at the bin midpoints
fits both marks to within

    (2.5 + 2 + 3 + 2.5) · 10⁻⁸ = 10⁻⁷.

Thus they count the same face. The enclosing balls have radii
3 and 3.2 as before, giving a ceiling of

    36 · 2 · 1200000000⁴ · (100000000 · 320000000)³
    = 4.8922361856 × 10⁸⁷.

The [required thin-stack size](shadow.md#a-sharper-layer-count)
first exceeds this at graph radius **238**. At radius **245**, for
each prescribed viewing direction some thin stack has **less than
0.0529%** of its layers in this family at the stated accuracy.

## Replay

Run `python3 -BS mixed_flaps.py` here on Python 3.10 or later.
It uses four standard-library workers. The grids store initial
weight guesses at precision 10⁻⁴. Targets and shared coefficients
are integers scaled by 10¹². The checker uses floating point to
propose inverses, then tests integer bounds on closed squares.
It verifies all ten shared cancellations and the packing count.

One replay used 19,147 closed squares in total. Each column gives
the number of accepted squares with the indicated side length.

| Type | 1/64 | 1/128 | 1/256 | 1/512 |
| --- | ---: | ---: | ---: | ---: |
| 00 | 4040 | 224 | 0 | 0 |
| 01 | 3950 | 468 | 445 | 76 |
| 10 | 3950 | 468 | 445 | 76 |
| 11 | 3794 | 1207 | 4 | 0 |

The largest shared residual bound was 295247 · 10⁻¹².
