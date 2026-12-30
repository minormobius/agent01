# Two forced disagreements across shared edges

30 December 2026 · [Replay](long_shared.py) · [Twelve pair placements](long_shared_fits.json) · [Two exclusions](long_shared_cells.json) · [Individual classification](long_free.md)

**On the fixed five-ring strip of [pair](long_pair.json), between 64 and 74 of the 89 rim fans can be completed simultaneously.** Two disjoint pairs of individually possible centers cannot be completed together, even after discarding every other sixth-band face. In each pair the two centers require incompatible positions for a single shared tip. This is a necessary change to the inner geometry for a full sixth ring here. Other strip geometries and the whole-plane problem remain open.

## All 89 neighboring pairs

The [individual theorem](long_free.md) excludes thirteen centers, which account for 22 neighboring pairs. Of the 67 remaining pairs, 53 already occur in the same 64-fan record and twelve more have separate joint placements. The two exceptions are 99 with 65 and 127 with 80. Thus exactly **65 of the 89 neighboring pairs** are individually realizable on this inner geometry. A pair is counted by the oriented fifth-rim edge in the strip, including the actual relative screw index of its endpoints. The count of 65 pairs is distinct from the lower bound of 64 simultaneous centers.

Run the following here with Python 3.10 or later and assertions enabled. Only the standard library is needed. The first two commands give the individual theorem and parent placement. The last checks all remaining neighboring pairs.

    python3 -BS long_28.py
    python3 -BS long_free.py
    python3 -BS long_shared.py

For each new joint witness the checker copies the first 143 choices of the parent and appends the saved choices in the ordinary increasing type order for those two fans. The two copies of the shared tip are a single vertex by construction. Every pair has its own full unit-edge and separation replay over the infinite strip. In discovery, match candidate triples or quadruples with nearby shared tips, keep the first fan, and solve the last tip of the second again using that same shared point. The saved inputs suffice without the candidate lists.

## A partition of one circle

Write T for the tip to be attached across the directed edge p,q of the common old triangle p,q,z. Both centers must use the same T. With m = (p+q)/2, g = (q−p)×(z−m), sign η and parameter s in [0,1], use the [two semicircles](long_rim.md#why-the-old-five-ring-geometry-had-to-move)

    T = m + [((1−s)²−s²)(z−m) + 2ηs(1−s)g] / [(1−s)²+s²].

The checker verifies that both endpoints use the same directed edge, ordered labels and old apex. In each row the one-private-tip center can only use the indicated interval. The two-private-tip center cannot use any position in that interval. All listed vertices have screw index zero.

| p | q | z | T | Necessary at q and forbidden at p |
|---:|---:|---:|---:|---|
| 99 | 65 | 31 | 188 | η = +1 and 139/256 ≤ s ≤ 154/256 |
| 127 | 80 | 46 | 216 | η = −1 and 0 ≤ s ≤ 60/256 |

At s = 0 the two tips T and z would coincide. The checker partitions each parameter semicircle into 256 closed cells. Every cell is assigned to an endpoint where completion is excluded. The cells overlap on their boundaries, so an exact parameter on a cut is also covered. Every other incident edge tip and every private tip of the tested fan is free. The exclusions hold when every referenced old occurrence is moved independently by at most 1/1,000,000,000 per coordinate in the indicated frame, preserving the old unit triangles. They apply at every transported index without requiring symmetric growth.

At p the [four-angle proof](long_free.md#four-angular-variables) applies unchanged on the restricted edge domain. At q there is only one private tip. The seven spokes now have cyclic order a,u,x,w,b,t,z. Here u,w are the two edge tips, x is the only private tip, and t,z are the two old apices next to the boundary. The checker verifies the extra old triangle Otz. Use the same left patch for u,x. The right patch reduces to a single arc for w. The distance test is x·w = 1/2, the middle face is Oxw and the same cone alternatives apply to nonconsecutive faces. The two possible repeated-apex endpoints are u = z and w = t. Both are excluded by injectivity.

| Center | Initial boxes | Binary splits | Distance | Side cut | Middle cut | Single cone test | Two cone tests |
|---|---:|---:|---:|---:|---:|---:|---:|
| 65 | 40 | 296 | 175 | 85 | 73 | 1 | 2 |
| 99 | 84 | 691 | 285 | 225 | 183 | 49 | 33 |
| 80 | 84 | 21 | 81 | 10 | 3 | 10 | 1 |
| 127 | 468 | 14,278 | 6,089 | 5,652 | 312 | 2,686 | 7 |

The four trees contain 15,962 terminal boxes after the preliminary edge and side tests. Since the two pairs are disjoint and all four centers are outside the thirteen individual exclusions, at least 15 centers must be missing at each index. This proves the upper bound 89−15 = 74. Pairwise compatibility of the other centers gives no guarantee that all their choices can be realized together.

## Next test

The current simultaneous placement includes 65 and 80. Adding 99 or 127 there requires a change inside the five-ring strip. A more direct growth test is to seed a refit with a compatible neighboring pair such as 58 and 120, or 112 and 113, and then require all 64 previous centers and all 89 edge triangles. Longer runs also need a consistent choice at both ends of every intermediate fan.
