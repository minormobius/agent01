# A common table of three-ray bounds for the ordinary star

29 December 2026 · [Initial grid](star_start.md) · [Proof driver](star_strip.py) ·
[Integer calculation](star_strip.cpp) · [Ordinary prices](star.md#1-exact-rule-and-domain)

For the representatives in the [plan](star_strip.plan), the sum
of the seven weighted payments exceeds 4.764940. Hence
**B > .0010079**. The inputs are entire quarter-height boxes.
No historical numerical exclusion enters this proof.

    python3 -BS star_strip.py

Use `--slices 8` to replay the coarser group alone. The plan
specifies only a method code and grid indices. The lower bounds,
eliminations and final count of surviving states are recomputed.
Sections 1–6 describe the two uniform tables. The [sector proof](star_sector.md)
uses the same recurrence with nonuniform slices, a new speed
bound and a way to combine the two kinds of table.
Section 7 adds the weighted face formula and a third table.

## 1. What gets shared

Divide each quarter interval into N equal closed slices. A state on
a face records both endpoint slices and one of eight projection
intervals. There are 8N² states per face of a given box. Adjacent
states must use the same slice for the common ray. A point at a cut
may choose either interval, consistently at both occurrences.

The transition cost at ray j uses three height slices, for i, j and k
in cyclic order, and two projection intervals. Nothing else about
the seven heights is needed. Compute the transition once and reuse
it for every occurrence of the same data in any input. Keep a
separate table for each longitude multiplier.

Give each slice its sign σ according to its interior, also at a zero
endpoint. Its rank is its distance in slices from zero. **Assign the
face longitude to the endpoint of higher rank**, breaking ties in
favour of the first endpoint in cyclic order. Store the projection
at the other endpoint, multiplied by that endpoint's sign. Its
seven finite cuts are

    −1.5, −.52, −.13, 0, .13, .52, 1.5.

The first and last cells extend to infinity. This convention puts
the projection grid on the less steep ray and the longitude on
the ray where it most helps determine the fold.

For ray j, normalize all three heights and projections by σⱼ.
This is the simultaneous sign symmetry of [the grid](star_start.md).
In this convention D = −θ, where θ is the normalized fold. At
tⱼ=0 a positive speed gives a=w=0, so the original price does
not depend on the sign. At rest the price is zero. Changing the
sign convention at the cut loses no case.

For an unassigned face use the stored projection directly. For an
assigned face first convert the other projection to the normalized
sign, then subtract it from the normalized face sum (tⱼ+tₖ)/√3.
This gives the two projections X,Y at j in the notation of
[the chain proof](star_chain.md#2-one-velocity-coordinate-per-face).

## 2. Charging the longitude without losing the fold

Let S be the sum of the longitudes assigned to j. We enclose three
quantities jointly, D, S and D+S. For one neighbouring ray use
x=σⱼtⱼ, y=σⱼtₖ and the inclination T and longitude φ of
[the height calculation](star_chain.md#1-height-geometry).
Trim y by the admissible projection interval of x and then x by
that of y. Use the exact quadratic to reject illegal pairs.

Each neighbour contributes −T to D. If assigned, it contributes
φ to S and φ−T to D+S. Otherwise it contributes zero to S and
−T to D+S. In the assigned case the identity

    φ−T = π/2 + e(x,y)

is particularly useful near the pole. Use the interval for e
whenever the denominator test succeeds, intersecting with the
direct ranges. This includes a longitude assigned at the pole.
After adding the two contributions intersect D with [−π,π]
and with the interval for D+S minus that for S. Intersect S
with the interval for D+S minus that for D.

A strictly positive X+Y implies θ≥0, a strictly negative sum
implies θ≤0. Intersect D with the resulting half interval.
Apply the [projection and speed tests](star_chain.md#2-one-velocity-coordinate-per-face)
of the refined chain, with this fold interval and the whole
central height slice. This includes the sum and difference bounds
of [§7](star_chain.md#7-longitude-cuts-and-recovering-heights-from-folds).
The large-projection shortcut is never needed. The least magnitude
on each projection interval is at most 1.5 plus a face sum of
magnitude less than 1.16, well below the switch at 500.

## 3. Three points suffice for a multiplier

For each central height slice precompute the [speed range minima](star_chain.md#3-a-price-table-with-a-proof-of-its-interpolation-errors)
at 65 equally spaced D knots from −3.142 to +3.142. This is within
the interval used by [the rational derivative check](star_bounds.py).
Use one set of permissible speed bins for the whole transition.
At a query D, interpolate the two neighbouring lower bounds for
that same set. To justify this, fix any permitted height, speed
and weight. Its price as a function of D is affine. At each knot
the price dominates the tabulated minimum, so it also dominates
their chord. This argument neither assumes joint attainability of
the separate minima nor requires feasibility at the knots.

Write [s,t] and [u,v] for the enclosures of S and D+S. The
transition at multiplier μ needs a lower bound on 4F+μS.
For μ≥0 substitute max(s,u−D) for S. For μ<0 substitute
min(t,v−D). Either replacement only decreases the expression.
For the fixed price just considered this gives two affine pieces
meeting at u−s or v−t respectively. Test the two endpoints of
the D interval and the meeting point clipped into that interval.
At each of these three points use the interpolated lower bound.
The minimum of these three results works for every permitted price.
This step keeps the dependence between the high ray's price and
the longitude even when D ranges over a large interval.

Round prices and the required side of S outward to millionths,
then floor the result for 4F+μS in units of 64 millionths. Since
each face is assigned exactly once, a witness with ΣF≤4.764940
would give a closed walk with cost at most

    floor((4·4764940 + μ·2π·10⁶) / 64).

In computing that limit round 2π upward for μ≥0 and downward
otherwise, before the floor. The multiplier can change between
passes because every witness satisfies every one of these tests.

## 4. Removing states

Fix μ. Use only the states still present. First start at layer
zero with cost zero at every state and take seven minimum-cost
steps forward. Let r be the resulting costs back at layer zero.
A witness would itself supply a finite path to its starting state,
so a missing r cannot affect it.

Now start with costs r and run once around again. At a prospective
starting state b the final minimum minus r(b) is at most the
cost of every closed walk starting there. Discard b if this fails
the limit. To test the intermediate states, start backwards at
the remaining endpoints with costs −r. At each state add the
forward and backward minima. For a witness through that state
the two minima are at most the costs of its prefix and suffix,
with opposite potentials at its common endpoint. These potentials
cancel. Thus the state cannot be discarded if the witness exists.
Backward propagation may ignore states already removed by this
argument. The first lap chooses potentials only.

Run the multipliers 0, 4, 8, 16, 2, 6, 12, 24, −2, with a
second pass through the list if needed. Early stopping with live
states gives no certificate. An empty layer proves the assertion.

The code uses negative central slices as the stored representatives
under simultaneous negation. Within a quarter the subindex increases
on the negative side and decreases on the positive side. Thus
negation maps quarter q to 7−q without changing its subindex or
normalized projection cell. These conventions are common to both
steps using a given face.

Each nonempty arc is checked to have absolute cost below 10⁷.
Forward paths have at most 14 terms and backward paths at most
seven plus a seven-term potential. The sentinel 2²⁹ is distinguished
by a cut at 2²⁸. A missing arc, even after subtracting 14·10⁷,
cannot cross that cut. Two sentinels fit in a signed 32-bit sum.
The interpolation numerator is bounded by 14·10⁶ times the knot
spacing in trillionths, below 1.38·10¹⁸. The driver also enables
signed overflow checks.

## 5. Controls

Each resolution checks the [56 explicit motions](star_chain.md#75-tests-with-known-motions)
in four choices of incident quarter boxes. The choices take the
upper intervals, the lower intervals, and the two alternating
patterns, clipping at the outer ends. Each control uses an upper
bound on the motion's actual payment sum. All 224 tests must
retain states. These controls can catch lost endpoints or sign
errors. The proof of coverage is the preceding argument.

## 6. Pass only the surviving heights to the general checker

An incomplete state calculation still gives a rigorous reduction.
If a witness exists, the state just before ray h carries its
height slice at h in the **second** subindex. For each h retain
the mask of all such second subindices among the live states.
Every witness has a bit set for its slice on every ray. At a cut
this assertion needs only one consistent choice. The pruning
argument actually preserves each such choice.

Convert a bit k at quarter q to the index k for q<4 and
N−1−k otherwise. Take the least and greatest resulting indices
l and r. The remaining height is contained in

    [(q−4)/4+l/(4N), (q−4)/4+(r+1)/(4N)].

All endpoints are exact in trillionths. Use the product of these
seven intervals. It can include gaps, impossible combinations and
all velocities afresh. A successful independent [chain proof](star_chain.md)
on that whole product completes the original box. It has the same
threshold 4.764940. Nothing is inferred from failure to close
the product within budget.

The first number on a plan line selects the method. For all methods
with a further chain use N=16 and switch 500. Codes 17–19 use
mode 2. Codes 20–21 use [the general weighted face formula](star_charge.md)
of mode 4. Code 22 uses [the smaller speed mesh](star_curve.md)
of mode 5. Adding eight to a chain code selects the same budget
after [intersecting the two masks](star_sector.md).

| Code | Slices | Further chain visits allowed per box | Cells | Passes per node |
|---:|---:|---:|---:|---:|
| 8 | 8 | none | | |
| 16 | 16 | none | | |
| 17 | 16 | 35 | 32 | 10 |
| 18 | 16 | 350 | 40 | 14 |
| 19 | 16 | 3,600 | 56 | 15 |
| 20 | 16 | 350 | 40 | 14 |
| 21 | 16 | 3,600 | 56 | 15 |
| 22 | 16 | 3,600 | 56 | 15 |

The driver reconstructs all masks before replaying these proofs.
Use `--slices 16` to replay the finer group, including these
additional checks. The finer table uses about 2.4 GB of memory.
See the [initial grid page](star_start.md) for current counts and
the overlap with the direct chain checks.

## 7. A third table using both ends of each face

Use the same [sector slices and projection cells](star_sector.md),
including the split of the D interval and the bounds on speed.
Assign each height slice a signed coefficient a by the [mode 4
rule](star_charge.md#4-from-faces-to-payments) with m=16.
Choose the coefficient from the full slice **before** trimming
by either incident face. This makes the coefficients agree in
the two transitions using the same ray. Reversal of all height
signs reverses all coefficients too. The two slices touching zero
can choose their own signs as in §1.

On each incident face use the [face theorem](star_charge.md#2-face-theorem)
to enclose L=16φ−aT−bU. The two transitions may use different
enclosures of the same L. Write L₋,L₊ for its actual values on
the two faces at ray j. For this table change the quantity
assigned to the ray to

    Sⱼ = (L₋ + L₊ − 2 |aⱼ| Dⱼ) / 32.

Indeed the two half payments on each face add to L/16, and

    Σ L = 16 Σ φ − Σ aⱼ θⱼ = 16·2π + Σ |aⱼ| Dⱼ.

Hence Σ Sⱼ = 2π, exactly as required for the [closed walk test](star_strip.md).
This identity holds even at a pole with an assigned longitude.
The earlier bounds on the fold interval from §2 still hold.
Those use the original assignment only as an intermediate
geometric constraint.

The six passes use μ in the order 4,3,5,2,6,8, repeated at
most twice. The target for one transition is 4F+μSⱼ. Because
each μ is positive we can take the lower endpoint of both L
intervals, leaving an affine correction in D. Fixing height,
speed and weight gives an affine F as well. The speed bins
enclose a common range for the whole fold piece, so the two
endpoint price estimates in §3 suffice. Evaluate the entire
expression at each endpoint before taking the smaller result.
For Sⱼ round down from trillionths by dividing the numerator
by 32·10⁶, then combine in millionths and floor after division
by 64. The table checks the absolute integer result below 10⁶,
within the bound used in §4.

Code 32 proves a full starting box if this table exhausts the
states. Otherwise use the uniform 16-slice table, the first
sector table and this weighted sector table together. For each
coordinate intersect all three closed unions **before** taking
a hull. This keeps singleton intersections even between adjacent
slices with different indices. Empty intersections suffice on
their own. For a nonempty product the codes below require the
whole product to pass the weighted chain with switch 500.

| Code | Visits per box | Cells | Passes per node | Mode |
|---:|---:|---:|---:|---:|
| 33 | 35 | 32 | 10 | 4 |
| 34 | 350 | 40 | 14 | 4 |
| 35 | 3,600 | 56 | 15 | 4 |
| 36 | 3,600 | 56 | 15 | 5 |

Replay the two groups and check the closed interval logic with

    python3 -BS star_strip.py --charge
    python3 -BS star_strip.py --triple
    python3 -BS star_masks.py

The last command checks 8,192 single-bit combinations against
enumeration of all points in units of 1/256, then 8,192 more
examples with mixed masks. Every endpoint is on this grid.
Among the single-bit tests 7,872 have empty intersection, 144
retain exactly one point and 176 give a wider hull.

## 8. Exact heights at a forced unit difference

Suppose the lower height at ray i minus the upper height at
the adjacent ray j is exactly 1. The two rays are unit vectors
with dot product 1/2, so |bᵢ−bⱼ|=1. Therefore

    1 ≤ tᵢ−tⱼ = U·(bᵢ−bⱼ) ≤ 1.

Equality of these unit vectors gives U=bᵢ−bⱼ. Taking the dot
product with the rays forces **tᵢ=1/2 and tⱼ=−1/2**. This
applies directly on a closed box, even if the only admissible
points lie on the boundary.

For codes 23, 31 and 37 the [driver](star_strip.py) tests both
orders at all seven edges after the corresponding one, two or
three table reductions. When the exact integer difference is
10¹² and both forced values belong to the intervals, replace the
two intervals by the singletons. Otherwise keep the original
bounds. In all cases run mode 5 on the resulting box with up to
45,000 visits, 64 cells per layer, 16 passes and switch 500.
A larger budget and the exact heights are used together here.

For example, in representative 20962 the surviving intervals at
rays 2 and 3 are [1/2,65/128] and [−65/128,−1/2]. In 19841
the same pair occurs in reverse order at rays 3 and 4. Both
were still open after 3,600 visits. Code 31 proves them in
6,845 and 4,608 visits respectively. The earlier enclosures
are regenerated by the two tables on replay.

The [mask controls](star_masks.py) test all seven edges in both
orientations for the six codes using mode 5. Lowering one endpoint
by 10⁻¹² or 10⁻⁷ checks that a near equality leaves the box intact.

## 9. Fold cuts on the remaining products

Use [mode 8](star_chain.md#77-two-prices-inside-a-transition) on
the original closed product after the indicated table intersections.
All three groups use switch 500. The two columns specify the codes in
the [replay plan](star_strip.plan).

| Surviving masks | 350 visits, 40 cells, 14 passes | 3,600 visits, 56 cells, 15 passes |
|---|---:|---:|
| Uniform 16 | 40 | 41 |
| Uniform 16 and sector | 48 | 49 |
| Uniform 16, sector and weighted sector | 56 | 57 |

The same height product can require a different number of visits
with different projection budgets. For example, representative
22311 reached depth 129 with the smaller setting. The larger
setting closed it in 432 visits at depth 94.

## 10. Separate exact poles

Codes 42, 50 and 58 take the one-, two- and three-table products
of §9 respectively and use [mode 9](star_chain.md#78-a-closed-bound-on-the-nonpolar-part-of-a-box)
with 3,600 visits, 56 cells, 15 passes and switch 500.

For representative 22357 the 45,000-visit test stopped at the
depth limit after 801 visits. The pole decomposition of the same
product proved it in 446 visits at depth 19. Regenerating both
tables reproduces the product and proof.

## 11. Sharp speeds after height cuts

Codes 43, 51 and 59 take the products of §10, apply the exact
height rule in §8, then use the [sector speed bounds](star_cone.md)
of mode 10 with 185,000 visits, 64 cells and 16 passes.
These bounds work directly on the half-lines. The switch
argument 500 is retained for the common command interface.

Representative 22322 previously reached depth 129 after
9,561 visits in mode 5. Code 43 proves it in 6,627 visits
at depth 34. The [mask tests](star_masks.py) check 504 exact
and near-boundary cases across modes 5, 9 and 10.

## 12. Scaled fold charges

[The additional methods](star_factor.md#3-replay-assignments)
use the same three kinds of products as §11, with the same
forced-height cuts. Codes 44–46, 52–54 and 60–62 change the
multiplier used on the corrected prices and their restoring term.
The expanded mask test checks 882 forced-height and near-equality
cases.

## 13. Shortening the outer quarters

Use H=111/128 and the [restricted table](star_signs.md#a-cut-in-the-outer-quarter).
For a height x in either far quarter and a neighbour y with
opposite weak sign, the face determinant gives

    x² ≤ x² + y² − xy ≤ 3/4 < H².

So if **every** far quarter has at least one such neighbour,
the shortened cube already contains every feasible point of the
entire product. The check uses closed quarters and requires a
neighbour whose whole interval has the specified sign. It includes
zero.

Codes 64–67 require this geometry at every far position. Code 64
uses the table alone. Codes 65, 66 and 67 use mode 10 on the
surviving product with budgets 500/40/14, 9,000/56/15 and
150,000/64/16 respectively. These are visits, projection cells
and passes, with switch 500.

Code 68 instead proves the [outside products](star_signs.md)
as well. In the [second plan](star_outer.plan) read the index,
then the inside method from 0 through 3 corresponding to the
four budgets above, then one outside budget for each far
position in increasing order. The verifier regenerates every
product and checks the exact number of outside assignments.

| Outside method | Mode | Visits | Cells | Passes |
|---:|---:|---:|---:|---:|
| 1 | 10 | 1,600 | 48 | 14 |
| 2 | 10 | 25,000 | 64 | 16 |
| 3 | 13 | 80,000 | 64 | 16 |
| 4 | 14 | 250,000 | 64 | 16 |
| 5 | 14 | 250,000 | 64 | 16 |

All use switch 500. Method 4 takes one [common enclosing
product](star_patterns.md#closing-two-more-words) after checking
coordinatewise containment for every assigned branch. Method 5
cuts each assigned outside branch at 7/8 and checks the two
[common products](star_patterns.md#one-steep-ray-forces-a-negative-fold).
These assignments count
as full products on the [starting grid](star_start.md).

## 14. One band for 24 words

Code 69 handles the [remaining products with an opposite
neighbour](star_signs.md#signs-of-the-two-neighbours). Each
has a single far quarter, a nonpositive neighbour and the
coordinate inclusions checked by `band` in [star_roof.py](star_roof.py).

* For t₀≤27/32 use the assigned proof **inside** the [smaller
  cube](star_roof.md). These 24 proofs are on the restricted list
  itself. Calling a proof on the complement of that list here
  would risk a circular argument.
* The opposite sign bounds t₀ by √3/2. Enlarge the remaining
  range to [27/32,111/128]. Prove one common product containing
  all 24 pieces. Mode 10 with 15,000 visits, 56 cells, 15 passes
  and switch 500 needs 6,011 visits, maximum depth 26.

The command `python3 -BS star_strip.py --shortened` replays both
steps as well as §13. The shared band is proved once.

## 15. A single steep ray

Code 70 uses one far quarter, at position 0. In the eight
words 752abc4 the digits a,b,c vary independently in {3,4}.
Below H=111/128 replay the restricted [inside proofs](star_arch.plan)
at that cut. Index 12094 uses method 1 and the other seven use
method 2. On the two remaining closed products take

    −1/2 ≤ t₂ ≤ −1/4,   |t₃|, |t₄|, |t₅| ≤ 1/4,   0 ≤ t₆ ≤ 1/4.

| t₀ | t₁ | Visits | Maximum depth |
|---|---|---:|---:|
| [H,7/8] | [1/4,3/4] | 16,938 | 41 |
| [7/8,1] | [1/4,1/2] | 105,478 | 38 |

The first enclosure also contains the corresponding slices of
762abc4. Both use mode 14 with at most 250,000 visits, 64 cells,
16 passes and switch 500. The verifier builds the enclosures
directly in `single_products` after checking the digits. Only
the restricted proofs and the signed tests enter the argument,
so it is independent of any classification of unassigned words.

For the eight **753abc4** use t₁ ∈ [1/4,1/2] and t₂ ∈ [−1/4,0].
Keep t₃ through t₆ as above. The inside proofs here are the eight
method 1 assignments from the [27/32 plan](star_roof.plan) at
that smaller cut. Above it the three tests with the same mode
and budgets as above give the following numbers.

| t₀ | Visits | Maximum depth |
|---|---:|---:|
| [27/32,H] | 6,675 | 41 |
| [H,7/8] | 61,028 | 56 |
| [7/8,1] | 167,846 | 57 |

## 16. Multiple steep rays by height bands

Code 71 reuses signed proofs for each band separately, without
calling any proof that assumes coverage of the other grid words.
For each index in [the plan](star_span.plan) do the following.

1. Use the restricted [inside method](star_arch.plan) up to
   H=111/128. The [verifier](star_span.py) reads only the relevant
   indices and checks the method numbers. All far quarters are
   positive in these products.
2. From H to 7/8 use the individual branches and budgets of
   [the lift](star_lift.py), including every eligible far position.
3. From 7/8 to 29/32 and then to 15/16 use the individual
   [range tests](star_range.md). These take the first position
   reaching the lower cut, cap every earlier position there,
   and clip all heights at the upper cut.
4. Above 15/16 apply the same construction with upper cut 1.
   In the plan, the index is followed by one code per digit 7,
   in increasing position order. Codes 1, 2, 3 use mode 14 and
   switch 500 with budgets (1800,48,14), (24000,64,16) and
   (135000,64,16) for visits, cells and passes. Code 4 extends
   the last visit limit to 1,000,000. Code 0 means
   the product is contained after rotation or reversal in an
   earlier tested product of the same word in this band. The
   verifier compares all fourteen endpoints using integers.

All cuts are closed on both sides. For 7574334 and 7574444 reflection
about position 1 exchanges the two far quarters and leaves the word
unchanged. It sends the branch at 2 into the branch at 0, since the
cap on the earlier position just narrows the other interval.

| Indices 15457 and 15471 | Tests | Visits | Maximum depth |
|---|---:|---:|---:|
| H to 7/8 | 4 | 1,507 | 20 |
| 7/8 to 29/32 | 4 | 6,358 | 24 |
| 29/32 to 15/16 | 4 | 23,949 | 29 |
| 15/16 to 1 | 2 | 21,163 | 31 |

The last two visit counts individually are 7,260 and 13,903.

The four-steep words **7747474** and **7747574** are fixed by
the reflection j ↦ 1−j mod 7. It exchanges positions 0 and 1,
and positions 3 and 5. In each of the upper two bands the branch
at 1 maps inside the one at 0 and that at 5 maps inside the one
at 3. In the latter comparison 0 and 1 are already capped and
are simply exchanged. At 3 and 5 the earlier cap only tightens
an interval. All four branches are tested in each lower band.

| Index | [29/32,15/16] at 0 and 3 | [15/16,1] at 0 and 3 |
|---|---|---|
| 23102 | 13,288 and 14,357 | 1,775 and 121 |
| 23116 | 4,942 and 19,519 | 663 and 17,158 |

The entries count signed visits. The 38 tests above H for these
two words and the two doubles take 174,589 visits altogether.
The first command checks assignments and containment. The second
also repeats the restricted tables and all signed chain proofs.

    python3 -BS star_span.py --inventory
    python3 -BS star_span.py
