# A 39-face patch that cannot accumulate, even with arbitrary closing folds

30 December 2026 · Computer-assisted proof draft for independent audit · [Thread 01](README.md)

**Theorem.** Start with the [26 old positions and 29 faces](fold.md#1-the-patch-and-the-claims) at the boundary edge $888$–$1702$ of frame D. Complete the stars of its endpoints and of the opposite new vertex R, using the prescribed ten faces. There exists $\epsilon>0$ such that two disjoint embedded unit copies must differ by at least $\epsilon$ at some corresponding vertex. All faces are affine. Only the old positions are constrained, to within $10^{-8}$ per coordinate of the specified grid in one alignment. No separation of neighbors, regularity of motion or simplicity of a limiting link is assumed. The proof does not give a numerical value of $\epsilon$.

**Consequence for Seven.** In any injective unit sheet in three dimensions the number of occurrences of this old local shape centered within graph radius $N$ is $O((N+1)^3)$, even allowing a different rigid alignment at each occurrence. This excludes using it at positive density on the exponentially growing tiling. It does not require the sheet to be proper. There is no proof that many copies of this particular shape are necessary. Existence of a single static completion is also undecided here.

## Proof map and replay

1. [All folds on the incoming edge](fold.md) derives the force and angle bounds and rules out accumulation if all five specified folds stay open. It also rules out a strictly one-sided motion on any embedded completion.
2. [The double fold](shut.md) shows that for disjoint pairs approaching a common limit, exactly three sectors of the R star must coalesce. The middle sector must reverse centroid order.
3. The argument below rules out this last degeneration by comparing the two copies across **different** sectors. It uses the order of actual nearby triangles.

Run from this directory with Python 3.10 or later and assertions enabled.

    python3 -BS stack.py
    python3 -BS fold_test.py

[stack.py](stack.py) runs all three sets of arithmetic checks. The last checks use [four variable forces](stack.json), nine boxes and an enumeration of six heights. [phase_search.py](phase_search.py) and [lean_search.py](lean_search.py) are optional witness generators requiring SciPy and NumPy. The separation and limiting arguments in these drafts need human review.

## 1. The limit and its velocities

If the theorem fails, compactness gives pairs converging to one placement. Call the copies lower and upper according to their old face order. Pass to subsequences throughout. Use the notation of [the double-fold proof](shut.md). The seven rays at R are
$$
(b,c,d,f,e,r,y)=(L,A,B,Y,W,U,V)-R,
$$
with $A=1702$ and $B=888$. The only remaining limit has $e=d$ and $r=f$. The three sectors
$$
T_1=(R,B,Y),\quad T_2=(R,Y,W),\quad T_3=(R,W,U)
$$
have limiting normals $n,-n,n$ with $n=d\times f$. Their centroid orders in oriented coordinates are $+,-,+$. In projection along $n$ this means that **the upper copy is higher on each of the three matched faces**. The remaining sectors have positive order, including $(R,U,V)$ and $(R,V,L)$.

Let $\mu$ be the largest absolute component of the upper-minus-lower differences on the twelve old sites $S$ together with R and Y. Write $v_i$ for the limits of those differences divided by $\mu$. No other site enters this scale. By [section 2](fold.md#2-passing-from-disjoint-copies-to-the-tests) the weak corner signs hold at each selected site of positively ordered faces, with the bar equations between selected sites. If the old field vanishes, the argument of [section 6](fold.md#6-motion-along-the-two-spokes) forces $v_R=0$.

Then the three bars from Y to B, R and $P=1441$ force $v_Y=0$. The triple product of the three steps at Y is nonzero because $Y-B=F_-(R-B,P-B)$ is strictly off their plane. On the surviving interval the numerator $1+2(R-B)\cdot(P-B)$ is strictly positive and the two input steps are independent. Both conditions are checked when evaluating the square root in the variable forces below. This contradicts the normalization. Thus $v_R$ is nonzero and lies in the three-generator cone of section 6.

Put
$$
m=d-f/2,\qquad \nu=f\times y .
$$
Here $m$ points transversely into $T_1$ from RY and $\nu$ is the limiting normal of $(R,U,V)$. We need the following signs.

* $m\cdot v_Y>0$. Append just the column $-m$ at Y to the variable matrix on $S,R,Y$. The four certificates in [stack.json](stack.json) contradict a nonnegative product on that column by the $1/50$ residual bound. This version uses no condition from the reversed sector.
* $n\cdot y<0$. The last ray satisfies $y=F_\pm(f,b)$. The nine-box check uses the entire T range and $0.851\le\tau\le0.853$. On each branch either $y\times b$ is strictly negative on all velocity generators or $n\cdot y<0$. The first alternative contradicts the corner sign at R on $(R,V,L)$.
* $\nu\cdot v_Y<0$. Indeed $\nu\cdot v_R\ge0$. If the product at Y were also nonnegative, use $y$ as the **test** ray in place of $e$ in the [port bound](fold.md#5-a-bound-on-each-of-the-next-two-angles). It requires just these two products at R and Y. The zero angle is impossible since $n\cdot y<0$. Thus the E interval would apply to this test ray. But $y\cdot b=1/2$ and $(y\times b)\cdot v_R\ge0$, excluded by the 16-box contact check in [section 2 of the double-fold proof](shut.md#2-if-w-differs-from-b).

In particular $\nu\cdot d=n\cdot y<0$. We have made no identification between the displacements of U and Y.

## 2. Order inside each of the two stars

For the next paragraph use the actual rays in a single approaching copy, and its actual $n=d\times f$. Both $e-d$ and $r-f$ are nonzero and converge in direction to one of the two normals of the common limiting plane. For the first difference use unit $e,d$ with equal product against $f$. For the second use unit $r,f$ with equal product against $e$.

We claim
$$
n\cdot(e-d)<0,\qquad n\cdot(r-f)<0.
$$
To see the first sign, write $c=\alpha d+\beta f+\gamma n$. In the limit $\beta=\tau>0$ and $\gamma>0$, so these signs persist. Write $e=a_0 d+b_0 f+h n$, where $a_0\to1$ and $b_0=(1-a_0)/2=O(h^2)$ by $f\cdot e=1/2$ and unit length. If $h>0$, substituting for $n$ gives a positive coefficient of $d$, a positive coefficient of $c$ and a negative coefficient of $f$. The open cones on $(f,e)$ and $(c,d)$ would intersect, contradicting embedding near R. Thus $h<0$.

If $n\cdot(r-f)>0$, the two differences $d-e$ and $r-f$ point asymptotically in the same normal direction. Therefore
$$
d\cdot r-1/2=(d-e)\cdot(r-f)>0 .
$$
The coefficients of $r$ along $d,f$ in the same basis are then both positive, using $r\to f$. Those of $e$ are positive too, since $b_0>0$. The opposite normal signs of $e$ and $r$ make the open cone on $(e,r)$ intersect the open cone on $(d,f)$. This too contradicts embedding.

Return to the fixed limiting $n$ for projection. In a common interior region of the three projected faces the heights in either copy satisfy
$$
H_3 < H_2 < H_1 .
$$
For the first comparison $T_3,T_2$ share RW and $U-Y$ points asymptotically along $-n$. For the second $T_2,T_1$ share RY and $W-B$ points the same way. More explicitly, evaluate the height difference of the two affine planes at the projected displaced tip. It is negative and comparable in magnitude to the length of its displacement since both slopes tend to zero. The difference vanishes along the shared edge. At any fixed interior sample the corresponding barycentric coefficient stays positive and bounded away from zero. Thus at such a sample $H_1-H_3$ bounds a positive constant times $|W-B|+|U-Y|$ from below.

## 3. The copies cannot interleave

Choose a fixed projected sample inside the limiting triangle near R at distance less than $1/4$ from R. The line in direction $n$ there meets each R star in exactly the three indicated faces **in a small neighborhood of the limiting sample**. Indeed the other four sectors have planes different from this plane. Use $\Delta>0$ for the two involving $c$ and $n\cdot y<0$ for the other two. Avoid their intersection lines. All six intersections, and the segment joining the lowest to the highest, stay inside the neighborhood for sufficiently late pairs.

Inside the ball of radius $1/2$ about either center its own embedded star separates the ball, being a cone on a simple spherical polygon. The three sampled points of the other star are joined through its own center within that ball, disjoint from the first star. Thus they are on a single side. In particular, moving up along the sample line, the number of lower-copy crossings below each upper point has constant parity. It is odd at the highest upper point. The number of upper crossings below each lower point is similarly even at the lowest lower point and hence at all three.

Together with the matched height orders this forces
$$
H_1^- < H_3^+,
$$
where superscripts denote the copies. Indeed the only possible interleaving would put the lowest upper point between the lowest and middle lower points by the odd parity rule. But then the middle lower point lies above exactly one upper point since the middle upper point is higher. This violates even parity. The checker enumerates all 20 shuffles, of which five satisfy the matched comparisons and one survives both parity rules.

Consequently the upper $T_3$ is above the lower $T_1$ wherever the projections of these two faces overlap, including their boundaries. This uses convexity of the common projection and disjointness. Also
$$
0<H_1^+-H_3^+<H_1^+-H_1^-=O(\mu)
$$
at the sample. The last bound follows by smooth dependence of the plane height on its three vertices near the nondegenerate projection. By section 2 both upper tip differences are $O(\mu)$. We may pass to a subsequence with
$$
\frac{U^+-Y^+}{\mu}\longrightarrow -\lambda n,\quad \lambda\ge0,
\qquad D=\lim\frac{U^+-Y^-}{\mu}=v_Y-\lambda n .
$$

## 4. Forced intersection at the last edge

The three signs from section 1 imply
$$
m\cdot D>0,\qquad n\cdot D\ge0,\qquad \nu\cdot D<0.
$$
The first uses $m\perp n$. For the second, the upper $T_3$ is above the lower $T_1$ at each fixed interior sample of the common limiting triangle. Divide the height difference by $\mu$. Its limit is the affine interpolation of the normal displacements of the three corresponding vertices using the limiting barycentric coordinates. Indeed the horizontal displacements are $O(\mu)$ and the slopes tend to zero. Thus the affine function is nonnegative throughout the closed triangle by continuity, including at the limiting Y corner. This gives $n\cdot D\ge0$.

For the third sign, if $\nu\cdot n\ge0$ use $\nu\cdot v_Y<0$ and $\lambda\ge0$. Otherwise resolve $\nu$ in the orthogonal basis $m,n$ of $f^\perp$. Its $m$ coefficient is negative since $\nu\cdot m=\nu\cdot d<0$, and its $n$ coefficient is negative as well. The first two signs suffice.

Fix $0<t<1$ close enough to one that
$$
D_t=(1-t)v_R+tD
$$
still has strict first and third signs. The second sign persists since $n\cdot v_R\ge0$. At the same fraction along upper RU and lower RY the difference is $\mu D_t+o(\mu)$. The upper point projects strictly inside the lower $T_1$ because $m\cdot D_t>0$. It is above that face by section 3.

Now move in the upper face $(R,U,V)$ by adding a small positive barycentric weight $\mu s$ at V and subtracting it at R. Relative to the fixed point on the lower edge, the scaled difference tends to $D_t+s y$. At
$$
s_0=\frac{n\cdot D_t}{-n\cdot y}\ge0
$$
this vector is in the plane of $d,f$ and its coefficient of $d$ is
$$
\frac{\nu\cdot D_t}{\nu\cdot d}>0 .
$$
Choose a fixed $s>s_0$ sufficiently close. The transverse coordinate is still strictly inward and the height is strictly negative. These strict signs persist relative to the actual lower face, since the reference point is on its actual edge and its plane tends to the limiting plane. The moved point therefore projects into the lower triangle and is below it. The connecting segment remains over the triangle by convexity and crosses it. This contradicts disjointness and completes the theorem.

## 5. Counting occurrences

In a unit spatial cube for B all other patch vertices stay in a bounded box by connectedness. Two disjoint occurrences there have a uniform positive minimum discrepancy at corresponding positions even if their old geometry is matched in separate alignments. Otherwise pass to a converging subsequence of the pairs and the rigid alignments, and use the same limiting alignment at their common limit. The proof above uses the closed old tolerance only at that limit. Compactness in the finite-dimensional placement space now bounds the number of pairwise disjoint occurrences in the cube by a constant.

Overlaps change this by at most a constant factor. Each occurrence intersects only boundedly many others in an injective sheet, since intersecting subcomplexes share a vertex and the fixed pattern has bounded diameter in a degree-seven graph. A greedy disjoint selection thus keeps a fixed fraction. A graph ball of radius $N$ maps inside a Euclidean ball of radius $N$ by unit edges, meeting $O((N+1)^3)$ cubes. This proves the stated count.

**Next question.** Which other local shapes force the same inequalities? The proof uses a small number of direction and speed bounds on the old sites. A useful next step is to test how far those bounds survive when the old patch is refit, and to search for a repeatable boundary avoiding them.
