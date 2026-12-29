# The cut loss has to occur inside spatial windows

29 December 2026 · [Orbit argument](rank_escape.md) ·
[Finite tests](rank_windows.py) · [Surface cut](rank.md)

The [global obstruction](rank_escape.md) still allows a large
number of handles arbitrarily far apart. Here is a local
restriction, under the same hypotheses and review dependencies.
Lengths are in unit edges. The estimates are deliberately coarse.

For an ordered gap with absolute placements Y,Z on the quotient
S, use one of the following maps P from its vertices into space.

* P = Y.
* P = Z.
* P = (Y+Z)/2.

Fix one choice. All three maps have edge lengths at most one.
For a cube of side L parallel to the coordinate axes consider
finite vertex sets A whose **images** are in the cube, and count
their full edge boundary in S. Define

    Δ(L,h) = sup ( h |A| − |∂A| )

over such sets and all cube locations on this one orbit. Allow
the empty set. For every **fixed integer** L in a row below,
there are uniformly boundedly many gap labels per spatial unit
ball with Δ(L,h) at most the listed loss.

| L at least | h | Loss |
|---:|---:|---:|
| 28,000 | 2.236060 | L / 250,000 |
| 28,000,000 | 2.235061 | L / 250,000,000 |

Thus, for example, after discarding bounded counts there must
be a finite domain in some cube of side 28,000 with

    |∂A| < 2.236060 |A| − .112.

Its essential topology has positive charge since 2.236060 < √5.
The three conclusions may be imposed simultaneously by a finite
union of exceptional sets. The witnessing cubes can differ.
No proximity to the initially sampled vertex is asserted.
The exceptional count is allowed to depend on L.

## 1. Mass in a fixed quotient ball

Use the restricted selection of [the orbit argument §1](rank_escape.md#1-select-on-the-proposed-exception)
on a family of unbounded local counts. Record the same exact
flag identifications, so the limiting quotient uses only the
equalities retained from the actual sequence. Write Bᵣ for the
graph ball of radius r there. Use G for speed relative to the
root at D > 0 and b for the activity bit at D = 0. Almost surely,

    Σ_{v in Bᵣ} Gᵥᴰ > 1 + r/4         at D > 0,
    Σ_{v in Bᵣ} bᵥ  ≥ 1 + r           at D = 0,                   (1)

for integers r ≥ 1. For the binary assertion, a finite connected
component of active vertices is impossible. Use its fastest
class and set all other velocities to zero. Every outside
neighbour is inactive and has zero relative speed to that
class. The [absolute cancellation](rank_escape.md#3-no-atom-within-an-orbit)
on that finite support gives a contradiction. Hence the root
component meets each distance sphere.

At positive D put p = 19/12 and c = 1/3200. Sum the same
[Paper 2 divergence inequality](../../../papers/p2/paper.tex)
over Bᵣ₋₁. Internal edges cancel. Each cut term is bounded by
π times the **outer** endpoint's p-power, and each outside
vertex occurs at most seven times. As .007/(7π) > c,

    Σ_{dist(v,o)=r} Gᵥᵖ ≥ c Σ_{Bᵣ₋₁} Gᵥᵖ ≥ c (1+c)^(r−1).

Raise to the power D/p, which lies in (0,3/19). Subadditivity
and 3200³ < 4¹⁹ give the stronger shell estimate

    Σ_{dist(v,o)=r} Gᵥᴰ ≥ [c (1+c)^(r−1)]^(D/p)
                          > (1+c)^((r−1)D/p) / 4.             (2)

Summing yields (1). No global boundedness of the velocities is
used.

Return to the selection steps. Let mₓ be individual flag mass
and Mᵥ the mean of its seven vertex markings, using zero for
a missing flag. All but o(W) of the sampled mass satisfies

    Σ_{v in B_L(x)} Mᵥ ≥ (1+L/4) mₓ.                           (3)

Indeed for fixed L the ball and its marked vertices use finitely
many words. Their coincidences stabilize by the recorded bits.
Off the vanishing cut exceptions each of the seven target mass
ratios converges to Gᵥᴰ or bᵥ. Use the strict excess in (1)
over the right side of (3). The finite-ball statement concerns
the quotients before taking the limit.

## 2. Divide space once and count enlarged cubes

Partition space into half-open cubes of side L with a uniform
random shift in [0,L)³. Work per orbit, keeping all vertices
in a cube together. Put T = Σ Mᵥ = W/7, summed over the family.
The sum of the peak Mᵥ in each occupied cube of each orbit is
at most

    27 T/(1+L/4) + o(T).                                        (4)

For each nonzero peak choose one maximizing vertex and a marking
there with mₓ ≥ Mᵥ. Summability guarantees attainment. Peaks
whose chosen flags fail (3) cost at most their total bad mass,
uniformly in the shift. Otherwise charge the peak to its L-ball
using (3). All images in that ball belong to the same cube or
one of its 26 neighbours. Thus the sum of ball masses counts
any given vertex at most 27 times. There is one peak per
orbit and cube, regardless of how disconnected the preimage is.

Write B for an upper bound on Δ(L,h) on the whole selected
family. Within each piece extend its masses by zero outside it.
Integrating the defining cut inequality gives internal directed
edge minima at most (7−h) times its mass plus B times its peak.
This identity counts the full boundary, including edges to
other cubes. The chance an edge crosses a cube wall is at most
the sum of its three coordinate differences in absolute value
divided by L, hence at most √3/L. The total directed minima
are at most 7T before division into cubes. Restoring crossings
in expectation therefore costs at most 14T/L.

By (4) and the same [49-move comparison](rank.md#3-apply-the-cut-before-passing-to-a-limit)
as before we obtain

    E Σ z ≤ 7−h + 14/L + 27 B/(1+L/4).                         (5)

In both rows the right side is strictly below 4.764940, since
14/L + 108 B/L is less than .001 and .000001 respectively.
This contradicts [the signed lower bound](rank_escape.md#1-select-on-the-proposed-exception).
For Y alone, reversing the order interchanges Y and Z. Selection
can keep just the offending **ordered** orbits: a change of flag
preserves which placement is first, and the exchange proof only
uses such changes. The original catalogue has both orders.
Equivalently the property of having at least one offending map
in the pair is invariant under order reversal. Choose an
offending map once per orbit in that case.

## 3. Rate at positive exponent

For a single family of unbounded local counts with its own
D > 0, suppose Δ(L,h) ≤ B(L) uniformly in that family. Replace
1+L/4 in (5) by

    1 + (1/4) Σ_{j=0}^{L−1} (1+c)^(jD/p).

The strict lower bound in (2) justifies this replacement at
each fixed L. Thus for either displayed h the uniform bound
B(L) must grow at least exponentially for all sufficiently
large L. For example, at D ≥ 1/20 the base can be taken as
1+1/110000 since its 95th power is below (1+c)³. In particular
a family with a uniform polynomial bound on the number of
quotient vertices per spatial cube can only supply exponent
zero, even if stabilizer ranks are unbounded.

This conclusion concerns all vertices of the quotient and
a single family with a common growth bound. It gives no
uniform polynomial estimate from the ambient dimension alone.
The maps may return to the same cube arbitrarily often.

## Checks

Run `python3 -BS rank_windows.py`. This checks the numerical
comparisons by rational arithmetic and the spatial accounting
in 12,800 partitions of small weighted test maps. It verifies
the wall correction and the 27-fold overlap estimate. The
shell and selection arguments are analytic.
