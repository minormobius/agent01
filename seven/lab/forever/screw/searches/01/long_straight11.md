# After the complete 89, two blocked edges and 147 of 233

30 December 2026 · [Exact replay](long_straight11.py) · [Guides and exclusion witnesses](long_straight11.json) · [The full tenth band](long_straight89.md)

**The full 89-star sector supports another 147 complete stars.** We can place this extension on the infinite straight strip at any subset of integer heights at least eight apart. Two local obstructions survive the move from 143 to 147. Completing all 233 will require changing earlier coordinates.

## Two constructions and three conditional bounds

Keep the base at every height and the rows of 2, 5, 13, 34 and 89 at each chosen height. The next 233 centers are the interior of the last rim interval from 15127 to 15271 in rim order. Each placement uses the full tenth band shown below.

| Placement through band ten | Certified full stars out of 233 | New edge triangles out of 234 | Upper bound with this placement frozen |
|---|---:|---:|---:|
| A | — | — | 227 |
| B, extension 160121 | 143 | 228 | 229 |
| B with 29 band-ten guides changed, extension 160123 | 147 | 229 | 229 |

The first extension has 1,192 vertex and 1,573 face representatives, the second 1,198 and 1,583, including the base. The latter reuses all guides through band nine. It reconstructs **all** band-ten descendants of the changed guides. The choices can be mixed at the stated spacing. The replay checks each against itself, the repeated base, and both choices at offset eight. The joint vertical span is below nine. The two configurations are separate alternatives at any selected height.

## Why an outer-only search cannot finish

Delete band eleven. Any completion of either endpoint's seven-star must put a new equilateral triangle on the edge. Its apex lies on the circle through the old apex perpendicular to the unit edge at its midpoint, of radius √3/2. The old apex itself would duplicate the existing triangle.

| New apex | Endpoints | Strict cells | Paired cells | Applies to |
|---|---|---:|---:|---|
| 24538 | 9372, 15166 | 10 | 4 | all three placements |
| 24566 | 15183, 9383 | 7 | 5 | all three placements |
| 24693 | 9431, 15262 | 7 | 2 | A |

For each row the [edge verifier](long_28.py) covers both semicircles using rational parameters, recursive subdivision and signed-volume tests against retained faces. The final allowed list is empty. The replay checks membership of every witness face in the old surface. In A the last row also uses the base face (123,322,323) three translations below. All tests work after enlarging the old coordinate intervals by 10⁻⁴ per coordinate, conditional on the exact unit constraints and retained incidence.

The endpoints are distinct. Thus the first two exclusions remove four requested centers, the third another two in A. This proves upper bounds only for the indicated inner placements. There is no sharpness claim.

## Replay and next step

```sh
python3 -BS long_straight89.py
python3 -BS long_straight11.py
```

The most direct next search is to free the band-ten guides near **9372–15166 and 15183–9383** first. Require both new triangles, keep all 89 earlier stars, and refit the affected descendants before restoring the 147. The second edge touches 15183, the private tip at 3583 involved in the [previous frozen obstruction](long_straight88.md). If a change cannot affect either endpoint, the old apex or any face in the corresponding exclusion certificate, it cannot remove that exclusion.
