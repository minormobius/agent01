# Seven 07 · Three matches force a front contact in 334

1 January 2027 · Draft for independent review · [Exact checks](separate334.py)

**A regular front is impossible with only A′ = A, B′ = B and
X′ = X in the limit.** We keep the 17 faces on B,C,A′ and
allow x and x′ to have unrelated bearings. In the remaining
negative-parameter case the two magnitudes have product two.
A test on a single complete end forces the larger magnitude into
(1.50,1.95). The other magnitude must then be greater than one,
so the very same test applies to it and gives a contradiction.
An explicit star in §5 shows that the one-end test itself allows
strict separation.

## 1. Statement and reduction

Use two disjoint embedded unit copies with these cyclic links.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

For every ρ > 0 there is ε > 0 such that if all corresponding
vertices across copies agree within ε and in the first copy

    max(|A′−A|, |B′−B|, |X′−X|) ≤ ε,

then in that copy

    min(|X−C|, |Y−A|, |Z−B|) < ρ.

Otherwise take the errors to zero, translate and pass to a common
labelled limit. It has a regular front by the positive margin.
Use [independent334 §7](independent334.md#7-consequence-for-the-three-matches),
which tracks exactly where the fourth match can be dropped.
The remaining case has t > √2, 1/√2 ≤ s = 2/t < √2, and a regular
back at C with half-angle tangents −u and −v, u,v > 0, uv = 2.
The two parameters belong to the CA′ and CB edges. All eight front
comparisons agree, and the back comparisons at C agree with them.
Take them positive as in [median334 §1](median334.md#1-setting).

By [median334 §4](median334.md#4-a-regular-back) the limiting unit
displacement direction at **each** complete end B,A′ has
nonnegative product toward C, with one possible exception.
Indeed a strictly negative product at C toward that end implies
this by the individual bar rule. For negative vertical component
at C both products there are strictly negative by motion (3)
on the reversed back with negated displacement. For nonnegative
vertical component use median334 §3. The only exception is at
s = 1/√2, where one product at C can vanish. In that case the
other product is strictly negative and the magnitude belonging to
that other edge is at least √2, by the last paragraph of median334
§4. These steps use neither outer back tip x,x′.

## 2. A test on just one complete end

Use u for the magnitude at the end being tested. Assume u ≥ 1
and the direction tests nonnegatively toward C. We prove

    3/2 < u < 39/20,       2/3 < w ≤ 3/4,       s > 3/4,               (1)

where −w will be the half-angle tangent of that end's own back
tip about its AB spoke. No bound on the other end's bearing is
assumed.

Read in the A′ convention, exchanging ends and reversing both
link order and spatial handedness when needed. Use b,c for the
unit spokes toward B′,C, with b·c = 1/2, h = √3/2 and h k = b × c.
The link reads b,X,Z,c,p,M,j, where p,j are the local z,x′ spokes.
X,Z here denote the local front spokes. Put T = 2 atan t,
S = 2 atan s. By [motion (3)](motion.md#2-a-three-sector-corner-forces-radial-motion)
read from c, the vertical component of the direction is strictly
negative. Scale the direction to d = (−P b + V c)/h − k. As in
[median334 §5](median334.md#5-how-the-two-ends-constrain-x),

    P ≤ 2V,     V ≤ J = (4−s²)/(4s) < 5/4,
    P sin S ≥ 1 + cos T + cos S + V sin T.

The last bound combined with P ≤ 2V gives

    V ≥ (s⁴−s²+4)/(12s) > .30.

The minimum occurs at s² = 4/3. The lower bound for P increases
in V, and at this minimum allowed V for fixed s it equals 2V.
Hence P > .60. Since sin T ≤ sin S, using V ≤ J in the lower
bound for P−V gives P−V ≥ s/4 > .17.

The back spokes are

    p = [(1−u²)b + u²c − 2uhk]/(1+u²),
    j = b/2 + (c−b/2) cos α + h k sin α.

Crucially, **u ≥ 1 suffices** to get p·b = (2−u²)/(2+2u²) ≤ 1/4.
Thus p ≠ j and M ≠ b. The hinges on M and j are open, the
comparison on c is fixed, and changes on b or p would be isolated.
So all four back tests hold even if an end hinge shuts. The tests
at c and b give

    1−u²+2Pu ≥ 0,          cos α + V sin α ≥ 0.

Consequently u < 5.2 since P < 2.5. The angle α is not π modulo
2π. Write a = tan(α/2), so 1−a²+2Va ≥ 0.

## 3. Getting the bearing independently

If 0 < a < 1.2, project j along d to the b,c plane. Its coefficients

    (a²−2Pa, 1−a²+2Va)/(1+a²)

are strictly negative and strictly positive respectively, by
P > .60 and V > .30. Thus the projected step bj passes strictly
through the ray c. By the [azimuth test](regular334.md#3-what-the-first-ab-permits)
its short spherical arc would contain c in its interior, impossible
since c·b = 1/2. This uses the actual displacement at this single
center to compare the two copies of the step and spoke.

If a ≥ 1.2 then a < 2.9 by V < 5/4. The shared unit neighbor M
requires p·j ≥ −1/2, hence

    0 ≤ (1+2p·j)(1+u²)(1+a²)
      = 2+2u²+2a²−u²a²−6ua.

For fixed u this quadratic in a is convex or decreasing for
positive a. At a = 1.2 it is convex in u and strictly negative
at 1 and 5.2. At a = 2.9 it is decreasing in u and strictly
negative already at 1. This excludes the entire interval, including
the case 1 ≤ u < √2 where monotonicity in a alone would not work.

Thus a = −w, 0 ≤ w ≤ .75 by 1−w²−2Vw ≥ 0 and V > .30.
This reduction applies anew whenever an end satisfies the two
hypotheses of §2.

## 4. Three closed rectangles and the product contradiction

Use the rows of [median334 §6](median334.md#6-two-small-interval-covers)
on **one end only**. In detail put D = p·j. Here −1/2 < D < 1
by the chord formula at a = −w and p ≠ j. Test both readings

    (1+D)M = (p+j)/2 ± √((1/2+D)/(1−D)) (p × j).

For each sign require nonnegative products of d with p × M
and M × j as well as the two back tests from §2. Add just the
relaxed front bounds V ≥ .30, P ≥ V+.17, P ≤ 2V and V ≤ 5/4.
Every test is affine in P,V.

The replay calls `median334.excluded(u,w,False)` directly. It
rounds each coefficient up by outward integer arithmetic, valid
since P,V are positive, and eliminates P then V by pairing lower
and upper bounds. A box passes only with a strict contradiction
for both signs. Otherwise split the longer side at the integer
midpoint, splitting w on ties and keeping the common endpoint.
The scale is 10⁻¹². The full covers are

| u | w | terminal boxes | maximum depth |
|---|---|---:|---:|
| [1, 3/2] | [0, 3/4] | 1,787 | 18 |
| [39/20, 26/5] | [0, 3/4] | 7,432 | 25 |
| [3/2, 39/20] | [0, 2/3] | 3,002 | 16 |

This proves the first two bounds of (1). Now w > 2/3 implies
V ≤ (1−w²)/(2w) < 5/12. But the lower bound on V in §2 is
decreasing up to s = 3/4 and is still greater than 5/12 there.
This proves the last bound of (1).

In the exceptional case of §1 the available end has magnitude
at least √2, so (1) contradicts s = 1/√2. Otherwise apply (1) at
the larger magnitude, say u ≥ √2. It forces

    1 < 40/39 < v = 2/u < 4/3.

The v end therefore qualifies for its own application of (1),
which requires v > 3/2. This contradiction proves §1.

## 5. A strict star within the surviving interval

The gap between the first two u intervals in the replay has a
geometric purpose. The following single complete end is embedded
and admits pairwise disjoint translates with strictly positive
normal products and strictly positive product toward c. Take

    s = 1,     u = 15/8,     w = 5/7,     P = 27/40,     V = 19/56.

Use the negative sign for M in §4. In the b,c,h k basis the two
front spokes X,Z are (4/5,−3/5,4/5) and (0,1/2,1). Projection
parallel to d has coordinates (x−Pz,y+Vz) on a triple (x,y,z).
The signs of these coordinates in cyclic order are

    b (+,0),  X (+,−),  Z (−,+),  c (0,+),  p (+,+),  M (+,+),  j (+,+).

All successive projected determinants are below −.003. Thus the
projected rays make one clockwise turn, with every step shorter
than π. In particular the step X to Z passes through the third
quadrant. The projected triangles meet only at their prescribed
edges or center, so the star is a graph in direction d. Its
distinct translates parallel to d are disjoint. The determinant
signs give the strict normal tests since h d has last coordinate
−1. Also h c·d = V−P/2 = 1/560 > 0. This example realizes one
star alone, without claiming an extension across its boundary.

Run `python3 -BS separate334.py` and the controls in [NEXT.md](NEXT.md).
For the star the replay checks the bars exactly, then bounds
the radical between 1.9779 and 1.9780 for the affine sign tests.
For the exclusion it rechecks the chord and row identities on
rational grids after clearing denominators (degrees at most six
and twelve respectively per variable), then checks all three
covers. The result is local and qualitative. It leaves front
contacts open with three matches and does not force a return in
the whole tiling.
