# The ordinary seven-star bound on the full grid

29 December 2026 · Computer-assisted proof draft for audit ·
[Rule](star.md#1-exact-rule-and-domain) · [Grid](star_start.md) ·
[Replay](star_frontier.py) · [Last five](star_caps.py)

**Theorem.** At every ordinary unit seven-star satisfying the
[longitude and fold hypotheses](ordinary_angles.md) and the fourteen
first-order length constraints, with unit central velocity and
finite neighbour velocities as in [the rule](star.md#1-exact-rule-and-domain),

    Σ Fᵢ > 4.764940,     B = √5 − 7 + Σ Fᵢ > .0010079.

This includes stationary neighbours, polar rays and the allowed
closed hinges. For the second inequality use 2.2360679² < 5.
The minimum defining F makes the conclusion uniform in the
individual edge weights from min(1,g)^(1/4) through 1. For infinite
speed ratios see the [separate limit argument](rank_limits.md).

## Proof and scope

1. [Generate the grid](star.md#5-how-far-back-does-the-check-go)
   by choosing a largest absolute height first, orienting it
   positively and taking the larger adjacent height second.
   The rational determinant and angle tests leave **132,665**
   closed products. The order tests keep ties and the polar
   arc test allows the full interval [0,π].
2. [Quotient by relabelling, reflection and overall sign](star_start.md#quotient-of-the-initial-grid).
   This preserves admissibility and the sum. Each of **25,629**
   representatives is checked on its entire product, without
   imposing the original ordering.
3. Use the [chain proof](star_chain.md) on 9,973 representatives.
   It encloses the velocities at consecutive rays and minimizes
   over closed walks. On the other 15,656 use the
   [shared tables and their refinements](star_strip.md), including
   the [sector bounds](star_sector.md), [fold charges](star_charge.md)
   and the restricted height products in §§13–16 of the table proof.
   These tables discard states or pass an enclosing product to the
   chain. [The plans](star_start.md) overlap on 1,299 representatives.
   The combined driver uses the chain first on overlaps.
4. In particular the last 25 words use [all height bands](star_strip.md#16-multiple-steep-rays-by-height-bands).
   The verifier builds a shared table through 111/128 for these
   words. Above that cut, mark the first height to reach
   the lower end of each band, capping earlier heights there. Ties
   can use either closed side. Every omitted upper branch maps by
   symmetry inside a tested product. No argument assumes the
   complement of its own domain.

Every starting product has a proof assignment. The exact tests were
run in batches during the search. The regenerated inventory has **zero
open words and zero open products**. This is a computational proof
subject to review of the mathematics, programs and runs. The combined
command has **not** been repeated end to end. No archived floating-point
discard or worker execution assumption enters this argument.
The proof certifies the inequality sought by the earlier algorithm,
without certifying each old machine decision.

By [the moving-tail argument](tail.md#5-now-move-all-the-weight-away-from-the-spine)
a single moving spine would force the infimum of B arbitrarily deep
in the tail to be at most zero. The inequality contradicts that
conclusion, subject to the preceding selection, propagation and cycle
results. The [line-free case](rank.md) still needs a global argument.
The local bound alone does not settle existence of the 3D sheet.

## Closing the last five products

At the [five-product checkpoint](https://github.com/minormobius/agent01/blob/d68b81af4f0a8171a0b82bfbcd34e2ad96aaad5f/seven/lab/forever/screw/star_frontier.md)
there were 18 original starting products represented by five words.
Of their twelve upper pieces, four had passed and three were
covered by symmetry. Here are the five remaining signed tests.

| Index | Digits | Starting boxes | Export label | Visits | Depth |
|---:|---|---:|---:|---:|---:|
| 15544 | `7575335` | 2 | 32108808 | 118,355 | 78 |
| 15563 | `7575435` | 4 | 32108941 | 147,065 | 82 |
| 15566 | `7575445` | 2 | 32108962 | 159,574 | 77 |
| 15615 | `7575755` | 3 | 32109305 | 239,154 | 60 |
| 20794 | `7657575` | 7 | 32145558 | 298,335 | 56 |
| Total | | 18 | | **962,483** | 82 |

For each product take t₀ in [15/16,1]. Read every other digit
d as [(d−4)/4,(d−3)/4]. No maximum ordering is imposed on t₀.
All five used code 4 of [the band proof](star_span.py), with
a million-visit limit, 64 cells, 16 passes, switch 500 and mode 14.
The search build added diagnostic output. The focused replay checks
the products against the plan and repeats the visit and depth counts
without that instrumentation. The [independent audit at the earlier checkpoint](https://github.com/minormobius/agent01/blob/622b5910a324bb8225f2b3b744820e0016545c77/audits/astra/four-d/c-379d01c795acf/followup/README.md)
checked assignments and the four earlier upper passes. It predates
these five successes. All five now also pass on a second run
without diagnostics, with identical node and depth counts.

### Fresh replay of layer 71

The complete layer of 25 words representing 103 starting boxes
passed a separate run on 29 December. The verifier checked all
896 controls, rebuilt the residual products and obtained these
signed chain counts. Visits exclude construction of the tables.

| Band | Tests passed | Visits | Maximum depth |
|---|---:|---:|---:|
| Above 111/128, all four bands together | 222 | 2,154,496 | 82 |
| At or below 111/128, residuals | 15 | 8,929 | 24 |
| Total | **237** | **2,163,425** | **82** |

The five rows of the preceding table are included in these totals.
The command below with `--full` replays this layer. The run
also saved the signed checker output for counting, without
changing the checker.

### Fresh replay of the individual chains

The [individual chain plan](star_start.md#quotient-of-the-initial-grid)
also passed a separate replay on 29 December. All five layer
counts and depths matched the original table exactly. The run
covered 9,973 words representing 60,475 starting boxes in
342,727 visits to depth at most 70. Reproduce with
`OMP_NUM_THREADS=4 python3 -BS star_orbits.py`. This replay and
the one above concern parts of the full proof.

## Reproduction

Use Python 3.11 or later with assertions enabled, and g++ with
C++17, OpenMP and the signed overflow sanitizer. Run in this
directory. The first command only checks the inventory. Its
optional `--emit FILE` writes a single zero line. The next two
commands replay the final five or the entire 25-word layer.
The last command checks one proof per representative. It is
substantially more expensive.

    python3 -BS star_frontier.py
    OMP_NUM_THREADS=4 python3 -BS star_caps.py
    OMP_NUM_THREADS=4 python3 -BS star_caps.py --full
    OMP_NUM_THREADS=4 python3 -BS star_frontier.py --all

The full layer replay combines batches differing only in visit
limits, choosing the largest permitted budget. A timeout or an
OPEN result supplies no proof. The grid, plans and signed tests
are in this directory. No checkout of seven-data is required.

## Earlier restrictions

The following observations trace the reduction before the final
five payments. They are unnecessary for the direct proof above.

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
