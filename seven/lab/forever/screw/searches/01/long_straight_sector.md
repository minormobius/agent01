# Forced excess within four steps

31 December 2026 · Computer-assisted proof draft for audit · [Verifier](long_straight_sector.py) · [Controls](long_straight_sector.json) · [A two-star proof by hand](long_straight_opposite.md)

**Theorem.** In any injective facewise affine unit placement of the whole simply connected {3,7} tiling in three dimensions, **every ball of graph radius four** contains a star with at least nine long chords or a star with more selected than unselected marked ends. No symmetry assumption is needed. The previous radius for this alternative was [six](long_straight_surplus.md).

A long chord joins nonconsecutive neighbors more than one unit apart. Mark an edge if its opposite chord is long. At each marked end put c if the [sector selection](long_straight_thirteen.md#1-which-triangles-to-compare) applies, b otherwise. No edge has two c ends. Unmarked ends carry a. At every star with at most eight long chords the signed catalogue gives #c ≥ #b. A failure of the theorem therefore requires equality throughout the ball. **We allow bb edges**, even in the interior. This matters because an excess of outgoing over incoming arrows in the [radius-three theorem](long_straight_balance3.md) can arise solely from bb edges.

## New restrictions on two adjacent stars

Let U,V be the centers, A,B the common opposite vertices. Put φ in (0,π] for their smaller azimuth separation about UV. At each center project to the same transverse plane. Use the unit axis pointing to the other center to measure height. Consider a rim path from A or B going away from the pole in the link, all of whose vertices are within one of the other center. Their heights are at least 1/2.

The [cap proof](long_straight_caps.md) gives the geometric facts used below. The minor spherical arcs stay in this cap. They cannot hit the pole or revisit either boundary azimuth, since the radial link arcs to A and B already fill those cap radii. Each azimuth increment has magnitude in [ω,π), where ω = arccos(1/3). The first two increments, if present, have the same direction and the second is at least as large as the first. Indeed the cosine of an increment at heights x,y is

    (1/2 − xy) / √((1−x²)(1−y²)).

It decreases weakly in each argument for 1/2 ≤ x,y < 1. The two increments have the middle height in common and the third height is at least the first. A reversal would hit the starting radius.

With cyclic indexing at both stars, label the other center 0. At U take A in slot 1 and B in slot −1. At V they are interchanged. For direction d = 1 or −1, follow slots d,2d,3d,… . If the first rim edge is in the cap, its projection has a nonzero turn. Relative to the two boundary rays, it enters the smaller sector exactly when h[d] has the same sign as h[0], by the oriented triple product. At a flat UV the sectors are equal semicircles. Either consistent choice of the perturbed sign at UV names the two halves, and the first rim turn is still strict.

* **Same start.** For directions d at U and −d at V, paths start at the same common vertex. If both have at least one step, they must enter opposite sectors. At that common vertex the two disjoint link arcs from the centers to the respective first tips satisfy [Fact 2](long_straight_six.md#the-link-and-two-geometric-facts). Their tips must be on opposite sides of the plane through the centers and the start.
* **Opposite starts.** For direction d at both centers, two monotone paths in the same sector cannot have total sweep at least its width. Otherwise their azimuth intervals meet. At an endpoint of one in the other interval, absence of collision requires its projected rim radius to be strictly larger than the other radius, by the [radial segment calculation](long_straight_opposite.md#why-this-forces-a-collision). The opposite inequality is necessary at the other endpoint, and equality anywhere forces a collision. A single common terminal azimuth already gives the two contradictory strict inequalities.
* **Short terminal chord.** Suppose both paths have at least two increments in the same sector. If either second tip is within one of the other starting vertex, the paths overlap. From that tip to the other start the remaining angle is less than 2π − 2ω < 3π/2. Their transverse dot product is positive, since their dot product is at least 1/2 and the axial contribution is strictly smaller than 1/2. Thus the remaining angle is less than π/2, whereas the opposite sweep is at least 2ω > π/2. This extends the [six-distance test](long_straight_caps.md) to a marked central edge with a common sector.

### Integer sweep bounds

Continue a path past the second increment, up to four total, only when heights still qualify and the determinant signs about the pole are forced in the same direction. The [signed constraints](long_straight_signed.md) supply weak signs via generic perturbation. For consecutive points of a cap path the turn is strict by the cap and pole tests, so a forced sign determines the direction. If the determinant from the starting ray to the second tip about the pole has the opposite weak sign, the two increments sum to at least π. Use either this bound plus ω for each further increment, or the sum of individual bounds below.

Start with ω for each increment. If the first tip is within 1/√3 of the opposite center its height is at least 5/6. The cosine formula bounds the cosine of its first increment by 1/√33, strictly less than 17/81 = cos(4ω). Hence this increment and, when present, the second are each at least **2π − 4ω**.

Use the [fold parameter](long_straight_balance.md#local-boxes) t = √2 tan(φ/2). The first-tip bound uses t ≤ 1/2 at the first common ray since the opposite distance squared there is 3t²/(2+t²). At the central edge take the larger of its two lower grid indices. The corresponding lower bounds for φ are exact at the grid points.

| t | 0 | 1/2 | 1 | 2 | 4 | 5 | ∞ |
|---|---|---|---|---|---|---|---|
| φ | 0 | π−2ω | ω | π−ω | 2ω | 2π−3ω | π |

These follow by substituting cos φ = (2−t²)/(2+t²). For the smaller sector it suffices to reach π. For the larger, add the lower bound for φ and compare to 2π. A sufficient check for pπ + qω ≥ 0 is that both 8p + 3q and 5p + 2q are nonnegative, since 3π/8 < ω < 2π/5 by the cosines of these two angles. All comparisons in the replay use integers.

## Excluding a radius-four disk

Start with the same 9,716 equality states and their [certified angle boxes](long_straight_balance.md). Apply all earlier edge conditions and the new restrictions. There are 5,875,296 directed pairs, allowing bb. For each root and each oriented edge require a [closed turn of seven neighbors](long_straight_balance3.md#closed-turns), with spokes and rim edges from the preceding reciprocal relation. Write S for supported pairs in the indicated direction and Q for the intersection with the reverse. A pair is necessary in S at depth r if the first center's radius-r neighborhood has only equality states, and in Q if both neighborhoods qualify.

| Depth | Directed S | Reciprocal Q |
|---:|---:|---:|
| 1 | 1,998,784 | 1,614,344 |
| 2 | 763,020 | 504,904 |
| 3 | 165,324 | 92,264 |
| 4 | 14,512 | 4,932 |

There are 232 centers in the disk. Give a center depth four minus its distance from the root. At positive depth use the first projection of S at its own depth. On edges between equal depths require Q at that depth. Between successive depths require S at the **greater** depth, directed from the deeper endpoint. These conditions only read neighborhoods inside the disk.

The verifier removes states without partners at adjacent vertices. It branches on every state at a smallest unresolved site when propagation alone does not suffice. A branch is rejected only upon emptying a domain, and a complete singleton assignment would fail the proof. For the root use rotations, reversal of cyclic order and simultaneous sign reversal. These correspond to reindexing the disk and choosing the ambient orientation. The verifier also checks the simultaneous permutations of the original pair relation.

Of 1,848 eligible root states there are 66 representatives. **62 fail by propagation alone**, two searches take eight nodes each and two take 130 nodes each. This proves the theorem. A radius-three control passes all 196 internal pair checks. Thus four is sharp for these discrete conditions.

As a second check, forbidding bb gives 4,959,836 initial pairs. The directed counts after successive turns are 591,276, 34,748 and zero. This recovers the earlier radius-three divergence alternative directly. A radius-two control still passes.

## Controls and limits

The two small controls index the sorted equality states. Neither supplies common angles. The larger test allowing all 35,602 low-chord states retains **71,764,468 of 105,345,550** ordered pairs, in 172 distinct partner sets. In order, the old radius-three, four, five and six controls fail at **24, 46, 129 and 269** different edges. This count includes failures at common starts. The [unsigned proof](long_straight_opposite.md) separately rules out many pairs even after completely changing the signs and intervals.

As positive geometric controls, the [two exact infinite strips](long_straight_cover.md) have 51 and 49 complete star representatives in their partial fifth bands. A [separate check](long_straight_sector_check.py) replays their unit and separation checks and derives the strict signs and grid cells from interval coordinates. For every directed adjacency between full stars it tests both choices of cyclic order, including matches across half-turns. All 432 and 456 tests pass, including 20 and 4 respectively with at most eight long chords at both ends. Run `python3 -BS long_straight_sector_check.py`.

After the [input checks](long_straight_balance.md#replay), run `python3 -BS long_straight_sector.py` from this directory with Python 3.10 or later. It includes the unsigned list check. To settle the ninth-chord question without symmetry one must still handle both excess stars and bb edges together. Even a universal ninth chord would leave the full placement problem open.
