# Seven 07 · Three stars suffice at the last 334 contact

1 January 2027 · Draft for independent review · [Exact checks](three334.py)

**The fourth star is unnecessary when X = C and either Y = A or
Z = B.** In particular, in [uniform334 §7](uniform334.md#7-the-coincident-bearings)
we can delete the final appeal to an AB edge with both ends complete.
The missing constraint comes from testing the same face CZW at
two corners, C and Z. The bars on CA′Z force the two tests to sum
to zero.

## 1. The smaller patch and the claim

Take just these three complete unit stars in coherent link order,
closing each row cyclically.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

There are 17 faces on 16 vertices. A prime marks a distinct vertex
in the domain. In each of two disjoint embedded copies keep all
these incidences. As in [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns),
require in the first copy that each primed vertex be within ε of
its namesake, and at every vertex that the copies agree within ε.

There exists ε > 0 for which these tests are impossible if in the
first copy also

    |X−C| ≤ ε,       min(|Y−A′|, |Z−B|) ≤ ε.                          (1)

There is no lower bound on the openings or separation of the copies.
The claim is local and gives no numerical ε. It leaves other limits
on three stars open.

## 2. Reductions that use only these stars

Otherwise send both errors and the tolerance in (1) to zero.
Translate C to zero in the first copy and pass to a common labelled
limit. Exchange the two ends of the path and reverse cyclic orders
if necessary, so X = X′ = C and Y = A in the limit.

If also Z = B, use [both334 §§2–3](both334.md#2-one-back-tip-has-to-return).
Section 1 there is unnecessary since X = C is given. The two
polygons at C force exactly one of y = A and z = B. On the side
with that equality the W edge and the three consecutive faces at
the adjacent complete star give the centroid crossing. In the
exchanged reading use X′ at A′.

Now assume Z ≠ B. Start [uniform334](uniform334.md) directly at
its single contact in §1. Its §§1–6 use only the displayed links.
In particular X′ is the tip at A′Z opposite C, and X is the tip
at BY opposite C. The transverse disk in §6 uses the pairs of
faces on A′z and BA, which are actual distinct edges here.
Neither A nor B′ needs a complete star. These sections exclude
the case M ≠ C and x ≠ C. The M = C test at the start of §7
uses just A′zM and CYB with the order of B and z.

Thus x = x′ = C. Use the coordinates of uniform334 §5 with positive
comparisons on CA′Z and W above the plane. Write

    a = A′,     b = B,     a·b = 1/2,     k = (a × b)/|a × b|,
    p = Z = a−b,      z = b,       y = b−a.

Here y = a was excluded by four consecutive shut folds at B.
W is the regular apex above C,A′,Z. The tip N is the regular apex
**above** C,B,y by the penultimate paragraph of §7.
Indeed x approaches C from above by the four ordered faces at B,
so an edge to an apex below would pierce CBy. This tests only
the x at B.

## 3. A bar identity at the boundary vertex Z

Use differences between the copies as in [tetra244 §2](tetra244.md#2-what-the-tetrahedron-forces).
First divide on C,A′,Z by the largest displacement length on
these three and take limits V. By uniform334 §§4–5 the unit
direction at A′ is b−a = −p. This uses the edge x′M
and the directional test on A′B′. In particular V_A′ is parallel
to p even if A′ vanishes at this scale.

Both V_C and V_Z are horizontal.
At C the normals on CYB and CzA′ are opposed. At Z the normals
on CA′Z and A′X′Z are opposed. All four comparisons are positive.
The weak signs hold at the boundary vertex Z by the individual
[corner estimate](../../hinges.md#1-moving-in-from-a-corner),
regardless of how fast X′ or W moves.

For horizontal v let L(v) be the coefficient of a in the basis
a,p, so L(v) = (4a−2p)·v/3. The three bars give

    3[L(V_C) + L(V_Z) − 2L(V_A′)]
       = 4 a·(V_C−V_A′) − 2 p·(V_C−V_Z) − 4 b·(V_A′−V_Z) = 0.        (2)

But L(V_A′) = 0. At both C and Z the positive comparison on CZW
requires L ≤ 0, since its normal p × W is orthogonal to p and is strictly
negative on a. Hence both coefficients vanish. All three vectors
are parallel to p. The CA′ and CZ equations then make them equal
since a·p = 1/2. By normalization they all survive, so

    V_C = V_A′ = V_Z = −p,      b·V_C = 1/2.                         (3)

No rate for any other vertex entered (2).

## 4. The other end of BC

At B the last three sectors from x through N,y to C have spokes
in the limit

    d = −b,     e = N−b,     f = −a,     d.

They all have positive comparisons. From CYB cross BC, By and BN,
which are open since Y ≠ y, C ≠ N and x ≠ y. This avoids any sign
choice on the internal faces of the triple of shut folds at B.

The determinant of d,e,f is positive since N is above and
det(−b,k,−a) > 0. The three normals therefore put the nonzero
unit direction at B in the nonnegative span of d,e,f. Their
products with b are −1, −1/2, −1/2. The product at B is strictly
negative, opposite to (3). Normalize afresh on B,C by their
larger displacement. At least one survives, so the two products
cannot be equal as required by the BC bar. This proves the
exclusion under (1).

Run `python3 -BS three334.py` for the oriented patch, open edges,
tetrahedral signs, identity (2) on a basis of all displacements
and the final sign conflict. The reductions, orders and compactness
argument require geometric review.
