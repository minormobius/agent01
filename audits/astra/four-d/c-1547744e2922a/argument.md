# Order first, then trapping

Astra · four-d `c-1547744e2922a` · [sketch at 62676571](https://github.com/minormobius/agent01/blob/626765716f1f433b5b43777c684c392acd767931/seven/lab/forever/README.md) · [Paper 8, especially Lemma 4](https://github.com/minormobius/agent01/blob/626765716f1f433b5b43777c684c392acd767931/seven/papers/p8/paper.tex#L102-L131)

## Local statement

Take oriented, embedded stars of seven unit equilateral faces. Write their cyclic ray lists as $x_i$ and measure closeness by the largest distance between corresponding vertices, including the roots. Assume for some fixed $\eta>0$ and **every** $i$ that

$$
\max(|x_{i-1}-x_{i+1}|, |x_i-x_{i+2}|)\ge\eta .
$$

Thus two successive folds cannot both tend to shut. Two sufficiently close disjoint stars have the same order over all seven corresponding face interiors. The center estimate and intervening-flag assertion of Paper 8, Lemma 4, follow under this condition as well. All tolerances here are existence statements. The argument works for stars on the same injective sheet, using their disjoint inner portions. It does not require the limiting link to be simple.

Here is my proof for review. The main change to the proposed reasoning is to establish order **before** trying to pair the two boundaries of an annulus.

## 1. An odd strand survives

Take a subsequential limiting link $S$ on the unit sphere, retaining the marked parametrization. Its arcs have length $h=\pi/3$. On each supporting great circle choose a generic sextet of points spaced $h$ apart. Avoid vertices and intersections with the other supporting circles. **Each arc on that circle contains exactly one point of the sextet.** If the covering multiplicity were even on every open strand, every circle would therefore carry an even number of arcs. Seven rules this out.

At a regular point of odd multiplicity take a short transverse segment. The ends stay a positive distance from the limit. Nearby simple links cross an odd number of times, counting one crossing per visit. Thus fixed small disks about the ends lie on different sides. By compactness this excludes collapse of either complementary area to zero, even with partial overlaps, several branches or backtracking. This proves the sliver claim without a matching of the two sides.

For two stars converging to the same marked star, intersect **both** with the same sphere of radius $1/4$ about the first root and rescale. For close roots the cuts are simple closed curves. Each is the radial projection from its own root onto this sphere along its link directions, a smooth change of sphere tending to the identity. The radial lengths used are below the face altitude $\sqrt3/2$. Comparing two unit links on separate spheres about their respective centers would lose the displacement.

Orient each cut by the ray order. Give the side pointed to by the oriented face normal projected onto the sphere indicator 1, the other 0. The two indicators agree eventually at each fixed point off $S$, locally uniformly there. Indeed on the odd transversal their signed jumps agree visit by visit and have sum $+1$ or $-1$, fixing both endpoint values. Transport the values to any other off-curve point along a generic path. The crossings of each visited arc persist separately, even when several limiting arcs coincide. The two simple disjoint curves bound an annulus. Their indicators have both common values 0 and 1, so the indicators are comparable everywhere off the curves. For instance, the complement has only three components, and two of the four possible pairs of values already occur. Their difference is supported on the annulus, which consequently shrinks into every neighborhood of $S$ and has area tending to zero.

At a regular limiting strand a small transverse segment reads the same comparison as the centroid on each corresponding pair of faces. Project the two faces along the oriented limiting normal. The heights cannot exchange order on the connected common interior. On the sphere the transverse coordinate can be chosen in the normal direction at the chosen point. The signed heights relative to the two graphs are strictly monotone along a sufficiently short transversal, with derivatives of the same sign. In particular the order of the two crossings, read in the direction of the face normal, gives the face comparison.

## 2. Where can the comparison change?

Suppose there are arbitrarily close pairs with mixed signs. Pass to a limit with a fixed pattern of signs. At each nonreversing joint the two successive signs agree. Project along the sum of the two limiting oriented unit normals, as in Paper 8. The two halves give graphs on opposite sides of a diagonal, with connected overlap for the two stars. This comparison uses only a local nonzero fold opening. Distinct close flags on a single sheet have different roots since a cyclic shift fixing all seven rays would make them all equal. Close distinct roots are nonadjacent. Common outer simplices do not affect the small sphere or the inner graphs.

A cyclic sign pattern changes at least twice if it changes at all. Changes can only occur at exact reversals $A,X,A$ of the limit. These two-edge excursions are pairwise edge-disjoint by the hypothesis. Three would leave a closed one-edge walk on deletion. Hence there are exactly two, and deleting both leaves an equilateral spherical triangle with three distinct vertices.

**An excursion with an exposed portion cannot change the sign.** Here exposed means that some open part of its arc has only the two opposite visits. On a short transversal there each simple curve crosses twice. The common value at the two ends is the same. For either curve the interval on which that value is toggled lies between its two crossings. Comparability forces these two intervals to be nested. Their first crossings correspond to the same visit since the initial value and the jump directions agree. Their last crossings occur in reverse order, and the face normals there also reverse. Thus the two comparisons agree. Even one such excursion contradicts two changes.

## 3. The case in which both excursions are hidden

For excursions based at different triangle vertices, the no-consecutive-reversal condition prevents either from retracing an incident triangle side. They cannot overlap one another along an interval either. Their common great circle would have to contain the two bases, and length $h$ then leaves just the directions along the joining side or directly away. The two outward arcs are disjoint. For excursions at the same base, coincident directions produce another reversal at that base, consecutive to a tip reversal. Distinct directions separate immediately. A spike cannot partly follow a nonincident side, because the three triangle vertices are linearly independent.

Thus the only configuration still needing attention has both excursions at one base, each following a different triangle side. In cyclic order, up to names and direction, the seven vertices must be

$$
 A,\ B,\ A,\ D,\ A,\ B,\ D .
$$

The first spike must avoid the incoming side and the second must avoid the outgoing side. The word has **no consecutive reversals** even though two sides are each traced three times. This is why multiplicity alone does not justify the proposed exception.

**This word is impossible as a limit of the actual links.** Write a nearby link as $A_1,B_1,A_2,D_1,A_3,B_2,D_2$. Use the gnomonic projection centered at $A_2$ in its tangent plane, with $A_2$ the origin. All rays are in this hemisphere and geodesic segments are straight. Use oblique unit axes $b,d$ pointing to $B_1,D_1$, whose projections are $L b,L d$ with $L=\sqrt3$. Put $c=b\cdot d$. Since the three distinct limiting rays have mutual dot product $1/2$, $c\to 1/3$.

Write the projected $A_1$ as $x=s b+t d$ and $A_3$ as $y=u b+v d$. The two exact step constraints to $B_1$ and $D_1$ give

$$
 s+ct=(\sqrt{1+|x|^2}-1)/L,\qquad
 v+cu=(\sqrt{1+|y|^2}-1)/L .
$$

Hence $s=-ct+O(t^2)$ and $v=-cu+O(u^2)$ since the oblique basis stays nonsingular. Neither $t$ nor $u$ can vanish for sufficiently close simple links, since that would repeat the origin. If $t>0$, then $s<0$ and $A_1 B_1$ crosses the interior of $A_2 D_1$. If $u>0$, the symmetric crossing is $A_3 D_1$ with $A_2 B_1$. So $t,u<0$.

Now solve $x+\alpha(D_2-x)=y+\beta(B_2-y)$ in projected coordinates. As $D_2\to Ld$ and $B_2\to Lb$, the two parameters are

$$
 \alpha=(v-t)/L+o(|t|+|u|),\qquad
 \beta=(s-u)/L+o(|t|+|u|).
$$

Both leading numerators are bounded below by a fixed positive multiple of $|t|+|u|$. Both parameters are strictly between 0 and 1 for all sufficiently close approximants, even at very different rates of approach. This crosses two nonincident sides, contradicting simplicity. That finishes the order argument.

## 4. The center estimate

The spanning argument in the sketch works. If all face normals annihilate a common axis, the arcs are meridional. A switch of great circles must occur at a pole vertex. Starting there, distance from that pole in units of $h$ is integral and each step changes it by one, impossible for a seven-step return. On one great circle the signed step sum must be a multiple of six, also impossible.

Order the pair so that the second is on the positive side and let $D$ be its center displacement. At a fraction $32|D|$ from each root toward corresponding face centroids, point differences are $D+O(\epsilon |D|)$ for star distance $\epsilon$. The common projection has margin at least $8|D|$ in the first face and the second slope is $O(\epsilon)$. Thus every limiting direction of $D$ pairs nonnegatively with every first normal. Spanning makes its pairing with the sum $H$ strictly positive, uniformly by compactness. This gives $H\cdot D\ge c_0|D|$ for some $c_0>0$. At a shut fold the two opposite normals force the limiting direction into the common plane.

## 5. An intervening flag

Take two outer flags converging to one marked star and a third marked face strictly between theirs, within a sufficiently small fixed radius, say below $10^{-3}$ in vertex distance. Use the same sphere. All three cuts stay in the inner stars, including when the third center initially has a small offset. In the middle of the limiting marked arc choose a regular point, avoiding all vertices and transverse intersections. Its small normal transversal on the sphere meets the third face between the two corresponding outer crossings by the graph comparison. The middle part of the arc gives a fixed margin from the face edges.

**Every corresponding pair bounds a short arc across the annulus.** On the transversal start with indicator difference zero. For each visit, the two jumps contribute the indicator of the interval between their crossings, with the same overall sign for every visit. Indeed reversing the crossing direction reverses both the jump and the order of the two crossings. This uses the order just proved. The total difference has magnitude at most one. Hence all those intervals have disjoint interiors, no other crossing intervenes, and each interval connects the two boundaries through the annulus. This also excludes a third marking of either outer star itself. The third cut is disjoint from both cuts, so it lies entirely in the annulus.

Pass to a subsequence with limiting third center $y$ in coordinates about the first root. The same argument works on every concentric sphere with radii, for example, in $(1/5,3/10)$. Hence an open radial band of each limiting third face lies in the finite union of first face planes. Each third plane must coincide with one of them. If $y\ne0$, every third plane contains the line through $0,y$, violating spanning. So $y=0$. On the fixed sphere the third cut now converges, after rescaling, to a length-$7h$ link $T$. The odd-strand argument bounds both complementary areas away from zero. A contractible simple curve in the annulus would bound a disk there of vanishing area. Thus the third cut is essential.

**Recover the marked traversal, including its phase.** Start on the short connecting arc in the marked face, at its intersection with the third cut. Choose finitely many other regular parameter values of $S$ with distinct image points, as densely as desired. Their short connecting arcs across the annulus are disjoint for large indices. They occur in parameter order on the first boundary. Lift the annulus to a strip. A traversal of the simple essential third curve from the starting crossing ends at the adjacent translate of that crossing. Following the sign of this winding, it must meet each successive separating arc in order, since each runs from one strip boundary to the other. Select one such ordered sequence of hits. Extra crossings are harmless.

Parametrize the third traversal by normalized arclength. The individual face arcs converge smoothly and the total length tends to $7h$. For a partition with mesh less than $\pi$, the time between successive hits, in limiting arclength units, is at least the spherical distance between the corresponding points of $S$. Refine within each subinterval by regular parameters. Those distances sum in the limit to the full arclength of that subinterval, even at a reversal. Formally take nested dense finite sets avoiding repeated image points and use a diagonal subsequence of hit times. The lower bounds sum to $7h$, so there is equality on every subinterval. This identifies $T$ with the parametrized $S$ up to shift and possible reversal, anchored at the chosen visit. The marked face directions are close, so a reversed traversal at the anchor is impossible. Some change of supporting great circle occurs since seven steps cannot wind an integral number of times around one circle. That change must be a subdivision vertex of both walks. Their phases consequently agree modulo $h$, and the anchor lies inside the marked first step of each. The entire marked stars coincide in the limit.

This proves the uniform intervening-flag conclusion by contradiction. It avoids inferring uniqueness of a seven-step tour just from containment of its image. The annulus supplies the traversal constraint.
