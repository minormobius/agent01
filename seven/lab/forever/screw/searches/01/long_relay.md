# Infinitely many generations of splits and cubic growth of full two-ring disks

30 December 2026 · Proof draft for independent audit · [Starting construction](long_cubic.md) · [Integer replay](long_relay.py) · [Second ring](long_relay_two.py)

**Result.** There is a connected subcomplex of the simply connected {3,7} tiling with a proper injective facewise affine unit placement in three-space, containing the whole strip E and **Θ(R³) centers with full radius-two disks** at graph distance at most R from a single vertex. Each disk has 29 vertices, 63 edges and 35 faces. There is an infinite succession of branches in which every parent continues forever. Each child can start the next branch after one more step, or wait arbitrarily many steps.

The order is still polynomial. Each branch along this succession starts just one further branch. There are gaps between rows. In particular the old [fixed E obstructions](long_choices.md) survive. A solution for the whole plane would have to change that starting geometry or use a different base.

Run from this directory with Python 3.10+ and assertions enabled.

    python3 -BS long_cubic.py
    python3 -BS long_relay.py
    python3 -BS long_relay_two.py

## 1. Splitting indefinitely

Keep the first and second rays in [the cubic construction](long_cubic.md#2-three-directions). Change the selection on the second ray. At each j ≥ 3 start a third ray **only at k = 2**. Call this row 0. Use the same basis (a,b,c) of that side, with a·c = 1/3 and b perpendicular to both other unit vectors. All coordinates in the following table are **numerators with denominator 12**.

| Offset | a | b | c |
| --- | ---: | ---: | ---: |
| P | −9 | 6 | −3 |
| V | −9 | −6 | −3 |
| W | 3 | −10 | −7 |
| A | −12 | 4 | 4 |
| D | −12 | −4 | 4 |
| B | 0 | 12 | 0 |
| C | 0 | 0 | 12 |

At each j independently take any strictly increasing integer sequence 1 = h₀ < h₁ < … . Row r consists of centers

    O + ja + (2+r)b + mc,       m ≥ hᵣ.

Here O is still vertex 336. Each center has a five-triangle block. Give its link path relative to the center, with six entries joined in order. A plus on a symbol in the next list means translation by C.

* The first block of row 0 uses V, A, V+, C, P+, P. This is the original first step on the third ray.
* The first block of any later row uses P−B, W, W+, C, P+, P+C−B. The two endpoints are the supports in the preceding row. Call this block the join.
* All remaining blocks use S, S+, C, P+, Y, P. Take S = V on row 0 and S = W elsewhere. Take Y = B through height hᵣ₊₁ inclusive and Y = D thereafter.

The join at hᵣ₊₁ starts at precisely that last B tip of row r. No later B tip may stay there, since it would coincide with a child center. The move to D frees the entire forward line. **The join restores P on the same side**, allowing the same rule again with no change of parameters. The join itself uses the backward side as required for an apex start. At any other step the ray center is private. The [band induction](long_cubic.md#why-these-are-faces-of-the-actual-tiling) therefore applies without any bound on the generation. As a control, the fastest schedule on twelve new bands gives 12, 36, 21, 10 and 3 added stars in generations one through five, with 410 added faces.

### Verification of all meetings

In numerator coordinates (x,y,z), unit squared length is equivalent to 3(x²+y²+z²)+2xz = 432. The replay checks this on every edge. It tests intersections after mapping the basis to the standard one and scaling by 12,000. This invertible linear change preserves hull intersection. The same separating tests as in the cubic construction apply, including assignments of shared vertices.

The coordinate ranges of a block relative to its center are [−1,1/4], [−5/6,1], [−7/12,1]. Its projection onto the unit direction c is in [−1/2,1]. These give the following reductions.

* The old strip, first ray, other quadrant and other j are separated just [as before](long_cubic.md#separation). All centers are in the positive drift region with j ≥ 3. Each block is in its center's unit ball. Both b and c coefficients relative to the first ray stay positive. On the same side j differs by at least two.
* The second ray has c coefficient at most one. Only the original first block of row 0 can meet it. That junction is already checked.
* Only equal or adjacent rows and heights differing by at most one need comparing. Within a row the only successive pairs are first to B, B to B, B to D and D to D, with the appropriate support.
* At a join, the preceding row one step earlier was first or B, at the join it uses B, and one later it uses D. The join shares the actual two P labels and the B tip. For a later child block the preceding row uses D at all three heights except possibly B one step earlier, when the child is itself at its first B. This lists all cases including delay one.

There are 60 internal, 200 successive and 550 across-row comparisons.

## 2. Completing all neighbors on the tails

Use r ≥ 2 and m ≥ hᵣ₊₂ + 10. All blocks nearby in this row and the adjacent rows are in state D with support W. In this section use Oₘ for the **local** row center and a subscript m on each offset for its translate relative to Oₘ. The seven neighbors of Oₘ are Oₘ₋₁, Oₘ₊₁, Wₘ, Wₘ₊₁, Pₘ, Pₘ₊₁, Dₘ. Add these fans, with the center on the left and its link path on the right.

    Wₘ    Wₘ₊₁   Tₘ   Hₘ   Tₘ₋₁
    Pₘ    Dₘ₋₁   Lₘ   Mₘ   Nₘ   Dₘ
    Dₘ    Nₘ     Iₘ   Jₘ   Lₘ₊₁

Keep the Wₘ Wₘ₊₁ Tₘ triangle also one step before the cutoff so the first Wₘ has both its adjacent triangles. Equivalently take the union of complete stars of all the named centers at and above the cutoff from the doubly infinite tail template. Each included face already belongs to the tested template. The count below uses only centers one step above the cutoff and higher.

### Actual band labels

In a full abstract band Wₘ is an edge apex, Oₘ and Pₘ are private, and Dₘ₋₁ is an edge apex. In the order from W toward P the following **consecutive** vertices lie one level farther out.

    Hₘ, Tₘ, Wₘ₊₁, Oₘ₊₁, Pₘ₊₁, Dₘ, Nₘ, Mₘ, Lₘ, Jₘ₋₁, Iₘ₋₁.

Indeed H is the edge apex between Tₘ₋₁ and Wₘ. T is the one private child of W. The next apex, two private children and apex are exactly the old block. N and M are the private children of P. L lies over Pₘ Dₘ₋₁. J is private to Dₘ₋₁ and I lies over Dₘ₋₁ Nₘ₋₁. Coning the corresponding paths gives precisely the three fans above, with the extra triangle at the cutoff. One can assign these ambient labels below the cutoff as well without placing any of their faces.

For separation of labels in the full band, the two children of a split start two edges apart. After the last split on a continuing row, its next center is private and its ray has no more splits. From distance d along a row, the nearest possible outward children of two centers have distance at least 2(d−1) because each intervening parent has at least one private child. A private continuation adds at least one more edge. Thus distance from the continuing center to any other active line is at least 17 after four more steps, starting with d ≥ 2. Every active center has an active parent. This argument applies to all the lines simultaneously within the same full boundary, including earlier generations. The eleven positions above are within seven edges of their row center. Even allowing for the one-step backward references the ten-step buffer is sufficient. Thus the added labels are fresh across the different rows. The replay independently checks the links, the face orbits and the disk in the infinite template.

### Exact geometry

Use orthonormal coordinates in which a = (√8/3,0,1/3), b = (0,1,0), c = (0,0,1). The earlier orientation test gives a·(b × c) > 0. In the **(a,b,c) basis** take

    T = (−150,−160,50)/228,    H = (−51,14,−97)/228.

The other five offsets use the [circle and signed sphere formulas](../../check.py). L is chosen on the circle through the unit constraints to P,D−C and N on that for P,D. M takes the positive sign on P,L,N. I uses the circle for D,N. J takes the negative sign on D,I,L+C. The three integer guides in [the replay](long_relay_two.py) are divided by 10⁹ in the **orthonormal** coordinates. All edges follow from these choices, direct substitution for T,H and the original identities. The interval checks include positive radicands and redundant edge enclosures.

The enlarged fifteen-face block at m has coefficients relative to the center strictly in

    (−1.70,0.26) × (−0.9,0.8) × (−1,1.1).

Hence differences of two or more in j on one side or in row r separate these blocks and all the original blocks. The earlier quadrant argument still applies and the c coefficient stays above one, away from the second ray. For the cylinder use the [earlier N direction](long_cubic.md#5-the-strip-exact-checks-and-growth). The coefficients relative to vertex 336 exceed 1, 7/5 and 3/2, so the same strict bound applies. For an overlapping row only relative heights up to two can matter, hence all nearby old blocks are of the D type included in the template. The exact check uses 105 same-block and 1,575 different-block face pairs. No self-intersection or unintended meeting occurs.

## 3. Growth and limitation

Take hᵣ = r+1. The centers with j ≥ 3, r ≥ 2 and m ≥ r+14 have the certified disk. Their graph distance from vertex 336 is j+2+r+m. This follows by ascending one band at every step, also at a join. The number through R is R³/12 + O(R²), by summing over j+2r+(m−r) ≤ R−2. Nearby vertices in these disks have additional complete stars. The uniform positive drift bound from the cubic construction still gives properness and the cubic upper bound.

The construction now repeats across generations. Its persistent limitation is that each row hands off to **one** child. The chain of handoffs accounts for a second index in a quadrant, while the first ray supplies a third. Reusing the same finite offsets on the same three translation vectors can only give polynomial growth. An entire hyperbolic disk needs exponential growth. An immediate thickness test is to complete T,H,L,M,N,I,J in this same recurring template. Any eventual construction must also address the need for many more layers.
