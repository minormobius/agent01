# Two pinned corners force an acute angle

28 December 2026 · Computer-assisted proof draft for independent review

**Follow-up.** [Two pinned fans](eleven.md) exclude all 22 J and L
cases. [Propagation and binary reversal](outward.md) exclude this
nine-step word almost surely in the selected D = 0 law. The counts
below record earlier necessary tests.

[Local interval replay](twopins.cpp) · [Counting replay](twopins.py) ·
[Viewer](https://proofs.mino.mobi/seven/explore/returns#spread) ·
[Previous single-flank test](oneflank.md)

## Result

In the binary comparison take four successive neighbors U₀,…,U₃
of O. Each middle vertex U₁,U₂ is active with all four neighbors
outside the closed star of O quiet. Use ordinary stars at O and
the four vertices, with only ordinary neighbors of the middle two.

**Both angles U₀OU₂ and U₁OU₃ are acute. The distance U₀U₃
is less than 0.107 edge lengths.** In particular, at *any*
other active visit to the same limiting star, neither of those
triples may consist entirely of quiet rays.

This excludes H53 and its reversal. In both patterns the failure
already occurs at first-rim stars. The [middle spans](paired.md)
on the third ring still give local constraints for other placements.

## 1. Three steps and two pins

Apply [four §§1–2](four.md) with two interior corners. They each
need three active neighbors, forcing O and the two end vertices
active. Use the notation of [paired §1](paired.md) without
identifying the ends. The three steps have signs and parameter
−1/2 ≤ z ≤ 1/2. Reflection allows the first sign positive.

The [interval check](twopins.cpp) leaves only

    +++      −0.190 < z < 0.251.

Here are the tests and their precise ranges. Start at x₀ = (1,0,0)
and u₀ = (z,√(1−z²),0). Apply the recurrence of four §1.
The five possible rays at j in cyclic order are

    xⱼ, uⱼ₊₁−uⱼ, −uⱼ, uⱼ₋₁−uⱼ, −xⱼ.

Keep all five for j = 1,2, only the first three for j = 0
and only the last three for j = 3. The end rays x₀ and −x₃
are quiet since each belongs to the exterior of a pin.

* On all intervals test each edge UⱼUⱼ₊₁ in both directions.
  At each end the signed unit direction lies in the plane
  perpendicular to x at that end. If the projection of an
  oriented edge into the plane is a strictly positive combination
  of two independent projected face normals, its unit direction
  product is strictly positive. The signs of three scalar triple
  products test this by Cramer's rule. Opposite strict signs for
  the same oriented edge contradict the mean-edge rule. The two
  outside intervals |z| ≥ 0.26 use this test alone.
* On |z| ≤ 0.26 also normalize the five velocities together and
  use the four variables and recurrence of [paired §3](paired.md).
  There are fifteen nonnegative rows. First take the three
  center faces in order. Then use the indicated normals applied
  to H²Dⱼ for each j in order, giving 2,4,4,2 rows. As before,
  five cyclic determinants of one strict sign exclude a nonzero
  solution. The ten row lists in the code are candidate
  certificates. Every determinant used is checked on the entire
  interval. The middle test on +++ covers only the two closed
  intervals outside the surviving range.

The [fixed-point arithmetic](wheel_interval.h) gives 1,752 leaves
by the edge test and 1,682 by cofactors, maximum depth 11.

## 2. The two angles

On +++, [flanks §2](flanks.md) gives

    u₀·u₂ = u₁·u₃ = d = √((1/4−z²)/(1−z²)) > 0.4465.

The lower bound follows by substituting 0.251 for |z|.
The four tips lie on a circle with a constant directed step,
and the three unit edge vectors have successive product −d.
Thus the first and last have product 2d²−1, and

    |u₃−u₀|² = 3 − 4d + 2(2d²−1) = (1−2d)².

As d ≤ 1/2 this proves the distance claim. On another visit
three consecutive quiet rays would make two positive turns of
60° about a common direction. The dot product of the first and last rays
would be −1/2, contradicting the positive value above. This uses
only equality of positions between visits.

## 3. Where the two 53-site patterns fail

Keep the [nine-step bits and block numbering](oneflank.md).
Along one parity path the shape repeats after a shift of six
first-rim indices, or fifteen positions on ring two, by
[nine §1](nine.md). All centers in this table are active.
Pin numbers and quiet triples are on ring two. In the exterior
column r·i denotes ring r, site i.

| Set | First center | Pins | Quiet exterior of pins | Other center | Quiet triple |
| --- | --- | --- | --- | --- | --- |
| H53 | E₆ | 16,17 | 3·41–47 | E₀ | 46–48 |
| H53 | W₃ | 33,34 | 2·32 and 3·86–91 | W₀ | 48–50 |
| H53R | E₃ | 31,32 | 3·80–86 | E₀ | 45–47 |
| H53R | W₄ | 14,15 | 2·16 and 3·36–41 | W₇ | 43–45 |

For example, E₆ has children 15–18. Its rays to 16 and 18
have product greater than 0.4465. At E₀ the same rays go to
46 and 48, with 47 between them. All three are quiet. These
two measurements are incompatible even if the speeds in the
two stars are unrelated.

## 4. Rebuilding the search

Use the 604,542 clauses of [oneflank §5](oneflank.md) with
the specified ring cutoff. At centers on rings one through
four inspect both triples of each four-neighbor span whose
middle pair is on ring two or farther. In each of the three
visits, if the new center and the original pair are active,
at least one of the seven exterior sites or the three sites
of the copied triple must be active. The sign of the limiting
normal is immaterial to this dot-product test.

Also check pairs of active visits on rings two and farther
by [nine §1](nine.md). If two adjacent rays are quiet in
both, the union of quiet slots cannot contain five consecutive
rays. On a failure add a clause requiring a quiet site to
change or one of the two centers to turn off. Otherwise record
the support and block it at this budget.

## 5. What survives

The numbers are counts past the first rim for the nine-step
binary word, repeating over 45 columns, with no activity beyond
the indicated ring. For ring eight the completed 604,542-clause
test in [oneflank.py](oneflank.py) gives exactly H53 and H53R at
its minimum of 53. Section 3 excludes both. This gives **at least
54 sites** through ring eight and hence through ring seven too.
This last argument requires no exhaustive search at 54.

| Last allowed ring | Variables | Clauses before budget and pair checks | Lower bound | Activity sets at the minimum of these tests |
| ---: | ---: | ---: | ---: | --- |
| 5 | 1,269 | 73,113 | 71 | 2 |
| 6 | 3,366 | 146,670 | 66 | 18 |
| 8 | 23,229 | 604,542 before §3 | 54 | Undetermined |

The two patterns at 71 use only rings two to four.

| Set | Ring 2 | Ring 3 | Ring 4 |
| --- | --- | --- | --- |
| K71 | 13–48 | 60–67, 99–106, 112–119 | 298–308 |
| K71R | 7–35, 45–51 | 21–28, 60–67, 125–132 | 332–342 |

The first two runs of eight in K71 repeat in shape after 39
positions. Only the third continues to ring four, with an
eleven-site run. For six rings the following nine lines are one
member of each reversal pair. Fields are rings 2–6 in order.
Use the [usual reversal](four.py) for the other member.

~~~
13-20,28-35,42-43 39-49,78-88,110-113 290-292,294-295 764-772 2008-2015
13-20,28-35,42-43 39-49,78-88,111-114 293-294,296-298 769-777 2021-2028
13-20,28-35,42-43 39-49,78-88,111-113 292-293,295-296 767-774 2013-2023
13-20,28-35,43-44 39-49,78-88,112-115 295-297,299-300 777-785 2042-2049
13-20,28-35,43 39-49,78-88,112-114 294-295,297-298 772-780 2026-2036
13-20,28-35,43 39-49,78-88,112-114 295-296,298-299 774-782 2034-2044
13-20,28-35,44 39-49,78-88,114-116 299-300,302-303 785-793 2060-2070
13-20,28-35,44 39-49,78-88,114-116 300-301,303-304 787-795 2068-2078
13-20,28-35,44 39-49,78-88,115-117 303-304,306-307 795-803 2089-2099
~~~

These sets describe activity. No set is known to admit all the
required velocities, much less a full embedding. The [50/59 open
bound](twelve.md) allows the outer sets to vary between blocks.

## Replay

Use the [earlier checks](oneflank.md#replay) and then run

    g++ -std=c++17 -O3 -Wall -Wextra -Werror -ftrapv twopins.cpp -o /tmp/seven-twopins
    /tmp/seven-twopins
    python3 -B twopins.py
    python3 -B oneflank.py eight
    python3 -B twopins.py 5 6

The first Python command checks §3. The eight-ring run enumerates
the former minimum before the two-pin test. The last command
adds the new test and the repeated-direction check, printing
the supports at the first surviving budget. It starts at 53
using the previous lower bounds. Use python-sat with assertions
enabled. The exhaustion trusts the SAT solver.
