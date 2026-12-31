# Exactly two fourth-disk changes to close 159

31 December 2026 · Computer-assisted proof draft for audit · [Replay](long_straight_fix159.py) · [Witnesses](long_straight_fix159.json) · [Two-angle exclusion](long_straight_fans.md)

**Result.** Take the explicit 45-closure construction or any member of its stated 10⁻⁸ neighborhood construction, with bridges and closures chosen as in that construction. To complete 159 one must change **at least two of the 232 fourth-disk positions**, even when every fifth-ring position may be reselected. Changing 159 and 160 suffices while preserving all 45 complete outer stars. There is also a joint repair at 159 and 154 with the same two changes to the fourth disk.

| Changed old positions out of 424 | Of which in the fourth disk | New stars | Squared span at 154 | New face pairs checked |
|---:|---:|---|---:|---:|
| 7 | 2 | 159 | > 3.18 | 6,028 |
| 8 | 2 | 159 | < 2.96 | 6,570 |
| 9 | 2 | 159 and 154 | < 2.96 | 8,220 |

The joint repair gives **47 of the 56 one-point gaps**, with all 147 bridges present. This is an injective unit patch of **426 vertices, 981 edges, 556 faces and 132 full stars**. As before, the central opposite tips can approach one another arbitrarily closely.

## Counting changes to the fourth disk

The two-angle exclusion uses only 17 sites in this disk. At least one has to move. If it is the only change to the disk, its old neighbors retain their positions. For 13 sites the listed four neighbors are affinely independent and pin the site. For 158,160,163,165 the only alternative is reflection through three neighbors. Each reflection causes contact with the old disk. The [pin check](long_straight_gates.py) certifies all 17 alternatives on the two inputs. Thus no one-position repair works.

## The extra cost when moving 159 and 160

Suppose the only fourth-disk positions changed are 159 and 160. The three neighbors 57,58,158 force 159 to its reflection. This forces the following five changes among the bridge tips.

* Tips 362 and 363 would lie farther than one from the reflected point.
* With this reflection the two possible positions for 160 come from 58,159,161. Both would place 160 farther than one from tip 361.
* The reflected edge 57–159 would pierce both faces 155,156,366 and 154,155,367. Thus tips 366 and 367 must move as well.

The seven-change construction attains this lower bound. This proves optimality **conditional on that fourth-disk pair**. The minimum total cost over arbitrary choices of fourth-disk changes remains open. In the seven-change example the two tips at 154 are too far apart to allow its last point. Moving 368 as well restores reach. Also moving 369 in the third construction lets us actually close 154.

## Verification and next targets

The replay starts with the earlier [45-closure check](long_straight_fans.py), with private points assigned in increasing center order. Each construction starts from that same input independently. After reflecting 159, every reconstruction step lists all its already assigned neighbors and a projection guide in units of 10⁻¹⁰ or a three-sphere branch. The program checks that every claimed change is strict. It tests all pairs involving any changed or new site by the convex hull partition method. Every other pair retains its earlier separation. Both positive-sample and interval checks pass. The uniform neighborhood ensures the construction still works for arbitrarily small positive opening via the earlier continuous completion.

Run the [paired disk checks](long_straight_sprout.md#replay), then

```sh
python3 -BS long_straight_fix159.py
```

Remaining one-point gaps are 27,29,35,114,157,170,184,187,203. All 91 two-point gaps remain. A useful next test is whether 35,184,203 can be closed by changing nearby bridges while holding this new fourth disk still. The underlying question is whether such changes can be controlled through unbounded depth. No uniform extension principle across rings follows from these finite constructions.
