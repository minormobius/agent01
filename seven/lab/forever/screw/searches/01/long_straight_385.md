# A full set of sixth-ring bridges for the shrinking family

31 December 2026 · Computer-assisted proof draft · [Verifier](long_straight_385.py) · [Rational data](long_straight_385.json)

**All 385 bridges fit together.** Start with any injectively placed exact unit fifth disk within coordinate distance 0.000003 of the [reference P](long_straight_disk5.md). One can keep the entire fourth disk, change exactly 30 of the 385 fifth-ring positions and attach one new unit triangle across each boundary edge. The resulting patch is injective and has 1,002 vertices, 2,233 edges and 1,232 triangles.

This gives an upper bound of 30 against the previous [lower bound of 12](long_straight_gates6.md#counting-necessary-changes-even-when-the-witnesses-overlap). It applies to **every** positive k up to 10⁻⁶ in the shrinking construction. The placements can be chosen continuously. The full sixth ring still requires 623 vertices and 1,008 triangles to close the stars between consecutive bridges.

## Finding the six missing triangles

Start with [379 bridges](long_straight_gates6.md#attaining-four-for-indices-2-and-5). Four fifth-ring sites have changed. I searched consecutive segments of the fifth ring, placing each released vertex with two or three already placed neighbors. For two neighbors the search samples the circle, and for three it tests both sphere intersections. It then rotates a new triangle about each released boundary edge, testing against the retained patch and the other new triangles.

The solutions for different segments interfere even when their vertices are disjoint. The first joint attempt crossed the triangle (43,277,445) and a bridge along 277–445 with the proposed triangle across 252–396. Rebuilding 277,445,446 and four adjacent bridges cured the collision. The final changes after 379 are as follows.

| Newly bridged edges | Fifth-ring sites released |
|---|---|
| 278–382, 279–382 | 277, 278, 279, 382, 444, 445, 446, 447, 598 |
| 332–525 | 331, 410, 524, 525 |
| 339–409 | 339, 340, 409, 470, 582, 583 |
| 570–571, 252–396 | 252, 253, 396, 490, 491, 570, 571 |

## Why the repair works throughout the entire input box

The final proof uses the rational coordinates in units of 10⁻²⁴ independently of how the search found them. The 26 released fifth-ring sites, 24 old bridge tips and six new tips are the 56 free sites. Exactly 20 fixed sites are adjacent to them. All 20 are unmodified sites of P with displacement bounded by D = 3 × 10⁻⁶. This matters because other positions on the 379-bridge patch can have larger variation.

Use half squared lengths minus 1/2 on the 124 affected edges. As in the [moving approximation proof](long_straight_disk5.md#a-quantitative-correction-to-a-moving-approximate-solution), let F denote their residual at the reference, J and K the derivatives in free and fixed variables, and B a rational approximate right inverse of J. Integer interval checks give

    ‖F‖ < 10⁻²²,     ‖B‖ < 15,     ‖BK‖ < 13,
    ‖I−JB‖ < 10⁻⁶,   ‖K‖ ≤ 2.

For fixed displacement e set z = B(t−Ke), w = (e,z), and Nᵢⱼ(w) = |wᵢ−wⱼ|²/2. For ‖t‖ ≤ T = 10⁻⁸ we have ‖w‖ ≤ 15T + 13D < R = 4 × 10⁻⁵. The map

    t ↦ (I−JB)(t−Ke) − F − N(w)

has norm below 10⁻⁶(T+2D) + 10⁻²² + 6R² < T and Lipschitz constant at most 10⁻⁶ + 12R × 15 < 1. At the fixed point all unit equations hold exactly, and the solution varies continuously with e.

A single R box is too wide for three of the separation tests. For each free scalar coordinate j use the sharper inequality

    |zⱼ| ≤ T ∑ᵢ |Bⱼᵢ| + D ∑ᵢ |(BK)ⱼᵢ|.

The [matrix checker](long_straight_transfer.py) returns upper bounds for these individual row sums with the same rounding corrections as for the maxima. On these enclosures the verifier confirms displacement of all 26 sites and checks all **81,430 affected pairs and 81,958 partitions**. Every other pair inherits its separation. The boundary-edge comparison checks the entire set of new faces and the distinctness of all tip labels.

After the [fifth-disk proof](long_straight_disk5.md) and [lower bound](long_straight_repair6.py), run `python3 -BS long_straight_385.py` from this directory. This includes the 377 and 379 bridge replays. To reuse the enclosures and faces take `w, g = complete(*repair(*start()))` with all three functions from the verifier. The first 847 faces form the fifth disk. The next 385 are bridges.

The next question is whether all 147 gaps requiring one vertex and 238 requiring two can close together while preserving the shrinking family. Individual bridge freedom does not ensure compatibility of adjacent fans.
