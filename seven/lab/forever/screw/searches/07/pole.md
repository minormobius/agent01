# Seven 07 · Completing A removes the logarithm near the reference

30 December 2026 · Draft for independent review ·
[Integer replay](pole.py) · [Three stars](series.md) ·
[A different range with four stars](fan.md)

At the fully shut hinge, with OB free, **the effect of completing A
depends on the shape of the first three faces**. At the fourchain
values of w,r and throughout the box below, completing A removes the
logarithmic packing term, even with D incomplete. Leave one
triangle out at each of A and D and the logarithm returns in
all sixteen cases.

The proof uses the direction in which A moves between two copies.
On the sphere about A the three old steps leave only a narrow
interval of azimuths. The two ends differ in polar angle by more
than 30° and less than 60°. In the available interval every new
step has to change polar angle by more than 45°. Four such steps,
each of length 60°, cannot make up the difference.

## 1. Counts and reduction to one block

Use [fan §1](fan.md#1-counts), with

    −.37239 ≤ r ≤ −.37233,      .86330 ≤ w ≤ .86336.              (1)

The [fourchain annulus](fourchain.md) gives the two parameters only. Here H = 0,
so D and U have the same marked position. Keep the six marks
U,D,O,A,B,C in one frame with tolerance η, embedded unit
equilateral faces and minimum distance d between whole copies.
No common OB length is required. Use the rows

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

For all d > 0 and sufficiently small η > 0 the maximum count has
these orders, with uniform qualitative constants.

| Disk, with any proper subset of the D row | Order |
| --- | --- |
| Base and any proper subset of A | Θ(1 + η²/d + log(1 + η/d)) |
| Base and A | Θ(1 + η²/d) |

The first row holds throughout the full rectangle of [fan](fan.md).
Its upper bound follows by restriction to Base. Section 5 proves
the matching deletion result. With the entire D row both counts
are quadratic by [order](order.md) and restriction. Its construction
gives the quadratic lower bound throughout. We first prove the
upper bound on Base and A alone.

Use the symbols of [series §§1–3](series.md). In particular

    h = √3/2,    a = (1,0,0),    b = (1/2,h,0),    k = (0,0,1),
    o = (1/2,y,z₀),      y = (w−1/4)/h,
    c = (r,(1−r)/(2h),f),       |o| = |c| = 1,       z₀,f > 0,
    N = b × c,   n = N/h,   e = b+c,   N₀ = o × a.

Suppose there are families of size m with η → 0 and
m/(1 + η²/d) → ∞. We may take the templates converging and
all copies converging to a common labelled map. Indeed all
positions are bounded by finite unit paths. Partition into
cells of diameter tending to zero slowly enough that even after
division by the number of cells the ratio still diverges. Take
a largest cell, then a converging subsequence.

Order by e·B, using the current template. For every pair 1,2 in
this order write u_V = V₂−V₁, x = |u_B|, and g₀ for their distance.
By [rim §2](rim.md#2-what-a-large-gap-would-require) this is the
positive comparison order on UAB, and

    e·u_B ≥ κ x,               |u_U| + |u_A| = O(x).                (2)

All sequential estimates used on blocks are uniform along them,
since otherwise one could select violating pairs. The range of
e·B is O(η). We can take a consecutive block of size tending to
infinity so slowly that

    g₀/(η x) → ∞                                                   (3)

for every pair in it. Indeed partition the ordered list into
disjoint blocks of size b₀, discarding the remainder. One block
has range O(η b₀/m). Use g₀ ≥ d and b₀ = o(m/(1 + η²/d)),
with m now the retained cell count.

### What the block supplies

By series §2 the limit is special. Its old labels have positions

    U = D = 0,    A = a,    B = S = b,    C = E = Z = c,
    F = V = (e + 2uN)/(1+u²),     0 < u ≤ 1,
    I = P = p = L₋(c,o),
    G = b + Lᵢ(a−b,F−b),     L = c + Lⱼ(p−c,F−c),    i,j ∈ {−,+}.

Here L± are the two common tips of series §1. In what follows
use the first and last copies of the block as 1,2. Let λ be
the within-copy length ZC. We use these consequences of series §3.

* From one copy to the next λ contracts by a factor at most
  ρ < 1. Thus λ₂ = o(λ₁), and the penultimate λ is also o(λ₁).
* For any ordered pair, x and |u_C| are O of the earlier λ.
  The latter follows directly from the normalization preceding
  series (11), where the normalized earlier λ is bounded away
  from zero.
* In each copy, over a common interior disk, heights along n read
  BED < BDC < UBC < UCS < USZ. Consequently Z−C, S−B and C−E
  have direction n + o(1), by their respective two unit bars.
  Between copies we have UCS₁ < UBC₂ and BDC₁ < BED₂ by
  [rim §2](rim.md#2-what-a-large-gap-would-require).

In particular |S₁−B₁| = O(x). Otherwise B₂−S₁ is asymptotically
in direction −n, contradicting UCS₁ < UBC₂ at that corner.
Likewise |E₂−C₂| is O of the penultimate λ, using the pair
penultimate, last and the comparison BDC < BED at C,E. Indeed
E₂ minus the preceding C would otherwise have direction −n.
These comparisons need only the limiting corner estimate used
in series (7).

The chord BZ gives a useful **one-sided** bar. Exactly,

    (|Z−B|²−1)/2 = (Z−C)·(S−B).                                   (4)

This follows by expanding the unit bars ZS, CS, CB. The right
side is nonnegative in copy 2 and O(λ₁ x) in copy 1. No upper
bound on |S₂−B₂| in units of x is needed.

## 2. Directions permitted by the old faces

Here and below a velocity means a limit of secants after division
by a common positive scale. There is no assumption of a smooth
motion. For bounded normalized endpoints of a unit bar, subtract
squared lengths to obtain the linear bar equation. For a positive
face comparison its oriented limiting normal has nonnegative
product with the velocity at each bounded corner. This follows
from the [corner estimate](../../hinges.md#1-moving-in-from-a-corner)
even if the other corners move faster.

Write

    H₁ = c × p,       R₀ = p × o,        J₀ = (a−b) × (G−b),
    K₁ = (G−b) × (F−b),                  M = (F−b) × (c−b),
    L₂ = (F−c) × (L−c).

We use the signs of series §3. In particular UOA, UAB, AGB,
BGF, BFE, UZP, UPO are positive and CDI, CLV negative.

**A single-copy test.** The sign i must be minus and u > .327.
In all excluded cases `contact` in pole.py checks that N is a
strictly positive combination of the independent vectors

    a−b,     G−b,     b.

For an actual copy let σ = |S−B|. Express (S−B)/σ in the basis
A−B, G−B, S−U. The coefficients remain positive and bounded
as the left side tends to n. Multiply by σ and rearrange. A point
strictly inside AGB lies on the actual segment SU near S,
contradicting embedding. The two common tips at a double root
are included in the check.

### Six variables and the extra chord

First divide by the maximum of x, |u_U|, |u_A|, |u_Z|, |u_P|,
|u_O|. Pass to limiting velocities W. The triangle UAB moves
infinitesimally rigidly, so W_U,W_A,W_B are V(0),V(a),V(b) for

    V(q) = (−D₀,α,β) + ω × q,
    ω = ((γ−(β+ζ)/2)/h, β−ζ, Y−α).

These are the six variables (D₀,Y,ζ,α,β,γ). Thus W_A =
(−D₀,Y,ζ) and the last component of W_B is γ. The bars UO, AO,
UZ and (4) give

    W_O = V(o) + t (a × o),
    W_Z = V(c) + s N + ξ (2/3)(c−2b),         ξ ≥ 0.

Indeed ξ = (c−b)·(W_Z−W_B), nonnegative by (4), and the last
basis vector is perpendicular to c with product one against c−b.
The bars UP, OP, ZP determine W_P uniquely. The routine
`tip_speed` solves their three linear equations relative to U.

Consider the four nonnegative linear forms

    p₁ = R₀·W_P,     z₁ = H₁·W_Z,     o₁ = N₀·W_O,     t₁ = R₀·W_O.

For forms X,B with opposite strict coefficients on a variable v
let elim(X,B,v) subtract B times the coefficient ratio, thus
adding a positive multiple of B and canceling v. In `base_rows`
the s coefficients of p₁,z₁ are negative, positive. Set

    S₀ = elim(p₁,z₁,s).

Its t coefficient is positive and its ξ coefficient negative.
The t coefficients of o₁,t₁ are negative. Therefore two valid
rows on the six variables are

    Q = elim(S₀,o₁,t) at ξ = 0,     T = elim(S₀,t₁,t) at ξ = 0.

Dropping the negative ξ term only increases each form. Moreover
if the six variables vanished, Q = 0 would force ξ = 0 and
o₁ = S₀ = 0. This gives t = 0, then z₁ = 0 and s = 0. The
three bars give W_P = 0, contradicting normalization. Thus the
six variables are nonzero and the scale is O(x) by (2).
In particular the same nonzero motion can now be read in units
of x.

### The short interval .327 to .333

This interval needs one more row. First suppose j is minus.
We have |u_C| = O(x). Otherwise by the UC and BC bars and the
positive UBC comparison the limiting direction at C must be n.
But `extra` checks L₂·N < 0, contradicting the reversed CLV
comparison there. Thus

    W_C = V(c) + v N

in units of x. Use the nonnegative forms H₁·W_C and L₂·W_C.
Their v coefficients are respectively positive and negative.
The row called e in the checker eliminates v between them.

Now suppose j is plus. We must control several more velocities.
Divide first by the maximum of

    x, λ₁, |E₁−C₁|, |u_G|, |u_F|.

All the earlier variables remain bounded. So do the velocities
at C and E by §1. The bars UC, BC, AG, BG give

    W_C = V(c) + v N,            W_G = V(G) + q J₀.
    W_E = V(c) + v′ N,           v′ ≥ v.

The second line follows from C−E pointing along n and
|E₂−C₂| = o(λ₁). The difference v′−v is the limiting normalized
|E₁−C₁| divided by h. Also n·W_C is at least the limiting normalized
λ₁ by series (7), since Z₁−C₁ has direction n. The velocity at F
is determined by its three bars to B,G,E. Their independent
directions are checked in `tip_speed`. Form

    f₁ = K₁·W_F,      g₁ = K₁·W_G,       l₁ = L₂·W_C.

All are nonnegative. The coefficients of q in f₁,g₁ are negative,
positive. The coefficient of v′ in f₁ is negative, and that of
v in l₁ positive. The row e is obtained by eliminating q
between f₁,g₁, replacing v′ by v (which increases the form
weakly), then eliminating v against l₁.

If the six variables vanished on this scale, then v ≥ 0 and
q ≥ 0. The strict coefficients in f₁ force v′ = v = q = 0.
Hence both the normalized λ₁ and |E₁−C₁| vanish, and the
velocities at G,F vanish as well. This contradicts the choice
of scale. So this case also gives the extra row on a nonzero
six-vector. The use of a long block was important for v′ ≥ v.

### The balances

Here are all other row keys, each a nonnegative linear form.

| Key | Form | Key | Form |
| --- | --- | --- | --- |
| u | N₀·V(0) | a | N₀·V(a) |
| h | H₁·V(0) | r | R₀·V(0) |
| z | k·V(a) | j | J₀·V(a) |
| k | K₁·V(b) | m | M·V(b) |

In each line of the next table, `positive` verifies that the
target is a strictly positive combination of the six independent
rows listed. For a nonzero six-vector this makes the target
strictly positive. Since γ ≥ 0 the lines targeting −γ exclude
their ranges.

| u interval | j when needed | Row keys | Target |
| --- | --- | --- | --- |
| .327–.333 | − | uazhke | −γ |
| .327–.333 | + | uahkQe | −γ |
| .333–.351 | | uahkmQ | 1.30 D₀ − Y |
| .351–.360 | | uahjkQ | 1.30 D₀ − Y |
| .360–.400 | | uahkQT | 1.20 D₀ − Y |
| .400–.430 | | uajkQT | 1.14 D₀ − Y |
| .430–.500 | | uarkQT | .85 D₀ − Y |
| .500–.690 | | uazhkT | −γ |
| .690–1 | | uazjmT | −γ |

By the signs at A, 0 ≤ ζ ≤ (z₀/y)Y with .703 < z₀/y < .705.
Thus D₀ > 0 in every surviving case. After rescaling, the limiting
direction of the displacement at A is represented by

    dₐ = (−1,Y,tY),     0 ≤ t ≤ z₀/y,     0 ≤ Y ≤ cap,              (5)

where cap is the multiplier of D₀ in the appropriate target.
We reuse Y after division by D₀. In particular the displacement
at A has size comparable to x.

## 3. The azimuth interval left at A

Consider the link on the unit sphere about A. Name the old
limiting spokes

    g = G−a,    b′ = b−a,    h′ = −a,    l = o−a.

The old path is g → b′ → h′ → l. Its consecutive oriented
normals are J₀, hk, N₀. Azimuth is the positive angle around
dₐ, and polar angle is measured from the positive axis. A
nonpolar direction has a height per unit projected radius,
the cotangent of its polar angle.

For the two **actual** copies use the common unit axis along
A₂−A₁. It converges to the normalized dₐ. In both copies the
old path advances strictly in azimuth on every edge, for all
sufficiently late blocks. For the first edge this follows from
the strict test J₀·dₐ > 0 in `angles`. For the last two edges
all face vertices are marked. The positive comparisons on UAB
and UOA give each oriented unit normal product with A₂−A₁ at
least g₀ − O(η |A₂−A₁|), by the same matched-corner argument
as [rim (3)](rim.md#the-central-triangles). One may use either
actual normal since they differ by O(η). Now apply (2),(3).
In particular this strictness holds even if the limiting axis
lies in an old triangle.

The checker gives

    (b′ × l)·dₐ < 0,    J₀·dₐ > 0,    J₀·l > 0,    (J₀)ₓ < 0,
    1/2 < l·g < .86.                                               (6)

Thus g,b′,l are nonpolar. Each actual edge advances by less
than 180°. The b′ to l part advances in the limit by strictly
between 180° and 360°, since its sine is negative. The g to b′
part advances by strictly between 0° and 180°.

### A constraint from the two actual cones

Here is the projection argument used twice below. In a triangle
at A, every link direction contains a radial segment of length
at least h from A. Project perpendicular to the actual axis,
so both centers project to the same point. Suppose an old
subpath advances strictly in both copies and a nonpolar
limiting link direction v has azimuth strictly inside the
limiting interval of that advance. Choose consistent real lifts
of azimuth on this interval. **The possible limiting old
rays at that azimuth must bracket v in polar angle.**

Indeed take the corresponding directions v₁,v₂ in the two
actual links, by fixed fractional arclength on an edge. Use
orthonormal transverse frames converging to a frame at the
limit. On the old path of 1 take the ray at the azimuth of v₂.
Its height per unit radius cannot exceed that of v₂ by any
fixed positive amount on a subsequence. Otherwise the rays
intersect at radius

    |A₂−A₁| / (old height of 1 − height of v₂).

This tends to zero, and both points are close to the centers
since v₂ stays nonpolar. Hence they lie on the actual faces,
even if the old height tends to positive infinity. Interchanging
the copies, the old height of 2 at the azimuth of v₁ cannot
fall short of that of v₁ by a fixed positive amount.

Pass to limits of the two old path parameters. The two limiting
polar angles bracket that of v by the preceding inequalities
and monotonicity of cotangent, including the possibility of a
pole. On a single edge with strictly positive limiting normal
product the limiting ray is unique, since azimuth increases
strictly there and neither endpoint is polar. In that case v
must be that very ray. For the full path we describe all possible
readings below, including the case of a collapsed projection.

Apply the strict-edge case first. If the limiting old advance
exceeded 360°, l would have azimuth interior to g → b′.
This would put l on that arc, contradicting J₀·l > 0. Therefore
the remaining azimuth interval from l to g has length
0 ≤ φ < 180°, and (l × g)·dₐ ≥ 0.

### Size of the gap

Under this last inequality `angles` gives

    Y > 0,      t < .703,      cos φ > .82,
    30° < |polar(l) − polar(g)| < 60°.                              (7)

For the arithmetic put D = |dₐ|², L₀ = l·dₐ, G₀ = g·dₐ,
T₀ = D(l·g)−L₀G₀ and z = (l × g)·dₐ. The checked inequalities
are

    .69 T₀ > z √D,
    .865 D > L₀G₀,
    L₀² + G₀² − 1.73 L₀G₀ > .251775 D.

The first makes T₀ positive and tan φ < .69. The latter two
give L₀G₀ + √((D−L₀²)(D−G₀²)) < .865 D by squaring. Thus the
cosine of the polar difference is less than .865 < √3/2.
The upper bound on that difference follows from (6).

In particular h′ is nonpolar and h′ → l has strictly positive
azimuthal advance even in the limit, since t < z₀/y. The middle
edge b′ → h′ is also strict if t > 0. For t = 0 the axis lies
strictly between b′ and h′ on their short arc because
0 < Y < √3. The limiting advance there is 180°. The actual
directions at a fixed azimuth strictly inside that half turn
can only tend to the positive pole. At the endpoint azimuths,
possible limiting directions are on the subarc from the respective
endpoint to that pole, including both ends. This follows by
taking limits of the old edge parameter, since each half of
the limiting edge away from the pole projects to just its own
endpoint azimuth. At an adjoining strict edge the only additional
reading at that azimuth is the endpoint itself. Where all relevant edges are strict the reading is unique,
including at a shared endpoint. Thus in every case the possible
readings either coincide or lie on a single meridian segment
contained in the old path. By the bracket argument every nonpolar
limiting link direction with azimuth interior to the old advance
**must itself lie on the old path**.

## 4. Closing the link

The remaining path from l to g has four steps O,R,T,J,G in the
labels of the patch. First reduce sign changes. By the local
one-corner rule as used in [order §2](order.md#2-a-putative-reversal),
changes come in adjacent pairs with the middle triangle folded
back on its two neighbors. This includes the local triple case
of [triples §2](../../triples.md#2-what-can-happen-at-a-triple).
The old three consecutive faces are positive. Each negative step
therefore retraces its neighbors and is isolated. Erase it and
one adjoining new step, which together go out and back.
If there are two isolated negative steps among the four they
can be paired off with distinct new neighbors, forcing l = g,
excluded by (6). Thus we have a limiting path of two or four
steps from l to g. Each is still a limiting arc of the original
link and has nonnegative oriented normal product with dₐ by
the corner estimate. A nonmeridional arc advances strictly in
azimuth.

**No traversal of the old end arcs.** Suppose the reduced path
visits the interior of g → b′. In the open interval of azimuths
of that arc it must follow the old arc, by §3. It cannot stop,
turn around or leave in that interval. Indeed the arc is strict,
and a nonconstant subarc retracing it would have negative
normal product. Nor can it jump to a pole there, since the old
arc stays away from the poles. Thus it traverses the entire arc
in the old direction. At b′ the path must turn. A straight
continuation enters the next azimuth interval and cannot lie
on b′ → h′, whose great circle is different because (J₀)ₓ < 0.
In the pole case the next open interval has no allowed nonpolar
direction at all. Since b′ differs from both path endpoints it
must be a step vertex. Exactly 60° earlier the path was at g,
also a step vertex. At least two steps were needed to get from
l to g by (6). After the step g to b′, a single remaining step
back to g would have negative normal product. This is impossible
in four steps or fewer.

The same reasoning rules out the interior of h′ → l. At h′
there must be a turn from the preceding edge, since the great
circles of b′ → h′ and h′ → l differ (z₀ > 0), or the preceding
open interval is unavailable in the pole case. Now h′ and l
are step vertices. A single step from l to h′ would reverse
the strict arc, and after returning to l at least two steps are
needed to reach g.

**The middle edge.** If it is strict, the only possible nonpolar
directions in the open old azimuth interval now lie on the
closed arc b′ → h′. This compact arc is disjoint from the closed
remaining azimuth interval, even with its poles included. A
continuous path starting at l cannot visit it. If t = 0, a visit
outside the closed remaining interval is possible only on one
of the two meridians from the positive pole to b′ or h′. Such
an excursion must enter and leave via the pole. It must start
at a step vertex there. Otherwise the same great circle on
the other side of the pole uses the opposite azimuth, also
outside the remaining interval, extending the excursion.
But either way from the pole the allowed meridian ends strictly
before 60°, since the pole is interior to the old 60° step.
No first step of the excursion is possible.

**Polar changes.** Consequently all nonpolar directions of the
reduced path are in the closed interval of length φ. For a step
with either end at a pole the absolute polar change is exactly
60°. Otherwise write θ,ψ for its two polar angles and δ for
the difference of its azimuths in this interval. Then

    cos(θ−ψ) = 1/2 + sin θ sin ψ (1−cos δ) < .68.

Each absolute polar change is therefore greater than 45° and
at most 60°. With equal numbers of rises and falls their sum
in absolute value after cancellation is less than 30°. With
unequal numbers it exceeds 60° (even three rises and one fall
give more than 75°). Both contradict (7). This proves the count.

## 5. Every deletion at A, even with three more faces at D

Use the full rectangle .83 ≤ w ≤ .87, −.4 ≤ r ≤ −.365.
We give a single auxiliary construction that includes all sixteen
one-deletion choices at A and D by restriction. Start with
[the motion of Base](series.md#4-a-geometric-sequence-of-embedded-copies)
in the signed parameter s, using the rates in series.py.
Include the two separate three-step paths at D from
[fan §2](fan.md#2-two-paths-that-stop-short-of-closing). At A
add the following two paths, again using primes for separate
occurrences and lower case in the checker.

    From AO     AOR    ART    ATJ
    From AG     AJ′G   AT′J′  AR′T′

As in fan, rotate each current source point around the indicated
directed unit edge. Write v for derivatives at s = 0. The normals
here are evaluated at the limit.

| Tip | Source | Axis | Angle | Velocity |
| --- | --- | --- | --- | --- |
| R | U | AO | −s/10 | v_U + N₀/10 |
| T | O | AR | s/10 | v_O + N₀/10 |
| J | R | AT | −s/10 | v_U + N₀/5 |
| J′ | B | AG | s/10 | v_B + J₀/10 |
| T′ | G | AJ′ | −s/10 | v_G + J₀/10 |
| R′ | J′ | AT′ | s/10 | v_B + J₀/5 |

The source already completes a unit equilateral triangle with
the axis, so this preserves the bars. At zero each tip has the
position of its source, and changes of the axis contribute zero
to the derivative of the identity rotation. For instance
(o−a) × (−a) = −N₀ and (G−a) × (b−a) = J₀.

To omit face number i at A, indexed from zero, retain i steps
from AO and 3−i steps from AG. The same rule applies independently
at D. Dropping primes in a selection retains one occurrence of
every required tip. The auxiliary 28 faces are only a device for
verifying the comparisons simultaneously. Each selected disk
has 22 faces. All 378 pairs within a copy and all 784 ordered
pairs against the limit pass on 1023 terminal cells, using
the same separating directions test as in fan §4. Thus for
small positive t the copies at s = −t are embedded, with
distance at least a₀ t to any copy at s = −t′ for 0 < t′ ≤ q₀ t,
where a₀ > 0 and 0 < q₀ < 1 are uniform. Geometric spacing
gives the logarithm, and the full disk construction of order
gives the quadratic term. Taking the larger bound proves the
first row of §1.

## 6. Replay and scope

Run with Python 3.10 or later and assertions enabled.

    python3 -BS pole.py

The checker uses the outward integers and centered forms of
[series §5](series.md#5-replay-and-arithmetic). It encloses the
reference parameters using `eight_open.old`. The contact test
clips the feasible common-tip radicand as in rim §3. The linear
tests use independent centered variables for u,r,w. To test the
angles, the second and third slots instead represent Y,t. The
old c,o are first enclosed by independent error intervals with
no linear slots. Bisection covers closed intervals, and failed
bounds at the depth limit terminate the replay with an error.
The six-column systems use elimination with interval pivots
excluding zero and strictly positive solutions. Pivot selection
alone uses centers. No numerical optimizer is needed.

The earlier inputs have their own replays, including
`fourchain.py`, `dial.py`, `neighbor.py`, `rim.py`, `shrink.py`,
`series.py`, `order.py`, `fifth.py` and `fan.py`.

This is a count for local disks. The long block is used in §2,
so the conclusion does not assert a quadratic gap bound for
every pair. At the same r values and sufficiently smaller w,
[fan](fan.md) gives the logarithmic term even with A complete.
Locating the transition between those ranges remains open.
