# The shrinking fold survives a complete third ring

31 December 2026 · Computer-assisted proof draft for audit · [Family](long_straight_collar.py) · [Obstruction and refit](long_straight_collar_stop.py) · [Central fold](long_straight_slit.md)

**Theorem.** A full radius-three disk in the simply connected {3,7} tiling admits injective facewise affine unit placements in three dimensions with an arbitrarily short opposite chord at the center. Every complete star in this construction has at most eleven long chords. The only pair of distinct vertices that coalesces at the limit is the specified opposite pair.

In particular, a uniform lower bound on an opposite distance cannot be deduced from injectivity on the three rings around one endpoint, even with that upper bound on chord counts. This does not decide whether a larger disk or the whole tiling enforces such a bound.

## Exact growth

Keep the [thirteen stars](long_straight_slit.md) and complete eighteen more using the ordered list STEPS. The parameter is still 0 < k ≤ 10⁻⁶ and across edge 5–34 we still have

    1.26 k < |30−33| < 1.28 k.

All four centers 5, 30, 33, 34 now have full radius-two disks. At 5 all 29 vertices through radius two have complete stars, giving the 85 vertices and 112 faces of the radius-three disk. Centers 8 and 11 provide two more stars. In all there are 91 vertices, 120 faces and 31 complete stars. In increasing order of cost from seven to eleven the counts are 4, 8, 5, 7, 7.

Each new star starts from the indicated consecutive link in the abstract tiling. For each guide the next vertex lies on the unit circle intersection for the center and previous vertex. The last vertex uses three spheres. The [label check](long_straight_diamond.py) extends the identification one star at a time and verifies it is one-to-one. An initial search completing 31 before 18 and 32 ran into a blocked edge. Completing 18 and 32 first and then using the six known rays at 31 gave the current placement.

## Uniform verification

The successive sphere intersections amplify widths in plain interval evaluation. Divide [0,10⁻⁶] into four equal closed intervals. On each, Jet carries intervals for the value at the midpoint and the first derivative throughout. For each intermediate expression, enclose its full range by the midpoint enclosure plus its derivative enclosure times the symmetric interval of offsets. This is the mean value theorem. Products use the two product-rule terms with full value ranges, inversion uses −f′/f² and square roots use f′/(2√f). The domains are checked before using these derivatives. Take coordinatewise hulls over the four intervals.

Apply the [rescaled strict separation test](long_straight_slit.md#proving-strict-separation-at-every-positive-scale). Of 8,047 partitions for 7,140 face pairs, 58 require the rescaling. At k = 10⁻⁶ an independent grid comparison checks every pair again. The chord counts and signs are checked on the entire family. All 18 new stars have strict comparisons and nonzero fold determinants.

**Limit.** In the partition test all differences other than ±(33−30) retain strictly positive projection on their respective separating normals even at zero. The latter differences vanish. After cancellation of common weights, any remaining equality of convex combinations therefore uses only 30 against 33. In particular no other vertex pair can coalesce. The zero member itself fails injectivity.

## A provably blocked edge on the fourth ring

With the 91 vertices fixed at any one of the positive parameter values, **no triangle can be attached across 19–20**. Both endpoints are on ring three about 5. Their opposite vertex 3 is present, and the other common neighbor is a new label. Call it 91.

Write m for their midpoint, u for the unit vector from 20 to 19, v = 3−m and n = u × v. The four charts

    91 = m + (d (1−t²) v + 2s t n)/(1+t²)
    0 ≤ t ≤ 1,    d,s independently ±1

cover the whole circle. For d = 1 and t = 0 the new tip would coincide with 3. In determinants involving both labels for d = 1, replace 91−3 by s n − t v. The removed factor 2t/(1+t²) is positive for t > 0. This makes the check uniform right up to the forbidden endpoint.

Test an edge ij against a triangle abc with disjoint labels. Write [abcd] for det(b−a,c−a,d−a). A crossing is certified when the two entries in the first group have the same strict sign, and all three in the second have the same strict sign.

    [abci], −[abcj]
    [ijab], [ijbc], [ijca]

Indeed the segment straddles the plane and the three barycentric coordinates of its intersection are proportional to the second group in cyclic order. A single zero among otherwise strictly signed entries allows contact at a vertex or edge, which is forbidden too. The replay uses the following two joint tests to include tangencies.

* For 2–3 and 2–17 against the new triangle the first entry is identical. When the second entries have opposite strict signs and the barycentric tests both pass, at least one edge meets the triangle, including equality at 2.
* For 19–91 against triangles (3,4,18) and (4,18,32), the common barycentric determinant is [19,91,4,18]. When the remaining two determinants are strictly negative on one face and strictly positive on the other, and both straddles pass, this determinant can have either sign or vanish.

The verifier closes all four charts in 54 leaves. The six individual tests account for 23, 5, 4, 1, 3 and 14 leaves in program order. Each joint test accounts for two more.

## Reopening the edge

Change only vertices 72 and 73 in the link at 18. Project (−587,1544,−767)/1000 on the circle for 18 and 71, then use the positive intersection for 18,72,19. Project (−839,581,−277)/1000 for 19 and 20 to add 91. The same parameter interval works. Center 18 keeps ten long chords. All 7,260 pairs of 121 faces pass, with 8,173 partitions. This proves that a failure with an entire boundary frozen can disappear after changing two adjacent tips.

The [four-ray exclusion and two-vertex refit](long_straight_19.md) settle the next question. Closing 19 requires going back to the ten original stars. An iteration would additionally have to control which later closures can be made without disrupting earlier separation.

```sh
python3 -BS long_straight_slit.py
python3 -BS long_straight_collar.py
python3 -BS long_straight_collar_stop.py
```
