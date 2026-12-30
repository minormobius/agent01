# 88 of 89 together, and every pair with band nine fixed

30 December 2026 · [Replay](long_straight88.py) · [Guide changes](long_straight88.json) · [Common eighth band](long_straight87.md)

**Only 3583 is missing in a simultaneous construction.** All 90 edge triangles remain and every other child has all seven incident triangles. The 681 vertices and 918 faces of the representative include the common base. This is a lower bound for one sector. The full 89 remain undecided.

In the previous search the last two gaps at 3589 and 5809 were locally forced by one ninth band. The alternative called **I** moved those gaps to 3583 and 3590. This time keep the entire placement I through band nine fixed. Deleting the tenth band, solving for 3590 together with 5821, then restoring the other compatible choices recovered every star except 3583. The search varied only band ten. The replay checks that the resulting **23** changes of guides relative to I are all confined to that band.

## Why the last gap cannot be explained by two incompatible stars

| Continuation of I | Full stars | Missing children |
|---|---:|---|
| 63007 | 88 | 3583 |
| 63000 | 87 | 5799, 3590 |
| 63002 | 85 | 5797, 3582, 5800, 3590 |
| 60000 | 85 | 3582, 5798, 5799, 5821 |

Pairs avoiding 3583 fit by the first row. For 3583 with any other child except 5799 and 3590, take the second row. For 3583 with 5799 take the third, and for 3583 with 3590 take the fourth. The replay checks all 3,916 pairs independently against the table. All continuations retain the same first nine bands, all 90 edge triangles and the preceding 2, 5, 13 and 34 full rows. The edge tips may move.

As in the [other continuation tests](long_straight87.md), all four may be mixed with I in any order on the infinite ladder with active heights at least six apart. The checker reconstructs exact coordinates from the guides, tests positive y and separation, verifies all 25 ordered products at offset six and checks a vertical span below seven.

Run from this directory with assertions enabled.

```sh
python3 -BS long_straight88.py
```

The natural test now is to require 3583 simultaneously with 5799 and 3590, and separately with its two neighbors 5799 and 5800. A failed search would give no upper bound. If an obstruction is found, the next question is which earlier guides it actually uses. Even a complete 89 would require a new continuation argument to reach the full plane.
