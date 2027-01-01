# Seven 07 · The three-star front bound is strict

1 January 2027 · [Astra audit and §3 correction](https://github.com/minormobius/agent01/blob/a8fb4841d1fa05889b90d4892c3e9833b8c983ef/audits/astra/four-d/c-5a3daaa941aa4/README.md) · [Exact replay](strict334.py)

**The 17 matched faces cannot attain t = √2.** Hence the front
angle stays a positive distance below the angle with cosine −1/3,
using the [upper bound](median334.md) and the
[earlier contact exclusions](gate334.md). The new constraint in the
symmetric case is the bar yz. It forces five velocities to agree,
including both complete ends even though they have no edge in common.

## 1. The two balances

Use [three334 §1](three334.md#1-the-smaller-patch-and-the-claim).
In each of two disjoint embedded unit copies take these cyclic links.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

The copies converge to a common labelled map after translation,
with A′ = A, B′ = B, X′ = X, x′ = x in the limit. We keep separate
velocities. Take a regular front with s = t = √2 in the notation
of [median334 §1](median334.md#1-setting). Write h = √3/2, g = 1/√2,
T = S = 2 atan √2 and δ = acos(1/3), so T = π−δ. Use the comparison,
bar and exchange rules there. Use d for a limiting unit displacement
and V for limits on a single scale, dividing on a specified set
of vertices by the maximum displacement there.

In the median frame at C we have

    A,B = (h, ∓1/2, 0),     Z,Y = (h/3, ∓1/2, √6/3).
    W = (m,0,n),   (m,n) = (5√3/9, √6/9)  or  (−1/√3, √6/3).

These are the two solutions of m²+n² = 1 and m+2√2 n = √3.
All eight front comparisons agree through open hinges. Take
them positive.

At A′ denote by b,c the unit spokes toward B′,C and by g₁,g₂,g₃
the unit normal products for the fan from b to c. At B exchange
the ends, reversing order and handedness. At either end, for
any displacement d, [motion (3)](motion.md#2-a-three-sector-corner-forces-radial-motion)
specializes to

    −4√2 h b·d = 3(g₂+g₃),      −4√2 h c·d = 3(g₁+g₂).                (1)

For **lower W**, use [median334 §2](median334.md#2-a-four-face-exclusion)
at both ends, normalizing on A′,B,C,Z,Y together. At A′ put D = Z−2A.
The normals A × Z and Z × W have product −7/12 and the latter
has product √2/3 with −A. Thus D is a strictly positive combination
of them. The three bars of CA′Z and the end fan identity give

    0 ≤ D·(V_C+V_Z) = 2D·V_A′ = −√3/(2√2) (6g₁+2g₃) ≤ 0,

where the g's now test V_A′. Hence V_C,V_Z are parallel to Z,
and g₁ = g₃ = 0. The exchanged balance puts V_C along Y as well,
so V_C = 0. The CA′ bar and (1) force g₂ = 0, hence V_A′ = 0.
Then V_Z = 0 by the CZ bar. The other two vectors vanish by
exchange, contradicting normalization.

## 2. The two signs of a regular back

Take **upper W**. First suppose y ≠ A, z ≠ B. As in
[median334 §4](median334.md#4-a-regular-back) the comparisons
at C are all positive, and the signed back parameters on CA,CB
have product two. Write K(u) = (1−u²)/(2u).
Write η for the vertical component at C in the median frame and
U,V for the inward perpendicular components at CA,CB as in
[median334 (2)](median334.md#3-what-the-center-can-do). If η ≥ 0
both radial products of d_C toward A and B are strictly negative.
Indeed U,V ≤ −η/(2√2) with at least one strictly negative.

If the back parameters are positive but unequal, one exceeds √2
and the other is smaller. Comparing the back lower bounds
K(u)η, K(v)η with the two front upper bounds forces η = 0 and
then U = V = 0, impossible. Thus positive parameters give
y = Y, z = Z. We handle these shut rims in §4.

For negative parameters, both radial products at C are strictly
negative even if η < 0. In that case use the first line of
[motion (3)](motion.md#2-a-three-sector-corner-forces-radial-motion)
on the reversed back fan A,z,y,B with −d_C, at each end of that
fan. Its vertical component is positive and its two parameters
are negative. Thus the actual rim bars require **both** complete
ends to permit nonnegative products toward C. By (1) these products
must vanish. This allows the two ends to move faster than C.

## 3. The end with smaller parameter magnitude

At either complete end read in the A′ convention of (1). Use k
along b × c. In this section X is the local spoke toward X′ and
p,j are the local spokes toward z,x′. By (1) the first two front
products vanish, so the unit direction is

    d = −X,       X = (2b−c+2√2 h k)/3.

Indeed those planes meet in X and the last normal has strictly positive
product with −X. For back parameter −u on the C edge,

    p = [(1−u²)b+u²c−2uhk]/(1+u²).

The test (c × p)·d ≥ 0 requires 1−u²+√2 u ≥ 0. Thus both
magnitudes are less than 2, hence both exceed 1 by their product. From now on
use just the end with 1 < u ≤ √2.

We have p·b < 1/2, so j ≠ p and the intervening spoke M cannot
equal b. The hinges on M and j are open. With the comparison on
the C edge fixed, the remaining changes would be isolated. Thus
the entire back path c,p,M,j,b at this end has positive comparisons.

Write α for the bearing of j about b from c toward k. The test
(j × b)·d ≥ 0 gives cos α + sin α/(2√2) ≥ 0. With a = tan(α/2)
this gives −g ≤ a ≤ √2, excluding the infinite value. For
0 < a < √2 the projection of j along d into the b,c plane has
coefficients

    (a²−√2 a, 1−a²+a/√2)/(1+a²).

Thus the projected step bj strictly passes the c ray. By the
[azimuth test](regular334.md#3-what-the-first-ab-permits) its short
arc must then contain c in its interior, impossible by b·c = 1/2.
That test uses only the indicated spoke and step with the actual
axis between the two copies of this center. At a = √2 we would
have j = X and p·j < −1/2 by the P bound below, impossible for
spokes with a common unit neighbor M. So a = −v, 0 ≤ v ≤ g.

Use the orthonormal frame c,e,d with e = (b−(X+c)/2)/g and c × e = d.
Set P = p·d, J = j·d, D = p·j and T₀ = (p × j)·d. Directly,

    P = (u²−1+2√2 u)/(2(1+u²)) ≥ g,     J = v(2√2−v)/(2(1+v²)) ∈ [0,1/2],
    p·c = 1/2,          p·e = [g(1−u²)+u]/(1+u²) ≥ g/3,
    j·c = (1−v²/2)/(1+v²) ≥ 1/2,        j·e = (g v²+v)/(1+v²) ≤ g.

On these intervals P,J and j·e increase while p·e and j·c
decrease, by differentiation. Thus T₀ ≤ g/3. Also D < 1 since p ≠ j, and

    D−1/2 = 3uv(2−uv)/(2(1+u²)(1+v²)) ≥ 2J/3.

Indeed u/(1+u²) ≥ √2/3 and (2−uv)/(2√2−v) ≥ √2/3 by u ≤ √2,
v ≤ g. Multiply D ≥ 1/2 + 2J/3 by P ≥ g and use J ≤ 1/2.
Since (P−DJ)−(DP−J) = (1−D)(P+J), this gives

    P−DJ ≥ DP−J ≥ g/2−(1−2g/3)J ≥ 5g/6−1/2 > 1/12.

But (1+D)M = (p+j)/2 ± F(p × j), F = √((1/2+D)/(1−D)) ≥ √2.
The two tests on p,M,j after multiplying by 2(1+D) are

    T₀ ± 2F(DP−J) ≥ 0,      T₀ ± 2F(DJ−P) ≥ 0

with the same sign. Either choice requires T₀ > √2/6 = g/3,
a contradiction. The proof for this sign of the back uses x at
only one end.

## 4. The bar between the two back tips

Now y = Y, z = Z. Rotate to the frame of
[regular334 §3](regular334.md#3-what-the-first-ab-permits), keeping C at zero.
Write w for the spoke CW, distinct from the normal to ABC.

    w = (0,0,1),    A,B = (g,∓1/2,−1/2),    X = (2g,0,0),
    Z = A+w,        Y = B+w,                Y−Z = (0,1,0).

Normalize together on **C,B,A′,y,z**. The two pairs of opposite
normal tests at C put V_C along w. Write V_C = −ρw, with ρ ≥ 0
by the Cyz test since Y × Z = (1/2,0,−g). At B the opposite
tests put V_B in the plane of B,w. The BC bar gives

    V_B = λ B + (2λ−ρ) w.

The BYX test gives gλ ≥ 0. At A′ write λ′ ≥ 0 in the exchanged
formula. Here the back tips have their **own** motions. The bars
Cy,By give

    Y·V_y = −ρ/2,       w·V_y = w·V_B = 3λ/2−ρ.

For n = Y × B = (−1/2,g,0) we have n·V_y ≤ 0 by CBy.
Eliminating the first and third coordinates gives

    (V_y)₂ = −λ/2 + (4g/3) n·V_y ≤ −λ/2.
    (V_z)₂ ≥ λ′/2                                                   (2)

by exchange for the second line. The actual yz bar makes the two
second coordinates equal. Thus λ = λ′ = 0. Equality in (2) gives
n·V_y = 0 and its counterpart at z. The bar equations now give

    V_y = V_z = V_B = V_A′ = V_C = −ρw.

In particular ρ > 0 by normalization. We recovered the direction
−w at B without using the incomplete A or the back tip x′.

The rest uses just the B and C stars and the positions in this
section.
[Regular334 §3](regular334.md#3-what-the-first-ab-permits) applies
at B itself from the paragraph starting “At this endpoint”.
The comparison on BA cannot change since BX and Bx are open.
Indeed N−B has height 1/2 and A−B has height zero. BN is open
as well since x ≠ y by their different products with A−B.
The positive tests and the azimuth argument there give
x = C−w or x = C.

For clarity, [regular334 §4](regular334.md#4-both-positions-of-x-fail)
excludes both using only incidences present here. The normalized
difference y−Y points along −n, since the other sign makes yz
enter CWY. For x = C−w the bars give N = C and the order of
BCY, ByC, BNy makes NB enter CA′Z. For x = C there are two
readings of N. One makes yN enter BCY and the other violates
the tests at B. The three-ray identities and both readings
are replayed below. This finishes the regular back.

## 5. Returning tips

It remains to allow y = A, exchanging if needed. We give the
endpoint changes to [return334](return334.md) explicitly.

* Section 1 works unchanged. The pole for the two polygons now
  uses i·(Y−B) = 0. All strict turn signs persist. Thus in its
  frame A′ = 0, b = B, c = C we have d_B = b, T ≤ α ≤ 2π−δ
  and N = P(α+δ). At C the product toward B is nonnegative
  by BC. Its vertical component η in the ABC frame is negative.
  With η scaled to −1 the inward components U,V toward B,A
  perpendicular to CA,CB respectively obey −L/2 ≤ U ≤ L,
  V ≤ L with L = 1/(2√2).
* If z = B, §2 still gives a transverse intersection. In its
  positive combination the b component is now exactly 1/3.
* Otherwise all three back comparisons at C agree as in §3.
  We still have sin β ≠ 0, cos β ≤ 0, U = −cot β.

For sin β > 0 normalize on A′,B,C,y,z as there. Write n = c × z / h.
The bars give V_y−V_A′ parallel to n, with n·b > 0. The two face
tests and (1) give

    0 ≤ b·V_B = b·V_y ≤ b·V_A′ ≤ 0.

Hence V_B = 0 and V_y = V_A′. The possible extra equality here
is a nonzero V_A′ perpendicular to b. By (1) only g₁ could be
positive, so c·V_A′ < 0. Then the CA′ bar requires a nonzero
motion at C with strictly positive product toward A. But BC makes
its product toward B zero. In the above scaling this gives
2U+V = 0 and thus U+2V = −3U ≤ 0 since U = −cot β ≥ 0.
This contradicts the required positive product toward A.

Therefore V_A′ = V_y = 0. The z motion alone is impossible by the
two bars and the opposed tests there, so V_C is nonzero and vertical,
giving β = π/2. The last test of return334 §3 still works. The
directional inequality would have to bound h/2 by zero if y−A′
pointed along −n in both copies. For the other sign yz enters
A′B′X′ since sin T−2 cos T = (2√2+2)/3 and all three coefficients
there are strictly positive.

For sin β < 0 use [return334 §§4–5](return334.md#4-the-remaining-side-of-cz).
The bound on p/σ is now ≤ 1/(4√2), still giving p < 1/3 and
the strict ray coefficient bound there. At α = T the numerator
2+2u²+2t²−u²t²−6ut reduces to 6−6√2 u < 0 for u ≥ 1.
Thus T < α ≤ φ as before, including the separate test at N = C
and p = 0. The estimate V ≤ −2√2 used in (6) stays sufficient
even at equality. Hence z·d_A′ < 0 and the positive product at C
toward z contradict the directional test at z by the same two bars.
This exhausts the back contacts.

## 6. Consequences and replay

The limit exclusion at equality uses only the regular-front
assumption and the indicated matches. Together with
[median334](median334.md) and the contact exclusions through
[gate334](gate334.md) it implies fixed ε,γ > 0 such that under
the two matching tolerances ε of three334 §1 the unsigned front
angle is at most acos(−1/3)−γ. Measure the angle from C to X
around AB by perpendicular projection. Otherwise send both
tolerances and the margin to zero, translate and pass to a common
limit. There ABC is equilateral and both projections are nonzero,
so the angle converges. We give no numerical ε or γ.

Any surviving limit has s > √2. In the median frame W is still
on the bisector, with W ≠ A,B. Since the front is regular, the
eight front comparisons again agree. Thus both complete ends have
strictly negative products toward C by motion (3), forcing the
two radial products at C to be nonnegative. This also rules out
a regular back. Negative parameters would give a strictly negative
radial sum by [motion (4)](motion.md#2-a-three-sector-corner-forces-radial-motion)
on the reversed fan with negated direction. For positive parameters
η < 0 as in §2, and the median component ξ satisfies

    −η/√2 ≤ −(u+v)η/4 ≤ ξ ≤ (m/n)η ≤ −η/√2

by [motion §4](motion.md#4-the-334-case-on-one-trace). Its equality
requires s = √2. Here n > 0 since m+2sn = (1+s²)/√3 > 1.
Hence **at least one of y = A or z = B is necessary**. The
remaining smaller angles with a returning back tip are open.

Run `python3 -BS strict334.py` with the preceding checks. It uses
exact quadratic radicals, checks the balance and velocity identities
on bases, and checks the scaled spoke identities on a seven by
seven rational grid (degree at most six in either variable).
It also reruns the symmetric exits in regular334. The comparisons,
azimuth, angle bounds and limiting arguments are analytic.
