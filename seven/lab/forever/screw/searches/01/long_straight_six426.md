# Keeping 426 with 568 and 569 costs at least six old positions

2 January 2027 · Computer-assisted lower bound for independent audit

[Starting 13](long_straight_switch426.md) · [Verifier](long_straight_six426.py) · [Index key](long_straight_fivesets426.json) · [Four-move construction](long_straight_gate426.md)

## Statement

Fix either of the [two reference fifth disks](long_straight_gain322.md)
for any 0 < k ≤ 10⁻⁶. After **any** rigid alignment, an injective
facewise affine unit placement of the fifth disk with complete stars
at **426,568,569** must change **at least six** of the 617 old positions.
The sixth-ring positions can all be chosen anew. No other star or
bridge is required.

With 426 optional, four suffice for 568,569 even with all bridges.
Requiring 426 therefore raises the minimum by at least two. This does
not show six suffice, raise the full-ring lower bound by addition, or
rule out another fifth disk or an infinite construction.

## Accounting

The [five-change bound](long_straight_five426.md) already forces at
least five positions in a 137-label region. In a putative five-change
fit all remaining labels are fixed. The [extra release result](long_straight_next426.md)
applies when 534 changes. Here is the full sequence of subsequent
reductions. Each row takes the preceding result as an input.

| Calculation | Candidates left |
|---|---:|
| [Obligations, pins and enlarged region](long_straight_fivesets426.md) | 1700 |
| Four fixed neighbors, reflections, old chain | 735 → 318 → 289 |
| [First fan and paired-turn tests](long_straight_front426.md) | 155 |
| [Reflections beside 534](long_straight_pivots426.md) | 118 |
| [Moving 534 requires 535](long_straight_force535.md) | 113 |
| [Moving both bridge endpoints](long_straight_release426.md) | 103 |
| [Shared exclusions](long_straight_transfer426.md) | 23 |
| [Reversing the old turns](long_straight_switch426.md) | 13 |
| This calculation | 0 |

All indices below refer to the list of 289. Use the [old pair](long_straight_six413.md),
[two-wing](long_straight_seven413.md) and [free fan](long_straight_free311.md)
tests. Angular intervals are in units of 1/2048 unless specified.
Both charts and both sphere signs enter each old projection. Only T+
survives in the first four groups below. Reversing the direction of
a rotation axis negates its parameter since the half-angle cosine is
even and the sine is odd. The sign of a sphere solution always refers
to the ordered anchors, independent of this axis reversal.

### 128,130,138,139

Ignore 341,342,408,464,471 altogether. In 128,138 turn 531 around
204–311 and solve for 530 from 204,531,310. Only [−13,27] and the
positive sign remain. In 130,139 turn 566 about 175–345 and solve
567 from 175,566,346. The positive sign requires [−1464,−1100] and
the negative sign [−16,262]. Reconstruct the pair over bands of width
at most eight and test the 569 fan. In the positive 567 case add the
test of edge 175–567 against face 569,617,619. The three totals are
14780, 58116 and 59190 visits.

### 42,176

For 42 the moving 312,415,533 interact with the two endpoints. First
omit 568,569. Turn 312 about 206–205 and solve both wings. Only
[−33,8] and the negative sign for 533 from 205,312,532 survive. Keep
312 and 533 in two boxes split at zero. Forget 415, reinsert these
boxes separately and project 568,569. In 176 omit 343,407,465 and
project directly. Every projection gives [−6,140] for 568 with the
positive 569 sign. Cover this range only once, omitting all six other
labels. The 568 fan closes on 73 bands in 975222 visits.

### 178,185,186,201

Turn 344 about 177–176 with wings 407,568. Ignore the union of the extra
changes for these four sets and 187, namely 346,530–535,566,567.
Only [−6,23] and the negative 568 root remain. Forget 407 and reverse
the angle to turn about 176–177. For these four sets 534,535 are fixed
and available in the fan. Test 568 on [−23,2] in unit bands and [2,6]
in eighths. The 57 bands close in 413836 visits. This and the preceding
group use extra edge–face tests listed in the verifier. Each is checked
against the triangles available at its stage of the fan.

### 187,213

The 534,535 pair can move in both cases. Project it once per case,
ignoring the other three movers. Only the parameter of 534 in [−77,103]
is needed. Cover it in two bands split at zero. The 569 fan can ignore
535 entirely.

In 187 cross each band with the preceding projection of 344. Discard
407, reconstruct 568 and test 569 in 40258 and 54070 visits. In 213
project 345,566,569 with 534,535 omitted. Turn 345 about 175–176 and
then repeat in reverse, recording the retained sign of the other wing.
In the first orientation the intersection gives [−6,96], the positive
566 root from 175,345,567 and the negative 569 root from 176,345,568.
Reconstruct both wings on each of the 102 single cells. The two fan
covers take 439856 and 684272 visits.

### 230

Repeat the [endpoint calculation](long_straight_five426.md) for four-site
case 15 with **both 566 and 567 entirely free**. Keep the two choices
for 345, skipping the test of the attached 566. Of 11502 old products
1060 survive the first pass. Subdivision removes 72, leaving 988.
Omit 345,566,567 in the 568 fan. Its 329 bands close in 2267152 visits.
The reference angular cell survives the old test.

## Replay

    python3 -BSu long_straight_six426.py --fine

Omit the flag for 40 fractional bits. The starting list and linked
earlier certificates are inputs. The verifier checks equality of the
old intervals on G across both disks, and the incidences of all old
and bridge faces. The free fan tests retain the known completions at
409 and 463. This is an interval calculation for audit, with the same
kernel on both precision grids.
