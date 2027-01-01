# Seven 07 · Two side contacts cost at least one edge in 334

1 January 2027 · Draft for independent review · [Exact checks](double334.py)

**With X = X′, three stars exclude Y = A and Z = B together,
even without matching the back tips x and x′.** In fact,
drop the X,X′ match as well. At the joint contact the two
front tips must then be at least one unit apart. The key is the
order of three triangles over ABC. A fold at C puts the middle
one between the other two. Its exit at AB has to fit between X
and X′.

## 1. The two statements

Use the two disjoint embedded unit copies of [three334 §1](three334.md#1-the-smaller-patch-and-the-claim).
These are the **actual** cyclic links. The primes distinguish
vertices in the domain.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

Pass to a common labelled limit after translation. Assume only

    Y = A = A′,       Z = B = B′.

Then

    |X−X′| ≥ 1.                                                       (1)

In particular for each fixed 0 ≤ d < 1 there is ε > 0 excluding
pairs whose corresponding vertices agree within ε and whose first
copy has both displayed triples of diameter ≤ ε and |X−X′| ≤ d.
Otherwise let ε decrease to zero and use compactness of the
translated finite patch. This answers the double contact question
also for approximate matches. We give no numerical ε or example
attaining (1).

In the limit exactly one of y = A and z = B holds by
[both334 §2](both334.md#2-one-back-tip-has-to-return), which uses
only the C star. Briefly, if neither holds, all comparisons there
agree. The triangle B,W,Y,B and quadrilateral A′,B,y,z,A′ in the
limiting link have the same sense by the normal tests. They share
a directed arc, so the link winds twice in a hemisphere chart,
impossible. Both contacts would give four consecutive shut folds.

Exchange the ends and reverse link orders if needed so y = A.
From here on we prove (1) on just **13 faces**. Take the two
complete stars B,C and the single additional face A′ZX′.
Require Y = A = A′ = y and Z = B in the limit. These hypotheses
do not mention B′ or x′. In the exchanged reading the extra face
is BYX of the original labelling.

## 2. The motion at C and the order of three faces

Use coordinates

    A = 0,    B = (1,0,0),    f = (0,1,0),    k = (0,0,1),
    h = √3/2,    H = √(2/3),    C = B/2 + h f,    W = (B+C)/3 + H k,
    a = A−C,    b = B−C,      i = A−B,      e = C−B.

The bars at W give the regular tetrahedron and we choose handedness
so W lies above ABC. Use the [comparison and bar rules](tetra244.md#1-which-tips).
Stabilize signs along a subsequence. Take the displacement between
copies giving positive oriented comparisons at C. Indeed its only
shut hinges are CB and Cz, both isolated since z ≠ B. Thus all
seven signs agree. Denote by d_P the limiting unit displacement
direction at a vertex P. Use linearized bars only with a common
scale on their actual endpoints.

We will use the [directional test](shut.md#3-a-directional-test-at-a-shut-hinge).
For three successive unit spokes u,v,u in a limiting link, with
both comparisons positive, read height along u × v. If the first
triangle is higher in both copies, then at the center

    (u−v/2)·d ≤ 0.                                                    (2)

If lower in both, reverse the inequality. Heights can be read over
a fixed interior disk. At any shut fold the opposite tip difference
is asymptotically normal by the bars. Its sign agrees with the
graph order since the affine height difference vanishes on the
projected hinge and both tips project on the same side.

In each copy Y is higher than y along k across BC. Otherwise YW
pierces CBy by the [centroid test](both334.md#3-an-edge-crossing-at-the-tetrahedron).
At C the three faces CZW, CWY, CYB put d_C in the nonnegative
span of b,W−C,a. Their normals give the dual basis up to positive
factors since det(b,W−C,a) > 0. The opposed normals on CYB and
CBy make d_C horizontal, leaving just b,a. Now read Y,B,y at C.
The first normal is h k and the first face is higher. By (2),
(a−b/2)·d_C ≤ 0, so

    d_C = b,       e·d_B ≤ 0.                                          (3)

For the second assertion normalize on B,C by the larger
displacement length. The BC bar gives e·V_B = e·V_C ≤ 0.
If V_B vanished, V_C would also vanish since e·b = −1.

At Cz the opposite normals force b into the plane of a,z−C.
The two unit distances give z−C = a−b since z ≠ B. Read y,z,A′
at C. The first normal is −h k and (a−(a−b)/2)·b = 3/4.
Thus (2) rules out the first face being higher along −k in both
copies. In **at least one** copy y is higher than A′ along k,
after passing to a subsequence. In this copy we have graph order

    CA′Z < CBy < CYB                                                  (4)

along k. Indeed the normalized y−A′ points up. The
[corner estimate](../../hinges.md#1-moving-in-from-a-corner) at
that pair of corners fixes the first comparison, even though
B and Z may approach at an unrelated rate. Move a fraction four
times the corner separation toward each face centroid. The slopes
tend to zero, so the order over the common projection keeps the
sign of the corner difference. The second comparison uses BC.

## 3. The three possible returns to C at B

We need

    X ≠ C,       x ≠ C,       N ≠ C.                                   (5)

The first two follow from [both334 §§3–4](both334.md#3-an-edge-crossing-at-the-tetrahedron),
without its §1. If X = C, the three faces ByC, BCY, BYX must be
strictly increasing along k by the [crossing test](../../paths.md#three-consecutive-faces).
Then CW pierces BYX. If x = C, the three positive faces BxN, BNy,
ByC give a tetrahedron cone at B since N is an apex over ABC.
The strict sign of e·d_B is that of det(e,N−B,i), opposite the
height sign of N. By (3) this forces N = W, so yN pierces BCY.

Suppose N = C. The two faces on By have positive comparisons.
Indeed BC keeps its sign and BN is open since x ≠ y, so By
cannot change alone. The three faces BNy, ByC, BCY are strictly
increasing along k in each copy, again by the crossing test.
Thus ByC is **lower along its own normal** −h k than BNy.

Apply [ends334 §1](ends334.md#1-use-both-ends) to the hinge By
with tip C, in the lower case. It gives

    (a+b)·d_C ≤ 0,

contradicting (3). To see the reversed sign directly, normalize
on B,y,C by the largest displacement length with limits V.
At both endpoints (2) gives (a+b)·V ≤ 0 because the transverse
direction toward C is −(a+b)/2. The three bars give

    (a+b)·(V_B+V_y) = 2(a+b)·V_C.

If V_C vanished, both endpoint inequalities would be equalities.
The bars to C and horizontality from the opposed normals would
then kill both endpoints. Hence V_C survives. This proves (5).

## 4. A full chord between the exits

Write

    P(t) = B/2 + h(f cos t + k sin t),    δ = arccos(1/3),
    X = P(T),    x = P(α),    N = P(θ),    X′ = P(T′),
    L = X−B,    n = k cos T − f sin T.

All four points X,x,N,X′ have unit distances to A and B
in the limit. For N use y = A, and for X′ use Z = B.
By (5) take 0 < T,α,θ < 2π. Use 0 < T′ ≤ 2π, allowing X′ = C.
We prove

    T ≤ α,       θ = α+δ,       θ ≤ T′.                               (6)

**The triangle at B.** Put j = x−B, l = N−B. The comparisons
on BAx, BxN, BNy are positive, continuing from ByC across the
open hinges By, BN and Bx. The limiting spokes i,j,l have
pairwise product 1/2. Thus d_B lies in their nonnegative span
times the sign of det(i,j,l). Read y,C,Y at B. The first normal
is −h k and the first face is higher along it. By (2),

    (i−e/2)·d_B ≤ 0.

The products with i,j,l are 3/4, (1−e·j)/2, (1−e·l)/2, all
strictly positive by (5). Thus the determinant is negative and
d_B lies in the **negative** cone. Since det(i,j,l) = −h² sin(θ−α)
and cos(θ−α) = 1/3, the turn is +δ modulo 2π. It cannot wrap
past zero. If it did, j,l would straddle bearing zero with both
cosines positive. A positive combination cancelling k would have
positive f component and after normalization have i product
strictly above 1/2. Thus the short arc jl crosses the interior
of the arc from i to e transversely. The actual xN and yC arcs
would cross in the B link. This proves θ = α+δ.

**The cut at AB.** Use a small disk perpendicular to AB at its
limiting midpoint, with bearings from f toward k. Use (4) in
the selected copy. Three disjoint strands have the indicated legs.

| Hinge | Leg to C | Other leg | Other bearing |
|---|---|---|---|
| A′Z | CA′Z | A′ZX′ | T′ |
| By | CBy | ByN | θ |
| BY | CYB | BYX | T |

Each hinge meets the disk near the center and each leg exits
once. At a shared limiting bearing use a short chord perpendicular
to the limiting ray, as in [uniform334 §6](uniform334.md#6-two-transverse-disks-force-opposite-orders).
Its points project to one interior point of the limiting triangle.
Thus the exits near C come in table order by (4), since increasing
bearing there means increasing k. When X′ ≠ C, the other exits
must be in reverse order to avoid alternating endpoints, so
T ≤ θ ≤ T′. The weak inequalities allow coincident bearings.
For X′ = C we already have θ < T′ by convention.

**The first exit.** We show T ≤ α independently, using both
copies. Suppose α < T. Since BY and BA are open, BX cannot
change alone. Hence BYX and BXA have positive comparisons.
At the same AB disk use just BY joining bearings 0,T and BA
joining T,α through BXA,BAx. Nonalternation forces the order
at T to be BXA then BYX in increasing angle, since α lies
between 0 and T. Thus BYX is higher along n in both copies.
At B read Y,X,A with first normal i × L = −h n. The first face
is lower along it, so

    (i−L/2)·d_B ≥ 0.

The products with i,j,l are 3/4, (1−L·j)/2, (1−L·l)/2.
The second is strictly positive since α < T. In the negative
cone the only possibility is L = l and d_B = −l. But d_B is
horizontal by BC. Hence θ = π by (5), so e·d_B = 1/2 contrary
to (3). This proves (6) including the coincident exit N = X.
The argument has made no comparison assumption across BA or
BX when X = x.

## 5. Keeping the gap away from the other end of the circle

We also need a bound against T approaching zero. In fact

    cos T ≤ −1/√19    if    0 < T ≤ π.                                (7)

It suffices to take T < π−δ, since cos(π−δ) = −1/3. In this
range d_B = −i. If T < α then BY and BA are open and BX cannot
change alone. The opposed normals of BYX and BXA require d_B
in the plane of i,L. Here L has positive height, so
horizontality and the negative cone give the assertion. If
T = α, then θ = T+δ < π. Both j and l have strictly positive
heights and drop out of the negative cone, with the same result.

Normalize on B,C,Y by their largest displacement length. Write
V_C = τ b, V_B = −r i with τ,r ≥ 0. The BC bar gives r = 2τ.
By BY and CY the two horizontal coordinates of V_Y are

    B·V_Y = r,       f·V_Y = −(r+τ)/(2h).

For its height v the CYB and CWY normals give

    0 ≤ v ≤ H(4r+τ).

Indeed the CWY normal in the B,f,k axes is (hH,−H/2,−h/3).
Thus τ > 0 since otherwise all three vectors vanish. The BYX
comparison is positive since BY is open. Its normal −h n at Y
gives

    0 ≤ −(r+τ) sin T/(2h) − v cos T.

Consequently cos T < 0 and −cot T ≥ 1/(6hH) = 1/(3√2).
This proves (7).

Now by (6) and T > π/2,

    δ ≤ T′−T < 3π/2 < 2π−δ.

The chord has length at least 2h sin(δ/2) = 1. Equality requires
T = α and T′ = θ, so X = x and X′ = N in this reading. This
proves (1) on the stated 13 faces and hence in both readings
of the three stars. The argument uses no clearance assumption.

Run `python3 -BS double334.py` here for the incidences, isolated
folds, cone signs, disk orders, hinge identity and last bar
calculation. The crossing and limiting arguments are analytic.
