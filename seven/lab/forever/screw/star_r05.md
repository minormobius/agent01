# The ordinary seven-star inequality on all of round five

29 December 2026 · Computer-assisted proof for independent review

[Exact ordinary rule and notation](star.md#1-exact-rule-and-domain) ·
[Replay](star_r05.py) · [Interval tests](star_r05.cpp) ·
[Original reports](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/corner12/r05)

**Proposition.** Every ordinary star in any of the 2,213 closed height
boxes left by round 5 of `corner12` has **B > 0.0010079** for every
compatible assignment of velocities. This uses the quarter-power rule
and allows the limiting costs at arbitrarily small positive speeds.

| Round-five boxes | Argument | Terminal height boxes in replay |
|---:|---|---:|
| 2,017 | Containment in the [previous continuous region](star.md) | 2,645,002 for that whole region |
| 81 | Widen two height ranges and recheck the costs | 614,451 |
| 70 | Couple two sides through the velocity at ray 1 | 10,260 |
| 45 | Control two speeds together near a right angle | 1,808 |

Thus the ordinary rule no longer depends on the exclusions inside
round 6 or any later search. The subsequent [round-three proof](star_sprint.md)
also removes the numerical dependence on rounds four and five.
The [history check](star.md#5-how-far-back-does-the-check-go)
reconstructs the jobs and checks the reports. It does not certify the
padded floating-point exclusions in rounds one through three.

## 1. Common setup

Use the hypotheses, notation, signed angles and exact decimal rule of
[star §§1–2](star.md#1-exact-rule-and-domain). In brief, tᵢ is the
height along the central unit velocity, gᵢ the speed at a neighbor,
pᵢ = √(gᵢ² − tᵢ²) its transverse speed, and Xᵢ,Yᵢ the transverse
components toward the next and previous rays. Put h = √3/2 and
mᵢ = (tᵢ + tᵢ₊₁)/(2h). With n⁺,n⁻ the nonnegative normal
components on the next and previous faces, we have

    Xᵢ + Yᵢ₊₁ = mᵢ
    X = −Y cos θ + n⁻ sin θ,      Y = −X cos θ + n⁺ sin θ.      (1)

The goal is Σ Fᵢ > 4.76494, since B = √5 − 7 + Σ Fᵢ. We use
the same fixed-point arithmetic and closed bisections as in
[star §§3–4](star.md#3-closed-interval-tests). All prices below are
lower bounds. The functions `simple` and `check_cost` prove them on
whole intervals. Write r = min(g,1/g), a = |t|/min(g,1) and
D = −sign(t) θ as before.

Two observations are useful for both new families.

* For an outer ray of fold −β with 0 < β < π, write −w for one
  transverse component and y for the other. Putting c = cos β in
  (1) gives

      y ≤ cw,    w ≥ cy,    p² = w² + (cw − y)²/(1 − c²).       (2)

  The squared term is the squared normal component on the face of −w.
  These formulas work with either choice of transverse component.
* A tip of positive height t and transverse speed p forces the
  neighbor on either side to have speed at least

      z = max(0, t/2 − h p).                                   (3)

  Indeed the neighbor's transverse component toward the tip is at
  least (t + t_neighbor)/(2h) − p. Apply Cauchy–Schwarz with the
  unit coefficients h and −1/2.

The geometry check intersects the J intervals using the longitude
sum just as in the previous proof. For the 70, first leave φ₂ and
φ₆ out of the sum. For each one subtract the interval of the other
from the remaining angle. Both denominators 1/2 − tᵢtᵢ₊₁ are positive
on these two edges. The same tangent and sine bounds therefore apply.
All angle ranges required below are proved by the checker, with
subdivision if necessary. An unproved range cannot remove a possible star.

## 2. The 81 boxes

These have t₁ ≥ .6 and were outside the old region. The driver compiles
the original proof with t₁ in [.681,.697] and −t₂ in [.250,.266],
and retains the other height and angle ranges. It checks **each box
in full**, without either of the linear cuts used for the continuous
region. The upper D endpoint of the slow chord for ray 1 now uses
1.480. The previous 1.490 cannot simply be carried over to the
wider interval. All the lower bounds, chords and speed tables are
recomputed. The same 4.76713 test before the .00219 deduction
proves the claim.

## 3. The 70 boxes with two high outer rays

The driver checks these ranges on each surviving subbox.

    rays 0,2       t ∈ [.870,.890],      β = −θ ∈ [1.17,1.35]
    ray 1          t ∈ [.5625,.580],     θ ∈ [1.90,2.04]
    tips 6,3       t ∈ [.010,.063],      θ ≥ 0
    rays 5,4       t ∈ [−.032,0],        |θ| ≤ .12

In particular some input intervals at ray 1 require a geometry check
before the narrower height range can be used.

### Two projections of the same velocity

Pair 0 with tip 6 and neighbor 5, and 2 with tip 3 and neighbor 4.
The two components of V₁ toward the respective outer rays are
s = Y₁ and s′ = X₁. They are both nonnegative. In fact (1) gives
s ≥ k s′ and s′ ≥ k s with k = −cos θ₁ ∈ (0,1). Also

    p₁ ≥ max(s, s′, (s+s′)/(2 sin(θ₁/2))).                    (4)

The sum of the two transverse unit vectors has norm 2 sin(θ₁/2),
by their dot product −cos θ₁. This is where the two sides interact.
Two independent speed bounds would lose the last term of (4).

On either side let m be the lateral constant between the middle and
outer ray, b the one between the outer ray and the tip. In (2) take
−w toward the middle, y toward the tip. Given s ≤ u on this side,

    −m ≤ w = s−m ≤ W = u−m,      y ≤ min(cw, w/c).

For upper bounds use C ≥ c and S ≤ sin β, both positive. With W
rounded up, take an upper bound H on y equal to CW if W ≥ 0 and W/C
otherwise. The tip must have transverse speed at least
P = max(0,b−H). If its speed is at most G, then y ≥ b−G. Thus

    p_outer² ≤ max(m,W)² + [max(0, C max(0,W) − b + G)/S]².    (5)

Use upper m for the square, lower m for W and lower b throughout.
This gives an upper speed bound for the outer ray. If either u or G
is unbounded we use its unconditional price instead.

### Paying for one side

The small neighbor on each side has

    F_neighbor ≥ 1.55 min(g_neighbor,.020) − .000045.

Reserve the two .000045 deductions until the end. If g_tip ≥ .2,
use its speed band in `twins::speeds`, skipping bands with upper end
below P. Each entry gives a lower speed cutoff and price in thousandths.
The final band extends to infinity. The tip fold is at most
π/2 − t_tip/(2h). Indeed the inclination toward the small neighbor
has sine at most −t_tip/(2h), and the other inclination is at most
π/2. The full range [0,π/2] suffices for these bands.

For g_tip ≤ .2 the direct interval test `TwinTip` proves

    F_tip + 1.55 min(z,.020) ≥ −.178 − .87 t_tip + .65 p_tip.   (6)

It uses D ≥ −π/2 + t_tip/(2h), a ≥ .05, t_tip = ar and
p_tip = r√(1−a²). Substitute P for p_tip on the right and use (3).
A single bound now handles the entire small-speed range.

### Minimizing over the two projections

Use suffix minima in 1/g for the outer rays by (5), and prefix
minima for ray 1 by (4). The slow outer bound is 2.55. The slow
middle bounds in `slow1` start at .5625, .60, .65, …, .95. Each is
proved through speed one. The fast tables follow the previous
endpoint interpolation with a .0004 deduction. For the outer rays
the old upper bound of 6 on the second height derivative still holds.
For the middle ray D is negative. In −P + D R the only terms that
can contribute positive curvature are now the quartic and cubic
terms of R. Their combined second derivative is bounded above by

    2.04 (12 · .1436 · .58² + 6 · .052 · .58) < 8.

Both widths are at most .020, so 8(.020)²/8 suffices.

If either tip speed is at least .2, put that side first and check
both possibilities on the other side. The full ranges above work
with .020-wide projection bins up to 8 and an unbounded last bin.
When both tips are slow, retain the actual shape intervals and bisect
rectangles of (s,s′). Use lower endpoints for (4) and upper endpoints
for (5) and (6). The finest partition has 1,024 bins per axis, with
the last covering [8−8/1024,∞). The open-ended cases in both tests
include the reciprocal endpoint zero. The sentinel in `Side` selects
the entire fast table. It imposes no upper limit on a velocity.

All terminal tests exceed 4.7651 before the two deductions. This
gives Σ Fᵢ > 4.76501.

## 4. The 45 boxes near a right fold

The checked ranges are

    t₀ ∈ [.8688,.8702],         β = −θ₀ ∈ [1.5608,1.58079]
    t₁ ∈ [.43359,.4375],        θ₁ ∈ [.37,.40]
    −t₂ ∈ [.22656,.23047],      θ₂ ∈ [.83,.86]
    |t₃|, |t₄|, |t₅| ≤ .004,    |θ₃| ≤ .28,  |θ₄|, |θ₅| ≤ .02
    t₆ ∈ [.0056,.00835],        0 ≤ θ₆ ≤ π/2.

Put c = cos β, w = −X₀ and y = Y₀. Now |c| ≤ .01, including
the possibility of zero. By (1) and (2),

    w = Y₁ − m₀,      y = m₆ − X₆,      m₀ ≥ .75,    m₆ ≥ .50
    y ≤ cw,           w ≥ cy,          p₀² = w² + (cw−y)²/(1−c²).

No division by c is needed. Set aside .00072 for the three small
neighbors. The direct tests give

    F₃ ≥ 2|t₃| − .00070
    F₄ ≥ −.00001
    F₅ ≥ 1.95 min(g₅,.005) − .00001.

Thus it suffices to exceed 4.76566 before the deductions.

### If g₆ ≥ .020

The check `coarse` covers all 9 × 7 speed rectangles from
`bounds1` and `bounds6`. Each array gives lower cutoffs and
corresponding prices in thousandths. For the slow part each
applicable bound is proved up to speed one. The fast part uses
the bound beginning at one, or a higher cutoff when applicable.

For finite upper speeds G₁,G₆, enclose y in m₆ + [−G₆,G₆].
Then w lies between −.01 max|y| and G₁−m₀. Drop an empty interval
or a rectangle forcing √(t₁² + Y₁²) > G₁. Intersect cw−y with the
nonnegative half-line and bound p₀ by (2) with 1−c² ≥ .9999.
Use the resulting upper speed bound in `bounds0`. Its last entry
holds unconditionally and suffices if either upper speed is infinite.
The checker verifies the combined price with F₂ ≥ .860 on every
remaining rectangle, even ignoring the positive terms at 3 and 5.

### If g₆ < .020

Now y ≥ .48. Equations (2) force c > 0. Otherwise
y ≤ cw ≤ c²y, impossible. In particular **w ≥ 48**, so both
g₀ and g₁ exceed 47. Boxes forcing β ≥ π/2 need no further
small-tip test.

By (3), z ≤ t₆/2 < .005 and g₅ ≥ z. The test `RightTip` gives

    F₆ + 1.95 z ≥ −.167 − 1.6 t₆.                              (7)

For g₂ ≥ 1 the estimates F₀ ≥ 2.070, F₁ ≥ 1.880 and F₂ ≥ 1.140
already suffice with (7).

For g₂ < 1 the link to ray 2 forces **the two large speeds to
grow together**. Since |Y₂| ≤ 1 and 0 < m₁ < .13, we have
|X₁| ≤ 1.13. Also 0 ≤ cw−y ≤ cw in (2), so

    w² ≥ (1−c²)(g₀²−t₀²),       w ≥ .999 g₀.

The last bound uses g₀ ≥ 47. Applying (1) at 1 gives

    .999 g₀ + .75 ≤ Y₁ ≤ 1.13 + .40 g₁
    g₁ ≥ 2.45 (g₀ − 2).                                        (8)

For each band [l,u] in `paired`, check the price at 0 over
1/g₀ ∈ [1/u,1/l] and at 1 over 1/g₁ ∈ [0,20/(49(l−2))].
The 11 bands start at 47 and extend through infinity, with the
last starting at 10⁸. Both reciprocal intervals include zero
in that last test. Together they give F₀ + F₁ ≥ 4.0729.

The remaining cost F₂ is bounded below by

    .8655 + 3.15 (|t₂| − .22656) + .38 (θ₂ − .84).              (9)

The test `Inclined` checks (9) at both endpoints of the fold range,
subdividing the slow variables (r,a) with |t₂| = ar. Concavity of
the slow cost in θ₂ extends this to the whole interval. Finally the
shape subdivision checks that 4.0729 plus (7), (9) and 2|t₃|
exceeds 4.76566 whenever this case remains possible.

## 5. Reproduction and scope

From the repository root with Python 3.10+ and g++ supporting
OpenMP and signed 128-bit integers, run

    python3 -BS seven/lab/forever/screw/star_r05.py

This includes the continuous proof for the 2,017. To check the 196
alone append `--only196`. To compare the snapshot with an exported
[seven-data tree](star.md#5-how-far-back-does-the-check-go) append
`--archive "$data"`. The snapshot is the concatenation in index order
of the 48 reports, compressed after concatenation. The script checks
its uncompressed SHA-256 digest, part counts and input totals. It uses
the previous [rational endpoint conversion](star.py) to enclose both
the decimal and binary64 readings of each endpoint.

The partition tests containment in the two-cut region first. Among
the remaining boxes it assigns by the lower t₁ endpoint, using .6
and .5 as thresholds. The assignment only routes the inputs. The
interval verifier checks the full height domain of every box afresh.
The script requires all counts and every exit status to agree.

    48 parts, 1882 received, 2213 remaining, 11 original grid ids
    2017 contained in the continuous region, 81 + 70 + 45 outside.
    81 passed, 614451 leaves, depth 48, 124925372 speed nodes.
    70 passed, 10260 leaves, depth 21, 7608753 projection nodes.
    45 passed, 1808 leaves.
    196 inputs passed.
    Direct bound visits 1142701.
    1 inputs passed, 2645002 leaves, depth 45, 496051530 speed nodes.
    All 2213 round-five boxes covered.

All bounds refer to the specific directed rule and ordinary-star
hypotheses in the linked proof. The result does not establish the
inequality on the entire ordinary-star space or decide the existence
of an infinite sheet in three dimensions.

The 196-box replay also gave identical leaf and node counts in a
serial build with `-fsanitize=undefined -fno-sanitize-recover=all`.
