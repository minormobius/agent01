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
