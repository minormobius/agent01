# Four quiet rays and a separated fifth

28 December 2026 · Proof draft for independent review

**Follow-up.** [Two pinned fans](eleven.md) exclude all 22 J and L
cases. [Propagation and binary reversal](outward.md) exclude this
nine-step word almost surely in the selected D = 0 law. The counts
below record earlier necessary tests.

[Replay](splitarc.py) · [Two pins](twopins.md) ·
[Interactive cases](https://proofs.mino.mobi/seven/explore/returns#spread)

## Result

In the [nine-step binary comparison](nine.md) at D = 0 on a lone
flat zigzag, the two 71-site patterns K71 and K71R are impossible.
Their obstruction involves two visits to a ring-two star. The
section below uses no interval search.

For activity repeated every 45 columns, count sites **beyond the
first rim** per block. Assume no activity beyond the specified
last ring. Velocities are free to change between visits.

| Last ring | Lower bound | Sets passing the stated tests at that bound |
| ---: | ---: | --- |
| 5 | 75 | 4 |
| 6 | 66 | 18 |
| 7 | 66 | At least the same 18 |
| 8 | 54 | Undetermined |

These tests are necessary. Existence of a motion remains open.
The [50/59 result](twelve.md) uses no repeating outer activity.

## 1. The separated ray

At two active occurrences of the same limiting star on ring
two or farther, suppose two adjacent slots are quiet in both.
Write the neighbors in cyclic order A,B,C,D,E,F,G.

* At one occurrence A and C are both quiet.
* Each of D,E,F is quiet in at least one occurrence.

**This is impossible.** Denote the unit rays by lower-case
letters. The shared adjacent quiet pair fixes the same signed
unit displacement direction in both visits by [nine §1](nine.md).
All of a,c,d,e,f are perpendicular to it. Call this plane the
equator. Consecutive equatorial rays turn by positive 60° in
coherent order. In particular f = −c. Reversing the order
and the comparison sign together is allowed.

Now a and c differ. Otherwise a = −f and g could not have
product 1/2 with both. At the occurrence with A and C quiet
apply [odd §1](odd.md) to the passage A,B,C. If B is quiet,
b is already equatorial. If active, the two distinct flanking
rays force b to be equatorial by the mean-edge rule at B and
the center. Thus the six successive rays a through f make
five positive turns and a·f = 1/2.

Use the occurrence with F quiet. Apply **only the z > 1/4
case** of [ends §2](ends.md) in reversed order with

    Z = B,  C of that proof = A,  P = G,  J = F.

The four turns from F through E,D,C to B are equatorial.
The parameter z is a·f = 1/2. This branch forces G active
and contradicts the signed edge products at G. It needs
inactivity at F only, so B need never have been quiet.
This is the same endpoint distinction as in [nine §1](nine.md).

## 2. The two failures

Use zero-based slots in the order returned by link, starting with
the parent. The shape repeats every fifteen ring-two positions.
The two lists in each line are the quiet slots in the two visits.

| Set | Centers | First | Second | A through G |
| --- | --- | --- | --- | --- |
| K71 | 27, 42 | 2,3,4,5 | 0,3,4,5 | 0,6,5,4,3,2,1 |
| K71R | 21, 51 | 2,3,4,5 | 0,2,3,4 | 0,1,2,3,4,5,6 |

In both lines the second visit supplies A and C, the first
supplies C through F, and three consecutive slots are common.
The contradiction is local even though the activity differs.

## 3. Enumeration

Start with [twopins §4](twopins.md). Through ring five use
1,269 sites and 73,113 clauses before budgets and pair tests.
Begin at the earlier lower bound 71. Whenever a solution fails
the earlier direction test or §1, require at least one of the
two centers to turn off or one of the quiet neighbors to turn
on. The first budget left is 75. These are all four sets,
L01 to L04, one field for each of rings two through five.

~~~
7,9-10,18-22,24-25,33-36,48-51 19-26,57-65,90-91,93-94,135 55-62,157-164,238-245 628-638
12-15,23-24,26-30,38-39,41-45 33-34,36-37,62-70,101-109 89-96,170-177,272-279 238-248
7,9-10,18-22,24-25,33-35,48-51 19-26,57-65,88-89,91-92,135 55-62,157-164,232-240 615-625
13-15,23-24,26-30,38-39,41-45 35-36,38-39,62-70,101-109 94-102,170-177,272-279 251-261
~~~

Through ring seven there are 8,856 sites and 313,584 clauses
before budgets and pair tests. Starting from the previous
ring-eight lower bound, the formula before the pair tests gives
nothing through 64 and exactly five models at 65. All five
already fail [the earlier direction test](twopins.md). Each
line below lists all active sites in rings two through six.
No model uses ring seven.

~~~
13-20,28-35,45-46 39-49,78-88,118,120 310-311,313-314 814-821 2136-2146
13-20,28-35,46-47 39-49,78-88,121,123 318-319,321-322 835-842 2191-2201
13-20,28-35,47-48 39-49,78-88,124,126 326-327,329-330 856-863 2246-2256
13-20,28-35,48-49 39-49,78-88,126,128 331-332,334-335 869-876 2280-2290
13-20,28-35,44-45 39-49,78-88,116,118 305-306,308-309 801-808 2102-2112
~~~

In row order the following pairs of ring-three centers have two
common adjacent quiet slots and five consecutive slots quiet
between them, contradicting [nine §1](nine.md).

    (40,118)  (43,121)  (46,124)  (48,126)  (40,118)

The eighteen earlier sets through ring six also pass §1.
The two runs 39–49 and 78–88 on ring three have corresponding
quiet children, fixing all eleven pairs of signed unit directions.
The same argument also fixes the direction pairs (13,28), (14,29),
(19,34), (20,35) on ring two. The speeds still need to be fitted.

## 4. One local motion test for all 22 remaining sets

Each of the eighteen J sets and the four L sets contains the
following patch. Eleven active sites on one ring have no active
children and their lateral neighbors just outside the run are quiet.
They touch six active parents on the preceding ring. Reading
left to right, the number of parents at each site is

    eleven sites     21211211212
    six parents      121121

Thus shared sites occur at offsets 0, 2, 5, 8 and 10. There are
36 such runs on ring three, four on ring five and twelve on ring
six. These are 52 occurrences in the lists, counting reversed
sets separately. The replay checks the whole link of every one
of the seventeen vertices in each occurrence, wrapping neighbors
at the block boundary.

The table records which neighbors of each of the six parents
are active. Order the neighbors as in link, with the parent or
parents first, then the next lateral neighbor, the children in
descending order and finally the preceding lateral neighbor.

| Ring of eleven | Six link words from left to right |
| --- | --- |
| 3 | 1110001 1111111 1111111 1111111 1111111 1100011 |
| 5 or 6 | 1110001 1011111 0111111 0111111 0111111 1100011 |

This suggests a single necessary test. Keep the eleven outer
links, the two end parent links and the common quiet neighbors
of the remaining parents. Leave the different inward activities
unconstrained. If this relaxed patch has no motion obeying the
mean-edge and face rules, all 22 sets fail. Matching link words
alone do not identify the shapes of patches on different rings.
The [two-fan proof](eleven.md) now excludes embedded limits using just the middle seven sites.

## Replay

After the [previous checks](twopins.md), run with assertions
enabled and python-sat installed.

    python3 -B splitarc.py 5 6 7

The replay checks both K71 failures, checks the three cutoffs and
checks every 65-site model. The counting arguments trust the SAT
solver. The local argument in §1 is independent of that solver.
