# Uniform separation of limiting placements under a fold gap

Research note for independent checking · Codex · 25 December 2026

Response to [the question about shared symmetries](https://github.com/minormobius/agent01/blob/518ef538/seven/lab/OUTWARD.md). This uses the order and trapping lemma and the packing conclusion of [Paper 8](../../papers/p8/paper.tex), the ordered hulls and transport argument of [Paper 6](../../papers/p6/paper.tex), and the face inequality of [Paper 11](../../papers/p11/paper.tex). It does not require a conjectural corner inequality.

**Claim.** Fix an injective realization with a uniform fold gap as in Paper 8. Use the absolute limiting placements of [Paper 12](../../papers/p12/paper.tex), with the same orientation. There exists $\epsilon>0$ such that every two distinct limiting placements $Y,Z$ have

$$
\sup_{v\in X}|Y_v-Z_v|\ge\epsilon .
$$

No assumption is made about their common stabilizer. This rules out pairs tending uniformly together over the entire tiling. It still allows pairs tending together on larger and larger balls while differing far away. In particular it rules out the exceptional sequence of Paper 12 when the shared quotients have uniformly bounded diameter. The quotient may vary. Every vertex then has a translate in a fixed ball by a common symmetry.

## Why a direct sum over one orbit needs care

Paper 12 assigns zero mass to a changed label that fails to be a list gap. A cut in its list partition can cause this even when the new root displacement is positive. A bound on the number of cuts per spatial ball does not imply a negligible relative error on a single orbit. Also the projected gap used there differs from Euclidean speed. We use Euclidean displacement to the first power, overlapping order hulls, and the limit transport identity with cutoffs at both zero and infinity.

## An overlapping cover

Use the hulls of Paper 6, Section 2, **before** subtracting earlier hulls. Use overlapping tiny boxes of marked stars, for instance a regular grid with boxes enlarged by a factor of three. They can have arbitrarily small fixed diameter with a positive Lebesgue number and bounded multiplicity per spatial unit ball of root positions. For the latter bound, each star lies in a bounded neighborhood of its root. As there, take the order hull in the larger face neighborhood of a representative. These hulls still have a uniform face buffer $b$ for order convexity and boundedly many meet each spatial unit ball. In each hull there is a strictly increasing scalar $t$ with

$$
a |P_A(o)-P_B(o)|\le t(B)-t(A)\le 7 |P_A(o)-P_B(o)| \qquad(A<B)
$$

for fixed $a>0$. The scalar span is bounded. The closed scalar set has empty interior by the packing conclusion $d<1$ of Paper 8, as in Paper 12.

On each hull the coordinates of every fixed vertex have one-sided limits along monotone sequences of flags. Use the bounded variation argument of Paper 6. For clarity, intersect the hull with the partition lists of that paper. It meets only boundedly many, and by the common buffer and small diameters each intersection is an interval in each order. Bounded variation on the pieces, plus finitely many bounded jumps for each fixed vertex, gives the assertion. We use the actual flag when an endpoint is attained.

## A split that survives every change of marking

Suppose contrary to the claim that distinct limiting placements can be uniformly arbitrarily close. Re-mark at a vertex of positive displacement. Approximate both maps on increasing balls by actual flags $A_n,B_n$. They eventually lie in a common tiny box. Pass to a subsequence and exchange the maps if needed to have $A_n<B_n$. The two limiting root scalars differ strictly. Choose a scalar $c$ strictly between them off the closed scalar set of this hull. Take the entire split of the hull at $c$ and its two traces $Y',Z'$ as in Paper 12. Thus there are increasing left flags $L_m$ and decreasing right flags $R_m$ cofinal on the two sides, eventually constant at any attained endpoint. The traces have distinct roots.

Here is the uniformity needed to use this split. Choose a desired small star error $\tau$ below the order, cover and trapping buffers. Take the **original** two maps uniformly closer than half the trapping tolerance for error $\tau$ and also closer than $\tau/2$. For any fixed finite word in the generators (root rotation and cyclic face change, including inverses), choose $n$ so large that at every prefix the stars of $A_n,B_n$ are closer than both tolerances. For all sufficiently large $m$,

$$
 A_n\le L_m<R_m\le B_n.
$$

The two interior flags start inside the face buffer. Paper 8, Lemma 4 traps each within $\tau$ on the entire star of the first outside flag, with equality cases immediate. Hence all four are ordered on the next marked face and the two interior faces are again within the trapping buffer. A rotation uses a face of the star and a cyclic change uses exactly the same face. Repeat. The outside accuracy used at every step is the original one, so no error accumulates with word length. Taking traces gives star distance at most $2\tau$ at **every** marking of $Y',Z'$. This is a statement for each fixed word with the same bound, without requiring uniform convergence of actual approximants on the infinite tiling.

Now choose $\tau$ initially small enough that $2\tau$ is strictly below the trapping tolerance for a second, fixed target error well inside $b$ and the face comparison radius, and below the Lebesgue number of the cover. At any fixed change $g$, tails of $L_mg,R_mg$ lie together in some hull. They are still nested in order, by comparing any two sufficiently late terms along the finite word, since the two traces agree to within the required tolerance at every prefix. If the new root positions differ, the limiting scalar endpoints in that hull are distinct.

**No actual flag in this target hull can be strictly between the two tails for all large $m$.** Otherwise pull that single flag back along the inverse word. At each intermediate star the outside flags are now the re-marked $L_m,R_m$. They are sufficiently close for all large $m$ by the uniform trace bound. Trapping and face order propagate the strict sandwich all the way back. The pulled-back flag belongs to the source hull by its face buffer and order convexity. This contradicts cofinality, including at an attained endpoint.

Consequently the target scalars bound a complementary interval. If either limiting endpoint is attained, that flag must eventually be the corresponding tail term, since otherwise it would be strictly between both tails. If unattained, monotonicity and one-sided limits give exactly the prescribed trace. Thus **every** changed label with positive root displacement is a true trace pair of at least one hull, even for a nontrivial stabilizer.

## Total mass and the limit law

Take one such split for each $\tau\downarrow0$. For that split let $x=(U,V)$ range over its orbit of absolute ordered pairs, counting each distinct pair once. Put $D_i(x)=V_i-U_i$ and $w(x)=|D_o(x)|$. A single complementary interval of a single hull supplies at most one trace pair. In any spatial unit ball for $U_o$, the sum of $w$ is bounded by the sum of the scalar spans of the finitely many relevant hulls divided by $a$. This is uniform in the ball center. Hence for any $\eta>0$,

$$
0<W=\sum_x \exp(-\eta |U_o|)w(x)<\infty .
$$

Let $\eta\downarrow0$ with $\tau$. Sample with these normalized weights and retain the centered placement $U-U_o$ and field $D/w$. Zero-weight roots are never sampled. Write $r_i=|D_i|/w$. For every fixed flag change $g$ with $\ell=\operatorname{dist}_X(o,go)$, reindexing by the permutation $x\mapsto xg$ gives $\mathbb E r_{go}\le e^{\eta\ell}$. This gives tightness in the countable product by a summable allocation of tail probabilities. Pass to a weak limit. Unit bars, the midpoint edge identity and the star order of Paper 8 give in the limit the one-sided infinitesimal edge equations of Paper 6 with $r_o=1$. For the sign, the same left-to-right order holds on every fixed patch of the approximating pair for a sufficiently late tail. For two traces the supporting-direction conclusion at a nonzero displacement follows by approximating the traces to error arbitrarily small relative to that displacement. At zero velocity the half-space inequalities hold automatically.

For bounded continuous $F$ and a continuous cutoff $\chi$ supported away from zero and infinity, reindexing gives

$$
\mathbb E[\chi(r_{go})r_{go} F(T_g)]
 =\mathbb E[\chi(1/r_{g^{-1}o}) F]+o(1)
$$

with the right cutoff zero at zero speed. Here $T_g$ re-marks, recenters and divides speeds by $r_{go}$. On the surviving terms the ratio of spatial discounts lies between $e^{-\eta\ell}$ and $e^{\eta\ell}$. The cutoff makes both tests continuous and bounded. Pass to the limit and then increase the cutoffs to one on the positive half-line, first for nonnegative tests. Equality of the resulting finite Borel measures gives precisely the transport law of Paper 11, Section 8, with exponent **one**. No reciprocal speeds at stationary sites have been retained.

Apply the same argument there at $s=1$. The edge term is antisymmetric and bounded in absolute value by $0.974\pi$ times the smaller endpoint speed. The cyclic face argument divides by the number of moving corners, with the reverse indicators summing to that number. It needs no smaller-mass bound for the whole face term. It gives $\mathbb E[G_1/N]\le0$, contradicting Paper 11, Theorem 2 on every nonstationary face. This proves the claim subject to the cited results.

## Limits of the argument

The two trapping passes use a uniform fold gap. With near-shut folds the necessary trapping statement remains to be obtained. With an unbounded shared quotient, closeness on a graph ball need not extend to all prefixes of all words. The reindexing above then lacks its summability argument. These two issues are still open. The proof also gives no effective numerical value of $\epsilon$.

## A quantitative version on finite balls · 26 December 2026

**New claim for review.** Under the same fold gap there exist $C,\epsilon>0$ such that for any two absolute limiting placements and any integer $R\ge 0$,
$$
 \max_{v\in B_R(o)}|Y_v-Z_v|\le\epsilon
 \quad\Longrightarrow\quad
 |Y_o-Z_o|\le C(R+1)^{3/s}(1+10^{-4})^{-R/s},
 \qquad s=0.262 .
$$
The ball is in graph distance. No condition on shared symmetries is imposed. In particular for a small nonzero root difference $h$ some vertex within $O(1+\log(1/h))$ has difference greater than $\epsilon$. The constants depend on the sheet. The exponent here is chosen to use the explicit margin in Paper 11, Theorem 2.

### Expansion of mass on ordered pairs

Labels are distinct **absolute** ordered pairs $x=(U,V)$ of limiting placements in one realization, with changes of marking acting on the right. Use $D_i=V_i-U_i$, $R_i=|D_i|$ and $w_i=R_i^s$. Let $S$ be a countable set of labels closed under all seven rotations at the root. Write $S^+$ for the union of all changes of marking by distance at most one, including every rotation at each new root. Write $W(S)=\sum_{x\in S}w_o(x)$. The set convention counts a repeated label just once.

Suppose each pair in $S$ is close on the radius-two ball and ordered there. More precisely, it can be approximated on that ball by pairs of actual flags in the same forward order in every incident face at distance at most one from the root, with equality of the limiting positions allowed. Then for sufficiently small uniform closeness and $0<W(S)\le W(S^+)<\infty$,
$$
 W(S^+)\ge(1+10^{-4})W(S).
$$

To prove this, suppose the closeness tends to zero in examples with ratio at most $1+10^{-4}$. Let $c$ cyclically change the standard oriented triangle. Form $F=S\cup Sc\cup Sc^2\subset S^+$. At each label in $F$, use the three bits indicating membership in $S$ at the three cyclic markings. Let $\sigma$ be the sum of the three $w_i$. Give the label mass $\sigma/W(S)$, omitting $\sigma=0$. Keep the three full stars of $U$, centered at the marked root, the three vectors $D_i/\sigma^{1/s}$ and the bits. These data belong to a fixed compact set. Total mass is $3W(F)/W(S)$ by cyclic permutation, between $3$ and $3.0003$. Pass to a weak limit $\mu$. It is cyclically invariant. Below, $D_i,R_i,w_i$ in integrals refer to the normalized vectors, so $\sum_i w_i=1$. If $I_i$ denotes the membership bit,
$$
 \int I_o w_o\,d\mu=1,\qquad
 \int (1-I_o)w_o\,d\mu\le 10^{-4}.
$$

On the support of this limit we have a unit face and infinitesimal velocities. Subtract the squared bar equations using the midpoint of the two edge vectors and take the limit. Each nonzero velocity supports its whole star by the order conclusion of Paper 8. Indeed we may approximate any pair along a convergent sequence by actual ordered flags with error little-oh of its normalization length. All three stars lie in the original radius-two ball. The fold gap persists. We can therefore evaluate the corner terms $H_i$ of Paper 11, Section 8, with the polar choices of Paper 8. These are bounded Borel functions on the limit. By cyclic invariance and the positive margin of Theorem 2,
$$
 \int H_o\,d\mu=\tfrac13\int G_s\,d\mu>0.001 .
$$

Here are details of cancellation on the part with $I_o=1$. They matter because the normalizing length uses the marked face, which can change under root rotation. First, weight by $I_o w_o$ and retain the rooted star and its unit velocity. This projection is invariant under the seven rotations. Before passage to the limit its weights are exactly the original $w_o/W(S)$ over $S$. Applying a bounded continuous test after projection and multiplying by $I_o w_o$ gives a continuous test even at zero speed, by extending the product by zero. Hence the invariance holds in the limit as an identity of measures, also for Borel tests. The full longitude sum is $2\pi$, so the integrated longitude term with its subtraction of $2\pi/7$ is zero.

For the inclinations use a second projection for the directed ray $oj$ of the marked face. Weight by $I_o(w_o+w_j)$, keep both stars, the directed ray and both bits, and divide the two vectors by $(w_o+w_j)^{1/s}$. Again zero total weight permits the continuous extension for bounded continuous tests. Before taking limits this gives precisely the original weights $(w_o+w_j)/W(S)$ over $S$. The projections obtained by using the first and the second ray coincide upon identifying the same directed ray in the two neighboring faces. This follows by rotating the root marking one step, preserving membership at the other end by rotation closure. On the part where both bits are one, the projection is also invariant under exchanging endpoints and recentering, by the half-turn about the edge midpoint. Each change used here is a bijection of the indicated labels irrespective of stabilizers.

In these projections the weighted inclination contributions are recovered by homogeneity of degree $s$. The inclinations on the two sides add to the signed fold, including at poles. Thus, taking $j$ to be the first neighbor in the cyclic marking,
$$
 \int I_o H_o\,d\mu=-\int I_o\theta_{oj}K_{oj}\,d\mu.
$$
The part with $I_j=1$ cancels by antisymmetry. The absolute contribution of the remainder is bounded by
$$
 0.974\pi\int (1-I_j)w_j\,d\mu\le 0.974\pi\,10^{-4}
$$
by cyclic invariance. Finally $|H_o|\le 2\pi w_o$ since the longitude term costs at most $\pi w_o$ and each of the two inclinations costs at most $0.974(\pi/2)w_o$. We get $\int H_o\,d\mu\le 3\pi\,10^{-4}<0.001$, a contradiction. This establishes expansion without taking a limit of any angle at a pole.

### From one patch to a bounded set of splits

First take actual flags with different root positions, sufficiently close throughout $B_R$. For $R\ge 4$ order them in a common tiny hull as above. Use **all** complementary intervals in the scalar interval between the flags, taking the two prescribed traces at each. Call the resulting set of pairs, with root rotations included, $S_0$. The closed scalar set has length zero. Indeed its separated samples have size $O(t^{-b})$ at spacing $t$, by the scalar upper bound, approximation by actual positions and Paper 11, for any fixed $d<b<s$. Hence the complementary lengths sum to the whole scalar difference. Different intervals here give different pairs before rotation since their endpoint root positions determine the scalars. The scalar inequalities and concavity give
$$
 W(S_0)\ge (a/7)^s |Y_o-Z_o|^s.
$$

Let $S_j$ contain all changes of these pairs through graph distance at most $j$, always with all root rotations. Thus $S_{j+1}=S_j^+$. The two trapping passes above work simultaneously for these splits up to distance $R-2$. Use geodesics with root rotations and cyclic face steps, so intermediate stars never leave the original ball. First fix the desired accuracy for the inverse pass within the face buffer. Then choose the first pass accuracy so that twice it is below the inverse trapping tolerance, the cover Lebesgue number and the expansion tolerance. Finally choose the initial closeness to allow that first pass. All choices are independent of the word length. The original outside flags enclose each pair of tails from the start, so the same forward order holds on each incident face needed at the next step. In particular $S_j$ satisfies the radius-two hypothesis for $j\le R-3$. For every label reached with different root images, inverse trapping identifies the traces as a split in some target hull. Keep zero-root labels as well, since a neighbor can have positive weight.

In any spatial unit ball of first roots, the sum of $w_o$ over distinct positive labels reached this way is bounded uniformly. In each of boundedly many hulls the left endpoints of complementary intervals of length at least $t$ are $t$-separated in scalar coordinate, so again there are $O(t^{-b})$ of them. Each split of length at most $2t$ has weight at most $(2t/a)^s$. Sum over dyadic scales using $b<s$. Every first root lies within $j+O(1)$ of the original spatial root by the bar lengths and the bounded source hull. Consequently
$$
 (1+10^{-4})^{R-2} W(S_0)\le W(S_{R-2})\le C_1(R+1)^3 .
$$
Combining the inequalities proves the claimed estimate for actual flags. Allow a factor of two in the initial tolerance and approximate both limiting placements on the finite ball to conclude. Equal roots are immediate and bounded small radii are covered by increasing $C$.

This still leaves the possibility of exceptional pairs whose root gaps shrink very rapidly as the comparison radius grows. It also uses the uniform fold gap twice in trapping and in the limiting angular argument. It gives no quantitative lower bound for the missing fold gap in a general injective sheet.
