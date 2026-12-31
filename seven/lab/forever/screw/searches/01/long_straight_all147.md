# All 147 one-vertex gaps are open on one fifth disk

31 December 2026 · Computer-assisted proof draft · [Individual replay](long_straight_all147.py) · [Joint replay](long_straight_282.py) · [Refit](long_straight_all147.json) · [Joint choices](long_straight_282.json)

**For each 0 < k ≤ 10⁻⁶ there is one injective exact unit fifth disk on which every one of the 147 single gaps has an injective unit completion by itself.** One can keep this same fifth disk and simultaneously place all 385 bridge triangles and **282** sixth-ring fans, including all seven centers excluded on the [earlier disk](long_straight_271.md). That patch has **514 complete stars**, 1,457 vertices, 3,425 unit edges and 1,969 triangles.

The individual assertion has the order of quantifiers “one fifth disk, for every center, some placement of that fan.” The different witnesses can use incompatible tip positions or cross another fan. The joint witness uses 109 single and 173 double gaps. A full sixth disk still requires 38 singles and 65 doubles, totaling 168 more vertices and 271 more faces. There is no assertion of optimality, repeatability or extension to infinity.

## Letting the fourth layer move

On the [eighteen-repair seed](long_straight_276.md), the five individual obstructions were 251, 268, 278, 312 and 345. The search released small consecutive segments on the fourth ring, their children on the fifth and sometimes extra sites at the ends. A point constrained by two already placed neighbors can turn on a circle. Three noncollinear anchors give at most two choices. A useful order was to test the target fan as soon as its old link was ready, then finish the two outer paths. For sites sharing the same obstruction we placed the competing fans in the same trial before rebuilding the released bridge triangles.

| Stage | Newly closed centers | Fourth-layer labels released in that step | Single gaps open individually | Joint fans exhibited |
|---|---|---|---:|---:|
| [Eighteen](long_straight_276.md) | 234, 319 | none | 142 | 276 |
| [Twenty](long_straight_inward6.py) | 268, 345 | 175, 176, 227, 228 | 144 | [281](long_straight_281.py) |
| [Twenty-two](long_straight_146fans.py) | 278, 251 | 35, 36, 42, 43, 136, 137, 138, 139 | 146 | 22 in the seed |
| [Twenty-three](long_straight_all147.py) | 312 | 204, 205, 206, 207 | 147 | [282](long_straight_282.py) |

The twenty-repair search paired 268 with 252, and 345 with 344 and 244. At twenty-two the search paired 278 with 279 and then 251 with 252 and 268. The earlier individual tests are rerun on each new disk. No exclusion or positive result is transferred just because the labels are the same.

## The last turn at 312

On the twenty-two seed, the [last exclusion](long_straight_312cost.py) still requires at least **three** changed old labels even with the new tips entirely free. The test uses the original proof at 312, a smaller support, a reflection at 415 and the [moving-end proof](long_straight_swing.md) for 533. Along with 8,240 noncoplanarity tests and 23 local reflection tests, the necessary conditions leave precisely (312,415,533) and (313,415,534) at budget three. Geometric feasibility of those triples is open.

The successful construction uses a larger change. The last search released 204 through 207 and the fifth-ring sites 310, 311, 312, 313, 314, 415, 426 and 530 through 537. The trial at 312 disrupted two bridge triangles at 292–385 and 582–583. We rebuilt the 315 fan, resampled twenty tips, then moved 291, 292, 385, 434 and 551 and refit 292 with six incident or nearby tips. This allowed both 291 and 311 to close individually. The latter needed a denser angle search. The final checker uses the resulting simultaneous coordinates, so reproducing the floating-point search is unnecessary.

## Certificate

Each stage starts from the [385 bridges](long_straight_385.md) and uses the [same right-inverse argument](long_straight_unlock6.md). The [refit checker](long_straight_unlock6.py) now takes an explicit list of active inner sites. It verifies every edge incident to an active site, checks the rooted sixth-disk incidences and tests every pair containing a changed face. All other faces retain the previously certified placement, including the shrinking core.

In the final seed there are 354 active vertices, 805 equations and 111 fixed anchors. The input bound is less than 0.000026 and the largest output bound less than 0.000134. Site 505 is included as an auxiliary unknown in the last two refits because the old enclosure is wide. Its incident equations and face pairs are checked in full. No displacement of 505 is claimed. The other 155 active old sites are certified to differ from the 385-bridge reference. The seed passes 474,452 affected pairs, including 9,194 overlapping boxes.

The 23 completed seed stars and 124 separate placements account for all 147 single gaps. The verifier identifies the two boundary edges at each center, constructs both tips by projection and chooses the final sphere-intersection root. The 124 additional placements pass 420,856 affected pairs, with 6,332 overlapping boxes. Each starts with just the same 617 positions and 847 faces. The construction reuses 103 guides from the earlier list of 124 and replaces 21, taking the latest replacement for 311.

For the joint placement, start from the 23-star seed, turn 120 free tips and add 86 single and 173 double fans. The [joint verifier](long_straight_261.py) checks all 1,267,593 affected pairs, with 14,040 overlapping boxes. The checker also confirms that the newly completed centers on the fifth ring are exactly the listed ones.

## Replay and next test

After the [fifth-disk prerequisites](long_straight_disk5.md) run `python3 -BS long_straight_282.py` here without optimization. This checks the 514-star patch and all 147 individual completions. For the earlier controls use `python3 -BS long_straight_281.py` and `python3 -BS long_straight_312cost.py`. Each script reconstructs its own fifth disk from the reference.

The next test is simultaneous compatibility among the 147 single gaps. Even a solution to that problem still has to accommodate 238 intervening double gaps. A general construction needs a way to repeat the extension with controlled separation on every later ring.
