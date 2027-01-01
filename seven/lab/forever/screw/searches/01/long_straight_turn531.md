# Six changes require moving one of 344, 345 and 346

1 January 2027 · Computer-assisted proof draft for independent audit

[First exclusion](long_straight_both568.py) · [Contacts](long_straight_both568.json) · [Second exclusion](long_straight_turn531.py) · [Contacts](long_straight_turn531.json) · [Previous five choices](long_straight_turn532.md)

Consider any [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶. Count changes among its 617 labeled old positions after any rigid alignment. Allow all new positions to vary. For an injective unit placement completing **235, 236, 291, 311, 344, 345**, with or without also requiring 292, at most six changes now requires **exactly six**, including 552 and 553 and one row below.

| Other four changes | Site in 344–346 |
|---|---|
| 344, 407, 568, 569 | 344 |
| 345, 566, 568, 569 | 345 |
| 346, 405, 566, 567 | 346 |

In particular **at least seven changes are necessary if 344–346 stay fixed**. None of the three remaining sets is known to suffice. The lower bound is relative to the reference family. A placement of the whole tiling may use a completely different fifth disk.

Both new exclusions require only the complete stars at 311 and 344 on top of the old disk. They use the [two charts and signed thousandths](long_straight_pair6.md) throughout. Each checker prints the full list of old positions it uses. The reference position of a rotating label sets the angular origin on its circle.

## Both 532/533 and 568/569 free

The [projection at 311](long_straight_turn532.py) already avoids all four. At 344 discard every test using 532 or 533 and replace the old 569 argument. The two old angle filters at 176 now give the following arcs.

| Turn | Outer domain |
|---|---|
| 568 about 176–344 | (−,−,146–247), (−,+,507–510), (+,−,0–38), (+,+,0–69) |
| 569 about 176–345 | (+,−,0–79), (+,+,0–8) |

On the first 568 arc, 99 product rectangles exclude unit distance to the entire 569 domain. On the second arc, reconstruct 569 from 176, 345 and 568. Both roots cross old faces in one interval. The same test on (+,−,14–38) takes eleven intervals. Hence 568 is in the signed interval [−14,69] on chart +.

The [moving 568 projection](long_straight_turn568.py) checks the contacts again with the shortened lists and two contacts against 175–176–345. The 22 ordinary boxes take 46,920 visits at both 40 and 44 fractional bits, with 30 infeasible leaves, 1,741 early contacts and 21,700 exclusions of both roots. The rescaled corner is checked separately on each of six bands for each sign. The two surviving 311–531 arcs cross the surviving 344–407 arc in ten and five rectangles. This uses 40 fixed old positions. The counts of possible supports fall from six to five without 292 and from five to four with it.

## The 311–531 bridge moves

The turn of 531 about 204–311 survives the single-angle filter on (−,−,710–713), (+,−,0–594) and (+,+,0–18). Reconstruct 530 from 204, 310 and 531 in that order. The first arc and (+,−,6–594) lose both roots in one and seventeen intervals. On the remaining [−6,18] of chart +, the positive root is excluded on each side of zero. Enclose the negative root by the three-sphere formula and [tighten with all three distance equations](long_straight_fiveofsix.py).

The filter at 344–407 depends on 531. Recheck it on each band, allowing its negative chart down to 150. The joint exclusions at 344 are independent of 530 and 531 and leave only (−,−,150–700). At 311 the second bridge is in (−,−,630–730) or (+,+,0–50). Against either, the first bridge loses (+,+,0–128). Its remaining arcs are (−,−,315–1000) and (+,+,709–1000). Test both directly against 344–407 with 531 moving throughout the same band.

| Signed turn at 531 | Two joint exclusions at 311 | Two bridge crossings |
|---|---|---|
| −6 to 0 | 11 + 2 | 16 + 9 |
| 0 to 9 | 13 + 2 | 16 + 9 |
| 9 to 18 | 14 + 2 | 26 + 15 |

This uses 38 fixed old positions. It removes (530,531,566,567) and also (292,385,530,531) in the six-center problem. Both include the common pair 552/553.

## Replay

Run `python3 -BS long_straight_turn531.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler for the cumulative argument. For these two local tests alone run the following from this directory.

```sh
python3 -BS - <<'PY'
from long_straight_turn531 import together, complete, repair, start, force531
from long_straight_both568 import force_both
q, g = together(*complete(*repair(*start())))
force_both(q, g)
force_both(q, g, fine=True)
force531(q, g)
PY
```

Next, turn 345 about 175–176 while also turning 568. The two turns constrain the common neighbor 569 even though 345 has moved.
