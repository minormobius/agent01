# The nine-step pattern forces three children

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · two sites beyond four tips and 2/3 off the spine](ends.md) ·
[Geometry replay](rim_stop.cpp) · [Counting replay](five.py) ·
[Original nine-step word](forced.md#a-nine-step-obstruction-to-improving-this-count-alone) ·
[Interactive runs](https://proofs.mino.mobi/seven/explore/returns#binary)

## Result

**Neither five-tip run can keep its children inactive.** Use the
[zero-exponent binary comparison law](scales.md#3-zero-d) on the
lone flat zigzag. Every inactive site has speed ratio zero to
each active one. Speeds of two active sites can be on entirely
different scales. The same results hold after
[selecting upper speed classes](records.md#3-selecting-the-active-classes).

Here is the nine-step word that attained the old counting bound.

    i     0 1 2 3 4 5 6 7 8
    V     1 1 1 1 1 1 1 1 1
    E     1 1 0 1 1 1 1 0 1
    W     1 1 0 1 1 0 1 1 0

The two rim paths run through Eᵢ Wᵢ Eᵢ₊₂ Wᵢ₊₂ and so on. Each
has these three active runs in a cycle, reading labels modulo nine.

| Left inactive | Active tips in order | Right inactive | Active children required |
| --- | --- | --- | ---: |
| W₂ | E₄ W₄ E₆ W₆ E₈ | W₈ | ≥ 1 |
| W₈ | E₁ W₁ E₃ W₃ E₅ | W₅ | ≥ 1 |
| E₇ | W₇ E₀ W₀ | E₂ | ≥ 1 |

A child on ring two touches at most two consecutive first-rim
tips. The three sets of children are disjoint, including across
cycles. There are **at least 16 off-spine sites per nine spine
sites** in this count, seven E, six W and at least three children.
The old count allowed just one child. Equivalently the share
off the spine for the repeated word is at least **16/25 = 64%**.
In each run a child must move [more than 2.5% as fast as
one adjacent tip](#3-how-fast-does-a-child-have-to-move).
We count along both parity paths, or over eighteen spine indices
to give each path a complete cycle. This does not require the
motions or the second-ring choices to repeat.

For **all** binary patterns we get

    Pr(root off the spine) ≥ 5/8 = 62.5%,

improving [14/23](forced.md). This counts only the first two
rings against the spine. The result is conditional on the line
event and also holds if states without a line count off the spine.

This rules out the proposed low count in three dimensions. It
leaves open whether the word can occur with additional motion.
It gives no signed balance inequality or positive-exponent bound.

## 1. Two tests with just one inactive end

Call a site on the first rim a tip, its neighbors on the next
rim its children. A W has three children and an E has four.
Consecutive tips share one child. In either direction on either
rim we prove the following implications. In each row all displayed
tips after the bar are active.

    inactive W | E W E W E    ⇒  at least one of their 14 children is active,
    inactive E | W E W E      ⇒  at least one of their 11 children is active.

There is **no condition on the far end**. In the first row the
two W positions flanking the five tips coincide in space, by
the three-step return, but their activity bits can differ.
For the three-tip run W E W between inactive E's we use
[the earlier test](forced.md#3-when-a-run-of-active-tips-needs-a-child).

### The five-tip test

Suppose all the children in the first row are inactive. At each
active tip the rays to its inactive neighbors are perpendicular
to its unit displacement. Consecutive such rays turn by 60° in
one direction in that plane. This is the
[equatorial observation](forced.md#equatorial-rays) using the
common sign of all faces at an ordinary star. In particular
at **each E** the first and last child rays are opposite.

Use the positions and orientation of
[the shape check](forced.md#checking-all-three-flap-angles).
Write the rim in order as

    K       A       B       C       D       F       K
    R₀      T₀      R₂      T₂      R₁      T₁      R₀
    W       E       W       E       W       E       W

Only the first K is required inactive. Let X,Y be the shared
children on AB, BC. Write

    v = K−A,   b = B−A,   u = X−A,
    l = C−B,   x = X−B = u−b,   r = Y−C,   y = Y−B = l+r.

All these rays are unit. The child at A on the preceding edge
has ray −u, hence b·u = 1/2 and v·u = −1/2. Similarly r has
products 1/2 and −1/2 with B−C and D−C. At the other end use
the same equations with A,B replaced by F,D, and **−r** as
the middle ray. This opposite pair at C couples the two ends.

For unit b,v with z = b·v the only possibilities are

    u = [(b−v)/2 + ε (b×v) √((1/2−z)/(1+z))] / (1−z),
    ε ∈ {−1,1},    z ≤ 1/2.                                  (1)

Indeed the first term after division solves the two projections
in the span, and unit length fixes the perpendicular coefficient.
At each E the two rays to adjacent W's have the same product
as the rays to these W's from its spine parent. Subtracting
the E spoke from each W spoke leaves their product unchanged
because both spoke products with E are 1/2. Thus z ≥ −0.488
by [spokes §2](spokes.md#2-the-projected-area-cannot-collapse).
The denominators in (1) stay positive. Both choices are included
even at the repeated root z = 1/2.

At B the three consecutive child rays give x·y = −1/2.
Read the link from X through the children to Y, then C, P₂,
P₀, A, X. Its oriented normal along the children is a positive
multiple of N = x×y. One-sidedness requires N to have nonnegative
product with each remaining oriented face normal. The first
and last inequalities simplify to

    N·(y×l) ≥ 0   ⇔   x·l ≤ −1/4,
    N·((−b)×x) ≥ 0   ⇔   y·b ≥ 1/4.

We also check the three faces between C and A along this link.
Use the same tests at D reading the rim backwards and replacing
P₀ by P₁. Each test orients its own link, with no transfer of
sign between B and D needed.

At A the four steps from the first K through the children to X
turn through 240°. Thus its positive normal in link order
X,B,P₀,K,children back to X is along M = u×v. Require its
products with the normals on the three faces from X to K
nonnegative. The first condition is z ≥ −1/4.

**One common edge sign matters.** The link orders just given
at A and B induce the same orientation of triangle ABX. For
example the two cross products there are u×b and (−b)×x,
which agree. The comparisons at these ordinary stars therefore
use one common sign for their displacements, by
[local order](cuts.md#1-local-order) and the
[corner estimate](hinges.md#1-moving-in-from-a-corner). Each
equatorial face has nonzero normal product at its own scale.
After that common sign choice the two unit displacements point
along M and N. The mean AB edge has identical products with
the original displacements at its two ends. It follows that
M·b and N·b cannot have strictly opposite signs, even if one
speed divided by the other tends to zero. By (1), M·b has
sign −ε when z < 1/2. Consequently we discard a box only if
z is strictly below 1/2 throughout and ε N·b is strictly
positive throughout, when testing this sign. We make no such
test at F.

### Three shape variables suffice

The last two paragraphs of the geometric check in
[forced §3](forced.md#checking-all-three-flap-angles) describe
the period-three shape. The entire test above needs just its
three flap angles and the two choices in (1) at each E. It
does not assume any period for the comparison. In
[rim_stop.cpp](rim_stop.cpp) mode −4, first enclose the shape
using the original three half-angle variables and area tests.
Try both middle rays r. For each r independently try the two
left and two right choices. Discard the box when every middle
choice fails at one or both ends. Otherwise bisect the next
variable cyclically. All inequalities are closed, with outward
intervals and integer checks of each square-root bracket.
The new radical allows a zero lower endpoint. The cover closes
after **122,831 splits**, at depth at most 27.

### The four-tip test no longer needs a phase

Use the letters K,A,B,C,L,J and rays of
[the previous four-tip test](forced.md#equatorial-rays) for
E W E W E W. Only K is assumed inactive outside the four
active tips A through L. Suppose again that their children
are inactive. The shared child Z on CL and the shared child
on LJ have opposite rays at L, because L has four consecutive
inactive children. Therefore with d = J−L, l = L−C and z = Z−C,

    d·(z−l) = −1/2.

This recovers the needed equation even with J active. Drop
the old sign inequality l·d ≤ 1/4. Use l·d ≤ 7/8 instead,
the same shape bound as above. As before d·z = l·d−1/2
implies l·d ≥ −1/2. The projected Gram determinant is still
zero. Mode −3 excludes this wider range after **45,720
splits**, maximum depth 25. There is no exceptional starting
position left in this test.

## 2. Counting with fourteen site types

At each index write a site type (v,e,l,w) for the activity bits
of Vᵢ,Eᵢ,Wᵢ₋₂,Wᵢ. Use [the signed projections](forced.md#1-a-single-slow-tip-forces-two-signed-projections).
There are fourteen types since v = 1 forces l or w. For types
x = (v,e,l,w) at i−2 and y = (q,f,u,r) at i we require

    w = u,
    v and (not e or not l)   ⇒   q and f and r,
    q and (not f or not r)   ⇒   v and e and l.

These are just the two strict-sign implications across the
edge Vᵢ₋₂ Vᵢ. We may omit all one-step spine tests.

Let H(x) mean e,l,w are all one, even when v is zero. Put
one mark at i if H(x) holds and H(y) fails. In rim order this
means the active triple Wᵢ₋₄ Eᵢ₋₂ Wᵢ₋₂ is followed by either
an inactive Eᵢ or an active Eᵢ then an inactive Wᵢ.

* In the first case, if the run has length three use W E W
  between inactive E's. Otherwise read the last four active
  tips backwards from Eᵢ and apply the new four-tip test.
* In the second case, for length four read forward from the
  preceding inactive E. Otherwise read the last five active
  tips backwards from Wᵢ and apply the five-tip test.

This works also for an infinite run with a last tip. Choose an
active child in the indicated window for each mark. A run can
get just one mark, at the end, and distinct runs cannot share
a child.

Define h on the fourteen types by

    h(1001) = h(1101) = −2,   h(1010) = −3,   h(1111) = −1,

zero elsewhere. [five.py](five.py) verifies for all **58**
permitted transitions that

    3 (f + r + mark) − 5 q ≥ h(y) − h(x).

Average by [binary reversal](scales.md#4-marking-reversibility-and-full-payments).
Choose either rim direction consistently, averaging over the
two choices. As in [the earlier allocation](forced.md#averaging-despite-inactive-indices),
assign each nonzero inequality to a nearby active site and move
each term to its receiving vertex. These are bounded transfers
over bounded distances. The potential is supported on active
spine sites and cancels at those sites. The three positive
counts go to distinct active E, W or second-ring sites. Hence
5 Pr(spine) ≤ 3 Pr(off spine), giving **5/8**.

The new rules themselves attain equality on the three-step
word V = 111, E = 011, W = 101. It has a run W₀ E₂ W₂ E₁
between inactive E₀ and W₁, with just one child counted. This
is a test of the counting rules. There is no claim of a 3D
motion realizing it with only one active child.

## 3. How fast does a child have to move?

In **each of the three runs in the nine-step word**, some
child moves **more than 1/40 as fast as an adjacent tip in
the run**. The comparison is with one parent, which could
itself be moving slowly. Here is the stronger statement.
For each row assume that each indicated flank moves at most
δ times as fast as the nearest end tip. Then some child to
parent speed ratio in the run exceeds δ.

| Active run | Flank condition | δ | Replay mode |
| --- | --- | ---: | ---: |
| E W E W E | W on one side | 1/100 | −5 |
| E W E W E | W on each side | 1/40 | −6 |
| W E W | E on each side | 1/40 | −7 |

Use the same limiting comparison geometry, with unit directions
at every tip in the run. These estimates use speed ratios directly.
For an inactive flank the relevant ratio is zero. No estimate is
needed on the speed of the spine.

### Rays nearly in the equator

Suppose all the child to parent ratios in the run are at most δ.
At each tip with unit direction U this bounds the absolute
products with all indicated rays by δ, by the mean-edge identity.
For consecutive such rays with signed products s,t, the cosine
of the step in azimuth about U is

    (1/2 − st)/√((1−s²)(1−t²)).

It differs from 1/2 by at most 1.5δ²/(1−δ²). The angles turn
in the same direction by one-sidedness. Each step differs
from π/3 by at most 2δ² in radians by the mean value theorem
(the sine on the interval exceeds 0.86). Thus after m steps
for m ≤ 4 the ray product differs from cos(mπ/3) by at most
(2m+2)δ², allowing δ² each for the radial factor and the
vertical product. After three steps the sum of the two rays
has norm at most T = 2.1δ. Indeed its component along U is
at most 2δ and its planar component at most 7δ² by the
azimuth error and the two radii in [1−δ²,1].

The oriented cross product of the rays two steps apart, or
the reverse cross product four steps apart, has strictly
positive product with U. Its component perpendicular to U
has norm at most 2δ by expanding the cross product. Hence
the one-sided face tests against that cross product can
allow error 2δ. This also means that a product against a
unit edge with absolute value greater than 2δ has the same
sign as the corresponding product with U.

### Widening the five-tip test

In (1) write v·u = −1/2+e, still with b·u = 1/2. Allow
|e| ≤ T, using the opposite-child error at this E. At a
bounded flank we may instead use |e| ≤ 11δ² by the four
steps from v to u. The solution becomes

    u = [(b−v)/2 + e(v−zb)/(1+z) + ε (b×v) √J] / (1−z),
    J = (1/2−z+e−e²/(1+z))/(1+z).

This follows by the same two projections and unit norm.
In particular J ≥ 0 requires z ≤ 1/2 + upper bound on |e|.
At the middle E use T for the error in (1), and allow an
additional componentwise T on the opposite of r for the
second end. At a W require |x·y+1/2| ≤ 7δ². The first
and last face tests at W now allow 2δ+4δ² in the bounds
on x·l and y·b respectively. At a bounded flank the first
face at A gives z ≥ −1/4−2δ−6δ². All directly evaluated
normal products use lower bound −2δ.

At either bounded end, if z < 1/2−24δ² then

    |M·b|² = (1+z)(1/2−z+e)−e²
           ≥ 0.512 · 13δ² − 121δ⁴ > 4δ².

Its sign before squaring is −ε. Thus in this range discard
when ε N·b > 2δ by the same common-edge argument. The test
at the second end uses both link orders reversed together.
All other edge-sign possibilities are kept. Modes −5 and −6
check these wider boxes.

### Widening the three-tip test

Use the [earlier letters](forced.md#equatorial-rays) for
K,A,B,C,L of types E,W,E,W,E. As there, v = A−K, b = B−A,
r = C−B, l = L−C. The shared children X,Y satisfy

    |(X−A) − v| ≤ T,
    |(Y−B) + (X−B)| ≤ T,
    |(Y−C) + l| ≤ T.

Each follows from three steps, using the two bounded flanks
at the outside tips. Hence with x = b−v we have
|(Y−B)−x| ≤ 2T. Since (X−A)·b = (Y−B)·r = 1/2,
the following are necessary.

    |v·b−1/2| ≤ T,    |x·r−1/2| ≤ 2T,    |x−r+l| ≤ 3T.

Mode −7 excludes these three inequalities. For the last
one, sum the squared distances of the three coordinate
intervals from zero. The three new modes use exact grid
constants for δ, δ² and T.

## Replay

Run these commands in this directory with assertions enabled.

    g++ -std=c++17 -O3 -ftrapv rim_stop.cpp -o /tmp/seven-rim
    /tmp/seven-rim
    python3 -BS five.py

The C++ replay includes the seven earlier covers, the two
zero-speed covers above and the three quantitative tests.
The last three take 272,403, 381,574 and 1,379 splits respectively.
All also pass with undefined behavior sanitization. The Python replay uses only the standard
library. It checks the transitions, both cyclic words, the
actual run starts and the totals.
