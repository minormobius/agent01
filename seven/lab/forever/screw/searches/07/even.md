# Seven 07 · Even spacing survives the expanding comparison

31 December 2026 · Draft for independent review · [Replay](even07.py) · [Near full frequency](dense.md)

The same placement of large clearances works on the entire
active arc, including the thin interval where moving a high
step earlier can either help or hurt. The key is to choose the
state just after each high in a single interval. In suitable
coordinates a low step subtracts one, and each state in that
interval gives the cheapest high among all its integer translates.
Section 7 also determines which rational frequencies remain
optimal over a whole interval of requested clearances.

## 1. Result

Use the shut hinge, zero initial rate at D, optimal displacement
steps Q₀ and local hypotheses of [profile07 §1](profile07.md).
Write p for h times the distance divided by (1−Q₀²)s². As in
[schedule §1](schedule.md), require liminf p ≥ l, with 0 ≤ l ≤ b,
the best mean. For a frequency x in (0,1], maximize the liminf
on a designated subsequence of upper density at least x.
Write H(x) for that maximum.

**Even spacing theorem.** The maximum is attained by targeting
H(x) on precisely the designated steps

    n_j = ⌊j/x⌋,              j = 0,1,2,…                              (1)

and l elsewhere, up to errors tending to zero. The same motion
can have Lipschitz first derivative. For x rational only one
period needs testing. This covers Base and A with any proper
subset of D. No restriction to periodic competitors is needed.

[Schedule §§2–3](schedule.md) give the result for at most unit
slopes. Here take ρ₂ > 1. Section 4 below gives the greatest
frequency for a specified height by iterating one continuous
function. Section 6 gives a quadratic cost test for a rational
frequency at a trial height. The old one-sided exchange in
schedule (3) need not hold here.

## 2. Two maps and a cap

Use the notation of [slowpeaks §1](slowpeaks.md) and
κ = c₄ ε/μ. For l = b, slowpeaks §4 gives H(x) = b. Also
H(1) = b by the mean bound. The constant mean works for any
floor, and smaller targets pass by monotonicity. Take l < b
and a trial H > b for the rest of the proof.

We have

    S₁(b) = S₂(b) = t_b < B(b).

Indeed t_b = u_b by slowpeaks §4. At t = B(b) the second row
of Φ_b strictly exceeds the first. Subtracting gives

    (1−q)(m₂−m₁) [F−Db−C(J−Lb)/j−c₄ ε t] > 0

in the notation of [profile07 (2)–(4)](profile07.md), since
C > 0, F−Db = c₄ ε B(b), m₂ < m₁ and J > Lb. Thus B(b)
cannot be t_b, where the first row already equals t_b.

Use the following normalization, with F and G now denoting maps.

    Δ = S₂(l)−t_l > 0,       v = (t−t_l)/Δ,
    a = ρ₁,    R = ρ₂,       d = d₁/d₂,         y = d₂(H−l)/Δ,
    K = κ d₂,                M = (B(l)−t_l)/Δ.

Here 0 < a < 1 < R and 0 < d < 1. Reading steps from right
to left, the low and high requirements on an input v are

    low     output ≥ F(v) = max(a v, R v + 1−R),         v ≤ M,
    high    output ≥ G(v) = max(a v + d y, R v + 1−R+y), v ≤ M−y/K.    (2)

At H = b the two high rows fix the same point v₀, so

    y₀ = (R−1)(1−a)/(1−a+d(R−1)),    v₀ = d y₀/(1−a) < M−y₀/K.

For y > y₀ the map G is everywhere strictly above the identity.
F maps [0,1] increasingly onto itself and is strictly below the
identity inside. The proof will use just these normalized data.

For the upper bound we can work with a two-sided word passing
every finite test exactly and with forward density at least x.
Indeed if a stack achieves the trial, threshold its designated
indices as in schedule §3. At every fixed order the walk is
eventually in the graph of schedule §5, so each maximum cycle
mean is at least x. Rotate a maximizing cycle as there and
take a diagonal limit of its two-sided repetitions as the order
grows. All forward prefixes have density at least x and every
finite block passes. This argument needs only upper density in
the original problem.

Such a word has states in [0,1] satisfying (2). In the original
coordinate take the increasing limit of the finite continuations
starting at t_* of profile07. Monotonicity and the floor give
at least t_l. The step immediately to the left bounds this
limit by B(l). If it exceeded S₂(l), iterating just the second
low row toward the left would exceed B(l) eventually. Conversely
states satisfying (2) in [0,1] bound every finite test from
above since t_l ≥ t_*. Thus finite blocks of these words can
also be used for the construction by profile07.

## 3. Putting all high inputs in one interval

Put E = min(1,M). Every high input lies between zero and

    c = min(M−y/K, G⁻¹(E)),

where the increasing piecewise affine G is extended to the line.
If c ≤ 0 no positive frequency works. In fact each high with a
later high has positive input. We henceforth take c > 0, so
0 < G(0) < 1. Set T = G⁻¹(1) < 1. An input T gives output
at least one, making any earlier high impossible. Thus after
discarding at most the first high, inputs belong to (0,T)
and are ≤ c.

Consider the difference

    D(v) = G(F(v)) − F(G(v)),                0 ≤ v ≤ T.

It starts positive and ends negative. It changes sign just
once, allowing a zero interval. To see this put
v_f = (R−1)/(R−a), the corner of F. For v ≤ v_f, G(F(v))
is the maximum of lines of slopes a² and aR. It strictly
beats the a² line of F(G(v)) since d y > a d y. Every
remaining line of F(G(v)) has slope at least aR, so once
one catches up it stays at least as large. For v ≥ v_f,
G(v) uses its R row and G(v) > v, so F(G(v)) has slope R².
This is the largest possible slope of G(F(v)). The endpoint
signs follow from F(G(0)) < G(0) and G(F(T)) < 1.

Choose a zero and let u be the smaller of it and c. Then
0 < u < T. Let X be any increasing homeomorphism from the
line to (0,1) with

    X(0) = u,        X(z−1) = F(X(z)).

For example interpolate linearly on [−1,0] and extend by
F and its inverse. The iterates approach the two endpoints.
Write g(z) = X⁻¹(G(X(z))) on the allowed inputs. A low
subtracts one and a high requires at least g(z) > z.

Define the increasing lift

    m(z) = g(z−i) + i,                i = ⌈z⌉.                         (3)

Here z−i belongs to (−1,0], so its input lies in (F(u),u].
Crucially, m(z) ≤ g(z) at **every** allowed z. For z ≤ 0
the sign of D gives g(z−1) ≥ g(z)−1. For z > 0 in the domain
the reverse inequality holds, since then u was a zero.
Repeated unit shifts toward (−1,0] prove the assertion.

Within each cell m is strictly increasing and continuous.
At zero its right limit is g(−1)+1 ≥ g(0), and the endpoint
belongs to the left cell. Thus m is strictly increasing and
left continuous, with m(z+1) = m(z)+1. A jump can come from
the cap. Define

    N(w) = max { z : m(z) ≤ w }.                                      (4)

This is continuous, nondecreasing and commutes with integer
translation. Indeed the set ends at a finite included point
by left continuity and translation, and strict increase of m
rules out jumps of N. Across a gap in the image it is constant.
In particular m(z) ≤ w exactly when z ≤ N(w), including at
the cap. Also N(w) < w.

## 4. Greatest frequency

For a continuous nondecreasing lift L commuting with unit
translation let rot(L) be the limit of (Lⁿ(w)−w)/n. It is
independent of w and

    |Lⁿ(w)−w−n rot(L)| ≤ 1.

Indeed at each n the maximum and minimum displacements differ
by at most one by monotonicity and translation. The maxima
are subadditive and the minima superadditive. Their normalized
limits agree and bound the limit from either side. This also
gives continuity of rot in the uniform norm by first choosing
a fixed large n. For (4) put D₀ = −rot(N) > 0, using compactness
over a period for the strict sign.

**The greatest upper density at H is 1/(1+D₀).** In particular
n iterations from a single input bound D₀ to error at most 1/n.

For necessity label successive high inputs in forward time
by X(z_j) and let k_j be the number of lows before the next
high. By (2) and (3),

    z_j + k_j ≥ g(z_{j+1}) ≥ m(z_{j+1}),
    z_{j+1} ≤ N(z_j) + k_j.

Consequently z_n ≤ Nⁿ(z₀)+Σ_{j<n} k_j. Even if these inputs
approach zero, z_n+k_n ≥ X⁻¹(G(0)). Hence the lower limit
of the mean number of intervening lows is at least D₀. This
bounds the upper density as claimed.

## 5. Attainment at every smaller or equal frequency

Let D = (1−x)/x ≥ D₀. First take D = p/q in lowest terms
with p,q positive integers local to this section. Choose s ≥ 0
so L = N−s has rotation −D. This uses continuity and the
identity rot(N−i) = rot(N)−i for integers i. There exists w₀
with L^q(w₀) = w₀−p, since the extreme q-step displacements
bracket −p. Iterate w_{j+1} = L(w_j) and put

    e_j = ⌈w_j⌉,       z_j = w_j−e_j,      k_j = e_j−e_{j+1} ≥ 0.

These z and k are periodic. Now z_{j+1} ≤ N(z_j)+k_j,
so g(z_{j+1}) = m(z_{j+1}) ≤ z_j+k_j by (4). This gives
a feasible cycle. From input X(z_{j+1}) take the high map
and k_j lows, allowing extra output on the last operation
to reach X(z_j). The intermediate states are at most E since
G(X(z_{j+1})) ≤ E and F decreases the state. All high inputs
are at most u. This also covers k_j = 0.

For each n the counts e_j−e_{j+n} differ by at most one as
j varies. In fact z_j lies in a single unit cell and
e_{j+n}−e_j = ⌈Lⁿ(z_j)⌉. Their average as counts of lows
is nD, so the counts are the floor or ceiling of nD.
Rotate the cycle just after a maximum of the partial sums
of k_j−D over a period. Every prefix now has at most nD lows
in n intervals and thus exactly ⌊nD⌋. Starting at a high,
the high positions are n+⌊nD⌋ as required in (1).

For any irrational D use rationals decreasing to it. Every
fixed prefix of (1) is eventually unchanged, and therefore
passes all its finite block tests. Profile07 realizes the
word, proving the density formula including equality. Finally
the feasible heights for (1) form a closed bounded set by
the finite tests. The constant target b is feasible. Thus
maximizing the height proves §1.

### Strict change of the best height

For every 0 < x < 1 we have H(x) > b. In fact at H = b
take v just above v₀ with F(v) < v₀ and v < M−y₀/K.
One low followed by any fixed number of highs ends strictly
below v₀ in the direction of application, since G fixes v₀
and is strictly increasing. All caps have room. For this
fixed period we can therefore raise H a little and repeat.
These frequencies approach one.

The greatest frequency is continuous in the trial height
where H > b and c > 0. To see this, along any converging
sequence of such trials with limit in this region, pass to
a subsequence on which the chosen zeros of §3 converge.
The endpoint signs ensure an interior limiting zero, so u
converges to a valid choice. Use linear interpolation for X.
The two values L = g(−1), P = g(0) vary continuously along
this subsequence. On [L,L+1] the map N equals the inverse
of g restricted to [−1,0] up through P and is zero thereafter.
This follows immediately from (3)–(4). These inverse pieces
converge uniformly after aligning the left endpoints. Indeed
X and its inverse converge on compact subintervals of their
domains by the construction with F, and the clipped inverse
is continuous at P. Translation extends the convergence to
the whole line. Section 4 gives continuity of the rotation,
and its density formula is independent of the chosen zero.
This proves continuity without making a continuous selection
of zeros.

At H(x) for 0 < x < 1, c must be positive. If the greatest
frequency there exceeded x, we could increase the height a
little, a contradiction. Thus the greatest frequency at H(x)
is exactly x and H(x) is strictly decreasing. A constant
frequency over a height interval would correspond to a jump
in H(x).

## 6. Rational test and independent finite checks

For frequency k/n use the period (1) of length n. In (2) let
t in [0,1] be the input to the last step. Apply the maps in
reverse, checking each input cap, and require the final output
to be ≤ t. These conditions suffice by repetition with slack
on the final operation. They are necessary by taking the
increasing limit from the floor on the periodic word, which
is periodic itself. Equivalently use the same word centered
arbitrarily far out to get every finite test.

After i steps the state is the maximum of affine functions
of t with slopes a^(i−j) R^j for 0 ≤ j ≤ i. At a given y
keep only the largest intercept for each slope. The input caps
and final inequality are linear bounds on t, giving a test
using O(n²) arithmetic operations and O(n) working storage
by keeping just the two extreme bounds and the current lines.

[even07.py](even07.py) also computes the exact maximum y on
rational examples. Start at y = R, an upper bound from G(0).
Track a witness line for each retained intercept as an affine
function of y. Each inequality T t + E y ≤ C thus obtained
remains necessary at every y, with E ≥ 0. If infeasible,
either T = 0 gives a smaller upper bound directly or the
largest lower bound exceeds the smallest upper bound on t.
Intersect those two lines to reduce y. This strictly decreases
the trial among finitely many candidates, since even the
unpruned list is finite. The quadratic cost above is per trial.

    python3 -BS even07.py

The replay checks every nonempty choice of highs through
length ten, 2,036 words per example or 251 up to rotation.
It verifies optimality at every count and checks the unpruned
solve through length seven. At the optimum for each count
strictly between zero and the period, it independently builds
(4) by intersecting lines of the two compositions in §3 and
checks the rotation bound of §4 through 24 iterations with
D₀ = (n−k)/k. These are independent tests of
(2), with rational data chosen to exercise both caps and
different slopes. They do not approximate the geometry.

| a | R | d | M | K |
| --- | --- | --- | --- | --- |
| 1/4 | 2 | 1/16 | 3 | 2 |
| 1/4 | 2 | 1/16 | 11/20 | 2 |
| 1/100 | 2 | 53/20000 | 503/1000 | 199427/100000 |
| 2/3 | 7/6 | 4/5 | 4/3 | 1 |

At two in five, the first example gives y = 39/28 for 10100
and 17/14 for 11000. With the second cap these become 17/16
and 469/480. [Dense schedules](dense.md) gives the rates at
which the optimal height approaches its two endpoint values.

## 7. Which rational frequencies have plateaus?

Take x = k/n in lowest terms with 0 < k < n. A plateau means
that the greatest frequency is exactly x on a nondegenerate
interval of trial heights. Its top must be H(x). Put

    θ = log R / log(R/a).

For the geometric data with R > 1 the following is an exact
criterion. Evaluate u and D from §3 at H(x).

**There is a plateau unless both conditions hold**

    D(u) = 0,                   n θ is an integer.                      (5)

When both hold, only the single height H(x) gives that
greatest frequency. Thus for irrational θ every interior
rational frequency has a plateau. At the higher floors in
[dense §6](dense.md), D(u) = 0 automatically because the
input cap is redundant. For example when θ = 1/3 at those
floors, the reduced denominators divisible by three are
exactly the ones without plateaus.

### The return test

Write p = n−k. At H(x) the lift of §4 has rotation −p/k.
We claim absence of a plateau is equivalent to

    N^k(w) = w−p               for every w.                            (6)

For comparing lifts across heights use one fixed coordinate X
with X(z−1) = F(X(z)). In this coordinate m is the minimum
of g(z−i)+i over all allowed integer translates, by §3.
Indeed a change from one such coordinate to another conjugates
the lifts by an increasing homeomorphism commuting with unit
translation. It preserves the minimum over translates as well
as (4). With this convention N varies continuously in height
in the uniform norm. The subsequence proof in §5 applies,
since the conjugacies for its converging subsequence and their
inverses converge uniformly on a period, and the minimum in
the fixed coordinate is independent of the chosen zero.

At every slightly larger height, rotation is strictly less
than −p/k. Thus N^k(w) < w−p everywhere there, since one
opposite weak inequality could be iterated, contradicting
the rotation. At H(x) we have the weak upper inequality by
continuity. In the absence of a plateau the smaller heights
nearby have strictly larger rotation, giving the other weak
inequality in the limit. Conversely (6) makes N a homeomorphism.
Decreasing the height strictly decreases m by a uniform positive
amount. Use the same minimizing representatives as before,
which stay allowed, and strict change of G on their compact
cell. Hence the new N dominates the old N evaluated a fixed
positive distance to the right. Its kth iterate is strictly
above w−p everywhere, with uniform margin by periodicity.
Its rotation is strictly greater, proving the claim.

If D(u) > 0, m has a jump and N has a constant interval.
So (6) is impossible. Suppose D(u) = 0. Now m and N are
mutually inverse homeomorphisms.

### A circle with two slopes

Identify the endpoints of the interval [F(u),G(u)] of length
P = G(u)−F(u). Move by G on (F(u),u] and by F on (u,G(u)].
This is an increasing circle homeomorphism. A lift uses G
on the first interval and F+P on the second. It is continuous
at u and matches at the ends because G(F(u)) = F(G(u)).
The lift commutes with translation by P. Measure its rotation
in turns, dividing displacements by P.

The first return to (F(u),u] is exactly m modulo one in the
coordinate of §3. After the high at X(z) with −1 < z ≤ 0,
apply ⌈g(z)⌉ lows to return. Each low adds P in the lift.
Over j highs their total count differs from m^j(z)−z by
at most one. Hence the rotation in turns is p/n, since m
has rotation p/k by inversion. Moreover (6) is equivalent
to the nth iterate of the circle map being the identity.
Indeed (6) makes the first k returns take n steps and come
back exactly. Every point visits the high section since F
decreases toward zero. Conversely if the nth iterate is
the identity, every n steps make p full turns, hence use p
lows and k highs, proving (6).

We need just one further strict inequality for the geometry,

    d R < a.                                                          (7)

To verify it, in the notation of profile07 compute

    d R / a = M₁(Cγ−G c₄) / [a₁(CE−GD)].

This extends continuously to C = 0. The expanding interval
shrinks to the first switch in slowpeaks §3. On the same
limiting root box as profile07.narrow for C, even07.py
encloses the quotient strictly between .5351788920 and
.5351788922. This proves (7) for sufficiently small δ.
The preceding spacing and rotation results do not require
(7).

The circle has just **two** changes of slope, one from a to
R and one back. To see this let v_g be the intersection of
the two high lines on the whole real line. At y = y₀ it is
v₀, and (7) gives v₀ < a v_f by substitution. As y increases,
both v_g and G(v_g) decrease, the latter with derivative
(dR−a)/(R−a). In particular G uses its R row at a v_f.
Thus D(v_f) = −(R−1)y < 0 by substitution in the same
difference extended to the line. We have u < v_f. Also
u > v_g, since otherwise both high applications in D(u)
use their a rows and G(u) ≤ G(v_g) < v_f, giving D(u) > 0.

If F(u) < v_g the high interval has a corner and
F(G(u)) = G(F(u)) < G(v_g) < a v_f. Thus G(u) < v_f
and the entire low interval has slope a. Otherwise the high
interval has slope R throughout and the low interval begins
with slope a, with at most one change back to R. This counts
the identified endpoint as a possible change. It proves
the assertion in all cases.

### Counting slopes on a period

There is a period n orbit by the extremal displacement argument
of §5, using the reduced rotation p/n. If the nth iterate is
the identity, differentiate at a point missing the corners
for n steps. Its slope a^i R^(n−i) equals one. Thus i = n θ.

Conversely let n θ be integral. Cut the circle at the n orbit
points. The images of any one open arc between consecutive
points visit the n open arcs once each in n steps. Therefore
inside the starting arc the derivative of the nth iterate can
have at most one upward change by R/a and one downward change
by a/R. Each comes from visiting the corresponding corner.
Coincident changes cancel, and corners at orbit points make
no interior change. So the slopes on this arc are a single
value or two adjacent values in the list a^i R^(n−i).
Their length-weighted average is one, since the arc maps onto
itself with endpoints fixed. One belongs to the list, so two
adjacent entries cannot straddle it strictly. The derivative
must equal one throughout each linear piece. This fixes every
arc pointwise and proves (5).

For the first three rational examples in §6 the replay also
checks the return test at twelve equally spaced arguments at
every reduced interior frequency through denominator ten.
It tests equality at all twelve in the predicted identity
cases and finds a strict witness in every other case. The
proof above supplies the conclusion between samples.
