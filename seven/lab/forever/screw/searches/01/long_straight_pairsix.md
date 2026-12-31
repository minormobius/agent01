# Six old positions must change to close three pairs

31 December 2026 · Computer-assisted proof draft for independent audit

[Full checker](long_straight_pairsix.py) · [Two-site construction](long_straight_twomove.py) · [Discrete cases](long_straight_pairfour.py) · [Continuous turn](long_straight_turn569.py) · [Integer kernel](long_straight_turn569.cpp)

Fix a member of the [common fifth-disk family](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Compare labeled positions in a common coordinate frame. Every injective unit placement of the fifth disk and the six full stars **235, 236, 291, 311, 344, 345** differs from the reference at **at least six of the 617 old vertices**. All inner layers may move and all new positions are free. The same bound follows for a full sixth disk. It holds after any rigid alignment since the argument applies to every placement in the reference frame.

For **235 and 236 alone** exactly two changes are necessary and sufficient. The other four centers pose a different problem. We do not know if six changes suffice for all six stars, or if a disk that passes this test can keep growing.

## A sharp repair

The [pair proof](long_straight_pair6.md) forces a change among 43 old vertices for 235/236. The four-neighbor and reflection tests rule out changing just one in 44 enumeration nodes. For the upper bound move **552 and 553**. From 110, turn the ray to 552 around the ray to 232 by signed tangent half-angle −0.242182. Use the negative last-ray solution at 110 with 552 and 233 in that order to place 553. Both positions change. No other old vertex moves.

[The construction](long_straight_twomove.py) projects four integer guides and uses the negative root at each center. It verifies all affected unit incidences and 9,339 face pairs, 310 with overlapping bounding boxes. The patch has 623 vertices, 1,477 edges, 855 faces and 234 complete stars. Only these two new fans are claimed. It would take further work to keep their neighbors.

## Four changes

The [initial enumeration](long_straight_paircost.py) leaves 350 possible four-site sets. The following tests eliminate all of them. Throughout, a proof can only use a fixed coordinate if it is outside the proposed set of changes, or if its new location has been enclosed from the unit equations.

**350 to 12.** Take the 32 ordered pairs i,j in [the data](long_straight_pairfour.json). If i changes while its three neighbors other than j stay fixed, it must be their reflection of i. The other two neighbors of j have one common label o with those three. From o we now have unit rays to the reflected i and the other neighbor of j. In nine cases their dot product is strictly below −1/2, impossible for j. The other 23 pairs yield two possible positions apiece. Of these 46 branches, 45 have certified intersections of disjoint old simplices. In the remaining case the reflection of 234 and the positive root for 386 still force the 235/236 incompatibility, with a revised circle filter. Each implication records every fixed label used. It is valid for any change set, since j itself is allowed either possible position.

The remaining sets consist of one pair from each row.

| Group | Alternatives |
|---|---|
| First | (552,553), (588,589), (590,591), (592,593) |
| Second | (532,533), (566,567), (568,569) |

**12 to 8.** Drop every test mentioning 566 or 567 from the 311/344 proof. The same necessary arcs and the same crossing survive. Every first-group label is absent.

**8 to 4.** [Drop 532 and 533](long_straight_skip532.json) from the 291/345 proof. The first filter at 291 now also admits the negative chart with negative side from 0.443 to 0.518. The joint test eliminates it in 142 rectangles. The original joint tests for the other arcs already avoid 532 and 533. At 345 the surviving bridge on 345–569 is now on chart −1 with signed parameter between −0.024 and 0.052. The two sides require one and three boxes for the forced intersection with the 291 bridge. Thus the remaining candidates all involve **568 and 569**.

### Free motion of 568 and 569

The [input](long_straight_turn569.json) uses the reference ray to 569 only as the angular origin for a new ray about the 176–345 edge. In the [pair notation](long_straight_pair6.md#the-forced-bridges), write signed parameter h = sz on chart d = +1. A first filter on the trial old triangle, with every old face using 568 or 569 removed, forces −0.079 ≤ h ≤ 0.004. The origin remains in the tested domain. For −0.079 ≤ h ≤ −0.026 the vertex 568 needs unit distance from 176, 344 and the moving 569. The [adjacent-site test](long_straight_swing.py) excludes both roots or the distance equations themselves in 290 intervals.

For −0.026 ≤ h ≤ 0.004, keep only the trial position of 569. The original projection onto 291–385 uses neither moving vertex. The left angle filter at 345 is unchanged. The right filter, on seven bands in h, leaves chart −1 with signed parameter in [−0.060,0.150], or chart +1 with parameter in [0,0.110].

The [C++20 kernel](long_straight_turn569.cpp) bisects the longest side in h and the two bridge parameters at 345. Its 18 initial boxes give 120,778 node visits. Each of the 60,398 terminal boxes passes one of three tests.

| Reason for rejection | Boxes |
|---|---:|
| No final vertex by the dot product | 2 |
| The moving bridge intersects the 291 bridge throughout the forced 291 arc | 674 |
| Both roots give a prohibited contact | 59,722 |

The Python driver checks incidences before passing the tests to the kernel. Binary endpoints are rounded outward to multiples of 2⁻⁴⁰. Products use signed 128-bit integers with checked narrowing. Square roots use floating point to propose bounds and verify them by integer squaring. Only the positive-chart **new** tips can use the cancellation at parameter zero. The old 569 is allowed to stay where it started. A separate run on a 2⁻⁴⁴ grid with undefined-behavior checking gave the same counts. This is a precision and implementation check, with independent mathematical audit still needed.

## Five changes

Re-enumerate with the enlarged set of necessary conditions, including [eleven additional reflection tests](long_straight_fivepins.json). At five changes only eight sets survive. Each combines one first-group pair with either (345,566,569) or (346,405,567).

* [Omit 345, 566 and 569](long_straight_skip345.json). The 311/344 obstruction still holds. This uses both signs of the near-zero turn about 344–568. For the new positive side use the [corner calculation](long_straight_free6.md#the-exceptional-corner-at-344) with the cross product term in A and E reversed, x ≤ 0.022, and h ≤ 0.060. The extra two sides of the rescaled box take 36 and 6 leaves. Ordinary joint boxes at 344 account for 400 collisions and 10 empty boxes.
* [Omit 346, 405 and 567](long_straight_skip346.json). The 291/345 obstruction still holds. Extending the first surviving chart at 291 through 0.534 and allowing the larger input domain at 345 leaves the same two projected arcs. The joint checks take 392 collision boxes and five empty ones at 291, then 2,303 collision boxes at 345.

Both proofs also avoid every first-group label. Thus no five-site set works.

## Replay and limits

Run `python3 -BS long_straight_pairsix.py` here after the [disk prerequisites](long_straight_disk5.md), with assertions enabled and g++ supporting C++20 and signed 128-bit integers. The executable is built in a temporary directory. The final enumeration adds [further reflection tests](long_straight_sixpins.json) at budget six. Its surviving sets are necessary candidates only. In particular, none of these finite comparisons implies that a general infinite sheet must contain this geometry.

At budget five the final exclusion takes 11,106 nodes. At budget six the 21 extra reflection implications leave **202** distinct sets in 13,210 nodes. For a placement at that budget each label in its set really has to move. Marking a gratuitous label could only enlarge a smaller feasible set, which has already been ruled out.

## From 202 to 108 sets of six

[Further elimination and candidate list](long_straight_after6.py) · [Sharp constructions below six](long_straight_fiveofsix.md)

Four more conditional reflection tests reduce 202 to 178, 154, 133 and 129. At 244/393 and 250/395 both roots for the second label give old intersections. At 313/534 and 342/408 the reflected first label makes the second impossible by the dot-product test. In each case the changed first label, together with agreement at all proof anchors and witnesses outside the two labels, suffices for exclusion.

The 311/344 proof remains valid while omitting **464, 465, 566 and 567 simultaneously**. At 344 this takes 621 and 73 ordinary collision rectangles plus 59 and 65 rescaled leaves. The resulting 34-site requirement leaves **108** sets. Run `python3 -BS long_straight_after6.py` to print the sets after all prerequisites. A candidate is a necessary pattern of changes, with no assertion of feasibility.

A useful next target is the third pair of changed old sites in the family containing 292, 385, 552 and 553. Those four alone attain both five-star objectives. The possibilities still to test in that family are (530,531), (532,533), (534,535) and (568,569). Each is a pair of adjacent outer sites with two fixed neighbors per site. Move one around its remaining edge and test both positions of the other. The former 569 calculation cannot simply be reused here since the projection at 291 was proved before moving 385.
