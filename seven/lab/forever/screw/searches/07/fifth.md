# Seven 07 · Five stars at a shut hinge and their exact separation

30 December 2026 · Draft for independent review ·
[Integer checks](fifth.py) · [Four stars](fourstars.md)

The next star at **D** can be filled all the way to the shut limit.
This gives a disk with **five complete seven-stars and 24 triangles**.
We change the free spokes at C and keep the four prescribed faces
of [neighbor §1](neighbor.md#1-the-two-questions). At the limit
the crease BC shuts, U and D coincide, and UBC and BDC double back.

Two copies near the same shut fold whose corresponding faces
have coherent order satisfy a general upper bound on the distance between copies.
The five-star disk **attains that bound**. It also admits a continuous
family in which the minimum distance between any two copies is
exactly √3/4 times the difference of their squared time parameters.

## 1. An upper bound at a shut crease

Take two disjoint embedded patches approaching the same labelled
limit, each containing consistently oriented unit equilateral
triangles UBC and BDC, with U = D only in the limit. Compare the
two copies at the interior of each triangle along its limiting
oriented normal. Assume the two comparison signs agree. This holds,
for example, if the two faces are joined by a chain of faces through
hinges open in the limit, by the [transverse disk test](../../triples.md#1-three-local-facts).
No bound on the relative rates of approach is needed.

Let M be the midpoint of BC in each copy. For all sufficiently
close pairs, one fold surrounds the other in a transverse section
near M. Call this fold the outer one. If φ is its opening angle
between the two rays from M to U and D, then

    dist(patches) ≤ sin(φ/2) |M_inner − M_outer|
                  = |U_outer − D_outer| |M_inner − M_outer| / √3.    (1)

Here dist is the minimum Euclidean distance between the two sets.
The identity follows from the radius h = √3/2 of the two tips
about the edge. The estimate uses only this crease, even when the
rest of each patch moves much faster.

**Nesting.** Take a section through the limiting midpoint normal
to the limiting edge. Use coordinates y toward the common tip
and z normal to the limiting face. Each crease cuts the section
near the origin. From that point the two segments run as graphs
in increasing y at least to y = 1/8, by convergence and the
clearance from the other sides. At that line the two intervals
between the segments overlap since corresponding comparisons in
the same z direction are opposite. They cannot alternate. Return
toward the creases until the first pair of heights coincides.
In alternating order this traps a height of the other copy and
forces an intersection. Hence one interval strictly contains
the other.

These orders are unchanged by moving the section and its axes
by amounts tending to zero. The four readings at y = 1/8 are
on interiors near the same limiting interior point. All four
triangles are disjoint there and graph over a common small disk.
Equivalently one can deform the transverse reading line continuously
there without any two heights agreeing.

**Distance.** Now cut perpendicular to the outer edge through
the inner midpoint. Set the origin at the outer crease in that
section and point y along its internal bisector. The inner crease
must be strictly inside the outer wedge. Otherwise the outer
segments would meet first on returning from y = 1/8, or the inner
crease would touch an outer segment. Write the inner midpoint
coordinates as (y,z). Its nearer distance to the outer planes is

    y sin(φ/2) − |z| cos(φ/2).

Both perpendicular feet are on the actual triangles. Indeed
|z| < y tan(φ/2) and φ < π/2 put both feet on the forward rays,
and they are close to the edge midpoint, away from the other
two sides. Now y ≤ |M_inner − M_outer| since the origin is the
orthogonal projection onto the outer crease line. This proves (1).

## 2. The family and its exact distance law

Use the frame of [dial §1](dial.md#1-what-is-prescribed), with unit
vectors

    a = (1,0,0),     b = (1/2,h,0),    h = √3/2,
    o = (1/2,(w−1/4)/h,z₀),           c = (r,(1−r)/(2h),f),
    z₀,f > 0,      .83 ≤ w ≤ .87,     −.4 ≤ r ≤ −.365,
    e = b+c,       N = b × c,         |e| = √3,     |N| = h.

Use exactly the following faces and labels, with affine maps.

    UOA UAB UBC BDC UCS USZ UZP UPO
    AGB BGF BFE BED
    AOR ART ATJ AJG CDI CIL CLV CVS
    DEX DXY DYW DWI

The last four faces fill the remaining boundary path E,D,I of
the [four-star disk](fourstars.md#1-statement), replacing it by
E,X,Y,W,I. The link at D is I,C,B,E,X,Y,W. There are 21 vertices
and no additional identifications.

Fix w,r. For time 0 < t ≤ T = 1/250 and offset λ the construction
of §3 gives an embedded disk P(t,λ). Before translation put
U at zero, O,A,B,C at o,a,b,c, and

    φ_t = 2 arctan(t/2),     H = 2π−φ_t,     u = t²/4,
    D = d(t) = (u e − t N)/(1+u).

Translate the entire disk by t e + λ N. Take 0 < s < t ≤ T
and compare P(s,λ_s) with P(t,λ_t). Set

    Δ = t−s,     δ = λ_t−λ_s,     m_t = 2 tan φ_t = 2t/(1−u).

For **|δ| ≤ Δ/100** the disks are disjoint exactly when

    0 < δ < m_t Δ.                                               (2)

Throughout that open interval the distance is exactly

    h min{ δ, cos φ_t (m_t Δ − δ) }.                             (3)

The full open interval fits inside the tested range. The maximum
is **h t Δ** at δ = t Δ, by cos φ_t = (1−u)/(1+u). The later
fold then surrounds the earlier one. The midpoint difference has
length √3 Δ √(1+u), and sin(φ_t/2) = t/(2√(1+u)). Thus (1) is
sharp even for finite pairs arbitrarily close to the limit. The
two face comparisons agree here. Around B the route UBC, UAB,
AGB, BGF, BFE, BED, BDC has all six shared hinges open at zero.
The opposite tips are respectively C,A then U,G then A,F then
G,E then F,D then E,C. In particular E has negative N product
while G has positive and C has zero.

### Consequences for many copies

* Set λ_t = t²/2. Now δ = (s+t)Δ/2 < t Δ, so the first term of
  (3) wins. The distance is **√3 (t²−s²)/4** simultaneously for
  every pair. The motion approaches the shut fold with all five
  stars. Time zero itself is excluded.
* For prescribed times t₁ < … < tₙ in the range, the largest
  possible minimum distance over offsets in the tested range
  is the minimum of h tᵢ(tᵢ−tᵢ₋₁) over i = 2,…,n. Each adjacent
  pair gives an upper bound. Set successive offset differences
  to tᵢ(tᵢ−tᵢ₋₁). Over any longer interval their sum is positive
  and at most the last time times the interval length. Hence all
  pairs satisfy the range restriction and take the first term of
  (3), so no longer interval lowers the minimum.

## 3. Exact unit positions and motion

Use the following operations on unit spokes.

    rot(p,q,α) = [q + α²(p−q) + 2α(p × q)]/(1+α²),    p·q = 1/2,
    L±(p,q) = m(p+q) ± √((1−m)/(1−(p·q)²)) (p × q),
    m = 1/(2+2 p·q).

The first rotates q about p by 2 arctan α. The second gives the
two common unit tips with product 1/2 against both spokes.
Before translation set

    S = rot(c,b,−20),       P = o/2 − o × a,      Z = L₋(S,P),
    G = b+a,                F = b+(1/2,0,−h),    E = b+L₊(F−b,d−b).

At time zero, in the order below, subtract the center from each
of the four given vertices to get p,q,v,l. Take the three new
spokes to be R₁ = rot(p,q,α), R₃ = rot(l,v,β), R₂ = L±(R₁,R₃).
Add back the center to obtain the three new positions in order.

| Center | Given vertices | New vertices | α | β | Tip |
| --- | --- | --- | ---: | ---: | --- |
| A | O,U,B,G | R,T,J | 17/20 | 3 | minus |
| C | D,B,U,S | I,L,V | −3/2 | −5 | plus |
| D | E,B,C,I | X,Y,W | 6 | −10 | plus |

The row at C changes two turn parameters from the earlier example.
It leaves room for four triangles between DE and DI. No change
to the U or B link at time zero is required.

Keep the spokes at A fixed. At C and D transport R₁ with p by

    R₁' = (p × p' + ω p) × R₁,

and R₃ with l by the same rule. Use rates (0,0) at C and
(1/2,−4/5) at D. Continue each middle spoke by its common tip
branch. Solve first for the C row, then for the D row. The
angular velocity carrying R₁ carries p to p' since |p| = 1.
It preserves the length and mutual product, likewise on the
other side. Thus the whole construction has exact unit edges.
The regularity and continuation checks are given in §6.

## 4. Two planes give the exact gap

Subtract λ_s N from both copies, leaving the terms s e and t e
in place. Take coordinates

    x = e·Q/3,      z = N·Q/h²,      j = (c−b)·Q

for a point Q. The gradients of x,z are orthogonal with lengths
1/√3 and 1/h. The section j = 0 goes through both crease midpoints.
At time t the crease has x = 1/2+t and z = δ. The UBC plane is
horizontal and the BDC plane has equation

    z = δ − m_t (1/2+t−x).                                      (4)

This follows by substitution at B,C,D. At time s use s and 0
in place of t and δ. Call the seven faces containing U the U fan
and the seven containing D the D fan.

At either time the U fan is on or above the horizontal plane,
with x at most the crease coordinate. The D fan is on or below
both planes. For the U fan the checker tests O,A,S,Z,P directly.
For the D fan it tests E,I,X,Y,W strictly below both planes.
The remaining corners follow from the formulas. In particular
D has x = t+u/(1+u) and is strictly below the horizontal plane
at positive times.

At the same positive time these inequalities separate the two
fans except on their shared edge BC and its ends. On the U fan
only U,B,C have horizontal equality, on the D fan only B,C.
Within the U fan they separate UBC from every other face except
on the shared simplex. Within the D fan use (4) for BDC and
the analogous conclusion. The following ordered pairs between
times use these same planes.

* For earlier D fan or earlier UBC against later U fan the gap
  in z is at least δ. The spatial distance is at least h δ.
* For earlier U fan or earlier BDC against later D fan, measure
  the height of the earlier point above (4). At any earlier
  x ≤ 1/2+s the earlier horizontal plane and the earlier BDC
  plane both exceed (4) by at least m_t Δ − δ. For the tilted
  planes this uses m_t > m_s. Divide by the length
  √(1/h²+m_t²/3) = 1/(h cos φ_t) of the plane functional to
  get the second bound in (3).

**Both bounds are realized** under (2). Use the earlier BC midpoint,
with x = 1/2+s and j = z = 0. Its vertical foot is in the later UBC.
Its perpendicular foot on (4) has j = 0 and x increased by

    m_t (m_t Δ − δ)/(4+m_t²),

strictly between 0 and Δ. Thus the foot is on the later BDC median
between D and the crease. Section 5 rules out a shorter distance
anywhere else.

**Outside (2).** For δ ≥ m_t Δ the later BDC median reaches
z = 0 at x = 1/2+t−δ/m_t ≤ 1/2+s. Since δ/m_t ≤ 1/200 this lies
on both that median and the earlier UBC median. For δ ≤ 0 take
the point at fraction

    q = −δ h²/(N·a)

along the later UA. We have N·a = hf > .3 and 0 ≤ q < .03 Δ.
Relative to the earlier U this point is Δ e + δ N + q a. It is
in the plane of b,c and its coefficients there are

    Δ + q(2−2r)/3,      Δ + q(4r−1)/3.

Both are positive and their sum is below one, giving contact with
the earlier UBC. This includes both endpoints of the allowed gap.

## 5. Every other ordered pair

The plane arguments handle 112 of the 24² ordered pairs. Here is
the certificate for the other 464. For a pair satisfying (2) choose
a **linear** offset λ_v = κ v, κ = δ/Δ ∈ (0,1/100). This gives
the same two copies up to common translation. No condition on the
intervening copies of a proposed family is imposed. At a single
time any offset is equivalent by translation to zero. Put

    T = 1/250,     G = T².

For earlier face F and later face K the checker proves distance
at least T Δ. This suffices since (3) is at most h t Δ < T Δ.
It also checks injectivity at equal positive times. All position
and velocity intervals below include the translation. They cover
the entire time range, so even a product of a normal at one time
with a velocity at another is bounded.

**One face.** Write J_F for the oriented cross product of the
two edges from the first vertex. Its length is h < 1. At every
face other than UBC and BDC the checker verifies J_F·V_i > T
for every incident vertex velocity, independently over time.
Thus the earlier plane separates two copies of that face by
integration and affine interpolation.

**No common vertex.** A vector L is found with L·(q−p) > G |L|₁
for each earlier vertex p and later vertex q. The same inequality
holds for convex combinations. Since Δ ≤ T and |L| ≤ |L|₁ this
proves the required distance, and strict separation at equal times.

**One common vertex p.** Take L strictly positive on the two rays
of K from p and strictly negative on the two of F. Also require
L·V_p > T |L|₁. The difference in the L coordinate at the apices
is then greater than T Δ |L|₁. All other points only increase
the separation. At equal times only p can be common.

**One common edge.** The opposite tips are distinct, so at equal
times the equilateral faces meet just in the edge. At different
times use any passing test below. An ordinary face means one
other than UBC and BDC.

1. F is ordinary. The later opposite tip of K has signed product
   greater than G relative to the earlier F plane. Both common
   corners have product greater than T Δ by the one-face test
   on F. This separates all of K by the earlier plane.
2. K is ordinary. The earlier opposite tip of F has signed product
   less than −G relative to the later K plane. Use that plane
   and the one-face test on K in reverse.
3. K is ordinary and J_F·V_i > T for all three K vertices. Compare
   the planes at the earlier time. If the opposite tip of K is
   on or above F, integrate this last velocity test against the
   earlier F normal. Otherwise F is on or below K, since the
   opposite-tip products agree in sign by consistent orientation.
   In this case integrate the one-face test on K against its own
   earlier normal.

All the signed products use the unnormalized normals, so the
resulting spatial bounds after division by h only increase.
This completes (2) and (3).

## 6. Replay and continuation

Run from this directory with Python 3.10 or later and assertions on.

    python3 -BS fifth.py

The checker reuses the integer intervals of [neighbor.py](neighbor.py)
and the rotation and link formulas of [fourstars.py](fourstars.py).
It checks the five link cycles and boundary. The inequalities for
this motion are checked directly, without using the qualitative
small-time conclusions for the previous disk.

**Continuation.** For a moving common tip y of unit spokes p,q
solve the equations

    y·y' = 0,       p·y' = −p'·y,       q·y' = −q'·y.

The function `tip_speed` solves by cross products with denominator
det(p,q,y). Thus the three constraints are first integrals, and
the checker bounds the determinant away from zero. The explicit
D derivative is

    d' = [(t/2)e − (1−u)N]/(1+u)².

The code works before common translation in the order E−B, I−C,
L−C, X−D, W−D, Y−D. For each moving spoke with initial value p₀
it first encloses its right-hand side on the box

    p₀ + [−2T,2T]³.

Every component of the derivative there lies strictly between
−2 and 2. Thus the solution cannot reach the boundary of its
box by time T. All denominators stay regular there, so local
existence and continuation give the full interval. With a certified
derivative box V, integration gives the tighter position enclosure
p₀ + [0,T] V. Two more evaluations refine the bounds. No numerical
time stepping is used.

**Parameter coverage.** Integer endpoints round outward on the
10⁻¹² grid. Failed enclosures bisect the r interval and check
both closed children. The full w interval is used throughout,
with a separate bisection in w for the upper x bound at O.
A pair test is dropped only after it holds on its parent.
For the separating vectors, midpoints suggest integer normals
by sums of signed cross products. Acceptance uses only the lower
bounds from the full intervals and the exact integer 1-norm.
The replay passes on 402 final r cells.

The exact law concerns this local disk at the shut end, within
the stated offset range. It makes no identification along a
return and supplies no fifth-star construction at H*. Whether
the forced OB motion there survives the full star at D is a
separate question.
