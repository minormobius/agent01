# A counterexample needs an absolute height above one half

29 December 2026 · [Rule](star.md#1-exact-rule-and-domain) ·
[Focused replay](star_middle.py) · [Grid](star_start.md) ·
[Polar bounds](star_apex.md)

**Proposition.** Write tᵢ=U·bᵢ for the heights of the seven unit rays
in the direction of the central unit velocity. Every ordinary star with

    −1/2 ≤ tᵢ ≤ 1/2    for i=0,…,6

has B > .0010079. The conclusion includes every boundary and makes
no restriction on how often the signs change.

Together with the [polar result](star_apex.md), any counterexample to
the ordinary bound would satisfy

    1/2 < maxᵢ |tᵢ| < .99999999.

In particular, after rotation and sign reversal the ray at 0 can be
taken at a strict angle between arccos(.99999999) and π/3 from U, and all other
absolute heights are at most t₀. The possible positions inside
that range still require proof.

## Direct proof in 650 boxes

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

## A restriction up to three quarters

**Suppose B ≤ .0010079 and every |tᵢ| ≤ 3/4.** At least five
**consecutive** heights have absolute value at most 1/4.
**Exactly one** has absolute value above 1/2. At least one
neighbour of that ray has height strictly opposite in sign.

The calculation gives a more precise necessary pattern. After
the symmetries above,

    1/2 < t₀ ≤ 3/4,    −1/2 < t₆ < 0,
    |t₁|, |t₂|, |t₃|, |t₄|, |t₅| ≤ 1/4.

The lower bound on t₆ is strict since adjacent unit rays have
distance one and t₀ > 1/2. Thus all possible counterexamples in
this cube reduce to a single product, up to symmetry.

**Initial classification.** Begin with the following larger list
and eliminate cases by payment proofs.

| Exceptional height | Range | Orbits left at the first check |
|---|---|---:|
| None | | 58 |
| t₁ | (1/4,1/2] | 24 |
| t₂ | (1/4,1/2] | 11 |
| t₅ | [−1/2,−1/4) or (1/4,1/2] | 15 |
| t₁ | (1/2,3/4], with t₆≥−1/4 | 6 |

**Proof.** [Enumerate](star_band.py) the 6⁷=279,936 closed
products in this larger cube. The lower longitude sums exclude
15,056 and the upper sums exclude 39,452. The remaining 225,428
give 8,260 representatives. At the [first checkpoint](https://github.com/minormobius/agent01/blob/6bfc031ef7b392b259b215d7e118644c0bb740b6/seven/lab/forever/screw/star_strip.plan)
the grid proofs already handled 8,146 of them. The table above
classifies all 114 then omitted representatives, corresponding to
3,080 products before the symmetries. No row asserts that a
compatible star exists.

For the strict inequalities, when a height lies on a nonzero
quarter boundary, select the interval toward zero. Thus only
heights of magnitude strictly above 1/2 use the outermost pair
of intervals. There is at least one by the central result.
No omitted word uses both the positive and the negative outermost
interval. Negate if necessary to make the high rays positive.
Now assign every zero to [0,1/4] and canonicalize again.
The largest digit remains positive and cannot come from a sign
flip. In each omitted word the last digit is −2 or −1, so
t₆ is strictly negative. Inspecting the other digits gives
the listed alternatives at each stage.

**Eliminating the last row.** The six remaining words with two
high rays had t₀,t₁ in [1/2,3/4], t₂,t₆ in [−1/4,0] and
t₃,t₄,t₅ in [−1/4,1/4]. Test the six whole products separately,
without merging across zero. [Layer 5](star_orbits.py) uses
mode 9 with a budget of 8,500 visits, 56 cells, 15 passes and
switch 500. All six pass.

| Representative | 6004 | 6017 | 6083 | 6086 | 6098 | 6101 |
|---|---:|---:|---:|---:|---:|---:|
| Visits | 95 | 220 | 213 | 436 | 229 | 221 |
| Maximum depth | 10 | 11 | 11 | 12 | 11 | 11 |

**From five rows to three.** The six proofs above eliminate the
last row. Another 28 cases passed on the residual products from
the tables. This eliminates all 11 exceptions at height 2 and
reduces the counts at 1 and 5 to 16 and 6. The [80 then remaining](https://github.com/minormobius/agent01/blob/866425dbcb8d3d76d3cd7e2714fa53536e03dc46/seven/lab/forever/screw/star_middle.md)
covered 2,184 products before symmetry.

**From three rows to one.** Whole-box checks in layer 5 and
further table proofs eliminate all 22 remaining exceptions at
1 and 5 and one word in the first row. Of the 8,260 words at
most 57 remain, covering 1,554 products before symmetry.
For 32 the last digit is −2 and for 25 it is −1. Every
remaining word has all five digits at 1 through 5 in {−1,0}.
The verifier checks these restrictions on the current plans,
allowing more words to be proved later.

The verifier checks every unassigned word and rebuilds the
coordinates of every assigned word. To enumerate only, and
then to include the payment proofs, use

    python3 -BS star_band.py
    python3 -BS star_band.py --replay

These are counts in the entire six-interval cube before any
symmetry convention on the input queue. They overlap the
[full grid](star_start.md).

## Replaying the alternate proof

To use the same table proofs as the initial grid run

    python3 -BS star_middle.py --tables

To check only the longitude enumeration, symmetries and proof
assignments, run

    python3 -BS star_middle.py --inventory
