# Edges between tips force more weight off a flat zigzag

28 December 2026 · Computer-assisted proof draft for independent review

[Shape certificate](adjacent.cpp) · [Rational checks](adjacent.py) ·
[Previous isolation argument](isolated.md) · [Full gap lists](intervals.md) ·
[Interactive bounds](https://proofs.mino.mobi/seven/explore/returns#outer)

## Result

In the limiting two-sided gap laws of [spokes §4](spokes.md#4-capped-weights-and-the-share-outside-the-line),
the following fractions of total weight lie **off** the flat zigzag.

| Exponent | Earlier bound | New lower bound | For the full lists |
| --- | ---: | ---: | --- |
| 1/4 | 28.43% | **41.01%** | Assuming finite sums at each fixed scale and discount used |
| 1 | 16.99% | **28.14%** | No additional growth or packing assumption |

Use the [gap count argument](intervals.md) for growth and the exponent-one
finiteness assertion. As before, first let total weight grow at fixed
spatial discount, then let the discount rate tend to zero. The general
bound below applies for 0 < s ≤ 1 when the finite sums grow as required.

Two changes matter. The edges **between** tips constrain how little
motion can reach them. And a corner with two or more substantial
contributions has more weight at a fractional power than one would
get by adding their lengths first. We retain the individual cutoffs.
The result concerns weights. It leaves the signed payment test open.

## 1. A capped local quantity

Use the [five spokes and orientation](spokes.md#1-the-two-normals-to-compare)
at a spine vertex. The outgoing rays in order are a,w,e,t,b. Here
w,t lead to the two W tips and e leads to the E tip. Each of a,b
occurs twice in the unreduced star. Let h = √3/2. Take the speed
of the central displacement as unit. For an outer displacement
of relative speed v count min(1,v). Denote these three truncated
ratios by α,β,γ for w,e,t, respectively. Set

    r = α + γ + 2β,   d = 0.182,   q = 1.158.

We start with r ≤ q as the quiet condition. This uses a larger
threshold and includes truncation, compared with [isolated.md](isolated.md).
Section 4 adds a second case when the unshared tip is very slow.

Work first along a convergent comparison with limiting unit
central direction U, taking the common sign for the one-sided
motion. Take subsequences for the truncated ratios. Where a
ratio is strictly below one also take a limit of the corresponding
vector divided by the central speed. The limiting edge equations
hold between such vectors. Indeed the **mean** edge vector has
equal products with the two endpoint displacements and converges
to the limiting unit ray. The same argument applies with an
endpoint at the center.

Put x = w·U, y = t·U, f = e·U. At a quiet root β < 1, so write
E for the normalized tip vector at e. It has norm β and e·E = f.
If α < 1 use the corresponding W vector at w. The edge joining
the tips gives (w−e)·W = (w−e)·E, so

    x = (w+e)·W/2 + (w−e)·E/2,
    |x| ≤ h α + β/2.

If α = 1 use w = (w−e/2) + e/2 directly, giving the same bound.
The estimate at t is identical. Since 1.73 < 2h, we obtain

    L = |x| + |y| + 0.73 |f| ≤ h r.                         (1)

This works even if a truncated tip moves arbitrarily fast.

### The lower endpoint

In fact every limiting r exceeds d. Suppose r ≤ d. No tip is
truncated. Subtract f/2 from the formula for x above. The
coefficient of E becomes (w−2e)/2. Combining the formulas at w,t
with either choice of signs, the norm of the total coefficient
of E is at most √47/4 < 2h−0.01. Indeed the squared norm is
(10+2z)/4 or (2−2z)/4, where z = w·t ≤ 7/8. Consequently

    h r ≥ |x−f/2| + |y−f/2| + 0.01 β.

Project w and t perpendicular to e. The two projected vectors
have length h and area |τ| where τ = (w×t)·e. Inverting the
two scalar products on that plane bounds the norm of the
projected U by h (|x−f/2|+|y−f/2|)/|τ|. By
[spokes §2](spokes.md#2-the-projected-area-cannot-collapse),
|τ| ≥ (2√2−√3)/8. Thus

    r ≥ ((2√2−√3)/6) √(1−f²) + 0.01 |f|/h.

This is concave in |f| on [0,d/2], and exceeds d at both ends.
This contradiction proves the lower endpoint.

## 2. Two shape inequalities

By [the common-side result](isolated.md#1-which-side-contains-the-tips)
the W and E tips are on the same side of the central plane throughout
the line. Write σ for its sign relative to the normal b×a/h. We prove

    L +     max(0, σ a·U) > 0.960,
    L + 1.4 max(0, σ a·U) > 1.005,                           (2)

and likewise at b. With (1), at every quiet root this forces **all
four** outgoing spine products after the common signs to exceed

    H(r) = max(0.960 − 0.867 r, (1.005 − 0.867 r)/1.4).

Indeed h < 0.867 and H(q) > 0. The second inequality handles
the larger values of r and the first improves the speed estimate
at the smallest ones.

### Shape boxes

Use the [coordinates of the projection proof](spokes.md#2-the-projected-area-cannot-collapse).
It suffices to use σ = +1. If necessary reflect the geometry
in the central plane and transform U by the **negative** of
the reflection. All products with oriented face normals are
preserved and the central planar products change sign. Exchanging
a and b and w and t by reversing the cyclic description and
reflecting across its bisector preserves the normal conditions
and gives the other inequality.

Write cᵢ = cos φᵢ, sᵢ = sin φᵢ with φᵢ in [0,π/2]. Then

    a = (1,0,0),                     b = (1/2,−h,0),
    w = (1/2,h c₁,h s₁),             t = (1/4−3c₂/4,−h(1+c₂)/2,h s₂),
    z = 1/8 − 3(c₁+c₂+c₁c₂)/8 + 3s₁s₂/4,
    e = ((w+t)/2 − (w×t) √((z+1/2)/(1−z))) / (1+z).

The last expression solves e·w = e·t = 1/2, |e| = 1 with τ < 0,
as forced by the determinant identity in spokes §2. There also
1/8−√6/4 ≤ z ≤ 7/8. The checker intersects with [−0.488,0.875].
It bisects the two half-angle tangents on the closed unit square.
Sines and cosines are enclosed by the rational half-angle formulas
at the endpoints, using monotonicity. A box is excluded if the z
intersection is empty or if either w×e or e×t has strictly negative
vertical component throughout it.

### Removing the direction variable

For each pair (C,T) = (1,0.960) or (1.4,1.005) form six vectors

    w,  t,  0.73 e,  C a,  −1.8 (w×e),  −1.8 (t×b).

Let F(X) be the sum of absolute products with the first three
and positive parts of products with the last three. At an allowed
direction U the last two terms vanish by one-sidedness. We prove
F(X) > T |X| for all nonzero X on every retained box.

Choose six grid vectors from the coordinate enclosures. For unit
X the change in F is bounded by the sum of the six vector errors
in 1-norm, since absolute value and positive part are 1-Lipschitz.
Increase the target by this error, rounded up. For the grid
vectors the six perpendicular planes divide space into polyhedral
cones. The first three vectors span space, checked by determinant.
Every closed sign chamber is pointed and generated by its extreme
rays. Each ray lies on two independent planes. Check the increased
target on **both signs** of every nonzero pairwise cross product.
The function is linear on a chamber. Adding the ray inequalities
and using the triangle inequality proves the bound throughout it.
The ray comparisons use integer squares, with no division by a
small angle. This proves (2) over a continuum of shapes and motions.

## 3. Counting weight

Use the same marks, ordered traces, choice of simultaneous signs
and exceptional labels as in [isolated §§3–4](isolated.md#3-isolation-including-unequal-scales).
The estimates r ≥ d and neighbor speed ratio ≥ H(r) at quiet
corners hold eventually on the required windows. Otherwise take
a common many-copy limit with the marked flat line and approximate
both traces by ordered flags to error little-oh of the smallest
tested positive displacement. The strict inequalities in §§1–2
and the mean-edge identity give a contradiction. This also works
for simultaneous tests at different positive scales. Two quiet
corners cannot share a spine edge, since its mean direction taken
outward at both ends would have strictly positive products at both
ends after the same signs.

Send the smaller endpoint weight to each W and twice that to E,
with source discount, as in the earlier proof. Relative to source
weight the total is at least α^s + γ^s + 2β^s for **any** common
cap. Among four numbers in [0,1] with given sum, the sum of their
s-th powers is minimized by concentrating into as many ones as
possible, one remainder, and zeros. This follows by concavity on
each segment of constant pair sum. Thus with

    P(x) = x^s                       for 0 ≤ x ≤ 1,
           1 + (x−1)^s              for 1 ≤ x ≤ q,

a quiet corner supplies at least P(r), a nonquiet one at least P(q).
In particular the latter contribution can strictly exceed one.

Let Mₙ be weight marked at length n, W total weight and η the spatial
discount rate. Use good length-n sources for the transfers and cover
length-(n+2) sources. Each receiver off the line receives at most
twice its weight times exp(η). A quiet source has four nonquiet
neighbors marked at the shorter length, each with at least H(r)^s
times its weight before discount. A nonquiet neighbor is used by
at most two such sources because the two possible indices on
each side are adjacent. These counts use the seven-way split of
markings, uniqueness in a fixed window and the inverse count of
[outer §4](outer.md#4-application-to-the-gap-lists).
The bounded cut exceptions and their bounded neighborhoods cost
Oη(1) at fixed discount.

Reserve B ≤ P(q) for each nonquiet source. Its excess covers the
quiet ones provided

    P(r) + 2 H(r)^s (P(q)−B) ≥ B,     d ≤ r ≤ q.

The left side is concave between consecutive breakpoints of P and
H. Accordingly put

    J = {d, (1.4 × 0.960 − 1.005)/(0.4 × 0.867), 1, q},
    B = min over r in J of (P(r) + 2 H(r)^s P(q))/(1 + 2 H(r)^s).

This is at most P(q) and verifies all four endpoints. Paying for
one discount step in the neighbor count and one in the tip count
now gives

    B Mₙ₊₂ ≤ 2 exp(2η) (W−Mₙ₊₂) + Oη(1).

As in the earlier argument the open marks cover the exact flat
event. The limiting fraction off the line is at least B/(2+B).
This first calculation gives 39.25% at the quarter power and
28.14% at exponent one. There is a further gain at the quarter power.

## 4. A second quiet case when E barely moves

Enlarge the quiet set to the union

    r ≤ 1.158     or     (r ≤ 1.370 and β ≤ 0.001).

The new part is closed up to the overlap with the old part.
To prove isolation for the union, a third run of the §2 checker
uses 2.2 in place of 0.73, C = 2.4, target T = 1.190 and the
two normal coefficients −2.8 in place of −1.8. It proves

    |x| + |y| + 2.2 |f| + 2.4 max(0, σ a·U) > 1.190,

and the reflected inequality at b. At any limiting root in the
second case the same two tip edges used for (1) give

    |x| + |y| + 2.2 |f| ≤ h (α+γ) + 3.2 β
                        ≤ h (r + 1.7 β)
                        ≤ 0.867 (1.370 + 0.0017) < 1.190.

Thus the four spine products still have the required strict sign.
The compactness and mean-edge argument in §3 applies to any
pair of cases. A corner in the added part already sends at least
P(q), so we need no quantitative neighbor estimate there.

**What a nonquiet root now supplies.** Extend P up to 2 by the
same formula. By the [two-W estimate](spokes.md) the truncated
sum α+γ is at least 0.137 on good windows, since the limiting
constant (2√2−√3)/8 strictly exceeds 0.137 and truncation at
one preserves the bound. If r > 1.370 then the amount sent is
at least P(1.370). The remaining nonquiet case has r > q and
β > 0.001. Keep β separate. The two W contributions together
give at least P(max(0.137, q−2β)). Thus all nonquiet sources
supply at least

    D = min of P(1.370) and P(q−2b) + 2 b^s
        over b in {0.001, (q−1)/2, (q−0.137)/2}.

Indeed between these breakpoints the lower bound is concave in
β, and beyond the last one it increases. Also D ≥ P(q) by the
concentration argument of §3. At s = 1/4 the minimum is P(1.370),
greater than 1.780. At s = 1 the minimum equals q.

Reserve instead

    B* = min of P(q) and (P(r) + 2 H(r)^s D)/(1 + 2 H(r)^s)
         over r in J.

All old quiet sources still have their four neighbors outside
the **enlarged** quiet set. They use the same estimates as before
with surplus D−B*. Added quiet sources need no surplus. No
neighbor is used more than twice. This proves the off-line
bound B*/(2+B*) and gives the table at the start.

## Replay

Use a GCC toolchain with signed 128-bit integers. Keep assertions
and overflow trapping enabled.

    g++ -std=c++17 -O3 -ftrapv adjacent.cpp -o /tmp/seven-adjacent
    /tmp/seven-adjacent
    python3 -BS adjacent.py

[The shape replay](adjacent.cpp) uses outward intervals in units
of 10⁻⁸, grid vectors at 10⁻⁵ and integer comparisons. A floating
square-root proposal is accepted only after an integer floor test.
The three covers give the following counts.

| Target | Excluded leaves | Passed leaves | Maximum depth |
| ---: | ---: | ---: | ---: |
| 0.960 | 4,476 | 107,700 | 27 |
| 1.005 | 430 | 87,347 | 28 |
| 1.190 | 835 | 195,051 | 26 |

[The endpoint replay](adjacent.py)
checks the constants and uses fourth roots bounded by integer
fourth-power tests. No optimization software is needed.
