# Seven 07 · Clearance from the longest run

31 December 2026 · Draft for independent review · [Replay](runs07.py) · [Splitting equal runs](split.md)

As the optimal step ratio shrinks, one integer gives the
leading clearance at each fixed frequency. For example all
frequencies strictly above 1/2 through 2/3 have the same
leading excess over the mean. Their first differences can be
much smaller. Section 3 gives a relative error bound even if
the frequency tends to one arbitrarily fast. For a floor that
approaches the mean see [the moving floor](floor07.md).

## 1. Result at the shut hinge

Use [width §1](width.md) and [even §§1–2](even.md). Thus Base and
A are complete with any proper subset of D, on the selected
active arc with zero initial D rate. Use a disjoint C¹ stack
at exact steps Q = Q₀ in displacement at A, and measure
clearance to the next copy in units of (1−q)s_j²/(√3/2),
q = Q². Fix the expanding slope R = ρ₂ in (1,∞) and take
Q down to zero along the actual geometries of §2.

Write b for the current best mean, b* for its limit. Impose
a fixed floor 0 ≤ l < b* on the liminf. Let H(x) be the
largest liminf on designated steps of upper density at least
x, 0 < x < 1. Put

    t = x/(1−x),        h = ⌈t⌉−1,         [i] = (Rⁱ−1)/(R−1).

The longest run of designated steps needed is **h+1**.
This follows by even spacing, which attains H(x). A smaller
maximum run would give density at most h/(h+1) < x.

Use a = ρ₁ = q a₁, y₀ = (R−1)(1−a)/(1−a+d(R−1)) and set

    Z(x) = y₀ (H(x)−b) / [a (b−l)].
    s = c* (1−1/R),       m = s P* / [R (b*−l)].

The stars denote constants independent of R. To ten truncated
decimal places they are

    b* = .1230442894…,      c* = .5351788920…,
    P* = .2046232226…,      a₁* = 1.0400696303….

**For each fixed h**, uniformly in the class h < t ≤ h+1,

    Z(x) = z_h + O(Q),
             ⎧ R (m+Rʰ s) / [h+1]        if m ≥ [h] s,
    z_h =    ⎨                                                        (1)
             ⎩ R m / [h]                  if m < [h] s.

Thus the excess H(x)−b divided by q tends to
a₁* (b*−l) z_h/(R−1). Centering at the **current** mean
matters since b itself moves to first order in Q. At a
rational x, H(x) gives the upper end of the optimal interval.
For the lower end use the right limit, hence h = ⌊t⌋.
The two expressions for z_h agree at the switch when h ≥ 1.
Each candidate decreases strictly with h (take the second
as infinite at zero), and z_h tends to zero.

For a more precise result at fixed h, [split](split.md) gives
an exact series and the first difference between any two
frequencies in that class, including the width at a rational.

## 2. The geometric path and scales

Use the column and budget coefficients of
[profile07 (2)–(4)](profile07.md). On the middle branch z = 0
of [optimum §2](optimum.md), choose r by

    C (R−qγ) + q c₄ G = 0.

Here G is the column coefficient. This is exactly ρ₂ = R at
positive Q. At zero it gives the first simple root of
[slowpeaks §3](slowpeaks.md), r ≈ −.39508568564650.
The implicit function theorem gives a unique local analytic
path. For positive Q it has C > 0, lies inside the expanding
interval and has δ > 0 by optimum (1) and the strictly negative
derivative of the cutoff with respect to Q. All estimates
below allow constants depending on R and l.

In the normalization of even (2) and [clip §5](clip.md) use

    v = a V,             y = y₀+a Z,             v⋆ = d y₀/(1−a),
    s_a = v⋆/a,          m_a = (M−v⋆−y₀/K)/a,    P_a = R m_a (b−l)/s_a.

This gives the Z of §1 since Δ/d₂ = (b−l)/y₀.
In particular, using A = B(b)−t_b as in clip,

    P_a = R(1−a) A/d₁
        = [−G(J−L b)/(j M₁)] R(1−a)/(R−qγ),
    dR/a = M₁ c₄ R / {a₁ [D(R−qγ)+q c₄ E]},
    K = R−q(γ−c₄ E/D),               b = F/D + O(q).                    (2)

The second and third identities follow by eliminating G/C in
M₂. For the last, the mean solves F−Db = c₄ ε t_b and the
first fixed point gives bounded analytic t_b. Thus all the
scaled coefficients extend analytically to Q = 0. In particular
P_a tends to P*, dR/a to c*, s_a to s and m_a to m.

The derivatives at zero satisfy

    −.520468 < db/dQ < −.520464,        .096941 < dP_a/dQ < .096943.    (3)

Consequently at any fixed l the ratio m_a/s_a increases
strictly to first order. This settles which row wins at an
exact tie in (1).

In scaled coordinates, on bounded nonnegative states, a low
sends V to aV. Indeed aV is below the old low corner and
M tends to (R−1)/R. A high has map and input cap

    g(V) = s_a + max{ a(V−s_a)+d Z, R(V−s_a)+Z },
    V ≤ s_a + m_a − Z/K.                                               (4)

For Z ≥ 0 the map is increasing and g(V) ≥ V. On a fixed
bounded range, the limiting low resets to zero and the
limiting high is s + max{0, R(V−s)+Z}.

## 3. A relative estimate uniform in **all** frequencies

Write [j]_a = (1−aʲ)/(1−a). Define

                   m_a + R^(h−j) aʲ (s_a−X)
    T_h(X) = min ────────────────────────────────────────────           (5)
             0≤j≤h   1/K + [h−j] + R^(h−j) d [j]_a

over integers. Put C₀ = 1+s_a+R m_a. For sufficiently small
Q independent of x,

    (1−a C₀/s_a) T_h(0) ≤ T_h(a C₀) ≤ Z(x) ≤ T_h(0).                   (6)

To prove (5), start a run of h+1 highs with scaled input X.
Only the last cap needs testing. The requirement is
g^h(X)+Z/K ≤ s_a+m_a. The h iterates are the maximum over
compositions of their individual rows, as both increase.
In coordinates centered at s_a, using the a row then the
R row gives a result at least as large as the opposite
order, the difference being (1−a+d(R−1))Z. So take j
a rows first, followed by h−j expanding rows. Substitution
gives precisely Z ≤ T_h(X), including h = 0.

For necessity the even schedule contains this run arbitrarily
late. The finite test from zero must pass. Larger requested
heights fail by monotonicity. For sufficiency start any finite
test from zero and run backwards through the steps. The low
maps [0,C₀] into [0,a C₀]. Every run of at most h+1 highs
from this smaller interval passes at T_h(a C₀). Its output
is at most g(s_a+m_a−Z/K) ≤ s_a+R m_a by dK < a and K < R.
The scaled states remain in range, so [profile07](profile07.md)
and even spacing give sufficiency. The leftmost comparison
in (6) holds in each numerator of (5).

Equivalently, with relative error O(a) uniformly in h,

    Z(x) = (1+O(a)) (R−1) min_{0≤j≤h}
                          (m_a R^(j−h)+s_a aʲ)/(1−R^(j−h−1)).         (7)

Divide (5) by R^(h−j) above and below and use K = R+O(a),
d = O(a). The new denominator is bounded away from zero.
For fixed h the j = 0 term gives the first candidate in (1).
If h ≥ 1 the smallest remaining limit occurs at j = 1 and
gives the second candidate. Comparing them yields (1).

## 4. When the run grows as the ratio shrinks

The two choices in (1) no longer suffice when h is of order
log_R(1/a) or larger. For instance take a fixed integer p ≥ 1
and h growing so that a^p R^(h−p) tends to ζ in (0,∞). Then

    Z(x) / [(R−1)m R^(p−h)] → min(1+ζ s/m, R).                         (8)

In (7) every j < p has diverging rescaled cost, j = p gives
the first candidate, j = p+1 the second, and all j > p+1
have limiting lower bound at least R². The estimate holds
for the entire frequency class at every such transition.

More generally put c = log R log(1/a)/log(R/a). Uniformly as
Q decreases to zero and h tends to infinity,

    Z(x) = (R−1) min_{0≤j≤h} (m_a R^(j−h)+s_a aʲ)
                        × (1+O(a+exp(−ch))).                           (9)

Indeed the ceiling of h log R/log(R/a) bounds the minimum
above by a constant times exp(−ch). At any minimizing j
for the numerator alone this gives R^(j−h) = O(exp(−ch)),
which suffices in (7). The minimum is also bounded below
by a constant times exp(−ch), by separating j on either
side of the unrounded index. For (9) one can just round up

    log((1−a)s_a Rʰ / ((R−1)m_a)) / log(R/a)

and clamp to [0,h], by differencing consecutive terms.
This recovers the exponent of [dense §1](dense.md) with
control as the geometry changes. In (7)–(9) keep the actual a
inside powers when the exponents are unbounded.

## 5. Checking the geometric numbers

Run `python3 -BS runs07.py`. The root enclosure uses the
active box and C test of profile07. Differentiate the two
vanishing outputs and the t stationarity equation of
optimum on z = 0, adjoining C′ = 0 by §2. The solve for
u′, t′, w′, r′ uses interval elimination. Only in this
geometry calculation t is the link parameter of optimum.

Use value and derivative arithmetic on the first velocity.
Slot 4 has first variation H₁·Y_C at zero by optimum (3)
at equality. Set all three excesses of clocklimit (2) to
zero at the moving Q. Include Q in the mixed ray weights,
the divisor 1+Q in literal corrections and the full Z,C
comparison of clocklimit (5). Then solve hingeclock.quadratic
and read F,J as in profile07. For (3) the explicit O(q)
terms in (2) have zero derivative at the origin. The replay
bounds the four constants in §1 between their truncations
and the next decimals, and also checks
1.6630046267 < P*/b* < 1.6630046268.
