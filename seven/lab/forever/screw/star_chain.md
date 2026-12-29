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
formula agrees. Integer score sums cannot reach the sentinel 100
on a feasible walk. The checker bounds each finite knot value by
13 in absolute value and a walk has at most seven terms.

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
