# Two simultaneous completions with every boundary edge covered

30 December 2026 · Proof draft for independent audit · [Exact replay](long_relay_n.py) · [Fixed tips](long_relay_n.json) · [Free tips](long_relay_n_free.py) · [Free-tip trees](long_relay_n_free.json)

**Odd N now closes alongside odd H throughout the packed tails.** The two heights together still have all fourteen new edge triangles. The key was to change the last two vertices of the [six-face obstruction](long_relay_free.md) at alternate heights. The inner stars and every complete two-ring disk of the [cubic construction](long_relay.md) survive.

Use the [original paired fit](long_relay_pair.md) as the reference for all unchanged parameters. Run with Python 3.10+ and assertions enabled.

    python3 -BS long_relay_free.py
    python3 -BS long_relay_n.py
    python3 -BS long_relay_n_free.py

## Construction

Write C for the [edge rotation](long_relay_free.md#six-faces-on-eight-vertices) with last argument 64. At odd heights set

    I = C(D,N,P,31,64)
    J = negative unit sphere intersection on D,I,L+c
    u = C(M,N,P,−34,64)
    w = C(N,I,D,47,64)
    Y = negative unit sphere intersection on N,u,w.

In particular J is still a unit away from L in the next block. The new edge tips u,w over MN,NI are x3,x4 in the replay. Add the triangles NuY and NYw. Around N the cycle is M,P,D,I,w,Y,u. In outward band order u is the apex over MN and w is the private child of N adjacent to I. Y lies over Nw in the next band. These are distinct from the tips completing H on the other side. The two sphere choices have strictly positive radicands. All unit constraints follow from the circle and sphere definitions.

Keep both edge tips next to H and the odd H completion. The other changes to the [edge table](long_relay_pair.md#construction) use the same parameter and sign convention.

| Edge | Even height | Odd height |
| --- | --- | --- |
| LM | unchanged | −0.05, + |
| IJ | unchanged | −0.80, + |
| JL+ | −0.48, + | −0.32, + |

The check on LM matters. A scan with step 0.02 missed the viable odd-height choice. The certificate uses the exact fraction −5/100.

## Joining the new blocks to the infinite construction

Take the fastest schedule. Start from the fifteen-face two-ring blocks with the first alternating T,H fit. Use these nested regions, with the stated inequalities for every index in a region.

1. For j,r ≥ 8 and m ≥ r+40 make the odd I,J change. Only the three old faces DNI, DIJ, DJL+ at that height involve those labels. All other old positions and incidences are unchanged.
2. For j,r ≥ 16 and m ≥ r+56 add the seven edge triangles per block and the odd completions. No edge tip is needed outside its block to make these two completions. All possible interacting old blocks are already in the first region.

All new coefficients relative to the row center lie strictly between −3 and 3 in the a,b,c basis, including the moved I,J. The [separation bounds](long_relay_rim.md#1-placements-and-scope) therefore apply to both regions. The possible relative shifts are 2i a + j' b + d c for |i| ≤ 2 and |j'|, |d| ≤ 5. This also explains the buffer, since m−r can decrease by at most ten. The outermost changes remain beyond the strip, the first and second rays and the other quadrant.

There are 22 and 27 triangles in the two repeating blocks. The integer replay compares 362,783 pairs using the two starting parities. For the transition at the first cutoff it additionally compares the three changed old faces against all fifteen *original* faces in each other potentially interacting block. This gives 3 × 15 × (5 × 11² − 1) = 27,180 comparisons. Within the changed block the replaced faces are gone. Internal comparisons are already in the repeating check. Outside, the original two-ring checks apply. Thus the refit needs no periodic boundary condition at the cutoff.

## Why the same N closure cannot repeat at consecutive heights

There is a short obstruction independent of the W side. Place the refitted D,J,L+c triangle at one height and the same refitted N closure one step higher. The open edge from N+c to Y+c pierces the interior of that triangle. In the order shown, all five signed Cramer numerators in test 3 are strictly negative. The replay allows independent coordinate errors of 1/10,000 at these points. Thus along any row this particular closure has upper density at most one half, attained here. To place two adjacent completions, at least one must depart from the indicated positions. This does not exclude adjacent completions in general.

## What remains blocked

Take j,r ≥ 24 and m ≥ r+72 so that all required obstacle faces occur. With **the fourteen edge tips fixed**, odd H and N are precisely the two possible completions per pair of heights. Each of the other twelve fails individually even if the extra H and N faces are omitted. Apply the [fixed-tip proof](long_relay_pair.md#exclusions) to the new coordinates. Five centers have two isolated signs each, all ten rejected. The other seven use 112 initial products and 82 four-way splits, with 184 distance, 172 strict piercing and 2 paired crossing leaves.

Now **drop the entire outer addition**, keeping just the refitted fifteen-face blocks. The following bounds concern one occurrence at a time. A success also works simultaneously with all its translates of the indicated parity.

| Height | Possible together | Excluded even alone | Undecided |
| --- | --- | --- | --- |
| Even | — | T,L,N,I,J | H,M |
| Odd | H,N | T,L,M,I,J | — |

Even N still contains exactly the six-face obstruction. The [other nine certificates](long_relay_n_free.json) use the [same full-circle method](long_relay_free.md#the-ten-exclusions) with both parities now checked separately. These nine allow coordinate errors of 1/100,000,000 under the same unit constraints. There are 324 strict and 16 paired rejections in the edge covers and 211 side rejections before pairing. The 1,674 initial products and 854 binary splits give 2,528 terminal boxes. These comprise 1,661 distances, 388 side and 206 middle piercings, 183 paired middle tests and 55 direct plus 35 paired self-crossings.

Thus the maximum number per two heights on this particular inner geometry is between two and four when the new tips can move. A third ring would require all fourteen. To escape the even N obstruction the next refit should change the P fan as well. In particular varying L changes the unit constraints on M and on the preceding J. Coordinate those choices with I on both parities and test the six-face chain first. Even H and M are the remaining questions for the present geometry. The unmodified strip E still has its own [earlier exclusions](long_choices.md).
