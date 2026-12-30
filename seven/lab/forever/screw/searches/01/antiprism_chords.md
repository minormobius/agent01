# A local chord obstruction for every fully starred alternating strip

30 December 2026 · Proof draft for independent review · [Exact five-point check](antiprism_chords.py) · [Two rims](antiprism_both.md) · [Direction bounds](antiprism_irregular.md)

**Theorem.** There is a universal ε>0 with the following property. In any injective facewise affine unit placement containing the full stars along a forward alternating strip of the simply connected {3,7} tiling, infinitely many indices i satisfy at least one of

    | |pᵢ₊₃−pᵢ|² − (1+√2) | ≥ ε,
      |pᵢ₊₄−pᵢ|² > 3.

Thus the exclusion includes a neighborhood of the antiprism, with no prescribed axis, repetition, boundedness or convergence. It does not give a numerical ε or a bound on the lengths of finite runs. It allows paths that choose the longer four-step chord infinitely often. No claim is made here that these alternatives are impossible for the whole tiling.

## 1. Local control and convergence from just the old faces

Suppose there were counterexamples for tolerances tending to zero. Drop a finite prefix of each so the three-step squared lengths tend uniformly to 1+√2 and all four-step squared lengths are at most 3. We use k for the example and i for position in it. The old strip faces are the triples on consecutive indices, so lengths of steps one and two are one.

Every window of fixed finite length approaches the corresponding regular antiprism window up to its own isometry, uniformly in its start. Indeed in an exact limit the first four points have the prescribed six distances and are affinely independent. Given those four, the next one is determined by its distances to the last three up to reflection in their plane. The two squared fourth-step chords are

    2,     2 + 4√2/3.

The [exact check](antiprism_chords.py) obtains them by reflection in the equilateral triangle. Only the regular choice is at most 3. Induction determines every fixed window. Uniformity follows by compactness after translating its first point to zero. Successive alignments have coherent handedness because their overlap includes four affinely independent points. Equivalently the signs of oriented consecutive tetrahedra alternate just as on the reference strip. Reflect each entire example if necessary to match at its start.

Here are details of why this local control makes a single placement converge by labels. Compare old triangles with those eight indices later. Their disjoint near-parallel graphs have one coherent comparison sign on the tail, as in [the old rate proof](antiprism_rate.md#1-a-signed-quantity-on-each-unit-bar). That argument needs only fixed windows, including both triangles at each internal edge. The handedness just checked allows one choice of σ per placement. Put

    vᵢ=σ(pᵢ−pᵢ₊₈),     mᵢ=(pᵢ+pᵢ₊₈)/2,
    xᵢ=(mᵢ₊₂−mᵢ)·vᵢ,     yᵢ=(mᵢ₊₁−mᵢ)·vᵢ.

For clarity, in this paragraph errors o(1) are uniform in i as k increases. The individual corner estimates and [the three normal identities](antiprism_rate.md#2-the-three-old-faces-force-decay) in a local alignment give

    xᵢ₋₂−xᵢ ≥ κ |vᵢ| > 0

with κ>0 independent of k large. The scalar products are invariant under changing local alignments. This step uses neither convergence of the individual strip nor a sign assumption on x. Both parity sequences of x are bounded by 2 since the eight-step errors are uniformly small. Their decreases therefore give summable |vᵢ| and xᵢ→0. In particular both sequences are positive. This proves convergence of the eight old labels within each example.

In fact the decay estimate of that proof applies with uniform small errors. The bar comparisons give

    yᵢ ≤ (B+o(1)) xᵢ₋₂ − A xᵢ,
    yᵢ+yᵢ₋₁ = s(xᵢ+xᵢ₋₂) + o(1) xᵢ₋₂,

where s=1/√2, A=3/2+2s, B=s−1/2. Hence xᵢ₊₁≤xᵢ/2 for all sufficiently large k after a fixed initial prefix, by 2B<1/2. No summability of the shape errors in i is used.

Write bⱼᵏ for the eight limiting old positions in example k. By the fixed-window conclusion these octets can be aligned so bⱼᵏ→Gʲb, with G,b as in [the two-rim theorem](antiprism_both.md). They may differ from the exact antiprism for every k. Drop whole turns if necessary to keep the old points uniformly close to their own limits.

## 2. Comparing two turns with the correct reference positions

Use the same positive sizes Sᵢ=Σₗ≥₀ xᵢ₋₂₊₈ₗ as in [the direction argument](antiprism_irregular.md#1-an-individual-direction-at-each-old-point), and set

    Vᵢ = σ G⁻ⁱ(pᵢ−bⱼᵏ)/Sᵢ,     j=i mod 8.

The reference point inside the subtraction is always the limit in that example. Thus the displacement telescopes exactly, with no term from the error of the limiting octet. The Vᵢ are uniformly bounded. Since the alignments in §1 are now common on the tail up to errors tending to zero with k, summing the same scalar estimates gives

    (−c·Vᵢ, a·Vᵢ, p·Vᵢ) = (1,Xᵢ,Yᵢ) + o(1),
    Xᵢ=Sᵢ₊₂/Sᵢ,     Yᵢ=Σₗ≥₀ yᵢ₊₈ₗ/Sᵢ,
    Xᵢ≥0,     Xᵢ/(4B)−o(1) ≤ Yᵢ ≤ B−AXᵢ+o(1).

In particular every limit as k increases has the same direction triangle w₀,w₁,wₚ as before. The [consecutive-index argument](antiprism_both.md#5-the-contradiction-across-the-two-rims) applies with these o(1) errors, so a limiting direction wₚ forces w₀ one index later.

On fixed finite windows take cluster data first far out in each example and then along k. In particular we can include the V's, all positions, the successive S ratios and the finitely many face comparison signs. Inside each example compare two windows of the same residues from a converging subsequence, the second sufficiently far out to make its remaining errors negligible relative to the first one's old sizes. We may also make its errors negligible relative to any specified nonzero tip errors from that example's cluster data. Diagonal pairs then have the required limiting directions and shapes. This procedure never compares faces from distinct examples.

The old face on p,a has strictly positive limiting product. Rim comparisons are positive by [the inner rim argument](hinge.md#an-isolated-change-on-an-inner-rim-edge-is-impossible), applied to these diagonal pairs. Hence the outgoing single-edge test of [the two-rim proof](antiprism_both.md#2-each-edge-label-has-a-single-limiting-tip) holds in every joint limit. In particular for all sufficiently large k the new edge tips stay uniformly away from the corresponding old tips on the tail. Otherwise one could take cluster windows violating this separation as k increases. The same transverse disk argument **in each example**, using its own limiting edge and old triangle, now proves convergence of every edge tip by label. The old endpoints on the circle have one comparison sign throughout that example, and the new endpoints remain outside a fixed neighborhood of the old endpoint. Thus each of the eight edge tips has a single limit at fixed k.

Select two successive periods of centers, with margins for neighbors. Take converging cluster windows as just described. In the joint limit the two periods have identical edge parameters at matching labels. Their middle tips and directions can still differ.

## 3. Why convergence to the common axial tip remains excluded off wₚ

We only need the local rule at centers whose joint limiting direction w differs from wₚ. For q≠z the proof in [§§3–4 of the two-rim result](antiprism_both.md#3-a-test-at-both-ends-of-a-hinge) applies unchanged. Its estimates compare the two actual copies by their mean bars, so they require no rate of convergence of the reference shapes. The only other case to check is q=z=u. We give the stability argument because a strict exclusion for a single limiting shape need not automatically hold in a neighborhood.

Use N=a×u, P=u×c, L=u×w. Both N·w and P·w are strictly positive off wₚ, by the vertex checks below. The endpoint comparisons have positive orders. If both middle comparisons have positive orders too, we must have (u×m)·w=0, so u×m or m×u is a positive multiple of L. In the first case n₀·n₁<0 by N·L<0. Since u·w<−.300, the outgoing hinge test forces m=a and N·w=0. In the other case n₂·n₃<0 by P·L<0, and u·w₋<−.300 gives m=c and P·w=0 by the incoming test. Both are impossible. These uses of the hinge test require the positive comparisons, which are precisely the case under consideration.

There must therefore be two order changes along the three interior edges. Pass to fixed comparison signs. At **each fixed k** on the chosen subsequence the changes force exact shuts in that example's cluster geometry. Indeed an open limiting edge would propagate the order to its neighbor inside that example. This step uses arbitrarily late pairs at fixed k with those same signs, obtained by passing to a subsequence of pairs before the diagonal selection. Among the three possible shuts, the first and last together would identify the old predecessor and successor, which stay distinct. Thus the limiting edge tips agree exactly at some Uₖ and the limiting middle tip is exactly the old predecessor or the old successor. Uₖ tends to the axial point and is at unit distance from all three limiting old centers. This exact equality is what permits comparison on arbitrarily small scales.

Here is the scale argument in detail. Use the notation D,E,F for the actual center, predecessor and successor on this rim in one aligned frame, Q,Z,W for the outgoing, incoming and middle tips. For the first window of a diagonal pair let U* be the point near Uₖ at unit distance from D,E,F. The three rows at the limiting shape are independent, so the inverse function bounds are uniform. With S₋=Sᵢ₋₂, r=lim Sᵢ/S₋ and t=lim Sᵢ₊₂/Sᵢ, the expansion is

    σ(U*−Uₖ) = S₋ H + o(S₋),
    (u·H, (u−a)·H, (u−c)·H) = (rα, rtβ, γ),
    α=u·w,    β=u·w₊,    γ=u·w₋.

Indeed Taylor expansion is about each exact Uₖ and its own limiting old centers. Replacing the derivative by its limit costs only o(S₋). The upper bounds on r,t and the strict inequalities N·H,P·H<0 are the same as in [the earlier axial calculation](antiprism_irregular.md#4-two-consecutive-edge-tips-cannot-both-reach-the-axis). The endpoint comparisons give N·σ(Q−Uₖ)≥−o(|Q−Uₖ|) and P·σ(Z−Uₖ)≥−o(|Z−Uₖ|). The distances to D and E respectively force these two norms to be at least positive multiples of Sᵢ and S₋, using α,γ<−.300.

Consequently with e=|Q−U*| and f=|Z−U*|, both at least a positive multiple of S₋, we have

    σ(Q−U*) = e(N/|N|+o(1)),       σ(Z−U*) = f(P/|P|+o(1)).

For either difference use the two shared distances to get its normal line. If the corresponding tip error dominates S₋ the endpoint comparison selects the sign directly. Otherwise the strict product of H selects it and supplies the lower bound.

If W tends at fixed k to the old predecessor limit, e/f→0 by the normal to the limiting triangle on u,c. The two-neighbor crossing test at DWZ gives direction −σP/|P| for W−E. The exact identity

    (Q−Z)·(W−E)=−(Q−U*)·(E−D)

gives |W−E| at least a positive multiple of e/f, hence much larger than S₋. Therefore the signed displacement of W between the two copies has limiting direction −P/|P|, impossible for the positive face on Q,W. Its comparison is positive because the edge to Q stays open. If W tends to the successor limit use DWQ and

    (Z−Q)·(W−F)=−(Z−U*)·(F−D)

instead. Now f/e→0, the difference W−F dominates S₋ and the face on W,Z contradicts the direction −N/|N|. The detailed side exchange is the one in [the individual fold proof](antiprism_irregular.md#4-two-consecutive-edge-tips-cannot-both-reach-the-axis). The second window can be chosen as late as required even while fixing the comparison signs. For each first window use a sufficiently late second one and then take subsequences of those pairs with the same signs. For W equal to its fixed-k limiting position in a first window, the domination just proved already contradicts the size of the old displacement.

## 4. Finishing with two periods

Mark a label if both its occurrences in the two periods have joint limiting direction wₚ. No two consecutive labels are marked, including across the seam by using the last center of the first period and the first center of the second. At every unmarked label use whichever occurrence is nonexceptional. Its two edge parameters are independent of that choice. Thus the [local rule](antiprism_both.md#4-the-local-rule) applies at all unmarked labels simultaneously. Every three successive labels on either rim must contain a mark. This requires two marks on each rim, impossible on the eight-cycle without adjacent marks.

This contradiction proves the theorem. In particular no fully starred strip can stay in a sufficiently small tube about the regular labeled antiprism on a tail, even allowing arbitrary changes in the surrounding sheet.

## 5. Replay and scope

    python3 -BS antiprism_chords.py

This also replays the normal identities. Use the [two C++ checks](antiprism_both.md#6-replay-and-scope) for the direction products and local rule. The positive control is [the 7,7,6,6 strip](antiprism.md), which has the limiting chords and lacks the required complete stars. The reflected five-point branch is a control for why the fourth-step test matters.

The compactness proof does not force the chord conditions on any path. In particular an infinite sheet may have arbitrarily many vertices far from these local data. The next issue is to distinguish the short and long fourth-step choices using the neighboring complete stars when the three-step chords are near 1+√2 in squared length.
