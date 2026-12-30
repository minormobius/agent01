# A sharp rate for winding onto the square antiprism

30 December 2026 · Proof draft for independent review · [Identity checks](antiprism_rate.py) · [Construction](antiprism.md) · [Complete-rim exclusion](antiprism_limit.md)

**No rate, motion directions or added triangles are assumed.** Take an embedded unit alternating strip of triangles on consecutive triples of vertices pᵢ, affine on faces, i≥0. Suppose only that

    pᵢ − Gⁱb → 0,

using the regular square antiprism of [the construction](antiprism.md#2-the-old-strip-moves-by-an-exact-functional-equation). Here G rotates by π/4 and reflects the vertical coordinate, b=(s,0,√s/2), s=1/√2.

Put A=3/2+2s, B=s−1/2, M=3/2+3s. Let ρ be the unique positive root of

    B = ρ/2 + Aρ² + Mρ³.

Then .18082237574069650 < ρ < .18082237574069651. In particular ρ⁸ is about .00000114292404 per turn.

**Theorem.** There is a single vector d, possibly zero, such that

    pᵢ = Gⁱ(b + ρⁱd + o(ρⁱ)).                                      (1)

The exponential upper bound is sharp for the old strip. Every constant rate between zero and ρ, endpoints excluded, occurs with a nonzero leading vector at that rate. If all sufficiently late stars on **either one rim** are complete then necessarily d=0 in (1).

The last assertion uses [the full-rim theorem](antiprism_limit.md). The rest uses only three sectors per center and elementary linear inequalities. A zero leading term still permits irregular approaches. Even for complete rims this argument gives no strictly smaller universal exponential bound.

## 1. A signed quantity on each unit bar

Compare the strip with itself eight indices farther along. Each face and its neighbors are disjoint from their counterparts. The open old adjacencies give a single comparison sign on the tail. Indeed the three-step chords tend to length √(1+√2), so successive limiting faces never coincide. As in the [centroid comparison](local.md#2-why-disjoint-copies-give-weak-angular-order), the sum of two adjacent oriented unit normals gives a common graph direction near an interior point of the shared edge. This propagates the sign along the strip. Only eight limiting charts are involved.

Choose σ=±1 to make the displacement from one copy to the other positive in this order. Set

    vᵢ = σ(pᵢ−pᵢ₊₈),      mᵢ = (pᵢ+pᵢ₊₈)/2,
    xᵢ = (mᵢ₊₂−mᵢ)·vᵢ,    yᵢ = (mᵢ₊₁−mᵢ)·vᵢ.

The same xᵢ,yᵢ result on replacing vᵢ by the displacement at the other endpoint, by subtracting the two squared lengths of the corresponding bar. Write Dᵢ=G⁻ⁱvᵢ. In this frame the four spokes to indices i−2,i−1,i+1,i+2 tend respectively to

    c=(−s,−s,0),  t=(1/2−s,−1/2,−√s),  p=(1/2−s,1/2,−√s),  a=(−s,s,0).

The change of handedness under G accounts for the alternating face orientations. Let Eᵢ be the maximum of |pⱼ−Gʲb| from i−2 through i+10. The three raw oriented normals n₀=c×t, n₁=t×p, n₂=p×a satisfy

    nⱼ·Dᵢ ≥ −O(Eᵢ)|Dᵢ|.                                             (2)

For example, project onto the limiting face plane and start at the midpoint of the two projected copies of the vertex. Move 2|Dᵢ| along the limiting inward bisector. This is inside both projected faces for sufficiently late i since the angles converge to π/3 and |Dᵢ|→0. The graph slopes are O(Eᵢ), giving (2) by comparing the heights there. This is uniform over the tail and uses no ratio of neighboring speeds.

## 2. The three old faces force decay

In coordinates X=a·D, Z=−c·D, Y=p·D, the three scalar products nⱼ·D divided by the positive constant 2^(1/4) B are

    −A X + B Z − Y,
    −A X + (3/2+s) Z + Y,
       X/2 + M Z − Y.                                               (3)

Their weighted sum with weights 1,2,1 is (4+6s)(Z−X). The normals are independent. Hence on the unit sphere where all three products are nonnegative this sum has a strictly positive lower bound. By (2) and convergence of the mean bars, for some fixed k>0 on the tail,

    xᵢ₋₂ − xᵢ ≥ k |Dᵢ| > 0.

Here the last strict sign follows from injectivity. Since xᵢ→0, both parity sequences are positive and |Dᵢ|≤xᵢ₋₂/k.

We can now replace X,Z,Y in (3) by xᵢ,xᵢ₋₂,yᵢ up to O(Eᵢ xᵢ₋₂). Also p−t=s(a−c), giving

    yᵢ+yᵢ₋₁ = s(xᵢ+xᵢ₋₂) + O(Eᵢ xᵢ₋₂).

The first inequality of (3) gives yᵢ ≤ B xᵢ₋₂ − A xᵢ + O(Eᵢ xᵢ₋₂). Use it also at i+1 in the last identity shifted by one. This gives yᵢ ≥ xᵢ₋₁/2 + M xᵢ₊₁ − O(Eᵢ₊₁ xᵢ₋₁). In particular, after reindexing, there are nonnegative errors εⱼ=O(Eⱼ₊₂+Eⱼ₊₃) tending to zero with

    (B+εⱼ)xⱼ ≥ (1/2−εⱼ)xⱼ₊₁ + A xⱼ₊₂ + M xⱼ₊₃.                    (4)

Dropping the last two terms already gives xⱼ₊₁≤xⱼ/2 eventually, since 2B<1/2. Thus |Dᵢ|=O(2⁻ⁱ). Summing the displacements along indices i,i+8,… up to the limiting position shows that Eᵢ=O(2⁻ⁱ) as well. In particular the errors in (4) are summable.

## 3. The threshold has a well-defined leading vector

Put Xⱼ=xⱼ/ρʲ and (a₁,a₂,a₃)=(ρ/2,Aρ²,Mρ³)/B. These coefficients are strictly positive with sum one. Equation (4) and the bound on xⱼ₊₁/xⱼ give

    a₁Xⱼ₊₁ + a₂Xⱼ₊₂ + a₃Xⱼ₊₃ ≤ (1+O(εⱼ))Xⱼ.

Consequently

    Hⱼ = Xⱼ + (a₂+a₃)Xⱼ₊₁ + a₃Xⱼ₊₂

satisfies Hⱼ₊₁≤(1+Cεⱼ)Hⱼ for some C>0. Divide by the cumulative product of these factors through j−1. The result is nonnegative and nonincreasing. The product converges to a positive finite number, so Hⱼ converges and Xⱼ is bounded.

In fact Xⱼ converges. Take a subsequence approaching its limsup, with the next three values also converging. Since Hⱼ₊₁−Hⱼ→0, the limsup is the positive weighted average of those next three limits. They must all equal it. Thus the limit of Hⱼ is (1+a₂+2a₃) times the limsup. The same proof at the liminf gives equality.

Returning to the two bounds on yᵢ, after division by ρⁱ they have the same limit by the defining cubic. Hence yᵢ/ρⁱ converges too. The three independent scalar coordinates a,−c,p now show that Dᵢ/ρⁱ tends to a vector d₀. Finally

    pᵢ−Gⁱb = σ Gⁱ Σₖ≥₀ Dᵢ₊₈ₖ

by telescoping. The geometric series gives (1) with d=σd₀/(1−ρ⁸). When d≠0 this is precisely the forbidden expansion for a complete rim.

## 4. Why the rate is sharp

Choose 0<r<ρ. Use the analytic construction of [the old strip](antiprism.md#2-the-old-strip-moves-by-an-exact-functional-equation) with this r. The linear perturbation argument still works since 3√3 r < 1. With R=G⁻¹, its leading vector is w=(p−rRp)×(a−r²R²a). The exact identities include

    −c·w = 2^(−1/4)(1+r),
    w_z = B(1−r)(1−2sr+r²),
    n₀·w = B (B−r/2−Ar²−Mr³).

All three quantities are strictly positive. Also a·w=r²(−c·w), p·w=sr(1+r²)(−c·w)/(1+r) by the bars. The other two rows of (3) are strictly positive by substitution, using r<.181. The three projected old steps therefore turn positively, each by less than π. The determinant from the first spoke c to the last a is −w_z<0. Hence the total is between π and 2π. The old fans project injectively. The antiprism base itself embeds by [the finite check](antiprism.md#4-what-the-finite-checks-certify), or directly by convexity. The [local lift argument](antiprism.md#5-why-this-checks-infinitely-many-turns) gives an embedded forward strip with a nonzero leading vector at rate r. No smaller exponential bound can hold for all old strips.

## 5. Replay

    python3 -BS antiprism_rate.py

The checker works in the basis 1,t,t²,t³ for t the positive fourth root of 2. It verifies (3), the radial combination and the three polynomial identities of §4 by exact evaluation at four distinct points for degree at most three. The root and eighth-power bounds use rational comparisons. The next question is whether a complete rim forces occasional ratios of consecutive bar displacements to tend to zero, or a different kind of instability in the leading directions.
