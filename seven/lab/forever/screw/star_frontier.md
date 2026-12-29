# Which ordinary boxes are still open?

29 December 2026 · [Grid](star_start.md) · [Band proofs](star_span.py) ·
[Inventory](star_frontier.py) · [Partial assignments](star_frontier.plan)

The [full grid count](star_start.md) counts only starting cells
proved in their entirety. A remaining cell can already have large
parts proved. The inventory here uses those partial proofs too.
It regenerates each open closed product down to integer endpoints.
It does not rely on discard decisions by any historical worker.

<!-- numbers -->
At the 25,625-word checkpoint, **132,654 of 132,665** starting
boxes pass in full. The other 11 reduce to three double words and
one triple word. Above 15/16 these have 9 marked products.
Of these, 2 pass in 28,804 visits and 3 are contained in earlier
products up to symmetry. That leaves **4 explicit products**.
The counts use the signed runs and checked assignments. The
combined replay below has not been run end to end.

| Grid index | Digits | Starting boxes | Export label |
|---:|---|---:|---:|
| 15544 | `7575335` | 2 | 32108808 |
| 15563 | `7575435` | 4 | 32108941 |
| 15566 | `7575445` | 2 | 32108962 |
| 15615 | `7575755` | 3 | 32109305 |

For each exported product take **t₀ in [15/16,1]**. Read each
other digit d as [(d−4)/4,(d−3)/4]. In particular the other
steep coordinates still run all the way to 1. No comparison
between their heights and t₀ is required.
<!-- end numbers -->

## Eliminating the last digit 6

At the [five-product checkpoint](https://github.com/minormobius/agent01/blob/d68b81af4f0a8171a0b82bfbcd34e2ad96aaad5f/seven/lab/forever/screw/star_frontier.md)
the last word with digit 6 was 7657575. The remaining position
zero product passed in **298,335 visits** at depth 56. This is
code 4 of [the band proof](star_span.py), with a million-visit
limit, 64 cells, 16 passes, switch 500 and mode 14. The discovery
run added a diagnostic print of the current box every 20,000
visits and at depth 128 or more. The replay omits that print.
The [independent audit](https://github.com/minormobius/agent01/blob/622b5910a324bb8225f2b3b744820e0016545c77/audits/astra/four-d/c-379d01c795acf/followup/README.md)
checked the earlier five products and their assigned lower bands.

## Every shared neighbour is below half height

Call a ray a shared neighbour if both adjacent heights reach
3/4. There is at least one by the [spacing theorem](star_patterns.md#no-adjacent-steep-rays).
In any ordinary counterexample **each shared height lies strictly
between 1/4 and 1/2**. In fact **every nonsteep height
is strictly below 1/2**.

Indeed [the lower band is now complete](star_range.md#closing-the-band-through-1516).
Choose digit 7 at every height equal to 3/4. All outstanding
upper products have digit 5 at shared neighbours and no digit 6. This holds for the omitted
branches covered by symmetry too, since it is a property of
the entire word. The inequalities are strict since one could
choose digit 6 at 1/2 and digit 4 at 1/4. The inventory checks
these conditions on every outstanding word.

## No height equals three quarters

In a double, the two remote heights, at distance at least two
from both steep rays, are **strictly below 1/4**. The inventory
checks that they have digits at most 4. At equality one could
take digit 5 instead. The other five digits are at least 5.
At 1/4 one could take digit 4, so all five heights exceed 1/4.
The three nonsteep members of this group of five have digit 5,
so all three lie strictly below 1/2 by choosing digit 6 there.

In a triple **all seven heights exceed 1/4** by the same test.
This works throughout the band, independently of the
[marked test above .99](star_surf.md). In particular no height
equals 1/4. Either five consecutive heights or all seven are
above this cut.

Now suppose a height equals 3/4. Give it digit 7 and give every
other such height digit 7 as well. Changing only the chosen digit
to 6 leaves the maximum marked steep and reduces the count by
one. Both choices must remain in the list, since the starting
cells are closed. The only possible transition is from three
steep rays to two, contradicting the incompatible counts above.
This uses the entire list of outstanding words, including any
products omitted by symmetry. All negative heights are above
−1/4 so the overall sign convention does not change.

## A bound on the sum of the heights

With the same orientation the stronger [fold test](star_short.md#fold-beyond-120-degrees)
implies

    Σ tᵢ > 4091/2000 = 2.0455,        Σ tᵢ² > 9/5 = 1.8.

Thus the sum of the seven unit directions has norm above 2.0455.
For three steep heights the stronger individual conclusions give

    Σ tᵢ > 15/16 + 2(3/4) + 4(1/4) = 3.4375,
    Σ tᵢ² > (15/16)² + 2(3/4)² + 4(1/4)² = 2.25390625.

For a double, let x=M and z be the steep heights at 0 and 2,
and y the shared height. Both outside neighbours t₃,t₆ exceed
1/4. Since t₄,t₅ exceed −1/4, the four heights sum to a
positive number.

For x ≤ .986 the signed tests force z > .858. Thus

    x + z + y > 15/16 + .858 + 1/4 = 2.0455,
    Σ tᵢ² > (15/16)² + .858² + 3(1/4)² = 1.80257025.

For x > .986 both neighbours of x exceed .34 by the determinant
bound (x−√(3−3x²))/2. Now x+z+y > .986+.75+.34 and the five
squares at the steep rays and their neighbours exceed
.986²+.75²+2(.34)²+.25² = 1.828396.

## Building the remaining list

1. Start at the [initial grid](star.md#5-how-far-back-does-the-check-go)
   and take its canonical representatives. Remove whole proofs in
   either of the two plans, counting their intersection only once.
2. The [lower bound](star_range.md#closing-every-multiple-steep-case-through-2932)
   eliminates every remaining product through M=29/32. All their
   far quarters are positive. In the band from 29/32 to 15/16
   retain a word unless it has a level 30 assignment in the
   [range plan](star_range.plan). At level 32 use 15/16 to 1.
   Keeping 1 in the product avoids any reliance on the upper cut.
3. In each band cut at the first position j reaching the lower
   endpoint. Cap every earlier position at that endpoint and
   every coordinate at the upper endpoint. Use all ties and
   all positions with digit 7, in increasing order.
4. For each level 32 product with a partial assignment, run
   its signed test on the full regenerated product. The two
   integers on each plan line are 7i+j for zero-based grid
   index i, and the [upper-band budget code](star_strip.md#16-multiple-steep-rays-by-height-bands).
5. In each band and word, a product may map by rotation or
   reversal into a previous product, using closed containment
   at all fourteen endpoints. Keep the earlier one only. If
   that product still awaits proof, it appears on the open
   list. This reduction never gives credit for solving it.

The [lower bands](star_range.md#signed-tests) and the whole
proofs can be replayed together or separately. Run the
following from this directory. The first command counts assigned
words, starting boxes and the remaining tests. The second
repeats the partial payment tests. The third writes an additional
file with the count followed by one line per outstanding product.

    python3 -BS star_frontier.py
    python3 -BS star_frontier.py --replay
    python3 -BS star_frontier.py --emit open.in

The output uses the [chain input format](star_chain.py) with
target 4764940 in millionths. The label is 1000000·level + 7i+j.
A proof of all the outstanding products would complete the
ordinary bound together with the underlying replays. A failed
test with a finite visit limit gives no witness against the bound.


## Combined replay

The following command tests all whole assignments, one proof per
word, then the lower bands of every other word, and finally the
paid upper pieces. It is substantially more expensive than the
inventory. It uses only the grid, the signed arithmetic and the
plans in this directory. No historical search queues are needed.

    python3 -BS star_frontier.py --all

For the lower bands, `star_span.lower` builds the restricted
table at 111/128 on the remaining words themselves. It regenerates
the tests up to 7/8, the tests to 29/32 including the grouped
double case when needed, and the assigned tests to 15/16. It
does not call a proof that assumes the complement is already
covered. The last line of a successful replay reports the
number of products still outstanding. A global conclusion
requires that number to be zero.
