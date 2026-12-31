# A star with eight or more long chords is forced within two steps

31 December 2026 · [Exact replay](long_straight_forced.py) · [Marked-edge theorem](long_straight_thirteen.md)

**Theorem.** Take a vertex of the simply connected {3,7} tiling and all 29 vertices at graph distance at most two from it, including the vertex itself. In any injective three-dimensional unit placement of their closed stars, at least one of the 29 has **eight or more** pairs of neighbors at distance strictly greater than one.

Consequently in a hypothetical placement of the whole tiling every vertex lies within two steps of such a star. In particular the number of these stars within distance r+2 of a given point is at least the size of the radius-r vertex ball divided by 29. This is a counting statement in the intrinsic graph.

## Letters on each incident edge

Suppose all 29 stars have at most seven long chords. Each has six or seven by the [single-star bound](long_straight_six.md). Fix a consistent orientation of the abstract disk. At a vertex U label its neighbors cyclically 0 through 6. Assign to ray i one of three letters.

* **a** means unmarked. The two opposite vertices are within unit distance of one another.
* **b** means marked, but none of the three conditions of Section 1 in the [sector proof](long_straight_thirteen.md) applies after shifting i to 0.
* **c** means marked with at least one such condition.

Both ends agree on marked status. By the sector proof two c's cannot meet. Thus the allowed ordered pairs are aa, bb, bc and cb.

Record also the sign of the determinant of the three rays to neighbors i−1, i, i+1, using uppercase for positive. As in the [sign proof](long_straight_words.md), take the signs after one sufficiently small generic perturbation of the finitely many vertices. The length classes and letters are those of the original placement. Every exclusion used in that proof persists in a neighborhood and the perturbation is used only to choose nonzero signs.

**Case must agree across each edge.** At the U end of UV the determinant has columns B−U,V−U,A−U for the two flanks B,A. At the V end the columns are A−V,U−V,B−V by coherent orientation. The determinants are identical by column operations, also after the common perturbation.

## Local enumeration

The [single-star program](long_straight_words.py) gives all lists of up to seven long chords that pass its necessary conditions. Keep every surviving determinant sign assignment on the seven consecutive triples. Specifically, prescribe the first triple positive up to simultaneous reversal. At each following triple try both signs and impose the corresponding equality or inequality with the first sign. Each partial choice must pass the same Boolean sign test. This produces 27 entries before taking cyclic shifts, reversals of the list and simultaneous changes of case. These operations include both choices of handedness. The resulting set W has 616 distinct seven-letter words. Any actual oriented star in the assumed patch has a word in W. No realizability of the full alphabet is assumed.

## Seven copies of one sector

Write O for the central vertex, F for one first-ring vertex and use − and + as suffixes for the preceding and following sectors in cyclic order. In the second ring D is the tip over F−,F. It is followed by two private neighbors E,H of F and then the tip D+ over F,F+. These are the usual first two coronas. Attaching the edge triangles and completing the seven-fans gives a disk with boundary angles 4π/7 or 6π/7 in the regular hyperbolic metric. Development is injective by local convexity and the minimizing-geodesic argument of the [strip proof](long_straight_cover.md), here on a compact disk.

The relevant consecutive neighbors at each vertex, starting at position zero of its word, are

| Vertex | Neighbors in order |
|---|---|
| F | F+, O, F−, D, E, H, D+ |
| D | E, F, F−, H− |
| E | H, F, D |
| H | D+, F, E |

At D,E,H leave the remaining entries unconstrained outside the two rings. Use a triple of letters as the state at each sector boundary. The incoming letters were chosen at F−, F−, H− on their edges to F, D, D respectively. The outgoing ones are chosen at F, F, H on their edges to F+, D+, D+.

For each of the six possible letters s at O on OF, make a 216 by 216 Boolean matrix M(s). Its entry from one state to another is true exactly if words at F,D,E,H in W realize that transition subject to letter compatibility. For a fixed word w at F, test w₁ against s and w₂ against the first incoming letter. At D enumerate length-four prefixes, matching positions 1,2,3 against w₃ and the last two incoming letters. Pass position 0 along to E. At E and H use the analogous length-three prefixes, matching the incident letter at F and the previous position 0. Output w₀, w₆ and H's position 0. The program stores the sets of reachable states as integer bit masks.

The three matrices for a,b,c have respectively **3392, 2889, 531** true entries. Uppercase gives the same counts. For every one of the 616 choices of central word, compose its seven matrices by Boolean multiplication in order. Any placement must return to its starting state. **All 616 products have zero diagonal.** This contradiction proves the theorem.

## Checks and limit

```sh
python3 -BS long_straight_forced.py
```

The replay needs only the standard library. Erasing fold signs permits closure. Retaining them and allowing eight long chords gives 2184 words and 119 returning states for the test word ACaACAa. These controls concern compatibility only. They do not supply an embedded example or show optimality of the radius. A separate development check encoded all 29 word choices and their incident edges directly in a Boolean satisfiability problem. It too rejected the bound seven and accepted the relaxed bound eight.

This rules out an entire surface made solely of stars with at most seven long chords. There is no contradiction yet for the unrestricted surface.
