# Three consecutive corners with quiet flanks

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · either quiet flank suffices, G57 and G59 fail](oneflank.md) ·
[Previous four-corner theorem](four.md) · [Interval check](four.cpp) ·
[Count](flanks.py) · [Explorer](https://proofs.mino.mobi/seven/explore/returns#spread)

## Statement

Use the same ordinary seven-stars and binary comparison at D = 0
as in [four §1](four.md#1-five-steps-with-two-free-ends).
In cyclic order around O write U₀,…,U₆. Assume U₁,U₂,U₃ are
active, with their exterior neighbors inactive. On the U₀ side
require the three consecutive exterior neighbors nearest U₁
to be inactive. Similarly at U₄ require the three nearest U₃
to be inactive. These flanks include the exterior vertices
already shared with the ends of the triple.

**This is impossible.** The union of the required inactive
sets has fourteen sites. The proof needs no condition on the
fourth exterior neighbor at either flank.

In the nine-step case of [four §5](four.md#5-a-demand-that-can-travel-through-many-blocks)
this gives **at least 36 further active sites in every block**
through ring eleven, including a block whose successor can help
it. The sixteen repeat candidates that appeared at 37 all
fail. The infinite embedding question remains open.

## 1. Three corners leave just one branch

Use the notation and velocity equations of [four §§1–2](four.md).
There are four steps, i = 0,…,3, with x₄ = u₄−X₃.
Each of U₁,U₂,U₃ needs three active neighbors, so O,U₀,U₄
are active too. In the cofactor test normalize at O,U₀,…,U₄.
Keep the four center rows for the faces from u₀ through u₄.
At U₀ keep only the first two rows and at U₄ the last two,
so the closing rays u₅ and u₆ are never used. For each
interior corner use all four rows. The direct edge test uses
the two adjacent pairs among U₁,U₂,U₃.

The second part of [the interval replay](four.cpp) excludes
seven of the eight sign lists by these tests. For the remaining
list ++++ it excludes 0.26 ≤ |z| ≤ 0.5. The combined run
uses 3,789 splits, maximum depth 10. Of 3,812 leaves, 2,102
use the edge test and 1,710 use cofactors.

## 2. A circle and two crossing chords

Consider ++++ for |z| ≤ 0.26. At an interior corner put
u = uⱼ, x = xⱼ, t = x·u and w = x×u. Set
F(t) = √((1/2−t)/(1+t)). Forward and backward steps give

    uⱼ₊₁−u = (( x−u)/2 + F( t) w)/(1−t),
    uⱼ₋₁−u = ((−x−u)/2 + F(−t) w)/(1+t).

The two terms in the plane of x,u have zero product with
each other. Since |w|² = 1−t²,

    uⱼ₋₁·uⱼ₊₁ = (uⱼ₋₁−u)·(uⱼ₊₁−u)
                = F(t) F(−t) = √((1/4−z²)/(1−z²)) = d.

Every consecutive triple of rays has the same Gram matrix.
Its determinant is (1−d)(1/2+d) > 0. The orientation of each
triple is constant on the interval by continuity. At z = 0
the five rays read A,B,C,A,B as in [four §3](four.md#3-why-winding-matters),
so the orientations agree. There is consequently a single
proper rotation sending each ray to the next. Indeed the
rotations sending one ordered triple to the next agree on
two independent vectors.

The tips lie on a circle perpendicular to the rotation axis
in a plane missing the origin, by independence of the triples.
Their successive differences are unit vectors in that plane
with product −d. Thus the unsigned step angle φ satisfies
cos φ = −d. If z ≠ 0 then 90° < φ < 120°. In the direction
of rotation,

    0 < 4φ − 360° < φ < 3φ < 360°.

The endpoints of chords 01 and 34 interleave, so those chords
cross in their interiors. Radial projection of the plane to
the sphere carries them to the short arcs in the link. The
crossing is transverse, hence persists in nearby stars. This
contradicts embeddedness.

## 3. The exact return

At z = 0 the arc AB occurs twice in the same direction.
There must be a return along an open part of that arc in
the opposite direction. To see this, take a short transverse
segment through an interior point avoiding all vertices and
all noncoincident crossings. If there is no reverse overlap,
the segment meets at least two forward strands and no others.
This persists under sufficiently small perturbations. It is
impossible for a simple oriented loop on a sphere, since
successive transverse intersections along the segment must
alternate in sign.

The only remaining arcs are B to u₅, u₅ to u₆ and u₆ to A.
A reverse overlap on the first or last gives u₅ = A or
u₆ = B by the 60° lengths. A middle overlap requires u₅
and u₆ both on the great circle of A,B. Their distances to
B and A respectively are 60°, so unless the same conclusion
holds their angles measured from A toward B would be 120°
and −60°. They cannot be adjacent. By reversing the link order
and the signed displacements together, and reflecting to
restore the branch convention if necessary, take u₆ = B.

In coordinates A = (0,1,0), B = (1/2,1/2,1/√2) and
x₀ = (1,0,0). At U₀ the faces on either side of the ray to O
have opposite normals because u₁ = u₆ = B. Its signed unit
direction must lie in the plane of A,B. It is perpendicular
to x₀, so it is ±A. The face sign on x₀ × (B−A) forces −A.

The two quiet rays preceding x₀ turn by positive 60° twice
about −A to reach x₀. The earlier one is therefore

    y = −x₀/2 + (√3/2) A×x₀.

Only one ray lies between B−A and y at U₀. It must have
product 1/2 with each, so |B−A+y| ≥ 1. But

    (B−A)·y = −1/4 − √(3/8) < −1/2,

a contradiction. This is the only place the extra quiet
neighbors on the flanks were used.

## 4. Two independent obstructions per block

Use the [short support S](four.md#5-a-demand-that-can-travel-through-many-blocks).
At centers 15 and 30 on ring two, use the following two copies
of the rule. The numbers in the last two columns give the
entire exterior requirement, including the flanks.

| Center | Active triple on 3 | Quiet on 3 | Quiet on 4 |
| ---: | --- | --- | --- |
| 15 | 39–41 | 36–38, 42–44 | 102–109 |
| 30 | 78–80 | 75–77, 81–83 | 204–211 |
| 18 | 47–49 | 44–46, 50–52 | 123–130 |
| 33 | 86–88 | 83–85, 89–91 | 225–232 |

The first two rows have disjoint quiet sets entirely inside
the block. S needs two additions, so a block costing at most
33 through ring ten is impossible. Both 34-site subsets of
the entry case in four §5 have the same two obstructions.
Thus an entry costs at least 36 even if there is another
entry in the next block.

## 5. The sixteen at 37

Before imposing the flank test, extend the four-corner test
through centers on ring seven in the cyclic formula with
everything beyond ring eight inactive. The 442,152 clauses
on 23,229 sites reject a budget of 36 directly and have
exactly sixteen supports at 37. The eight lines at the top of
[flanks.py](flanks.py) each give one member of a reversal
pair. All eight use the last two rows of the table. Their
reversals use the first two. The two disjoint failures mean
that adding only one site to any of these sets cannot help.

Hence this first repeat test needs **at least 38**. This is a
bound on the specified repeating activity sets only. It does
not require motions to repeat, and no motion at 38 follows.

## 6. Four sites beyond a rim

Here is a local consequence useful for **open** boundaries.
Take the part of the collar on rings 9–11. An active site on
ring nine projecting to columns 8–50 forces **at least four**
active sites of this block on these three rings.

Suppose at most three are available. Start at that site and
take its connected component of active sites on these rings.
All neighbor tests at ring nine and ten below see the complete
neighborhood, allowing arbitrary parents on ring eight.
Indeed a path of at most three edges in rings 9–11 moves
the ring-nine first ancestor at most three lateral steps.
This follows by iterating the first-parent projection, which
sends consecutive sites to equal or consecutive sites and an
edge to equal or consecutive sites. Every ring-nine column
contains at least 2⁷ sites since each parent contributes at
least two. Even ten lateral steps from the starting column
can cross at most one column boundary. In particular all the
sites used below project into 7–51.

* A site on ring ten in this component would have all active
  neighbors in the same component, which has size at most
  three. It needs at least three neighbors besides itself.
  This excludes ring ten, hence also ring eleven in the
  component.
* A single site on ring nine has at most two parents. For a
  run of two, both sites would need two parents. Shared
  children cannot be adjacent. Thus there are exactly three
  consecutive sites, and both ends are shared children.
* Shared sites on a rim have successive spacings two or three.
  Two steps apart, they must be the extreme children of one
  parent O with three children. O itself is shared, so its
  two lateral neighbors on ring eight each have four children.
  All three children of O are active. All their children are
  quiet and the three preceding and three following sites on
  ring nine are quiet. These are exactly the exterior and
  flank requirements of §1.

The last test uses the three children in the middle of a
nine-site interval on ring nine, together with their ring-ten
children. All are within the block by the same distance
estimate. The component already uses all three available sites.
The contradiction proves the assertion.

## 7. Thirty-six without repetition

Let m now count rings 2–11. Suppose m ≤ 35. The open lower
bound through ring eight is 32 by [wheel §3](wheel.md#3-from-30-to-32-in-a-single-block).
By §6 ring nine is inactive in columns 8–50. Use the
[interior formula of four §5](four.md#5-a-demand-that-can-travel-through-many-blocks).
Add the triple rule at centers through ring five, with the
two flanks and three corners all on ring two or farther.
All three active implies at least one of the fourteen exterior
sites active. As always, leave the sides free.

On 23,229 sites the resulting 395,338 clauses reject every
budget through 34 and leave eight supports at 35. Each has a
four-corner obstruction around a ring-six center. In order
of center index these are **2076–2083**. For example at
2076 use 2077 on ring six and 5437,5436,5435 on ring seven.
The direct check uses only exterior neighbors inside the
block through ring eight.

Thus **m ≥ 36 in every block**. Counting both parity paths
as in [four §5](four.md#5-a-demand-that-can-travel-through-many-blocks),
add thirteen first-rim tips per nine on the spine. This gives
at least **49/58** of the active weight off the spine in the
nine-step case, with no periodicity of outer activity.

## 8. Replay

Use the [previous replays](four.md#7-counting-replay), then run

    g++ -std=c++17 -O3 -Wall -Wextra -Werror -ftrapv four.cpp -o /tmp/seven-four
    /tmp/seven-four
    python3 -B flanks.py cases
    python3 -B flanks.py previous
    python3 -B flanks.py interior

Use python-sat with assertions enabled. The fast cases command
checks the explicit sets. The previous command exhausts the
37-site repeats before the triple test. The interior command
checks the open count and the eight final obstructions.
All are computer-assisted results pending independent review.

### Direct repeat count with quiet flanks

Rather than pruning the explicit list, impose all the triple
rules through centers on ring seven. Start with the 403,722
clauses of [four §6](four.md#6-testing-repeats-separately)
with the four-corner rules only through centers on ring six.
Wrap site indices within each rim of the block, keeping the
first-rim bits fixed. An exterior site on ring nine is inactive
under the repeat hypothesis. The new total of 465,009 clauses
on 23,229 sites is unsatisfiable with budgets from 38 to 40.

This raises the **lower bound to 41** for repeats confined
to rings two through eight. The count allows the three-dimensional
motion to differ between occurrences. No existence at the
lower bound follows. For the budget sweep run

    python3 -B flanks.py repeat

The line rejecting 40 completes this check. Any hit in a longer
sweep still has to pass the remaining geometry checks.

### Cost of keeping a discarded pattern

For each of the sixteen 37-site supports in §5 keep all
thirty-seven bits active. Let every other bit vary freely under
the same 465,009 clauses. All sixteen tests are unsatisfiable
through a total of 48. Thus **at least twelve additions** are
necessary if no existing active site can be dropped. This
restriction on retaining an entire support is important.
It gives no bound of 49 for a rearrangement.

    python3 -B flanks.py retain

As a small check on the first two additions, one site must be
chosen from each fourteen-site list in §4. Each choice has at
most two neighbors in the 37 sites. The two lists have disjoint
neighborhoods and no edges between them, so neither choice can
supply the other's missing third active neighbor. The same
argument requires two further distinct sites even before the
larger count.

### Two examples to test in space

A further search retaining each member of the eight pairs
in the displayed reading direction produced two recurring
sets. G57 contains S02 and S07, while G59 contains S03 and S05.

| Ring | G57 | G59 |
| ---: | --- | --- |
| 2 | 13–21, 28–36, 44–45 | 13–21, 28–36, 44 |
| 3 | 47–54, 86–93, 114–117 | 47–54, 86–93, 114–116 |
| 4 | 300–307 | 299–303 |
| 5 | 793–795, 798–803 | 785–793 |
| 6 | none | 2062–2068 |

    python3 -B flanks.py expanded

The command checks the two sets against all 465,009 clauses.
It also tests pairs of active visits to the same ordinary star
on each active ring from two outward. When two successive
quiet rays occur in both visits the signed directions agree,
after the coherent ordering. The union of the two quiet sets
cannot contain five consecutive rays, by the separate-end
argument in [nine §1](nine.md#1-same-star-different-motion).
The shifts on rings 2–6 are 15,39,102,267,699. Both examples
pass. In particular G57 and G59 are candidates for a continuous
geometry test. Neither one is a verified motion. No optimality
is claimed for the two repairs.
