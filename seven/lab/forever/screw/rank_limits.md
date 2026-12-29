# Passing the ordinary certificate through infinite speed ratios

29 December 2026 · Proof draft for audit ·
[Signed grid](star_frontier.md) · [Endpoint tests](rank_limits.cpp) ·
[Growth on quotients](rank.md) · [Selection](scales.md)

**Claim.** In the original line-free law selected from genuine gaps,
including at counting exponent zero,

    6√5 R₀ ≥ .0010079,          R₀ > .000075.

This is conditional on the previous selection, angle and surface-cut
arguments and the [complete ordinary certificate](star_frontier.md).
It eliminates the probabilities in the [earlier jump bound](rank_prices.md).
It leaves open how much topology actual gap orbits can carry.

The difficulty is local. At an infinitely fast tip the normalized
motion still fixes the signed fold. On the slower scale its two
projections can have a finite sum of either sign even at a flat
fold. Setting the fold exactly to zero in the finite motion
equations would force that sum to vanish. We use the widths of
the **angle enclosures in the proof**, including the way the
verifiers treat boundaries. This is an extension of the proof.
The statement for finite velocities alone would not imply it.

## 1. Pay the two ends together

At positive exponent this follows from [rank §4](rank.md#4-how-the-remaining-tests-enter).
In the binary case use the full [ratio marks](records.md#3-selecting-the-active-classes).
At every active vertex the direction and angle conclusions of
[ordinary angles §§1–4](ordinary_angles.md) apply as in rank §4.
For a fixed finite set of active vertices use a single pair of
approximating flags with errors small relative to the smallest
of their nonzero displacements. This gives the common signed fold
even at a shut edge between different active speed classes.

For a comparable pair use the [ordinary K](star.md#1-exact-rule-and-domain).
For an edge between two active classes let the slower vertex
read height t toward the faster, set a = |t|, D = −sign(t) θ,
and use the fast formula at r = 0,

    K∞ = 1 − P(a,0) + D R(a,0).

Give the opposite end **2 − K∞**, even if negative. At t = 0
choose either sign since R(0,0) = 0. For an inactive neighbour
use a zero contribution. This rule is bounded and Borel. In
particular all active edges have complementary payments. This
section uses a different allocation from the count by words.

At the faster end the height toward the slower one is zero by
the mean-edge identity. Assign that zero the sign opposite to
the slower end's t. Its slow formula at r = 0, with the same a
and reversed D, gives exactly 2 − K∞. The certified lower price
there is min(0,2 − K∞). Inactive neighbours can use a = 0
and either sign. The binary comparison needed at an active
root is thus obtained if the certificate covers:

* a zero-speed ray with both transverse projections zero, either
  prescribed height sign at zero, and an arbitrary a in [0,1]
  in the slow formula at r = 0,
* an infinite-speed ray with the fast price at r = 0,
* the ordinary finite positive rays, with F ≤ K.

## 2. Keep the rim equations exact

Fix one active root, its unit direction U and its seven ray
directions bᵢ. Use the [projection coordinates](star_chain.md#2-one-velocity-coordinate-per-face)
Xᵢ toward the next ray and Yᵢ toward the preceding one. Keep
the true heights tᵢ = U·bᵢ, inclinations, longitudes and folds θᵢ
for all geometric tests. Put h = √3/2. We construct sequences of
finite projection coordinates satisfying **exactly**

    Xᵢ + Yᵢ₊₁ = (tᵢ + tᵢ₊₁)/(2h).                              (1)

At finite rays retain the true velocities on the root scale,
including zero. Edges between them already satisfy (1). For a
jump i let uᵢ be its own unit direction. Since its speed dominates
the root, uᵢ·bᵢ = 0. Write xᵢ and yᵢ for its products with the
two transverse unit vectors (bᵢ±₁ − bᵢ/2)/h. The signed fold read
at the tip gives

    acos xᵢ + acos yᵢ = π − θᵢ.                                (2)

Indeed the ray to the old root there is −bᵢ and the transverse
directions to the other two corners are precisely the same
vectors. The two inclinations are asin xᵢ and asin yᵢ. This
also works at the endpoints ±1. No choice of sign for a shut
fold is being inferred just from its cosine.

Order the finitely many jump classes increasingly and give
each tip i in class j the auxiliary scale Lᵢ = λᵢ nʲ, starting
at j = 1. Within a class choose positive λᵢ in the prescribed
ratios. For a tip next to a slower site the corresponding
transverse product of uᵢ is zero. For adjacent comparable jumps
λᵢ xᵢ + λᵢ₊₁ yᵢ₊₁ = 0. Both facts follow by dividing the
mean-edge identity by the larger scale in the original comparisons.
On that scale the center is stationary, so the radial products vanish.

On each rim edge with a jump take the projection on the slower
side first. Use the finite value already fixed, or Lᵢ times
its transverse product at a jump. In a tie take either first.
Set the other projection by (1). On every jump this gives

    Xᵢ/Lᵢ → xᵢ,            Yᵢ/Lᵢ → yᵢ.

Now put pᵢ = max(Lᵢ,|Xᵢ|,|Yᵢ|), gᵢ = √(tᵢ²+pᵢ²) and

    θᵢ(n) = π − acos(Xᵢ/pᵢ) − acos(Yᵢ/pᵢ).

Then pᵢ/Lᵢ → 1, gᵢ → ∞, θᵢ(n) → θᵢ by (2). Each pair
satisfies the exact signed sector and speed equations at
θᵢ(n). At a finite ray keep θᵢ(n) = θᵢ. At a stationary ray
use the endpoint convention in §1.

These are auxiliary data for the transition bounds. They need not
be the projections of a single velocity field on the exact star.
The heights and the longitude sum have never changed.

## 3. Why the fold intervals have room

Here is the extra property needed of the actual proof programs.
Use Q = 10¹². Follow a true height and longitude point in the
grid and in the geometric subdivisions. For every retained box
along a suitable branch its fold intervals contain θ(n) for all
sufficiently large n along a subsequence. There is no need for a
uniform lower bound on their width. In particular, at an explicit
**fold split** choose a closed child containing infinitely many
terms. That child also contains the true limit. We justify the
property before each such split and after every contraction.

* The initial inclination enclosures in [star_chain.cpp](star_chain.cpp)
  contain the true value **strictly**. The polar fallback `allTo`
  extends strictly beyond ±π/2. In `inclination` use the same
  clamped extrema as [chain §1](star_chain.md#1-height-geometry).
  The arctangent evaluation `atan1` has a strict excess on each
  side from its final four units and the alternating series
  remainder. After two half-angle reductions the argument is
  below 1/5 and the true error before interval rounding is at
  most 4/(23·5²³), below one unit. The π bracket is strict.
  In `incBox` the special lower bound zero when u.lo = J.lo = 0
  cannot be attained by a true zero numerator. The computation
  u = b − a·half has a **strict** interval on both sides because
  [interval multiplication](wheel_interval.h) uses truncation
  with an extra unit on each side. Hence in that branch the
  true numerator is positive. The reflected case is identical.
  If the numerator interval crosses zero, the calls with its
  strictly positive magnitudes for the two extrema are safe.
  The same reasoning applies to the direct J refinements.
* In `regularFace` the lower bound zero for a positive nonpolar
  high ray with b ≥ 1/2 is strict since b−a/2 > 0. The opposite
  upper cut uses the strict inclination routine. The formulas
  using π/2+e or π+e₁+e₂ have strict padding from π, even at
  an exact pole or if the error term has an exact endpoint.
  The same holds for the complementary longitude sum starting
  with 2π. Thus the direct bounds on the sum of inclinations
  contain θ(n) eventually. The true angles suffice for every
  height, determinant, longitude and paired-inclination update.
  In particular using an already split fold in those updates
  is legitimate since it contains the true fold too.
* The right side in `Relation` starts with a strict 2π enclosure.
  Every subtracted term encloses its true value. Thus the
  relation holds as an interval constraint on the perturbed
  folds for sufficiently large n. Subtraction of the other
  enclosed terms preserves each such tuple in `tighten`.
  The same argument applies to the initial bound in
  [chord::bounds](star_charge.h) starting with −2mπ, m > 0.
  Intersecting it with the negative weighted sum and solving
  again for one fold preserves all these tuples. The direct
  grid plans use modes 2 and 4–14, with no use of the separate
  balanced mode 3.
* In [the shared tables](star_strip.cpp) the individual D and
  D+φ enclosures are strict by the inclination and π/2+e
  arguments. Adding terms gives strict enclosures of D and
  D+S, where S is the sum of the assigned longitudes. Hold S
  at its true value. The intersections by subtraction therefore
  retain (D(n),S) eventually. Take the signed piece or the
  closed angle bin containing D(n). For the weighted face table
  the face lower payments may be used in the limit, as in §5.

All these arguments concern a finite successful computation.
One can pass to further subsequences finitely often. A height
or longitude split uses a child containing the true geometry.
For the angle tests it is essential that recomputation from
geometry use padded inclinations. Containment of the exact
fold alone would not be enough.

## 4. Preserve the sign at a zero height

Choose the original closed quarter interval on the required side
of each zero in §1. The weak order checks in [the grid](star_grid.py)
retain either choice at equality. The first height can be chosen
strictly positive since seven zero heights would give 7π/3.
Negation changes the zero signs too. Rotation and reversal move
them with their rays. The full-product plans, projection tables,
surviving slice hulls and their intersections stay on that same
side. A singleton zero in the chain uses both signs in `keyD`
and coefficient zero in `chord::choose`.

Some grouped upper-band requests enlarge signed quarters to
intervals crossing zero. A zero retains its prescribed side
through these requests. Indeed the covered input quarters have
positive width on that side and the containment tests include
both endpoints. During recursion choose that side at a cut
through zero. The continuous height contractors cannot strip
it away. In `trim`, multiplication by half has strict excess,
and in `contract` both intervals start with that strictly
enclosed half. At the true point choose the correct square-root
sign. The updates in `paired` have a strictly enclosed product
in each of the sum and difference expressions. The sine update
in `linkPass` also uses strict multiplication. The special
pole and unit-difference substitutions only fix nonzero
heights. Thus a two-sided interval about a true zero cannot
become a nondegenerate interval on the wrong side. In any
two-sided box `keyD` keeps both signs and the charge coefficient
is zero. The signed height slices used by the shared tables
are fixed before these chain contractions.

## 5. Transfer the finite bounds

For each n the projection cells can be taken to contain the
constructed values, however large, since the outer cells are
half-lines. Equation (1) gives the other end of each stored
projection exactly. The transition restrictions use only the
heights, the enclosed fold and the two local projections. Thus
the [finite sector bounds](star_cone.md) apply with θ(n).
The analogous argument applies to the uniform and sector tables.
The price bounds include reciprocal speed zero. At a stationary
ray both projections are zero and speed zero remains in the
range. In `Prices::build` the first slow bin at lower absolute
height zero uses the **entire** a range, including at its
zero-speed knot. The pinning optimization requires height at
least 1/12. The limiting minimum over weights there is min(0,K).

For clarity about rounding and pruning, suppose the seven actual
payments sum to at most 4.764940. Along a subsequence fix the
finitely many cell choices. At each transition its stored lower
price is at most the limit of the corresponding auxiliary
prices, since the bound applies for infinitely many n. In the
chain with a fold charge, take the limit **before** restoring
the common credit. The affine charge tends to its true value,
where [the weighted face bound](star_charge.md) applies. For
the weighted shared table the charged price is the ordinary
price plus the stored affine expression in D(n). At D in the
limit the sum of those added expressions is at most the
corresponding multiplier times 2π, by the two equal shares
of each face bound and the nonnegative multipliers. For the
unweighted table use S itself and its exact total 2π.

Consequently the closed walk of limiting cell choices is at
or below the applicable integer threshold, including downward
rounding of a real threshold against integer costs. It cannot
be pruned. On subdivision choose the containing subcells along
a further subsequence. In different tables it is enough to
retain the same true height point. This carries it through the
intersection of surviving masks. The full signed grid leaves
no such walk. This proves

    √5 − 7 + Σ z K > .0010079

at every sampled active root under the stated hypotheses. No
new global grid run with an assumed bound on the largest speed
is needed. Reversal cancels z(K−1) in expectation. Applying
[the cut inequality](rank.md#3-apply-the-cut-before-passing-to-a-limit)
proves the claim.

## 6. Checks and review requests

Compile [the endpoint tests](rank_limits.cpp) in this directory.

    g++ -std=c++17 -O3 -Wall -Wextra -Werror -fsanitize=signed-integer-overflow -fno-sanitize-recover=all rank_limits.cpp -o /tmp/seven-limits
    /tmp/seven-limits

The run checked 3,084 zero inclinations and 5,120 flat fold
enclosures. It passed 27,300 fast tests (6,300 with flat
residuals and 6,300 with both projections unbounded) and
8,400 slow tests (1,290 with negative reverse payment).

The tests exercise signed ray transitions in all 15 modes,
including flat folds with nonzero projection sum, two unbounded
projections, both zero-height signs, and genuinely negative
reverse payments. They compare to the existing outward price
evaluator. They also check flat folds through the geometry
contractors. These finite tests supplement the analytic limit
argument. In particular review the strict bounds in §3, the
sign convention in §4 and the order of limits and credits
in §5. The complete grid has been checked in batches, with
independent replay still incomplete.
