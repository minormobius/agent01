# A triangle across every fifth-rim edge and 64 complete fans

30 December 2026 · [Placement and gap checks](long_rim.py) · [Edge obstruction](long_edge.py) · [64-fan witness](long_pair.json) · [62-fan witness](long_rim.json) · [Previous strip](long_wave.md)

**All 89 rim edges now carry their outside unit triangle simultaneously at every screw index.** There are 64 complete fans among the 89 fifth-rim centers. The other 25 cannot be completed even individually while keeping this placement fixed. The strip still has bounded width. This is neither a full sixth ring nor a proof about all placements of the tiling.

## Construction

Use Python 3.10 or later with assertions enabled. Both checks need only the standard library.

    python3 -BS long_edge.py
    python3 -BS long_rim.py

Use the second script for these records. Older scripts ignore the additional edge tips stored in `wings`. The [five-ring construction](long_five.md) first builds the stars listed in `extra` with exact circle and sphere choices. For each remaining boundary edge, project the integer guide divided by the grid onto its unit triangle circle. The checker verifies that these are precisely the remaining edges, compares every retained triangle to the full sixth-band combinatorics and checks the five-ring disk. It then tests all pairs up to relative screw index 9. Beyond that the vertical spans are disjoint. The usual separate clearance check permits Euclidean displacement .000008 per vertex for injectivity alone.

| Record | Rim edges covered | Complete fans | Full stars per step | Vertex / edge / face orbits | Pair representatives |
|---|---:|---:|---:|---:|---:|
| Previous shift | 72 | 62 | 117 | 316 / 749 / 433 | 1,780,929 |
| Rim | 89 | 62 | 117 | 333 / 783 / 450 | 1,923,525 |
| Pair | 89 | 64 | 119 | 336 / 791 / 455 | 1,966,510 |

Rim preserves the complete list of shift centers. Pair adds 137 and 65. Between rim and pair, tip 226 moves between 1.03375 and 1.03376, and 188 between .90104 and .90105. All other common types move less than .087. No retained three-parent sign changes. This compares exact endpoints only. No collision-free continuous motion is claimed.

## Why the old five-ring geometry had to move

Delete the entire sixth band. In each of the five, six, joint, swap, wave and shift records, **even a single triangle across edge 138–139 is impossible**. The same holds for 85–138 in the last four records. The ten exclusions use only 15 old vertices in total, within three steps of 52 and five of the marked spine vertex, all at index zero. Each coordinate of each tested occurrence may vary by 1/2000 while keeping the old unit triangles. For shift the verified radii are larger, 1/300 on 138–139 and 1/800 on 85–138. Both triangles occur in rim, a positive control.

For an old triangle with edge a,b and apex z = vertex 52, let m = (a+b)/2 and g = (b−a)×(z−m). The new tip T ranges over two closed semicircles, with η = ±1 and 0 ≤ s ≤ 1,

    T = m + [((1−s)²−s²)(z−m) + 2ηs(1−s)g] / [(1−s)²+s²].

At s = 0 two distinct vertices coincide. Everywhere else we prove a forbidden intersection. Write V(r,s,t,w) = det(s−r,t−r,w−r). For segment p,q against triangle a,b,c the five [Cramer numerators](long_wave.md#two-circle-obstruction), in order, are

    V(a,p,b,c), −V(a,q,b,c), V(a,p,q,c), V(a,p,b,q), −V(p,q,b,c).

A common strict sign puts an interior segment point in the opposite triangle interior. Each expression L(T) is affine by alternation. Clearing the positive semicircle denominator gives quadratic Bernstein controls L(z), η times the linear part of L applied to g, and L(2m−z). This also covers a constant expression with middle coefficient zero. At z a repeated vertex gives exact zero. Subdivide by midpoint averaging. On a branch starting at zero the first coefficient may vanish because only s > 0 remains to test.

Sometimes the piercing changes faces. In a two-test leaf each test has four strict signs, including both segment numerators. The remaining barycentric numerators after sign normalization are opposites of the same oriented volume, checked by sorting the four labels and accounting for parity. One is nonnegative, including at equality. Thus an interior segment point lies on the other **closed** triangle. The tested segment is never a shared edge. This rules out injectivity even on the transition between the two tests.

## All remaining fans with edge tips retained

Every exclusion below tolerates independent changes of 1/10,000,000 per Cartesian coordinate of the retained vertices used, with the required unit lengths. The checker widens positions after transporting to the referenced screw index. An extension need not respect the screw. A gap is tested without assuming completion of any other gap.

Take the center as origin and its two existing edge tips as unit vectors u,w. For one private tip x the equations are x·u = x·w = 1/2 and |x| = 1. A squared chord |u−w|² > 3 is impossible by projection onto u+w. This excludes 71 and 81 in both records. In the other one-tip cases, r = |u+w|² > 1 and n = u×w is nonzero. Both possibilities

    x = (u+w)/r ± n sqrt((1−1/r)/|n|²)

have certified strict piercings against retained triangles.

For two private tips x,y we need x·y = 1/2. On the first circle let c = u/2, take e parallel to u crossed with the vertical axis with length √3/2 and set f = u×e. Positive norms are checked. For (l,h) equal to (−f,e), (e,f) and their negatives, the four closed arcs

    x = c + [(1−t²)l + 2t h]/(1+t²),   0 ≤ t ≤ 1,

cover the circle. Use the same construction around w for y. The rational quadratic controls are c+l, c+l+h, c+h with weights 1,1,2. Subdivision by de Casteljau in homogeneous coordinates preserves positive weights. Each point is a convex combination of its controls. Both x·y−1/2 and each Cramer numerator are affine separately in x and y, by the signed volumes above. A common strict sign across the nine control pairs therefore certifies a distance mismatch, or across all five rows and all nine pairs certifies a piercing throughout the box.

| Record | Gaps | Chords | One-tip signs tested | Two-tip centers | Splits | Distance leaves | Piercing leaves |
|---|---:|---:|---:|---:|---:|---:|---:|
| Rim | 27 | 2 | 16 | 17 | 141 | 328 | 367 |
| Pair | 25 | 2 | 14 | 16 | 116 | 282 | 322 |

The [rim](long_rim_cells.json) and [pair](long_pair_cells.json) files store preorder trees for all 16 chart pairs at each two-tip center. Code −2 visits all four children, −1 tests distance and nonnegative codes index a piercing witness. Each witness lists the new face along the fan, edge code and lifted retained face. Codes 0 through 2 use edge j to j−1 of the retained triangle and 3 through 5 use the new triangle with j reduced modulo three. The checker verifies membership and consumes the entire stream. As a control both old exclusions at 65 and 137 fail on the refitted coordinates even after deleting their new private tips.

## Reproducing the search

The [refit](long_cap.py) first adds 227, 174, 154 and 192 one at a time, moving other vertices jointly, then inserts the remaining 13 tips directly. The second run starts at rim and refits 137 followed by 65. The script includes the successful initial guesses. With NumPy, SciPy and a C++ compiler, use fresh output paths.

    g++ -std=c++17 -O3 -fPIC -Wall -Wextra -shared long_contact.cpp -o /tmp/seven-contact.so
    export OPENBLAS_NUM_THREADS=1
    python3 -B long_cap.py /tmp/seven-contact.so /tmp/rim.json
    python3 -B long_cap.py /tmp/seven-contact.so /tmp/pair.json --pair
    python3 -B long_cover.py long_rim.json /tmp/rim-cells.json
    python3 -B long_cover.py long_pair.json /tmp/pair-cells.json

Both placements reproduced byte for byte here. Floating-point search may vary by platform. The proof uses only the saved inputs and integer enclosures. The next question is which gaps in pair still force changes **inside the first five rings** when both incident edge tips can move freely and all sixth-band faces are discarded.
