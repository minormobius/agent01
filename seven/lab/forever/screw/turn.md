# Four turns in space and a 43/52 bound for nine steps

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · all seven cases fail and the nine-step bound reaches 46/55](wheel.md) ·
[Mobile explorer](https://proofs.mino.mobi/seven/explore/returns#spread) ·
[Geometry](rim_stop.cpp) · [Count](turn.py) · [Second count](turn_check.py) ·
[Previous 13/16 estimate](odd.md)

## Result

In the [binary comparison at exponent zero](scales.md#3-zero-d)
on the lone flat zigzag, prescribe these repeating bits only.

    V = 111111111
    E = 110111101
    W = 110110110

Every tested block of rings two through eight needs **at least
30 active sites**. The thirteen active first-rim tips bring this to
**43 off the spine for nine on it**, a share of **43/52**.
Use [both parity paths](nine.md#4-the-bill-in-d) over eighteen
spine steps and divide by two. A block on either path consists of
ring-two indices 7–51 and their projected columns through ring
eight, using the [first parent](placement.md#3-numbering-and-charges).
Translate by multiples of 45. This partitions the tested rims.

The 26-site repeat in [odd §5](odd.md#5-replay-and-boundary) fails
in three dimensions. Section 1 gives a direct reason. At 30 sites
the finite tests leave thirteen possibilities per block, twelve of which
pass when their bits repeat. [Section 5](#5-no-mixing-at-the-minimum)
shows that distinct minimum placements cannot coexist.
Existence of a motion for any one
of them is open. So are the positive-exponent case and the
infinite embedding question. The general binary bound remains
[two thirds](ends.md).

### Rules we use

Only the [limiting positions repeat](nine.md#1-same-star-different-motion),
every fifteen steps on ring two. Directions, speeds and activity
beyond the first rim can differ. At each active site the signed
unit displacement has nonnegative products with coherently
oriented face normals. On a ray to an inactive site the edge
product vanishes. Call such a ray quiet. Consecutive rays perpendicular
to the displacement turn by positive 60° about it. Three turns
give opposite rays. See [ends §1](ends.md#1-motion-and-orientation).

One local fact from [odd §1](odd.md#1-parity-at-an-ordinary-star)
will be useful even at a star with several active triangles.
If an edge joins two active ordinary sites and the two opposite
neighbors on its incident faces are inactive and spatially
distinct, the edge is perpendicular to both displacements.
Indeed the two normal directions would otherwise have strictly
opposite products on the same oriented edge. Only those two
faces are used. If the opposite neighbors coincide, their two
face normals are opposite and the displacement at either
active end lies in the face plane.

## 1. Why the joined example fails

Use the following notation in either rim direction. K is active,
J inactive. The three children of K before P are inactive, with
T the one adjacent to P. The children of O in order are P,Q,R.
Write S for the next child after R, on the N side. X and Y are
the outer sites shared on PQ and QR respectively.

    first rim      J       K       O       N       F       G
    types          W       E       W       E       W       E
    next rim              T   P    Q    R   S
    one ring out                X     Y

Suppose P,Q,R are active, all their children inactive, and S
inactive. The four quiet rays at each of P,Q,R and the four
at K give

    T = 2K−J,    X = 2P−T,    Y = 2Q−X,    S = 2R−Y.

At a repeat let Q be active with P and R inactive. We claim
**both X and Y must now be active**.

Otherwise the displacement at this Q is perpendicular to
both opposite rays to X,Y and to both rays to P,R. Around Q
the order is P,X,…,Y,R,O up to reversal. In the common plane
take X−Q at angle zero and Y−Q at 180°. Then P−Q is at
−60° and R−Q at 240°, reversing all angles together if needed.
Thus P−R = X−Q. Substitution gives

    T = S = P+R−Q,      |P−R| = 1.

The squared distance from T to O is two. Indeed P−Q and R−Q
are unit rays with product 1/2, each having product 1/2 with
O−Q. Since T = 2K−J we have (J−K)·(O−K) = 0.

Now K,N,P,R are all on the circle of points a unit from
both T and O. Its center is (T+O)/2 and its radius is
1/√2. P and N are each a unit from R. Thus they either coincide
or are antipodal. With v = J−K, the edges at P give
v·(P−K) = −1/2. In the two cases N = P or N = T+O−P this yields

    (J−K)·(N−O) = −1/2.

These two products are jointly impossible by
[fifth §1, mode −10](fifth.md).

**In the former joined example**, take J,K,O,N = W₈,E₈,W₆,E₆.
T,P,Q,R,S are 21,20,19,18,17. At the repeat of 19 at 49,
neighbors 50 and 48 are inactive. The two extremes on ring
three are 130 and 127. Only 127 is active. This forces the
impossible equality of the positions of 21 and 17. Site 34
is another visit to the same shape, and the contradiction
already holds using just 19 and 49.

### A second restriction at Q

Keep just the original [source conditions](fifth.md#1-a-right-angle-forced-by-two-occurrences)
at P,Q. This drops the conditions on R,S and the children of R.
At the second visit O is active and K inactive. Then **Q is active**,
even if P is active there. Indeed |X−K|² = 3 by X = 2P−T
and (P−K)·(J−K) = −1/2. As X touches Q, K and Q cannot coincide.
If Q is inactive, the rays to K,P,Q at O are all perpendicular
to the displacement. For active P use the edge fact on OP.
For inactive P all three are quiet. In either case the two turns
give Q = O+P−K, excluded by the rest of fifth §1.

## 2. A fold at a shared end

Consider the last child i of an active E beside an inactive W.
Let b be its preceding sibling. Refer to this order even if the
numerical indices decrease. The table gives the pairs of visits.
Both E tips are active and both adjacent W tips inactive.

| i | Other visit j | Three children before i | Lateral past i | Two outer children nearest that lateral |
| ---: | ---: | --- | ---: | --- |
| 23 | 38 | 20–22 | 24 | 61,62 |
| 38 | 23 | 35–37 | 39 | 100,101 |
| 25 | 10 | 26–28 | 24 | 65,66 |
| 10 | 25 | 11–13 | 9 | 26,27 |

**If the preceding three are quiet**, b and W must coincide
in space. Indeed i is active by [ends §3](ends.md#3-two-applications).
If b and W differ, apply the edge fact to E and i. This makes
the whole five-ray arc at E equatorial, with both ends quiet,
contradicting [the five-ray calculation](nine.md#combining-two-comparisons).
The needed spine faces are in the outer fan just as in ends §3.

At both visits i and j must now be active. If the shared child
were inactive the active E displacement would be perpendicular
to both rays in the folded face and also lie in its plane.
At either visit the three sites in the last two columns cannot
all be inactive. Otherwise W and these three give four quiet
rays at the shared child. The last ray is then opposite the
ray to W, hence opposite the ray to b. The remaining child
between that last ray and b would have to make a 60° angle
with both opposite rays.

**If the other visit has its last two children inactive**, the
three rays to b,i,W at E turn by 60° twice in a plane. We claim
that if i is active it must have an active child. Assume all three
children of i are inactive. At i denote its rays in order by

    x, b, o, r, a, y, z

where x,z,y are the children, o points to E, r to W and a to
the lateral past i. Here b denotes the ray to the sibling.
The flat arc gives o = b+r and b·r = −1/2. If a is inactive
we have five quiet rays. If a is active and y differs from r,
the edge fact on the edge toward a again gives five equatorial
rays with quiet ends. This leaves y = r. Then y,z,x turn twice,
so x·r = −1/2. The signed normal is a positive multiple of r×x
in this order. But x·b = 1/2, so x·o = 0 and

    (r×x)·(b×o) = (r·b)(x·o) − (r·o)(x·b) = −1/4.

This violates the face sign. This last test removes the remaining
29-site placement at i = 23, j = 38.

## 3. Three arcs at P,Q,R

On one visit require P,Q,R active, all their children
inactive and T,S inactive. This gives the three equations
for X,Y,S in §1. Two more positions are fixed elsewhere. At a visit to F the preceding neighbor
G on its far side and all three children are inactive, with F
active. Its child L shared with N must equal 2F−G. At an active
visit to N the three consecutive children from S to L are
inactive, hence (S−N)·(L−N) = −1/2. At an active visit to K require J and
the three children before P inactive, giving T = 2K−J. The four tips K,O,N,F
need only have the prescribed positions at the P,Q,R visit.
These conditions are impossible.

### Geometry replay

Use the [three-flap shape cover](forced.md#checking-all-three-flap-angles)
as in fifth §1. Use b = O−K, v = J−K and z = b·v.
For a unit pair B,V with product t, the possible unit rays w
with B·w = 1/2 and V·w = −1/2 are

    w = [(B−V)/2 ± (B×V) √((1/2−t)/(1+t))] / (1−t).

This is the [two-branch formula](ends.md#4-the-eleven-children-of-a-four-tip-run).
For the four successive steps solve the following rows in order.

| Ray sought | B | V | t |
| --- | --- | --- | --- |
| P−K | O−K | J−K | z |
| Q−P | O−P | T−P | −z |
| R−Q | O−Q | X−Q | z |
| N−R | O−R | Y−R | −z |

The first product requirement in each row is an equilateral
triangle. The second follows since the opposite of V points to
a neighbor also touching the new endpoint. To pass to the next
row replace B,V by B−w,−V−w. Their product is −t by expansion.
Thus |z| ≤ 1/2, since both t and −t must be at most 1/2.
Neither denominator approaches zero.

Mode −11 of [rim_stop.cpp](rim_stop.cpp) tries every sign,
including both at a double root. It uses K,O,N,F,G = E[0], W[2],
E[2], W[1], E[1] and J = W[0]. It checks the unit edges,
the last row against the known N−R, and the two-step product
at N. One early test uses (N−O)·(Y−O) = z. Indeed
|Y−O|² = 2+2z, |S−O|² = 2−2z and N touches S and R.
Now Y = 2R−S proves the identity. In the code C+V1 is O−Y.
The outward integer cover closes after 1,405,451 splits
with maximum depth 36.

### Choosing occurrences

In the following table x is P and d is the step toward R.
At a chosen x the triple is x,x+d,x+2d. Its three members
must be active, with all their children inactive.

| d | Possible x | Q at the second visit of §1 | Far children at F | Center indices z₀ |
| ---: | --- | ---: | --- | --- |
| −1 | 20,35 | 49 | 43–45 | 20,35,50 |
| +1 | 13,28 | 44 | 48–50 | 13,28,43 |

For §1 the three children before P are x−d,x−2d,x−3d and S
is x+3d. For mode −11 require the far children inactive and
the three before P inactive at either choice of x. Require
the three from S to L inactive at any center choice z₀,
namely z₀+3d,z₀+4d,z₀+5d. Independently, **T and S must
both be inactive on the triple visit itself**, at x−d and x+3d.
This last condition gives the two outside turns needed for
X = 2P−T and S = 2R−Y. No activity is transported between visits.

### Another exclusion using these visits

Use [mode −9 of ends §4](ends.md#4-the-eleven-children-of-a-four-tip-run)
with the labels of that proof K,A,B,C,L,J read here as G,F,N,O,K,J.
The only data that need to match between visits are positions.

* Choose the far visit to F with its three children and G
  inactive. This gives L = 2F−G in our notation.
* Choose a visit to N with all four children inactive, indices
  z₀+2d through z₀+5d in steps of d. Its two extreme children
  are opposite about N, fixing the one shared with O.
* Choose an x at which all three children of O are inactive.
  These determine two equatorial turns at O and its signed
  normal. The face tests here involve only this visit to O.
* At either end visit to K, require its child shared with O
  to be inactive, at 20 or 35 for d negative, 13 or 28 for
  d positive. J is inactive. The direction at K is perpendicular
  to these two rays. The remaining face tests involve only K.

Each named center is active at the specified visit. These
are exactly the hypotheses used by mode −9, which rules
out their conjunction. No comparison of speeds across
different visits is used.

## 4. Exhaustion with an open boundary

Use [the earlier whole-block tests](odd_sat.py), including the
five compulsory windows, the local five-ray and odd-link rules,
and the repeated-star, flat fan and right-angle implications.
Add the implications of §§1–3. Every rule is an implication from
a list of active sites to a list containing at least one active
site. An empty premise is allowed. In the open test we omit a
rule if its premise needs activity at an unspecified exterior site
or if a conclusion could be met outside. This weakens the test.
All first-rim bits remain fixed.

The [first count](turn.py) has 23,229 site variables and
130,409 clauses before the budget. The solver first rejects a
total at most 29. It then imposes at most 30 and after each hit
forbids the conjunction of its 30 active sites. With the smaller
totals excluded, this removes precisely that support. Exhaustion
gives thirteen supports. Turning on the cyclic option wraps
neighbors at the ends of the block and sets activity beyond ring
eight to zero. Of these thirteen, twelve pass all 340,777 cyclic
clauses. No periodicity enters the lower bound.

### Complete list

In the next table i and j range independently over 0 and 1.
For rings three and four the entries give **starting indices**
of consecutive groups of three and four sites respectively.
All unlisted sites within the block through ring eight are
inactive at equality.

| Family | Ring two | Starts on ring three | Starts on ring four |
| --- | --- | --- | --- |
| Aᵢⱼ | 13–15, 18–20, 28–30, 33–35, 44–45, 48–49 | 114+i, 127+j | 300+3i, 334+3j |
| Bᵢ | 12–14, 18–20, 27–29, 33–35, 45–49 | 34, 73, 127+i | 334+3i |
| Cᵢ | 13–15, 19–21, 28–30, 34–36, 44–48 | 52, 91, 114+i | 300+3i |
| Dᵢ | 13–20, 28–35, 44 | 47, 86, 114+i | 300+3i |
| Eᵢ | 13–20, 28–35, 49 | 39, 78, 127+i | 334+3i |

One further support F uses 12–14, 19–21, 27–29, 34–36
and 50–51 on ring two. Ring three has 34–36, 52–54, 73–75,
91–93 and 132–135. Site 135 then needs at least one of its
neighbors 52 on ring two and 136 on ring three in the next
block. Repetition of F supplies neither. This rules out
repeating F without excluding a single occurrence beside
a block with additional sites.

### Replay

Install python-sat (tested with 1.9.dev28). Run with Python
assertions enabled and C++17. The first line replays all the
earlier shape modes as well as the new mode.

    g++ -std=c++17 -O3 -ftrapv rim_stop.cpp -o /tmp/seven-turn
    /tmp/seven-turn
    python3 -B turn.py
    python3 -B turn_check.py

[The second count](turn_check.py) rebuilds the graph with
[Collar](placement.py), reads each link in reverse order,
and omits a redundant clause for single-parent sites. Such
a site already needs three active neighbors, so at least one
parent or child is active. It independently encodes the
regional implications and uses a separate unary counter.
Each node of its balanced tree has output k for at least k
live leaves, truncated at 30. Each input count and each sum
of two child counts must propagate up. Inductively the
true counts give a satisfying assignment whenever the total
is at most 29. Larger totals force the forbidden thirtieth
output. This version also rejects a budget of 29, with 124,959
clauses before the counter. Both replays use CaDiCaL 1.9.5.
They check the discrete part of the proof, leaving the
geometric implications for independent review.

## 5. No mixing at the minimum

**In one limiting comparison, any two aligned blocks with exactly
30 active sites each in rings two through eight have the same
placement.** They can be arbitrarily far apart, on either parity
path, with any number of larger blocks between them.

Use the [numbering from E₀](placement.md#3-numbering-and-charges)
on both paths. The origins differ by a multiple of nine spine
steps. The [shift by three](quotient.md#6-a-sufficient-condition-for-a-global-shift)
identifies limiting positions and all descendant labels.
If the shift switches sides, read one comparison with all link
orders and signed displacements reversed together. This preserves
face signs and the agreement of edge signs within that comparison
by [ends §1](ends.md#1-motion-and-orientation). Nothing identifies
displacements between the two blocks.

### Two sites separate most pairs

Read the two activity bits at ring-two positions 44 and 49, in
that order. Each 1 supplies a source for the second restriction
in §1. The following table specifies the source without using
any information from the other block.

| Bit | P,Q | Three quiet sites before P | Quiet children of P,Q | Second visit to Q |
| --- | --- | --- | --- | --- |
| First | 13,14 | 12,11,10 | 34–39 | 44 |
| Second | 20,19 | 21,22,23 | 49–54 | 49 |

For each row contributing a 1, these entries follow by reading
the complete list in §4. The active K has inactive J and the
other visit has active O and inactive K. Thus the named second
visit to Q **must be active in every block**. Applying this
in both directions makes the two bits identical. The resulting
classes are

| Bits | Possible families | Number of placements |
| --- | --- | ---: |
| 11 | A | 4 |
| 01 | B or E | 4 |
| 10 | C or D | 4 |
| 00 | F | 1 |

This separates 60 of the 78 unordered pairs of distinct placements.

### Two more pairs of families

In C the first row has the full triple 13,14,15 active, with
all their children inactive and site 16 inactive. In D, site 44
has both lateral neighbors inactive. By §1 its two extreme
children 114 and 117 must both be active. D contains only one.

In B the second row has the full triple 20,19,18 active, with
all their children inactive and site 17 inactive. In E, site 49
has both lateral neighbors inactive. Its two extreme children
127 and 130 must both be active. E contains only one.
This excludes eight more pairs.

### Even the digits must agree

Each changed digit moves a ring-four group from 300–303 to
303–306 or from 334–337 to 337–340, in one direction or the
other. The shared site, 303 or 337, is active in both blocks.
Its three children on ring five are all inactive. In one block
the left lateral is inactive, in the other the right. These
are four consecutive quiet rays at each visit, sharing three
and extending in opposite directions. This is precisely the
[forbidden pair of visits](nine.md#combining-two-comparisons).
That accounts for the last ten pairs. The replay
[same.py](same.py) checks the witnesses directly from the site
lists and the child graph. Run it with `python3 -B same.py`.

### Consequences for repetitions and density

If every block attains the minimum, the activity through ring
eight repeats with the nine spine steps. Only one of the twelve
A–E placements can occur in that comparison. This is a necessary
condition on activity. No such motion has yet been constructed.

If F occurs even once, every 30-site block must be F. The join
at 135 then forbids consecutive 30-site blocks on either path.
Thus each pair of consecutive blocks needs at least 61 sites.
With the first rim included, this gives at least 87 off the
spine for 18 on it, a share of **29/35** up to end effects.

Consequently equality in the limiting share 43/52 excludes F
altogether. It allows larger blocks of density zero. All
minimum blocks still agree, even across those exceptions.

## 6. Seven cases up to reading direction

For a repeat through ring eight we can choose which way to
number the whole spine. Reversing the numbering about V₀ sends
Eᵢ to E₋ᵢ and Wᵢ to W₋ᵢ₋₂, because Wᵢ touches Vᵢ and Vᵢ₊₂.
Both words are invariant. In rim order starting at E₀ this
sends j to −j on the first rim. On each later ring the order
again reverses. The image of site zero is the last child of
the image of site zero on the previous
ring. This gives the following offsets.

| Ring | Period on one path | Image of j modulo the period |
| ---: | ---: | ---: |
| 1 | 18 | −j |
| 2 | 45 | 3−j |
| 3 | 117 | 10−j |
| 4 | 306 | 28−j |

For example, ring-two site 0 is shared by the preceding W
and E₀, so it maps to the other end of the E₀ fan, site 3.
The children of 3 end at 10 on ring three, and those of 10
end at 28 on ring four. [The replay](same.py) checks every
child list in these three transitions, reversing its order.
The other tested rings are inactive.

| Representative | Read backward |
| --- | --- |
| A00 | A11 |
| A01 | A01 |
| A10 | A10 |
| B0 | C1 |
| B1 | C0 |
| D0 | E1 |
| D1 | E0 |

Thus seven searches for motions suffice to cover the twelve
repeating activity patterns. Reindex the whole comparison,
reversing the orientation convention if needed as in §5.
This operation does not authorize different index choices in
different blocks. It can cut across the ends of an open block,
so it has not been used to reduce the open enumeration.
