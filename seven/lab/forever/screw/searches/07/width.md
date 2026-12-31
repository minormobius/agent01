# Seven 07 · Exact clearance intervals at rational frequencies

31 December 2026 · Draft for independent review · [Replay](width07.py) · [Caps](clip.md) · [Rates](approach.md)

One circle map gives the whole frequency law in the expanding
interval when the cap is redundant. For a reduced fraction k/n,
the two ends of the clearance interval cost only O(n) arithmetic
operations. Its width involves the sum of the reciprocals of
n arc lengths. These lengths also give the rate of change at
a fraction with zero width.

## 1. What is being optimized

Keep the local hypotheses of [even §§1–2](even.md). We work at
the shut hinge with Base and A and any proper subset of D, in
the selected neighborhoods, on the active arc at the optimal
ratio Q₀ in the **actual displacement** at A. The initial D
opening rate is zero. Use the expanding interval ρ₂ > 1 and
sufficiently small positive δ. Clearance in p units at step j
means the distance to the next copy on the disjoint C¹ stack
divided by (1−Q₀²)s_j²/h, where h = √3/2. The target allows
errors tending to zero.

Impose a floor l on the liminf, with 0 ≤ l below the best mean.
For a requested higher clearance H consider the greatest upper
density of designated steps achieving liminf at least H.
At a fixed interior frequency x we seek **all H for which
this greatest density equals x**. The upper end is the largest
possible target at frequency x. The lower end is the limit of
that maximum as the frequency decreases to x from above.
These assertions use continuity of the greatest density in
the interior and strict decrease of the maximum in [even §5](even.md).
Ordinary density and the even schedule there attain the same
maximum.

Use the normalized height and maps of even (2). In this note
b will denote a slope. In particular

    y = d₂(H−l)/Δ,                  H = l + (Δ/d₂)y,
    F(v) = max(a v, R v+1−R),      G(v) = max(a v+d y, R v+1−R+y),
    0 < a < 1 < R,                 0 < dR < a,         0 < K < R,
    f = (R−1)/(R−a),               y₀ = (R−1)(1−a)/(1−a+d(R−1)).

The mean has y = y₀. States are in [0,1], and the input
bounds on F,G are M and M−y/K respectively. We first omit
the input bounds, denoting the answer by [Y∞⁻(x),Y∞⁺(x)].
This applies as stated for M ≥ R/K by [dense §6](dense.md).
For **every** M the answer [Y⁻,Y⁺] is obtained by the two
additional minima in [clip (1)](clip.md). In particular the
uncapped answer can also be used as an upper bound.

## 2. A single rotation law

For y₀ < y < R define

    C = (1−f) a/d   for y ≤ R−1,       C = (1−f) R   for y ≥ R−1,
    ω = f + C (y+1−R)/y,               Y(ω) = (R−1) C/(C+f−ω).           (1)

In the inverse Y use the first C for ω ≤ f and the second
for ω ≥ f. Both choices agree on the join. This gives a
strictly increasing bijection from (y₀,R) to (ω₀,1), where
ω₀ = (1−a)f. The excluded translations from zero through
ω₀ have fixed points, since max(t−F(t)) = ω₀ on [0,1].

On the unit interval let T(t) = F(t)+ω. Extend by
T(t+1) = T(t)+1. Then

    greatest frequency without caps = 1 − rot(T),                       (2)

where rot(T) is the limit of (T^j(t)−t)/j. In particular d
only changes the conversion (1). The same two slopes govern
all the rotations. The error in estimating rotation by this
quotient is at most 1/j by even §4.

To prove this, put e = 1−R+y and

    P = d y/a   for e ≤ 0,       P = y/R   for e ≥ 0,
    u = (P−e)/(R−a).

These are the two branch choices of cut in even §3. One has
0 < u < f, F(u) = a u and G(u) = a u + P = R u + e.
Indeed put v⋆ = d y₀/(1−a) < a f by dR < a. The first
branch has limiting values u₀ = (1−ω₀)v⋆/a and
G(u₀) = (1−a ω₀)v⋆/a at y₀, both below f. It runs
linearly to u = d f/a and G(u) = R d f/a < f.
On this branch G(F(u)) = a G(u) = F(G(u)).
The other high row at F(u) differs by (1−a)e ≤ 0 from
a G(u). On the second branch u runs from f/R to zero and G(u)
runs from f to one.
Here G(F(u)) uses the R row because aP ≥ d y and e ≥ 0.
Its value aR u+e equals F(G(u)). Thus D(u) = 0 on both
branches and P = G(u)−F(u). At e = 0 the whole interval
[d f/a,f/R] consists of cuts with D = 0.

Use the circle of [even §7](even.md), identifying the ends
of [F(u),G(u)]. It takes a high up to u and a low above u.
The rotation counts lows. In its increasing lift the image
at u is G(u). Immediately to the right of u the slope is a
and immediately to the left it is R. There is exactly one
other change by the two-slope argument there. Put the origin
at u and divide lengths by P. The length of the initial
a piece must be f since a f+R(1−f) = 1. The translation
at the origin is (G(u)−u)/P = ω as in (1). This proves (2).
The first branch gives the smallest zero of D at e = 0.
Away from this join the zero is unique. Indeed below the
join, at the displayed cut the outer high row uses a and
the inner high row uses R with strict choices, so D has
strictly negative slope. Above it those rows use R and
the outer low row uses R, again giving strict decrease.
At the join the two changes to strict signs occur at the
displayed ends, by substitution in D.

## 3. Two sums for the endpoints

Let x = k/n be reduced, 0 < k < n. Set p = n−k, now a
numerator, and

    θ = log R / log(R/a),     m = ⌊n θ⌋,      ξ = n θ−m,
    b = 1/(a^m R^(n−1−m)) = a^ξ R^(1−ξ),          a < b ≤ R.

For exact data one can find m without logarithms. Take the
largest integer i with a^i R^(n−i) ≥ 1. Define n slopes and
n positive lengths by

    s_i = a  for i < m,       s_m = b,       s_i = R  for i > m,
    w_{i+p} = s_i w_i,        Σ w_i = 1.                               (3)

Indices on the lengths are modulo n. Start with weight one
at zero, go around by steps p multiplying by s_i, then divide
by the sum. The product of the slopes equals one.

The answer is

    ω₋ = Σ_{i=0}^{p−1} w_i,         S = Σ_{i=0}^{n−1} 1/w_i,
    ω₊ = ω₋ + (1−a/b)(R−b)/[(R−a) S],
    Y∞⁻(x) = Y(ω₋),                  Y∞⁺(x) = Y(ω₊).                    (4)

Thus one uses (1) at each endpoint, allowing for the join.
For example a = 1/4, R = 2 and d = 1/16 at x = 2/5 give
[15/11,39/28] in y units, of width 9/308.

### Why the endpoints occur at the corners

At fixed t, T^n(t) is strictly increasing and continuous in ω.
A rotation p/n occurs exactly when T^n(t)−t−p has a zero,
by the displacement bounds of even §4 and the periodic orbit
given by such a zero. This continuous periodic difference
has its maximum and minimum at breakpoints, allowing a
constant piece or a constant function. The breakpoints can
only be preimages of 0 or f modulo one in the first n steps.
At the lower parameter endpoint the maximum is zero, and at
the upper endpoint the minimum is zero. Thus some periodic
point at each endpoint visits a corner. In the constant case
both corners are periodic. Each corner can be periodic for
at most one parameter since its nth image increases strictly.
Conversely a periodic orbit through either corner gives the
requested rotation. It suffices to compute those two parameters
and put them in order.

### The orbit through zero

Put z₀ = 0 and z_{i+1}−z_i = w_i for i = 0,…,n−1. Extend
by z_{i+n} = z_i+1. Since Σ s_i w_i = 1,

    z_m + λ w_m = f,                    λ = (R−b)/(R−a).

Thus the mean slope of F on each arc is precisely s_i,
including the mixed arc through f. The arc images have
lengths w_{i+p}, so taking T(0) = z_p gives T(z_i) = z_{i+p}.
This proves the formula for ω₋.

### The orbit through f

Construct another array z′ with z′_m = f. Use mean slopes
a on indices 0,…,m−1, R on m,…,n−2 and b on n−1, normalizing
the lengths w′ as in (3). Set z′₀ = λ w′_{n−1}. The a lengths
then end precisely at f since their total is f. The last
arc crosses the integer with fraction λ of its length after
the crossing. This construction includes m = 0 and m = n−1.
Taking ω′ = z′_p−F(z′₀) in (0,1) again maps each point to
the one p places ahead.

Write h_i = z′_i−z_i and W = ω′−ω₋. Between matching points
of the two arrays, F is linear with slope a for i ≤ m and
R otherwise. Consequently

    h_{i+p} = r_i h_i + W,       r_m = a,       r_i = s_i for i ≠ m.

Iterate from m back to m. The multiplier is a/b. The coefficient
on W is the sum of the final products of lengths zero through
n−1 in this iteration. None uses r_m, so by (3) it is w_m S.
Since h_m = λ w_m we obtain W = (1−a/b)λ/S ≥ 0. This proves
(4) including the zero-width case.

## 4. Width estimates and irrational frequencies

Writing t = a/R, the exact numerator in W is

    (1−t^ξ)(1−t^(1−ξ))/(1−t).

It is at most (1−√t)/(1+√t) and comparable to ξ(1−ξ)
with constants depending only on the slopes. By Cauchy,
S ≥ n². Thus the ω width is at most

    (1−√t) / [(1+√t)n²].                                               (5)

The y width is comparable since (1) has positive bounded
one-sided derivatives. For a lower bound let B be the range
of partial sums of log s_i along one traversal in (3),
including zero. Then S ≤ n² exp(B). More precisely S is
the sum of exp(L_i−L_j) over all ordered pairs of these
partial sums with the repeated endpoint removed. This
follows by writing the unnormalized lengths as exp(L_i).

For example if all continued fraction digits of p/n are at
most D, the width is bounded below by ξ(1−ξ) times an inverse
power of n with constants depending only on a,R,D. To see
this, divide log s_i by log(R/a). The resulting terms
are θ minus the indicator of [0,m/n) at i/n, with the single
additional subtraction ξ at i = m. For a block of length q
equal to a convergent denominator, the points of the traversal
are within 1/q of a translated q grid by the convergent bound
on p/n. The interval count differs from q m/n by a bounded
constant. The two other corrections together cost at most two.
Greedily split any prefix into such blocks. At each length
the next denominator is at most D+1 times as large, and
denominators at least double every two steps. Thus B is
O_{a,R,D}(log n), as claimed.

There is a unique ω at every irrational target rotation.
Otherwise take an interior parameter in a constant interval
and a small δ > 0 allowing perturbations by ±δ. Two points
of one orbit are within δ modulo one by pigeonholing. For
some starting point t this makes T^j(t)−t within δ of an
integer. A change of ±δ in ω changes that quantity by at
least δ in the same direction, just from the final step.
An intermediate parameter has a periodic point, impossible.

This also gives certified approximations by (4). Bracket the
irrational rotation by consecutive fractions of order N
in the Farey sequence, using the inner edges of their
parameter intervals. The remaining ω uncertainty is at most
2/N. If it were larger, at the midpoint use N+1 orbit points
to get a distance ≤ 1/N modulo one. The same perturbation
would give a periodic point of period at most N strictly
inside, a contradiction. For rotations zero and one use ω₀ and one.
The cap version is in [clip §4](clip.md).

## 5. Replay

    python3 -BS width07.py

The two sums use rational arithmetic in the examples. The
replay checks both corner orbits directly, then compares
with the earlier cyclic solver and inverse lift including
examples where the cap matters. See [clip](clip.md) for the
tests and [approach](approach.md) for the behavior on either
side of a plateau.
