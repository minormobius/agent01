# Seven 07 · Completing both sides of the edge UB

30 December 2026 · Draft for independent review ·
[Interval checks](fourstars.py) · [Two stars](neighbor.md) ·
[Exterior hinge](dial.md)

**The stars at A and C can be completed simultaneously.** Together
with U and B these give four complete seven-stars, comprising twenty
unit triangles. The two thresholds for this disk are exactly the
ones for the eight faces in [dial](dial.md) and [neighbor](neighbor.md).
Even the sharp motion at the upper threshold extends to all four stars.

## 1. Statement

Use the unit spokes, frame and rectangle of [neighbor §1](neighbor.md#1-the-two-questions).
In particular U is at zero, with

    h = √3/2,     a = (1,0,0),     b = (1/2,h,0),     k = (0,0,1),
    o = (1/2,(w−1/4)/h,z₀),       c = (r,(1−r)/(2h),f),    z₀,f > 0,
    .83 ≤ w ≤ .87,                −.4 ≤ r ≤ −.365,
    N = b × c,     e = b+c,       d = (1−cos H)e/2 + sin H N,
    t₀ = (2 o·c − w)/(o·N),       H₀ = 2 arctan t₀,
    τ = f/(2 N·k),                H* = π/2 + arctan τ.

Use exactly the indicated labels and orientations. The first line
gives the prescribed faces. The first two lines form the old disk.

    UOA UAB UBC BDC
    UCS USZ UZP UPO AGB BGF BFE BED
    AOR ART ATJ AJG CDI CIL CLV CVS

The last line closes the links G,B,U,O,R,T,J at A and S,U,B,D,I,L,V
at C. The boundary of the resulting disk is SZPORTJGFEDILV.
Only U,O,A,B,C,D are prescribed. The remaining twelve vertices
are free subject to unit edges. Use affine maps on the faces.

| Exterior angle | One embedded copy at that shape | Disjoint copies accumulating there |
| --- | --- | --- |
| H = 0 | No | Yes |
| 0 < H ≤ H₀ | No | No |
| H₀ < H < H* | Yes | No |
| H* ≤ H < 2π | Yes | Yes |

Accumulation means disjoint pairs converging to a common labelled
map with the prescribed positions in the limit. Every yes in that
column admits a whole interval of embedded copies disjoint at
different times. At the [reference](fourchain.md#2-exact-equations-and-the-projection),
H₀ ≈ 85.810° and H* ≈ 108.585°. The angle 107.987° still permits
one copy while excluding accumulation.

The no entries follow by restriction. At zero D = U, then up to H₀
the edge UO hits BDC by [neighbor §2](neighbor.md#2-first-contact-is-with-uo).
For 0 < H < H* use [dial §§2–3](dial.md#2-limiting-comparisons-and-the-exterior-face).
Likewise [dial §§1–4](dial.md#1-what-is-prescribed) force shortening of
OB in positive UAB order up to the stated angle above H*. At H*
the sharp bound is lim inf Δw/D₄ ≥ z₀, where D₄ is the greatest
displacement of U,A,B,O between the copies and w is measured in
each copy from its own U. We prove sufficiency and sharpness below.

## 2. Adding three vertices at each center

Use the **unchanged twelve-face construction** of [neighbor §§3–5](neighbor.md#3-completing-the-links)
in each angle range, including its choices at F and E. We specify
six additional vertices. For a row of the following table subtract
the center from each of the four old vertices to get X,Y,Z,K.

| Center | X | Y | Z | K | New tips in order |
| --- | --- | --- | --- | --- | --- |
| A | O | U | B | G | R,T,J |
| C | D | B | U | S | I,L,V |

For unit vectors with X·Y = 1/2, let

    rot(X,Y,u) = [Y + u²(X−Y) + 2u(X × Y)]/(1+u²).

This rotates Y around X by 2 arctan u. Given a triple (α,β,sign)
place the first and last new spokes and then the middle one by

    P₁ = rot(X,Y,α),     P₃ = rot(K,Z,β),     P₂ = Lsign(P₁,P₃),
    L±(p,q) = m(p+q) ± √((1−m)/(1−(p·q)²)) (p × q),
    m = 1/(2+2 p·q).

Add the center back to get the positions. These formulas give
unit spokes and unit distances between adjacent tips. All tip
intersections used here are regular by interval checks.

For **A** take (5,−7/2,−) for H₀ < H < π and (17/20,3,−)
from π through the limit 2π. For **C** use this table. The last
column gives angular rates for §4 when needed.

| Range | Parameter | C triple | Rates |
| --- | --- | --- | --- |
| H₀ < H < H* | t = tan(H/2) | (3/2,−4,−) | |
| H = H* | x = cot(H*/2) | (3/2,−4,−) | (4,−3) |
| H* < H < π | x = cot(H/2) ≥ .35 | (3/2,−4,−) | (4,−3) |
| H* < H < π | x = cot(H/2) ≤ .35 | (5,−7,−) | (6,−6) |
| π to 3π/2 | u = tan((H−π)/2) ∈ [0,1/3] | (7/10,−2,+) | |
| π to 3π/2 | u ∈ [1/3,1] | (5/4,−5/2,+) | |
| 3π/2 to 2π | v = tan((2π−H)/2) ∈ [4/5,1] | (5/4,−5/2,+) | |
| 3π/2 to 2π | v ∈ [1/4,4/5] | (−1,−2,−) | |
| 3π/2 to 2π | v ∈ [0,1/4] | (−4/5,−3/2,+) | |
| H = 0 | limit from 2π | (−4/5,−3/2,+) | (0,0) |

At overlaps either entire row works. Use the matching branch of
neighbor §3 at 3π/2. No continuity in the starting shape is needed.

## 3. A single copy between the thresholds

For H₀ < H < H* the old disk embeds by neighbor §3. Check every
pair of faces involving at least one new face.

* On a common edge the opposite tips are distinct. Two equilateral
  triangles with the same base and distinct tips meet just in the
  base, including when coplanar.
* For pairs sharing at most one vertex the checker finds a linear
  functional strictly positive on all differences of distinct
  vertices, taking the first vertex from the first face and the
  second from the second face. By convexity the only possible
  contact is at a common vertex.
* Two pairs use a separate functional to allow arbitrarily close
  approach to first contact. For AOR against either BDC or BED
  take Q(X) = (2c−b−t N)·X from neighbor §3. This is nonnegative
  on BDC and BED and strictly negative on A and O since t > t₀.
  The checker verifies Q(R) < 0 as well.

The tests cover .65 ≤ t ≤ 1.5, using t > t₀ separately for O.
This proves existence on the entire gap.

## 4. The critical motion and the interval above it up to π

Take H* ≤ H < π. Start the old motion of [neighbor §4](neighbor.md#4-moving-the-two-stars-for-h--h--π)
with its specified target σ at D. In particular B starts with
velocity k and C with velocity −f(c × s)/(b·(c × s)), where s
is the position of S. Before adding the common translation
time squared times W/8, W = (.3,.88,.37), the vertices U,A,O,S,Z,P
are stationary.

Use §2 only at time zero. To continue P₁, transport it with X by

    P₁' = (X × X' + ω X) × P₁.

The same angular velocity carries X to X' since X·X' = 0.
Thus the lengths and mutual dot product are preserved. Do the
same for P₃ with K. The two constant rates ω at A are 3 and 3/10.
At C take the rates in the table. Continue P₂ by the same tip
formula. Regularity gives an analytic motion for small times.
The checker differentiates P₂ by solving its three dot equations
as in neighbor §4.

For each vertex use its initial velocity as forward direction,
substituting W for U,A,O,S,Z,P. This gives the limiting direction
up to positive scale of every forward displacement between times
approaching zero, even if the times approach each other much faster.
For the stationary group this follows from the exact quadratic
translation. For the others it follows by averaging velocities.

The following tests apply to **every pair involving a new face**.
For each new face the oriented normal has strictly positive product
with the forward direction at all three corners. The corresponding
old signs wherever needed follow from dial §§5–6 and neighbor §4.
In particular the exceptional tangent corner B of BDC belongs to
no new face. The checks include C and D on that edge of BDC.

1. Faces with disjoint vertex sets are strictly separated at zero
   as in §3, so stay apart at any two sufficiently small times.
   A new face compared with itself at different times separates
   by its earlier plane, since all three forward displacements
   have positive product with that plane's normal.
2. At a single shared vertex project along its forward direction.
   The checker certifies a strict angular gap between the projected
   sectors. It either puts the other two rays strictly outside
   a supporting edge of one oriented sector, or finds a line
   strictly separating both pairs of rays through the apex.
   Both projected areas are positive. For two different times
   project instead along the **exact displacement of the shared
   vertex**. Both apices then agree and the strict gaps persist.
   Only the apices could meet, and their spatial positions differ.
   At equal times use the limiting direction directly.
3. For an edge check distinct opposite tips as in §3. Here is the
   between-time argument, including a possible flat edge. For
   consistently oriented triangles the signed heights of the
   two tips against the other's plane have the same sign, by the
   scalar triple product. If positive at zero, use the earlier
   face plane. Both shared vertices move strictly forward across
   it and the later tip stays on its positive side. If negative
   use the later face plane with the roles reversed.

   In the flat case the normals agree at zero because the tips
   are distinct. Both faces have strict signs at all corners.
   Indeed the only new edge adjacency to BDC is CDI on CD, and
   its rotation parameter 3/2 or 5 excludes flatness. If at the
   earlier time the other tip has nonnegative height, use the
   earlier face plane again. All three later corners move strictly
   forward relative to it by agreement of the limiting normals.
   Otherwise take the plane of the second face at the earlier
   time. The first face is in its closed negative half-space,
   and the later second face is strictly positive.

Together with the old proof this gives embedded copies disjoint
at all distinct small nonnegative times. At H* the initial velocities
of U,A,B,O are still 0,0,k,0. Comparing with time zero attains z₀
since the derivative of w is o·k. Completing both stars costs
nothing in the sharp bound.

## 5. The other half of the circle

For π ≤ H < 2π take the indicated old branch and project the
boundary along e. The checker strictly separates every pair of
nonadjacent projected boundary edges. All eight new oriented faces
have strictly positive normal product with e. On the old disk
only UBC and, at π, BDC have zero product, by neighbor §5.
Perturb to e+εN for sufficiently small ε > 0 as there. Now
**all** faces are positive and the boundary stays simple. Indeed
adjacent edges cannot overlap without giving a nonadjacent
contact, and every edge belongs to a nondegenerate projected face.

For clarity, a triangulated disk with these properties projects
injectively. Off the projected edges the count of preimages equals
the winding number of the projected boundary, by summing oriented
triangle boundaries. It is at most one. At any interior point the
map covers a neighborhood of its image, since across an interior
edge the two triangles are on opposite sides, and at an interior
vertex the positive steps make at least one full turn. Thus two
interior preimages would force a double count nearby. An interior
image on the boundary would cover exterior points, also impossible.
The boundary itself is simple. This proves the assertion.

The whole disk therefore embeds. Translations along the perturbed
direction give the required interval.

## 6. Opening from the completely shut limit

Now H = 0 in the prescribed limit. At time t > 0 use H(t) = 2π−t
and the old motion of [neighbor §5](neighbor.md#5-the-other-half-and-the-shut-limit),
including translation t e + t² N/2. At time zero use the last row
of §2. Keep the added spokes at A fixed relative to A. Transport
those at C as in §4 with rates 0,0. This is well defined through
zero. At each small t > 0 the boundary test and the new positive
products along e persist by continuity, so §5 still gives an
embedding for that time.

**Limiting contacts.** At zero delete UBC and BDC, identify U with
D, and glue the corresponding edges BU to BD and CU to CD. This
gives a disk with the same boundary and interior vertices B,A,C.
It projects injectively along e by §5, now without any perturbation.
Indeed all remaining triangles have strictly positive products,
and the boundary test includes this endpoint. The two omitted
faces each project to the segment BC through the projected midpoint
U = D. In the contracted disk this segment consists precisely of
the two glued edges.

**Ordinary comparisons.** Old pairs are already handled by
neighbor §5. All eight new faces have strict normal products at
all corners with the actual initial velocities, checked using
e at the fixed relative vertices, e−N at D and the differentiated
construction at I,L,V. Pairs with no limiting contact are done
by continuity. For ordinary edge and same-face comparisons use
§4. For a single common vertex other than D use §4 with direction
e. The required angular gaps follow from the embedded projected
disk. In particular for CIL, CLV, CVS against UBC or BDC the
collapsed sector from C is just the ray to the midpoint, strictly
separated from these three sectors by the intervening triangles
CDI and UCS. Both rays of the collapsed face point the same way
with nonzero lengths, so this separation persists. For CDI against
BED at D the checker verifies the sector gap separately along e−N.

**Extra contacts at the contraction.** What remains is CDI against
the U star and BDC. In particular CD now lies on CU, and all
U-star faces contain the limiting D. Write

    X₁ = e·X/3,       Z₁ = N·X/|N|².

At time t the U star has X₁ ≤ 1/2+t and Z₁ ≥ t²/2. The BDC plane
has equation

    Z₁ = t²/2 − 2 tan(t)(1/2+t−X₁).

The checker verifies N·I < 0 at zero. Hence CDI is on or below
the BDC plane for small t, by the common edge CD and strictness
at I. It also has Z₁ ≤ t²/2 by the three corners. For 0 < s < t
this separates earlier CDI from the later U star. For X₁ ≤ 1/2+s
the later plane lies strictly below both the earlier plane and
s²/2, since 2 tan(t)(t−s) > (t²−s²)/2 and tan(t) > tan(s).
This separates later CDI from both earlier BDC and the earlier
U star, which all satisfy the indicated X₁ bound at time s.

Finally later BDC is strictly on the positive side of the earlier
CDI plane. This follows at C,D from the velocity products. At B
it follows by continuity since at zero the normal of BDC is −N,
so the signed product at I is positive and the opposite-tip
products agree in sign. This handles both orders of every extra
contact. The interval of pairwise disjoint embeddings excludes
time zero itself.

## 7. Replay and scope

Run with Python 3.10 or later and assertions enabled.

    python3 -BS dial.py
    python3 -BS neighbor.py
    python3 -BS fourstars.py

The new checker verifies the oriented disks before and after
contraction, then uses the integer intervals of neighbor with
outward rounding on a grid of 10⁻¹². It covers the closed w,r
rectangle for each row. The critical row substitutes
x = √(1+τ²)−τ directly. The two rows above it intersect their
x cells with the enclosure of 0 ≤ x ≤ √(1+τ²)−τ, bounded above
by .8. All other ranges are as in §§2–3.

A failed test subdivides a closed cell and requires both children
to pass. A comparison drops out only when it holds on the parent.
For spatial separation the midpoint data only suggest a normal.
The final test uses integer lower bounds on its product with
every vertex difference over the whole cell. The order of
subdivision affects the cost alone.

This is a local extension with a shape-dependent time interval.
The four stars do not settle a full surrounding ring. For example,
it remains to complete the next star at D while preserving the
motion at H* or the approach to the shut hinge.
