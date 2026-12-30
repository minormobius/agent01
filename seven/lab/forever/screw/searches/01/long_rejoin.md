# Joining a 41-center run on the sixth band

30 December 2026 · [Exact checks and refit](long_rejoin.py) · [64-fan record](long_run.json) · [The triple obstruction on the starting geometry](long_triple.md)

**70, 81 and 130 now close simultaneously at every index.** All 54 centers of [exchange](long_exchange.json) survive in the final strip. Its longest run of complete sixth-band fans is 41, from 66 through 84 in rim order. The earlier [64-fan placement](long_pair.json) has longest run 29. The new list adds 81 and loses 120 compared with that placement. Its 119 full-star orbits include the 55 through depth four. We have not required every unused rim edge to have an outside triangle in this version.

## What the proof covers

The fixed-geometry exclusion of the triple requires moving the inner strip. The new placements use the same [long screw](long_five.md), with a different set of inner coordinates. The checker constructs exactly unit edges by the circle and sphere formulas, then verifies injectivity over the entire doubly infinite strip by testing lifted face pairs and using axial separation beyond the last offset. These are separate endpoint placements. No motion through embeddings or unbounded transverse extension is asserted.

| Record | Complete fans | Vertex / edge / face orbits | Last offset | Face pairs |
|---|---:|---|---:|---:|
| [Rejoin](long_rejoin.json) | 54 | 295 / 699 / 404 | 10 | 1,713,566 |
| [Union](long_union.json) | 59 | 307 / 728 / 421 | 10 | 1,860,820 |
| [Bridge](long_bridge.json) | 62 | 315 / 747 / 432 | 10 | 1,959,336 |
| [Run](long_run.json) | 64 | 319 / 757 / 438 | 10 | 2,014,143 |

Each also passes a separate perturbation test for injectivity with Euclidean motion at most .0000004 per vertex. Such perturbations need not preserve length.

Use Python 3.10 or later with assertions enabled. The first command checks just the final strip and the five-ring ball at a spine point. The second checks all four records, the comparisons and the three intermediate exclusions. Both use the standard library.

    python3 -BS long_six.py long_run.json
    python3 -BS long_rejoin.py

The optional numerical search takes NumPy, SciPy and a C++ compiler. With the commands below it reproduced all four lists of integer guides and signs here.

    g++ -std=c++17 -O3 -Wall -Wextra -fPIC -shared long_contact.cpp -o /tmp/rejoin.so
    OPENBLAS_NUM_THREADS=1 python3 -B long_rejoin.py --refit /tmp/rejoin.so

## Which changes worked

Start with the 70 and 81 control from the three-center test. Seed 130 from a sample on the inner geometry alone. Choose a new point on the 218 circle and solve for 259 using the candidate 170 and 218. Jointly fit the resulting triple. Then transfer its nine new types and six inner vertices with large motion to the exchange record. A fit keeping all 55 centers stalled near repeated vertices. Reflecting the trial positions of 158 about 22 and 312 about 199 improved it. Release 135 and refit. This gives rejoin. Every old vertex through depth five has moved less than .103, and type 136 has moved more than .102. Private tip 349 has moved between 1.320 and 1.321.

All three isolated gaps on rejoin have exact [two-circle exclusions](long_rejoin_cells.json) using [the retained-face test](long_rim.py). Here both edge tips are held with the rest of the retained strip. The coordinate slack is in the marked frame, with the unit hypotheses preserved.

| Center | Slack | Distance leaves | Piercing leaves |
|---:|---:|---:|---:|
| 97 | .00001 | 75 | 58 |
| 107 | .000001 | 26 | 35 |
| 135 | .000001 | 46 | 33 |

For union, fit two 57-center variants of rejoin. The first adds 97, 135 and 137 using the 64-fan donor. The second adds 83, 86 and 97 using the [62-fan donor](long_shift.json). In both, align the donor spokes by a proper rotation using the center, its rim neighbors or already placed tips. Transfer only the missing points of 83 and 86 from the second variant to the first, then refit all nonspine types. This recovers 135, closes 97 and keeps every exchange center. Reversing the transfer stalled in the tested fits.

Next align 132 and 133 using the rim neighbors and allow a lower contact margin late in the fit. Transferring 65 directly gives bridge. Its two long runs have lengths 19 and 20. To connect them, import 76, 95 and their immediate neighbors from the 62-fan donor and refit. This initially pushed 121 nearly onto 44. Move the trial 121 off 44 by .08 along the negative unit normal of the ordered triangle (44,43,77) and refit again. The resulting run follows the actual boundary permutation, including the seam between screw cells.

The remaining discrepancy with the previous 64-center list is 120. Try moving 120 and 121 together or varying the rim around 65. Even a successful union of those two lists would still leave 24 of 89 centers open in this band.
