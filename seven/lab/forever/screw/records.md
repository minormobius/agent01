# How a large speed jump moves all three tips

28 December 2026 · Proof draft for independent review

[Further bound · at least 14/23 off the spine](forced.md) ·
[Integer replay](records.py) · [Binary weights](scales.md) ·
[Signed test at a slow E](saturation.md) · [Five rays](spokes.md)

## Result

Consider the lone flat zigzag in a many-copy limit. Normalize
speeds at a moving spine vertex Vᵢ. The unshared tip Eᵢ has height
at least **√(2/3)** above or below the central plane. Two consequences
for comparisons of layers are as follows.

* If Eᵢ has zero relative speed, at least one of the next two
  spine vertices **on each side** has relative speed at least
  **1/√6**. This is a lower bound of about 40.82%.
* If the two spine neighbors on one side both have relative speed
  at most 1%, Eᵢ has relative speed above **80.4%** and each of
  the two shared tips W has relative speed above **12.9%**.
  Their two speeds sum to more than **91.9%**.

We also obtain a choice in the [binary law](scales.md#3-zero-d).
An active E of zero relative speed can carry full weight in the
signed test. If there is an active speed class at least as fast
as every spine site with this difficulty, we can **remove all
such occurrences from a necessary law**. In particular this works
when the active spine has a fastest class.

Otherwise the spine has arbitrarily high speed classes where both
neighbors on one side have ratio zero. At each such site the
motion is normal to the central plane and all three tips move.
These sites have **positive probability** at the root on this
branch and force **strictly more than half** the mass off the
spine. The excess need not be uniform in the law.

## 1. Height of E

Use the [reduced five rays](spokes.md#1-the-two-normals-to-compare)
a,w,e,t,b at Vᵢ, with consecutive products 1/2 including b·a.
The rays w,t lead to Wᵢ,Wᵢ₋₂. Put h = √3/2 and n = b×a/h.
Use primes for projection onto the central plane. By
[the signed area inequalities](spokes.md#2-the-projected-area-cannot-collapse),

    −e' = A w' + B t',    A,B ≥ 0,     −n·(w×t) > 0.

In the coordinates there, a has angle 0, b has angle −60°,
w' has angle in [0,60°] and t' in [−120°,−60°].
The clockwise sector from w' through a and b to t' is shorter
than 180° by the strict area sign. Each of its three gaps is
at most 60°. If R = |e'| is positive, the direction of −e'
is within 30° of at least one of those four rays.

If it is close to a, then R h ≤ −a·e ≤ 1/2. The last inequality
holds because both a and e make an angle of 60° with w. The
same argument applies at b. If close to w', use |w'| ≥ 1/2
and |n·w| ≤ h to get

    1/2 = w·e ≤ −R h/2 + h √(1−R²).

For R ≥ 1/√3 the right side is at most −1/4 + √2/2 < 1/2.
The same holds at t'. This proves

    R ≤ 1/√3,      d = |n·e| ≥ k = √(2/3).

At equality −e' must bisect the a,b sector. In either other
sector it would also be within 30° of an outer ray. Thus
e' = −(a+b)/3, and a·e = b·e = −1/2. The unit vector a+e
has product one with w, so w = a+e and likewise t = b+e.
Conversely these vectors with e = −(a+b)/3 + k n satisfy all
five products and all five oriented area inequalities. The
height is sharp for these shape constraints alone. We do not
assert this equality case occurs on the full plane.

### Heights of the two shared tips

For W we use a small integer interval check. By the
[common-side theorem](isolated.md#1-which-side-contains-the-tips)
we can take all three heights positive by reflecting the shape
in the central plane if necessary. The claim is

    n·w > 0.15,     n·t > 0.15,     n·(w+t) > 0.96.

Use the [same shape parameters as before](adjacent.md#shape-boxes).
With c,s and C,S the two cosine and sine pairs in the first quadrant,

    w = (1/2, h c, h s),     t = (1/4−3C/4, −h(1+C)/2, h S),
    z = w·t = 1/8 − 3(c+C+cC)/8 + 3sS/4,
    (1+z)e = (w+t)/2 − (w×t) √((z+1/2)/(1−z)).

Indeed e·w = e·t = 1/2 gives the term in the span. Unit length
sets the absolute coefficient of w×t, and the determinant sign
is negative by the common-side proof. Intersect z with
[−0.488,0.875] by [spokes §2](spokes.md#2-the-projected-area-cannot-collapse).
Use the rational half-angle variables in [0,1], enclosing the
sines and cosines by monotonicity at the interval endpoints.
Pass a box if all three height bounds hold. Otherwise exclude
it if the z interval is empty or either n·(w×e) or n·(e×t)
is strictly negative throughout. For these sign checks the
factor 1+z can be left in place.

Run `python3 -BS records.py` in this directory with Python 3.10
or later. Alternating bisections give 694 splits, 278 passed
boxes and 417 excluded boxes, maximum depth 18. Only integer
arithmetic from [check.py](check.py) is used.

## 2. Propagation and a converse

Let U be the unit displacement at Vᵢ, p = |U'|, f = e·U and g
the relative speed of Eᵢ. The mean-edge identity gives |f| ≤ g,
including in limits of chords. Resolving n and U along e gives

    |n·U| ≤ d |f| + R √(1−f²),
    p ≥ |d √(1−f²) − R |f||.

Thus for g ≤ k we have p ≥ k √(1−g²) − g/√3. On the plane
aaᵀ + bbᵀ has least eigenvalue 1/2. Consequently

    max(|a·U|,|b·U|) ≥ p/2 ≥ (k √(1−g²) − g/√3)/2.

Each ray occurs twice. The a pair has indices i−1,i+2,
the b pair i−2,i+1. Both vertices in the winning pair have
at least the displayed relative speed, again by the mean-edge
identity. At g = 0 this is 1/√6.

Conversely, if both spine neighbors on either one side have
relative speed at most q ≤ 1/2, then p ≤ 2q. For any unit
ray v with height H = |n·v| its endpoint has relative speed
at least

    |v·U| ≥ H √(1−4q²) − 2q √(1−H²).

Taking q = 1/100 and using §1 proves the three numerical
bounds in the result. For q = 0 we have U = ±n and g ≥ k.
The proof needs no speed bound on the other side.

For example take the two predecessors to be Vᵢ₋₁,Vᵢ₋₂. The
second shares Wᵢ₋₂ with Vᵢ. If the second is moving at most
1% as fast as Vᵢ, under the two-predecessor hypothesis its
shared tip is more than 12 times as fast as itself. Thus if
its own E has relative speed at most 256⁻⁴, its revised signed
score already exceeds 0.001 by the [speed test](saturation.md#3-two-additional-ways-to-clear-the-spine).
This includes an active predecessor of zero speed relative to
Vᵢ, by taking ratios before passing to the limit.

## 3. Selecting the active classes

Work on the invariant event of one line in the binary law of
[scales §4](scales.md#4-marking-reversibility-and-full-payments).
Retain all the ordered ratio marks. For active vertices j,i put
j below i if its speed divided by i's tends to zero. Finite
positive ratios define equivalence classes, totally ordered by
this comparison. Indeed every finite subarray is a limit of
joint ratios of positive numbers at those active sites. Products
of bounded ratios with a vanishing one still vanish. This also
proves that the order does not depend on representatives.
Every inactive site has ratio zero to each active one.

Let C be any Borel selection of active vertices, independent of
the choice of flag, closed upwards in this order and including
whole classes. On the event that C is nonempty, condition on
the root belonging to C. Use C as the new active set, recomputing
the binary factors z and keeping the old marks in the background.
All sites removed have ratio zero to every retained one.

Here are the details justifying this change of law. Write b for
the old bits and c for the indicators of C. For a fixed flag
change a put i = ao and j = a⁻¹o. The binary reversal identity is

    E[bᵢ F(Tₐ X)] = E[bⱼ F(X)].

Insert cₒ cⱼ into F. At the changed flag these two indicators
are cᵢ cₒ. The identity becomes

    E[cₒ cᵢ F(Tₐ X)] = E[cₒ cⱼ F(X)].

This works for functions of the new marks since the change
commutes with rerooting. Also, taking just cₒ in the original
identity shows Pr(i in C) ≤ Pr(o in C). Countably many flag
changes reach all vertices, so a nonempty selection with positive
probability has positive probability at the root. This last fact
works for any covariantly marked subset of the active sites,
without upward closure. Dividing the displayed identity by
Pr(o in C) gives exactly the required binary identity.

This is a selection **within a limiting law**. It preserves the
speed bound on inactive sites, the comparison geometry and the
reversal needed for the signed flow. Any use of a row must use
the new weights. No claim is made that an old row keeps its
value or that this selection arises from a single finite cutoff.

### Applying the selection

Mark every active spine vertex whose E is active and has zero
speed relative to it. If no vertex is marked keep everyone.
Otherwise take C to consist of the active vertices whose classes
are at least as high as **every marked class**. This is a Borel
rule by countability. On the invariant event that C is nonempty,
make the change just proved. At each retained marked site E
has been removed, since its class is strictly below that site.
No new such site can appear. At every remaining active spine
vertex with E of zero relative speed the [inactive E estimate](credit.md#every-exponent-through-one)
now gives a score above 0.012.

This includes every state with a greatest active spine class.
In particular, if g < k at all active spine vertices, there
is a greatest such class whenever the spine has any active
vertices. Start from two consecutive indices including an
active vertex and enlarge the interval by one index at a time,
exhausting the line. A strict increase of the maximum active
class would have two predecessors of relative speed zero on
the old side, contradicting §2. Inactive predecessors also
have relative speed zero.

## 4. When the selection would be empty

On the complementary invariant event the marked sites occur
strictly above any specified active class. Exhaust the line
by intervals as above. Strict increases in the maximum must
occur infinitely often and their classes exceed any fixed active
class eventually. Each increase occurs at a site with both
spine neighbors on one side of relative speed zero. Call this
last, local property a record, requiring the site itself active.
By §2 it has normal motion and three active tips. In order of
speed class one can therefore alternate marked sites and records
in arbitrarily long strictly increasing sequences. This conclusion
does not prescribe their spatial order.

For a probability estimate call an active spine site full when
all three tips are active. In any of the binary laws on the line
let P be the probability of a spine root and F that of a full
spine root. Repeat the [sparse-site assignment](scales.md#5-consequences-for-the-lone-line).
Send one unit to each active W and two to an active E. Each
sparse sender of one unit is paired injectively with a sender
of three units. Neither is full. Every remaining sender sends
at least two and each full one sends four. Each off-line vertex
receives at most two. Reversal gives

    2P + 2F ≤ 2(1−P),      Pr(off the spine) ≥ 1/2 + F/2.

This also counts the sites with a one-percent jump in §2.
On the empty-selection branch there is a record in every
state, so the countable flag argument gives positive root
probability of a record conditional on this branch. Hence F > 0
there. If the off-line fraction is exactly one half, this
branch has probability zero.

The estimate concerns mass. The signs of all the remaining rows,
including at a normal motion with three active tips, are open.
Neither this argument nor the paired-edge test settles the
whole-plane embedding problem.
