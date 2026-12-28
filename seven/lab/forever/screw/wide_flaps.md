# Changing the gap scale reaches the half-turn

28 December 2026 · Computer-assisted proof draft for independent review

[Full mixed-angle extension](mixed_flaps.md) ·
[The four-flap theorem](free_flaps.md) · [Checker](wide_flaps.py) ·
[Bridge weights](wide_bridge.json) · [Upper weights](wide_upper.json) ·
[Turn the flaps](https://proofs.mino.mobi/seven/explore/contact.html#flaps)

## Result

Use the same 30 vertices, fixed central geometry and choices of
intersections as in the four-flap theorem. Pick **one row** of the
table. Choose each of the four outer angles β independently within
that row. All endpoints are included.

| Range | Parameter interval | Approximate angles |
| --- | --- | --- |
| Original | tan(β/2) ∈ [7/8, 15/8] | 82.37° to 123.86° |
| Bridge | tan(β/2) ∈ [15/8, 31/16] | 123.86° to 125.40° |
| Upper | (31/16) cot(β/2) ∈ [0, 1] | 125.40° to 180° |

At most one occurrence fits within **10⁻⁶** per vertex of a common
placement. As before the assertion covers two disjoint embedded
patches and also distinct occurrences on one embedded surface. It
does not assert the existence of one approaching embedding. The
union of three four-dimensional boxes leaves open choices in which
the four angles straddle the ranges. The [follow-up](mixed_flaps.md) covers those choices at a smaller tolerance. Equal-angle choices are covered
continuously from the first endpoint through 180°.

The first row was proved previously. For the second, the same
proof works with new weights. For the third, write q = (16/31)
times the upper parameter. Use (q²−1)/(1+q²) and 2q/(1+q²)
as cosine and sine, so that q = 0 works without a singularity.

## Why the previous linear test actually fails

In the positive sector take half-angle tangents 9/4 and 2.
Use the template labels of the four-flap proof. Put

    a = normal(0,1,2),    b = normal(1,5,2),    c = normal(1,7,5),
    e = Y₅−Y₂.

These are cross-product normals in template order. The checker
verifies a·b, b·c, a·e, c·e are all greater than 1/20.
Set all 22 displacement vectors to zero except

    u at A.V₄ = (c·e) a,      u at A.W₂ = (a·e) c.

Every edge and chord equation holds exactly. The tests at V₄
toward V₀ and V₂ vanish by perpendicularity to the central plane.
At W₂ the tests toward V₂ and E₂ vanish by perpendicularity
to (1,7,5). On the remaining edge the two scalar products with e
are equal. The only affected inequalities test a,b at V₄ and
b,c at W₂, and all four are strictly positive. This is a genuine
nonzero solution of the homogeneous row constraints. It need
not lift to an embedded motion. In particular a proof forcing
all 22 vectors to zero from those constraints alone cannot work.

## Use only 14 gaps

Retain the eight shared sites, all four outer E and both X. Take
D to be the maximum gap on these **14** sites. It is positive
since the shared joining triangles identify the marking if they
agree exactly. All 30 positions still enter the fit condition.

Retain one-sided rows at these sites, including those from faces
with other corners outside the set. The local corner estimate
needs a bound on only the tested corner. Retain two-sided rows
only when both endpoints remain. The only four-step chords left
run from −2 to 2 on each line. Their proof involves even indices
−2,0,2 only, so the [opposite-order argument](free_flaps.md#1-why-the-outer-band-on-the-far-side-is-unnecessary)
still works with this D. All three costs stay unchanged.

The shared matrix is unchanged. A sector now has 18 one-sided
and seven two-sided rows in 18 coordinates. Nine shared components
come from the three vector slots of the old interface. Nine
private components come from the two E and the X. The two scalar
slots involving V₀ vanish from the sector target, as verified
explicitly. This is the restriction called `short` in the checker.

For the upper box the opposite-tip clearance at noncentral
adjacencies is above 1/4. This suffices for
[order propagation](hinges.md#the-bands-carry-order). The projection
along the normalized normal sum now has least stretch above 0.14
on each template triangle. Projected diagonal tests start with
magnitude above 1/8. Moving each corner by at most 10⁻⁶ changes
those determinants by less than 10⁻⁴ and the unit normals by
at most 5 · 10⁻⁶. The projected centroid clearance is at least
0.14√3/6 before perturbation. The convex quadrilateral and
centroid comparisons therefore persist, including along the
viewing-direction interpolation. Only this open-edge step used
the larger clearance.

The same [interval correction](free_flaps.md#4-checking-the-continuous-square)
proves the weight and inverse bounds with two changes for the
upper sectors. The maximum absolute row sum of R can be 256,
and the absolute entries in each one-sided column are at most
2.5 times its positive weight. The combined residual is still
below 10⁻⁷ and each block costs at most 3000 in absolute weight.
The final estimate becomes

    D ≤ 2√3 (2.5 · (10⁻⁷ + 108000η) + 256 · 12η) D < 0.947 D

at η ≤ 10⁻⁶. This is impossible.

## A combined layer count

Count the 36 core faces under the [same thin-stack fit](free_flaps.md#5-thin-stacks)
with error at most 1/4000000. Each layer can select a different
row and its own four parameters. In the upper row each W speed
in the stated parameter is at most √3 · 16/31 < 1. The three
determinant bounds are now 1/4, so each dependent solve multiplies
speed by at most four in one parameter. Thus each site's speed
per parameter is at most 16 and at most two parameters affect it.
These bounds also cover the first two rows.

Use 80 million equal bins per parameter in each row, whose interval
has length at most one. The position error on moving to bin centers
is at most 2 · 16/(160 million) = 2 · 10⁻⁷. The same translation
and rotation balls work. Counting the three rows gives

    3 · 36 · 2 · 80000000⁴ · (10000000 · 32000000)³
    = 2.8991029248 × 10⁷⁷.

The thin-stack lower bound first exceeds this at graph radius
213. At radius 220, in each prescribed direction some thin stack
has **less than 0.0638%** of its layers fitting this union.
Neither this nor the individual ceilings bound the other kinds
of layers.

## Reproduction

From this directory run `python3 -BS free_flaps.py` and
`python3 -BS wide_flaps.py` with Python 3.10 or later. The second
checks the nonzero example, count and two further boxes. The first
covers the original box. The geometric argument above explains why
the smaller normalization is valid.
