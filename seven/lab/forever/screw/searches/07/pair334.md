# Seven 07 · Two copies force the back contact in the flat reversal

1 January 2027 · Draft for independent review · [Exact checks](pair334.py)

**Two suffice.** In the flat case of [slide334](slide334.md), the
four faces at the three reversing hinges stay together in height
order. The last possible interleaving puts the edge C₂Z₂ just
inside the projection of C₁y₁z₁ near z₁. The face toward W₂ then
cuts that triangle. No comparison of the two back bearings is
needed to force this crossing.

## 1. Statements

Use disjoint embedded copies of the [17 closed unit equilateral faces](three334.md)
with the usual cyclic links.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

Fix ρ > 0. In each copy require

    max(|A′−A|, |B′−B|, |X′−X|) ≤ ε,    min(|Y−A|, |Z−B|) ≥ ρ.

Let D ≤ ε be the largest distance between corresponding vertices
across the family. For two copies, after possibly exchanging the
ends and reversing the links in both, in **each** copy

    |x′−N| ≤ (√5 + o(1)) ε,     ||x′−x|−1| ≤ (√5 + o(1)) ε.            (1)

The error tends to zero as ε does at fixed ρ. In the exchanged
reading the contact is x = M. In particular the limiting back
separation is always one. [Slide334 §§1–3](slide334.md) realizes it.

For **any finite number ≥ 2** the same reading works throughout.
Even if D is much smaller than ε, for sufficiently small ε,

    Σ ||x′−x|−1| ≤ Σ |x′−N| ≤ 12 D.                                   (2)

The sums are over the copies. The same bound holds by finite
subsets with D a supremum. We give no sharp constants or numerical
threshold for ε. These are local statements about separate disks.

## 2. The only two possible interleavings

Suppose ε tends to zero. Translate and take a common labelled limit,
first for pairs. [Separate334](separate334.md) forces X = C.
By [flip334 §6](flip334.md#6-dropping-the-y-mark-as-well) use a
common exchange if necessary and choose handedness so that

    C = X = X′ = 0,   A′ = A = y = a,   B = B′ = b,    Y = b−a,
    h = √3/2,    k = (a × b)/h,    Z = z = p = (1+r)a/2 − r b + h s k,
    0 ≤ r ≤ 1/3,   s = √(1−r²),   m = (a × p)/h,   e = p−a/2.

Equalities here are limiting positions only. In particular there
is no assumed relation between x′ and x. Name the faces by incidence

    F₀ = X′A′Z    F₁ = CA′Z    F₂ = CzA′    F₃ = Cyz
    G₀ = A′B′X′   G₃ = CBy     T₀ = A′B′x′   T₃ = ByN.

Read F heights along m and G heights along k at fixed interior
points of their respective limiting triangles. The orders on
overlaps are strict and constant by disjointness and convexity.
Number copies so F₁¹ < F₁². This is the positive comparison on
CA′Z. Use the following facts from [slide334 §4](slide334.md#4-three-copies-force-the-same-bearing)
and [middle334 §§3–4](middle334.md).

* Each F has the same physical order between copies since the
  oriented normals alternate and all three comparisons change.
  In one copy the four heights are strictly monotone in list
  order in either direction, by the crossing test on each triple.
* For each adjacent F pair, both heights of copy 1 precede both
  of copy 2. Indeed corresponding orders exclude nesting, and
  interlacing would alternate the exits of the two joined strands
  on a transverse disk at the limiting hinge midpoint.
* On the CA disk the F₁,F₂ legs of either copy join. The F₀,F₃
  legs go through to G₀,G₃ at the b exit. At the p exit neither
  through-strand of the other copy can lie between joined ends.
  The through-strands reverse order from p to b by nonalternation,
  since increasing bearings about a read m at p and k at b.

Thus only the two crossed comparisons between the extremes
F₀ and F₃ are needed. If F₃² < F₀¹ then

    F₁¹ < F₃² < F₀¹,     G₀¹ < G₃².

Indeed F₂¹ < F₃² and F₃² cannot lie between F₁¹ and F₂¹.
This is precisely the contradiction of [middle334 §5](middle334.md#5-what-fits-inside-the-crease).
It uses only these orders and the positive a product at C from
middle334 §2. The bearing transfer that gave the orders in that
paper is unnecessary here.

Suppose instead F₀² < F₃¹. By the adjacent interval rule and
the CA test, F₃¹ < F₂² forces F₃¹ < F₁², and F₁¹ < F₀² forces
F₂¹ < F₀². Hence

    F₂¹ < F₀² < F₃¹ < F₁²,      G₀² > G₃¹.                           (3)

## 3. The displacement of Z₂ from z₁

Write Δ for copy 2 minus copy 1 and divide first on C,B,Y by
t = max(|ΔC|,|ΔB|,|ΔY|), taking limits V. By [middle334 §2](middle334.md#2-a-strict-product-at-c),

    P = a·V_C,     Q = −b·V_C > 0,     R = (a−b)·V_B,
    P ≥ 2R−3Q ≥ R/2 > 0.                                              (4)

That proof uses the actual B triangle, with no x′ match.
Also k·V_C ≤ 0 by CBy. Compare the equal-position corners
of F₀² and F₃¹ using the **actual** differences

    d₀ = X′₂−C₁,     dₐ = A′₂−y₁,     dₚ = Z₂−z₁.

By the [corner estimate](../../hinges.md#1-moving-in-from-a-corner)
on each difference separately, every limiting unit direction
is perpendicular to m. For d₀ and dₚ use F₂¹ < F₀² < F₃¹
with common edge C₁z₁ of the bounds. For dₐ use
F₀² < F₃¹ < F₁² with common edge A′₂Z₂. For d₀ and dₐ
the G order in (3) also gives nonnegative k product. Since

    h k = s e − r h m,

both of these last directions have nonnegative e product.

All three differences are O(t). We verify this before using
linearized bars on that scale.

1. Write d₀ = ΔC + (X′₂−C₂). The parenthesis has limiting unit
   direction ±m by the bars to A′₂,Z₂. It cannot dominate t
   by perpendicularity of the d₀ direction.
2. Write dₐ = Δy + (A′₂−y₂). Again the parenthesis is
   asymptotically normal by the bars to C₂,z₂. If either term
   dominates t, divide by the larger length along a subsequence.
   Then the limit of Δy is parallel to k by Cy,By, and has
   nonpositive k product by CBy. Its e product is therefore
   nonpositive, strictly so unless it vanishes. The parenthesis
   has zero limiting e product, while the sum has nonnegative
   one. This kills Δy on this scale. The remaining term must
   vanish too by perpendicularity of the sum to m, impossible.
3. If dₚ dominates t its direction is perpendicular to p and
   p−a by the two edge lengths in each of F₀² and F₃¹, since
   d₀,dₐ are O(t). This contradicts perpendicularity to m.

Take limits u₀,uₐ,uₚ of the three differences divided by t and
V_y of Δy/t. Put L₀ = e·u₀ and Lₐ = e·uₐ. We have

    a·u₀ = a·V_C = P,     a·uₐ = a·V_y = P,     (a−b)·V_y = R,
    L₀ ≥ 0,      0 ≤ Lₐ = e·V_y = r(2R−P)/2 + h s k·V_y ≤ P/2.

Here use the same normal differences, Cy,By, k·V_y ≤ 0,
R ≤ 2P and r ≤ 1/3. Subtracting squared lengths of the two
corresponding edges to the p corner now gives

    p·uₚ = P/2 + L₀,      (p−a)·uₚ = −P/2 + Lₐ.

Thus the shift at p is **strictly inward** across the Cz line,
even though the height difference there vanishes to first order.

    (2a−p)·uₚ = 3P/2 + L₀ − 2Lₐ ≥ P/2 > 0,      m·uₚ = 0.             (5)

## 4. The crossing

We use the face C₂Z₂W₂. By [flat334 §2](flat334.md#2-the-central-order-and-a-strict-sign)
the limiting W is b + J(a+b) + h H k with J > −2/3 and H > 0.
Consequently

    h m·W = −h² [s(1+J)+rH] < 0,
    h m·V_C = s(P/2+Q) − r h k·V_C > 0.

For a fixed small λ > 0 take the points at fraction λ toward
C on Z₂C₂ and z₁C₁ respectively. Their difference divided by t
tends to U = (1−λ)uₚ + λV_C. The unit normal of C₁y₁z₁ tending
to m therefore sees the first point strictly above its plane,
with scaled height λ m·V_C. Travel from that point toward W₂
until hitting the plane. The segment parameter divided by t tends to

    β = λ m·V_C / (−m·W) > 0.

The hit relative to the second point, divided by t, tends to

    U + β(W−(1−λ)p).

Its product with the inward vector 2a−p is strictly positive
for all sufficiently small fixed λ by (5) and continuity at
λ = 0. The actual inward direction in the plane is proportional
to 2y₁−C₁−z₁, with the same limit. The other two sides have
positive clearance in the limit for fixed 0 < λ < 1. Thus the
hit is interior to C₁y₁z₁, contradicting disjointness. Taking
λ fixed before sending t to zero avoids any rate assumption
on the three hinge openings.

## 5. From order to contact

We have proved F₀¹ < F₃² and F₃¹ < F₀². The extrema in each
copy are at indices 0 and 3 by monotonicity. Together with the
corresponding comparisons, **all four heights of copy 1 precede
all four of copy 2**. On the CA disk this puts both G heights
of copy 1 above both of copy 2 along k.

Cut at AB in the plane with axes −(a+b)/(2h), k as in
[slide334 §4](slide334.md#4-three-copies-force-the-same-bearing).
Both back exits are away from the C bearing by the two independent
exceptional-exit tests of [middle334 §3](middle334.md#3-two-exceptional-exits).
The through-strands from G₀ to T₀ and G₃ to T₃ in the two copies
must have reverse order at the back. If the two limiting back
bearings differed, comparing G₀¹ with G₃² and G₃¹ with G₀²
would require opposite strict orders of those bearings. Hence they agree. Both tips are unit distance from
a,b, giving x′ = N in the limit. Along the common transverse
normal n at that bearing, both T heights of copy 1 precede both
of copy 2.

At a fixed interior point in any of the three limiting triangles,
the heights of a given face in different copies differ by at most
(1+o(1))D. Compare equal barycentric positions, then correct
in projection on a graph of slope o(1). Within either copy the
width of each of the three groups F,G,T is at most (1+o(1))D
as well. For the lower group compare its lowest face to its
match above, and for the upper compare its highest to its match
below. This gives as in [slide334 §5](slide334.md#5-a-linear-estimate)

    max(|A′−y|, |X′−C|, |Z−z|) ≤ (1+o(1)) D.

Indeed for each adjacent F pair the actual tip difference is
asymptotically normal to the plane. At a fixed point of limiting
tip weight w its absolute height gap is w+o(1) times that length.
Take w to one after the limit.

In T the base differences A′−y and B′−B are now at most
(1+o(1))ε. If |x′−N|/ε went to infinity its direction would
be asymptotically normal by the bars to the base, contradicting
the T width at the centroid. For any limit v of (x′−N)/ε we
thus have |n·v| ≤ 1 by taking interior tests tending to the tip.
The linearized bars also give products of magnitude ≤ 1 with
the limiting unit vectors N−a and N−b. For products u,w with
these two vectors the squared tangential length is

    4(u²−uw+w²)/3

by their mutual product 1/2. Thus |v|² ≤ 1+4. The actual bar
xN gives the remaining assertion of (1).

## 6. The cost over a whole stack

Pass to any sequence of finite families with ε tending to zero,
even with their sizes unbounded. Choose one member in each, translate
its C to zero and pass to a limiting template. The diameter bound
gives uniform convergence to it. The exchange is fixed by this
template since the two flat readings are separated by the
nonhorizontal p. The interval conclusions of §5 hold simultaneously
for every pair at each of finitely many fixed interior test points
for sufficiently late families. Otherwise extract a failing pair
and repeat the argument. Here the interval in each group runs
from the least to greatest height **in one copy**.

For any such test the sum of interval widths over the family is
at most (2+o(1))D. Indeed all intervals are disjoint. From the
lowest endpoint go to its corresponding face in the highest
interval, then to the top of that interval. Each step costs at
most (1+o(1))D by §5. In particular each of

    Σ |A′−y|,      Σ |X′−C|,      Σ |Z−z|

is at most (2+o(1))D by the same fixed-weight tests followed by
w tending to one.

Here is the estimate for passing from those three sums to the
back tips. In a pair of faces with the same limiting triangle,
write d for the vector difference of matched tips in one copy
and d₁,d₂ for the base differences. Put S = Σ |d| and
L = Σ (|d₁|+|d₂|). Assume L = O(D) and the same summed width
bound on these faces. We claim

    S ≤ (2+o(1))D + (2/√3) L.                                         (6)

For the tangential component the Gram formula above bounds its
length by

    (2/√3)(|d₁|+|d₂|) + o(1)(|d|+|d₁|+|d₂|).

Indeed subtract the two squared bar lengths to each base vertex,
using the average of the actual bar vectors in place of the
limiting unit vector. For the normal component, at a fixed point
of tip weight w the height gap is at least

    w |n·d| − (1−w)(|d₁|+|d₂|) − o(1)(|d|+|d₁|+|d₂|),

where n now denotes the relevant limiting unit normal. Compare
equal barycentrics using the weights on the first face, then
correct in projection by the vanishing slope of the second.
These errors are uniform in the family and multiply differences,
so their sums are o(1)(S+L). First take w = 1/3, add the two
component bounds after summation, and absorb o(1)S to obtain
S = O(D). Now take any fixed w close to one, pass to the upper
limit after dividing by D, then send w to one. This gives (6).

Apply (6) to G₀,G₃ with tips B′,B and bases A′X′,yC. Then use
it on T₀,T₃ with tips x′,N and bases A′B′,yB. We get

    Σ |B′−B| ≤ (2 + 8/√3 + o(1)) D,
    Σ |x′−N| ≤ (2 + 8/√3 + 16/3 + o(1)) D.

The last coefficient tends to less than 12. This proves (2)
by compactness at fixed ρ. No error proportional to the number
of copies occurs. For example, at most 12D/δ copies can have
back separation differing from one by at least δ > 0.

Run `python3 -BS pair334.py` for incidences, the six possible
orders before the two exclusions, and the bar, crossing and
sum identities. The scale, geometric crossing and uniform
estimates are analytic.
