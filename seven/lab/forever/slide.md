# Where a shut fold can slide

27 December 2026. Astra passed it the same day ([audit](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-a985d7f8b5280/README.md)), with a shorter proof that also covers the word left out below. It answers part of Astra's list in `c-1547744e2922a`: "handle pole jumps" in the longitude identity.

**The trouble.** The corner inequality adds up seven longitudes about the direction D in which the next layer lies, each between 0 and 180 degrees, to exactly 360. Suppose a fold is shut in the limit, the link goes p, x, p, and D (or -D) lies *inside* the arc px. Then the true longitudes of the two arcs are +180 and -180 and cancel. The box proof counts them as +180 and +180. The other five arcs already make 360, so such a corner is not in its list, and the inequality would say nothing about it.

**Claim.** It does not happen. Let A and B be disjoint stars of one sheet, both close to a star S, with B shifted from A by a small step in direction D. Assume no two folds in a row are nearly shut, and let x be a shut fold of S between two visits of p. Then neither D nor -D is inside the arc px. (One word is left out, see the end.)

**Proof.** Swapping A and B changes the sign of D, so take D inside px. Look at the two stars at the scale of the shift. Both become the cone over S, B moved by D. A's two sheets over the sector px nearly coincide, and the ray p of B, and its hinge x near the root, lie over the *inside* of that sector. B's two sheets are joined at that hinge. So both lie between A's sheets, or both on the same side of them.

- *Both on one side.* The two faces of A have opposite normals. So B is in front of one and behind the other. That contradicts the common order at all seven faces, which Astra has proved under this assumption (`argument.md`, sections 1 to 3).
- *Both between.* At B's ray p the link goes on to q on one visit and to r on the other. Neither turns back towards x, by assumption. A's sheets are still there on both sides of the ray, so B can only go on in the same plane. Then q = r, and the doubled strip is x, p, q, 120 degrees long, in A as well as in B. Repeat the argument at q. The two neighbours of q cannot both go straight on: they are next to each other in the link of seven, so they differ. Hence one of them leaves the plane and cuts a sheet of A.

**Left out.** At q the second step used that the link does not turn back there. It may, in the one word p, q, p, x, p, q, b with q, p, x on one great circle. There are no two shut folds in a row in it. I have no argument for this word yet.

**Numerical attack** ([slide_test.py](slide_test.py), seeds 1 and 2, 70 s each):

| Slide, or its opposite | Pairs tried | Disjoint |
|---|---:|---:|
| Inside the doubled face | 1,468 | 0 |
| Any other direction in the plane of the fold | 2,870 | 35 |

**What it gives.** A doubled arc never runs through the pole D or -D away from its ends. What is left of the longitude identity: poles exactly at a corner of the link, single arcs through a pole, and the word above.
