# Seven 07 · Arbitrarily many copies but no infinite family at the fourchain radius

30 December 2026 · Draft for independent review ·
[Integer replay](radius.py) · [Angle expansion](curvature.md) ·
[Original annulus](fourchain.md)

Keep the **original fourchain angle** and vary the common
position tolerance. There is a sharp radius R with

    .003040920 < R < .003040929                                    (1)

in units of the edge length. At this radius there are arbitrarily
large finite families of disjoint embedded five-star disks, yet
there is **no infinite disjoint family even of the eight faces**.
Above R there is a continuous disjoint family. Below R even the
finite cardinalities are bounded at each fixed tolerance.

The radius comes from an exact contact problem. At contact the
balls at U,A,C,D are tight. B has slack, so the B projection
used in the small-tolerance estimate of [fringe](fringe.md) loses
its weight. The sign at C recovers the missing estimate. An
additional test at U rules out an infinite sequence.

## 1. Setup and counts

Take any exact unit solution in the coordinate box of
[fourchain §2](fourchain.md#2-exact-equations-and-the-projection).
Use the following template labels and indices in its first annulus.

| Label | U | A | B | C | D | O |
| --- | --- | --- | --- | --- | --- | --- |
| Index | 2 | 1 | 3 | 4 | 5 | 0 |

For each copy put each of these six vertices within Euclidean
distance η of its own template position in one frame. Take the
first row or the whole disk below, or any intermediate subcomplex
containing the first row. Faces are affine unit equilateral
triangles with exactly the indicated identifications.

    UOA UAB UBC BDC UCS USZ UZP UPO
    AGB BGF BFE BED
    AOR ART ATJ AJG CDI CIL CLV CVS
    DEX DXY DYW DWI

Each copy must embed. Write n(η,d) for the maximum number of
copies with pairwise set distance at least d > 0. The value R
can depend on the exact template in its box. Put ξ = η−R and
ξ₊ = max(ξ,0). For |ξ| sufficiently small,

    n(η,d) = Θ(1 + ξ₊²/d + log(1 + R/(|ξ| + √d))).                 (2)

The constants and neighborhood size here are qualitative.
All conclusions refer to local disks. No annulus or common
projection is required of the copies.

In particular n(R,d) grows without bound as d falls, even
though each particular disjoint family at R must be finite.
All thresholds below concern **pairwise disjointness**. A
single embedded disk is a separate question.

## 2. The range of shapes

Use a frame at the actual U with A,B at a = (1,0,0),
b = (1/2,h,0), h = √3/2. Write o,c,D for the other three
positions, k = (0,0,1), N = b × c, M = (D−b) × (c−b).
Use w = o·b, r = a·c, and Φ = k·M/h. As in [dial §1](dial.md#1-what-is-prescribed),

    D = (1−cos H)(b+c)/2 + sin H N,
    Φ = √(1−c_z²) sin(H−H*).

For every bar realization at tolerance at most P = .0031,

    −.4 < r < −.365,       .860 < w < .867,        0 < H < π,
    o_z > 0,               c_z > 0.                                (3)

To see this, the scalar triple products for the last three signs
are strictly positive throughout the coordinate box, including
(B−U) × (C−U) dotted with D−U. Use the chord OB for the w bound.
Its length changes by at most 2P, changing w by at most
2P(√(2−2w₀)+P) with subscript zero denoting the template.

For r take the vectors to A,C from the midpoint of UB and
divide both by h. The two resulting unit vectors each change
by at most u = 2P/h in the original frame. Their initial product
is z = (r₀−1/4)/h². The change of either vector has component
along its original direction of magnitude at most u²/2. Its
product with the other old vector is therefore bounded in
absolute value by u√(1−z²)+u²/2. Adding the cross term gives

    |r−r₀| ≤ h²(2u√(1−z²)+2u²).

The replay checks (3) with these bounds. In particular any
common labelled limit of pairs of disjoint copies within this
tolerance must have Φ ≥ 0 by the exclusion of [dial §§2–3](dial.md#2-limiting-comparisons-and-the-exterior-face).
The unmarked vertices in the eight faces need only converge,
and their limits may coincide.

## 3. Finding the contact point

Use the original frame. Temporarily omit O and take lists of five
vectors in order U,A,B,C,D. Y denotes the original template.
Use the polynomial

    Ψ(X) = [(A × B)·(L × J)]/h²,
    A = X_A−X_U,    B = X_B−X_U,    L = X_D−X_B,    J = X_C−X_B.

It equals Φ on the unit bars. Let E(X) be the derivative of
the seven half squared bar lengths, in order UA, UB, AB, UC,
BC, BD, CD. Use Δ_e v = v_i−v_j on edge e = ij. Define the
symmetric matrix Z by uᵀZu = ∑ z_e |Δ_e u|² for edge multipliers z.
Let μ act by scalar multiplication on each vertex block. Use
I = {U,A,C,D} for the tight balls.

Solve the following 28 equations in v,z,μ,R with X* = Y+Rv.

    E(X*)ᵀ z + μ v = ∇Ψ(X*),
    (E(Y)v)_e + R |Δ_e v|²/2 = 0                 on the seven bars,
    (|v_i|²−1)/2 = 0                            for i in I,
    μ_B = 0,             Ψ(X*) = 0.                               (4)

The replay proves a root with (1), μ_i > 0 for i in I, and
|v_B| < .9998. It also verifies full row rank for the seven
bar gradients and the four ball gradients in the fifteen
position variables. The second line gives exact unit edges.
We prove global optimality in §4.

For O take the nearest point to its template on the circle
of tips common to X*_U and X*_A. In relative coordinates project
the old O minus X*_U perpendicular to A, scale to length h,
then add A/2. The resulting error is less than .00283. With
this choice the shape at contact satisfies

    −.37258 < r < −.37256,          .86505 < w < .86507.

Other allowed choices of O can occur in the upper arguments.
They all satisfy (3). Since Φ = 0, all have H = H* for the
new r. Throughout, the five-vector X* omits O.

## 4. A global bound over the six balls

On the whole coordinate box of radius P about Y, the replay
verifies positive definiteness of

    μ + R [Z − ∇²Ψ(W)] + E(V)ᵀ E(V)/10                            (5)

for **independent** W,V in the box. This is an interval matrix
test. All coordinates along the segment between two feasible
lists and at its midpoint lie in this same box.

Let X be feasible at η ≤ P, Δ = X−X* and

    s = (η²−R²)/(2R),      q_i(X) = s−v_i·Δ_i  for i in I,
    T_X = ∑_{i in I} q_i(X).

The ball constraints give q_i ≥ |Δ_i|²/(2R). The bars give
E(X*)Δ with components −|Δ_e Δ|²/2, and E((X+X*)/2)Δ = 0.
Consequently Taylor expansion with (4) gives, at an intermediate W,

    Φ(X) = ∑ μ_i v_i·Δ_i − Δᵀ[Z − ∇²Ψ(W)]Δ/2.

Taking V to be the midpoint in (5) kills the last term of (5)
on Δ. There are constants b₀,b₁ > 0 such that

    Φ(X) ≤ (∑ μ_i)s − ∑ μ_i (q_i−|Δ_i|²/(2R)) − b₀ |Δ|²
         ≤ (∑ μ_i)s − b₁ T_X.                                    (6)

Sums involving q_i run over I. The second inequality follows
by using part of b₀ |Δ|² to control the subtracted squared
lengths inside the parentheses, taking b₁ ≤ min μ_i on I
and b₁ ≤ 2R b₀. This proof needs no positive multiplier at B.

At η = R the first inequality forces X = X* for every feasible
point with Φ ≥ 0. Below R there is no such point. Hence below
R there is a finite bound on disjoint cardinalities independent
of d. Otherwise compactness of the labelled eight-face disks
in vertex coordinates would give disjoint pairs converging
to a common labelled limit, contrary to §2. This argument
uses only boundedness of the coordinates, without assuming
the limit still embeds.

## 5. Ordering at C and the upper count

For pairs close in all eight-face labels with η close to R,
the only possible common limits have five marks X* by §§2–4.
Use the frame of X* with k the oriented UAB unit normal and put
c = X*_C−X*_U in that frame. In what follows v is also expressed
in this frame. Order two disjoint copies X,X' positively on UAB.
Write u = X'−X, g for their eight-face distance and

    m = max |u_i| on U,A,B,        D₀ = max |u_i| on U,A,B,C,D.

By [window §2](window.md#2-a-bound-at-the-first-copy),

    k·u_B ≥ m/2,             b₂ g/m ≤ Φ(X) + C₀ D₀,               (7)
    u_U,u_A = o(m),           u_B = m k + o(m)

where the little-oh statements refer to coalescing pairs as
η → R. Indeed along such a sequence take the common limiting O
as the sixth template mark. Then all six errors tend to zero
around a critical template in the dial rectangle, even though the
original tolerance R is fixed. The same argument works if the
original reference varies in its compact box.

The new estimates, for fixed b₃ > 0 and C₁, are

    v_C·u_C ≥ b₃ (m + |u_C|),
    D₀ ≤ C₁ max(|v_C·u_C|, |v_D·u_D|).                            (8)

To prove the first, normalize by m+|u_C| and pass to a limit
with m giving t ≥ 0 and u_C giving V. The UC and BC bars give
c·V = 0 and b·V = −t c_z. The UBC corner comparison gives
N·V ≥ 0. Thus

    V = t P₁ + α N,      P₁ = −(c_z/h²)(b−c/2),      α ≥ 0.

The replay verifies v_C·P₁ > .2 and v_C·N > .5. Since t+|V| = 1,
the product is strictly positive. For the second estimate,
otherwise normalize by D₀. The first estimate makes all limits
except D zero. BD and CD make that last limit parallel to M,
and the replay gives v_D·M < −.6. This contradicts normalization.
All smallness thresholds for pair differences and |η−R| can
be taken fixed by the sequential arguments.

Partition the bounded vertex coordinates of the eight faces
into finitely many cells of sufficiently small diameter. Within
each one (6)–(8) imply

    D₀ ≤ C max(T_X,T_X'),     b₂ g/m ≤ (∑ μ_i)s − b₁ T_X + C D₀,    (9)

because differences of the C,D coordinates q are the two
products of (8) up to sign. Set A₀ = |s|+√d. Group T_X ≤ K A₀
together for a fixed large K, and then use successive layers
T < T_X ≤ 2T starting at T = K A₀ and doubling.

* In each layer (9) requires D₀ ≥ c₁ T if K is large enough.
  The pair (q_C,q_D) lies in a square of side 2T, with mutual
  spacing at least a constant times T by (8). Each layer has
  bounded size. Since T_X = O(R) for η near R, there are at most
  O(1 + log(1 + R/A₀)) layers.
* In the first group the k heights at B have range O(A₀)
  and spacing at least a constant times d/A₀ by (7),(9).
  This gives O(1 + A₀²/d) copies. When s < −√d use (9) again.
  It gives D₀ ≥ c₂ |s|, so the square argument bounds the group
  by a constant in that case.

Since s has the sign of ξ and |s| is comparable to |ξ|, this
proves the upper bound in (2).

## 6. The two lower constructions

At X* use the O choice in §3. The original [critical motion](tangent.md)
there embeds all five stars and has exact distance
h(t²−s²)/128 at times 0 ≤ s < t ≤ 10⁻⁵. For ξ > 0 the time
interval up to min(ξ/64,10⁻⁵) fits by the speed bound. This
already gives a continuous disjoint family at **every** η > R.
Equally spaced squared times give the power term of (2) for
small positive ξ.

For the logarithm put a₀ = |ξ|+√d. We may assume R/a₀ arbitrarily
large. The rank check in §3 and the implicit function theorem
give a smooth path of five marks on the exact bars with all four
tight distances reduced from R to R−2a₀. Indeed fix the seven
half squared lengths and prescribe the four squared distances
using the eleven independent rows. Keep the continuous nearest
choice of O. B and O retain fixed slack. The new marks differ
from contact by O(a₀), so their |Φ| is O(a₀).

Use these new marks as time zero for the negative-time motion
of [fringe §§5–6](fringe.md#5-a-motion-for-widely-separated-negative-times).
The replay here calls the strict tests of that construction
at X* using the **finite** radial directions v in its own frame.
In particular the outward products of v_C,v_D with the forward
velocities at zero are positive. Thus for fixed sufficiently
small θ > 0, the disks at −t and −s have distance ≥ c₃ t²
when 0 ≤ s ≤ θ t and t ≥ K₁ a₀ for sufficiently large K₁
and sufficiently small t. The claim uses the earlier BDC
plane as in fringe (11).

Take t up to c₄ √a₀. The O(t²) translation of U,A,O fits within
the spare a₀ by choosing c₄ small. At C,D the backward velocity
is strictly inward uniformly near contact, and B has slack.
One may reduce the time bound by a fixed constant to keep all
those properties. A geometric sequence of ratio θ from this
upper limit down to K₁ a₀ gives the logarithmic order. Indeed
the ratio of the endpoints is a fixed positive multiple of
1/√a₀, and c₃ K₁² ≥ 1 can be required. When the logarithm is
bounded a single disk suffices, obtained also by reducing the
tight radii slightly and using the time-zero embedding. Taking
the larger of the two constructions proves (2).

## 7. Why there is no infinite family at equality

At η = R suppose an infinite disjoint family exists. Choose a
sequence converging in all eight-face labels. Its five limiting
marks are X*. By (8), along the tail positive order of a pair
is precisely increasing v_C height at C. Every such height is at
most the limiting one, since v_C is outward radial there.
Discard a possible single equality. Also discard a possible
single copy with U at X*_U.

Take pairs X,X' tending to this limit, choosing X' far enough
along the sequence that its C height is strictly higher and

    |X'_U−X*_U| = o(|X_U−X*_U|).

This is possible by convergence for each choice of X. In
positive order, any limiting unit direction u of X'_U−X_U
therefore satisfies v_U·u ≥ 0 by the U ball. We show this is
impossible. The proof uses both marked faces at U meeting UA
and the unconstrained four-face fan. In particular it permits
shut hinges among the free faces.

### The additional directions at U

Express the limit in the frame of §5. Write o = (1/2,y,z₀)
for the limiting O spoke, c = (r,c_y,f) and N₀ = o × a.
We allow the slightly larger rectangle
−.37258 ≤ r ≤ −.37230 and .860 ≤ w ≤ .867 here. The UOA
and UAB corner tests give N₀·u ≥ 0 and u_z ≥ 0, using the
displacement at U alone for normalization. The replay gives

    v_U = (X,Y,Z),     X > 0,     Y,Z < 0,
    X + .42 Y < 0,     X + .13 Z < 0,     X + .32 Y + .03 Z < 0.

Hence u_x > 0. With s = u_y/u_x and t = u_z/u_x we have

    0 ≤ s ≤ .42,    0 ≤ t ≤ (z₀/y)s,    X + s Y + t Z ≥ 0.

In particular t < .13, and t < .03 when s ≥ .32. The replay
checks c·u < 0 using the two ranges separately. We also have

    c·u ≥ −.4 everywhere,             c·u > −.12 if s ≥ .32.

For the latter use r+.32 c_y > −.12 and u_x ≤ 1.

We give details of the change to [dial §3](dial.md#3-the-forbidden-directions-at-u).
Write m₀ = a−o/2, n = −N₀ and use p for the limiting P spoke.
The cap and shadow argument there is unchanged. In fact
w,o·c > 1/2 and the signs and bounds on m₀·b, n·b, m₀·c, n·c
of that argument hold here. Also m₀·u > 0. If p = a the
sign-preserving shut hinge contradicts the nesting test there.
A sign change requires the Z spoke to be o. In that case each
common tip of o,c for the S spoke gives a forbidden negative
product on UCS or USZ. The replay checks those two products
on the three rays of the larger cone with slopes 0 and .42
as in dial. This excludes p = a.

Otherwise UO is open. In dial's notation for the bearing θ of p,
put x = −cot(θ/2). With S₀ an upper bound on s, the same positive
comparison on UPO gives

    x ≥ −N₀·u/(2 m₀·u) ≥ −z₀ S₀/(1.5−y S₀).

The shadow bounds x above by .15. The lower endpoint exceeds
−.18, and p_y,p_z remain positive by y > .36z₀, z₀ > .36y.
The farthest p from c is at the lower endpoint since the
bearing increases toward that of c over less than π. Evaluating
there with (1+x²)p = o−a−2xn+x²a gives

    |p−c| < .32   for s ≤ .32,     |p−c| < .385   throughout.

All three fan signs along c,S,Z,p are positive. A shut US or
UZ would give distance one between c and p. Shut UC and UP
together would give S = b, Z = o, contradicting w > 1/2.
The two end signs are positive, so a lone sign change cannot
occur.

### Two fan estimates

For s ≤ .32 use the wider fan estimate of dial §3 directly.
Its hypotheses hold, including p·u ≥ −.5 with equality only
for u = a, p = o−a. Indeed p_x ≥ −.5, with equality only at
x = 0. The replay checks the same two final tests for the
common tips of c,−a at the equality case. One gives a negative
product and the other a transverse crossing.

For s ≥ .32 write S,Z for the two intermediate spokes. The
stronger lower bound c·u > −.12 now suffices. In the notation
of dial put

    l = c × S,   j = S × Z,   q = Z × p,
    I = c·j,     J = p·j,     K = c·q.

We have .125 < c·Z < .885, and likewise for p·S. For the lower
bound decompose Z along p and perpendicular to p. This gives

    c·Z ≥ (1−.385²/2)/2 − h · .385 > .125.

The upper bound follows from Z·p = .5 and |c−p| < .385.
Since I² = .75²−(c·Z−.25)², and similarly for J, both magnitudes
exceed .398. Their signs agree by |I−J| ≤ h |c−p|. Also

    |K/J| < .385 h/.398 < .84.

Thus the unit direction Q of c−(K/J)S has c·Q > .54 by the
sine bound. The dual rays l × j, j × q, q × l are I S, J Z,
J(c−(K/J)S), and the determinant is IJ > 0. Nonnegative
products of u with l,j,q put u in the cone of these three rays.
The positive sign contradicts c·u < 0. With the negative sign,
−u is a nonnegative combination of S,Z,Q, each having product
above .125 with c. Since the combination is a unit vector the
coefficients sum to at least one. This contradicts c·u > −.12.
The contradiction rules out the infinite family.

### The shifted angle near the fourchain shape

The same finite versus infinite distinction holds at the
**exact H_c** of [fringe](fringe.md) for

    −.37239 ≤ r ≤ −.37233,        .86330 ≤ w ≤ .86336

and all sufficiently small positive η. The logarithmic lower
bound is fringe (3). For the upper assertion fix such an η.
At H_c the maximum Φ is zero. Any limiting disjoint sequence
has Φ ≥ 0 by dial, since the actual r,w remain in its rectangle.
Thus the first five marks must be the unique maximizing ones
by fringe (6). Now B is tight and its maximizing outward
direction has positive product with the limiting k by fringe
(5) and continuity. Window (3) at that actual critical shape
makes positive UAB order strictly increasing in this outward
B projection for close pairs. Use B in place of C to select
the approaching pairs at the start of §7.

It remains to check the radial inequalities at U. At zero
tolerance the replay encloses the solution of fringe (4) over
this smaller box and verifies the same strict inequalities on
X,Y,Z. They persist for the finite maximizing directions
expressed in the frame at the new UAB by uniform continuity.
The actual r,w remain in the enlarged rectangle of §7, including
all possible O choices. The same direction exclusion now
contradicts the infinite sequence.

## 8. Replay and scope

In this directory use Python 3.10 or later with assertions enabled.

    python3 -BS fourchain.py
    python3 -BS dial.py
    python3 -BS tangent.py
    python3 -BS fringe.py
    python3 -BS rectangle.py
    python3 -BS radius.py

The new verifier [radius.py](radius.py) uses the original
integer triples divided by 10¹⁵ with coordinate uncertainty
10⁻⁹. It computes Ψ, its gradient and the derivatives of that
gradient by cross products. The root test uses center SEED/10¹¹
and radii 10⁻⁶ in the first 27 variables and 10⁻⁸ in R.
For residual F of (4), Jacobian J and C the inverse of the
midpoint of J on this box, it checks that

    center − C F(center) + (Id−C J(box)) (box−center)

lies strictly inside the box, using absolute row sums weighted
by the radii. This gives contraction in the scaled maximum norm.
It uses the image to enclose the root. The interval precision
and exact matrix inversion are as in [fringe §8](fringe.md#8-replay-and-scope).
The two positive definiteness tests use symmetric elimination
with positive interval pivots, for (5) and for the Gram matrix
of the eleven rows. The radial tests run on seventy closed
subintervals of .860 ≤ w ≤ .867.

No sampled optimum or expansion in the radius is needed. The
[quadratic angle correction](curvature.md) concerns a limit
in which B is still tight. One open question is where B first
leaves its ball boundary as the original angle is approached.
