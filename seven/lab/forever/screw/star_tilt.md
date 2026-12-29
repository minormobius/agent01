# Using the polar relation in the ordinary prices

29 December 2026 · [Rule](star.md#1-exact-rule-and-domain) ·
[Angular estimate](star_balance.md) · [Chain proof](star_chain.md)

The minimum cost of seven rays can be larger than the sum of
their separate minima. In particular the folds at which the rays
are cheapest may be incompatible with the longitude sum. Mode 3
of [the checker](star_chain.cpp) uses that fact twice, first to
narrow the folds and then to change the prices in the closed walk.

## 1. A second linear constraint

Try the [symmetries](star_start.md#quotient-of-the-initial-grid)
given by a cyclic shift and possible simultaneous sign change.
Require tᵢ≥3/4 throughout the input box on H={0,3,5}. If this
fails, use mode 2. Otherwise trim the four other heights to
[−1/4,19/20]. Each has an adjacent high ray and hence satisfies
[the face bound](star_balance.md#2-a-uniform-estimate-on-a-single-face).

Let wᵢ be 1 on H and 1/2 elsewhere. On each remaining subbox
[the shared routine](star_cap.h) gives an interval G containing

    Γ = −Σ wᵢθᵢ.

This is precisely the [six high-low faces and one low-low face](star_balance.md#5-comparison-on-the-earlier-lists)
estimate. It includes the possible assignment of longitude at a
pole. It holds on the subbox after the earlier geometry checks
because every surviving star still satisfies the same longitude sum.

Form intervals Aᵢ for wᵢθᵢ from the current folds. Require ΣAᵢ
to meet −G. Refine θᵢ by intersecting with

    (−G − Σⱼ≠ᵢ Aⱼ) / wᵢ.

The sum excluding i can be recovered exactly by removing the
stored lower endpoint from the sum of lower endpoints, and likewise
for the upper endpoints. The sums are integer additions of the
same outward rounded terms. Use the original simultaneous relation
again. Two passes suffice for the test, with no convergence assumption.

## 2. Moving a common charge out of the walk

Use λ=7/8 when every t interval is on one side of zero and the
last pass gave inf G + sup ΣAᵢ > 1/20. Otherwise use λ=0. The
switch is a heuristic. The argument below works for either choice.

For λ>0 choose σᵢ=1 on a nonnegative interval and −1 on a
nonpositive one, breaking a tie at the singleton zero in favor of 1.
Take Dᵢ=−σᵢθᵢ and mᵢ=16λσᵢwᵢ. In particular a **negative**
low ray carries mᵢ=−7. At t=0 a moving ray has a=0 and R=0,
and at rest F=0. Both prices permit this choice of sign. If λ=0
all mᵢ vanish and we keep the original enclosures of D.

    Fᵢ* = Fᵢ − mᵢDᵢ/16
    Σ Fᵢ = Σ Fᵢ* + λΓ ≥ Σ Fᵢ* + λ inf G.

The code converts λ inf G to millionths by rounding **down**,
even if negative. Subtract that integer from the walk threshold,
restore the old threshold before recursion, and reject only on
strict excess. Every walk from a putative counterexample would
pass the new threshold. Negative edge costs are allowed throughout
the finite seven-layer recurrence.

## 3. Interpolation with the new prices

At a slow knot with s=r^(1/4), the two candidates are

    K − mD/16,     sK − mD/16.

The second charge stays outside the weight s. At a fast knot
use only the first expression. For fixed s and a each candidate
is affine in D. Evaluate both endpoints of the enlarged D interval
and take the smaller complete price. On either endpoint, in
millionths, subtract ceil(mD/16) from the old pointwise lower bound
with D expressed in millionths. At rest the branch s=0 bounds the
corrected price too.

For each fixed D the charge is constant in a and s, including
along the curve with |t| fixed. Thus the [interpolation errors](star_chain.md#3-a-price-table-with-a-proof-of-its-interpolation-errors)
are unchanged. The charge has magnitude at most 7·3.142/8 < 3,
and the caches include the signed integer m. No sign test on the
corrected price is used to choose its weight.

## 4. A reproducible example

Round-two index 860 exhausted 20,000 visits under mode 2 and a
rotated version exhausted 25,000. Mode 3 proved the original box
in **11,306 visits** with maximum depth 32. Reversal covers 6795.
A rotation starting at index 5 of the target covers 12470.
The [driver](star_early.py) checks both containments directly
against the source box in integer coordinates.

Run the whole layer on the [pinned archive](star_start.md)
from this directory.

    python3 -BS star_early.py --archive PATH --layer 4

The first four modes kept the 56 positive controls in [star_edges.py](star_edges.py).
This is a check for accidental rejection. The proof obligations
for unlisted height boxes are unchanged.
