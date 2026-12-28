# Three pinned corners need help on both sides

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · 50/59 without outer repetition](twelve.md) ·
[The two middle spans cannot both return exactly](paired.md) ·
[Previous two-sided test](flanks.md) · [Exact algebra](flank_motion.py) ·
[Count](oneflank.py) · [Interactive patterns](https://proofs.mino.mobi/seven/explore/returns#spread)

## Result

In the binary comparison at D = 0, let U₀,…,U₆ be the cyclic
neighbors of O. A **pin** is an active Uᵢ with all four neighbors
outside this closed star inactive. Call an inactive neighbor quiet.
Suppose U₁,U₂,U₃ are pins. Use ordinary stars at O and U₀ through U₄
and ordinary neighbors of each pin. The two incident faces used at
each of U₅ and U₆ must have the usual comparison signs if active.

* **All seven neighbors of O must be active.**
* At U₀ at least one of the three exterior neighbors nearest U₁
  must be active. At U₄ at least one of the three nearest U₃ must
  be active. **Either quiet flank alone is impossible.**

The previous proof required both flanks quiet simultaneously.
Here each flank gives a separate twelve-site test. The ten sites
outside the three pins are already quiet, so each side needs help
from one of just two further sites.

For the [nine-step bits](flanks.md), this rules out G57 and G59
even if we allow arbitrary changes on one side of each blocked
triple that leave the pins and the other quiet side intact.
Keeping all sites of either old pattern in a repeat confined through
ring eight now costs **at least 81 sites** beyond the first rim.
Rearrangement matters. Confine activity through ring seven instead
and allow a complete rearrangement. The tests then have exactly
**two minimum patterns at 53**, related by reversal. Both stop on
ring three. This gives necessary conditions on binary activity.
Existence of motions for those patterns and the global embedding
question remain open.

## 1. The center direction

Use [flanks §§1–3](flanks.md) up to the choice of the returning arc.
None of the additional quiet sites on the flanks were used there.
That reduction uses the [interval proof](four.cpp) and simplicity
of the approximating links. Put O at zero. After possibly reversing
the cyclic order together with all signed displacements, and
reflecting as there, we have

    A = (0,1,0),   B = (1/2,1/2,1/√2),   C = (−1/2,1/2,1/√2),
    u₀,…,u₆ = A,B,C,A,B,u₅,B,          x₀ = (1,0,0).

Here xᵢ is the ray from Uᵢ to the vertex across UᵢUᵢ₊₁ from O,
and xᵢ₊₁ = uᵢ₊₁−uᵢ−xᵢ through i = 3. The ray at U₄ to
the last such vertex is −x₄. Reversal can exchange the flanks,
so we check both. The unit direction at U₀ is −A as in flanks §3.
Three quiet rays there already contradict the 120° span bound
proved in that section. We still have to treat U₄.

Normalize at O and U₀ through U₄ together as in [four §2](four.md).
Use g and Dⱼ for the resulting limiting velocities. The opposite
face normals on AB and BA at O place g in the plane of A,B.
The signs on BC and CA, with A·(B×C) = −1/√2, give

    g = −aA−bB,     a,b ≥ 0,     D₀ = (g·A)A.

For j = 1,…,4 put E = uⱼ−uⱼ₋₁ and solve

    Dⱼ·xⱼ = 0,     Dⱼ·uⱼ = g·uⱼ,     Dⱼ·E = Dⱼ₋₁·E.

These are the mean-edge equations. The determinant squared is
1/2 each time. In particular g cannot vanish, since then all six
normalized velocities would vanish. Direct substitution gives

    D₂·((A−C)×(−C)) = −a√2/8 ≥ 0.

Thus a = 0. Rescale by b to obtain

    g = −B,    D₀ = −A/2,    d = D₄ = (−1/4,−3/4,−1/√2).

Every edge from O has product −1 or −1/2 with g, including the
edge to U₅ since B·u₅ = 1/2. An inactive neighbor would give zero.
This proves the first assertion. The signs of these products
refer to this branch convention. Only their nonvanishing is used
to infer activity.

## 2. Constraining the last ray

Write r = √3/2, e = (A−B/2)/r and f = B×e. In the orthonormal
frame B,e,f put

    l = u₅−B = −B/2 + r(c e + s f),      c²+s² = 1.

At U₄ the rays l,−B occur in this order. Therefore

    (l×(−B))·d / r = (−c+√2 s)/√24 ≥ 0.

**We claim s ≤ 0.** Suppose s > 0. U₅ and U₆ were omitted from
the normalization, so we first justify using their velocities at
this scale. If the normalized speeds at U₅ were unbounded, take
a subsequence tending to infinity. Its own limiting unit direction
would be perpendicular to both rays toward O and U₄ by the
mean-edge rule. The identical rays to U₄ and U₆ flank the ray
to O, so the opposite face normals require the same direction
to lie in their plane. This is impossible. Thus U₅ has bounded
speed on our scale. The three rays from U₆ to O,U₀,U₅ are
independent when s > 0, so U₆ has bounded speed as well by the
same edge argument. Take limits.

Write T for the resulting velocity of U₆. The edges to O and
U₀ give T·B = −1 and T·A = −5/4. Both edges from U₄ and U₆
to U₅ have direction l, hence (T−d)·l = 0. Solving gives

    T = −B − r e + (−1/√24 + c/(√3 s)) f,
    s ((−B)×l)·T / r = −r s² + cs/√24 − c²/√3 < 0.

Indeed r ≥ 1/√3 and |cs| ≤ 1/2. This violates the face sign
at U₆. We have made no division by s on the remaining branch.
In particular the coplanar endpoint s = 0 is still included.
The two inequalities now give

    −1 ≤ c ≤ −√(2/3),      −1/√3 ≤ s ≤ 0.

## 3. The other quiet flank

Assume the three exterior rays nearest U₃ at U₄ all go to
inactive sites. Starting at X = −x₄, two positive turns of 60°
about h = d/|d| give Z = −X/2 + r h×X. There is exactly one
ray K between Z and l. In the orthonormal frame Z,h×Z,h write
l = (z,p,t). Substitution gives

    z = −√3/12 − (√3/3+1/4)c + (√2/4−√6/6)s,
    p = 1/12 + (1/3−√3/4)c + (√2/6+√6/4)s,
    t = √2/3 − (√2/6)c − s/6.

Thus z > 0.52, p < 0.19 and t > 0.65, using just c < −0.81
and s ≤ 0 with c ≥ −1. The [exact check](flank_motion.py)
verifies all substitutions and rational bounds on the coefficients.

Since K·Z = 1/2 write K = (1/2,k,m). The two face signs give

    k ≥ 0,     p/2 − kz ≥ 0.

Thus 0 ≤ p < 0.19, k < 0.19 and |m| = √(3/4−k²) > 0.84.
But K·l = z/2 + kp + mt must equal 1/2. For m positive this
is greater than 0.26 + 0.84 × 0.65. For m negative it is less
than 0.5 + 0.19² − 0.84 × 0.65. Both cases are impossible.
This proves the second assertion, with no assumption on K.

## 4. What happens at the first rim

Use the [lone line](one_line.md) and V = 111111111,
E = 110111101, W = 110110110. The ordinary stars include
the first rim. At an E or W center with all three pins on
ring two, a spine vertex can occur in the two remaining slots.
Only faces incident to the center are used at these slots.
They belong to the outer fan, where [ends §1](ends.md) gives
the comparison signs. An exterior neighbor on the spine is
always active. No clause supposes that such a site is quiet.

The earlier search skipped triples when a flank lay on the
first rim. Both G57 and G59 have the following two failures.
Within a column each bare index is on the indicated ring.
The two lists of fourteen include both quiet flanks.

| Center on 2 | U₀ to U₄ in order | Quiet on 1 | Quiet on 2 | Quiet on 3 | Quiet on 4 |
| --- | --- | --- | --- | --- | --- |
| 20 | E₈, 2·21, 3·54, 3·53, 3·52 | W₈ | 22–23 | 55–57 | 136–143 |
| 35 | E₅, 2·36, 3·93, 3·92, 3·91 | W₅ | 37–38 | 94–96 | 238–245 |

Even the older geometric lemma suffices here. For example the
fourth exterior neighbor at E₈ lies on the spine. The proof only
uses that last ray as a unit ray between two others. Adding
130–136 and 232–238 on ring four fixes one side of each entry.
It leaves the first-rim sides quiet, and introduces new failures
at 50 and 89 on ring three. At 50 use the three children 130–132
and the three quiet children of 133 on ring five.

## 5. Counting repeats

Repeat only the activity bits over 45 ring-two columns.
Use the [previous numbering and projection](placement.md).
No periodic speeds or directions are required. Start from
465,009 clauses of [flanks.py](flanks.py) on 23,229 sites.
Add the nineteen missing two-sided checks with first-rim flanks.
Add the new twelve-site tests through ring-seven centers, giving
587,816 clauses. Each clause says that the three active pins'
positions require at least one active member of the exterior
list. Beyond ring eight all sites are inactive in this test.
With the sites of G57 forced active the formula rejects budgets
through 80, as it does with G59 forced. This needs at least
24 and 22 additions respectively. It says nothing about a
pattern allowed to drop sites.

Now add the one-sided tests at first-rim centers and both
remaining-neighbor tests through centers on ring five.
The latter have the ten exterior sites and one more ray as
alternatives. This gives 604,542 clauses. Set every variable
beyond ring seven false. After substitution there are 301,908
clauses on 8,856 sites. Cutting back to ring six gives 134,994
clauses on 3,366 sites. In each test budgets through 52 fail.
Exhausting 53 gives the following two supports, related by the reversal
i ↦ 3−i modulo 45 on ring two and i ↦ 10−i modulo 117 on
ring three. Rings four through seven are empty.

| Pattern | Ring two | Ring three |
| --- | --- | --- |
| H53 | 13–30, 33–45 | 65–75, 104–114 |
| H53R | 7–15, 18–35, 48–51 | 19–23, 52–62, 130–135 |

In H53 the two runs of eleven have shared children at offsets
0,2,5,8,10. They lie over parents 25–28 and 40–43 respectively,
with additional parents at the two ends. The shape repeats after
39 positions on ring three and 15 on ring two. The runs can
have different velocities. At either end a gap of three instead
of two to the next shared child would put the endpoint and two
private children around one parent, with the next shared child's
three children quiet. Section 3 excludes that configuration.
This makes the **2,3,3,2** sequence a natural next motion test.

## Replay

First use [the prior checks](flanks.md#8-replay), including
the interval replay. Then in this directory run

    python3 -B flank_motion.py
    python3 -B oneflank.py witnesses
    python3 -B oneflank.py six
    python3 -B oneflank.py seven
    python3 -B oneflank.py retain

With activity allowed through ring eight the 587,816 clauses
already reject a budget of 41, raising the earlier bound to **42**.
The full 604,542 clauses reject 42 through 45. This gives **at least 46**
through ring eight. The replays in order are

    python3 -B oneflank.py floor
    python3 -B oneflank.py eight

To continue through 53 or the first earlier hit, run
`python3 -B oneflank.py scan`. The eight-ring count above
claims only the completed exclusions through 45.

The algebra uses SymPy. The counts use python-sat with assertions
enabled. The solver is trusted for the unsatisfiable bounds. The
witnesses command checks the two former patterns and their
seven-site additions directly.
