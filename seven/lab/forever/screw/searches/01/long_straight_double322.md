# At least 19 or 17 old changes for a full sixth disk

2 January 2027 · Computer-assisted lower bounds for independent audit

[Verifier](long_straight_double322.py) · [Integer witnesses](long_straight_double322.json) · [Load calculation](long_straight_distance303.py) · [Earlier argument](long_straight_charge429.md)

For any 0 < k ≤ 10⁻⁶, compare an injective exact unit sixth disk with the indicated reference after **any** rigid alignment. Count differing labelled positions among the first 617. All sixth-ring positions are free. These are lower bounds, with no claim of attainment.

| Reference pair | Earlier bounds | New bounds |
|---|---:|---:|
| [311 / 302](long_straight_relay311.md) | 15 / 14 | **19 / 17** |
| [314 / 305](long_straight_refit314.md) | 13 / 12 | **17 / 15** |
| [322 / 317](long_straight_gain322.md) | 9 / 8 | **13 / 11** |

The first row is the direct calculation. The next two follow by the triangle inequality at the same parameter and alignment. Subtract the two changes at 439 and 484, then the four more at 330, 410, 509 and 558.

## Charging two moves to one opening

Let X(i) indicate a changed old label. A [free fan exclusion](long_straight_free311.md) gives a set G with at least one change. For **each** i in G, find a set E(i) omitting i such that X(i) = 1 implies a change in E(i). Then the union of G and all the E(i) has at least two changes. Indeed choose a changed i in G. The second change belongs to E(i) and is distinct, even if it too belongs to G. Different choices of implications give different useful unions.

Most implications follow from four affinely independent fixed neighbors or a forbidden reflection through three noncollinear fixed neighbors. For three exceptional pairs (387,479), (504,490) and (571,492) use the reflection through all three neighbors and check that the opening is still excluded with the reflected point. E(i) consists of those neighbors and the support of that second exclusion, omitting i. As in the earlier argument, this also gives a one-change requirement on (G ∪ E(i)) minus i. This version adds a row of that kind for 571 on the full contact list.

## Replay and integer proof

For each shortened list remove every contact mentioning one of the labels in OMIT, then certify the entire angle domain again. Use the actual support of the surviving contacts and the four fan labels. The 3000+t keys select shortened lists. The proof uses 383, 387, 413, 445, 504, 569, 571, 596 and on the first sheet also 593.

Each pairs entry specifies a source requirement and one implication per member. Nonnegative entries are pin indices. A negative entry −i−1 uses the checked reflected fan at i. Starting at key 5000, the checker constructs the unions, verifies coverage of **all** source members and assigns cost two. The other keys and signed load arithmetic follow the [previous proof](long_straight_charge429.md). In particular a substitution is allowed only on a cost-one requirement. A pin used directly adds its support load and subtracts its guaranteed multiplicity at the source.

| Sheet | Rows | Distinct pins | Two-change unions | Weighted requirement W | Maximum load C | Ceiling of W/C |
|---|---:|---:|---:|---:|---:|---:|
| 311 | 425 | 1190 | 20 | 180716 | 10003 | 19 |
| 302 | 423 | 1246 | 17 | 16301 | 1002 | 17 |

Summing the weighted inequalities gives W ≤ ∑ load(i) X(i) ≤ C ∑ X(i). The two decisive comparisons are 180716 > 18 × 10003 and 16301 > 16 × 1002. The search for weights plays no role in checking these integers.

The proof uses the [four-change theorem on S](long_straight_four429.md) with weights 5709 and 564. Its linked geometric case exclusions remain separate proof inputs. Replay them as described there. The command below rebuilds the references, checks the free fans and positive controls, rechecks the support reductions and reflected alternatives, then checks the integer certificates. It agrees at 40 and 44 fractional bits.

    python3 -BSu long_straight_double322.py --fine

The bounds concern these labelled fifth disks. A global construction could choose a substantially different fifth disk. The immediate question is which small collections of openings account for the forced changes even when all other openings are ignored.
