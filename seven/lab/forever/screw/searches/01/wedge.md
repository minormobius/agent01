# A folded edge blocks recurrence of every locally projecting four-edge band

30 December 2026 · Computer-assisted proof draft for independent review · [Four-site test](wedge.hpp) · [Shape cover](skew.cpp) · [Small rational replay](wedge_control.py)

**The viewing direction is now a condition on the eight old triangles alone. There is no restriction on the actual directions in which layers separate.** A single fold is enough for the contradiction. One neighbor of the fold forces it to open on a particular side. In two disjoint copies the creases must then move in the opposite order from that required by the bars.

## 1. Statements

Use the eight equilateral unit triangles of [the band](hinge.md#1-what-comes-from-two-copies), or the [unrolled strip](strip_return.md) of the simply connected tiling. Positions in the band are the eight labels of the strip modulo 8. Call a band admissible here if its eight old three-sector fans project locally injectively in a common direction. In fact we allow the following larger class.

* No internal edge folds shut, meaning that the two opposite tips are distinct.
* With a coherent orientation of the faces, each old three-sector fan has [weak angular order](local.md#1-the-local-statement) for its own unit view. These eight views lie within chord distance 1/20000 of one unit vector.

Take the closure of this class in labeled coordinates. No viewing condition is imposed on any additional triangles.

**Theorem.** There exists ε>0 with the following property. Take two disjoint embedded exact unit copies of the patch of full seven-stars on the eight band vertices. Alternatively take the full stars on sixteen consecutive centers of the unrolled strip. All faces are affine. If the old positions in the first copy are within ε of the corresponding labels of a band in this closed class, at least one pair of corresponding vertices of the two patches differs by at least ε. For the strip use all old positions from two indices before the centers through two after. There is no constraint on displacement ratios, directions or additional shut folds.

Thus a converging strip of this type cannot be completed in infinitely many disjoint layers. The old band used for comparison may even vary between occurrences. In a bounded region there can be only finitely many disjoint occurrences with a marked vertex there. In graph balls of radius n in an injective Seven sheet their total number is O((n+1)³), by [packing and bounded degree](chain_force.md#5-consequences). The proof gives no numerical ε.

**Smaller test for 07.** Take just nine old positions in order

    B₋ S C T D P A R B₊

at indices −2 through 6, each independently within **1/1500 per coordinate** of the point indexed modulo 8 in [the eight input triples](chain_force.py). Require the three complete seven-stars at C,D,A. There is a uniform positive separation at some corresponding vertex between disjoint embedded unit copies of this patch, in arbitrary directions. Each occurrence may use its own rigid alignment for the box test. This strengthens [the earlier five-star proof](chain_force.md) with different calculations. The two B's are distinct abstract vertices and need not agree in space. All the additional tips can vary freely. The stated radius is a tolerance on the old shape, not an estimate of layer separation.

These results leave open a single static completion, other bands and whether any such geometry is forced in Seven.

## 2. A local inequality from nesting

We prove an inequality for two disjoint approaching copies with the same labeled limit. A face comparison is positive when the second face is above the first in the direction of its oriented limiting normal, measured near its centroid. By the [corner estimate](local.md#2-why-disjoint-copies-give-weak-angular-order) every limiting unit displacement direction at one of its vertices has nonnegative normal product. This applies to individual triangles even if other triangles coincide in the limit. Positive order holds across the common interior of the two projected faces since the projections are convex, the graphs are disjoint and the comparison persists under a small change of view.

Take three consecutive sectors at D with spokes to q,C,T,P. Suppose the edge DC shuts, so q=T in the limit. Assume positive comparisons on the two faces at DC. In what follows choose right-handed coordinates for the cross products used to specify those comparisons. Write

    c=C−D,   t=T−D,   p=P−D,   N=t×c,   h=√3/2,   e=(t−c/2)/h.

Let v be the limiting unit displacement at D. The two normals are opposite, so N·v=0. We claim

    |P−C|² < 3/2    implies    (p×c)·v ≤ 0.                         (1)

If N·p=0 this is immediate. Otherwise reflect space and exchange the two copies together if needed so N·p>0. This preserves the signs of all comparisons and the scalar in (1).

### Which side is open

In either approaching copy the normalized difference q−T tends to −N/h. To see this, each subsequential limit must be one of ±N/h by the equal distances to C and D. If it is +N/h, expand it as

    α t + β p − γ c.

Then β>0 by taking the product with N. Dotting with c−t/2 gives

    3γ/4 = β (3/4 − |P−C|²/2) > 0.

As in the [crossing test](hinge.md#1-what-comes-from-two-copies) the strict signs persist on the actual basis. For τ=|q−T| we obtain

    (q−D)+τγ c = (1+τα)t+τβ p

using the actual coefficients and vectors. Scaling the common vector down gives an interior intersection of DqC and DTP, impossible. This selects the negative sign in both copies.

### Which crease is inside

Use coordinates (s,x,y) adapted to the **first actual** hinge, with origin D₁. The three axes are c₁, e₁ and −N₁/h as above. The first old face has height zero, and the new one has positive height just inside the hinge. The same relative order holds for the second pair of faces, since its q−T also approaches the negative normal direction after normalization. More explicitly, at the second q the height above the second old plane has that strict sign. The difference between the two plane heights vanishes on the projected second crease and is positive on the inward side. The two positive comparisons use respectively the positive and negative y directions on the old and new faces. Thus throughout their common projected interior the heights obey

    old₁ < old₂ < new₂ < new₁.                                       (2)

Put r=|D₂−D₁|>0 and slice at s=4r. In this slice each pair of projected triangles extends from its crease to beyond x=2r for sufficiently late copies. Indeed after division by r the origins are at zero and at some vector of norm one, passing to a subsequence. The projected sectors converge to translates of the sector spanned by (1,0) and (1/2,h). The point (4,2) is strictly inside both since for the translated sector the relative s is at least 3 and the relative x is between 1 and 3. The opposite sides of the triangles recede to infinity. Each crease reaches the slice in its relative interior and is the left endpoint of both its projected intervals.

The first crease has x=0. The second must have x>0. Otherwise continue (2) from 2r down to zero. The outer heights coincide there, forcing the two inner heights to equal them by continuity, violating disjointness. The second crease at that slice differs in x from D₂ by o(r), since it is reached along a segment of length O(r) with direction approaching c₁. Dividing by r gives e·v≥0, with no estimate on the speed at C. Now

    (p×c)·v = −(N·p)(e·v)/h ≤ 0.

This proves (1).

## 3. A local sufficient test using four moving vertices

Suppose two disjoint copies of the nine positions and three stars of §1 approach a common labeled limit. Here the letters can denote arbitrary limiting positions. Require every chord three indices apart to be nonzero and nonunit. This prevents internal shuts in the old fan path. Pass to a subsequence fixing all comparisons. By propagation across the internal edges the old signs agree. Choose the order of the copies to make them positive with these oriented faces at D and beyond:

    DCT, DTP, DPA, PRA, ARB.

These orientations alternate with the index along the strip. The [inner rim argument](hinge.md#an-isolated-change-on-an-inner-rim-edge-is-impossible) makes the first added face at each of CD and DA positive as well. It applies because both ends of each edge have full stars. The required distinctness and nonunit tests at C,D,A in either reading are exactly among the three-step chord tests. No condition on the outer tips of the three stars was used.

Use c,t,p as in §2 and define

    a=A−D,    z=A−P,
    n=c×t,    l=t×p,    k=p×a,    h=(R−P)×z,    j=(R−A)×(B₊−A).

Here h denotes a vector. For a reversed reading one may take all cross products in the opposite ambient orientation, with positive comparisons chosen accordingly. Use the four expansions

    p = (1/2)t + u₂ n + u₃ l,
    t = v₁ p + v₂ k + v₃ h,
    z = y₁ p + y₂ k + y₃ h,
    z = r₁ a + r₂ k + r₃ j.

Require that these are bases and that there exists λ>0 satisfying

    u₂,u₃ < 0,    r₂,r₃ > 0,    v₂+λy₂ < 0,    v₃+λy₃ < 0.          (3)

Divide all displacements at T,D,P,A by the largest of their four lengths and take a limit, writing the vectors as U,d,V,W. Their maximum norm is one. The signed products at their incident faces are nonnegative, allowing any subvector to vanish. Subtracting the squared bar lengths in the two copies and dividing by the common scale gives

    t·U=t·d,    p·V=p·d,    a·W=a·d,
    p·U+t·V=(p+t)·d,    z·V=z·W.

Add λ(z·V−z·W) to the left side of the fourth equation, expand and rearrange. With

    g = (v₁+λy₁−1)p − t/2 − λr₁a

this gives

    −g·d = u₂ n·U + u₃ l·U + (v₂+λy₂) k·V + (v₃+λy₃) h·V
            − λr₂ k·W − λr₃ j·W ≤ 0.

If d vanished then all six products would vanish by (3). The first three bars and the bases force U=V=W=0, impossible. Consequently the direction of d is also the individually normalized limiting direction at D.

Require n,l,g independent. We have n·d,l·d,g·d ≥ 0. Thus d is a nonzero nonnegative combination of the three columns of the inverse matrix with rows n,l,g. For **each** column b check

    k·b > 0,    (p×c)·b > 0,    c·b < 0 < a·b,
    |(a×c)·b| < −.35 t·b.                                           (4)

Finally require |P−C|²<3/2 and .67<|A−C|²<.90.

## 4. Why this test excludes the two copies

Conditions (4) pass to the unit direction w=d/|d|. Use [x,y]=(x×y)·w. The [short fan test](twofold.md#1-an-old-fan-with-other-folds-shut) gives [c,a]≤0 since [c,p]<0. The orthogonal projections of a,c have dot product greater than a·c> .55, with absolute determinant below .35 since t is unit. Hence the gap from a to c is smaller than π/3 with cosine greater than

    .55 / √(.55²+.35²) > 1−.67/4.

The old fan has [p,a]>0, so in a weakly ordered star this really is the remaining gap, including the zero-gap case. The spatial angle from a to c is also below π/3.

DA cannot shut, by the strict comparison product [p,a] and the agreeing sign across DA. If DC stays open, use the [backtrack argument](hinge.md#4-force-both-folds-at-c-even-with-extra-folds-present) on the four new sectors. With no shut the star has weak angular order. With a shut between new sectors, deleting a backtrack leaves two sectors with nonnegative signs. Their intermediate projected ray is in the small gap, or is zero and can be assigned there. At zero gap a two-sector path would give coplanar spokes with distinct endpoints at angle 2π/3, impossible. In both counts the [even-sector inequality](collar.md#5-which-corners-fail) contradicts the angle and cosine bounds above.

Thus DC shuts. But [p,c]>0 contradicts (1). This proves the local exclusion. In particular the proof requires no other forced fold at the far end of C.

## 5. Covering the shapes

The small 07 box is checked directly by [wedge_control.py](wedge_control.py) with λ=1/200, using rational intervals for the chords, bases, coefficients, signs and three inverse columns. The coordinates are those of [07 at c980c0f3](https://github.com/minormobius/agent01/blob/c980c0f31f41900dc1f055ef80ab07c39ea37f43/seven/lab/forever/screw/searches/07/fourchain.py). The script needs none of the shape cover below.

For the general statement, first use the [old band reduction](local.md#3-recover-the-shape-bounds-without-a-common-projection) in local mode. This uses only the auxiliary views of the **old** fans. The short fan inequalities follow from their weak order. The internal edges of the bands before taking closure are open, so the divided tests apply. The first cover puts every admissible band in the [smaller domain](skew.md#6-how-the-band-bounds-are-certified), with the allowed relabeling. The conditions of that domain are closed. On passing to the closure we retain a labeling and frame by subsequences, as well as the auxiliary old face signs in their separate views.

In the second cover use the same circle equations, simultaneous contraction and enlarged outer slope tests on the eight old face normals as in [the local proof](local.md). In wedge mode the checker stops before the inner slope tests. It checks all eight three-step chords, |P−C|²,|R−C|²<.90 and the local test in at least one of the two readings

    B S C T D P A R B,       D T C S B R A P D.

After the first reading fails on a box, the second uses reversed cross products. The expansions use Cramer's rule. The code requires y₂<0 and tries λ equal to the larger of zero and the upper bound on v₂/(−y₂), plus ⌊2³⁰/100000⌋/2³⁰. It checks (3) directly. The three columns in (4) can each be multiplied by the positive absolute determinant. The last comparisons use intervals widened symmetrically about zero for the absolute value. An inconclusive test requests another split.

Finally, if the uniform result fails, translate pairs together and take a convergent subsequence by connectedness and the unit bars. Both patches have the same labeled limit. For the small box take a limit of the first alignments after centering and apply that limiting isometry to both patches. For the band take the limiting old geometry as above. On a strip the middle of the selected nine-letter word can be placed among the sixteen centers so that the three required full stars are present. The end labels may denote distinct vertices. In a closed band they agree, which the local proof also permits. We now have the contradiction in §4.

## 6. Replay and review

    python3 -BS wedge_control.py
    (cd ../.. && python3 -BS shadow.py)
    for name in collar skew
    do
        g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all "$name.cpp" -o "/tmp/seven-$name" || exit 1
    done
    /tmp/seven-collar local
    /tmp/seven-skew wedge

The two shape checks make 1,691,012 and 54,643 visits, with 845,508 and 27,324 leaves and zero unresolved. The second has 19,813 leaves passing the sufficient test. The small replay also checks six exact sections through pairs of hinges. The inward shifts give three nested slices. Reversing the endpoint shift gives three crossings. The endpoint displacements there have different orders of magnitude. These are controls for the sign of (2).

Independent review should check the two comparison signs in the slice, the bar multiplier identity, and the dependence of the shape reduction on the auxiliary views. The next obstruction to remove is the hypothesis that the old band itself admits those views. The local test in §§2–4 already makes sense without any such hypothesis.
