# Recurrence forces a specific double fold and a change of order

30 December 2026 · Draft for audit · [The 39 faces and the full-circle proof](fold.md) · [Replay](fold.py)

**Subsequent result.** [Comparing six layers](stack.md) rules out the double fold itself. The reduction here is used by that proof.

**Stronger two-copy conclusion.** Use the same hypotheses and labels as in [section 1](fold.md#1-the-patch-and-the-claims). Take any sequence of pairs of disjoint embedded copies converging to the same placement. In the limit
$$
W=B,\qquad U=Y.
$$
The three consecutive faces $RBY, RYW, RWU$ occupy the same triangle. Exactly two folds at R shut, on $RY$ and $RW$. The centroid order reverses on the middle face relative to the other two, using the prescribed cyclic orientations. No simplicity or positive fold separation is required of the limit.

In particular, for any $\delta>0$ there is a positive separation in labeled placement space if **either** $|W-B|\ge\delta$ **or** $|U-Y|\ge\delta$ for one member of the pair. In any bounded infinite family of pairwise disjoint copies both distances tend to zero. This follows by compactness as in the earlier proof. The conclusion concerns the specified D geometry with the same $10^{-8}$ tolerance at 26 old positions.

The argument below uses the checks in [fold.py](fold.py), now including [lean_low.json](lean_low.json) and [shut.json](shut.json). Run from this directory with assertions enabled.

    python3 -BS fold.py
    python3 -BS fold_test.py

## 1. The two ends of a closing fold

Pass to a subsequence with all centroid orders fixed. Sections 2 through 5 of [the previous proof](fold.md) up to and including the A side use no assumption on the five fold distances. In particular we have positive order on the six added faces at A and B. We retain the notation
$$
(b,c,d,f,e,r,y)=(L,A,B,Y,W,U,V)-R,\qquad
n_1=c\times d,\qquad n_2=d\times f .
$$
The seven letters are in link order. A shut fold at a ray means its two neighbors are equal. At $c,d$ this is impossible by the T bound and $|A-P|>1$.

**Lower bound on the speed ratio.** The [eight additional targets](lean_low.json) are $c$ at A and $-4d$ at B. They use the same two rectangles and error bounds as the previous upper bound. As in [section 6](fold.md#6-motion-along-the-two-spokes), on normalizing on $S$ and R we obtain
$$
a=d\cdot v_R>0,\qquad 4a<c\cdot v_R<(17/2)a .
$$
None of $c,d,f$ can be a pole for this velocity. Their products with $d$ are at least $1/2$.

**Hinge test.** Suppose $e=d$, so $W=B$. If the ordered face $(R,Y,W)$ also has positive order, its limiting normal is $-n_2$. Normalize on $S,R,Y$ together. Both $v_R$ and $v_Y$ pair to zero with $n_2$ by the two opposite normals. The old velocities cannot all vanish. Otherwise the argument of section 6 forces $v_R=0$, and the bars to B and R together with the normal at Y force $v_Y=0$. Thus the speed ratio still holds.

Write $m=d-f/2$, the transverse vector pointing from the hinge line to B. In $v_R=x c+z d+w f$ we have $x=0$ and $w\ge0$. Hence $f\cdot v_R=a/2+3w/4\ge c\cdot v_R>4a$ and
$$
m\cdot v_R<0.
$$
At Y the opposite strict inequality holds. [shut.py](shut.py) appends $-n_2$ at R and Y and $-m$ at Y to the variable force matrix. The four intervals in its certificate cover $0.490\le q\le0.625$ on the surviving branch. By the same $1/50$ residual test as in section 3, all three extra products cannot be nonnegative. This gives $m\cdot v_Y>0$.

Project the two copies onto the common limiting plane of the two faces. Their RY segments must cross in their interiors. Indeed take the signed transverse coordinate perpendicular to the projected first segment, with positive direction tending to $m/|m|$. Relative to the first line, the two endpoints of the second segment have opposite strict signs for all sufficiently late pairs. Dividing these coordinates by the common normalization scale gives limits proportional to the two products just proved. The crossing parameter therefore stays away from both endpoints of the second segment, hence of the first by convergence.

At the crossing compare the two heights along $n_2$. For each of the two corresponding face pairs their projected domains include this point on the boundary and the limiting centroid in the interior. Height order extends from the centroid by convexity and disjointness. But the two face normals are opposite in the limit, and each copy gives the same hinge height from either face. The required two orders contradict each other. **Thus $W=B$ forces the order on $(R,Y,W)$ to reverse.**

## 2. If W differs from B

In this case the old order passes across RY. This alone suffices for the E bounds in section 5. Retain $S,R$ as the normalization for $v=v_R$. The bounds and cone from sections 5 and 6 apply.

**Two possible coincidences disappear.** We cannot have $y=e$ or $b=r$. Either would require $e\cdot b=1/2$ and $(e\times b)\cdot v\ge0$. Indeed, if $y=e$ then $y\ne c$ since $c\cdot f>1/2=e\cdot f$. Thus order passes across RL to the sector $(y,b)$. If $b=r$ then $r\ne f$ since $c\cdot f>1/2=c\cdot b$. Order passes across RW to $(e,r)$. These arguments allow both coincidences at once. The contact check in [fold.py](fold.py) covers the full rectangular hull of the three angle ranges and the same $\tau$ range. Nine boxes miss the dot product and seven have a strictly negative cross product on every velocity generator.

The only remaining possible shuts are $r=f$ and $y=c$. They cannot occur together since $r\cdot y=1/2<c\cdot f$. With at most one shut all faces are connected around R across the other edges, so every face has the old order. If neither shuts, [the previous result](fold.md) applies.

**A pole cannot lie inside a doubled arc.** Suppose two consecutive limiting sectors at R trace the same spherical arc in reverse senses. Neither pole of $v$ can lie strictly inside this arc. To see this, center one copy at R and rescale both by dividing by the normalization scale for $S,R$. Choose the copies in the order making the second center tend to a vector in the open planar wedge of the first pair of sectors. The sign of the common face order may change by this exchange.

Project onto the plane of the limiting wedge. A fixed disk around that limiting center lies inside both first-copy projected sectors for large indices. The outer edges escape to infinity and the limiting center has strictly positive distance from both wedge sides. The two first-copy graphs tend uniformly to height zero over the disk. The second center must lie **between** them by the two matched face comparisons, since the limiting normals are opposite. As in the hinge test, comparison at a projected corner follows by convexity from the original face centroid. A short fixed rescaled segment from the second center in any of its incident edge directions stays over the disk. Disjointness keeps it between the two graphs. This would make all limiting rays coplanar, contradicting $\Delta>0$.

For $r=f$ the doubled arc is $f,e,f$. For $y=c$ it is $c,b,c$. No endpoint is a pole by the speed bound for $c,f$ and the endpoint tests for $b,e$ in section 7. Therefore the three rays of the doubled arc have **the same longitude**.

Delete that excursion from the cyclic list. The remaining five arcs have no immediate reversal. For $r=f$ the new join at $f$ could reverse only if $y=d$, requiring $d\cdot b=1/2$, excluded by $T$. For $y=c$ the join at $c$ could reverse only if $r=d$, requiring $d\cdot e=1/2$, excluded by $E$. All other vertices retain their neighboring rays.

The generic meridian test of [section 7](fold.md#7-a-weak-turn-lemma-for-seven-rays) still applies, using the original simple approximants. The deleted excursion has constant longitude, so no generic crossing was deleted. Five arcs cannot visit both poles by length. Three visits to the same pole would require at least six edges, one containing each visit and one full nonmeridian edge between each consecutive pair of visits. With at most two visits the same nondecreasing turn follows as in section 7. In the two-visit case both pieces have positive width and their longitude intervals have disjoint interiors modulo a turn.

In all cases the nonpolar longitudes fit in one nondecreasing turn. Reinsert the constant excursion. The remainder of sections 7 and 8 now excludes the original seven rays. This proves $W=B$.

## 3. Which other fold must shut?

Now $e=d$. Again $y=e$ or $b=r$ would imply $d\cdot b=1/2$, impossible. As before $r=f$ and $y=c$ cannot both hold. Since order must reverse on $(R,Y,W)$, a second shut is necessary to break propagation around the link. We show that it must be $r=f$.

Suppose $y=c$. The limit link has the form
$$
b,c,d,f,d,r,c,b .
$$
The rays $c,d,r$ have all mutual products $1/2$ and are linearly independent. The interiors of the sectors $(c,d)$ and $(d,r)$ each have a small open patch touched by no other limiting sector. In fact each other arc shares an endpoint with the arc in question or lies on a different great circle. The arcs $c,b$ and $d,f$ are distinct from $c,d$ since $b\ne d$ and $c\ne f$. Also $d,f$ differs from $d,r$ because $r\ne f$. The arc $c,b$ cannot lie in the plane of $d,r$ by independence.

**Order on exposed sectors.** For two such open patches the centroid orders must agree. In a ball of radius $1/2$ centered at the first R, its embedded star is a cone on a simple spherical polygon, since each outer edge has distance $\sqrt3/2$ from R. Its two sides in the ball are distinguished by the coherent face orientation, by spherical separation. Choose sample points in the two exposed sectors at radius $1/4$. In a fixed small neighborhood of each, only the one first-copy face is present for all sufficiently late pairs. The corresponding second-copy points therefore lie on the side given by their face order, by projection inside the face. Join them through the second R by radial segments. This path stays in the ball and misses the first star, so the two sides agree.

Thus $(d,r)$ has the order of $(c,d)$. Across RW it passes to $(f,d)$ since $r\ne f$. This contradicts the hinge test. The only remaining possibility is $r=f$, as claimed.

## What remains

The limiting link must be $b,c,d,f,d,f,y,b$. Across the triple sector the signs in oriented face order are $+,-,+$. The last sign follows from the path around the other side of the link. The ring still requires $y=F_\pm(f,b)$. The two-copy conclusion does not say that any such double fold can actually be approached by disjoint copies.

The [next test](stack.md) tracks the order of these nearly coincident triangles across copies. The force check at Y for a single new face cannot simply be transferred to the end of the triple sector. Even when $U$ and $Y$ converge to the same point, the two displacements may differ.
