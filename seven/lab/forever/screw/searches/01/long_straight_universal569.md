# Five arbitrary changes cannot improve the exchange

2 January 2027 · Computer-assisted local theorem for independent audit

[Restricted replay](long_straight_universal569.py) · [One change outside M](long_straight_close535.md) · [Exact lower examples](long_straight_equal322.md)

## Statement

Use either [reference fifth disk](long_straight_gain322.md), 0 < k ≤ 10⁻⁶,
and any common rigid alignment. Require an injective facewise affine
unit placement of the fifth disk with **568 and 569 both complete**.
Write X for the labels whose positions change. Use the nested sets

* J, the [103 labels](long_straight_seven413.md) already requiring four changes,
* K, the [137 labels](long_straight_keep426.md) containing J,
* G, the [142 labels](long_straight_next426.md) containing K,
* R, the [165 labels](long_straight_local426.md) containing G.

**If |X ∩ R| ≤ 5, then M = {309,426,534,573} is contained in X.**
All 452 old positions outside R and all sixth-ring coordinates are free.
In particular allowing the five changed labels to be chosen anew
still forces the original four.

Under the same hypotheses **426 is lost, and either 313 or 344 is
lost**. The maximum number of complete centers in the reference
set C together with 568 and 569 is **322 or 317**. The [exchange](long_straight_equal322.md)
attains it with all 385 bridges. This bound counts only that set.
To beat it with both additions, or just to keep 313 and 344 with
both additions, requires at least six changes among the 165.

## Which earlier exclusions need 426?

The [earlier proof for three stars](long_straight_six426.md) uses
426 in two reductions. At cost four it rejects index 1, exactly M.
At cost five it discards every set containing M. Retain these cases
instead. The remaining exclusions use only old faces and 568 or 569.
Here is the precise reuse argument.

### Four changes in K

The lower bound on J applies to these two stars alone. With four
changes in K they are all in J. The [four-site screen](long_straight_choices568.py)
therefore leaves the 27 indexed cases in its key `remaining`.
The [next calculation](long_straight_keep426.md) removes 25 when
426 is required. In its function `short`, index 1 invokes the
separate gate theorem. Skip that invocation. The other 24 exclusions
use only old triangles or the two requested stars. In particular,
indices 3,5,25 use the 569 fan. This leaves indices 1,12,15.
The [endpoint calculation](long_straight_five426.md) removes 12 by
the 569 fan and 15 by the 568 fan. Thus exactly four changes in K
force M, independently of the changes outside K.

### Five changes in K

Suppose M is absent as a subset. The preceding paragraph forces
all five changes into K, so all of R outside K is fixed. Enumerate
as in the [five-site screen](long_straight_fivesets426.md). The
five demands are for 568 and 569. The pins, including the additional
implications at 200,313,542, are old-distance or old-contact tests.
At most one change is outside J. The 1,734 resulting possibilities
include 34 discarded by the line

    534 in e and len(set(e) - M) < 2.

For a five-set this condition is equivalent to containing M.
We have assumed that M is absent. We may therefore take the
remaining 1,700 without any use of a star at 426.

Use only [R for old contacts](long_straight_local426.md). The
four-neighbor filter leaves 1,113 and forced reflections leave 318.
The three old chain tests remove 29, giving the identical ordered
[289 sets](long_straight_fivesets426.json). All subsequent cuts
can be applied without a complete 426.

| Calculation | Sets left | Geometric inputs beyond old faces |
|---|---:|---|
| [First fan tests](long_straight_front426.md) | 155 | 568,569 |
| [Pivots](long_straight_pivots426.md) | 118 | 569 |
| [Forced companion of 534](long_straight_force535.md) | 113 | 568,569 |
| [Shared endpoint tests](long_straight_release426.md) | 103 | 568,569 |
| [Common exclusions](long_straight_transfer426.md) | 23 | 568,569 |
| [Reversed turns](long_straight_switch426.md) | 13 | 568,569 |
| [Final products](long_straight_six426.md) | 0 | 568,569 |

This contradicts the assumption that M was absent. Only the subset
conclusion is needed. No claim is made that an arbitrary fifth label
can actually move alongside M.

### Consequence for centers

At most one site in G minus M can now have moved. Apply the
[one-extra-change result](long_straight_close535.md). This proves
both losses. There are just two possible additions in the counted
set and the three centers at risk are distinct members of C.
The simultaneous construction proves sharpness.

## How to audit the reuse

The driver supplies only 617 old positions, 847 old faces and
the three bridge **incidences** at 568 and 569. It supplies no
coordinates for any bridge. The 426 star test could not run with
these incidences. A guard also checks the label of each ordinary
free-fan call. The two known feasible controls at 409 and 463 are
run separately with a full reference and must escape the cover.
The compiled endpoint tests validate their own axes against the
restricted incidences. Compile products are reused within one
invocation only. The original two-star lower bound on J and the
one-extra-change theorem are separate inputs.

    python3 -BSu long_straight_universal569.py four
    python3 -BSu long_straight_universal569.py ends
    python3 -BSu long_straight_universal569.py five
    python3 -BSu long_straight_universal569.py last

Omit the group name for all four groups in sequence. The default
uses the 40-bit grid. Use `--fine` for 44 bits and overflow trapping.
The earlier verifiers print some inherited captions referring to
426. In particular the two indices printed after `keep426` must
be read together with the retained index 1 as explained above.

All four groups passed with restricted inputs at **40 bits**. In
group order the ordinary fan calls at (568,569) were (124,434),
(0,0), (91,468) and (410,1156). The endpoint executables run
separately from this counter. This restricted replay has not been
repeated at 44 bits. The one-extra-change theorem has separate
checks at both resolutions.

At six changes in R, a gain with M leaves [six candidate pairs](long_straight_twoextra569.md).
Omitting any member of M [forces 309 and 426 to stay fixed](long_straight_sixlock569.md)
and leaves [at most 288 sets](long_straight_sixcore569.md) even before
testing the gain. The whole infinite tiling is open.
