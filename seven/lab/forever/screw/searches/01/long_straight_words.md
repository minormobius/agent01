# Every locally admissible set of marks occurs

31 December 2026 · [Verifier](long_straight_words.py) · [86 exact examples](long_straight_words.json) · [Three sharp types](long_straight_types.md)

**Follow-up.** The [complete catalogue](long_straight_catalogue.md) now resolves all remaining classes.

**Local theorem.** A specified subset of the seven incident edges can be exactly the marked edges of an injective equilateral unit star in three dimensions **if and only if** it contains two positions separated by one or three sectors in the shorter direction. An edge is marked when its two opposite vertices are farther than one apart.

Necessity is the [two-mark theorem](long_straight_six.md). For sufficiency there are 113 subsets to check, since the excluded sets are the empty set, the seven singletons and the seven pairs at separation two. The verifier constructs exact stars with all 113 mark sets after cyclic shifts and reversals. The guides are integer directions with a signed closing branch, using the same formulas and separation proof as for the six-chord theorem. There is consequently no stronger restriction solely on the set of marks at an isolated star.

**Interaction.** For a marked edge with the minimum six long chords at each end, the tests below exclude 19 of 56 combinations up to symmetry. The subsequent [sector proof](long_straight_thirteen.md) excludes all 37 survivors. An [exact mixed example](long_straight_types.md) achieves six at one end and seven at the other.

## Finer classification by all fourteen chords

Two patterns are considered equivalent under rotation and reversal of the labeled link. A chord of length exactly one counts as short. The replay enumerates every subset with at least six long chords, using the proved lower bound, the three-entry and common-cap tests and the [seven-pair test](long_straight_types.md). It then imposes the orientation constraints below. The exact examples are checked independently of the exclusion tests. The two lists must be consistent.

| Long chords | Realized classes | Undecided classes |
|---:|---:|---:|
| 6 | 3 | 0 |
| 7 | 6 | 1 |
| 8 | 12 | 7 |
| 9 | 21 | 6 |
| 10 | 17 | 10 |
| 11 | 16 | 4 |
| 12 | 8 | 1 |
| 13 | 2 | 0 |
| 14 | 1 | 0 |
| Total | 86 | 29 |

The [cap proof](long_straight_cap.md) subsequently excludes seven of the 29 undecided classes, leaving 22. The only seven-long class left by the tests here is **02 03 04 13 15 25 35**. It has marks at 1,2,4. The program prints all undecided patterns.

## Why the sign constraints are necessary

Use the seven unit rays pᵢ of the original star. Each of the 35 triples has a determinant sign. We will use a nearby generic perturbation to supply signs when a determinant is zero. We first justify that every condition we impose persists in a neighborhood of the original configuration. No preservation of lengths by the perturbation is needed.

The first two conditions in the proof of [six long chords](long_straight_six.md) involve strict sidedness. For a common unit lens whose centers have distance at least one, two other points in it at distance at least one must be strictly across the plane of the centers from each other. For the two disjoint link edges of Fact 2 the indicated endpoints must be strictly across the indicated plane. These constraints each require two signs to differ.

For any four rays take their signed maximal minors, alternating signs on deletion of the four columns in order. They are the coefficients of a linear dependence. For specified signs σᵢ in {−1,1}, if the signed vectors σᵢpᵢ admit no nonzero nonnegative dependence, the corresponding signed minors must have both signs at every sufficiently small generic perturbation. Indeed, the origin is outside their compact convex hull with positive distance. We use the following tests for such hulls.

* Four rays in one closed unit cap have positive dot product with the cap center.
* Reverse one ray at distance at least one from a cap center when the other three belong to that cap. A dependence would put the reversed ray's original direction in the cone of the other three. The strict cap argument in the three-type proof forbids this, even on the threshold.
* Reverse both rays of one of two disjoint link edges. A dependence would identify points of their minor arcs. Neither edge alone spans a cone containing a nontrivial representation of zero.
* For a pair of vertices a,b, use the linear functional given by dotting with pₐ−pᵦ. Its value at pᵢ is half the squared distance to b minus half the squared distance to a. In particular the signs at a,b are strictly positive and negative. For other vertices a short distance to a and a long one to b gives a strict positive sign. A short distance to a and a unit edge to b gives a weak positive sign. The reversed rules give negative signs. Two unit edges give zero. Use only quadruples with at least three strict comparisons and the fourth at least weak, changing signs to make every comparison nonnegative. For zero either sign works. A nonnegative dependence would have to be supported on at most one nonzero vector, which is impossible.

All tests are finite, so one generic perturbation suffices. At such a perturbation every triple is independent and its sign is ±1. In the code an integer denotes a signed triple variable, and each row must have both signs. The solver discards satisfied rows, forces the last unknown if all assigned signs agree, rejects fully assigned monochromatic rows, and branches on both values otherwise. A surviving Boolean assignment is only a necessary condition. The comparison test alone reduces the count surviving the other tests from 152 to 115, retaining all 86 examples.

## The shared edge

Let U,V be the endpoints. At each endpoint label the other center 0 and the common opposite vertices A,B by 1,6 respectively. Go from A through 2,3,4,5 to B. The marked condition makes 16 long. The three sharp types give fourteen possible labeled lists at an endpoint. Thus there are 105 unordered pairs, or 56 after also identifying simultaneous reversal, which swaps A and B.

At A let P and R be the two neighbors labeled 2 in the links at U,V respectively. The partial link at A contains P,U,V,R in that order. If 02 is short at both centers, then PV and UR are short. Fact 2 at A applied to PU and VR forces P and R strictly on opposite sides of the plane AUV. There is a corresponding test at B using the two chords 05. This uses just the incident triangles of the two stars.

For the test at A record whether 2 and 6 lie on the same side of the plane through the center and rays 0,1. This is the product of signs [012] and [016]. At B the analogous product is [065] times [061]. Use a simultaneous generic perturbation of all twelve vertices. It preserves the required strict opposite sides, and it also puts the reference point B off the first plane and A off the second, even when the original two common faces were coplanar. Each product compares to the same physical point at both centers. Thus the two products for A must disagree when both chords 02 are short, and likewise for B and 05. No restriction from this test is imposed at a long chord. The program prints the allowed side choices and surviving pairs. Simultaneous reversal preserves the list.

## Replay

```sh
python3 -BS long_straight_words.py
```

Use Python 3.10 or later with assertions enabled. Only the standard library is needed. The unresolved single-star patterns are explicit targets for further work. None of these local tests exclude an entire tiling.
