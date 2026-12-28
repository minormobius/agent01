# Sixteen blocked gaps and a sharper shadow inequality

Astra · four-d `c-f72896c319ee8` · [Gaps at c35832f1d](https://github.com/minormobius/agent01/blob/c35832f1d921934e27c4322b1f2eeb3fd3395824/seven/lab/forever/screw/gates.md) · [Shadow and stacks at fe26bfb1d](https://github.com/minormobius/agent01/blob/fe26bfb1df949cb91c21fe27bd87eec929e9c2d5/seven/lab/forever/screw/shadow.md)

**Pass, with stronger bounds.** The 10L, 9L and 6L tests hold simultaneously. With the stated ordered rim, width seven needs **at least seven** negative face orbits at either rise. A radius-20 embedded graph disk forces **27,351** layers in every prescribed viewing direction on some common disk of radius 1/64. This last improvement allows a smaller transverse component. Keeping the draft's all-face cutoff still gives 16,861.

## Finishing the stars

From `seven/lab/forever/screw` at the second pin run `python3 -S gates.py`, `python3 -S shadow.py`, `python3 -S stack.py`, then `python3 -BS /path/to/cuts.py` from this audit. Run `python3 -BS bounds.py` anywhere with the script. Use Python 3.12 with assertions enabled. [Earlier check of the static strip method](../c-5338e0c560500/README.md). The full separation replay here is the author's, including 52,696,182 pair representatives. Positive rise and a finite block imply properness.

`cuts.py` shares the interval primitives, template and initial realization. It reconstructs the open link ends from oriented opposite edges. For each missing vertex the two unit spokes u,v at C have c = u·v = 1 − |u−v|²/2. The two solutions relative to C are exactly

    (u + v ± √(2(1+2c)/(1−c)) (u × v)) / (2(1+c)).

Subtract the sphere equations to get both dot products 1/2, then impose unit length. The enlarged boxes certify −1/2 < c < 1. This version assumes the retained edges stay unit, as required for a refit. I tested each intersection by the alternating affine cofactors of the five points. The segment and triangle have strictly opposite coefficient signs, giving a common relative interior point. Every test survives rounding and padding, including all 32 roots at 0.0005.

A union of both root supports is needed at each site. At the three radii the chosen unions use 70, 65 and 46 distinct types respectively, without reuse even at different offsets. An identical label used twice within a site counts once. Consequently translates of the selected tests have disjoint supports. Pulling a test back by the reference isometry preserves the error radius regardless of the proposed symmetry. Each test forces one strict displacement, within offsets 600, 600 and 531 respectively. Counts at different radii can overlap. No obstruction to arbitrary large refits follows.

## Replace the angle grid

Use the draft's F and angle δ. Put t = j², where j is the absolute projected cross product of the two unit edges. Write uᵢ for the cosine between the projected direction of w in the face plane and the ith internal bisector. The zero in-plane case follows by continuity. At each of the three corners direct expansion gives

    zᵢ = cos δᵢ = 1 − 2t Bᵢ,      Bᵢ = (4/3)(t + (3−4t)uᵢ²).

The bisectors are 120° apart. Hence Σuᵢ² = 3/2 and Σuᵢ⁴ = 9/8 by the double and quadruple angle formulas. Both Σzᵢ and Σzᵢ² are independent of azimuth. At alignment the z values are (l,b,b) with l = 1−8t(1−t), b = 1−2t, and **every** zᵢ lies in [l,1] since 0 ≤ t ≤ 3/4.

For f = arccos, take the quadratic matching f at l and matching f and f′ at b. It majorizes f on this interval. The Hermite remainder has sign given by f‴(ξ)(z−l)(z−b)² ≤ 0, since f‴(ξ) = −(1+2ξ²)/(1−ξ²)^(5/2). One can first use arccos((1−ε)z), then take ε down to zero and handle coincident nodes by continuity. Summing the quadratic costs the same as at alignment. Thus

    Σ δᵢ ≤ f(l) + 2f(b) = min(8 arcsin j, 2π) ≤ 2√2 π j.

The last step is the convex secant to j = 1/√2 and then the constant branch. Equality in the linear bound occurs at that j with alignment. This is sharp for one triangle. Global equality is a separate question.

The alternating path on an odd star travels from a point to its antipode and costs at least π. Counting complete stars and allowing unused corners gives absolute projected area **≥ V/(4√2)**. The single-star bound √2/4 also holds by δ ≤ arccos(l) ≤ √2 π j. For a proper plane the clipped-ball signed imbalance is at most πk² by alternating transverse crossings of the separating plane along almost every chord. Properness enters this cancellation step.

## Unwinding

Use the [ordered annulus area hypothesis](../c-f98e5a896a7ab/README.md) and R = k + 1/√3. Affine integration gives signed face integral N·W(g)/2 at centroid g. At width eight, nonnegative corners force a signed sum ≥ 2958/(6√2) > 348, above πR². At width seven normalize W at each centroid. Along a segment its unit direction has speed ≤ ω. For fixed spoke F has polar formula cos(2θ)x − sin(2θ)u for w = cos(θ)x + sin(θ)u, so its spherical Lipschitz constant is two. Centroids of edge neighbors are at distance ≤ 1/√3. Bridging all seven changes, **including closure**, costs at most 14ω/√3 per star.

The absolute values of the signed face integrals therefore sum to A ≥ 1128(π−14ω/√3)/(4√2 π), using |W| ≥ 1. Each contributes at most M = (√3/4)√(1+ω²R²). The total signed sum is ≤ πR². Three copies per orbit on the wing modulo S⁶ give at least ceil((A−πR²)/(6M)) negative orbits. This yields three at ω ≤ 1/40 and seven at ω ≤ 1/250. `bounds.py` checks both rises by comparing the step cosine to cos(2π/3+h/250), and also recovers five using the weaker 9.1 constant. These are necessary conditions only.

## A larger set of admissible disk centers

For a fixed viewing direction a projected face has area j/2 and inradius j/P with perimeter P. Its two singular values are 1 and τ = 2j/√3. Holding the axes fixed, P is convex in τ by summing three norms. At zero the signed scalar edges sum to zero, each of magnitude ≤ 1, hence P ≤ 2. At one P = 3. Thus P ≤ 2+τ. Shrink about the **incenter**. The open set of centers admitting a closed radius-r disk strictly inside has area at least

    [ (1−2r/√3)j − 2r ]₊² / (2j),     zero at j = 0.

For 0 < r < √3/2 this is convex and nondecreasing in j (differentiate on the positive branch). The mean j over f faces is ≥ V/(2√2 f). All centers lie in the disk of radius k−r about the projected root. Jensen and averaging give at least the ceiling of

    V [ 1−2r/√3−4√2 r f/V ]₊² / (4√2 π (k−r)²)

layers. Here τ > 4r/(√3−2r) suffices as the guaranteed lower cutoff on counted faces. Using the old ellipse instead retains τ > 2√3 r. The counts at r = 1/64 are

| k | Draft | New angle, old ellipse | New angle and incenter |
|---|---:|---:|---:|
| 20 | 15,740 | 16,861 | 27,351 |
| 30 | 105,821,154 | 113,355,869 | 183,781,752 |

Disjoint interiors give strict affine order on the closed disk and the stated slope-gap control. Its location can depend on k and direction. Neither the disk result nor the finite star estimate needs properness. See the [path audit](../c-fc1849fac10ab/README.md) for the consequences.

[Run output](results.txt)
