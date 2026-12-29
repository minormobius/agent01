# The nine-step word cannot occur in the binary law

28 December 2026 · Proof draft for independent review

[Follow-up · the remaining two rings](strip_mode.md) ·
[Two pinned fans](eleven.md) · [The binary law](scales.md#3-zero-d) ·
[Combinatorial replay](eleven.py) · [Mobile viewer](https://proofs.mino.mobi/seven/explore/returns#spread)

## Result

Use the selected binary comparison law at D = 0 and restrict to
states with a [unique flat zigzag](one_line.md). Almost surely

* **Every site on rings three and farther is quiet.**
* On each side separately, ring two is entirely active or
  entirely quiet. If active, all its first-rim parents are active.
* The first rim on each side is likewise uniform in activity.

In particular the nine-step word

    V = 111111111
    E = 110111101
    W = 110110110

has probability zero, with **no assumption that activity or speeds
repeat outside the first rim**. In fact just E₄ active and W₂
quiet already contradict the first two statements. The result
eliminates an event in a necessary probability law. It leaves
other binary states, positive D and the original infinite
embedding problem open.

The proof has two distinct parts. Pointwise geometry forces
activity to spread outward. A bounded transfer then shows why
the infinite spread cannot carry positive probability under
binary reversal. The second part uses equal weights at active
sites.

## 1. Gaps and pins

Use the [collar](credit.md#2-a-flow-on-the-whole-tiling) on either
side of the line. Each ring is a doubly infinite path. A private
site has one parent toward the line, a shared site has two.
Write these types as 1 and 2. Ring one alternates E (1) and W
(2). The child lists of consecutive sites overlap at one shared
child. A private site has four children and a shared site three.
Including the initial shared child and omitting the final one
in each list gives the substitution

    1 → 211,     2 → 21.

On any ring r ≥ 2, successive shared sites are therefore two or
three steps apart. Call these distances gaps. Gaps of two cannot
be adjacent, since there are no adjacent shared parents. For
r ≥ 3 **every eight consecutive gaps contain two successive gaps
of three**. Indeed in the parent word skip the partial initial
tile, losing at most two letters. If the next full tile is 21,
the following one is 211 since there are no adjacent 2s one
level farther in. Thus the eight parent letters contain 11.
The [short replay](eleven.py) checks every resulting window.

Throughout the local arguments suppose the relevant children
on ring r+1 are quiet. By [odd §1](odd.md) an active site on
ring r needs at least three active neighbors. So an active
private site needs its parent and both lateral neighbors active.
An active shared site needs at least one lateral neighbor active.
In particular the end of an active run must be shared and both
its parents must be active. Once the first step from a shared
site into a gap is active, the private sites force the whole gap
active through the next shared site.

## 2. An end can only belong to a triple

Read from an active endpoint into its run. Call the endpoint S.
Let O be the parent whose child list starts at S in this order.
The vertex immediately before S on ring r is quiet.

**First gap three.** The four children of O are active. The
first three are pins around O. The exterior at S consists of
the preceding quiet site and its own three quiet children.
The private children each have four quiet children. At the
fourth child of O the three exterior neighbors nearest the
pins are exactly its three children, all quiet. This violates
[the one-sided triple rule](oneflank.md). Its first-rim version
uses only the outer faces at any spine vertex, as checked in
[oneflank §4](oneflank.md#4-what-happens-at-the-first-rim).

**First gap two.** Write the three active children of O as S,A,P.
If the run continues, the next gap is three, with parent R.
At P read one fan around O as P,A,S,T where T is the preceding
parent on ring r−1, across OS from A. Both A and S are pins.
In particular the far quiet vertex across ST from O is the
site immediately before S. The other fan around R starts at P
and has two private pins followed by a shared child. The three
children of P are quiet. This is precisely [the forbidden pair
of fans](eleven.md). Thus the run stops at P.

This proves that any end belongs to a complete run of length
three. It used at most five lateral steps into the run.
Reversing the direction gives the assertion at the other end.
No other runs have been assumed absent.

**A triple requires company.** Its three sites are all pins
about their common parent O. Each neighboring parent has four
children because O itself is shared. On either flank the three
exterior sites in the one-sided rule are the next three sites
of ring r beyond that end. The first is quiet by maximality.
The second is private and cannot be active next to this quiet
site. So the third, the next shared site, must be active.
This uses the quiet children of the second site too.

## 3. Propagation at every depth

Fix r ≥ 3 and an active site v on that ring. **Some site at
lateral distance at most 32 from v, possibly v itself, has an
active child.** Suppose all those children quiet.

Start at the next shared site strictly to the right of v.
Within the following eight gaps choose the shared site B
between two gaps of three. The search starts within three
steps of v and ends within 27 steps. B cannot be active.
With a quiet lateral neighbor it would be an end opening
into a gap of three. With both lateral neighbors active the
two gaps would fill and give the two pinned fans with common
child B.

Take the rightmost active site S between v inclusive and B
exclusive. It is an endpoint. By §2 it ends a triple and
the next shared site to its right must be active. That site
is at or before B, a contradiction. The tests at B use at
most three further steps on either side. Those at S need at
most five to the left and three to the right. All are inside
the stated window.

## 4. Why this cannot continue in a binary probability law

Use [binary reversal](scales.md#4-marking-reversibility-and-full-payments)
on the invariant event of a unique line. For a bounded-range
intrinsic transport between active vertices the expected amount
sent equals the expected amount received. This follows by
summing the flag-change identity over the finitely many moves
in range, averaging over the flags at each vertex. Inactive
sites can be used in defining the route. Only the sender and
receiver need to be active.

Fix r ≥ 3. From each active site v on ring r iterate §3.
At each step travel at most 32 laterally, then take one child
edge outward to an active site. For each k ≥ 1 there exists
such a site w on ring r+k.

Project w back to ring r along any sequence of parent edges.
The projected site is within 66 lateral steps of v. Indeed
any choices of parents of two sites d steps apart are at
distance at most d/2 + 1. Parents m steps apart have at least
2(m−1) steps between their closest children when m ≥ 1.
Hence an error d at one level grows to at most d/2 + 1 + 32
after one inward step including the lateral displacement.
Starting from zero this stays at most 66. Moreover all possible
ancestors of a single w on ring r lie in one site or two adjacent
sites, by the same estimate with integer distances.

For fixed N let every active w on rings r+1 through r+N send
one unit to each active site on ring r within 66 lateral steps
of **any** of its ring-r ancestors, counting each target once.
This is intrinsic, has finite range and costs at most 134 units
per sender. Every active v on ring r receives at least N, one
from each distinct depth, by the preceding construction. Thus

    N Pr(line present and root on ring r) ≤ 134.

Let N increase. The probability vanishes for each r ≥ 3. The
root is active, and the null-event consequence of binary reversal
allows rerooting at any active site. Taking a countable union
over moves and rings excludes **every** such active site almost
surely. This step is why the deterministic propagation alone
would not suffice.

## 5. The last two rings

Ring two now has quiet children everywhere. By §2 an endpoint
would belong to a triple about a W. The earlier [three-pin
argument](flanks.md#3-the-exact-return) forces a coincidence.
In its notation U₁,U₂,U₃ are the three children, U₀,U₄ are
the two neighboring E tips and U₅,U₆ are spine vertices.
The only surviving return has U₆ = U₄ or, after reversal,
U₅ = U₀. This part of that argument uses neither quiet flank.
It would place an E tip in the central plane, contradicting
[its height of at least √(2/3)](records.md#1-height-of-e).
Thus ring two has no endpoint. It is either all quiet or all
active on each path. In the latter case each first-rim site
has an active private child, forcing that parent active by §1.

For the nine-step exclusion this already suffices. An inactive
W₂ excludes an all-active second ring on its side. Yet its
active neighbor E₄ must have an active child by [ends §3](ends.md#3-two-applications).
There is no condition on more distant first-rim indices.
The same argument also excludes the earlier [three-step
word](placement.md) with E = 011 and W = 101. There E₁ is active
beside a quiet W₁. This conclusion concerns the activity bits.
The geometric three-step return of the limiting positions is
unchanged.

For completeness take a path where ring two is quiet. An active
E cannot border a quiet W by the same test. An isolated active
W has five consecutive quiet neighbors, its two flanking E tips
and its three children. [Ends §2](ends.md#2-five-consecutive-inactive-neighbors)
applies with its spine parents as the remaining two neighbors.
The two faces needed at each are the common flap and the face
joining W to that end's E, both outer. Hence any boundary
between quiet and active first-rim sites must start

    quiet E, active W, active E, active W.

A quiet next E is excluded by [the three-tip test](forced.md#equatorial-rays).
An active next E is excluded by [the four-tip test](five.md#the-four-tip-test-no-longer-needs-a-phase).
This proves first-rim uniformity on each side. These last two
tests are independent of the nine-step exclusion.

## Verification

Run the [two-fan check](eleven.md#4-application-and-replay)
and the earlier [one-sided check](oneflank.md#replay). For
the additional first-rim tests use [five §4](five.md#replay).
The 22 cases and the finite word check also have a standalone
replay using only the Python standard library.

    python3 -BS eleven.py

No SAT exhaustion is needed for the outward argument. No
conclusion about positive exponents follows from the equal
weights used in §4.
