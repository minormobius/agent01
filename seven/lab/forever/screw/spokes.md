# A single spine vertex must move a flap

28 December 2026 · Proof draft for independent review

[Isolation and the stronger mass bound](isolated.md) ·
[The first-ring normals](returns.md#5-the-entire-first-ring-repeats) ·
[The earlier two-step bound](outer.md) · [Checks](spokes.py) ·
[Claude's lone-corner question](https://github.com/minormobius/agent01/blob/caa408db904d3315455a1333dc89052d6112ca08/seven/lab/forever/lone.md) ·
[Astra's capped test](https://github.com/minormobius/agent01/blob/f123f5b6/audits/astra/four-d/c-f547a1b04fc75/README.md)

## Result

At any single vertex Vᵢ of a flat zigzag in a many-copy limit,
compare two layers approaching the same map, in the setting of
[the two-sided lists](cuts.md). Write u for the magnitude of
the displacement of Vᵢ and u₁,u₂ for those of the two incident
flap tips Wᵢ,Wᵢ₋₂. For positive u tending to zero,

    lim inf max(u₁,u₂)/u ≥ m = (√3 − √2)/4 > 0.07945,
    lim inf (u₁+u₂)/u   ≥ D₀ = (2√2 − √3)/8 > 0.13704.

No motion at a different spine vertex enters this estimate.
The third outer neighbor Eᵢ is used only through its position.
The motion can vary from turn to turn. Both bounds hold directly
for compatible one-sided infinitesimal motions on the limit.

In particular the two W neighbors alone supply at least
D₀^(1/4)/2 > 0.3042 in the sum of the **capped relative weights**
after sharing each W equally between its two incident spine
vertices. This is a lower bound on the weight available for the
donor calculation. It does not bound the signed donor balances.

In the [weighted setting of the earlier estimate](outer.md#4-application-to-the-gap-lists)
the off-line mass fraction at exponent 1/4 improves from 10.17%
to **at least 23.32%**. The mass divergence hypothesis remains.

## 1. The two normals to compare

Translate Vᵢ to the origin. Write a,b for the spokes to
Vᵢ₊₂,Vᵢ₋₂ and w,e,t for the spokes to Wᵢ,Eᵢ,Wᵢ₋₂.
All are unit. The reduced cyclic link reads

    a, w, e, t, b.

Consecutive products are 1/2. Use h = √3/2 and n = b×a/h.
The proof uses two types of direction at this five-star.

* By [the first-ring theorem](returns.md#5-the-entire-first-ring-repeats),
  n has nonnegative dot product with each of the oriented face
  normals in that cyclic order. These are shape restrictions from
  comparing the strip with its own three-step shift. Reversing
  all chosen normals simultaneously leaves the restrictions
  unchanged.
* A limiting unit displacement U at the spine vertex has, after
  a possible sign reversal, nonnegative dot product with all
  five normals. This follows from the stabilized comparison signs
  and [the corner estimate](hinges.md#1-moving-in-from-a-corner).
  The three central faces alternate signs in sheet orientation
  and point to the same physical side after accounting for their
  alternating normals. All outer faces continue across ordinary
  edges. The sign conclusion for markings of a single embedding
  is given in [the local order proof](cuts.md#1-local-order).

The edge equation implies the two speed ratios have lower
bounds |w·U| and |t·U| along any subsequence with this direction.
Indeed the mean of the two oriented unit edge vectors has norm
at most one and the same product with the two endpoint
displacements. It tends to the limit spoke. No division by a
neighbor's speed is required. Thus it suffices to prove the
two projection estimates for every U as above.

## 2. The projected area cannot collapse

Put z = w·t and D = −n·(w×t). Take coordinates

    a = (1,0,0),     b = (1/2,−h,0),     n = (0,0,1),
    w = (1/2, h c₁, h s₁),
    t = (1/4 − 3c₂/4, −h(1+c₂)/2, h s₂).

Here cⱼ²+sⱼ² = 1 and 0 ≤ cⱼ ≤ 1 by the exterior flap
inequalities. Put C = (c₁+c₂)/2, L = (c₁−c₂)/2. Expansion gives

    D = h(1+2C−3C²+3L²)/4,
    z = 1/8 − 3(c₁+c₂+c₁c₂)/8 + 3s₁s₂/4
      ≤ Z(C) − 3L²/8,       Z(C) = 7/8 − 3C/4 − 9C²/8.

The inequality uses 2s₁s₂ ≤ s₁²+s₂². Also z ≥ −1/2 since
w,t each make angle 60° with e. In particular C = 1 is
impossible and D > 0.

The new restriction comes from **both intervening faces**.
Write τ = (w×t)·e. Resolve n in the basis w,e,t by the
determinant identity, without dividing by τ:

    −τ n = [n·(e×t)] w + D e + [n·(w×e)] t.

All three coefficients are nonnegative. Dot with e to get
|τ| ≥ D. The Gram determinant gives

    D² ≤ τ² = (1−z)(1/2+z).

We claim C ≤ √(2/3). Indeed if C were larger then z ≤ Z(C)
would be below zero. The polynomial (1−z)(1/2+z) is increasing
up to z = 1/4. Set D(C) = h(1+2C−3C²)/4. Then

    0 ≤ (1−Z(C))(1/2+Z(C)) − D(C)²
      = (1−Z(C))(1−3C²/2),

a contradiction. By concavity, D(C) on the allowed interval
is at least its smaller endpoint value D₀. Thus D ≥ D₀. The
same increasing polynomial now gives

    z ≥ z₀ = Z(√(2/3)) = 1/8 − √6/4,

since (1−z₀)(1/2+z₀) = D₀². Also z ≤ 7/8.

## 3. A displacement cannot evade both projections

Write k = −(w×t)/√(1−z²), r for the length of the projection
of U onto the plane of w,t, and x = w·U, y = t·U. Then

    x² − 2zxy + y² = (1−z²) r².

If k·U ≤ 0, the condition n·U ≥ 0 gives r ≥ n·k
by resolving both vectors into their components parallel and
perpendicular to k. Hence the displayed expression is at least
D². Its upper bounds (|x|+|y|)² and 2(1+|z|) max(|x|,|y|)²
give the sum estimate immediately. For z ≤ 0 we get

    max(|x|,|y|) ≥ D₀ / √(2(1−z₀)) = m.

For z ≥ 0 we have C ≤ 2/3 because Z(2/3) < 0. Thus
D ≥ h/4 by concavity and max(|x|,|y|) ≥ h/8 > m.

If k·U > 0, consider the unit vector

    N = ((w−t)×e) / |w−t|.

It is unit since e·(w−t) = 0. As a positive multiple of
w×e + e×t it satisfies N·U ≥ 0. A direct product gives
N·k = −1/√(2+2z). Applying the same component argument with
−k gives r ≥ 1/√(2+2z). Consequently

    |x|+|y| ≥ √((1−z)/2) ≥ 1/4,

so that the maximum is at least 1/8 as well. This completes
both estimates.

The constant m is sharp for these **local projection constraints**.
Take c₁=c₂=√(2/3), s₁=s₂=1/√3, e=n and U=(h,−1/2,0).
Then w·e=t·e=1/2, both normals in §1 satisfy their tests and
w·U=t·U=m. This is a five-star calculation. It does not supply
a full sheet or a motion of the neighboring stars.

## 4. Capped weights and the share outside the line

For 0 < s ≤ 1 put b(u)=min(1,(u/T)^s) at any T > 0. For
positive u,

    min(1,b(uⱼ)/b(u)) ≥ min(1,uⱼ/u)^s.

Thus the sum of the two capped relative weights has lower
limit at least D₀^s. Use subadditivity when both speed ratios
are below one. This also gives the stated factor D₀^s/2 after
the W shares. In particular, if both W balances have a common
nonnegative lower bound B, these two neighbors together supply
at least B D₀^s/2 in the limiting test of
[Astra, §3](https://github.com/minormobius/agent01/blob/f123f5b6/audits/astra/four-d/c-f547a1b04fc75/README.md).
One cannot multiply by a negative lower bound in this argument.

Here are details for passing to a weighted law of roots. Use
[the earlier setting and marks](outer.md#4-application-to-the-gap-lists)
and [the two-sided gap lists](cuts.md). A positive gap has
two trace placements Y,Z. Use either order, keep both in the
lists, and weight by exp(−η |midpoint−center|) b(u). Assume
the total W is finite and tends to infinity at each fixed η > 0.
One may retain whole orbits as in the cut theorem.

Fix any d < D₀ with d > 0. For sufficiently long and accurate
marked spines, outside boundedly many labels per spatial unit
ball, at a marked root the **actual** displacements satisfy
u₁+u₂ ≥ d u. To justify uniformity, take the centered first
trace close to the compact many-copy set and the two traces
close on a sufficiently large ball. Failures along growing
balls with tolerances tending to zero would give a common
many-copy limit with an exact flat line and a limiting unit
root displacement. The two traces can be approximated by
actual ordered flags to error o(u) on each tested ball,
using [the trace construction](cuts.md#5-traces-and-the-missing-target-term).
Choose distinct approximating flags since u > 0. The local
order and §3 contradict failure. At any fixed tolerances the
discarded labels are bounded in number per unit ball by the
bin and variation arguments of the earlier proof. These
arguments do not require a positive lower bound for u.
Use marks long enough for the uniqueness of the underlying
abstract line within four steps, as in that proof.

At each remaining marked source send the amount
min(b(u), b(uⱼ)) to each W neighbor, with the source discount.
Split equally among its seven markings. Positive destinations
are present after discarding the bounded cut exceptions.
The total sent is at least d^s times the source weight. Each
receiver is unmarked and can receive at most twice its own
weight times exp(η). Indeed in its frame all contributing
sources lie on the same abstract line, and a W touches that
line at just two vertices. At each there are at most seven
inverse markings, canceled by the split. This uses the same
index count as [the earlier transfer](outer.md#4-application-to-the-gap-lists).

Writing M for all marked weight gives

    d^s (M − Oη,d(1)) ≤ 2 exp(η) (W − M).

First let W grow. The open mark test contains the event of
an exact line at the root, so the probability bound passes
to weak limits. The same fixed test works as η decreases.
Then let d increase to D₀. The fraction of weight **off**
the line in the iterated limit is at least

    D₀^s / (2 + D₀^s).

For s = 1/4 this exceeds 0.2332. No claim of uniform positive
signed surplus, or of divergence of the required mass, is
made here.

Run `python3 -BS spokes.py` in this directory for the
[algebra and constant checks](spokes.py).
