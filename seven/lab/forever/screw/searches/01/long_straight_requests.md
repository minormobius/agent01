# The last four requests before all 89 closed

30 December 2026 · [Exact replay](long_straight_requests.py) · [Integer guides and exclusions](long_straight_requests.json) · [Complete 89](long_straight89.md)

**This is the search table immediately before the two complete placements.** It gives a small, reproducible set of targets that led to both solutions. The certificates below also distinguish the two outer bands that were refitted from a different fixed ninth band K with a sharp ceiling.

## Thirteen disjoint missing sets

All placements have the same eighth band, complete rows of 2, 5, 13 and 34, and all 90 edge triangles in band ten. Each listed child lacks only its last private tip. The first nine rows miss one child each.

| Placement | Full | Missing |
|---|---:|---|
| 63007 | 88 | 3583 |
| 82002 | 88 | 5799 |
| 99209 | 88 | 3597 |
| 101003 | 88 | 5821 |
| 121003 | 88 | 5825 |
| 123000 | 88 | 3601 |
| 123008 | 88 | 3598 |
| 123010 | 88 | 3599 |
| 141002 | 88 | 3600 |
| 82003 | 87 | 3582, 5798 |
| five | 87 | 3589, 5809 |
| 99000 | 87 | 5808, 5810 |
| 101000 | 87 | 3590, 5811 |

A request for twelve children can rule out at most twelve of these rows. Use the remaining row. This guarantees any twelve children with at least 87 full stars. To miss the whole table, a request for thirteen children must contain the nine singletons and one from each pair.

| Additional placement | Full | Missing |
|---|---:|---|
| 111307 | 86 | 3589, 5822, 5823 |
| 111714 | 86 | 3582, 5797, 5800 |

A request of size thirteen meeting all fifteen rows must therefore include 3589 and 3582. Only four choices remain, given by the two last pairs above. Solving for the requested fans and reattaching the rest led to [two full completions](long_straight89.md).

## Counts and verification

For the exact counts, process each child that is ever missing. Count subsets by their size and the set of placements still possible. Including a child intersects that set with the placements containing the child. Excluding it keeps the set. Binomial factors account for children present everywhere. An independent computation builds minimal sets hitting every row of the table. Each such set must contain a choice from each of the thirteen disjoint rows above.

The replay starts from the [further placement](long_straight86.md) and changes guides only from label 2584 onward. It reconstructs the vertices by unit spheres with outward integer intervals, verifies the full stars and all retained faces, and checks nonintersection within each placement, against the translated common base and across all ordered pairs at offset six. It includes K below, so there are 256 ordered comparisons. Greater offsets exceed the joint vertical span. Guide changes are relative to the further placement, except for the three entries taken from the [I replay](long_straight88.py), which apply after the changes for I.

## A different fixed ninth band has a sharp ceiling

On the [ninth band K](long_straight87.md), 87 is attainable. Removing all the tenth-band choices still leaves the stars at 3582 and 5798 impossible. The replay checks both exclusions using the [fan verifier](long_straight8_cuts.py), with 45 and 71 terminal cells respectively. The old coordinate boxes have extra half-widths of 10⁻⁶ and 10⁻⁵ respectively. K and 82003 have the same missing pair but different ninth bands. These upper bounds apply to K only.

## Replay and next question

Run here with assertions enabled.

```sh
python3 -BS long_straight_requests.py
python3 -BS -c 'from long_straight_requests import coverage; print(coverage())'
```

The final four sets were only uncovered by this finite table. They are all realized by each complete placement. The same search can start again on the next row of 233.
