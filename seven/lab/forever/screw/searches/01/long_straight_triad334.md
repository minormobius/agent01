# Two forbidden triples at 334 raise the repair bound to seven

1 January 2027 · Computer-assisted proof and construction for independent audit

[Verifier](long_straight_triad334.py) · [Integer interval cover](long_straight_triad334.cpp) · [Contacts and pins](long_straight_triad334.json) · [Original 144](long_straight_pivot375.md) · [Second 144](long_straight_return239.md)

For every member of the original 144-single family, 0 < k ≤ 10⁻⁶, consider injective facewise affine exact unit placements. Measure old changes among the 617 labelled vertices of its fifth disk, after any rigid alignment. Allow **every new vertex** to be repositioned.

* On the fixed disk, each of **333, 334, 337** can be completed together with either of the others. All three together are impossible. The same holds with **326** in place of 337.
* Require 233, 235, 236, 378 and the bridge on 232–387, together with 333, 334, 337. The minimum is **exactly six** old changes.
* Add **326** to these requirements. At least **seven** old changes are necessary. In particular this applies to any complete sixth disk.
* Relative to the second 144-single placement a complete sixth disk needs at least **four** old changes. The earlier five can all be revisited for free in this count.

These are bounds on repairs from specified reference families. They give no obstruction to a sufficiently different fifth disk.

## The split at 334

Use the [two signed half-angle charts](long_straight_fivechanges.md). The table gives necessary enclosures. Each turn is measured about the edge from the center to the first indicated label, starting at the second label. Bounds in the table are in thousandths. No row assumes any outer triangle outside its own fan.

| Center | First tip | Second tip |
|---|---|---|
| 333 | 429 from 187, T−[−180,−8] | 523 from 188, T−[−721,−340] |
| 334 | 560 from 186, T−[−20,393] or T+[−875,−750] | 429 from 187, T−[−180,−8] |
| 326 | 420 from 219, T+[0,60] | 510 from 220, T−[−60,10] |
| 337 | 428 from 184, T−[−10,246] | unrestricted |
| 337 | 428 from 184, T+[680,730] | 558 from 183, T−[−678,−315] |

**Negative first chart at 334.** For each pair of tip intervals and each possible last point at 334, either this fan already fails or the verifier excludes the entire two-angle fan at 333 with both final signs.

**Positive first chart at 334.** There are two independent exclusions. The same nested test now excludes 326. Separately, the verifier excludes the first bridge in the first 337 row and the second bridge in the second 337 row. Either argument suffices. In particular a simultaneous refit of all four fans cannot restore 334 on this disk.

Each fan has three old faces and requires four new ones. The driver checks every turn's old support, edge and triangle used by a contact, including which sites are placed when it is evaluated. The two arcs are independent before imposing contacts and the final point equations. The [sphere calculation](long_straight_refine.hpp) uses both signs where real, including their common value at a double root. Coincident tips violate injectivity. An uncertain root or a failed nested cover requires finer outer intervals. Exhausted depth always fails the proof.

For the close approach of the last vertex at 334 to 429, write a, b for the two tip vectors from 334, z for the final vector and v for the ray to 429. Both z and v have length one and dot product 1/2 with b. Thus z−v is perpendicular to both b and z+v. For n = b × (z+v) with a·n bounded away from zero,

    z − v = λ n,     λ = (1/2 − a·v)/(a·n).

At λ = 0 injectivity fails. In a determinant containing both labels one can cancel |λ| using the appropriate sign of n. Both signs consistent with the interval must pass. Other contacts use the ordinary [signed volume tests](long_straight_angles.hpp).

| Test on original coordinates | Terminal boxes, 40 and 44 bits |
|---|---:|
| 333 projection | 2,192 |
| 334 projection | 1,349 |
| 326 projection | 790 |
| 337 first tip, then conditional projection | 12 then 5,539 |
| Negative 334 against 333 | 240 |
| Positive 334 against 326 | 64 |
| Positive 334 against 337 | 26 |

The last three counts are outer leaves only. At 40 bits the first two nested covers visit 18,633 and 2,131 inner rectangles respectively. The first 337 tip uses the separate rational Bernstein test.

## Independent costs

Take the 50 old labels in the axes, centers and contacts for 333, 334 and 337. If none change, this triple is impossible. Extend the set by all labels used at 326, all old dependencies in the 48 pin witnesses and the reflection anchors below. This gives **64** old labels.

If only one of the 64 changes, it must be one of the 50. For 35 of these labels, four fixed noncoplanar unit neighbors determine the original position. For 13 others, three fixed neighbors allow only the original or its reflection, and the reflection forces a strict old edge–face crossing. The two exceptions are checked by rebuilding the relevant projections and coupled covers with the reflected coordinates.

| Changed label | Three fixed neighbors | Fans still impossible | Negative and positive 334 leaves |
|---|---|---|---|
| 420 | 219, 325, 326 | 333, 334, 337 | 226 and 26 |
| 558 | 183, 337, 559 | 333, 334, 326 | 172 and 61 |

This proves two changes inside the 64. The verifier checks disjointness with each of the following sets separately.

1. The [97 labels requiring five changes](long_straight_fiveattained.md) for 233, 235, 236, 378 and the bridge. Addition gives seven.
2. The [97 labels requiring two changes](long_straight_joint240.md) when 240 is also required. Neither this set nor the 64 includes the five positions changed in the second 144. Addition gives four relative to that disk.

The two 97-label sets overlap, so the argument does not add all three costs.

## Attainment and controls

Apply the [five-change construction](long_straight_fiveattained.py), then reflect 558 in the plane of 183, 337 and 559. Use positive sphere signs in the given order and the following exact parameters, now in ordinary units.

| Center | First turn | Second turn |
|---|---|---|
| 333 | T−(−0.16737284) | T−(−0.59528531) |
| 334 | T+(−0.86292612) | T−(−0.15279997) |
| 337 | T+(0.705) | T−(0.01) |

The result has 639 vertices, 1,514 unit edges, 876 faces and 239 full stars. The last step checks 12,159 affected pairs including 394 overlapping boxes. The positive chart at 334 escapes 337's restriction because 558 moved. The 326 test still applies. The verifier also builds all three pairs of the first triple and a simultaneous 326, 334, 337 on the original disk. The original placement supplies 326 and 333 together.

Run with assertions enabled and a C++20 compiler. Add `--chain` for the earlier lower bounds.

```sh
python3 -BSu long_straight_triad334.py --fine
```

The remaining question at cost seven is which two old changes near 334 could accommodate all four stars together.
