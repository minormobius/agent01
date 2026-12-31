# Six long chords at every center of an infinite path

31 December 2026 · [Exact verifier](long_straight_chain6.py) · [The local lower bound](long_straight_six.md)

**Theorem.** The union of the closed vertex stars along a certain two-sided infinite path in the simply connected {3,7} tiling has an injective facewise-affine unit placement in three dimensions in which every path center has exactly six long chords. Both examples have two long chords of cyclic separation two. Thus each center has the minimum of two marked edges. These edges start three places apart in case A and one place apart in case B. Neither marked edge lies on the center path in these two examples. Thus even arbitrarily long strings of adjacent full stars need not improve the lower bound of six at any path center.

## Which strip is being placed

In the regular hyperbolic model choose a directed edge. At successive vertices turn through three and four sectors alternately from the ray pointing back along the path, always measuring in the same orientation. Continue in both directions. The smaller angle between the incoming reverse ray and outgoing ray is 6π/7. The strip consists of all triangles incident to any path vertex.

Here are details ruling out unintended identifications. Take curvature −1, edge length s and C = cos(2π/7). The hyperbolic cosine law gives cosh(s) = C/(1−C). In particular cosh(s) > 3/2 since C > 3/5, as also follows from the unique positive root of 8C³+4C²−4C−1 = 0.

Successive edge bisectors are disjoint. In the hyperboloid model at a common vertex, their unit spacelike normals pointing toward the two neighbors are (sinh(s/2), R u) and (sinh(s/2), R v), where R = cosh(s/2), u,v are unit tangent directions, and the time component has negative sign in the inner product. The normals have inner product

    1 − (1 + cos(π/7)) R² < −R.

Indeed R > √5/2 and cos(π/7) > √3/2. By the hyperbolic distance formula for ultraparallel lines their distance exceeds s/2 and their outward half-planes are disjoint. Thus the forward half-planes nest along the path. Centers at least three steps apart are farther than 2s, adding the two end distances s/2 and at least two intervening gaps. Their stars are vertex-disjoint.

At distance two the centers are farther than s by the cosine law. The middle center is their only common neighbor. A second intersection of their radius-s circles would be its reflection across the line of centers. The angle between these two candidate rays at either end is twice a base angle of the isosceles triangle with apex 6π/7, hence less than π/7. Two tiling rays cannot be so close. Consecutive centers share exactly their two incident triangles on the common edge, since the two third vertices already exhaust the radius-s circle intersections.

## Three-dimensional construction

Use the star formula in the [six-chord proof](long_straight_six.md), with the four guides in each row below. Both use the positive last branch. Labels run from 0 to 6 around the star. Write O for its center at zero and pᵢ for its neighbors.

| Case | Four guides in order | Path labels i,j | Axial advance per two steps, approximately |
|---|---|---|---:|
| A | (0,0,1), (0,1,0), (0,0,1), (1,0,1) | 0,3 | 0.954504 |
| B | (1,0,−1), (0,1,0), (1,0,−1), (0,1,−1) | 1,5 | 0.729613 |

For k = i or j let nₖ = pₖ₋₁ + pₖ₊₁ − pₖ. Define

    Hₖ(x) = pₖ − x + 2 nₖ (nₖ · x) / (nₖ · nₖ).

This half-turn exchanges O and pₖ and swaps the two flanking points pₖ₋₁ and pₖ₊₁. Indeed each flank has dot product 1/2 with pₖ. The sum of their displacements from the edge midpoint is nₖ, perpendicular to the edge. The displacements have equal length, so reflection along their sum exchanges them. The denominators are positive in the replay.

Starting with the identity frame at a center, compose on the right by Hᵢ,Hⱼ,Hᵢ,Hⱼ,… in one direction and Hⱼ,Hᵢ,Hⱼ,Hᵢ,… in the other. Each adjacent pair agrees on the two shared faces and reverses the local order along the shared edge as required. The local cyclic numbering therefore realizes the stated alternating turns. All centers see a congruent copy of their original seven-star.

## Checking infinity

The unit normal N to both axes can be signed so that h = N · (pᵢ − pⱼ) is positive. Each linear half-turn negates N. For a word starting with i the center advances along N by mh after 2m steps and by mh + N · pᵢ after 2m+1. Restarting with j reverses the choice of N. In both cases and both directions the exact enclosures give

    3h + min(0, N · p_first) > 2.

Every star lies in its closed unit ball. Thus it suffices to compare the reference star with the first five stars in each direction. Every pair of stars reduces to such a comparison or to strict separation by the axial coordinate.

For each direction the 245 face pairs give two identical faces, six shared-edge tests, 22 shared-vertex tests and 215 disjoint tests. Common faces agree by the exact isometries. Distinct equilateral apexes over a common edge give precisely that edge as intersection. At one shared point the four signed minors have both strict signs. The remaining pairs have a strict gap on a separating axis. The isolated star verifier also runs for each guide set.

```sh
python3 -BS long_straight_chain6.py
```

Only the path centers are required to have full stars. Additional faces beyond the two boundaries would impose new separation constraints. The proof does not extend the strip to the whole tiling.
