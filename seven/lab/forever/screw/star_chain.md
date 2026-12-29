# An integer certificate for the ordinary seven-ray chain

29 December 2026 · Proof draft for independent audit

[Rule and assumptions](star.md#1-exact-rule-and-domain) · [Fold convention](ordinary_angles.md) ·
[Verifier](star_chain.cpp) · [Run](star_chain.py) · [Round four](star_sprint.md)

## Result and scope

The test below accepts any closed height box in [−1,1]⁷ with endpoints
in units of 10⁻¹², including poles and closed hinges. A successful test
proves that every admissible ordinary star in it has ΣF above the
specified threshold. It may also return **OPEN**. Its finite search
limits affect which boxes it can prove.

This is an independent implementation of the mathematical exclusion
strategy in [Claude's corner_box.cpp](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/corner_box.cpp).
It uses the same signed folds, one free coordinate per face, speed
ranges, coupled polar folds and a minimum over closed walks. It replaces
the padded floating-point filters and omits several accelerations.
It does **not** validate the numerical decisions of the archived runs.
A proof of the global inequality still requires coverage of every
earlier discard, or a fresh cover starting from the initial grid.

The first application proves B > .0010079 on **all 554** boxes
outside [the earlier domains](star_sprint.md). The new replay visits
816,419 chain nodes, maximum depth 48.
The other application, in §6, rules out four archived scores as upper
examples. These two applications are independent.

## 1. Height geometry

All operations in the geometry use the outward integer arithmetic of
[star.cpp](star.cpp) and [wheel_interval.h](wheel_interval.h). Write
a,b for heights of adjacent rays, h = √3/2, u = b−a/2,
J² = 3/4−a²−b²+ab, w = 1/2−ab. Trimming by

    a/2 − h√(1−a²) ≤ b ≤ a/2 + h√(1−a²)

preserves every legal point. The upper endpoint function has its
maximum at 1/2, and the lower one follows by reflection.

For nonpolar rays use φ = atan2(J,w), T = atan2(u,J). For extrema
extend outside the legal ellipse by taking J=0 there. This clamps
the cosine of φ and sine of T to [−1,1]. The extrema of φ are
enclosed by the four corners and the edge points a=2b or b=2a.
Indeed its partial derivatives inside the ellipse have signs of
b−a/2 and a−b/2. The only interior critical point is the saddle at
the origin. Equivalently optimize the unclipped cosine first.
For T the unclipped sine increases in b. In a its derivative has
the sign of ab−1/2. The checker includes both edge endpoints and
the stationary points a=1/(2b) whenever applicable. All inverse
tangents use a ratio in [0,1], rounded outward by integer division.
If an argument pair can be zero or a ray can be polar, use the full
appropriate interval there.

Use Σφ=2π to restrict each φ and each adjacent pair by subtraction
of the other intervals. The individual bound sharpens J via

    J = √((1−a²)(1−b²)) sin φ ≤ √((1−a²)(1−b²)) φ,
    J ≥ w φ when w > 0.

The second inequality uses tan φ ≥ φ. Recompute the two inclinations
at a nonpolar ray with these J intervals and intersect with their
previous bounds. Their sum is the fold θ.

For a positive steep ray put q=b+1/2 and H=3(1+a)/4−uq. When H>0,

    φ − T = π/2 + e,       e = −atan2(qJ,H).

Indeed (w+iJ)(J−iu) = (1−a)(qJ+iH). At the north pole b=1/2
and e=0. The same formula then follows from the allocation of the
polar jump in [ordinary angles §4](ordinary_angles.md#4-matching-the-signed-folds).
Reflection changes the signs of the inclinations. Thus the two face
longitudes at a selected ray add to π + e₁ + e₂ + sign(a)θ.
Use this once for each eligible ray. Also choose any collection
whose pairs of faces are disjoint. Subtract from 2π the unused
longitudes and all selected π+e₁+e₂ to constrain the sum of their
signed folds. Intersect each term with the residual after subtracting
the others. Bisection of one of those folds keeps both closed halves.
Height cuts inside that branch must retain the inherited fold bounds.

## 2. One velocity coordinate per face

Use X,Y for the projections toward the next and preceding rays as
in [star §2](star.md#2-the-useful-part-of-the-velocity-chain). Each face
has Xᵢ+Yᵢ₊₁=(tᵢ+tᵢ₊₁)/√3. Store the projection at either endpoint.
The other one lies in the interval sum constraint minus the stored cell.
All real values are covered. The two end cells are half-lines, with an
explicit infinity marker in the interval operations.

Let p²=g²−t², c=cos θ, s=|sin θ|. For p>0 write X=p cos α,
Y=p cos β with α,β in [0,π]. The neighbor reads the same signed
fold, hence α+β=π−θ. This is where the coherent choice at a shut
edge matters. Consequently

    X+cY = p sin β sin θ,          Y+cX = p sin α sin θ,
    p² = X² + (Y+cX)²/s² = Y² + (X+cY)²/s²     if s>0.

At p=0 both projections vanish. Enforce the signs whenever the
interval for θ is one-sided. When c<0, both projections also have
the sign of θ or are zero, and each magnitude is ≥ −c p. This follows
from the sum of the two angles, also at |θ|=π. At θ=0 only the
compatible projections are required, with no upper bound from division
by zero.

For each norm formula square the least and greatest possible
magnitudes. Use the opposite extrema of s in the denominators.
A zero lower denominator gives no upper bound. If s can vanish the
lower quotient is still safe, since the numerator then contains zero
at a feasible singular point. Take the larger lower and smaller upper
estimates, then add the squared height to bound g². For projections
exceeding the chosen switch (10 or 500) in guaranteed magnitude use
the simpler bounds

    max(|X|,|Y|) ≤ g ≤ 1 + (|X|+|Y|)/s,

omitting the upper estimate if necessary. These follow by expansion
of the norm identity. Work in reciprocal speeds on this branch.

The code rounds projections, s and c out to millionths. The limit
1000 on intermediate lengths only decreases lower estimates.
Any upper estimate reaching that cap is discarded. An upper endpoint
of infinity always includes reciprocal speed zero. The integer square
root is bracketed by squaring both candidate integers, including after
the floating-point initial guess.

## 3. A price table with a proof of its interpolation errors

Use a, r, D, P, R, K and F from [the rule](star.md#1-exact-rule-and-domain),
so a now denotes |t|/min(g,1). Set d=r^(1/4) in [0,1]. We bound
each of K and dK separately on the slow branch, and only K on the
fast branch. A minimum of endpoint lower bounds is valid for both
functions. D stays fixed during each interpolation. Taking the worst
D independently at each endpoint can only decrease the result.
Rounding the D interval outward to multiples of .0001 preserves
|D|≤3.142.

The table uses a=j/256, d=k/1024. Direct interval evaluations at
D=0 and 1 on the fast branch enclose 1−P and R by subtraction.
The slow intercept is 2−(1−P). Every node includes all signs allowed
by the height interval. The d=0 slow row also covers rest, since
min(K,0)≤0. A positive speed always uses the actual sign of a
nonzero height. At fixed d the lookup evaluates the two interpolated
endpoints of the a interval and all intervening knots. Endpoints
are rounded outward to a grid of step 1/(256·65536).

[A rational check](star_bounds.py) verifies the following upper bounds on interpolation error, in units of 10⁻⁶.
For a twice differentiable function use the chord error
sup|f″|·width²/8. This is applied to the individual smooth functions
before taking minima.

* **In a, 120 units suffice.** The second derivative excluding
  the a^(19/12) term is bounded by
  .8584 + 3.142(.1436·12 + .052·6 + 3.2054/π) < 11.
  Above 1/256 add at most 3.142·1.0686·p(p−1)·256^(2−p),
  where p=19/12. On the first segment the power's unscaled chord
  gap on [0,1] is p^(−1/(p−1))(1−1/p) < .18. Rescale by
  256^(−p) < .000154 and multiply by 3.142·1.0686.
  The smooth and power contributions together are below .000120.
* **In d at fixed a, 90 units suffice.** The power terms in R are
  proportional to d^(19/6) and d⁸. For L(dⁿ)=(dⁿ−1)/(dⁿ+1)
  the absolute first and second derivatives are at most 2n and
  n(n+1) for n≥4. For n=2 use 4 and 12. The second estimate
  follows by differentiating twice and using
  (1+dⁿ)² ≥ 2d^(n−2) for n≥4. For S(dⁿ)=2dⁿ/(1+d^(2n))
  use 2n and 2n(n+1) for n=4, and 2 and 12 for n=1.
  For example the n=4 bounds follow by differentiating
  sech(n log d), whose first two log derivatives are bounded by
  nS and n²S. Substitution in the rule gives |K′| < 70 and
  |K″| < 500, hence |(dK)″| < 640. The chord error is below
  90 millionths. The rectangle test subtracts 220 units for both
  interpolations together.

For a slow cell with |t| bounded below by 1/12 (rounded down) and
k≥500, sharpen the test by following fixed u=|t| instead of fixed a.
Then a=u/d⁴ and w=u/d². With A=d∂/∂d, direct substitution gives

    |K| < 11,       |AK| < 58,       |A²K| < 570.

For reproducibility, for each term b·aʲ·L(dⁿ) use |b| times
1, 4j+n/2, (4j)²+4jn+n²/2, respectively. For aʲS(dⁿ) use
1, 4j+n, (4j+n)². A pure power with exponent h contributes
multipliers 1, |h| and h². Use h=−19/6 and −8 on the w terms.
Thus |A²f−Af| < 800 for f=K or dK. As d≥k/1024 the speed
chord costs at most 100/k² in real units.

At each speed endpoint use the interval of a given by u/d⁴
clipped at 1. If a trajectory begins inside the cell, it starts at
d=u^(1/4), a=1. Bound this point on the diagonal a=1 using both
speed endpoints, including the extra upper-end lookup when the
upper height falls inside the speed cell. This diagonal needs only
the fixed-a speed error, since a=1 is a knot. Hence each endpoint
costs at most max(90,120) units including these new starting points.
The code subtracts 130 + floor(120000000/k²) units. The procedure
covers every u even when a trajectory touches just one endpoint.

Finally the 1024 slow cells and 1024 reversed fast cells form a
range-minimum tree. Use integer lower endpoints floor(10¹²d⁴) and
upper endpoints one larger for the binary searches. Include every
bin intersecting the permitted speed interval. At speed 1 either
formula agrees. Integer score sums cannot reach the sentinel 200
on a feasible walk. The checker bounds each finite knot value by
13 in absolute value before the optional [polar correction](star_tilt.md).
The [general correction](star_charge.md) allows coefficients
of magnitude up to 1, adding at most 3.142 plus a rounding unit
in magnitude at each knot.
Including interpolation reserves each term has magnitude below
17 and a walk has at most seven terms. For modes 11 to 13
the [scaled correction](star_factor.md#2-integer-implementation)
raises this bound to 19 per term.
See [the curvature certificate](star_curve.md) for mode 5, which
uses 512 speed intervals on each branch.

## 4. Excluding an entire closed walk

A star choosing one cell per face gives a closed walk through seven
layers. Each transition has the lower cost from §§2–3 or is impossible.
Choose the smallest layer, fix one starting cell, and propagate minimal
sums forward. Repeat for **every** start. For each start with a chance
to meet the threshold, propagate backward from that same endpoint.
At every intermediate cell the sum of the two minima is a lower
bound for any walk through it with this start.

If a counterexample exists, all seven of its cells survive this test.
Splitting the survivors keeps that invariant. In particular, a value
computed after pruning is used **only** to decide the fixed threshold.
If the chain test cannot decide, the outer recursion covers both
parts of a height or signed-fold cut. All empty-box returns use §1.
A budget or depth failure returns OPEN. The initial grid is unnecessary
when checking an individual box. Neither its ordering nor any
floating-point result enters the proof.

## 5. Reproduction

From this directory run

    python3 -BS star_chain.py

This checks §6 and all 554 chain cases using the bundled snapshots.
For the whole round-four result, including the other 1,328, run

    python3 -BS star_chain.py --all

The optional flags `--archive PATH` and `--source PATH/TO/corner_check.txt`
compare the inputs with the pinned exports. Use `--group 526`,
`--group 23` or `--group 5` to repeat one group. The zero-based indices
in `MORE` and `WIDE` refer to the 554 in original report order after
the domain tests. Their only role is to assign computational budgets.
Every box has the same threshold 4.764940 on ΣF. The size limit
is applied to the next subdivision of the velocity cells. The switch
is the lower bound on a projected magnitude above which the simpler
reciprocal-speed estimate of §2 is used.

| Group | Node budget per box | Cell limit | Passes | Switch | Visits | Max depth |
|---|---:|---:|---:|---:|---:|---:|
| First 526 | 3,800 | 56 | 15 | 10 | 56,765 | 37 |
| 23 with two high rays | 1,500,000 | 56 | 15 | 10 | 356,867 | 30 |
| 3 right folds and 2 polar cases | 1,500,000 | 56 | 15 | 500 | 402,787 | 48 |

All five in the last row use the same projected-norm formula farther
into the speed tail. This retains an upper bound on the speed when
one projection is large. At an unbounded endpoint the reciprocal
interval still reaches zero. In particular, changing the switch
introduces no upper speed hypothesis. The polar cases 286 and 298
took 259,289 and 142,750 visits. The last paired case, 512, took
69,989, exceeding the first trial budget of 65,000.

## 6. Four invalid upper examples in the historical sanity check

[The four lines](star_samples.txt) are copied in order from
[corner_check.txt](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/sheets/corner_check.txt).
The first number on each line was used as an achievable score.
For each line center the heights on their nearest 10⁻¹² grid points
and take the indicated closed radius on every axis. Run
`python3 -BS star_chain.py --samples`.

| File line (1-based) | Archived B | Radius | Proved B exceeds archived B by |
|---:|---:|---:|---:|
| 213 | 1.949696712705 | 5·10⁻⁹ | .010 |
| 215 | 1.936896201162 | 5·10⁻¹¹ | .001 |
| 222 | 2.345258900509 | 5·10⁻⁹ | .001 |
| 527 | 2.379806563607 | 5·10⁻⁹ | .020 |

The threshold for ΣF is the archived score rounded up to a millionth,
plus 4.763933 and the stated gap. Each proof covers every compatible
velocity at those heights.

I reproduced all four archived numbers with
[corner_true.cpp](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/corner_true.cpp)
at grid 80, using the listed heights and the ordinary fold formulas.
In the branch |t|<10⁻⁶, |X|,|Y|<10⁻⁷, that search replaces the actual
height and speed with a freely signed ratio at speed 10⁻³⁰. Its
verbose markers encode the chosen ratio as −2 minus the marker.
For instance, line 527 has t₂≈−1.088·10⁻⁷ and marker −3, a ratio
of +1. That choice is impossible at any positive speed. The other
three lines have the same sign conflict.

This concerns the **upper examples** used to test the numerical code.
The exclusion program uses a different lower-bound computation.
A test against an artificially low target can reject a correct lower
bound. These four failures alone imply no unsound discard and no
counterexample to the desired ordinary inequality.

## 7. Longitude cuts and recovering heights from folds

The [round-three replay](star_r03.py) also uses two refinements.
The optional fifth argument to the executable selects the mode after
the node budget, cell limit, pass count and projection switch.
The default 0 gives the earlier check. Modes 1 and 2 both use the
following changes. These only bound the same seven-ray problem.
They leave the price proof of §3 unchanged.

### 7.1 Cutting a face longitude

Retain seven intervals for φ, initially [0,π]. At each node
intersect with the new geometric bounds and apply the sum rule.
On a nearly vertical face a small change in height can change
the inclination rapidly. Here it helps to cut φ itself. Both closed
halves must pass. All descendant boxes retain the restrictions on
longitudes as well as on folds. The heuristic considers these cuts
for intervals of width at least .0001 with upper end at most .6.

For example, take box 829 in the full round-three list. Without
the new tests, the 30,000-node run did not settle it. With the
improved geometry and speed tests but no longitude cuts the same
budget also ran out. The new mode 1 takes 1,304 visits. Mode 2
takes 1,244. All four runs use 56 cells, 15 passes and switch 500.

In either mode compute the extrema of J² from §1 on the entire
height rectangle. The quadratic is concave. Test the origin when
present, all four corners and the stationary point on each side
when present. Doubling both coordinates makes those last evaluations
exact at scale 4·10²⁴. The interval for J² is also intersected with

    (1−a²)(1−b²)(1−cos² φ).

This is still zero at a pole, regardless of how the jump was allocated.
Given a and J, the two possible heights of the other endpoint satisfy

    b = a/2 ± √(3(1−a²)/4 − J²).

Intersect each branch with the previous b interval and take the hull
of the nonempty ones. Do this in both directions along each face.
If the radicand is strictly negative throughout, there is no point
to keep. If the interval touches zero keep the zero endpoint.

### 7.2 Sharpening the polar residual

On the branch of §1 with a positive and H bounded below by 1/32,
write e = φ−T−π/2. Inside the legal ellipse direct differentiation
gives

    ∂e/∂a = (b+1/2)/((1+a)J),
    ∂e/∂b = (b²−b/2+a−1)/((1−b²)J).

The extension by zero at J=0 and outside the ellipse is continuous,
as seen from −atan2((b+1/2)J,H). For fixed b the extrema on each
legal a segment occur at its ends. Thus only the two a sides
and a possible zero are needed. On a side take the two b endpoints
and both roots b=1/4 ± √(17/16−a) if in range. If the rectangle
crosses the ellipse, some corner is outside or on it by concavity,
and its clamped evaluation includes zero. The code also includes
zero directly when J can vanish or b can equal −1/2. If a local
evaluation does not certify the denominator test, it contributes
the entire old enclosure. Finally intersect this bound with the
old one using the actual restricted range of J.

### 7.3 Extra transverse-speed bounds

At a ray use X,Y,p,c and the angles α,β from §2. Write A=X+Y
and C=X−Y, with c=cos θ. Since α+β=π−θ and both angles
are in [0,π], the difference satisfies |α−β|≤π−|θ|. Thus

    A = 2p sin(θ/2) cos((α−β)/2),
    C = −2p cos(θ/2) sin((α−β)/2),
    |A| ≥ p(1−c),      |C| ≤ p(1+c).

In particular A has the weak sign of θ. Also, for |c|<1,

    p² = A²/(2(1−c)) + C²/(2(1+c)).

Use the same outward division and saturation rules as in §2. A
singular term at c=±1 has zero numerator on every compatible
assignment. It contributes zero to the lower bound and no finite
upper bound. The other term alone is a valid lower bound since
|X| and |Y| never exceed p. The two inequalities above and the
weak sign test hold directly for p=0 as well.

### 7.4 Propagating a fold split in mode 2

After restricting θ by the other steep rays, go back to the two
inclinations at the ray. Restrict each T by subtracting the other
inclination from θ. Intersect with the polar identity of §1 wherever
available, including its reflected version. With r=h√(1−a²),
the two equations to propagate to the adjoining face are

    b = a/2 + r sin T,       J = r cos T.

At a pole these reduce to b=a/2 and J=0. In particular they remain
valid for the [allocated inclinations](ordinary_angles.md#4-matching-the-signed-folds).
Apply §7.1 again to the opposite endpoint and recompute φ from
J and 1/2−ab, retaining the full interval at a possible zero pair.
A sweep ends by imposing the longitude sum. Every intersection
retains every witness compatible with the incoming box. Stopping
early or after five passes is sufficient for validity.

### 7.5 Tests with known motions

Run `python3 -BS star_edges.py`. These controls check that the
relaxation keeps compatible data, including repeated directions.
They make no claim of realizability as an embedded infinite sheet.

Set all velocities equal to U and use k=1,2,3 north poles at
indices 0,2,…,2k−2. All other heights are 1/2. Consecutive nonpolar
rays have azimuthal difference α=acos(1/3). With n=7−2k, share
the remaining positive advance 2π−nα between the k visits to
the pole. All consecutive dot products are 1/2. An inclination
at height 1/2 toward the pole is π/2 and toward another height
1/2 is π/2−α. Hence the sum of the payments is

    7 + R(1)((k−2)π+nα) − R(1/2)((7−k)π−2nα),

where R is evaluated at speed one. A fourth control uses heights
(1,1/2,0,0,0,0,1/2). The transition between 0 and 1/2 has azimuthal
difference (π−α)/2. The three zero-to-zero arcs contribute π in
total, so the jump is α. The sum of payments is
7 + R(1)(π−α) − 2αR(1/2).

[The test](star_edges.py) rounds each of these sums up to millionths
by rational bounds. The arctangent for α uses the half-angle
formula with tan(α/2)=√(1/2) followed by subtraction of π/4.
The resulting argument has magnitude below .18. At degree 55 the
alternating remainder is below 10⁻¹⁶ even after doubling.
Each of the ten modes returned OPEN on all 56 rotations and
sign choices with the test budget. These checks can detect a
false exclusion. Coverage of other stars still requires the proof.

### 7.6 Pairing the neighbouring heights in mode 6

The two updates in §7.4 can lose the information that the same fold
controls both heights. For example, when the fold vanishes the two
neighbouring heights sum to the middle height exactly.

Let a be the middle height, b and c the preceding and following
heights, r=h√(1−a²), and T and U the inclinations towards b and c.
Use the assigned values at a pole. Set

    w = θ/2 = (T+U)/2,       δ = (T−U)/2.

Since each inclination is in [−π/2,π/2],

    |δ| + |w| = max(|T|,|U|) ≤ π/2.

In particular cos δ ≥ |sin w| and |sin δ| ≤ cos w. By §7.4
and the sum and difference formulas,

    b+c = a + 2r sin w cos δ,
    b−c =     2r cos w sin δ.

No division by a vanishing factor occurs. For θ≥0 the excess
b+c−a lies between r(1−cos θ) and 2r sin(θ/2). The signs reverse
under negating all heights. At θ=±π the difference vanishes, and
at a pole both neighbours equal a/2 for every allowed split.

Mode 6 adds these restrictions to [mode 5](star_curve.md) at each
fold propagation. The routine `paired` intersects each height with
the half-sum or half-difference, then uses each equation to tighten
the other neighbour. Finally it solves the first equation for a
using the old enclosure of r. The old radius and middle interval
are still valid for the following steps in §7.4.

[Local controls](star_pair.cpp) take m=0,…,32, n=32−m and set

    a = (n²−3m²)/(n²+3m²),     r = 3mn/(n²+3m²).

Choose T and U independently as 2 atan(j/16), j=−16,…,16.
The sine is exactly 32j/(256+j²). Each starting height interval
is the smallest enclosing interval on the trillionth grid, so a
correct intersection keeps both endpoints. All 35,937 tests pass.
They check the local identity without imposing closure of a star.

    g++ -O1 -std=c++17 -fsanitize=signed-integer-overflow -fno-sanitize-recover=all star_pair.cpp -o pair
    ./pair

For an example at fixed budget, run the following from this directory.

    g++ -O3 -std=c++17 -fopenmp -fsanitize=signed-integer-overflow -fno-sanitize-recover=all star_chain.cpp -o chain
    printf '%s\n' 1 '22326 4764940 750000000000 1000000000000 500000000000 570312500000 750000000000 1000000000000 500000000000 750000000000 500000000000 507812500000 -507812500000 -500000000000 500000000000 507812500000' | OMP_NUM_THREADS=1 ./chain 350 40 14 500 6

Mode 6 proves this product in 257 visits at maximum depth 40.
Replacing the final 6 with 5 exhausts the budget. This comparison
alone adds no starting boxes to the [coverage plan](star_start.md).

### 7.7 Two prices inside a transition

With an uncertain fold spanning zero, the speed bound for a positive
fold and the low payment at a negative fold can combine into a very
loose lower bound. The [sector table](star_sector.md) already separates
these signs. The general chain can retain the distinction too, at
every node of the outer search.

In mode 7, if a signed fold interval [l,u] has l<0<u, keep two closed
parts [l,0] and [0,u]. Mode 8 also bisects a one-sided interval
if u−l>1/4, using the middle integer rounded toward zero on the
trillionth grid. There are at most two parts in either mode.

Compute separate [projection and speed bounds](#2-one-velocity-coordinate-per-face)
and separate [corrected price tables](star_charge.md#4-from-faces-to-payments)
for the two parts. Both take the same coefficient. For a fixed pair
of projection cells take the smaller of the two transition costs.
This retains the speed and price of an actual motion in at least one
part. The price bound before the first projection pass likewise uses
the smaller root minimum. Use the original global correction **once**
for the whole walk. Relaxing the choice of part independently in
different transitions only decreases the minimum. No change to the
pruning invariant of §4 or to the outer recursion is needed.

For a nonpositive fold skip the transition if the lower endpoint of
X+Y is strictly positive. Use the reverse test for a nonnegative
fold. Indeed

    X+Y = 2p sin(θ/2) cos((α−β)/2)

by §2, with the cosine nonnegative. At θ=0 or p=0 the sum is zero,
so neither strict test can skip this case. The finite sentinels at
±10¹⁶ in millionths are safe for these sign tests. A lower endpoint
representing −∞ dominates any finite positive lower endpoint in the
sum. Finite projection cuts have magnitude at most 10¹⁴ in these
units, and conversion to the other end adds less than 2·10⁶.
The upper endpoints satisfy the reflected bound.

Run the [local controls](star_folds.cpp) from this directory.

    g++ -O2 -std=c++17 -fsanitize=signed-integer-overflow -fno-sanitize-recover=all star_folds.cpp -o folds
    ./folds

At each speed in {1/4,1/2,1,2,16,1024} take t=j min(g,1)/8
for j=−8,…,8. Choose α and β independently in multiples of π/16
from 0 to π. Set θ=π−α−β, p=√(g²−t²), X=p cos α and Y=p cos β.
For the full fold range, each half and [−1/2,1], test every included
sample. Compare the transition cost on the two enclosing projection
cells with the lower endpoint of the direct corrected price on that
sample. All **145,452** comparisons pass across modes 7 and 8,
including 13,872 at θ=0 and 816 at |θ|=π.

For one fixed-budget comparison with the executable of §7.6, run

    printf '%s\n' 1 '23069 4764940 750000000000 875000000000 750000000000 953125000000 0 250000000000 500000000000 640625000000 996093750000 1000000000000 500000000000 570312500000 -203125000000 0' | OMP_NUM_THREADS=1 ./chain 350 40 14 500 8

The result is 243 visits with maximum depth 13. Modes 6 and 7
both return OPEN after exhausting 350 visits on this product.

### 7.8 A closed bound on the nonpolar part of a box

A true pole and rays arbitrarily close to it behave differently.
For example, when x<1 and the neighbouring height is at least
1/2, T(x,y) is nonnegative. At x=1 and y=1/2 the assigned T
can be negative. Treating all those angles together can force
many cuts of negligible width.

For each ray whose interval touches 1 and lies in [3/4,1], mode 9
considers both possibilities. For a negative cap first reflect both
heights in a face. This negates the inclination and preserves φ.

* **Pole.** Put x=1 and intersect each neighbour with the point 1/2.
  Unit length and the adjacent dot product force both equalities.
  Keep the entire range of assigned longitudes. Use no additional
  angle restrictions at this ray.
* **Nonpolar.** Require x<1. Store the original closed interval,
  recording this strict condition in a separate bit. At any later
  propagation, if the lower height l reaches 1 the branch is empty.
  Otherwise use the following bounds in addition to §7.4.

For 3/4≤l≤x<1 they are

    y≥1/2    ⇒    T(x,y)≥0,             φ(x,y)≥φ(l,1/2),
    y≤1/2    ⇒    T(x,y)≤T(l,1/2),      φ(x,y)≤π/2.

In fact (x,1/2) is legal, since J²=(1−x)(x+1/2)>0.
For fixed x both angles increase with y on the legal interval,
using x−y/2>0 for the derivative of φ. At y=1/2, T decreases with x
and φ increases with x by the derivative signs in §1.
There T≥0 and φ≤π/2 from the two atan2 numerators and denominators.
This proves both lines, including the ends with J=0 by continuity.
Here y cannot be polar since its neighbour x is above 1/2.
At y=1/2 itself both lines apply. The exact pole case is handled
separately even when the initial interval consists of that pole.

The [code](star_chain.cpp) enumerates the choices before calling
the usual mode 8 search. It omits inconsistent choices by exact
intersection. It passes its nonpolar bits unchanged through all
descendants, sharing one node budget across the choices. Every
putative witness follows at least one choice and all subsequent
angle tests on that choice. The use of a closed enclosure for a
strict branch needs no continuity assumption on the assigned
jump at an exact pole.

[Regression test](star_poles.cpp) from this directory

    g++ -O1 -std=c++17 -fsanitize=signed-integer-overflow -fno-sanitize-recover=all star_poles.cpp -o poles
    ./poles

For legal pairs x=i/1024, 768≤i<1024, and y=j/256, −64≤j≤256,
compare the cuts at l=x and l=3/4 with direct angle enclosures.
Test both signs. Also take y=1/2 and x=1−2ᵏ·10⁻¹² up to
2ᵏ·10⁻¹²≤1/4. All 206,452 comparisons overlap, including 1,100
at y=1/2 up to sign. The [motion controls](star_edges.py) check
the assigned-pole branch independently.

### 7.9 Sharp speeds on a signed projection box

[Mode 10](star_cone.md) keeps the polar branches, including
the strictly nonpolar case, and splits every sign change as in
§7.7. For each piece evaluate the exact local speed extrema in
place of the quotient bounds of §2. The speed range is still
rounded out to include whole price cells. A saturated upper speed
continues to include arbitrarily fast motion. The sector proof
allows both half-lines of the projection grid. The remaining
charge, walk and branching operations are unchanged.

### 7.10 Changing the multiplier

[Modes 11, 12 and 13](star_factor.md) keep the geometry and
speed bounds of mode 10. They multiply the payment correction
and its restoring term by 3/2, 7/4 and 5/4 respectively, with
outward integer rounding on both terms.
