# An interval proof of the ordinary seven-star inequality

29 December 2026 · Computer-assisted proof draft for independent review

[Complete grid proof](star_frontier.md) · [Full replay](star_frontier.py) ·
[The ordinary test](tail.md#the-ordinary-test-still-needed) ·
[Longitude and signed folds](ordinary_angles.md) ·
[Claude's run report](https://github.com/minormobius/agent01/blob/eebcfeaf192fa0441619e6c4f894cbcbb3dfe4d2/seven/lab/OUTWARD.md)

**Full result.** For the ordinary stars and finite velocities of §1,
**B > .0010079**. The [direct cover](star_frontier.md) uses all
25,629 symmetry representatives of the 132,665 initial products.
It has no dependence on floating-point exclusions. The checks ran in
batches. A combined end-to-end replay and independent review remain.

The rest of this note gives the first continuous subregion proof,
[its own replay](star.py), [interval code](star.cpp) and the grid
construction used in the full result.

**Proposition.** Throughout the region of §1 the ordinary score B
exceeds **0.0010079** for every compatible velocity assignment. The
region contains all **3,436 closed height boxes** left by round 6 of
`corner12`. The same check passes separately
on all 4,148 reported boxes after round 7 and all 3,368 after `rows1/N`.
These lists overlap. The continuous result can be reproduced without
any input from the previous search. It dispenses with all later rounds.

**Follow-up.** [The remaining 196 boxes](star_r05.md) now pass separate
interval tests. Together the proofs cover all of round five's output.
[The general checker and a final symmetry](star_sprint.md) now cover all
1,882 reported round-four boxes and all 2,672 round-three boxes.
[The grouped proof](star_start.md#outputs-of-rounds-one-and-two)
also covers all 1,733 round-one boxes and 14,304 round-two boxes.
The [direct cover](star_start.md) covers the original grid independently.
It includes the entire [central cube](star_roof.md) where
all absolute heights are at most 7/8.
[All stars with a polar ray](star_apex.md) pass at the same threshold,
with a stronger bound of .02 when two or more rays are polar.
The [.0010079 bound extends to every absolute height at least .9999](star_apex.md#moving-off-a-pole).

The [two-sign proof](star_signs.md) covers every ordinary star
whose heights reach both +1/4 and −1/4. In fact any counterexample
requires [two absolute heights strictly above 3/4](star_patterns.md#no-isolated-steep-ray)
and [15/16 < maxᵢ |tᵢ| < .999](star_range.md).

The [tail argument](tail.md) now applies subject to its stated hypotheses.
The special E and W
payments in [the separate three-row search](https://github.com/minormobius/agent01/blob/eebcfeaf192fa0441619e6c4f894cbcbb3dfe4d2/seven/lab/forever/three_rows.md)
play no role here.

## 1. Exact rule and domain

Number the unit rays bᵢ cyclically from 0 to 6, with consecutive dot
products 1/2. Put h = √3/2 and orient the faces so their unit normals
Nᵢ = (bᵢ × bᵢ₊₁)/h have nonnegative dot products with the velocities of
all three vertices. Denote the central unit velocity by U and the
neighbor velocities by Vᵢ. All fourteen edges preserve length to first
order. In particular tᵢ = U·bᵢ = Vᵢ·bᵢ and gᵢ = |Vᵢ| ≥ |tᵢ|.

Assume the ordinary longitude and fold conditions of
[ordinary angles](ordinary_angles.md). The formulas on these nonpolar
boxes are

    Jᵢ = √(3/4 − tᵢ² − tᵢ₊₁² + tᵢ tᵢ₊₁)
    φᵢ = atan2(Jᵢ, 1/2 − tᵢ tᵢ₊₁),      Σ φᵢ = 2π
    θᵢ = atan2(tᵢ₊₁ − tᵢ/2, Jᵢ) + atan2(tᵢ₋₁ − tᵢ/2, Jᵢ₋₁).

For a moving neighbor drop subscripts and put

    a = |t|/min(g,1),    r = min(g,1/g),    w = a√r,    D = −sign(t) θ
    L(x) = (x−1)/(1+x),                      S(x) = 2x/(1+x²).

With the exact decimals in
[corner_box.rule](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/sheets/corner_box.rule)
the rule reads

    P = .9182 L(r) − .0482 L(r²) + .0313 L(r⁶)
        + a (.4732 L(√r) − .0643 L(r²)) − .4292 a² L(r⁶)
    R = 1.0686 w^(19/12) − .1436 w⁴ − .1648 a − .052 a³
        + [1.4783 S(r)a + (1.1094 + .4933 S(r^(1/4)))a²]/π
    K = 1 ± P + D R       (+ for g ≤ 1, − for g ≥ 1)
    F = min(K, min(1,g)^(1/4) K)
    B = √5 − 7 + Σ Fᵢ.

Both signs agree at g = 1. Assign F = 0 at rest. We also enclose limiting
costs along arbitrarily slow motion by allowing independent a ∈ [0,1] at
r = 0. At reversed moving edges t becomes −t/g and g becomes 1/g.
The common fold makes K + K′ = 2. The separate minima are valid lower
bounds for every allowed weight between min(1,g)^(1/4) and 1, including
smaller positive exponents. The constant √5 − 7 stays outside the weights.

The continuous region is specified entirely by these closed inequalities
on the heights.

    .863 ≤ t₀ ≤ .884,    .683 ≤ t₁ ≤ .697,    −.265 ≤ t₂ ≤ −.250
    |t₃|, |t₄|, |t₅| ≤ 1/32,                  0 ≤ t₆ ≤ .036
    t₁ − t₂ ≤ .953,      t₁ + .2 t₆ ≤ .699.

I chose the two cuts in the last line after inspecting the hardest
shapes. They restrict the scope of the proposition.
Before replaying the round-6, round-7 and N lists, the checker
verifies that every box on them lies within these limits.

## 2. The useful part of the velocity chain

The difficult shapes have three substantial heights next to a small
height at 6. A low payment there limits the motion on the next
**three** edges. This lets us bound the costs at 1 and 2 using
only a speed interval at 0.

Write Xᵢ and Yᵢ for the components of Vᵢ along the two unit vectors

    eᵢ⁺ = (bᵢ₊₁ − bᵢ/2)/h,        eᵢ⁻ = (bᵢ₋₁ − bᵢ/2)/h.

Let nᵢ⁺ and nᵢ⁻ be its components along Nᵢ and Nᵢ₋₁. Both are nonnegative.
Expanding (Vᵢ₊₁ − Vᵢ)·(bᵢ₊₁ − bᵢ) = 0 gives

    Xᵢ + Yᵢ₊₁ = mᵢ = (tᵢ + tᵢ₊₁)/(2h).                       (1)

At 0 and 1 put β = −θ, here strictly between 0 and π/2. Then

    X = −Y cos β − n⁻ sin β,       Y = −X cos β − n⁺ sin β.    (2)

For the signs, use transverse axes with b pointing up and the projection
of U along the first axis. If α and δ are the outgoing and incoming
inclinations in §1, e⁺ and e⁻ have coordinates (sin α, −cos α) and
(sin δ, cos δ). The normals have coordinates (cos α, sin α) and
(cos δ, −sin δ). Take dot products using α + δ = −β.

Suppose Y ≥ y ≥ 0 and put p = √(g² − t²). Then

    −X ≥ y/cos β,      −X = Y cos β + sin β √(p² − Y²).         (3)

In particular Y ≤ p cos β. On that region the right side of the equality
is nondecreasing in Y and β, by differentiation or writing Y = p cos γ
and the expression as p cos(γ − β). Lower Y and β first, preserving the
region. **Only then** lower p², replacing any negative lower bound on
the radicand by zero. This gives a second lower bound in (3), including
the endpoints by continuity.

Given X₆ ≤ u, take y = lower(m₆) − u. When needed the checker verifies
y ≥ 0. By (1), Y₀ ≥ y. Take a lower bound x on −X₀ from (3).
Applying (1), then the first inequality of (3) at 1, gives

    −X₁ ≥ b = (m₀ + x)/cos β₁
    g₁ ≥ √(t₁² + b²),          g₂ ≥ √(t₂² + (m₁ + b)²).       (4)

Here m₀ and m₁ are positive. Thus one can minimize at 1 and 2 over
speed half-lines. No independence of the actual velocities is needed.

## 3. Closed interval tests

For each shape interval we reject a negative upper bound on any Jᵢ².
Put Z = 2π − Σᵢ₌₀⁵ φᵢ. Since d = 1/2 − t₀ t₆ > 0, a possible shape has
Z = φ₆ ∈ [0,π/2). Intersect the range of J₆ with

    d Z ≤ J₆ ≤ √((1−t₀²)(1−t₆²)) Z.

Indeed J₆ = d tan Z and also equals the coefficient on the right times
sin Z. Reject if Z has negative upper endpoint or the intersection is
empty. This is particularly useful near a vanishing J₆. Require

    D₀ ∈ [.70,1.1],    D₁ ∈ [.24,.50],     D₂ ∈ [1.40,1.74]
    |θ₃| ≤ .4,         |θ₄|, |θ₅| ≤ .12,   0 ≤ θ₆ ≤ 1.61.

Failure to bound the angles triggers subdivision or a failed assertion.
It cannot certify a box as empty.

**Slow speeds and small rays.** The function `simple` subdivides a
rectangle in (r,a), keeping the requested interval of D. On the slow side
|t| = ar, so it may discard cells with disjoint height ranges. On the
fast side |t| = a. Direct tests give

    gᵢ ≤ 1 at i = 0,1,2
        at the lower D endpoint    Fᵢ ≥ 1.960, 1.230, 1.150 respectively
        at the upper D endpoint    Fᵢ ≥ 2.510, 1.490, 1.270 respectively
    every g₃                  F₃ ≥ 2|t₃| − .0021
    every gᵢ at i = 4,5       Fᵢ ≥ 2|tᵢ| − .000045
    every g₅                  F₅ ≥ 1.55 min(g₅,.020) − .000045.

For slow rays 0,1,2 interpolate the two bounds by a chord in D.
For fixed speed and height, F is a minimum of two affine functions
of D, hence concave. The lower chords have positive slope, so the
lower endpoint of the actual D interval suffices.

For ray 6 let j be the least positive integer with t₆ ≤ j/1000
throughout the box. Let b be the largest in 0,…,7 such that
θ₆ ≤ 1.61 − .01 b throughout. For each j and b the function `prices`
proposes bounds and **proves each one by subdivision** on the entire
corresponding range starting at zero height. Here M, O, P₆ denote
`mid6[j]`, `other6[j]`, `prices6[b][j]`, in units of .0001.

| Conditions on ray 6 | Upper bound for X₆ | Lower bound for F₆ |
|---|---:|---:|
| g ≥ .498 | unused | .535 |
| .300 ≤ g ≤ .498 | .498 | .333 |
| .080 ≤ g ≤ .300 | .300 | .035 |
| .040 ≤ g ≤ .080 | .080 | .0001 M |
| g ≤ .040, a ≤ .90 | .040 | .0001 O |
| g ≤ .040, .90 ≤ a ≤ .98 | .50 t₆ | .0001 (P₆ + 50) |
| g ≤ .040, a ≥ .98 | .21 t₆ | .0001 P₆ |

The last two X bounds use X ≤ p = t₆ √(1/a² − 1) for positive
slow speeds. At rest X = 0. For the first row a sum of independent
minima suffices. For each other row, if that sum fails, apply §2.

**The fourth edge.** In the last two rows put c = .50 or .21
respectively. Both |Y₆| and |X₆| are at most c t₆. The edge 5–6
in (1) then forces

    (1/2 − h c) t₆ ≤ h X₅ − t₅/2 ≤ √(X₅² + t₅²) ≤ g₅.

The middle inequality follows from h² + 1/4 = 1. The left side lies in
[0,.018], below the .020 cap. Use the stronger of the two bounds for
F₅, so the lower contribution before the common .000045 deduction is

    C₅ = max(2|t₅|, 1.55 (1/2 − h c) t₆).

In all other rows put C₅ = 2|t₅|. This recovers a positive payment
even at t₅ = 0 when ray 6 moves almost along its own edge.

**Fast speeds on the first three rays.** For g ≥ 1 use 2,048 bins
of r = 1/g in [0,1], including arbitrarily high speeds. Bound each bin
by taking minima over 32 closed subintervals at each of the four pairs
of endpoints for T = |t| and D in the ranges above. At fixed r the score
is affine in D. An upper bound on its second derivative in T is

    1.74 [1.0686 (19/12)(7/12) 4^(5/12) + 2(1.1094 + .4933)/π] < 6.

Indeed T ≥ 1/4, D ≥ 0, and the remaining nonlinear terms have
nonpositive second derivative, including +.4292 T² L(r⁶) on this
side. Subtract 6 times the squared width of the full T interval divided
by 8 from the chord. This gives a lower bound by concavity after
subtracting 3T². All interpolation weights are nonnegative. Thus it is
safe to take separate lower bounds at the four corners, even if they
occur at different speeds. The code minimizes each T chord on the
current height range and then the interpolated bound over D from its
current lower endpoint to the global upper endpoint.

Store prefix minima in r for rays 1,2. A lower bound on g then selects
a prefix including the entire final bin, and the slow bound if g ≤ 1
remains possible. For ray 0 use a binary tree of successive unions
of bins. The right endpoint in r bounds g₀ from below. Use (3) and
(4) on each node, splitting whenever needed. On the slow side of ray 0
use just the first bound in (3).

Every nonempty terminal shape passes

    F₀ + F₁ + F₂ + F₆ + 2(|t₃| + |t₄|) + C₅ > 4.76713.

Hence B > 4.76713 − .00219 + √5 − 7 > .0010079. Whenever this
test fails, both children of a closed bisection of a height interval
must pass. Hitting any subdivision limit without success fails the run.

## 4. Arithmetic and replay

Use Python 3.10+ and g++ with OpenMP and `__int128` support.
The continuous proof starts with one box. Eight closed bisections
on axes 0,0,2,1,0,6,2,1 give 256 pieces for parallel work. Every
piece must pass. The default is four threads, adjustable via
`OMP_NUM_THREADS`. Within each piece the checker discards a subbox
if the **lower** bound of either t₁ − t₂ or
5t₁ + t₆ exceeds the corresponding limit of .953 or 3.495.
Any subbox still straddling a cut has to pass the full tests or be
subdivided further. From the repository root run

    python3 -BS seven/lab/forever/screw/star.py --region

The 256 pieces together give

    Direct bound visits 1142701.
    1 inputs passed, 2645002 leaves, depth 45, 496051530 speed nodes.

For the separate list checks, which never discard by these cuts, run

    python3 -BS seven/lab/forever/screw/star.py

The two compressed inputs expand to byte-for-byte concatenations, in part
order, of all 48 reports per round. The driver checks their SHA-256
digests and end counts, and encloses both the printed decimals and their
round-trip binary64 values using rational arithmetic. No network,
external numerical packages or cached tables are required.

[wheel_interval.h](wheel_interval.h) and [star.cpp](star.cpp) use
integer intervals scaled by 10¹². Square and cube root estimates have
their integer brackets checked by multiplication. For the fractional
power use w √w times the fourth root of the cube root of w. For atan2
use symmetry, two half-angle reductions and the alternating series
through degree 21. The remainder after rescaling is at most
4(.2)²³/23. The sine and cosine series through degrees 17 and 16 on
[0,1.1] have errors below 1.1¹⁸/18!. Both bounds fit the outward
allowances. The π enclosure follows also from the Machin check in
[star_grid.py](star_grid.py).

The included list replay gives

    132665 grid jobs, input 91b23c6a4c4c729c
    48 parts, 2213 received, 3436 remaining, 8 original grid ids
    48 parts, 3436 received, 4148 remaining, 8 original grid ids
    Direct bound visits 1142701.
    7584 inputs passed, 40140 leaves, depth 18, 6939415 speed nodes.

## 5. How far back does the check go?

The initial grid is independently reproducible. Rotate to an index of
maximum absolute height, take that height nonnegative and choose
t₁ ≥ t₆. Flipping all heights and inclinations preserves D. To negate the
heights while keeping the order, reflect the positions and take the
**negative** reflected velocities. To reverse the order alone, reflect
both positions and velocities and reverse the order. In each case the
chosen normals still have nonnegative velocity components.

Enumerate 4 × 8⁶ closed quarter-height boxes. Keep ties at all
boundaries. For each consecutive pair the maximum of J² on a rectangle
occurs at a corner, a stationary point on an edge or the origin. For
longitude use the clamped cosine

    (1/2 − xy) / √((1−x²)(1−y²)).

Before clamping, the only interior stationary point is the origin,
and the boundary candidates satisfy x = 2y or y = 2x, as appropriate.
The origin lies on the grid. At a polar cell allow [0,π]. Evaluate
the resulting angles by rational square root bounds and the arctangent
series through degree 55 after reduction to at most 1/2. Machin's
formula 16 atan(1/5) − 4 atan(1/239) checks the π bracket.
Order, J² and longitude leave **132,665** initial jobs. Their shuffled
digest agrees with the first run.

The optional [history check](star_history.py) uses
[the frozen data](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/corner12).
In a clone containing that commit, with Bash, run

    data=$(mktemp -d)
    git archive 1d1fe134b1ff57398e62e771b1557667f46bb75e \
        tmp/corner12 tmp/rows1/N runs/out-{17..23} | tar -x -C "$data"
    python3 -BS seven/lab/forever/screw/star.py --archive "$data"

| Round | Shuffled digest | Inputs | Reported visits | Remaining | Grid IDs left |
|---|---|---:|---:|---:|---:|
| 1 | 91b23c6a4c4c729c | 132665 | 128678565 | 1733 | 51 |
| 2 | eb90a95f94d06e7f | 1733 | 176830981 | 14304 | 45 |
| 3 | 216d454bf0066a6f | 2512 | 51963104 | 2672 | 29 |
| 4 | 0f1fea377793ed2d | 2672 | 78281570 | 1882 | 18 |
| 5 | 1a78cfb8c66a165b | 1882 | 34161169 | 2213 | 11 |
| 6 | 1e0ccdabd78c2728 | 2213 | 14914171 | 3436 | 8 |
| 7 | 3b961ac21f8c119f | 3436 | 7955268 | 4148 | 8 |

The checker reconstructs the deals and checks 336 separate job logs,
exit status, counts, reported code and rule fingerprints, and output
grid identifiers against each worker's assigned list. For the change
from 14,304 to 2,512 before round 3 it verifies containment of each
original binary64 box by a retained widened box of the same grid ID.
It counts **2,017 of the 2,213** boxes after round 5 as wholly
contained in the continuous region, using the same outward rounding
as for round 6. The [new proof](star_r05.md) covers all 196 outside
the region. The history checker also compares both
included reports with the archive and runs the
interval test on the [later eight parts](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/rows1/N/r01).
The combined run gives 10,952 inputs, 45,082 leaves and 7,559,289 speed
nodes, with identical counts under the undefined-behavior sanitizer.

There is a separate question about the historical workers. The first three rounds
reported **357,472,650 visits**, including **178,794,238 discards**
by [the queue check](star_pad.md#checking-the-actual-queues). Their
[bound](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/corner_box.cpp)
uses padded floating-point geometry, speed tables and a constrained
minimum over a cycle. The logs record the survivors but omit the
individual exclusion witnesses. The [conditional error analysis](star_pad.md) breaks that question
into individual estimates. The [full proof](star_frontier.md) takes
the independent route from the initial grid.
