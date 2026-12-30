# Seven 07 · Five stars at the critical angle and a quadratic packing law

30 December 2026 · Draft for independent review ·
[Integer checks](tangent.py) · [Threshold](dial.md) ·
[Five stars near the shut angle](fifth.md)

The fifth star at **D** can be filled at H*, with the sharp change
in OB. For the entire parameter rectangle the construction has
**exact minimum distance √3 (t²−s²)/256** between times s and t.
The closest distance is realized on UOA, even though the motion
at B is tangent to BDC.

The quadratic scale is forced in a packing problem with much
less prescribed. Within position error η at the six marked
vertices of a critical template, the maximum number of copies
at mutual distance at least d is of order **1 + η²/d**. This
holds both for eight faces and for five complete stars. The
other vertices can vary freely. The lower bound uses the new
motion. The upper bound uses the forbidden directions at U,
including the shut cases.

## 1. Template and results

Use the orientation and unit spokes of [dial §1](dial.md#1-what-is-prescribed).

    h = √3/2,     k = (0,0,1),     a = (1,0,0),     b = (1/2,h,0),
    o = (1/2,y,z₀),     c = (r,v,f),    y = (w−1/4)/h,    v = (1−r)/(2h),
    z₀,f > 0,     .83 ≤ w ≤ .87,             −.4 ≤ r ≤ −.365,
    e = b+c,      N = b × c,       τ = f/(2 N·k),     H* = π/2 + arctan τ.

Initially U is zero and O,A,B,C have positions o,a,b,c. The
remaining marked position is

    D = (1−cos H)e/2 + sin H N.

Use exactly the disk of [fifth §2](fifth.md#2-the-family-and-its-exact-distance-law).

    UOA UAB UBC BDC UCS USZ UZP UPO
    AGB BGF BFE BED
    AOR ART ATJ AJG CDI CIL CLV CVS
    DEX DXY DYW DWI

The first row alone is the eight-face disk. There are no additional
identifications. Positions extend affinely over unit equilateral
faces. Distance between copies means the minimum Euclidean distance
over all points of the two disks.

**Motion.** Take any starting H in the band

    0 ≤ cot(H*/2) − cot(H/2) ≤ 1/10000,        0 < H < π.

There is a family P(t) of embedded five-star disks for
0 ≤ t ≤ T₀ = 1/100000 with

    dist(P(s),P(t)) = (h/128)(t²−s²),          0 ≤ s < t ≤ T₀.        (1)

Only the starting positions on the four marked faces are prescribed.
At H* the ratio Δw/D₄ tends to z₀ for all such pairs approaching
time zero in increasing time order. Here w in each copy denotes
(O−U)·(B−U) and D₄ is the largest displacement of U,A,B,O.
This attains [the sharp lower bound](dial.md#2-limiting-comparisons-and-the-exterior-face).
Together with the exclusion for 0 < H < H*, this gives the same
first positive accumulation angle for five stars as for eight
faces. At H = 0 a different construction works by [fifth](fifth.md).

**Packing.** Fix H = H*. In one common frame require each of
U,O,A,B,C,D of every copy to be within η of its template position.
Make no proximity assumption on the other labelled vertices.
Let n₈ and n₂₄ be the maximum numbers of embedded copies with
mutual distance at least d > 0 for the two disks. There are
absolute constants K and η₀ > 0, uniform over w,r, such that for
0 < η ≤ η₀,

    1 + floor(h η²/(128 · 64² d)) ≤ n₂₄ ≤ n₈ ≤ K(1 + 80 η²/d).     (2)

The constants K and η₀ in this upper bound are qualitative.
The explicit lower bound works for η ≤ 64 T₀. No global return
or prescribed overlap between copies is assumed.

## 2. Upper bound on the number of copies

We prove the upper bound first. Consider two disjoint copies of the eight
faces. Write u_X for the displacement of vertex X from copy I
to copy II, m = max |u_X| over U,A,B, and g₀ for the distance
between the copies. Take I,II in positive UAB order. We claim
that, if η and the differences at S,Z,P are sufficiently small,

    m ≤ 2 k·u_B,                 g₀ ≤ 20 η m.                      (3)

The smallness threshold is uniform. It suffices to consider sequences
where η tends to zero and the three differences tend to zero at
arbitrary rates. Otherwise one can take a counterexample with all
four quantities below 1/n for each n. Pass to a convergent subsequence
of templates and then of both labelled disks, using the unit spokes.
They have a common limit. The four marked faces have positive
comparisons since their shared hinges are open in the limit.
Take a subsequence fixing the signs on all remaining faces too.

Here are the two inputs from [dial §§2–3](dial.md#2-limiting-comparisons-and-the-exterior-face).

* For g = a/2 + 2r b, N₀ = o × a and N₁ = a × b, the direction
  u_U/|u_U| cannot have a limit with all three products against
  g,N₀,N₁ nonnegative. Indeed these are exactly the cone (2) of
  dial for L = (1/2+r)/(−2rh). A unit vector there must have
  positive first coordinate. The exclusion in dial §3 concerns
  the direction at U alone. In particular the corner estimates
  on its other faces can use |u_U| as the local scale, and the
  nesting test at a shut hinge also uses that scale alone.
  This applies even if |u_U|/m tends to zero.
* At the threshold, with M = (D−b) × (c−b) on the template,

      F_A = b−a/2 = (h/z₀) N₀ + (y/z₀) N₁,
      F_B = a+(2r−1)b = β M,       β = (1/2−2r)/(3 sin H*/4) > 1.

  The last identity uses M·k = 0 and orthogonality to c−b.

For a positive marked face with template cross product n and
an incident corner X among U,A,B we retain the gap in the
[corner estimate](../../hinges.md#1-moving-in-from-a-corner).

    n·u_X ≥ h g₀ − 12 η m.                                       (4)

Indeed assume η ≤ 1/1000. Move a fraction λ = 4m from X toward
the face centroid in both copies. The two resulting points differ
by at most (1−λ)m + 2ηλ, smaller than the in-face clearance λh/3.
The perpendicular foot from the second point to the first plane
is therefore in its triangle. This holds all the way to the
centroid by increasing λ. Thus the signed product with the first
actual cross product is at least h g₀, by the interior comparison.
Removing the centroid term costs at most 2hηλ before division
by 1−λ, and changing to n costs at most 4ηm. This gives (4).

Subtract squared bar lengths on UAB. Each template bar has
product at most 4ηm in absolute value with its relative
displacement, since the average actual bar differs from it by
at most 2η. Hence

    |F_A·u_A + F_B·u_B − g·u_U| ≤ 9.2 η m.                        (5)

The three terms in the error are the products on UA, UB, AB
with multipliers 1/2, 2r, −1 respectively, taking the bars
as a,b,b−a.

Divide by m and take limits. Equations (4),(5) put any nonzero
limit at U in the forbidden cone. With that limit zero, both
normal products at A vanish by positivity of the coefficients.
The UA bar then makes the limit at A zero too. The UB and AB
bars and the UAB sign force u_B/m to tend to k, by normalization.
This proves the first assertion of (3).

If g₀ > 20 η m along a subsequence, (4) gives all the indicated
corner products greater than 5 η m. In particular the two at U
are positive. Since h/z₀ > 1 and β > 1, (5) now gives g·u_U > 0.
Normalize by |u_U| this time and take a subsequential limit.
The same forbidden cone gives a contradiction. This proves (3).

Finally split the bounded set of triples (S,Z,P) into K sets of
diameter smaller than the uniform threshold. Within each set the
k coordinates of B differ pairwise by at least d/(40η), by (3).
They lie in an interval of length 2η. Counting in each set proves
the upper bound of (2). Restriction to the eight faces preserves
a lower bound on distance.

## 3. A motion with the fifth star

All vectors in this section are before common translation unless
specified otherwise. Use the two operations from
[fifth §3](fifth.md#3-exact-unit-positions-and-motion).

    rot(p,q,α) = [q + α²(p−q) + 2α(p × q)]/(1+α²),    p·q = 1/2,
    L±(p,q) = m(p+q) ± √((1−m)/(1−(p·q)²)) (p × q),
    m = 1/(2+2 p·q).

The first rotates q around p by 2 arctan α. The second gives
the two unit spokes with product 1/2 against p and q. Write
x = cot(H/2). The following positions specify time zero.

    U = 0,     O = o,     A = a,    B = b,    C = c,
    S = rot(c,b,10),      P = o/2 − o × a,     Z = L₋(S,P),
    d = D−B = (c−x² b+2x N)/(1+x²),
    l = rot(a,b,17/20),    G = B+a,     F = B+l,     E = B+L₋(l,d).

For each row below, in sequence, subtract the center from the
four given vertices to get p,q,v,l₀. The three new spokes are

    R₁ = rot(p,q,α),     R₃ = rot(l₀,v,β),     R₂ = L₋(R₁,R₃).

Add the center back to obtain the three positions in order.

| Center | Given vertices | New vertices | α | β | Spin rates |
| --- | --- | --- | ---: | ---: | --- |
| A | O,U,B,G | R,T,J | 5 | −7/2 | 3, 3/10 |
| C | D,B,U,S | I,L,V | 8 | −3 | 4, 0 |
| D | E,B,C,I | X,Y,W | −8 | −15 | 3/2, 2 |

In particular the previous [four-star construction](fourstars.md)
is changed at C. The near-shut parameters of [fifth](fifth.md)
are also different. W here labels a vertex.

**Evolution.** Keep U,O,A,S,Z,P fixed. Rotate B about a at angular
speed 1/h, and continue C as the common tip of B,S through c.
Keep G = B+a and rotate l about a at angular speed 1/4. Continue
F and E by the displayed formulas with the moving B,l,d.

For a moving unit axis p, transport a unit spoke R by

    R' = (p × p' + ω p) × R.

This preserves p·R since the same angular velocity carries p
to p'. For d use axis j = C−B and the constant rate below,
evaluating the right hand sides at time zero with M = d × j.

    ρ = 1/2 − hf/√(1−f²),      σ = ρ M·C'/2,
    ω = [M·(k + (j × j') × d) − σ]/h².

Then D = B+d has M·D' = σ initially, since j × d = −M and
B'(0) = k. In each table row transport R₁ and R₃ about the
moving axes p and l₀ at the stated rates, continuing R₂ as
the common tip on the same branch. These constructions preserve
all unit edges. Section 6 verifies continuation for the full
interval.

**Translation.** Put

    Q = o − a/5 + (o × a)/16.

Translate every vertex by t² Q/8. This choice makes UOA the
face realizing the minimum distance. Its constant normal N₀
satisfies N₀·Q = 3/64 and |Q| < 1. On U,A,B,O the initial
velocities are 0,0,k,0. Thus w'(0) = z₀, and D₄/(t−s) tends
to one by averaging velocities. Section 4 gives positive UAB
order throughout. This proves the claimed sharp ratio at H*.

## 4. The two stars with stationary centers

Let J_F be the oriented cross product on face F, of length h.
It is unchanged by common translation. Positions and velocities
in the distance comparisons now include translation. The checker
proves the following inequalities over the entire time interval,
allowing the time of a normal and that of a velocity to be
independent.

* At every incident vertex among U,O,A,S,Z,P the normal has
  J_F·Q > 3/64, with equality allowed on UOA only.
* At every other incident vertex J_F·velocity > T₀, with one
  exception at B on BDC, handled below.

On each of the full stars at U and A, projection along Q makes
exactly one turn. All steps have positive area by the center
test. The signs of the determinants from the first projected ray
to the other six, measured against Q, are checked as follows.

| Center | Rays in order | Signs |
| --- | --- | --- |
| U | O,A,B,C,S,Z,P | +,+,−,−,−,− |
| A | G,B,U,O,R,T,J | +,+,+,−,−,− |

Since each step is strictly between zero and π the single change
of half-plane gives the assertion. Thus each star, with its
triangles extended to full sectors of nonnegative combinations
of spokes, is a continuous graph over the plane perpendicular
to Q. In particular each star separately embeds at every time.

Use signed height in units of Q. At a fixed projected point in
a sector, the derivative of height is at least t/4. To see this,
take the product with J_F and divide by J_F·Q. Terms differentiating
the coefficients of the spokes are tangent and disappear. The
common translation contributes t/4. The center is fixed before
translation. Every spoke velocity before translation has
nonnegative product with the normal. For moving vertices this
follows by subtracting the translation speed at most T₀/4 from
the strict bound T₀. All spoke coefficients are nonnegative.
The inequalities integrate through changes of sector, since
the projected rays are analytic on a neighborhood of the time
interval. An identically aligned ray permits either incident
formula, and the projected center moves only in height.

Thus at equal projection the graph at time t is above the one
at s by at least |Q|(t²−s²)/8 in Euclidean height. For either
graph its Lipschitz constant in Euclidean height is at most

    √(μ⁻²−1),       μ = (3/64)/(h |Q|).

Indeed the unit normals have product at least μ with the upward
unit vector. The bound holds across sectors by splitting straight
segments. A vertical gap b between such graphs gives spatial
distance at least μ b. Compare the two heights at one projection,
then apply the Lipschitz bound and Cauchy–Schwarz to the vertical
and horizontal differences. This proves (1) as a lower bound
for every pair of faces in the same one of these stars, since
(3/64)/(8h) = h/128. In particular UAB has positive order.

Equality is realized by the parallel copies of UOA. Their plane
distance is exactly (1), and a centroid projects normally inside
the other triangle since the entire translation difference has
length at most T₀²/8 < h/3.

## 5. All remaining comparisons

Write F for the earlier face at s and K for the later face at t.
For s < t put Δ = t−s and

    b₀ = (3/512)(t²−s²).

A separation by signed product b₀ against a face normal gives
the required spatial bound b₀/h. In particular T₀ Δ and T₀² both
exceed the required spatial bound.

**The tangent corner.** Use M(s) for the current normal of BDC.
At zero

    M(0)·k = [(1−x²)N·k − xf]/(1+x²) ≥ 0

by the starting band, since x ≤ √(1+τ²)−τ. The checker proves
M'(s)·k > 0 and M(s)·B''(v) > 1/16 at independent times s,v,
including the common acceleration Q/4. Consequently for any
comparison time i,

    M(i)·(B(t)−B(s)) ≥ (t²−s²)/32.

For all other corners of all faces the tests in §4 yield at least
b₀ on integrating the velocity against the normal of the incident
face at any comparison time. This proves the same-face bounds by
affine interpolation, even on BDC.

**Two different faces.** The following tests cover all ordered
pairs outside the two graphs.

* For disjoint vertex sets the checker finds an axis separating
  every corner of K from every corner of F by more than T₀² in
  unit projection. A single test handles both orders since the
  enclosures cover all times independently.
* At a common edge the checker verifies distinct opposite tips,
  giving exactly the edge as intersection at equal times. It
  verifies either that the opposite tip of K is above the F plane
  by signed product greater than T₀², or that the opposite tip of F
  is below the K plane by more than T₀². The two common corners
  give products of magnitude at least b₀ in the same direction by
  the integrated bounds. Convexity finishes either comparison.
* At a single common vertex p seek an axis with strictly positive
  product on both rays of K from p and strictly negative product
  on both rays of F. These signs alone handle equal times.
  At a moving vertex before translation require also a product
  greater than T₀ with its translated velocity in unit projection.
  This gives a gap at the apices greater than T₀ Δ. At a vertex
  fixed before translation require a product greater than 1/16
  with Q in unit projection, sufficient since h < 1. The latter
  four axes are listed explicitly in `AXES`. In either case every
  move away from the apices increases the projected separation.
* The exceptional vertex pair is earlier BED against later UBC.
  Use the earlier BDC plane. It contains BD with E strictly below.
  The later U has signed product above T₀² relative to this plane.
  For later B,C apply the integrated bounds at the corresponding
  corners of BDC. At equal times the possible intersection is
  confined to BD against BC, hence just B. The reverse order passes
  the ordinary test.

This covers 94 ordered pairs in the two graphs, 12 further self
pairs, 173 disjoint-vertex pairs in both orders, 30 ordered edge
pairs, 93 ordinary ordered vertex pairs and the exceptional one.
The sum is 576. It proves simultaneous embedding and (1).

## 6. Replay and the packing lower bound

Run in this directory with Python 3.10 or later and assertions on.

    python3 -BS dial.py
    python3 -BS tangent.py

The first checks the prior direction and sharpness inputs. The
second checks this five-star construction directly. It reuses
the topology and separator routines of [fifth.py](fifth.py),
the starting link formulas of [fourstars.py](fourstars.py) and
the integer intervals of [neighbor.py](neighbor.py).

For continuation solve for B, C, D−B, F−B, E−B and the new
spokes in dependency order. A moving tip y common to p,q has
derivative determined by

    y·y' = 0,       p·y' = −p'·y,       q·y' = −q'·y.

These equations preserve the three constraints. The checker
encloses the cross product solution, requiring det(p,q,y) away
from zero. For every spin or tip start with the component box
of radius 12 T₀ about its initial value. On this whole box each
component of its derivative is strictly between −12 and 12.
First exit by T₀ is therefore impossible, and the right hand sides
stay regular. Integrating the derivative enclosure gives a smaller
position box. Two further passes refine these bounds. For M'
use the product rule on (D−B) × (C−B). For B'' differentiate the
constant-axis rotation and add the common acceleration.

Endpoints round outward on a 10⁻¹² grid. A failed enclosure
bisects a parameter interval and checks both closed children.
A comparison is dropped only when certified on a whole parent.
The full time range and starting range in cot(H/2) relative to
the threshold are enclosed on every cell. For computed separators
the midpoint data merely suggest an axis. Acceptance uses the
full intervals and the axis 1-norm as an upper bound on its
Euclidean length. The replay passes on 4519 final parameter cells.

Each absolute velocity has length below 64 since it is a sum
of at most three of the enclosed velocities plus translation,
and 3 · 12√3 + T₀/4 < 64. Thus at H* all times from zero through
η/64 stay within the marked tolerance if η ≤ 64 T₀. Choose squared
times starting at zero with constant increment 128 d/h. By (1)
the resulting set is d-separated, proving the lower bound of (2).

The five stars still form a local disk. The proof neither closes
a return nor covers the entire angular range above the tested band.
A next question is whether one can carry the quadratic packing
bound across overlapping occurrences with differently oriented
critical creases.
