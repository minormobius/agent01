# Seven 07 · The width left at resonance

31 December 2026 · Draft for independent review · [Layer](layer.md) · [Phase](phase.md) · [Replay](layer07.py)

At the upper edge C = 1−1/P of the moving floor range,
the leading width of a rational interval vanishes when
the expanding product is one. A smaller width survives.
At an irrational group proportion there is a single height.
Its loss relative to the resonance value depends on how
closely integer multiples approach a whole turn from above.

## 1. Rational answer

Use [layer §§1–4](layer.md), including the physical hypotheses.
Take θ = p/r reduced in [0,1), allowing 0/1. The frequency
of high steps is

    x = (hr+p)/(m(hr+p)+r).

Let h increase and keep the following two parameters bounded:

    J = λʳ P^p = 1+a t,              D = 1−a δ,          δ ≥ 0.

Here t is the scaled change in the product, separate from
the group length parameter of layer. Define

    d = P^(−1/r),        H = Σ_{i=0}^{r−1} d^(−i),
    μ = lim Rν/a,        κ = δ + 1/R + μ L/(Rw).

This d is a local symbol. In the geometry
.5791036607490 < μ < .5791036607491. The exact height
coordinate is u = 1+(y−Y_m)/(τ(P−1)). Then

    H (u⁺−u⁻)/a = κ+(1−d)t + O(Q)                 for t ≥ 0,
                = max(κ,−(1−d)t) + O(Q)           for t ≤ 0.            (1)

In particular the width in clearance units is of order
**q³ = Q⁶** throughout this range. On exact resonance t = 0
one has u⁺ = 1 exactly for small Q. For R = 2, m = 2,
θ = 1/2, D = 1 and λ = 1/2, the limit of the clearance
width divided by q³ lies in

    (.02215914797694, .02215914797695).

The calculations below use the actual positive a, including
the terms lost by using only a limiting map. Throughout §2
write z = u−1. Thus the shift s in layer (6) is (1−a)z.
Let d₀,d₁ be the cap coefficients in layer (5).

## 2. Exact endpoints for small Q

Write B_i = B_i⁺ from layer §2 and A = Σ_{1≤i<r} B_i,
so B_r = J. For J ≤ 1 the upper answer is

    z⁺ = (1−J)d₀ / [(1−a)(A+J) − (1−J)d₁].                            (2)

For J > 1 take k where B_k is largest among indices 1,…,r.
Put c = B_k/P and A_k = Σ_{1≤i<k} B_i. Then

                 −(J−1)c
    z⁺ = ───────────────────────────────────────────────── .           (3)
           (1−a)(A+J) + (J−1)(c+(1−a)A_k)

For either sign the lower answer is the smaller of

                   (1−J)d₀
        ───────────────────────────────────────── ,
          (1−a)(A+PJ) − (1−J)d₁

                  (1−eJ)d₀ − (1−e)J
        ──────────────────────────────────────────────── .              (4)
          (1−a)(A+PeJ) + (1−e)J − (1−eJ)d₁

Here powers with denominator r = 1 require no special branch.
The sums A,A_k can be empty.

### The upper word

By layer (3) and [phase (1)](phase.md), u⁺ and u⁻ tend to
one. This also follows from the finite list and the geometric
limits at J = 1. Hence the exact grouped test applies. On
the upper word an expanding period requires

    (1−J)X₀ ≥ (A+J)s.                                                 (5)

For J ≤ 1 impose the cap X₀ ≤ d₀+d₁ z. This gives (2).
To attain it set X₀ to the cap and take equality on every
expanding row. The intermediate states are determined by

    B_i X_i = X₀ − s Σ_{j≤i} B_j,                   1 ≤ i ≤ r.

At the limit the B_i are the distinct numbers d^(−j) for
0 ≤ j < r, with B_r = 1. The intermediate states other
than X_r therefore have strict room below the cap, and every
input exceeds 1/P strictly in the limit. These choices work
for small Q, including J = 1.

For J > 1 condition (5) gives an upper bound on X₀. Also
use the return with just the kth operation on its smaller
slope, counting operations from the outside. It requires

    X₀ ≥ e [J X₀+(A+J)s] + (1−e)[c u+A_k s].

Since eJ < 1 this lower bound increases with z. Equality
of the two bounds gives (3) and X₀ = c u+A_k s. This tends
to d, strictly below one. With the same intermediate states
as above, the kth input satisfies X_k+s = u/P exactly.
All other inputs are strictly larger than u/P in the limit,
and every group output fits below the cap. This proves (3).

### The lower word and its initial longer group

The lower end is strictly capped. Indeed if it equalled the
uncapped lower end, [approach §3](approach.md) and [clip §3](clip.md)
would require the least low input v = f_a(1−y/R) to pass
the high cap. But

    G(v) = y/R + a v = 1−1/P + a (1−1/R)/P + o(a) > C,

since u⁻ tends to one. This violates layer (5) in the
original W units. Thus the initial high saturates the cap.

From index one the groups are periodic. Group zero is
longer than group r by one high, so X_r = X₀/P exactly
by (6) of layer. The products through index i < r are B_i
and the full product including the initial longer group
is PJ. At the limit X₀ = 1. The first r−1 operations
must use their expanding row strictly. In fact at
operation i, i = 1,…,r−1, the required value before
multiplication by its weight tends to 1/B_i > 1/P,
by induction starting at X₀. Consequently

    X₀ = A s + PJ max(X₀/P+s, e(X₀/P+s)+(1−e)u/P).

Substitute d₀+d₁ z on the left and inside the maximum.
Both inequalities bound z from above and one is tight,
giving (4).

## 3. First terms and geometric coefficient

From [runs (2)](runs.md) the root data, with the letters
in that display, give μ = (γ−c₄ E/D)/a₁ at Q = 0.
Analytic dependence in Q yields

    d₀ = 1−κ a + O(aQ),        d₁ = O(a),       A+J = H+O(a),
    A+PJ = H/d + O(a).

Thus z⁺/a equals −t/H for t ≤ 0 and −dt/H for t ≥ 0,
up to O(a). From (4), z⁻/a is the smaller of −dt/H and
−(t+κ)/H up to O(Q). This proves (1). In the physical
example of §1 the conversion factor (b−l)/y₀ from layer §1
divided by a tends to c* P*/(R C), using the starred
constants of runs. Thus the requested coefficient is

    (a₁*)³ c* P* (2μ+1)/12.

The replay uses the same interval root enclosure as runs07
and bounds the entire expression before rounding.

## 4. Irrational θ at exact resonance

Now fix an irrational θ in (0,1), set λ = P^(−θ), D = 1,
and take the single endpoint. Write ε_n = {nθ}, where
braces denote fractional part, and put

    H_n = 1 + Σ_{1≤i<n} P^(ε_i),
    M(b) = sup_{n≥1} (b−ε_n log P)₊ / H_n.

With κ from §1 at δ = 0 there is a constant K₀ such that

    M(κa−K₀ aQ) ≤ 1−u ≤ M(κa+K₀ aQ).                                 (6)

In particular 1−u is positive and o(a). It is of order
a² for an irrational with bounded continued fraction entries.
For the lower bound in that assertion take the first convergent
from below with denominator exceeding a sufficiently large
constant times 1/a. Its denominator is O(1/a) since ratios
are bounded and the side alternates. For the upper bound
use the badly approximable inequality ε_n ≥ c/n.

### Proof of (6)

The products are B_n = P^(1−ε_n), and every consecutive
product is between 1/P and P by the even counts. Expansion
alone in (6) of layer implies u ≤ 1 by iterating the row.
Write z = 1−u here. By layer (3), z = O(a). First replace
the second row inside the maximum by the constant u/P.
This can only increase the map since the true value there
interpolates between u/P and the first row. The optimum loss
in this more expensive test is exactly

                      (1−d₀ P^(ε_n))₊
    z₀ = sup ─────────────────────────────────────── .                 (7)
              1+(1−a)Σ_{1≤i<n} P^(ε_i) − d₁ P^(ε_n)

Indeed apply the suffix argument of layer §5 with expanding
shift −(1−a)z and cap d₀−d₁ z. The resulting states are
bounded away from zero and satisfy the actual test as well,
so z ≤ z₀. Let N be the first positive numerator in (7).
Then ε_N = O(a), and z ≤ O(a/N).

In the actual solution every group input X is at least
1/P−O(a). To see this, use the next N steps, selecting
expansion for the first N−1 and the second row for the
last. The product is at least P^(−ε_N) by the floor count.
The total negative shift is O(Nz), and at the last step
the expression inside the maximum is at least 1/P−O(a)
since e = O(a) and inputs are positive. This proves the
claim. Hence the second row always gives at least
u/P−O(a²). Repeating the suffix bound now gives a lower
bound for z of the form (7) with O(a²) subtracted inside
the positive part. In either bound the denominator is
H_n (1+O(a)) uniformly. Only ε_n = O(a) can contribute.
Expand d₀ and P^(ε_n) there to obtain (6). Arbitrarily small
positive ε_n occur, while the first contributing n tends
to infinity. This proves the strict sign and o(a).

## 5. Example with an oscillating coefficient

Set θ = σ = (√5−1)/2 in §4. Along the resonant sequence,

    (1−u)/a² = [√5 log P/(P−1)]
        × max_{j positive odd} (σʲ/a) (κ−(σʲ/a) log P)₊ + o(1).          (8)

The records for the smallest positive fractional part occur
at n = F_j for positive odd j, with F₁ = F₂ = 1 and residual
σʲ. Indeed the convergent identity F_j σ−F_{j−1} =
(−1)^(j−1)σʲ gives these residuals. In the unimodular basis
of consecutive convergents j,j+1 a better positive residual
requires integer coefficients A,B with 0 < A−σ B < 1.
For a positive denominator this forces both coefficients
positive, hence n ≥ F_{j+2}. Only records matter in (6)
since H_n increases.

By equidistribution, H_n/n tends to (P−1)/log P. Use
F_j σʲ → 1/√5 in (6). Only bounded σʲ/a contribute,
and all contributing indices tend to infinity, giving (8).
If log P/log(1/σ²) is irrational, the limit points fill

    [ κ²/(√5(P−1)),  √5 κ²/(4(P−1)) ].

In fact a = P^(−h−σ) gives dense logarithmic phases. The
maximum of the continuous periodic envelope in (8) occurs
when one sample is at the vertex of the parabola, and the
minimum when adjacent samples in ratio σ² tie. Irrationality
holds for P = 4, for example, by taking algebraic norms in
a putative equality of positive powers. This loss measures
departure below Y_m in a single height. There is no interval
width at an irrational frequency.

## 6. Replay

Run `python3 -BS layer07.py`. The script checks 1728 limiting
endpoints and thresholds, including full cyclic block tests
of the upper word. It compares the exact grouped equations
with width07 at 384 finite endpoints and (2)–(4) at 50
resonant or nearby intervals. The rational models use
d = .53a/R and K = R−a as in reset07. The geometric constants
of §3 are bounded separately. The script also checks the
golden records through n = 10000 by integer comparison.
The irrational limits use the proofs above.
