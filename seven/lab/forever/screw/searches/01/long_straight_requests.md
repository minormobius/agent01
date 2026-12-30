# Any nine children on a fixed eighth band

30 December 2026 · [Exact replay](long_straight_requests.py) · [Integer guides and exclusions](long_straight_requests.json) · [Fixed ninth band I](long_straight88.md)

**Choose any nine of the 89 children of the complete 34-sector. There is a continuation completing those nine and at least 85 of the 89.** Any eight can be specified with at least 87 complete, and any three with at least 88. Keep the same placement through band eight, the four complete rows of 2, 5, 13 and 34, and all 90 edge triangles. Bands nine and ten may depend on the request. These choices can be made independently at integer heights at least six apart on the [infinite ladder](long_straight.md).

## A short proof using ten placements

Each row lists **all** children missing a full seven-star in that placement. Each lacks just its last private tip.

| Placement | Full | Missing |
|---|---:|---|
| 63007 | 88 | 3583 |
| 82002 | 88 | 5799 |
| 99209 | 88 | 3597 |
| 101003 | 88 | 5821 |
| 82003 | 87 | 3582, 5798 |
| five | 87 | 3589, 5809 |
| 99000 | 87 | 5808, 5810 |
| 101000 | 87 | 3590, 5811 |
| 113500 | 87 | 5825, 5826 |
| 111903 | 85 | 3598, 3599, 3602, 5829 |

The ten missing sets are pairwise disjoint. A request for nine children can rule out at most nine rows. Use the remaining row. The first nine rows give the eight-child claim by the same argument, and the first four give the three-child claim. This rules out any obstruction based on incompatibility of at most nine specified children against this common eighth band.

Eight further witnesses reduce the list of unresolved requests for ten children.

| Placement | Full | Missing |
|---|---:|---|
| 111518 | 87 | 3589, 5810 |
| 111310 | 87 | 3589, 5811 |
| 99116 | 86 | 3598, 5825, 5826 |
| 111307 | 86 | 3589, 5822, 5823 |
| 111714 | 86 | 3582, 5797, 5800 |
| 63002 | 85 | 3582, 3590, 5797, 5800 |
| 99101 | 85 | 3590, 5810, 5825, 5826 |
| 99017 | 85 | 3598, 5808, 5822, 5823 |

## Counts and verification

Of 635,627,275,767 choices of nine children, 635,594,474,250 fit in one of the 88s, another 32,801,497 fit in an 87, twelve more in an 86 and the remaining eight in an 85. The eighteen placements leave only 20 requests of size ten uncovered. These counts refer to this finite list. No uncovered request has been proved impossible.

For the exact counts, process each child that is ever missing. Count subsets by their size and the set of placements still possible. Including a child intersects that set with the placements containing the child. Excluding it keeps the set. Binomial factors account for children present everywhere. An independent computation builds minimal sets hitting every row of the table. Each such set must contain a choice from each of the ten disjoint rows above.

The replay starts from the [further placement](long_straight86.md) and changes guides only from label 2584 onward. It reconstructs the vertices by unit spheres with outward integer intervals, verifies the full stars and all retained faces, and checks nonintersection within each placement, against the translated common base and across all ordered pairs at offset six. It includes K below, so there are 361 ordered comparisons. Greater offsets exceed the joint vertical span. Guide changes are relative to the further placement, except for the four entries taken from the [I replay](long_straight88.py), which apply after the changes for I.

## A different fixed ninth band has a sharp ceiling

On the [ninth band K](long_straight87.md), 87 is attainable. Removing all the tenth-band choices still leaves the stars at 3582 and 5798 impossible. The replay checks both exclusions using the [fan verifier](long_straight8_cuts.py), with 45 and 71 terminal cells respectively. The old coordinate boxes have extra half-widths of 10⁻⁶ and 10⁻⁵ respectively. K and 82003 have the same missing pair but different ninth bands. These upper bounds apply to K only.

## Replay and next question

Run here with assertions enabled.

```sh
python3 -BS long_straight_requests.py
python3 -BS -c 'from long_straight_requests import coverage; print(coverage())'
```

In discovery we looked for a small set meeting every existing missing set, kept the requested fans, and refitted band nine before restoring the rest of band ten. This repeatedly moved the last gap. Can the remaining gaps be removed in a single placement? Even a complete 89 would give one finite extension of a strip with boundary. The full plane still requires an argument continuing through unboundedly many bands.
