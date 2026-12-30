# Period two gets a triangle on every edge

30 December 2026 · Proof draft for independent review · [Exact replay](long_relay_pair.py) · [Exclusion trees](long_relay_cells.json) · [Why period one fails](long_relay_rim.md)

Keep the nine positions of the previous obstruction. **Alternating the T positions is enough to put a unit triangle across every boundary edge** in the repeating two-ring tails. Thus two is the minimum period along c for this edge attachment on the fixed template. This is a period of the positions relative to the translating centers. No global symmetry of the branched complex is asserted.

Five different two-step choices work. In the first, after fixing the new triangles, one of the fourteen remaining stars per two heights can be completed. It is H at odd heights, and all those completions fit simultaneously. Each of the other thirteen is excluded even for one occurrence in the interior of these tails with all the edge triangles fixed. This locates the next refit. A third ring needs all fourteen.

Run after the [two-ring checks](long_relay.md) with Python 3.10+.

    python3 -BS long_relay_pair.py --all

## Construction

Use the notation, orientations, fastest schedule and cutoffs in [the rotation test](long_relay_rim.md). Rotate the refitted T about the line W + ℝc by the positive-chart rational rotation with parameter 0.005 at even m and −0.402 at odd m. H is the negative sphere intersection in the order W,T,T−. This fills the same three W faces as before. For the edge list in that note the apex parameters (s,ε) are

| Edge | Even m | Odd m |
| --- | --- | --- |
| T H | −0.75355, − | −0.53171, − |
| H T− | −0.80978, + | −0.70021, + |
| L M | 0.02, + | 0.02, + |
| M N | 0.20, − | 0.20, − |
| N I | 0.22, + | 0.22, + |
| I J | −0.14, − | −0.14, − |
| J L+ | −0.76, − | −0.76, − |

Write U₀,U₁ for the first two edge apices. Close H at odd m with the three triangles on the path U₀,U,V,U₁. Choose U by the same circle formula on H U₀ with parameter 29/36 and negative sign. V is the positive unit sphere intersection on H,U,U₁. The path uses the missing faces of the seven-cycle at H. In full-band order U₁ is the private child of T− next to H. V is the apex over H U₁ and U is the private child of H. Thus these additions use fresh labels.

The same interval checks verify the bounds before and after the additions. The H completion can start two heights farther inside the tail. All interaction shifts are covered by the previous bounds, now testing both starting parities. For the first fit including H the count is 333,964 face pairs. The other four fits, listed in the code, have 292,798 pairs each with edge triangles alone.

## Exclusions

The orientation of each gap is fixed by the two incident edge apices, given in `fans`. The witnesses are for the 22 faces per height before closing any H. For a concrete domain take j,r ≥ 12 and m ≥ r+55. This includes all the required neighboring triangles after the shifts in the data. The first two shifts in each test count 2a steps and b steps. The third is the absolute c index in the representative with center at height 0 or 1. Translate the whole finite test by an even multiple of c.

* T,L,N have five faces each at this stage. For L the two end spokes are farther apart than √3. For two unit spokes with a common unit neighbor on the center sphere both have component 1/2 toward it, so their distance is at most √3. For T and N there are exactly two signs of the sphere intersection each. A strict piercing excludes every sign at both parities.
* H,M,I,J have four faces, leaving two free spokes x,y. Use [the same rational quarter circles and subdivision](long_rim.py) for x and y. For a unit end spoke u the choices have center u/2 and radius √3/2 perpendicular to u. The positive-weight quadratic arcs have controls offset by e, e+f, f for orthogonal radii e,f and weights 1,1,2. Four arcs cover a circle. Their tensor products cover both free spokes. A strict sign for x·y−1/2 on all nine control pairs rules out the distance. A signed volume for any new triangle is affine separately in the two spokes, so the same criterion certifies strict piercing. If the old triangle shares the center, the checker may first double that triangle about it. A piercing still implies a genuine unwanted intersection by shrinking the intersection point toward the common center.
* Two cells at even H use a further test to cover a crossing directly on an old edge. Let r,s,w be consecutive rays from H toward W,T−,U₁. For columns [x,y,−r,−s] and [x,y,−s,−w] take the alternating maximal minors. Omit the coefficient of −r in the first and of −w in the second. The two omitted coefficients are opposites. If all six retained coefficients have one strict sign, in one of the matrices the omitted one has that weak sign as well. Its kernel vector proves that the open positive cone of x,y meets the old two-face fan, possibly on s itself. The intersection is nonzero by independence of x and y in a valid face. Scaling down gives the forbidden meeting. The six tests are again separately affine.

The seven continuous exclusions have 112 initial boxes and 107 four-way subdivisions, giving 433 terminal boxes. There are 233 distance tests, 198 ordinary piercings and two paired tests. The remaining six exclusions are the two chord bounds and eight isolated sign tests. These conclusions fix all the new edge tips. Moving those tips requires fresh tests.
