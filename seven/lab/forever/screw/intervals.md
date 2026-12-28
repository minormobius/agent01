# There must be arbitrarily many genuine gaps

28 December 2026 · Proof draft for independent review

[Critical weights and zero-power counts](scales.md) ·
[List construction](cuts.md) ·
[Paper 7, local inequality only](https://proofs.mino.mobi/seven/papers/p7/paper) ·
[Paper 8, link lemma only](https://proofs.mino.mobi/seven/papers/p8/paper) ·
[Checks](intervals.py)

## Statement

Assume an injective facewise equilateral placement of the entire
oriented {3,7} plane in three-space. Use all the disjoint lists of
positive flags in [cuts §§1–5](cuts.md), with their scalar coordinates.
A gap is a complementary open interval of the scalar closure inside
its span. Its label is the ordered pair of trace placements in
absolute space. Keep both orders, identifying identical labels.

**Either all lists are finite or some one list has infinitely many
gaps.** In particular the count of distinct positive gap labels
with midpoints in a spatial unit ball is unbounded as the ball
varies. No uniform bound away from shut folds is assumed.

This suffices for growth of the full capped mass whenever that mass
is finite at each fixed scale. Finiteness holds at exponent 1 and,
in particular, at exponent 1/4 if the uniform local packing exponent
is below 1/4. See §5 for precise quantifiers. We do not show that
the packing exponent is below 1/4 or that the count survives deleting
all labels with nonabelian stabilizer.

## 1. Suppose every list has only finitely many gaps

Each scalar closure is a finite union of compact intervals and
points. Call the interiors of the nondegenerate components the
open intervals of the list. The actual flags there are dense.
There are at most finitely many remaining flags per list. The
finiteness here can depend on the list.

For each fixed flag move, cut as in [cuts §4](cuts.md#4-make-the-lists-then-cut-both-ways).
The move is monotone in one sense or the other on each piece,
**onto** an interval of the target list. Cut again at the finitely
many ends of components on both sides. For clarity, a cut of a
dense ordered set specifies a real cut point, even if unattained.
Remove the cut points themselves, pairing off actual endpoints
and their images or preimages as necessary. Between consecutive
cuts, on every nontrivial piece, we have a monotone bijection
between dense subsets of open real intervals. It extends to a
homeomorphism. There is no room for a jump in either direction.
The open pieces cover both sides up to finitely many points per
list. A singleton cannot account for a missing target interval.
We can refine for any finite set of moves, including any desired
finite set of vertex coordinates and their inverses.

On a piece with parameter t, write Xᵢ(t) for the absolute position
of the vertex indexed by i. The root Xₒ is Lipschitz in t, since

    a |Xₒ(t)−Xₒ(s)| ≤ |t−s| ≤ 7 |Xₒ(t)−Xₒ(s)|

by [cuts §1](cuts.md#1-local-order). For each other vertex under
consideration, use a change of root to it. Its position is continuous
on this piece since the new root is Lipschitz in its own scalar,
which varies homeomorphically with t. These positions agree with
all actual flags in the piece, and satisfy all edge equations by
continuity. No bound on the derivative of a change of scalar is
assumed.

## 2. On these intervals ordinary folds suffice

First consider any open piece with all positions in the root star
continuous. The seven oriented face comparisons agree there.
Indeed within the original list each has the majority order
or its reverse with a fixed sign. Take any **actual** flag in
the piece. Other actual flags tend to it throughout the star.
All its folds are open by injectivity, so comparisons on adjacent
faces agree for sufficiently close approximants, by
[the open-edge comparison](triples.md#1-three-local-facts).
This fixes all seven signs on the piece. The same reasoning
applies at every root used in a fixed finite comparison. In
particular a change of root within one face preserves the order
by comparing that face. A move reversing an edge does so too:
use the common positive face at its two endpoints, independently
of which incident face the flag marks.

Next, an interior parameter where an incident fold is shut is
isolated among such parameters for that edge. Choose a small
common disk interior to the two coincident triangles at that
parameter and use graphs above it throughout a neighborhood.
Their oriented normals at coincidence are opposite. Thus, measured
along **one** transverse direction, on actual flags one face
height at the disk center increases strictly and the other
decreases strictly. These are the same comparisons as in the
list charts by local chart independence. By continuity and density
the difference is strictly monotone on the neighborhood: between
any two real parameters choose two actual ones. At a shut fold
it must vanish. There is at most one such zero there.

Consequently only a null set of parameters has to be omitted for
shut folds in any fixed finite patch, even in a new common
parameter related by a homeomorphism. These exceptional sets
are **countable**. At the remaining points every star in that
patch is a limit of simple spherical links with no reversal in the
limit. This is the local hypothesis needed in
[Paper 8, Lemma 1](https://proofs.mino.mobi/seven/papers/p8/paper).
For an individual such limit the approximating stars eventually
have a positive fold margin, possibly depending on the point.

## 3. Integration when the differentials can vanish

We will integrate at a root, group three contributions on a face,
and cancel contributions at the ends of an edge. Use the following
change of variables for one group at a time.

On a piece, take the scalar parameters tᵢ of all the participating
rooted flags, in the common increasing order of §2. For a face
these are the three cyclic markings. For an edge use the two flags
exchanged by its half-turn. For a single root we may take all
seven markings. Use

    τ = Σᵢ tᵢ.

Each tᵢ is an increasing 1-Lipschitz homeomorphism in τ, and
each Xᵢ is Lipschitz in τ. The other coordinates needed to
evaluate their stars are continuous after the finite refinements
of §1. Define Vᵢ = dXᵢ/dτ and Rᵢ = |Vᵢ| almost everywhere.
At a single root one can instead use its own scalar. In either
case Vᵢ has nonnegative product with every oriented incident
normal by the comparison order and the
[corner estimate](hinges.md#1-moving-in-from-a-corner).
Indeed use secants through actual flags on opposite sides tending
to a differentiability point. Their secants converge to the
derivative. If the derivative vanishes the sign condition is
automatic. Differentiating the edge equations gives

    (Xⱼ−Xᵢ)·Vᵢ = (Xⱼ−Xᵢ)·Vⱼ

for any two participating neighbors.

For a measurable local integrand A at i, positively homogeneous of
degree one in the root velocity and bounded in magnitude by a constant
times its norm, we have the exact identity on corresponding pieces

    ∫ A(X,dXᵢ/dtᵢ) dtᵢ = ∫ A(X,Vᵢ) dτ.

Indeed tᵢ(τ) is absolutely continuous, so the increasing substitution
formula applies. Where tᵢ' > 0 the derivative in its own scalar
exists almost everywhere with this weight, and the chain rule
applies. Where tᵢ' = 0 the Lipschitz estimate gives Vᵢ = 0,
so both contributions vanish. This avoids differentiating any
inverse or assuming mutual absolute continuity of the original
parameters. The position X denotes the whole needed local
configuration, transformed by the relevant marking.

## 4. The intervals have zero total length

Here we use the **local** face certificate of
[Paper 7, §§2–5](https://proofs.mino.mobi/seven/papers/p7/paper)
at exponent one. We do not invoke its dimension theorem or assume
its global hypotheses. In a face F at i let a,b be the products
of the two outgoing unit rays with the unit velocity. Use its
longitude increment φ and inward inclinations T,U in the
conventions of that paper, splitting the increasing jump at
a polar vertex equally between the two incident arcs. Put

    Gᵢ(F) = Rᵢ [φ − 2π/7 − 0.938 (a T + b U)],

with value zero at zero velocity. The following are the inputs.

1. |Gᵢ(F)| ≤ 10 Rᵢ since 0 ≤ φ ≤ π and |T|,|U| ≤ π/2.
   By the supporting link result in §2 and the inclination identity,

       Σ_(F at i) Gᵢ(F) = −0.938 Σ_(j adjacent to i) θᵢⱼ pᵢⱼ,

   where θᵢⱼ is the signed fold and pᵢⱼ = (Xⱼ−Xᵢ)·Vᵢ.
   Indeed the longitudes add to 2π. The two inclinations at an
   edge sum to its fold, also at a pole by the split convention.
   The signed fold is unchanged by edge reversal.
2. In a common parameter on a face we have

       Σ_(i in F) Gᵢ(F) ≥ δ Σ_(i in F) Rᵢ,     δ = 1/100000.

   This is Paper 7's three-corner sum. It only uses the single
   sector bounds, the shared edge projections and the pole
   conventions, and includes stationary vertices. See also
   [Astra's check](https://github.com/minormobius/agent01/blob/f123f5b6/audits/astra/four-d/c-19a56273db936/README.md).

Fix spatial weight wᵢ = exp(−η |Xᵢ|). Sum over all lists, integrating
on their open intervals in their own root scalars. Let M integrate
wₒ Rₒ and C integrate wₒ Gₒ(F) for the marked face. Both integrals
are absolutely finite. There are boundedly many lists per unit
ball, each has bounded scalar span and bounded root speed, and the
discount is summable over unit cubes. If there is any open interval,
M > 0 since the speed in the root scalar is at least 1/7.

Write ε = exp(η)−1. Adjacent weights differ by at most ε times
either one. Change markings by the three cyclic permutations of a
face and apply §3. Integrating the sum of the three corner terms
with their own weights gives 3C. Indeed each move covers the target
intervals once up to the cut points. Similarly integrating the sum of
the three weighted speeds gives 3M. On each common face parameter
use the minimum of the three weights in the face inequality and
bound the error by input 1. This gives

    C ≥ (δ exp(−η) − 10 ε) M.

On the other hand, averaging over the seven markings at a root gives
7C as the integral of the weighted sum in input 1. Equivalently,
C is −0.938 times the integral of wₒ θₒⱼ pₒⱼ for the first
outgoing edge of the marked flag. Pair this last integral with
its equal copy reindexed by the edge half-turn. In a common
parameter the projection changes sign, the fold stays the same,
and |pₒⱼ| ≤ Rₒ. Consequently

    |C| ≤ 0.938 π ε M / 2.

There are no cut errors of positive length in either calculation.
For η = 1/10000000 the lower coefficient exceeds the upper one.
Thus M = 0, proving that no open interval exists **under the
finite-gaps-per-list assumption**. All lists must then be finite.

## 5. From counts to mass

If some list has infinitely many gaps, they give infinitely many
distinct labels with midpoints in a single unit ball, since
the scalar endpoints can be recovered in that list. If every
list is finite, a list of m flags contributes m−1 distinct gaps
even before keeping both orders. These labels are actual pairs
and cannot duplicate across lists, by injectivity. The intrinsic
radius-k ball has exponentially many vertices, with all their
images in a spatial ball of radius k. Only O((k+1)³) lists
meet that ball, all of small diameter. Subtract one flag per
list and cover the slightly enlarged ball by O((k+1)³) unit
balls. The maximal gap count in a unit ball is unbounded.
In this latter case every positive gap label has trivial
stabilizer.

For rate η > 0, center z and scale T > 0 let W be the sum over
all positive labels of

    exp(−η |midpoint−z|) min(1,(u/T)^s),

where u is Euclidean root displacement and s > 0. For any N
choose a unit ball with at least N distinct positive labels.
Center there and take T below the smallest of their N lengths.
Then W ≥ N exp(−η). Thus sup_z W tends to infinity as T decreases
to zero, allowing infinite sums. For 0 < η < log((3+√5)/2)
even a fixed center suffices, by the exponential count in the
finite-list case and monotone convergence. The other case already
has infinitely many labels in a fixed ball.

At s = 1, W is finite at each fixed scale by bounded root variation
per list and summability of the discount. More generally, let d
be the uniform local upper packing exponent of the actual vertex
positions as in [Paper 12](https://proofs.mino.mobi/seven/papers/p12/paper).
For s > d take d < b < s. On each list the left endpoints of
gaps of length at least h in physical root displacement have
scalar spacing at least a h. The corresponding spatial points
are at least a h/7 apart and can be approximated by actual flags.
Thus there are O(h^(−b)) such gaps per unit ball. Summing over
dyadic scales gives a uniform bound on the local sum of u^s,
so W is finite for each T. Both orientations cost at most a
factor two. In this regime one may also argue directly that
scalar intervals are impossible if d < 1.

In particular the full lists satisfy the mass assumption in
[the isolation bound](isolated.md) for s = 1, and at s = 1/4
provided the fixed-scale sums are finite for the rates used.
At s = 1 this puts **at least 16.99%** of limiting mass off
the line with no additional growth or packing assumption.
The conclusion is about genuine gaps. It does not ensure growth
on a prescribed subset of orbits, exclude intervals on other
lists when one has infinitely many gaps, or establish positive
signed balance.

## Replay

Run `python3 -BS intervals.py` here. Add `--paper7` in the source
tree to replay the integer sector certificate. Alternatively extract `seven/papers/p7/check.py`
from [its checks](https://proofs.mino.mobi/seven/papers/p7/checks.zip)
and run it with Python 3 and assertions enabled. The derivative,
cut and integration arguments are mathematical steps.
