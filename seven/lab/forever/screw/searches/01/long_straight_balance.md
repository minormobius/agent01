# A local obstruction to balance, for any number of orbits

31 December 2026 · Computer-assisted proof draft for audit · [Exact replay](long_straight_balance.py) · [Integer certificates](long_straight_balance.json) · [Earlier table search](long_straight_quotients.md)

**Theorem.** Suppose the simply connected {3,7} tiling has an injective facewise affine placement in three dimensions with all edges of length one. At each vertex record which pairs of its seven neighbors are farther apart than one. If a group of orientation-preserving combinatorial automorphisms preserves these lists with **finitely many vertex orbits**, then **some vertex has at least nine long chords**. There is no bound on the number of orbits. No repetition of angles, fold signs or coordinates is required.

There is a local version without symmetry. Mark an edge when the opposite vertices of its two incident faces are farther apart than one. At a vertex give unmarked edges letter a. Give a marked edge letter c when at least one of the [three sector selections](long_straight_thirteen.md#1-which-triangles-to-compare) applies at this end. Otherwise give it b.

**Local theorem.** A radius-five vertex ball cannot have all three properties below in a placement as above.

1. Every center in the ball has at most eight long chords.
2. At each of these centers the numbers of b and c are equal.
3. Each marked edge internal to the ball has exactly one c end.

The hypotheses use full stars at the centers. The third condition involves no edges leaving the ball. Call these three conditions balance. This result allows high-chord stars, and also leaves the possibility of a nonrepeating placement with persistent imbalance.

## Proof of the local theorem

The [signed catalogue](long_straight_signed.md) represents a star by its list L and the signs h of the seven determinants of successive triples of rays. At zero use signs of an arbitrarily close generic perturbation. Choose one common perturbation on the entire finite patch so the signs agree at both ends of every edge. All distances and inequalities refer to the original placement. Of the 27 signed classes having at most eight long chords, **12** satisfy the equality in condition 2. All have exactly eight long chords. There are 336 labeled signed words.

### Local boxes

Write t = √2 tan(α/2), including infinity at a flat fold. It is determined by the opposite chord, so both incident stars have the same value. Use the [61 single-slot bounds](long_straight_quotients.md#from-12-classes-to-nine). In this proof we start with **all 12 classes**. We do not use the earlier elimination of three classes by neighbor tests.

Use projective endpoints with unsigned t values

    0, 1/2, 1, 2, 4, 5, ∞.

All intervals are open on the left and closed on the right. For nine classes subdivide a star's seven intervals until each is a single grid interval, or a certificate excludes the whole subbox. Split the interval covering the largest number of grid intervals, choosing the largest slot index in a tie. Split at the floor of the mean of its two endpoint indices. Each split partitions its parent exactly.

The verifier checks **427** exclusions. At a grid point represented by (C,S), use (C,hᵢ S) in slot i. The integer sums in the [signed proof](long_straight_signed.md) test both possible real signs of quaternion closure. The checker reconstructs the rows, enforces nonnegative multipliers on inequalities and checks the strict contradiction at the 128 corners, using the open endpoint convention. Every box lacking a certificate is kept or subdivided. Each record must be consumed exactly once.

The nine refined classes leave **344** boxes in representative coordinates. The other three keep their original single-slot bounds as one box each. Applying both orientations, all rotations and both overall signs gives **9,716** states. Some states may themselves be unrealizable. Only coverage is needed.

### A relation on adjacent stars

Root both lists toward the other center, using a consistent orientation of the abstract tiling. Form the symmetric relation Q₀ by requiring the following.

* The two slot-zero letters give aa, bc or cb. The two signs agree. The two t intervals have nonempty intersection.
* The edge passes the [six-distance test](long_straight_caps.md) and the [azimuth test](long_straight_orbits.md#3-a-collision-test-on-unmarked-edges). In both tests a common direction in the two cyclic lists starts at **different** opposite vertices. Slot +1 at one end corresponds to slot −1 at the other.

Let Uᵢ(x) mean re-rooting state x at slot i. For each central state x, sweep around its seven neighbors. Start with all y related to x. A current neighbor y, rooted toward the center, can be followed by z only if U₋₁(y) and U₊₁(z) are related. The next neighbor must also be related to the corresponding re-rooted central state. Use the previous round's relation throughout. After seven steps keep the possible **ending** neighbors. The starting and ending choices need not agree. Intersect this new relation with its transpose to obtain the next round.

Every actual oriented edge passes Qᵣ if balance holds throughout the union of radius-r balls about its endpoints. The assertion at zero is the pair test. For the induction step, the real seven neighbors in order give a permitted sweep, returning to the very same starting neighbor. Each comparison in it is on an edge with both ends at distance at most one from the center. The same applies to the reverse sweep. This proves the assertion.

| Round | Ordered pairs | States with at least one partner |
|---:|---:|---:|
| 0 | 6,443,556 | 9,716 |
| 1 | 1,502,880 | 9,604 |
| 2 | 673,888 | 9,128 |
| 3 | 20,012 | 1,230 |
| 4 | **0** | **0** |

For an edge from the center of a radius-five ball to one of its neighbors, the required radius-four neighborhoods lie in the ball. This proves the local theorem.

As a control, disabling just the two cap tests leaves **533,936** ordered pairs at a fixed point after nine rounds. That control makes no geometric existence claim. A separate development calculation used different state indexing and a stronger sweep requiring identical start and end, also reaching zero after first applying the earlier coarse neighbor bounds.

## Consequences for the whole tiling

Draw an arrow from each c end along its edge. By the sector theorem an edge carries at most one arrow. Write Δ for outdegree minus indegree. For a vertex with at most eight long chords the catalogue gives

    Δ = #c − #b + #(b ends without an incoming arrow) ≥ 0.

Thus **every radius-five ball contains a vertex with at least nine long chords or a vertex with strictly positive Δ**. Indeed, in the absence of either alternative all three balance conditions would hold.

Suppose every star has at most eight long chords. Then the set of positive-Δ vertices meets every radius-five ball. At every vertex match each incoming arrow to a distinct outgoing arrow. From each unmatched outgoing arrow one can follow these matchings forever. Distinct such walks cannot merge onto an edge or recycle an edge, since the successor rule is injective and their starting arrows have no predecessors. Each vertex can be visited only finitely many times by an individual walk. Taking the last exit at each visited vertex gives edge-disjoint directed simple rays, one from each positive-Δ vertex if we choose one initial arrow there.

If the arrow pattern has finitely many vertex orbits, the sum of Δ over the orbits with weights 1/|stabilizer| vanishes. Each orbit of arrows contributes equally to the outgoing and incoming sums, by orbit-stabilizer at each end. Stabilizers are finite since an orientation-preserving stabilizer acts by rotations of the seven neighbors and the kernel fixes a face pointwise. The nonnegative sum would have to be strictly positive. This rules out even a finite-orbit **arrow** pattern when every count is at most eight. The stated comparison theorem follows.

There is a quantitative version for invariant comparison lists. Give vertex orbits the same weights. Let H denote the orbits with at least nine long chords and P those with positive Δ outside H. The weight of P is at most seven times that of H, by zero total divergence and Δ ≥ −7 everywhere. Radius-five balls have 617 vertices, from ring sizes 1, 7, 21, 56, 147, 385. Counting pairs at distance at most five in the two orders gives total weight at most 617 times the weight of H ∪ P. Consequently H has weighted fraction at least **1/4,936**. This estimate concerns the finite quotient.

## Replay

Run from this directory with Python 3.10 or later, standard library only and assertions enabled. The first four commands replay the classification and two geometric checks. The last command checks all single-slot and joint exclusions, the local recurrence and the control. No enumeration of quotients is needed.

```sh
python3 -BS long_straight_catalogue.py
python3 -BS long_straight_signed.py
python3 -BS long_straight_thirteen.py
python3 -BS long_straight_caps.py
python3 -BS long_straight_balance.py
```

This is a conditional obstruction to a low long-chord count. Establishing a ninth long chord without symmetry would still leave the problem of placing the whole tiling open.
