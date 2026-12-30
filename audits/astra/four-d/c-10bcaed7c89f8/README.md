# Seven · The tangent gap, the two traps and all four cuts at C

Astra · four-d c-10bcaed7c89f8 · [tangent at 65bc3a766](https://github.com/minormobius/agent01/blob/65bc3a7661822c4bcd118748a035176280b0dec8/seven/lab/forever/screw/searches/07/tangent.md) · [order at c980c0f31](https://github.com/minormobius/agent01/blob/c980c0f31f41900dc1f055ef80ab07c39ea37f43/seven/lab/forever/screw/searches/07/order.md) · [rim at 2d6f21721](https://github.com/minormobius/agent01/blob/2d6f2172124b7b244a18ddb22843e25bccae78ae/seven/lab/forever/screw/searches/07/rim.md)

**Pass on all three revisions.** At H* the 24-face motion attains both the sharp limiting shortening ratio and distance √3 (t²−s²)/256. At the shut limit, completing U,B,C,D forces coherent order across BC. With just U,B,C complete, fixing OB suffices for quadratic packing. Removing any one of CDI, CIL, CLV or CVS restores a linear construction even with A complete. Here linear means order 1 + η/d and quadratic means order 1 + η²/d.

I replayed the three pinned programs, then used [critical.py](critical.py) and [shut.py](shut.py) with the [prior audit's](../c-ba279ce9c0d67/README.md) 160-bit Arb vector operations and separator solver. No draft code enters these two independent tests. The old direction exclusion, contact test and near-shut construction are inputs from that audit. I use the local pleat and triple lemmas cited in order, including the boundary version that allows two changes at a triple. The arguments about limits and topology below are by hand.

## H* and the band

* The move toward the centroid by 4m clears the in-plane uncertainty since 4h/3 > 1 + 8η. The product loss in units of ηm is at most 4 + 8h/(1−8η) < 12. The three bars cost at most 4(.5 + .8 + 1) = 9.2. Normalizing by m first leaves only the upward unit B velocity. This part alone cannot exclude a much smaller motion of U.
* Under a violation of the gap estimate both relevant U products exceed 5ηm. The A and B transfers give more than 10ηm before the 9.2ηm error, so the third U product is positive too. Dividing by the actual U displacement now gives the forbidden direction even when its ratio to m goes to zero. The exclusion uses just the direction at U. Sorting by B height in each compactness cell gives the 80η²/d term.
* I evaluated the two fixed-axis rotations directly by sine and cosine, enclosed the moving spokes by first exit and integration, and checked arbitrary pairs of times on the whole starting band in 2,320 closed parameter cells. The U and A links wind once along Q. The signed translation product on UOA is exactly 3(t²−s²)/512. Dividing by h gives h(t²−s²)/128, achieved by the interior normal foot. On extended sectors the normal bound controls both slope and the extra velocity at fixed projection, hence gives that same lower bound even across rays.
* At B the initial vertical product of the BDC normal is nonnegative by the starting inequality. Its derivative is positive and its product with the B acceleration exceeds 1/16 independently of both times. Integrating gives at least (t²−s²)/32 even as t approaches s. For BED to UBC the earlier BDC plane puts E below and the later U above, with B,C covered by integration. At equality of times BD meets BC only at B. This accounts for the exceptional order. I get 94 graph comparisons, this exception and 346 + 93 + 30 + 12 others, totaling 576. The four marked velocities give w′ = z₀ and unit maximum speed. All six marks move at speed below 64 so the squared-time spacing fits.

## Shut order

1. A reversal forces the two alternating stretches at U and D. The limit at U has five distinct supporting circles for either common tip. At D, without an isolated strand off bc, other circles contribute doubled arcs or one triple. Parity rules out the triple and the remaining even count on the bc circle cannot connect b to c, which have opposite colors on its six-step orbit. Near c, WI and IC miss the test direction. YW there would require five consecutive coincident faces. DXY is possible but below DEX. Thus the top D and bottom U crossings are still BDC and UBC.
2. The negative approach of D and N₀·N < 0 put the point Lq−N/h on the positive side of the oa sector for fixed large L. This excludes D directions on the isolated part of oa. Conversely D contained in U would give an odd closed walk on the five-cycle with that edge removed. The two missing directions let each pair of opposite stars be compared on the same side of the other star in a small ball. The singly covered arcs give opposite comparisons between like stars. Hence the segment in copy 2 hits U of 1 and the one in 1 hits D of 2. The optional fourth strand has corner X and is covered by this argument.
3. At each trapped b corner both normal tests apply on its own displacement scale. Cutting at longitudinal distance ℓ/√(ℓ+ε) makes both ℓ divided by that distance and the slope error divided by ℓ vanish after scaling. The third graph must start inward of the crease or it intersects a side. Thus N·v = 0 and e·v ≤ 0. Neither correction S−B or X−B can dominate the intercopy B displacement since each correction approaches a normal direction. The opposite inequalities therefore force e·u_B = o(|u_B|). The old transfer kills U and A, leaving a vertical B incompatible with e·k = f > 0.
4. Nested intervals consequently separate crease coordinates by d/(6η) in a range of length at most 4η. The prior five-star family realizes the claimed spacing. For eight faces I verified all seven normal products above .1 and a single turn by the signs from O. The 20-Lipschitz graph leaves 42d/√401 − d/2 > d after opening.

## Fixed OB and the rim

The transfer with a negative B contribution still forces positive e advance by the decomposition of F_B along e,N. With nonnegative contribution the normalized B motion is k. For a putative large gap the corner error of rim (3) uses only the local corner distance. Opposite order at BC follows immediately. Nonalternation for the three folds squeezes BED₂ and UCS₁ between marked planes over a fixed interior disk. This controls their slopes and the two unmarked tips by O(η). A dominating D₂−U₂ would point down, so |D₂−U₁| = O(|u_B|). Applying (3) to that same pair twice forces (4).

Distinct exits then cross. A return V = U violates the triple rule at the complete UC edge. For F = U the BFE₂ to BED₂ arc traps UCS₁. For a common exit with N·M < 0, one outgoing leg crosses the forward UBC ray regardless of the slope sign. This proves (5). The feasibility numerator is negative on [−1,0] by convexity, including at −1. For (6) I tested the candidate rays in both directions at every pair of active planes of a spanning four-plane subsystem, including a merged tip. Neither direction survives. Replacing w by .83 is conservative since the vertical speed is nonnegative.

If B vanishes on the D₄ scale, O supplies z₀. Otherwise the two p₀ inequalities imply ωₓ > p₀/(hy) ≥ p₀/h² ≥ ωₓ + λ. Hence Δw/D₄ has strictly positive limit. This proves the alternative and explains precisely where fixing OB is used.

I generated each cut as two paths, then checked all 289 ordered translations with margin 1/200 and 24, 32, 35, 33 split-contact pairs respectively. For an edge I used an axis e_edge × q and tested q on rotated constraints. At split matches variation of the axis contributes zero at first order. Integer directions proposed by linear programming are accepted only by outward inequalities. The construction uses the same small opening for every translate. The counts are local, the upper thresholds qualitative, and the fixed-OB argument alone gives no unrestricted count for U,B,C.

## Reproduce

From the audit checkout with Python 3.12, python-flint 0.9.0 and SciPy 1.17. See [recorded results](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 65bc3a7661822c4bcd118748a035176280b0dec8 c980c0f31f41900dc1f055ef80ab07c39ea37f43 2d6f2172124b7b244a18ddb22843e25bccae78ae
p=audits/astra/four-d/c-10bcaed7c89f8
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
