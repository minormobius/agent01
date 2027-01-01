# Eleven local triples remain and all detached pairs have forced signs

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_reverse513.py) · [Previous twelve](long_straight_mirror520.md) · [Link cover](long_straight_link334.md) · [Lower bounds](long_straight_product523.md)

At equality in the two sixth-disk lower bounds, **eight old changes from the original 144 or six from the second 144**, the three changes near 334 now have at most eleven possible supports. The same assumptions hold throughout, including rigid alignment, free new vertices and 0 < k ≤ 10⁻⁶.

The eight connected triples remain under consideration. The other three all require reflection at 558 through 183, 337, 559. These are the only surviving ranges for their old positions, using the chart parameters of the [angle proof](long_straight_hinge386.md).

| Turn | Axis from opposite | Necessary T chart and parameter | Recovered site | Ordered centers | Sign |
|---:|---|---|---:|---|---|
| 510 | 326–220 from 219 | T+[0.066,0.258] | 511 | 220,327,510 | − |
| 512 | 327–221 from 220 | T−[−0.821,−0.723] or T−[0.008,0.079] | 513 | 221,328,512 | + |
| 560 | 334–186 from 187 | T−[−0.180,0.020] | 561 | 186,335,560 | + |

## The two narrow strips at 512 are spurious

Retain the [forward projection](long_straight_mirror520.md). Reverse the order, turning 513 about 328–221 from 222 and taking both roots for 512 about 221, 327, 513. A full-circle cover in 55 leaves requires T−[−0.260,−0.175] or T+[0.710,0.821], with negative root for 512. The first coordinate of 512 is **above 2.8** throughout these ranges. This follows by enclosing the reverse roots on 1,960 closed subintervals of width 0.0001. In the two forward positive strips [0.503,0.504] and [0.552,0.554] the same coordinate is **below 2.3**. Hence neither positive strip can occur. No assumption of independence between the two parameters is needed.

## The last reflection at 420

For both (420,560,561) and (558,560,561), reflect the isolated changed site and repeat the old-turn test for 560. Each test uses 48 leaves. Besides the negative chart in the table it allows T+[0.712,0.716] with positive root. The required bridge at 333–429 excludes that strip in 34 visits in each case.

For (420,560,561) replay the [334 link proof](long_straight_link334.md) using the reflected coordinates throughout, including in the final contacts with 219–326–420. The 333 projection takes 2,221 leaves. The 337 projection takes 12 first-tip leaves followed by 5,539 fan leaves. The 334 link closes in 991 outer leaves. Local contacts account for 136, the sweep over 560 for 780, the 337 bridges for 41 and the 333 fan for 34. There are 3,630 inner visits. Thus the triple fails.

Both old disks pass at 560 parameter −0.080 on T− with positive root for 561. Each control checks 4,220 affected pairs, including 95 and 134 overlapping boxes after reflecting 420 and 558 respectively.

Run `python3 -BSu long_straight_reverse513.py --fine` with Python 3.10 or newer, assertions enabled and a C++20 compiler. Omit `--fine` for 40 bits. Add `--chain` to replay the previous dependencies.

The case (558,560,561) needs a different link argument because 558 itself belongs to the 337 fan. A trial against 326 using only the two triangles on the 429 side left an unresolved box near T−(−0.094), T−(0.20415) for the first two link parameters. This is a search lead only.
