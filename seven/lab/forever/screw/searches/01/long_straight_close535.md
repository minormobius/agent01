# One free change in 138 still forces two losses

2 January 2027 · Computer-assisted local theorem for independent audit

[Exchange](long_straight_equal322.md) · [Candidate 535](long_straight_fifth535.md) · [Near semicircle](long_straight_near535.py) · [Moving fans](long_straight_return535.py) · [Last exclusion](long_straight_close535.py)

## Result

Take either [reference fifth disk](long_straight_gain322.md) at
0 < k ≤ 10⁻⁶. Count changes after any common rigid alignment. Let G be
the [142 specified old labels](long_straight_next426.md), let
M = {309,426,534,573}, and count changes only in **G minus M**.
The four sites in M are free, as are all 475 old sites outside G.
Require an injective facewise affine unit placement of the fifth disk
and the stated complete stars. Sixth-ring coordinates may vary.

**If 569 is complete and at most one position changes among the 138,
then 534 moves and 426 cannot be complete. If either 568 or 345
is complete as well, at least one of 313 and 344 is lost.**
All three choices of two from 313,344,568 with 569 are attainable,
as are all three with 345 substituted for 568. The [three controls](long_straight_far569.md)
change nothing in the 138.

Consequently, requiring 568 and 569, the maximum in the original
center set C together with those two is still **322 or 317**.
The [exact exchange](long_straight_equal322.md) attains it with
all 385 bridges. The bound uses no additional bridges. It holds
even if every site of M is refitted and one extra old site can move.
A gain in this set requires at least **two** changes in the 138.
This permits other approaches with five total changes that drop at
least one change in M. It also leaves gains outside C ∪ {568,569} open.

## Forcing the two old turns

Suppose 534 stays fixed. The [free fan](long_straight_free311.md)
at 569 fails in 2,460 visits on a support of 37 that includes 534
and avoids 309,426,573. Hence one of the other 36 must move.
The [old disk filters](long_straight_fivesets426.py) with 309,426,573
optional leave ten after the four-neighbor test and none after
forced reflections. This proves that 534 moves. The first loss,
426, follows from the [single-change theorem](long_straight_next426.md).

For the second loss assume both 313 and 344 complete. With 568
complete, the [fifth-change screen](long_straight_fifth535.md)
forces 535 to move. With 345 complete instead, use the other
conditional support of the [quartet proof](long_straight_far569.md).
It has 47 labels including 534. Among the other 46, the same two
filters leave 14 and then just 313 and 535. The same dot product
excludes 313. Thus in either case the only changed label in G minus M
is 535. In both cases the old pair projection and the free 569 fan
give the same restriction on the turn of 534 about 207–313 from
its reference position. Write it as T− at parameter t/2048, where
−469 ≤ t ≤ −229. Take the negative root for 535 on 207,534,314.

There is another useful turn, that of 426 about 203–310 from 204.
Use the [old gate](long_straight_gate426.cpp) with its bridge test
disabled. Cover t in 20 closed intervals of length 12. In each,
enclose 534 and 535, try all angles of 426, both roots of 309
on 203,426,202 and both roots of 573 on 202,309,572. The old
triangles alone discard 114 leaves and keep just 147 cells, with
the **positive** 309 root and 426 on T+ in [−147,0]/4096.
We allow this whole interval in the final test.

## The semicircle at 569

As in the [elbow proof](long_straight_elbow569.md) write F = 630 on
569–568 and B = 624 on 569–345. Let x,y be their turn parameters
from 176, and z the turn giving U about 569–F from 568. Around 569
the link is 568,F,U,V,B,345,176. With 345 complete the 19 fixed
anchors alone require B on the far semicircle, |B−176|² > 3/2.

With 568 complete, suppose B is on T+. The [near check](long_straight_near535.cpp)
now covers the entire turn of 534 in 40 intervals. For the four
crossing tests at 569 that use 534 or 535, discard a box by these
tests only when every interval gives a crossing. The other tests
and the wedge proof are unchanged. This retains only

    x on T− in [23/32, 1] and z on T+ in [20/32, 23/32].

Use the reversed axis at 568 to reconstruct F and U on that
rectangle. As before, test the fan at 568 against 569,F,U. Drop
all tests involving 534 and 535 at this step and include the test
of the edge 568,F against 176,345,569. The 569 projection takes
35,558 visits with 109 wedge exclusions and 13 retained boxes.
All 208 rectangles at 568 fail in 620,924 visits. Hence B is on
the far semicircle in both cases.

## The only remaining way to fit 313 would return toward 206

Use **units of 1/128** for all tip angles in the rest of this proof.
Write P = 696 on 313–415 from 206. At 344 use first the tip on
344–568 from 176, then that on 344–407 from 177. On each t interval
the [moving projection](long_straight_band535.cpp) uses the original
534 for its turn and reconstructs 535 with the negative root. Run
the full two-angle fan tests of the quartet proof with these
enclosures. The following bounds give all allowed ranges.

| t in 1/2048 | a | b | c | g |
|---|---:|---:|---:|---:|
| [−469,−421] | 100 | 0 | 26 | 2 |
| [−421,−385] | 110 | 0 | 27 | 1 |
| [−385,−349] | 118 | 0 | 28 | 0 |
| [−349,−307] | 103 | 0 | 31 | −2 |
| [−307,−265] | 101 | 4 | 33 | −4 |
| [−265,−229] | 100 | 30 | 35 | −5 |

* P is on T− in [−c,128] or on T+ in [−128,−a] or [−b,0].
  The last interval is empty for b = 0 since P cannot equal 206.
* The first tip at 344 is on T− in [g,116]. The second is on T−
  in [−128,−19] or on T+ in [80,128].

The 44 successful subintervals use 111,972 visits at 313 and 53,274
at 344, with 1,012 sector exclusions. Next [repeat the joint cover](long_straight_return535.cpp)
using only tests independent of 534 and 535. At 569 the projection
takes 138,324 visits and keeps 158 boxes. Both x and y use T−,
with y in [−16,0]. The following rows cover all retained boxes.

| x | z on T+ | z on T− | Joint exclusion |
|---|---|---|---|
| [−12,39] | [−128,−80] | [80,128] | 344 |
| [76,80] | [80,128] | [−128,−80] | 313 |
| [80,99] | [80,128] | [−128,−80] | 313 except the short return |
| [99,128] | [80,128] | [−128,−80] | 344 |

The z columns are alternatives. For 344 use g = −5 throughout.
For 313 test P on T− in [−35,128] and T+ in [−128,−100] against
569,U,V as in the quartet proof. Through x = 80 test T+ in [−30,0]
too. These 206 starting boxes give 28,092 additional visits at
569, 206,053 at 313 and 5,342,945 at 344. Thus only the short
return P on T+ in [−b,0] with b positive could remain.

## Closing the return

The [last cover](long_straight_close535.cpp) forgets the 569 fan.
It uses just the 313 projection with the last two t intervals,
and the positive 309 root from the old gate. Split the 147 cells
for 426 into 21 groups of seven. In each, enclose 309 and repeat
the free fan at 313 for P on the short return. The opposite tip
on 313–534 is unrestricted, with both signs for the closing point.
Include the old triangle 202,203,309 in the crossing tests.
All 273 products close in 214,620 visits. Removing the four rows
using 309 leaves the same unresolved box near t = −286.727 on
both disks and both grids. This control is a failure of that
smaller test list, without a feasibility claim.

## Replay

From this directory run each command with assertions enabled, then
again with `--fine` for the second grid.

    python3 -BSu long_straight_fifth535.py
    python3 -BSu long_straight_near535.py
    python3 -BSu long_straight_return535.py
    python3 -BSu long_straight_close535.py

The supporting fixed quartet, 345 semicircle and 426 loss have
separate replays in the linked proofs. The fifth-change screen
and the alternative 345 screen use these as inputs. The two
references give the same counts on both grids.

The next search can skip every set containing M at cost five.
For a gain with 568 and 569, screen the other five-site sets
requiring 313,344,345,567 complete along with 568,569. Allow the
coordinates of all six centers to move within the budget. This local
obstruction leaves the infinite placement question open.
