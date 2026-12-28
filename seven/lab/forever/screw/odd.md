# An active seven-star needs an active triangle

28 December 2026 · Proof draft for independent review

[Follow-up · the 26-site repeat fails and nine steps require 43/52](turn.md) ·
[Interactive examples](https://proofs.mino.mobi/seven/explore/returns#spread) ·
[Regional replay](odd.py) · [Whole-block check](odd_sat.py) ·
[Previous four-fifths estimate](fifth.md)

## Result

In a [zero-exponent binary comparison](scales.md#3-zero-d),
**every active vertex on ring two or farther belongs to a
triangle with all three vertices active**. In particular an
isolated chain one vertex wide cannot transmit the motion.
The local proof in §1 is independent of the choice of first rim.

For the lone flat zigzag with the following repeating bits,

    V = 111111111
    E = 110111101
    W = 110110110

the computer-assisted count in §§2–4 forces **at least 26**
active sites on rings two through eight per nine spine sites.
With the thirteen active tips this gives at least **39 off
the spine per nine on it**, a share of **13/16 = 81.25%**.
We assume no repetitions of the speeds, directions or
activity outside the specified bits. As in [nine §4](nine.md#4-the-bill-in-d)
count both parity paths over eighteen spine steps and divide by two.

The general [two-thirds bound](ends.md) still applies to
other binary patterns. Positive exponents and the existence
of an infinite embedded sheet remain open.

## 1. Parity at an ordinary star

Use the [mean-edge rule and coherent face signs](ends.md#1-motion-and-orientation).
Suppose A is active and all seven of its neighbors are ordinary.
List the rays in coherent link order. Rays to inactive neighbors
lie in the plane perpendicular to the signed unit direction at A.
Along consecutive inactive rays the oriented turn is +60°.

Suppose no two active neighbors are consecutive. For each active
neighbor B, the two common neighbors X,Y flanking AB are inactive.
Put A at zero and write b,x,y for the rays to B,X,Y, with link
order X,B,Y at A and Y,A,X at B. All have unit length and

    x·b = y·b = 1/2.

**If x = y**, the two-step passage X,B,Y returns to the same
equatorial ray. Count it as zero modulo a full turn. No
constraint on b is needed in this case.

**If x and y differ**, they are independent since both have
positive product with b. The direction at A is a positive multiple
of x×y. Indeed it is perpendicular to both, and

    (x×y)·(x×b) = (1−x·y)/2 > 0.

The same reasoning at B gives a positive multiple of
(y−b)×(x−b). On the **same oriented edge** b their products
have opposite signs unless (x×y)·b = 0. The mean-edge rule
excludes opposite signs, even when the two speeds are on
different scales. Thus b is equatorial at A too. Both turns
through b are +60°, by unit lengths and the face signs.

If k neighbors are active this accounts for 2k steps in pairs.
The remaining 7−2k steps each contribute +60°. The total
in units of 60° is odd, whereas closure requires a multiple of
six. This contradiction proves the triangle assertion. Together
with [the five-neighbor exclusion](ends.md#2-five-consecutive-inactive-neighbors)
it also gives at least **three active neighbors** at each such A.

For example, in the [old 23-site chain](fifth_sat.py), site 261
on ring four has just two active neighbors, 99 on ring three and
684 on ring five. They are separated in its link. Activity
outside the block cannot fix this star.

## 2. Two further uses of repeated shapes

**Overlapping quiet directions.** E₈ and E₅ have the same star
in the limiting shape, with ring-two children 20–23 and 35–38.
The W following each is inactive. Suppose 20–22 and 37–38
are all inactive. At E₅ the rays to 37,38 and W₅ are equatorial
with two positive turns. The rays to 37 and W₅ are independent.
At E₈ their copies, 22 and W₈, are both inactive. Hence the
same plane contains 23 at E₈, regardless of its activity.
All five rays from 20 through W₈ turn equatorially. Both ends
of this arc are inactive in this one occurrence. That suffices
for [the five-ray proof](nine.md#combining-two-comparisons),
using the outer faces at the spine parent as in [ends §3](ends.md#3-two-applications).

Reverse the order for E₁ and E₄, where the preceding W is
inactive. Interchanging the occurrences also works. Thus
each row below needs at least one active site.

    20 21 22   37 38            26 27 28   10 11
    35 36 37   22 23            11 12 13   25 26

**A flat fan.** If 15–18 are inactive at E₆, the four child
rays form a flat arc at E₀ as well, on children 45–48.
Consequently 46 and 47 cannot both be active with all their
children inactive, by [the flat fan argument](nine.md#2-two-corners-along-a-flat-fan).
The same argument works at any repeated E. In particular if
one middle child is active and both middle children have only
inactive children, the other middle child is active by the
five-neighbor exclusion, giving the contradiction.

## 3. Four intervals

Use [the previous partition and angle test](fifth.md#3-getting-from-twenty-to-twenty-three).
Each interval counts all active sites out to ring eight projected
by first parents to the given ring-two indices.

| Region | Indices | Count | Required windows |
| --- | --- | --- | --- |
| A | 7–17 | a | 10–13 |
| B | 18–30 | b | 20–23 and 25–28 |
| C | 31–40 | c | 35–38 |
| D | 41–51 | d | 43–50 |

Say **L** holds when at least one left source row of the angle
test applies, at 13 or 28. Write **R** for the right rows at
35 or 20. These refer to the hypotheses of the rows. L forces
a site in 43–44 and transfers pin α to D. R forces one in
49–50 and transfers δ. As before a,c ≥ 3 and b ≥ 6.

* If a ≤ 5 the row at 13 applies and 10–12 are inactive.
  For a ≤ 4 the second pin β holds too. For a = 5 without
  β the entire set is 13–17. The corresponding facts for
  c ≤ 5 use 35, quiet sites 36–38 and the second pin γ.
* If b = 6 both L and R hold. Either one alone forces d ≥ 6.

The [new replay](odd.py) adds the seven clauses of §1 to the
[previous search](nine.py). For each active center at least one
neighbor outside each cyclic translate of {0,2,4} must be active.
These are exactly the maximal independent sets of the seven-cycle,
as the replay checks on all 128 masks. It branches on every member
of a violated clause. Outside activity is allowed, with the first
rim fixed. A passing subset ends a branch only when it already
exhausts the tested budget. A denial of a source uses the same
necessary condition as [before](fifth.md#3-getting-from-twenty-to-twenty-three).

Here are all fourteen tests, grouping two pairs of reflected tests.
Unqualified site indices are on ring two.

| Region | Additional conditions | Consequence |
| --- | --- | --- |
| D | None | d ≥ 4, equality only 45–48 |
| D | L with β, or R with γ | d ≥ 8 |
| D | L and R | d ≥ 12 |
| D | L and R with β and γ | d ≥ 14 |
| A | None | At three, exactly 13–15 |
| A | No source at 13, site in 10–11 | a ≥ 7 |
| C | No source at 35, site in 37–38 | c ≥ 7 |
| A | Same A conditions plus site in 15–17 | a ≥ 8 |
| B | Deny either one of the two B rows | At seven, exactly 23–25 and ring-three 62–65 |
| B | Deny row 20, site in 20–22 | At least eight. At eight, exactly 18–20, 28–30 and ring-three 48,49 |
| B | Deny row 28, site in 26–28 | b ≥ 9 |
| B | Deny both, sites in 20–22 and 26–28 | b ≥ 10 |

## 4. Combining the counts

**Both L and R.** If a,c ≤ 4, use d ≥ 14. Otherwise
a+c ≥ 8 and d ≥ 12. Either way the total is at least 26.

**Just one.** Let x be the cost of A for L alone, or C for
R alone. Let y be the other. Then y ≥ 6 and b ≥ 7.
If b = 7 its listed support lacks both 20–22 and 26–28.
By §2 it needs activity in both 10–11 and 37–38. Hence
y ≥ 7 and x ≥ 6. In particular b+y ≥ 14 in all cases.

For x ≥ 6 we have x+d ≥ 12. For x ≤ 4 use d ≥ 8, and
for x = 5 use d ≥ 6. The only shortfall requires

    (x,d) = (3,8) or (5,6),     b = 8,     y = 6.

For R alone, a = 6 excludes 10–11. This forces a site
in 26–28, impossible at b = 8 with row 28 denied.

For L alone, c = 6 excludes 37–38, so 20–22 must have a
site. Use the eight-site B exception in the table. In A the
only possibilities are 13–15 or 13–17, since β would cost
at least eight in D. At ring-three 48 the preceding site
47 and all four children are inactive. Indeed 47 and the
first child project to 17 in A and the other children to
18 in B. Five consecutive inactive neighbors are impossible.

**Neither.** We have a,c ≥ 6, b ≥ 7 and d ≥ 4.
At a = 6, §2 forces a site in 26–28, hence b ≥ 9.
At c = 6 a site in 20–22 is required. The b = 8
exception would activate the source at 28, since 25–27
and every child of 28 and 29 are inactive. Thus again b ≥ 9.
When both costs are six the last test gives b ≥ 10.

This leaves only (7,7,7,4) below 26. The seven-site B
exception forces activity in 10–11. Thus A has none in
15–17. B has none at 18. The flat fan of §2 now contradicts
the unique four-site placement in D.

## 5. Replay and boundary

Run the [geometry and count dependencies](fifth.md#4-replay-and-the-open-boundary)
first. Then run with assertions enabled.

    python3 -B odd.py
    python3 -B odd_sat.py

The first uses the standard library and inspects 1,588,018
subsets. The second is optional and uses python-sat. Its separate
graph builder checks a single total budget on 23,229 sites with
130,329 local clauses. It has no solution of size at most 25.

A 26-site example passes this relaxation with thirteen on ring
two and thirteen on ring three. At ring-three 135, its preceding
neighbor and three children are inactive. Both the second
parent 52 and lateral neighbor 136 must be active outside
the block. This is a necessary condition for extending that
example. No compatible global pattern or 3D motion follows.

A second example **passes with the ends joined**. The activity
bits below repeat with periods 45, 117 and 306 respectively
on one parity path. All farther sites are inactive in this test.

| Ring | Active indices |
| --- | --- |
| 2 | 12–14, 18–20, 27–29, 33–35, 49 |
| 3 | 34–36, 73–75, 127–129 |
| 4 | 334–337 |

The widths follow by taking the children of each cyclic rim,
sharing the child between each pair of lateral neighbors.
The cyclic pass in [odd_sat.py](odd_sat.py) wraps the neighbor
indices before forming the clauses and checks the given bits
directly against all 340,697 clauses. This repeat is imposed
only for checking examples. The lower bound above allows
unrestricted activity beyond the block. The [four-turn proof](turn.md)
later excludes this example in three dimensions and gives
a new list of 30-site candidates.
