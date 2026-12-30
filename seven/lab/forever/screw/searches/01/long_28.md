# Exactly 28 of 34 one-private-tip fans on the fixed five-ring strip

30 December 2026 · [Proof replay](long_28.py) · [28-fan placement](long_28.json) · [Exclusion cells](long_28_cells.json) · [Parent placement](long_rim.md)

**Delete the entire sixth band of the 64-fan placement, keeping only its five-ring strip.** The 89 rim centers split into 34 requiring one private tip and 55 requiring two. A private tip belongs only to the fan at that center. Two other new tips sit across the incident rim edges and can also be used by the neighboring fans. Allow all three new points of a one-private-tip fan to vary freely subject to the unit edges and injectivity.

**Exactly 28 of the 34 can be completed together.** The same six fail even in isolation, with no symmetry assumption on the extension. The maximum applies to the specific five-ring geometry inherited from [pair](long_pair.json). The parent placement uses 25 of these 28 plus 39 two-private-tip centers. The new placement realizes all 28 but does not retain the 39. Even allowing redesign of the entire sixth band, the fixed inner strip can therefore support at most 83 of the 89 centers at any one index. Attainability of 83 does not follow.

## Lower bound

Run the following here with Python 3.10 or later and assertions enabled. Only the standard library is needed.

    python3 -BS long_28.py

The checker compares the entire five-ring prefix of integer guides and signs before reconstructing both records. The lower-bound record has 228 vertex, 539 edge and 311 face orbits. The checker verifies the complete stars and 918,694 pairs of lifted triangles through relative index 9. The vertical rise separates every larger offset. The separate injectivity check allows .0000004 Euclidean motion per vertex.

For discovery, sample the two incident tip circles, reject outside triangles that hit the old strip, and solve for the private tip with both signs. Retain several well-separated candidate triples per center, including the existing one when present. Use a finite compatibility search, fixing one triple and removing candidates at other centers that collide with it or one of its screw copies. Backtrack on an empty list. Here the search used up to 75 triples per center. Rebuilding from the saved integer input and checking all faces removes any reliance on a sampled clearance or the search cutoff.

## Upper bound

The table gives absolute coordinate tolerances on every tested old point, applied independently in the frame at the marked index after lifting, subject to the old unit edges. The last two columns count terminal boxes in a product of two angle domains. The arc counts are upper covers and may include impossible configurations.

| Center | Tolerance | Left / right arcs | Chord impossible | Both signs pierce |
|---:|---:|---:|---:|---:|
| 55 | 1/5000 | 2 / 2 | 4 | 57 |
| 57 | 1/1000 | 1 / 3 | 0 | 24 |
| 62 | 1/10000 | 2 / 1 | 8 | 138 |
| 77 | 1/5000 | 1 / 3 | 0 | 31 |
| 81 | 1/2000 | 1 / 2 | 5 | 296 |
| 85 | 1/500000 | 2 / 1 | 0 | 261 |

First cover both semicircles of each edge by the [edge test](long_rim.md#why-the-old-five-ring-geometry-had-to-move). The former apex z is the third point on the unique old face at that edge. The checker validates every lifted old face, and divides each arc until either a crossing is proved or it lies in a listed interval. The 12 circles together use 172 strict leaves and 31 two-test leaves outside those intervals. The endpoint at z itself would identify distinct vertices.

For the remaining arcs use homogeneous quadratic controls. With a,b the edge endpoints, w = a+b−z and g = (b−a)×(z−(a+b)/2), take a listed interval [l/D,h/D], D = 256, and semicircle sign η. For (j,k) = (l,l), (l,h), (h,h), set

    A = (D−j)(D−k),    B = η((D−j)k+(D−k)j),    C = jk.
    P = (A z + B g + C w)/(A+C),    weight = A+C.

These are the three controls after affine restriction of the original semicircle parameter. This follows by substituting s = ((1−t)l+t h)/D and collecting the quadratic Bernstein coefficients of numerator and denominator. All weights are positive. Subtract the center O from each P. Let u and v denote the two actual unit spokes on the resulting arcs.

Any private tip x relative to O must have |x| = 1 and x·u = x·v = 1/2. Put r = |u+v|² = 2+2u·v. The dot products of the nine control pairs bound r by convexity in each argument separately. When r < 1, Cauchy–Schwarz contradicts x·(u+v) = 1. For the remaining possibilities the checker proves r < 4, intersects its interval with [1,4), and encloses both solutions

    x = (u+v ± 2 sqrt((r−1)/(4−r)) (u×v))/r.

Indeed the orthogonal projection onto the span of u,v is (u+v)/r and |u×v|² = r(4−r)/4. At r = 1 both signs give the unique tangent solution, included by the zero lower endpoint for the square root.

Each product cell either fails the chord test or gives a strict edge piercing for **each** possible x on one of the two middle triangles OUX or OXV, where U = O+u, V = O+v and X = O+x. All piercing witnesses are from the five-ring strip alone. The preorder codes −2 and −3 split the first and second arc respectively by homogeneous midpoint subdivision. Code −1 checks the chord. Two consecutive nonnegative indices give the two piercing witnesses, using the [same edge codes as before](long_rim.md#all-remaining-fans-with-edge-tips-retained). In total 16 initial boxes and 808 binary splits give 17 chord leaves and 807 double-piercing leaves.

The next test is to free both edge tips at the sixteen still unresolved two-private-tip centers. At such a center there is one more angular parameter before the last tip is determined.
