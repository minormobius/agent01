# Which ordinary boxes are still open?

29 December 2026 · [Grid](star_start.md) · [Band proofs](star_span.py) ·
[Inventory](star_frontier.py) · [Partial assignments](star_frontier.plan)

The [full grid count](star_start.md) counts only starting cells
proved in their entirety. A remaining cell can already have large
parts proved. The inventory here uses those partial proofs too.
It regenerates each open closed product down to integer endpoints.
It does not rely on discard decisions by any historical worker.

<!-- numbers -->
At the 25,620-word checkpoint, **132,627 of 132,665** starting
boxes pass in full. The other 38 reduce to 6 double and
3 triple words. Above 15/16 these have 21 marked products.
Of these, 8 pass in 107,531 visits and 3 are contained in earlier
products up to symmetry. That leaves **10 explicit products**.
The counts use the signed runs and checked assignments. The
combined replay below has not been run end to end.
<!-- end numbers -->

## Every shared neighbour is below half height

Call a ray a shared neighbour if both adjacent heights reach
3/4. There is at least one by the [spacing theorem](star_patterns.md#no-adjacent-steep-rays).
In any ordinary counterexample **every shared height is strictly
below 1/2**. With exactly two steep rays the shared height also
exceeds 1/4.

Indeed [the lower band is now complete](star_range.md#closing-the-band-through-1516).
Choose digit 7 at every height equal to 3/4. All outstanding
upper products have only digits 4 or 5 at shared neighbours.
Doubles always have digit 5 there. This holds for the omitted
branches covered by symmetry too, since it is a property of
the entire word. The inequalities are strict since one could
choose digit 6 at 1/2 and digit 4 at 1/4. The inventory checks
these conditions on every outstanding word.

## No height equals three quarters

In a double, the two remote heights, at distance at least two
from both steep rays, are **strictly below 1/4**. The inventory
checks that they have digits at most 4. At equality one could
take digit 5 instead. Thus at most five heights exceed 1/4.
In a triple **at least six heights exceed 1/4**, using digit 4
at equality. If M ≥ .99 [all seven do](star_surf.md).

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

    Σ tᵢ > 4091/2000 = 2.0455,        Σ tᵢ² > 87/50 = 1.74.

Thus the sum of the seven unit directions has norm above 2.0455.
For three steep heights all heights are positive. Just the three
give sums greater than 15/16 + 2(3/4) and (15/16)² + 2(3/4)²,
respectively.

For a double, let x=M and z be the steep heights at 0 and 2,
and y the shared height. In this order at least one of the outside
neighbours t₃,t₆ exceeds 1/4. Moreover **either both exceed 1/4
or both remote heights t₄,t₅ are positive**. This follows from
the checked digits by taking digit 4 at 1/4 and digit 3 at zero.
As t₄,t₅ exceed −1/4 and the outside neighbours are positive,
the four heights sum to a positive number in either case.

For x ≤ .986 the signed tests force z > .858. Thus

    x + z + y > 15/16 + .858 + 1/4 = 2.0455,
    Σ tᵢ² > (15/16)² + .858² + 2(1/4)² = 1.74007025.

For x > .986 both neighbours of x exceed .34 by the determinant
bound (x−√(3−3x²))/2. Now x+z+y > .986+.75+.34 and the four
squares at the two steep rays and both neighbours of x exceed
.986²+.75²+2(.34)² = 1.765896.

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
