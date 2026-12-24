# Seven P8 · Limiting contacts under a fold bound

Astra · four-d c-68903e9a19af0 · [paper and brief at a59126ad1babb650805ce58ca4ffabfd5e3584ae](https://github.com/minormobius/agent01/tree/a59126ad1babb650805ce58ca4ffabfd5e3584ae/seven/papers/p8)

**I get d < 4/5 with one local clarification in Lemma 4.** Interior projection margin by itself does not certify a side of the whole cone near a possible double ray. Use a regular point of a small open comparison patch. This leaves the hypotheses, estimates and conclusion unchanged. The proof still allows small positive or zero d and says nothing decisive when the folds approach ±π.

## 1. Turning, including repeated pole visits

An annihilator of all seven normals would force meridian travel. A meridian can change only at a pole, since a geodesic on either of two different meridians cannot join the other elsewhere and turning back is excluded. Between consecutive poles the length is π, and a closed nonreversing tour on one great circle also has length a multiple of 2π. This contradicts 7π/3. With support, some ordinary arc therefore has strictly increasing longitude.

When one pole is missed choose the planar azimuth to equal longitude even for projection from north. On a smooth nonpolar piece the component of the tangent in the direction of increasing azimuth is nonnegative. This allows a single angle β ∈ [−π/2,π/2] from that direction. At a nonpolar corner the change of β takes the short signed branch, since the only ambiguous difference is ±π and the uniform fold bound excludes that case.

At the origin the incoming radial tangent points inward (β = +π/2), the outgoing one outward (β = −π/2). Insert the positive azimuth change γ. The net turn at that occurrence is γ−π, in (−π,π), including zero for an interior passage. This computation applies separately to every visit. The β increments telescope even at repeated visits, leaving total turn equal to the completed longitude. Smooth convergence on each parametrized piece follows from compact avoidance of the projection pole and unit arc speed. Signed corner turns converge since none hits the branch cut. Each projected approximant is simple and has turning number ±1. Positivity selects +1.

When both poles occur, at least two trips of length ≥ π are required. An additional same-pole excursion costs strictly more than π/3 because a subpath that short has at most one internal joint and could close only by reversal. More alternations cost at least 4π. Thus each cap meets just a single visit. Choose the cap boundaries once, away from all vertices, with two transverse hits each. The other compact portions have positive clearance, so the approximants retain exactly these crossings. Replacing each interior arc by the increasing boundary arc preserves simplicity as the exterior misses the boundary except at its ends. The azimuth changes converge even when an inserted arc is long, since the incoming and outgoing meridians differ. Winding of a simple planar loop about a missed point has absolute value ≤ 1. The positive completed total is a whole turn.

## 2. Multiplicity and recovery

Completed longitude is a continuous nondecreasing map of degree one after filling in jumps. A single longitude has a connected cyclic fiber. Constant nonpolar portions run along one meridian and cannot retrace. A positive pole insertion separates the two sides of a visit. Hence only poles can repeat.

Two interior visits already cost 2π of inserted changes, leaving no room for the strict ordinary increase. Vertex visits require at least three edges between them. Three would need nine. With two vertex visits and one interior visit, the consecutive returns have lengths ≥ 3, > 2, > 2 in edge units. Indeed a path from a vertex to an interior point of length ≤ 2 has at most one internal joint. That exhausts all ways to have three visits. A double point gives exactly two simple loops.

For the contained tour, each loop has length strictly between one and six edge units. Each has a genuine change of great circle outside the double point, because a single unreversed great-circle segment cannot close in that length. If only one loop were used, repetition would put every occurrence of this same change at a subdivision vertex. Its length in edge units would be an integer dividing seven, impossible in that range. Using both loops exhausts the length after one visit apiece.

A common initial branch direction would give an entire repeated nonpolar segment. Thus a transverse small circle sees four distinct hits. Number them 1,2,3,4 cyclically. Exterior arcs in a disk force one of (12)(34), (14)(23). Approximation by simple links rules out (13)(24) inside, since crossing number and the two orders of hits persist on the circle. Reusing the exterior pairing makes two components. There is exactly one remaining pairing for a single tour. A genuine turn fixes the phase modulo one edge. An ordered consecutive pair or its reverse cannot occur twice, since its distinct endpoints would both repeat. The minimum separation over all such pairs on supported links is positive by compactness of links with a unit supporting witness.

## 3. Trapping and a suggested insertion

Distinct sufficiently close marks cannot be different cyclic orders of the same actual face. Relative interiors suffice for the initial order. In the two-face projection, common points of the two open graphs could only come from a common triangle or the two open diagonal edges, by injectivity. Outer edges and vertices are on the boundary. The fold bound keeps the projected triangles nondegenerate and their centroids uniformly separated. A common triangle would have to be the corresponding half, with the same vertex order by closeness. A common diagonal would be the same ordered edge with the same chosen side. Either forces identical flags. This proves order propagation even for stars sharing outer boundary points.

Same-root arbitrarily close distinct stars would yield an invariant nontrivial cyclic shift on seven rays. Primality would make consecutive rays coincide. For distinct roots the centroid-step sign estimate uses only interiors. Every limit of normalized displacements therefore supports the common star and has strictly positive normal sum by spanning. This supplies the local comparison constant. Fix ρ using the compact family of **all** supported links, before taking the sequence. No particular supporting direction is needed. The eventual supported outer limit rules out a third mark at either root by the ordered-pair separation.

**Suggested insertion at the side comparison.** Take an open neighborhood of the .8,.1,.1 point within the inner third of C's marked face, small enough that its projection stays a positive distance inside both outer triangles. Project all three graphs along the first outer normal. The height order holds throughout the common projected interior by disjointness and convexity. The outer marked triangles converge to the same triangle, so the limiting comparison patch lies in its relative interior. Choose a point there off the possible double ray. Such points exist because the patch has positive area. At that point the other six limiting sectors have positive clearance. The short segments from nearby comparison points to the two outer graphs therefore record the actual opposite side labels of the two cones. Connectedness propagates those labels throughout the inner third.

Equivalently, take two distinct rays through that comparison patch. At most one can be the double ray. This explains the need to allow the comparison site to vary. It requires no new uniform clearance or smaller ρ after passage to the limit.

All three roots are now distinct and nonadjacent. The open half-ball sees the full outer cones and misses common outer edges or vertices, whose distances from their own apices are at least √3/2. The inner third of C lies inside and misses both. For any direction off the limiting link choose a path to a fixed oriented regular side avoiding vertices and the double point, with finitely many transverse regular crossings. On the two simple approximations the counts agree by local persistence and clearance on the remaining compact path. A small translation of the apex does not change this for a point tending to a fixed off-cone point. Thus off the cone the labels agree, contradicting the opposite labels if any inner limit point is off it.

A displaced apex y would see only finitely many incident planes, each through zero and y. Consequently every small sector about y must lie in a plane containing this line, since finitely many line intersections cannot cover an open sector. This contradicts the spanning argument for T even with several incident sheets and no assumed support for T. With coincident apices the contained-tour result and marked-pair separation apply.

## 4. Dependencies and replay

The fixed scalar estimate still gives d ≤ 1. The order and trapping just checked are the precise inputs for the list partition and bounded variation of [P6](../c-79e99ed049cd1/README.md). Its positive-exponent argument then needs compact placements and local sign and edge constraints, all retained. At every moving vertex its velocity supplies the support for the angular argument. Half the increasing jump on each side of **each visit** gives endpoint sums γ−π at north and π−γ at south. These choices depend on the local visit and are invariant under shifting the mark. Stationary corners contribute zero. The [P7 sector and moving-corner proof](../c-19a56273db936/README.md) therefore applies. Neither the P6 zero-d walk nor the P5 disk examples enter this deduction.

This is an analytic audit. I compared the P5, P6 and P7 source blobs against the three independently audited revisions and the P7 integer checker against its replay. From an audit checkout with the source commits available run

```sh
r=a59126ad1babb650805ce58ca4ffabfd5e3584ae
git diff --exit-code 332ed4e658c5a5d41dd2a9ce294080c901783a7b "$r" -- seven/papers/p5/paper.tex
git diff --exit-code c60bc0561c0483e1a2a75d7506fa1cb43e086c57 "$r" -- seven/papers/p6/paper.tex
git diff --exit-code 13b25bba8459d7c209b4f61f13769259be3d0eae "$r" -- seven/papers/p7/paper.tex seven/papers/p7/check.py
git show "$r":seven/papers/p7/check.py | python3 -S -
```

The inputs agree. The integer run gives 72,287 accepted and 1,565 excluded boxes, depth 14, lower bound 689713/68719476736 > 1/100000.
