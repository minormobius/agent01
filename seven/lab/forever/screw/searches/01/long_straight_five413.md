# Four openings force five local changes

2 January 2027 · Computer-assisted proof draft for independent audit

[Verifier](long_straight_five413.py) · [Regions, implications and candidate sets](long_straight_five413.json) · [Free fans](long_straight_free311.md) · [Reference sheets](long_straight_gain322.md)

Consider either fifth disk of the 322 and 317 sheets, for each 0 < k ≤ 10⁻⁶ and after any rigid alignment. Count unequal labelled positions in the indicated part of the first 617. Allow all other positions to change arbitrarily and all sixth-ring vertices to be placed afresh. Require an injective facewise affine unit placement of the fifth disk and just the four complete stars at **413, 532, 533 and 569**.

* At least **five** changes must occur in the 80 labels listed as local.
* If there are just five in the 104 labels obtained by adjoining extra, only **23** sets of five survive the tests below. All lie inside the 80. None is asserted attainable.

The same result holds back to 311 and 302. The six positions changed since those references all lie outside the 104. This locates a portion of the [old changes required for a sixth disk](long_straight_double322.md). The bounds cannot simply be added.

## Six requirements

Each row of the table gives a set of old labels of which at least one must change. For the first five take the common free fan witnesses, drop every test involving the indicated labels and check the entire three-angle cover again. Use only labels of the two old faces and the retained contacts, ignoring all new labels. The two tests for 532 give different requirements.

| Center | Labels omitted from contacts | Old labels used | Product visits |
|---|---|---:|---:|
| 413 | 532, 533, 551 | 23 | 48644 |
| 569 | 532, 533 | 35 | 4114 |
| 532 | 434, 566, 567 | 34 | 3358 |
| 532 | 434, 568, 569 | 34 | 3352 |
| 533 | 434, 568, 569 | 31 | 5798 |
| 413 | Also release 292 and 385 as below | 24 | 33330 on the final branch |

For the last requirement take the first set, add 45, 46 and 79, then remove 292 and 385. Suppose all positions in the result are fixed. By three unit distances, 292 is unchanged or reflected through 106, 107 and 434.

1. With 292 unchanged, 385 is unchanged or reflected through 106, 291 and 292. The first row excludes the unchanged case. In the reflected case edge 45–79 pierces triangle 106,291,385.
2. With 292 reflected, solve for 385 using centers 106, 291 and the new 292 in that order. On the negative root edge 45–46 pierces triangle 106,291,385. On the positive root the first fan proof still works with these two modified positions. The root formula and sign convention are those of the free fans.

## Screening changed positions

Each pin in the data supplies a conditional requirement. If i changes, then some other site in the pin must change. Four affinely independent fixed neighbors determine i by subtraction of the squared distances. For a mirror pin, three fixed noncollinear neighbors leave only the reflection, and an edge pierces a triangle in that position. Verify the pin using just those neighbors and the other positions named in its crossing test.

Start with no changes selected or forbidden. A pending requirement is a fan set disjoint from the selection or a pin support disjoint from the selection whose source is selected. Choose one having the fewest available labels. Branch over each available label as the first one taken in that set, forbidding earlier siblings. Every solution extending the selection and avoiding the forbidden labels is represented. Reject if a requirement is pending at the budget, or has no available label. Stop a branch with no pending requirements.

| Region | Budget | Pins | Calls | Survivors |
|---|---:|---:|---:|---:|
| 80 | 4 | 313 | 991 | 0 |
| 104 | 5 | 448 | 1001 | 29 |

The second pass can take all 24 added labels fixed since the first pass already requires five in the smaller region. Every survivor has size exactly five. The list in the data is checked against this enumeration.

## Six of the 29 fail by unit distances alone

If 313 changes with 206, 207 and 415 fixed it must be reflected. The unit vectors from 207 to this reflection and to 535 then have dot product below −0.848 if 535 stays fixed. They cannot both make angle π/3 with the unit vector to 534, since that requires dot product at least −1/2. This removes all five cases using 313. Likewise, reflect 305 through 198, 199 and 542. From 198, the vectors to this reflection and to fixed 304 have dot product below −0.530. There is no position for 413. This removes the case using 543.

What remains is any of the five triples below with one of four partners, plus the three exceptional sets.

| Triples | Partners | Exceptional sets |
|---|---|---|
| 291,292,385 | 530,531 | 311,434,435,531,532 |
| 291,385,551 | 534,535 | 312,415,434,435,533 |
| 292,385,434 | 566,567 | 345,434,435,566,569 |
| 304,413,541 | 568,569 | |
| 305,413,542 | | |

Run the verifier with assertions enabled. It builds the reference sheets and checks both positive controls at 409 and 463. Both grids agree.

    python3 -BSu long_straight_five413.py --fine

The next test adds the adjacent star at 568 and varies both sites of the remaining partner pairs.
