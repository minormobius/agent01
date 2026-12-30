# A regular antiprism approach cannot complete even one rim

30 December 2026 · Computer-assisted proof draft for independent review · [Construction](antiprism.md) · [Interval checker](antiprism_limit.cpp)

The [7,7,6,6 strip](antiprism.md) can wind forever. Could different tip positions close every old star on just one side? Here is an obstruction **with every added position free**, allowing refits of the old points too.

## 1. Theorem

Use the [alternating strip](strip_return.md) of the simply connected {3,7} tiling. Write its old positions as pᵢ, with faces on consecutive triples. Use s=1/√2, h=√s/2, b=(s,0,h). Let G rotate by π/4 and negate the vertical coordinate. Suppose, after one isometry,

    pᵢ = Gⁱ(b + τᵢd + o(τᵢ)),        d ≠ 0,
    τᵢ > 0,     τᵢ → 0,     τᵢ₊₁/τᵢ → r > 0.                     (1)

**There is no injective unit placement, affine on faces, with complete seven-stars at every sufficiently late even i.** The same holds with odd i. The other rim needs only its three old sectors. In particular the leading direction d, the limiting ratio r and every new triangle can vary across candidate constructions. No limiting behavior of the new tips is assumed.

This concerns one regular limiting shape and a single leading direction in the rotating frame. It leaves open more irregular approaches, including a vanishing ratio or different leading vectors at different labels, and the unrestricted Seven problem.

## 2. The comparisons imposed on the old and new sectors

Work in the frame at i with Gⁱ removed. The old limiting spokes at b are

    c = (−s,−s,0),   t = (1/2−s,−1/2,−2h),
    p = (1/2−s,1/2,−2h),   a = (−s,s,0).

Set R=G⁻¹. The old bars of steps one and two, expanded to first order in (1), force d perpendicular to p−rRp and a−r²R²a. Define

    w = (p−rRp) × (a−r²R²a),      [x,y] = (x×y)·w.

Here 0<r≤1. The checker proves [p,a]>0 throughout this interval. Thus w is nonzero. Absorb a constant into τᵢ and write d=σw, σ=±1.

Take arbitrarily late windows centered on indices of one fixed residue modulo eight. Pass to a subsequence so all positions converge on every fixed finite window, including the added tips. This gives a doubly infinite limiting row. Indeed all positions are bounded at fixed distance in the triangulation from a bounded old position. Compare pairs along this subsequence with the later window so far out that its old errors from the limit are negligible relative to τᵢ of the earlier one. The corresponding finite patches can be taken disjoint by spacing along the strip. Take displacements in the sense σ times earlier minus later. The limiting direction at the middle old point is then w/|w|, and the same holds at every other old point in its own rotating frame. Orient the old links from c through t,p to a in the frame at each selected center. The reversal of ambient orientation by G agrees with alternating face orders.

We use [centroid comparison and the individual corner estimate](local.md#2-why-disjoint-copies-give-weak-angular-order). The face on p,a must have positive comparison by strictness. Every three-step chord has squared length 1+√2, so all internal edges are open and the old comparisons agree, giving in particular [c,t]≥0. The first new face across either rim edge at a completed center also has positive comparison by the [rim comparison lemma](hinge.md#an-isolated-change-on-an-inner-rim-edge-is-impossible). This uses only the two complete stars at the ends of that edge, their open old fans and the nonzero nonunit three-step chords.

At a completed center call the four new sectors

    a → q → m → z → c.

The tip q belongs to the rim edge from i to i+2, and z is the corresponding tip from i−2 to i. We have [a,q]≥0 and [z,c]≥0. If q≠z there can be at most one shut among the three interior edges of this path. A shut there requires respectively m=a, q=z, or m=c. Since the two end signs agree, no sign changes are then possible and

    [q,m] ≥ 0,      [m,z] ≥ 0.                                      (2)

This reasoning uses only the limiting directions at the old centers.

## 3. The only possible limiting row of rim tips

Let

    u = (−s,0,s),    A = a×u,    C = u×c.

The upper axial tip in this frame is b+u. Write the two circles of possibilities for z,q as

    z(x) = u + 2x(C−x(u−c/2))/(1+x²),
    q(y) = u + 2y(A−y(u−a/2))/(1+y²).

These are ordinary half-angle charts about u, including the point at infinity. For example C is perpendicular to c and u−c/2, of the same length as u−c/2. The outgoing parameter y is the incoming parameter at i+2 because R² carries a,A,u to c,C,u respectively. The two tests on an edge from its two endpoints give

    −.700 ≤ x,y ≤ .330

up to outward rounding by at most 2⁻³⁰. In particular q=z requires q=z=u. Indeed a common spoke has product 1/2 with both a and c, giving u or the lower axial spoke (−s,0,−s). The latter has half-angle parameter −√2, outside the interval.

**Transition calculation.** For every pair with (x,y)≠(0,0), at least one row of this table is necessary.

| Incoming | Outgoing |
|---|---|
| x>0 | y<x/2 |
| x>−.030 | y<−.250 |
| x<−.450 | −.200<y<−.040 |

Here and below the comparisons in this table are strict rational comparisons. It follows that a doubly infinite limiting row must be identically zero. No value in [−.450,−.030] has a successor. A value below −.450 can only enter that forbidden interval. The only remaining negative values also must lead to one of those two failures. Finally any positive value must have a predecessor more than twice as large, impossible indefinitely in the bounded interval.

Here is how the checker verifies the table, including arbitrarily near the coincident tips. Divide [0,1] into a thousand closed ratio intervals. Reject an interval if [c,t]<0 throughout. Use both the direct and reciprocal angle charts on [−1,1] to prove the single-edge bounds by splitting and testing [a,q] and [z,c]. For the pair set

    δ = max(|x|,|y|),    x=δX,    y=δY,    max(|X|,|Y|)=1,
    z=u+δZ,    q=u+δQ.

The circle formulas give Z,Q without division by δ. On each of the four signed charts use closed boxes including δ=0 to enclose the tests for δ>0. If the table or the outer signs do not decide a box, form

    n = u×(Z−Q) + δ Q×Z = (q×z)/δ,
    f = 2(1+q·z),       k = 1/f.

A unit m with m·q=m·z=1/2 needs f≥1 by Cauchy–Schwarz. When q≠z the only possibilities are

    m = k(q+z) ± √((1−k)/|n|²) n.

Test (2) and the sum divided by δ, namely [Q−Z,m]≥0. No division by a possibly zero or very small squared norm is needed, since the checker can split again. Every exclusion uses strict signs. The chart interval endpoints use [outward integer arithmetic](band.hpp).

Consequently along the **actual** tail the edge tips tend to the corresponding axial point. Otherwise center windows on a subsequence staying away from it and repeat the argument. This conclusion alone does not settle the problem, since at the coincident tips (2) might fail and the last formula for m is singular.

## 4. First-order information at the axial point

Use the following local notation for actual points, still in the frame at i. Call the old points Dᵢ=pᵢ, Fᵢ=pᵢ₊₂, Bᵢ=pᵢ₋₂ after applying G⁻ⁱ to each. Denote the new edge tips by Qᵢ and Qᵢ₋₂ in that same frame, and the middle tip by Mᵢ. Let U=b+u. The axial point is unchanged by G². Thus

    Δᵢ = |Qᵢ−U|

has the same meaning at either end of the edge. In equations comparing different indices always put the points in one frame first.

The checker verifies u·w<0. Since |Qᵢ−Dᵢ|=1, the triangle inequality gives Δᵢ≥κτᵢ for a fixed κ>0 sufficiently far out. We may now compare with windows so late that their tip errors at the relevant positions are negligible relative to τᵢ. On every converging subsequence of the normalized offsets the individual corner estimates give

    A·σ(Qᵢ−U) ≥ −o(Δᵢ),        C·σ(Qᵢ₋₂−U) ≥ −o(Δᵢ₋₂).            (3)

For the second inequality τᵢ₋₂/τᵢ tends to r⁻². As before, subsequences of all the remaining tips can be taken before making the comparisons.

Let Uᵢ be the point near U at unit distance from Dᵢ,Fᵢ,Bᵢ. It exists uniquely there by the implicit function theorem. Its expansion is

    Uᵢ = U + στᵢ H/r² + o(τᵢ).

Write α=u·w, β=(u−a)·G²w, γ=(u−c)·R²w. The checker solves the following three row systems. The displayed columns give the products with the rows in the order shown.

| Vector | Rows | Products |
|---|---|---|
| H | u, u−a, u−c | r²α, r⁴β, γ |
| J | u, u−a, A | α, r²β, 0 |
| K | u, u−c, C | r²α, γ, 0 |

With L=u×w it verifies

    A·H < 0,   C·H < 0,
    L·A < 0,   L·C < 0,   L·J < 0,   L·K < 0.                       (4)

The factor r² in H and K keeps the systems regular down to zero in the interval calculation. In the proof r is fixed and strictly positive.

Two consequences will be used. First, write eᵢ=|Qᵢ−Uᵢ|, fᵢ=|Qᵢ₋₂−Uᵢ|. Then

    σ(Qᵢ−Uᵢ)   = eᵢ (A/|A| + o(1)),      eᵢ comparable to Δᵢ,
    σ(Qᵢ₋₂−Uᵢ) = fᵢ (C/|C| + o(1)),      fᵢ comparable to Δᵢ₋₂.      (5)

For example eᵢ is bounded above by a constant times Δᵢ. If τᵢ=o(Δᵢ), then eᵢ/Δᵢ tends to one. On subsequences where τᵢ/Δᵢ has positive limit, (3) and A·H<0 give a strictly positive lower bound on eᵢ/Δᵢ. The normalized difference must be perpendicular to u and u−a by subtracting the equal squared distances to Dᵢ and Fᵢ. Of the two possible signs, (3) and (4) select the one in (5). The other edge works identically.

Second, any limiting value m of Mᵢ−Dᵢ must be **a or c**. If it is neither, then the only internal shut in the new path is at m. Its two incident comparisons agree by the argument around the path from the two ends. They are positive, so [u,m]=0. As m·u=1/2, one of u×m, m×u is a positive multiple of L. Here L≠0 by (4).

* In the first case the corner comparison at Qᵢ requires L·σ(Qᵢ−U)≥−o(Δᵢ). But the two distance equations to Dᵢ and Fᵢ imply

      σ(Qᵢ−U) = τᵢ J + λᵢ A + o(Δᵢ)

  with λᵢ≥−o(Δᵢ) by (3). Indeed the two scalar products with u and u−a are fixed to this accuracy by subtracting the limiting squared lengths. The remaining component is along A. By (4) the required inequality is impossible. The two coefficients cannot both be o(Δᵢ), since the vector has norm Δᵢ.
* In the other case use Qᵢ₋₂, replacing τᵢJ by τᵢK/r² and A by C. The other two strict signs in (4) give the same contradiction.

## 5. Why a row of double folds cannot survive

We are left with two possible limiting middle spokes. In one actual placement, the distinct tips Qᵢ,Qᵢ₋₂ are both unit from Dᵢ,Mᵢ. Their normalized difference must therefore approach the normal line of the limiting triangle on u,m. By (5) the difference is a combination of two linearly independent directions A,C up to an error o(eᵢ+fᵢ). Thus along any subsequence with fixed limiting middle spoke,

    m=a   forces fᵢ/eᵢ → 0,     hence Δᵢ₋₂/Δᵢ → 0,
    m=c   forces eᵢ/fᵢ → 0,     hence Δᵢ/Δᵢ₋₂ → 0.                  (6)

Indeed the required normal line is A in the first case and C in the second. Consecutive positive offsets on this rim therefore have smaller-to-larger ratio tending to zero.

There must be arbitrarily late local maxima in the sequence Δᵢ of this parity. Eventual increase is impossible since Δᵢ→0. Eventual decrease by ratios tending to zero contradicts Δᵢ≥κτᵢ and τᵢ₊₂/τᵢ→r²>0. Ties have already been excluded on the tail. At such maxima (6) forces Mᵢ to approach Fᵢ and Mᵢ₊₂ to approach Dᵢ. The two neighboring offsets are negligible compared with Δᵢ. Also τᵢ=o(Δᵢ), by applying the lower bound to a neighboring offset. In the frame at i, (5) now gives

    (Qᵢ₋₂−Qᵢ)/Δᵢ → −σ A/|A|,     (Qᵢ₊₂−Qᵢ)/Δᵢ → −σ A/|A|.

Consider the triangle Dᵢ Fᵢ Qᵢ with oriented normal approaching A. Both neighbors across its edges to Qᵢ tend to the same triangle. **Their extra tips Mᵢ and Mᵢ₊₂ must lie on the same side.** Here are the signs. Take the neighboring triangle Dᵢ Mᵢ Qᵢ with normal tending to A. Its other neighbors across the two edges from Dᵢ have tips Fᵢ and Qᵢ₋₂. They must be on opposite sides by the [two-neighbor crossing test](hinge.md#no-inner-rim-edge-changes). All three triangles in this test tend to the same unit triangle. The Qᵢ₋₂ side has sign −σ by the first limit. Thus Fᵢ has sign σ, which puts Mᵢ on side −σ of the original triangle by interchanging the two tips in the oriented volume. At Fᵢ apply the same argument to the triangle Mᵢ₊₂ Fᵢ Qᵢ and the second limit. This puts Mᵢ₊₂ on side −σ too.

Applying the crossing test to the original triangle gives the contradiction. This last step uses intersections in individual placements and accommodates either choice of the initial sign σ.

## 6. Replay

    g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all antiprism_limit.cpp -o /tmp/seven-apex
    /tmp/seven-apex

The ratio check passes 182 intervals to the remaining tests. The single-edge charts use 9,754 visits. The pair charts use 546,378 visits and 273,553 leaves, zero unresolved. Counts by code 0 through 6 are 1,744, 3,791, 2,268, 10,695, 7,613, 0 and 247,442. The controls accept the two tip positions at a completed center of [the construction](antiprism.md) and reject their reversal even though the rim signs alone allow that reversal.

Independent review should check propagation across possible folded edges, the normalization by Δᵢ in (3)–(5), and the side exchange at each maximum. The next question is whether the old bar equations and the three old corner signs alone can force enough regularity of the leading displacements without assuming (1).
