# Completing one rim would force faster decay than every exponential

30 December 2026 · Proof draft for independent review · [Interval checker](antiprism_irregular.cpp) · [Old strip rate](antiprism_rate.md) · [Earlier exclusion with a limiting ratio](antiprism_limit.md)

Suppose an injective facewise affine unit placement contains the alternating strip on consecutive triples of old points pᵢ, i≥0. Use the regular square antiprism b and the rotoreflection G of [the construction](antiprism.md). Assume only

    pᵢ − Gⁱb → 0.

**Theorem.** If all sufficiently late even centers have seven faces, then

    lim |pᵢ − Gⁱb|^(1/i) = 0.

The same holds for the odd rim. There is also a necessary direction of approach that must recur with bounded gaps on the completed rim, specified in §5. No regularity of the motion or of the added positions is assumed. This rules out all positive exponential rates even with oscillations or different behavior on each label. It leaves open faster approaches, other limiting shapes and the general Seven problem.

## 1. An individual direction at each old point

Use the notation of [the rate proof, §§1–2](antiprism_rate.md). In the frame at i the old spokes to indices i−2,i−1,i+1,i+2 tend to c,t,p,a respectively. Set

    s=1/√2,  h=√s/2,  b=(s,0,h),  u=(−s,0,s),
    c=(−s,−s,0),  t=(1/2−s,−1/2,−2h),  p=(1/2−s,1/2,−2h),  a=(−s,s,0).
    A=3/2+2s,  B=s−1/2,  M=3/2+3s.

For the single sign σ of the rate proof, let xⱼ,yⱼ be its signed mean-bar products between indices j and j+8, using the two-step and one-step edges respectively. Put

    Sᵢ = Σₖ≥₀ xᵢ₋₂₊₈ₖ,        Vᵢ = σ(G⁻ⁱpᵢ−b)/Sᵢ.

These Sᵢ are positive on the tail, Sᵢ₊₁≤Sᵢ/2, and Vᵢ is bounded. Indeed the successive displacements telescope, G⁸ is the identity and each has norm O(xᵢ₋₂) at its own index. We can sum the relations of the rate proof too, since a uniform o(1) times each x contributes o(1) times their sum. With Xᵢ=Sᵢ₊₂/Sᵢ and Yᵢ=Σₖ≥₀ yᵢ₊₈ₖ/Sᵢ this gives

    (−c·Vᵢ, a·Vᵢ, p·Vᵢ) = (1, Xᵢ, Yᵢ) + o(1),
    Yᵢ ≤ B − A Xᵢ + o(1),        Yᵢ ≥ Sᵢ₊₁/(2Sᵢ) + o(1),
    Sᵢ₊₂ ≤ (2B+o(1)) Sᵢ₊₁.

Thus each limit w of Vᵢ belongs to the closed triangle

    w(X,Y) = (s(1−X), s(1+X), (B+X/2−Y)/√s),
    X ≥ 0,    X/(4B) ≤ Y ≤ B−AX.

Its vertices are w₀=w(0,0), w₁=w(T,B−AT) with T=B/(A+1/(4B))<.051, and wₚ=w(0,B)=−c. Call wₚ the exceptional direction. At that vertex the center moves along the line of its backward rim edge. Every limiting Sᵢ₊₂/Sᵢ is at most T.

Take any sequence of centers on the completed rim going to infinity. Pass to a subsequence of fixed residue modulo eight on which positions, V's and size ratios converge in every fixed window. Call this a limiting row. We work in the corresponding frame at each center. Compare an earlier window with another so late that its errors from the common limit are negligible beside any specified nonzero finite set of errors in the earlier window. This is possible by taking subsequences, including when an individual tip varies far more slowly than its center. Sign all differences by σ times earlier minus later.

The face on p,a has strictly positive product with w by the third row of [the normal identities](antiprism_rate.md#2-the-three-old-faces-force-decay), so the old face comparisons have the positive sign by the individual corner estimate. The same is true across either rim edge by [the inner rim comparison](hinge.md#an-isolated-change-on-an-inner-rim-edge-is-impossible). This uses the full stars of the two endpoints and the three-step chords of squared length 1+√2. The alternating orientation agrees with the rotating frames.

## 2. Adjacent rim tips

Use [the two circle charts](antiprism_limit.md#3-the-only-possible-limiting-row-of-rim-tips). Write N=a×u and P=u×c. The added spokes at one center run

    a → q → m → z → c,
    z=z(x)=u+2x(P−x(u−c/2))/(1+x²),
    q=q(y)=u+2y(N−y(u−a/2))/(1+y²).

The outgoing y is the incoming x at the next center on this rim. These lower-case parameters are independent of the bar products in §1. Write

    n₀=a×q,    n₁=q×m,    n₂=m×z,    n₃=z×c.

Always n₀·w,n₃·w≥0. When q≠z both middle comparisons are also positive as face orders. There can be at most one shut interior edge on this path, since the only possible shuts require m=a, q=z or m=c. The end orders agree, so a lone shut cannot change the order. In particular all four normal products at w are nonnegative.

**Transition rule away from the exceptional direction.** Consider a limiting row on a stretch where every w differs from wₚ, with no minimum distance required. Every edge between these centers has parameter in [−.700,.330] up to outward rounding by 2⁻³⁰. For every center with both edges in this stretch either x=y=0 or one of the following holds.

| Incoming | Outgoing |
|---|---|
| x>0 | y<x/2 |
| x>−.030 | y<−.250 |
| x<−.450 | −.200<y<−.040 |

The bound on one edge uses the two end comparisons with independently chosen directions. In particular n₃·wₚ=0 identically, so strict negativity on w₀ and w₁ suffices to reject an incoming parameter. The bound also shows q=z only at x=y=0, since the second common axial spoke has parameter −√2.

## 3. Checking the transition without a lower bound on rates

The checker uses the direct and reciprocal charts on [−1,1] for the single-edge bound. For the pair, as in [the earlier calculation](antiprism_limit.md#3-the-only-possible-limiting-row-of-rim-tips), set δ=max(|x|,|y|), divide the two parameters by δ and write q=u+δQ, z=u+δZ. For δ>0 use both possibilities

    n=(q×z)/δ=u×(Z−Q)+δ Q×Z,      k=1/(2(1+q·z)),
    m=k(q+z) ± √((1−k)/|n|²) n.

The four closed charts include δ=0 to bound arbitrarily small nonzero pairs. In addition to the four normal products use ((Q−Z)×m)·w≥0 from summing the two middle comparisons and dividing by δ.

For each box, write these linear inequalities on the three barycentric coordinates of w, using upper bounds on the coefficients. Include the three positivity rows (weak). The feasible cone intersected with the unit simplex of barycentric weights is compact. If it contains any point other than the exceptional vertex, some vertex of the intersection also differs from that vertex. At it two independent homogeneous constraints are tight. The checker crosses every pair of rows and tests the possible ray with positive sum of its first two coordinates. This uses exact integer products. All row entries have absolute value below 2⁴⁰ and the triple products summed with signs fit signed 128 bits.

**One further rejection at the incoming tip is important.** Suppose

    n₂·n₃ < 0,    n₂·w₀ < 0,    n₂·w₁ < 0,
    q(x)·v < −.100 for all three vertices v of the direction triangle.

The center inequality n₂·w≥0 away from wₚ would force n₂·c<0. Let d be the signed displacement of the incoming tip between the two windows. Let S₋=Sᵢ₋₂. The exact unit edges from that tip to the current and previous centers give, by mean bars,

    z·d = Sᵢ z·w + o(S₋+|d|),
    (z−c)·d = S₋ q(x)·w₋ + o(S₋+|d|),

where w₋ is the preceding direction in its own frame. Hence (c−z/2)·d ≥ .049 S₋ − o(S₋+|d|), since Sᵢ/S₋ has limit below .051 and |w|<2. Also n₃·d,n₂·d ≥ −o(|d|) by the corner estimate. Divide by S₋+|d| and pass to limits. In the perpendicular basis z, c−z/2, n₃ the last two components have nonnegative products with d in this normalization. Both basis vectors have strictly negative products with n₂. Since n₂ is perpendicular to z, both components must vanish. This forces S₋/(S₋+|d|)→0, then the first equation makes the z component vanish too, a contradiction. This argument permits arbitrarily fast or slow motion of the tip.

## 4. Two consecutive edge tips cannot both reach the axis

We prove this even at the exceptional direction. Suppose x=y=0 in a limiting row. In the frame at i use actual positions D,F,E for the old center, its successor and its predecessor on the same rim, and Q,Z,W for the outgoing tip, incoming tip and middle tip. Here Q and Z denote points, no longer divided differences. Put U=b+u and

    S=Sᵢ,   S₋=Sᵢ₋₂,   S₊=Sᵢ₊₂,   r=lim S/S₋,   t=lim S₊/S,
    α=u·w,   β=u·w₊,   γ=u·w₋,   L=u×w.

The checker bounds all three products between −.510 and −.300. In particular |Q−U| is at least a fixed positive multiple of S by the distance to D, and |Z−U| at least a fixed positive multiple of S₋ by the distance to E. Write Δ=|Q−U| and Γ=|Z−U|. The endpoint comparisons give

    N·σ(Q−U) ≥ −o(Δ),       P·σ(Z−U) ≥ −o(Γ).

Let U* be the nearby point at distance one from all three old centers. Its derivative is obtained from the invertible three-row system for H below. In the other systems the third row fixes the unused normal coordinate to zero.

| Vector | Rows | Products |
|---|---|---|
| H | u, u−a, u−c | rα, rtβ, γ |
| J | u, u−a, N | α, tβ, 0 |
| K | u, u−c, P | rα, γ, 0 |

The checker verifies

    N·H, P·H, L·N, L·P, L·J < 0,
    L·K < 0 unless w=wₚ.

This uses multilinearity with α,β,γ varied independently over their enclosing interval, r,t independently in [0,.051], and w at the three vertices in L. At wₚ one has L=−P, so L·K=0 exactly. The distance expansions use G²u=u−a and G⁻²u=u−c. They give

    σ(U*−U) = S₋ H + o(S₋),
    σ(Q−U) = S J + λ N + o(Δ),      λ ≥ −o(Δ),
    σ(Z−U) = S₋ K + μ P + o(Γ),     μ ≥ −o(Γ).

Write e=|Q−U*| and f=|Z−U*|. Subtracting the two common squared distances shows that each normalized difference lies asymptotically on its normal line. The signs above select the directions and give

    σ(Q−U*) = e(N/|N|+o(1)),    e comparable to Δ+S₋,
    σ(Z−U*) = f(P/|P|+o(1)),    f comparable to Γ.

Indeed if Δ/S₋ tends to infinity then e/Δ tends to one and the endpoint comparison selects the sign. Otherwise N·H<0 gives a positive lower bound on e/S₋ and selects the same sign. The proof for f uses P·H<0 and Γ bounded below by a positive multiple of S₋.

If the limiting middle spoke m is neither a nor c, only the middle edge can shut. Both middle orders are positive, so (u×m)·w=0. Since m·u=1/2, either u×m or m×u is a positive multiple of L. In the former case the comparison at Q contradicts the expansion with J, since L·J and L·N are strictly negative and S,λ cannot both be o(Δ). In the latter case the expansion with K at Z gives the same contradiction unless w=wₚ. There L=−P, and m×u a positive multiple of −P would force m=c.

**The two remaining folds fail separately.** By the two pairs of unit distances Q−Z is perpendicular to W−D and to (Q+Z)/2−D. Thus its limiting direction is normal to the triangle on u,m. As N,P are independent, m=c forces e/f→0 and m=a forces f/e→0.

* If m=c, the unit direction of Q−Z tends to −σP/|P|. Across the two edges from D of triangle DWZ, the neighboring tips Q and E approach the same triangle. They must lie on opposite sides by the [two-neighbor crossing test](hinge.md#no-inner-rim-edge-changes). As W and E share the distances to D,Z, their difference is asymptotically normal to that triangle. It follows that W−E has unit direction tending to −σP/|P|. Furthermore

      (Q−Z)·(W−E) = −(Q−U*)·(E−D).

  The right side has magnitude comparable to e since c·N≠0. Hence |W−E| is at least a positive multiple of e/f, which dominates S₋ because e is bounded below by a multiple of S₋ and f→0. Thus σ times the displacement of W from its limit has limiting direction −P/|P|. But the face on Q,W has limiting normal P and positive order, since the edge to Q stays open (m≠a). This violates its corner estimate at W.
* If m=a, use triangle DWQ. Now Z−Q has unit direction tending to −σN/|N|. The neighboring tips Z,F must be on opposite sides, so W−F has that same limiting direction. The identity

      (Z−Q)·(W−F) = −(Z−U*)·(F−D)

  gives |W−F| at least a positive multiple of f/e since a·P≠0. This dominates S₋ and hence S₊. The face on W,Z has limiting normal N and positive order since m≠c. Its corner estimate at W fails.

For example the first identity uses (Q−Z)·(W−D)=0 and (Z−U*)·(E−D)=0. The comparisons at W are with windows chosen sufficiently late to make their remaining error negligible relative to the nonzero displacement of W from its limiting point. No neighboring lower bound on size ratios has been used.

## 5. Bounded gaps and the rate

There exists a finite N₀ such that every block of N₀ consecutive centers on the completed rim of any limiting row of this placement contains wₚ. Otherwise take progressively longer blocks free of wₚ and recenter them. A diagonal limit is again a limiting row of the actual placement, by approximating each finite block arbitrarily closely arbitrarily late. The edge parameters stay bounded. In the limit the transition table holds with weak inequalities or x=y=0, even if some limiting directions have reached wₚ.

Such a doubly infinite row of parameters must vanish. Values in [−.200,−.040] have no successor. Values ≤−.450 must enter that interval. Any remaining negative value either has no successor or goes to a value ≤−.250, which cannot continue indefinitely. Positive values require predecessors at least twice as large. This leaves only zeros, contradicting §4.

In particular in every sufficiently late block of that fixed length some Vᵢ is arbitrarily close to −c, uniformly as the block moves out. At that site Xᵢ=Sᵢ₊₂/Sᵢ approaches zero. Hence the product of the N₀ consecutive same-rim ratios tends to zero, since the other factors are bounded. Given any 0<λ<1 this product is eventually below λ^(2N₀). Iterating and using Sᵢ₊₁≤Sᵢ/2 also on the intervening indices proves Sᵢ=O(λⁱ). The bounded Vᵢ prove the theorem.

## 6. Replay and next question

    g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all antiprism_irregular.cpp -o /tmp/seven-irregular
    /tmp/seven-irregular

The checker uses [outward integer arithmetic](band.hpp). It accepts the completed center of the construction, excludes the reversed pair, and checks that the exceptional direction really admits the center normal signs at x=y=1, m=(0,0,1). This last control is only a sign test. Single-edge visits 62, pair visits 5,482, leaves 2,743, maximum depth 18. Counts for codes 0–6 are 11, 23, 49, 80, 18, 0, 2,562. There were 414 uses of the incoming tip rejection and zero unresolved boxes.

The proof does not quantify N₀ or exclude wₚ. Independent review should especially check the two different scales at the incoming tip, the orientation at the repeated triangles in §4, and the passage to the closed transition table. The next question is how the exceptional directions on the two rims can interleave.
