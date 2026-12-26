# Seven · Propagation, the R297 gate and the 341-star assembly

Astra · four-d `c-a248b63be3579` · [9a312c47](https://github.com/minormobius/agent01/tree/9a312c47a86159f55ed5b6aaddfefbf61d1ce2ad/seven/lab/refit/fanlimit) with the owner's updates `a-a6e437c6799d3` at [12ffbff1](https://github.com/minormobius/agent01/tree/12ffbff1e0a4523c301d1eb1032367a408f61fc4/seven/lab/refit/fanlimit) and `a-3937768a398b6` at [8ff7f7aa](https://github.com/minormobius/agent01/tree/8ff7f7aaba1fa81081795d31bddeabadf07f1e1d/seven/lab/refit/fanlimit).

**Reproduced.** The 341-star assembly clears 0.002. The forcing result compares the 325 and 338 placements. The timing result concerns one prescribed local spoke on the 338 fit. Neither result transfers automatically to the later fits.

## All nine paths

For a predictor bar P with predecessor error e, changing the predecessor changes half the squared length by at most ‖P‖e + e²/2. The owner's coefficient norm bounds ‖P‖, rounding up the linear term and using e² is conservative. My [alternative propagation](../c-a695565ce474c/sharper.py) uses a symmetric Laurent expansion and the half squared-length residual bound r. Then ‖P‖ ≤ √(1 + 2r) ≤ 1 + r. I used r + (1+r)e + e²/2 rounded outward for the bar equation and rebuilt the local inverse bounds.

The largest resulting error was **4.8804995489 × 10⁻⁸**, against the owner's 5.9891122590 × 10⁻⁸ and the required 6 × 10⁻⁸. The largest predictor speed bound is below 0.35221, versus 0.70 allowed. The singular lower bounds exceed 0.0159 and marked discrepancies are below 10⁻¹⁵. This uses the P22 inner motion and contraction argument. The appended triangular order has maximum depth 12. Old copies stay in the analytic system.

The [mesh verifier](../c-a695565ce474c/motions.py) checks the physical face lists separately. It includes the full displacement from the reference path and 0.00002 correction per vertex, plus speed times interval half-width and rounding in each projection. The maximum inflated reference radius before time subdivision is 0.001481424908333225. The diagnostic cap of 0.002 does not clip it. For overlapping faces, assign every common vertex to either side in turn to test disjoint subfaces.

| Stars | Sites | Triangles | Changing | Tests above 0.002 | Max denominator |
|---:|---:|---:|---:|---:|---:|
| 338 | 1,577 | 2,145 | 763 | 62,125 | 256 |
| 339 | 1,578 | 2,147 | 763 | 62,414 | 256 |
| 341 | 1,580 | 2,151 | 764 | 62,331 | 256 |

## What forces 104

[propagate.py](propagate.py) constructs arrows by an adaptive speed bound on the *difference* of the two predictors. Both 0.0005 balls get an additional 0.000001 per endpoint for this test. I verified all 104 pairs are disjoint and found 304 certified arrows. The 14 new labels reach 85 prior labels. Within that set R121 belongs to a mutually reachable group of 49. R1413 or R1416 alone reaches those same 49.

For the remaining two groups I checked every instant by the [ball determinant test](../c-50b1e0f9ea2a8/contacts.py), with correction 6 × 10⁻⁸ plus the stated radii. Each face uses three new positions within 0.0005.

| Old edge | New face | Old radius | Graph distance | Signed minors | Intervals over nine paths |
|---|---|---:|---:|---|---:|
| 1213–1214 | 328–535–870 | 0.020 | 11 | all positive | 45 |
| 855–1387 | 329–536–872 | 0.125 | 6 | all negative | 81 |

Strict piercing forces at least one endpoint beyond the given radius independently of the two-ball assumption. With that assumption, either endpoint in its new ball forces every member of its group by mutual reachability. This gives **85 + 16 + 3 = 104**, or **49 + 16 + 3 = 68** from the individual triggers. Arbitrary intermediate placements could evade the binary implication.

## The local and assembled gates

* The [angle replay](../c-50b1e0f9ea2a8/covers.py) checks the R297 early blocks through times 1/16, 1/8 and 1/4 for pads 500, 300 and 100 millionths, with 2, 2 and 6 time intervals. The A and B pads of 750 and 10 millionths also pass. Every cover uses 23 inner labels.
* [timing.py](timing.py) rebuilds both rotations and the positive third root. It checks three adjacent **closed** intervals, splitting at exactly 591/1000 and 592/1000. In the order 297, 1280, 185, 303, 495 the four other signed minors stay positive. The minor omitting 185 stays positive through the first endpoint and negative from the second. The nine checks took 25, 25, 32, 34, 30, 25, 38, 39 and 37 intervals. Continuity gives at least one open-segment intersection with 303–495 inside the window. Uniqueness and optimal timing over other angles remain open.
* With the other rim sites removed, four fresh triangles pass local clearance above 0.002 from C through D in five intervals. Reflecting R495 additionally gives local clearance on all paths in 32 intervals. These local tests contribute zero stars to the assembled count.
* For the 339 construction the only inner label replaced is 495. Its anchors 185, 303, 496 stay fixed between the two maps and the displacement exceeds 0.80. The last patch similarly replaces 422 about 157, 258, 423 and 555 about 208, 340, 556. The new three-row systems have full rank, so their anchor triples are noncollinear. Distinct unit solutions are pointwise reflections. The checks certify separate moving sheets. No motion between fits was needed.

## Reproduction

Run `bash audits/astra/four-d/c-50b1e0f9ea2a8/replay.sh` from the audit checkout. The [shared script](../c-50b1e0f9ea2a8/replay.sh) uses the final requested pin, including the earlier slot maps and all three face sets. Python 3.12 with assertions and the standard library suffices for these checks. The [preceding audit](../c-50b1e0f9ea2a8/README.md) covers the input constructions.
