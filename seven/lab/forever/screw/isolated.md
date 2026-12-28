# Quiet corners are isolated on the zigzag

28 December 2026 · Proof draft for independent review

[Full lists at exponent one · 16.99% without a growth hypothesis](intervals.md) ·
[Single-corner bound](spokes.md) · [Gap lists](cuts.md) ·
[Marks and multiplicities](outer.md#4-application-to-the-gap-lists) ·
[Rational checks](isolated.py)

## Result

Consider two layers approaching the same many-copy limit with a flat
zigzag, as in [the single-corner argument](spokes.md). At Vᵢ of
positive displacement u write

    r = (u_Wᵢ + u_Wᵢ₋₂ + 2 u_Eᵢ) / u,     q = 2/3.

The factor two reflects the fact that E has only one neighbor on the
line while W has two. Call a corner quiet if r ≤ q.

* All W and E tips lie strictly on the **same side** of the central
  plane in the limit.
* Two quiet corners cannot share a spine edge, even when their
  displacements are on different scales. Thus quiet indices are at
  least three apart. Each of the four spine neighbors of a quiet
  corner retains at least q − r times its displacement.

These motion statements hold for compatible one-sided infinitesimal
motions, and eventually along the converging comparisons. In particular
they require no periodicity of the displacements.

For the [two-sided gap weights](spokes.md#4-capped-weights-and-the-share-outside-the-line)
with exponent s = 1/4, **at least 28.43%** of the limiting mass is
off the line, conditional on divergence at fixed spatial discount
followed by sending the discount rate to zero. This improves the
23.32% estimate using just one corner. It is a weight estimate.
The signed local balance and the divergence hypothesis remain open.

## 1. Which side contains the tips?

Use [the coordinates at Vᵢ](spokes.md#2-the-projected-area-cannot-collapse).
The spokes are a,w,e,t,b in reduced cyclic order, n = b×a/h, h = √3/2.
In particular

    a = (1,0,0),              b = (1/2,−h,0),
    w = (1/2,h c₁,n·w),       t = (1/4−3c₂/4,−h(1+c₂)/2,n·t),

where 0 ≤ c₁,c₂ ≤ 1. We know D = −n·(w×t) > 0 and both
n·(w×e), n·(e×t) are nonnegative. With primes denoting projections
into the central plane, this means

    e' = −A w' − B t',        A,B ≥ 0.

Taking the product with e shows n·e cannot vanish. In fact the
identity for −τ n in [spokes §2](spokes.md#2-the-projected-area-cannot-collapse)
gives −τ (n·e) ≥ D, where τ = (w×t)·e. Set σ = sign(n·e)
and write v_z = σ n·v for each vector v.

Suppose w_z ≤ 0. Then w'·e' ≥ 1/2, so w'·t' < 0. Subtract
the projection of w' on t' and use the displayed expression for e':

    1/2 ≤ w'·e' ≤ (−w'·t') (−t'·e') / |t'|².

In particular −t'·e' = t_z e_z − 1/2 > 0, so t_z > 0.
Since e makes angle 60° with t we have e_z ≤ t_z/2 + h |t'|.
Using t_z ≤ h and |t'| ≥ 1/2 gives

    −t'·e' ≤ |t'| (h t_z − |t'|/2) ≤ |t'|/2.

But −w'·t' < |t'| by D > 0. This contradicts the preceding
inequality. Interchanging w,t excludes t_z ≤ 0 too.

The central labels cycle, so n is the same physical normal at each
index. Shared tips force the signs σ at indices i and i+2 to agree.
They also agree at i and i+3 by [the first-ring return](returns.md#5-the-entire-first-ring-repeats).
Thus one σ works along the whole line.

## 2. A quiet corner has four strictly signed projections

Normalize the displacement to a unit U, choosing the sign from
[the central comparisons](spokes.md#1-the-two-normals-to-compare).
Thus U has nonnegative product with the five oriented normals.
Write

    p = |w·U| + |t·U|,    f = e·U,    L = p + 2|f|.

In a limit along quiet corners L ≤ lim inf r ≤ q, by the edge
equations (pass to a subsequence with convergent U). We show

    σ a·U, σ b·U ≥ √65/12 − p > q − L.

**First constrain z = w·t.** We have z ≥ −1/2. Since τ ≠ 0,
write U uniquely as

    U = f e + σ [A (w−e/2) + B (t−e/2)].

Here A,B ≥ 0, by taking products with e×t and w×e and using
−στ > 0. Thus h(A+B) ≥ √(1−f²). Dotting with w+t gives

    (z+1/2) √(1−f²) ≤ h (p+|f|) ≤ h q √(1−f²).

The last step uses p+|f| ≤ q−|f| ≤ q(1−|f|).
Hence z ≤ 1/√3 − 1/2 < 1/12.

**Next choose the correct normal to w,t.** Let S = √(1−z²),
ℓ = (w×t)/S and use the orthonormal basis of directions along
w+t, w−t and ℓ, with components X,Y,Z of U respectively. The
unit vector N = ((w−t)×e)/|w−t| has N·U ≥ 0, second component
zero and third component 1/√(2+2z). If Z < 0 then
Z² ≤ (1+2z) X². Since

    p = max(√(2+2z) |X|, √(2−2z) |Y|),

we would have 1 ≤ (2+2z) X² + Y² ≤ p² (1+1/(2−2z)) < 1
by z ≤ 1/12 and p ≤ 2/3. Therefore Z ≥ 0.

**Finally compare with the spine edges.** Set j = a·t = 1/4−3c₂/4.
Then −1/2 ≤ j ≤ 1/4. The common side just proved gives

    z = 1/8 − 3(c₁+c₂+c₁c₂)/8 + w_z t_z ≥ j − 1/2.

The Gram determinant yields

    (a·(w×t))² = 3/4 − z² − j² + zj ≥ 65/144.

Indeed this concave quadratic has its minimum over the stated
polygon at a vertex. The vertices (z,j) are (−1/2,−1/2),
(−1/2,0), (−1/4,1/4), (1/12,1/4), (1/12,−1/2).
The sign is fixed since

    σ a·(w×t) = h [c₁ t_z + (1+c₂) w_z/2] > 0.

The same estimates apply to b, exchanging c₁,c₂ and w_z,t_z.

By [the two-projection identity](spokes.md#3-a-displacement-cannot-evade-both-projections)
the sine of the angle between ℓ and U is at most p/S, and this
angle is at most π/2. The cosine of the angle between ℓ and σa
is at least √65/(12S). By the triangle inequality for angles,

    σ a·U ≥ sin(arcsin(√65/(12S)) − arcsin(p/S))
           ≥ (√65/12 − p)/S ≥ √65/12 − p.

Here sin(x−y) ≥ sin x − sin y for 0 ≤ y ≤ x ≤ π/2.
This proves the assertion at a and likewise at b. Each occurs
twice among the limiting four spine spokes.

## 3. Isolation, including unequal scales

For two quiet ends of an edge use the same order of the two
placements throughout. A **single** sign choice puts both unit
displacements in the cones of §2. Indeed the central faces alternate
in sheet orientation and in comparison sign together. Their physical
comparison relative to n stays the same, including on the face
shared by the two stars. Use [the local order result](cuts.md#1-local-order)
and the corner estimate at each endpoint's own scale. The sign σ
is common by §1.

The mean oriented edge has equal products with the two actual
displacements. When viewed as outgoing at both ends it therefore
has opposite products. After the common sign choices, §2 forces
both outgoing products, divided by their respective positive
speeds, to be strictly positive. This is impossible. The same
edge identity gives the neighbor bound from §2 since the mean
edge has norm at most one. Strict slack √65/12 − q makes both
conclusions eventual, without a loss in q.

More precisely, fix any 0 < d < D₀ = (2√2 − √3)/8.
Use the open length-n marks of [outer §4](outer.md#4-application-to-the-gap-lists).
At sufficiently large fixed n, discard as sources the bounded
exceptions there and in [spokes §4](spokes.md#4-capped-weights-and-the-share-outside-the-line),
using a ball large enough to include the neighboring stars,
all needed cuts and the uniqueness test within four steps.
Then r ≥ d at every remaining marked source by the single-corner
bound. In its window the isolation and neighbor estimates hold
on the spine edges needed within two steps of the root.

Indeed failure at arbitrarily good approximations on growing
balls gives a common many-copy limit with an exact flat line.
For any offending edge take simultaneous subsequences of the
unit displacements at the tested positive roots, and of their
quiet ratios when applicable. Approximate trace pairs by actual
ordered flags with error little-oh of the **smaller** tested
positive displacement on the whole window. This is possible by
[the trace construction](cuts.md#5-traces-and-the-missing-target-term).
It preserves the limiting directions even for unbounded ratios
of endpoint speeds. Sections 1–2 and the mean-edge identity give
the contradiction. At each fixed required accuracy the discarded
weight is bounded at fixed spatial discount.

## 4. Transfer with the actual quiet ratio

Use b(u) = min(1,(u/T)^s) for 0 < s ≤ 1. Write W for total
discounted weight at spatial rate η > 0. Call Mₖ the weight
marked at length k. Work with the two nested lengths n and n+2.

From every good length-n marked source send min(b(u),b(v)) to
each W with displacement v, and twice this to E, all with the
source discount. Relative to source weight the total is at least

    min(1,r)^s,

by subadditivity and the cap inequality of spokes §4. Each receiver
is unmarked at n and receives at most twice its weight times exp(η),
since W touches two spine vertices and E only one. Here and below
split all transfers among seven markings, using the inverse count
and uniqueness in [outer §4](outer.md#4-application-to-the-gap-lists).
Thus total receipts are at most 2 exp(η) (W−Mₙ).

Put

    R = 2(q−d)^s,       B = (d^s + R q^s)/(1+R).

A good nonquiet source contributes at least q^s. Reserve B of
this for itself and use the rest to cover quiet sources. A good
quiet source marked at n+2 has four **nonquiet** neighbors marked
at n. The shorter test fits because the index changes by at most
two. Each such neighbor has at least (q−r)^s times the source
weight before spatial discount. Each can be used at most twice,
since among the previous two indices at most one can be quiet,
and likewise for the next two. For this count, write all sources
in one good source's frame as in outer §4. Any pair on one side
are adjacent in that window. No assumption about goodness at
the receiver is needed for isolation.

It follows that the available nonquiet excess, after multiplying
by exp(η), covers the sum over good quiet sources marked at n+2
of the following quantity times their source weight:

    2(q−r)^s (q^s−B).

Indeed each such source can charge one half of (q−r)^s (q^s−B)
to each neighbor. Exceptional marked neighbors cost only bounded
weight at fixed η. For d ≤ r ≤ q,

    r^s + 2(q−r)^s (q^s−B) ≥ B.

The left side is concave in r and its endpoint values are B and
q^s. Thus each quiet source is covered too. Counting B only for
length n+2, and allowing the extra exp(η) on all receipts, gives

    B Mₙ₊₂ ≤ 2 exp(2η) (W−Mₙ) + Oη,d(1)
           ≤ 2 exp(2η) (W−Mₙ₊₂) + Oη,d(1).

There is no boundary density assumption on the marks. Divide by
W and let W grow at fixed η. The length n+2 test is open and
contains every exact flat line through the root. Use the same
test as η decreases to zero, then increase d to D₀. The off-line
fraction is at least

    B / (2+B),      now with d = D₀.

For s = 1/4 the lower bound exceeds 0.2843.

Run `python3 -BS isolated.py` for rational checks of the constants,
the polygon and the finite neighbor count. The geometric and
limiting arguments above are proofs on paper.
