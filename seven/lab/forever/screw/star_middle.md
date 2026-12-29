# A counterexample needs an absolute height above three quarters

29 December 2026 · [Rule](star.md#1-exact-rule-and-domain) ·
[Three-quarter replay](star_band.py) · [Grid](star_start.md) ·
[Polar bounds](star_apex.md)

**Proposition.** Write tᵢ=U·bᵢ for the heights of the seven unit rays
in the direction of the central unit velocity. Every ordinary star with

    −3/4 ≤ tᵢ ≤ 3/4    for i=0,…,6

has B > .0010079. The conclusion includes every boundary and makes
no restriction on how often the signs change.

Together with the [polar result](star_apex.md), any counterexample to
the ordinary bound would satisfy

    3/4 < maxᵢ |tᵢ| < .9999.

In particular, after rotation and sign reversal the ray at 0 can be
taken at a strict angle between arccos(.9999) and arccos(3/4) from U, and all other
absolute heights are at most t₀. The possible positions inside
that range are narrowed further by the [27/32 bound](star_roof.md).

## A restriction up to three quarters

[Enumerate](star_band.py) the 6⁷=279,936 products of closed
quarter intervals covering the cube. As in the [initial grid](star.md#5-how-far-back-does-the-check-go),
use outward rational bounds for the seven longitudes. The sum of
the lower bounds already exceeds 2π on 15,056 products. The sum
of the upper bounds falls below 2π on another 39,452. The other
225,428 reduce to **8,260 representatives** by shifts, reversal
and simultaneous height negation. We use no restriction on the
ordering of the original heights. Every representative is covered.

| Method at first completion | Representatives |
|---|---:|
| Whole-box chain, layers 1, 2, 3 and 5 | 2,051 + 1,048 + 1,220 + 66 |
| Uniform table alone | 2,690 + 450 |
| Uniform table then chain | 315 |
| Two tables with chain where needed | 252 |
| Three tables with chain where needed | 168 |
| Total | 8,260 |

The plan supplies only the method per index. The verifier generates
the coordinates itself and checks that every word is assigned.
All methods handle endpoints, including singular folds. Each
successful payment proof gives ΣF > 4.764940. Adding √5−7 gives
B > .0010079 since 2.2360679² < 5. This proof uses no archived
worker estimates or queue assumptions.

**Last cases.** At the [preceding checkpoint](https://github.com/minormobius/agent01/blob/25bd09f32dfe7784b85891d28eb85760416304e5/seven/lab/forever/screw/star_orbits.plan)
the 15 omissions were precisely the quarter words

    (2, −1, a, b, c, d, −2),    a,b,c,d ∈ {−1,0},

except for all four digits equal to −1, which was already covered.
Here j denotes [j/4,(j+1)/4]. In particular the first ray had
two neighbours of nonpositive height. [Mode 9](star_chain.md#78-a-closed-bound-on-the-nonpolar-part-of-a-box)
on these whole products takes 85,167 visits, maximum depth 30.
Layer 5 uses a limit of 50,000 visits per product, 56 cells,
15 passes and switch 500. These are the actual visits by index.

| Index | 714 | 719 | 720 | 738 | 740 |
|---|---:|---:|---:|---:|---:|
| Visits | 4,904 | 4,206 | 5,429 | 4,228 | 8,958 |
| Index | 744 | 746 | 831 | 833 | 839 |
| Visits | 3,964 | 5,119 | 3,939 | 8,082 | 6,805 |
| Index | 841 | 864 | 866 | 872 | 874 |
| Visits | 8,762 | 4,038 | 8,145 | 3,839 | 4,749 |

For the geometry and inventory alone, then for the complete
calculation including the payment proofs, run

    python3 -BS star_band.py
    python3 -BS star_band.py --replay

These products are part of the [full grid](star_start.md).
The following two shorter calculations check the inner cube
|tᵢ|≤1/2 separately.

## Shorter proof for the half-height cube

Partition each coordinate into four closed quarter intervals.
Take every word of length seven over −2,−1,0,1, where the digit
j specifies [j/4,(j+1)/4]. Test all shifts and reversals, both
before and after replacing every digit j by −1−j. These 28
[operations](star_start.md#quotient-of-the-initial-grid) preserve
the hypotheses and the score. Taking the largest word from each
orbit gives 650 different words.

Check the full 650 products with [the integer chain](star_chain.md)
using mode 5, 12,000 visits per product, 56 cells, 15 passes
and switch 500. Every product passes at ΣF > 4.764940.
Since 2.2360679² < 5, this gives the claimed bound on B.

    python3 -BS star_middle.py

This direct calculation took 61,382 visits. The maximum for
one product was 4,364 and the maximum depth was 25. The
calculation needs no worker output, job plans or shared tables.
The chain handles all geometry tests directly.

## Alternate proof from the initial grid

Use the four closed intervals [j/4,(j+1)/4] for −2≤j≤1 in each
coordinate. Enumerate all 4⁷=16,384 products. For each of the seven
faces apply the [rational longitude bounds](star.md#5-how-far-back-does-the-check-go)
from [star_grid.py](star_grid.py). On this cube J² is nonnegative,
since x²+y²−xy≤3/4. Also 1/2−xy≥1/4, so the two-argument
arctangent is defined even at J=0. The sum of lower longitude
bounds exceeds 2π in 4,652 products. None of these can contain
an ordinary star.

For each of the remaining 11,732 words take the lexicographically
largest image under shifts, reversals and simultaneous height
negation. The [symmetry argument](star_start.md#quotient-of-the-initial-grid)
applies also at zero and at a shut hinge. The verifier enumerates
all 28 operations and compares the answer with the general orbit
routine on every word. There are 450 distinct representatives.

### Testing the 450 representatives

The input of every payment test is regenerated from the cube.
The two grid plans select the method by zero-based index after sorting
the representatives. They supply no coordinates or scores. Take
a whole-box proof when both methods are available.

| Proof | Representatives |
|---|---:|
| [Whole-box chain](star_chain.md), layers 1, 2, 3 | 36 + 28 + 150 |
| [Uniform table](star_strip.md), 8 or 16 slices | 141 + 16 |
| Uniform table and chain, methods 17, 18, 20, 22, 23 | 38 + 2 + 1 + 12 + 1 |
| [Two tables](star_sector.md) and chain, methods 25, 26, 30, 50 | 2 + 13 + 8 + 2 |
| Total | 450 |

For clarity the two method-50 words in signed quarter units are

    65   (1, 0, −1, −1, 0, 1, −2)
    153  (1, 0,  0,  0, 0, 1, −2).

After intersecting the two sets of surviving height intervals,
the chain proves the two residual products in 697 and 499 visits,
respectively, each at maximum depth 20. Although this method
allows a separate pole branch, the heights here never reach a pole.

Each successful payment test proves ΣF > 4.764940. Since
2.2360679² < 5, adding √5−7 proves the claimed bound.
The proof uses no archived numerical discards. These products
already count toward the full grid proof.

## Replaying the alternate proof

To use the same table proofs as the initial grid run

    python3 -BS star_middle.py --tables

To check only the longitude enumeration, symmetries and proof
assignments, run

    python3 -BS star_middle.py --inventory
