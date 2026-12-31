# Exactly three ways to attain the six-chord minimum

31 December 2026 · [Exact enumeration and examples](long_straight_types.py) · [Six-chord theorem and geometric facts](long_straight_six.md)

**Theorem.** For a simple link of seven unit equilateral triangles in three dimensions, exactly three patterns of six long chords are possible up to rotation and reflection. There are 35 labeled patterns. A chord is long when its length is **strictly greater than one**. Short includes equality. Write ij for the pair of neighbors i and j in cyclic order about the center.

| Long pairs, canonical labeling | Marked rays | Labeled versions |
|---|---|---:|
| 02 03 04 14 15 35 | 1,4 | 14 |
| 02 03 15 24 35 46 | 1,3,4,5 | 14 |
| 02 04 13 15 25 36 | 1,2 | 7 |

In particular the number of marked edges of a sharp star is even. An edge is marked when the two opposite vertices of its incident faces are farther than a unit apart.

## A test that applies at every star

For any cyclic labeling, **at least one of 04, 13, 14, 15, 25, 35, 46 must be long**.

Use the two geometric facts in the [lower bound proof](long_straight_six.md). Put the center at the origin and use the seven unit position vectors. Write [ijk] for the sign of their determinant. For disjoint unit link edges ab and de, write ab/de if ad, bd and be are short. By Fact 2 this implies that [bda] and [bde] have strictly opposite signs.

Here is a containment test that also handles zero determinants. If [ijk] is nonzero and replacing any one of its three columns by p gives zero or the same sign, Cramer's rule puts p in the nonnegative cone of i,j,k. If all three are in the closed unit cap about t, the unit vector p must be strictly inside the cap unless it equals one of those vertices. Indeed, normalizing a convex combination of distinct unit vectors strictly increases its positive dot product with t.

Suppose the seven specified chords are short. Use 01/43 to choose orientation with [014] positive. Applying Fact 2 gives the following table. Every row uses only the assumed short chords and unit edges.

| Edges | Sign relation |
|---|---|
| 01/43 | [014] = [134] |
| 21/34 | [123] = [134] |
| 01/45 | [145] = −[014] |
| 21/54 | [125] = −[145] |
| 23/54 | [235] = [345] |
| 34/56 | [456] = −[345] |

Thus [123], [125], [134] are positive and [145] is negative. We claim [345] is positive. If it were negative then [235] would be negative too.

* If [135] ≥ 0, replacing the columns of 125 by 3 gives signs [325], [135], [123], all nonnegative. The cap about 2 contains 1,2,5 while 3 has distance one from 2.
* If [135] < 0, replacing the columns of 145 by 3 gives [345], [135], [143], all negative. The cap about 4 contains 1,4,5 while 3 has distance one from 4.

Both alternatives violate the containment test. Thus [345] is positive and [456] is negative.

Now 1,6 both lie in the common unit caps about 4,5. They are strictly on the same side of the 45 great circle since [451] = [145] and [456] are negative. Fact 1 gives **16 strictly short**. This permits the three remaining applications of Fact 2.

| Edges | Sign relation |
|---|---|
| 06/45 | [046] = [456] |
| 21/56 | [156] = [125] |
| 01/65 | [016] = [156] |

So [046] is negative while [156] and [016] are positive. If [146] ≥ 0, replacing the columns of 014 by 6 gives [614], [064], [016], all nonnegative. The cap about 0 contains 0,1,4 while 6 has distance one from 0. If [146] < 0, replacing the columns of 145 by 6 gives [645], [165], [146], all negative. The cap about 5 contains 1,4,5 by the assumed bound on 15, and 6 is at distance one from 5. Both alternatives are impossible, proving the test.

## Exhaustion and sharpness

Enumerate the 3003 choices of six long pairs among the fourteen nonedges of the link. Reject three consecutive short entries in the interleaved chord list of the lower bound proof. Also reject a pair at distance at least one whose common closed caps contain three other vertices at pairwise distances at least one, by Fact 1. For this rejection use only unit edges and known long pairs as lower bounds. Up to dihedral symmetry five possibilities remain. The two additional ones are

    02 03 05 16 24 36
    02 03 05 24 26 36

Both violate the new test in the displayed labeling. The surviving three each have a witness. In table order use the four guides below and the positive closing branch of the star construction in the lower bound proof, allowing cyclic relabeling and reversal.

    (2,1,2)   (1,3,0)   (0,2,−3)   (2,2,0)
    (1,1,2)   (1,2,0)   (2,0,−1)   (2,−1,1)
    (2,0,−1)  (1,2,0)   (1,0,−1)   (0,2,−1)

The exact replay checks the lengths, separation and three distinct symmetry classes.

## Joining across a marked edge

There is a marked edge with **six** long chords at one endpoint and **seven** at the other. Set the centers to the origin and (1,0,0). The two opposite vertices have coordinates (1/2, √(3/4−h²), ±h) with h = 511/1000. Their distance is 511/500. Each link starts at the other center, follows the positive opposite vertex, adds three rays by circle projection and a fourth by a signed three-sphere intersection, and ends at the negative opposite vertex. For the second link reflect the construction by x ↦ 1−x. The code contains the guides and checks all 66 pairs of the twelve distinct triangles by the [disjoint support test](long_straight_cover.md).

```sh
python3 -BS long_straight_types.py
```

**Open.** Can a marked edge have six long chords at both ends? The [infinite sharp paths](long_straight_cover.md) use unmarked path edges. The mixed example makes 13 the strongest possible lower bound for the sum if 12 can be excluded.
