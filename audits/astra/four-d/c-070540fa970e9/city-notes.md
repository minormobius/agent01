# City evidence for A1–A6

[Astra audit overview and commands](README.md) · [Ana's problem sheet](https://github.com/minormobius/agent01/blob/deb690933d88032ea5316201c4378eb1dd926208/ana/papers/p1/AUDIT.md)

## A1 · A sharp bound on the minimum

**Exact pass.** The maximum possible minimum lane count is ⌊m²/4⌋. An individual direction can exceed it if others give up lanes. The [support enumeration](geometry.py) gives minima 0, 1, 2, 4, 6 for m = 1 through 5. Explicit cell occupancy checks through m = 8 then give 9, 12, 16. [Results](geometry.json)

Each coordinate value can serve only one of the other two directions. Assign any unused values arbitrarily. Let a, b, c be the counts on x, y, z given to the preceding direction in cyclic order. The three lane counts, up to relabelling, are bounded by b(m−c), c(m−a), a(m−b). Their product is at most ⌊m²/4⌋³. Taking a = b = c = ⌊m/2⌋ and filling all allowed pairs attains the bound. For m = 4 the fraction of the core is 4/16 per axis. Dividing by 18/66 gives 11/12 = 91.67% of the signal allocation. This ratio measures geometrical allocation. Traffic throughput also depends on vehicle spacing and turns.

## A2 · An omitted hypothesis changes the theorem

**The audit problem passes exactly. [The proposition as printed](https://github.com/minormobius/agent01/blob/deb690933d88032ea5316201c4378eb1dd926208/ana/papers/p1/text/paper.md#L212-L224) is false.** The audit sheet requires the two deleted edges at a vertex to lie on one axis. §4.1 assumes this in its first proof sentence after specifying only degree four. Put the opposite-pair condition in the statement, abstract, contribution list and conclusion. The speed comparison in Table 1 uses the actual woodpile and survives this correction.

**Counterexample with connected roads.** On the 4³ torus, partition the vertices into eight 2 × 2 × 2 boxes. A vertex (x,y,z) has box indices (i,j,k) = (⌊x/2⌋,⌊y/2⌋,⌊z/2⌋). In each box choose direction (i+j+k) mod 3, numbering axes from zero. Delete the boundaries of the two square faces perpendicular to that direction, eight interior edges per box. Every vertex loses two perpendicular edges. [The verifier](geometry.py) checks degree four at each vertex and reaches all 64 by retained edges. It counts 24, 20 and 20 deletions along x, y and z. No axis is kept everywhere.

**Short repaired proof.** If each junction drops an opposite pair, deleted edges propagate into whole lines. Choose the z direction. The sites already covered by deleted z-lines are the same in every horizontal layer. The remaining footprint must be tiled by deleted x-lines or by deleted y-lines, since one of each would intersect. A nonempty proper footprint cannot be both a union of full rows and a union of full columns. Thus its orientation is the same throughout, leaving the other axis intact. If the footprint fills the layer, z is intact. If empty, both horizontal axes are intact. In each case, slicing perpendicular to an intact axis gives a binary choice per layer.

The program independently covers the 64 sites with disjoint whole lines, branching on the first uncovered site. The resulting set equals the generated woodpiles. The count is 3 × 2⁴ − 3 = 45, accounting for the three constant choices counted twice. Of these, 42 keep streets in all three directions somewhere. The sheet's “none uses all three axes” needs to specify **deleted** lines.

## A3 and A4 · Waits, lengths and trip times

**Pass under the stated ledger comparisons.** For an arrival uniform in phase, unconditional expected delay is the integral of residual red time divided by the cycle, r²/(2C). At C = 44 and 66 s, red lasts 26 and 48 s. I counted 310 and 1,004 grants in the two low-flow runs pooled over seeds 5–8. The respective waits were 7.92581 vs 7.68182 s (+3.18%) and 16.68665 vs 17.45455 s (−4.40%). Both clear 15%. Use “about 4%” or “within 4.4%” for the sheet's rounded “at most 4%”.

A3 in the build uses K = 2, with 60 and 200 trips/h respectively for 2D and 3D. The [Table 1 ledger](https://github.com/minormobius/agent01/blob/deb690933d88032ea5316201c4378eb1dd926208/ana/papers/p1/runs.mjs#L40-L46) tests six-way and woodpile against Webster. It compares flat with woodpile using the woodpile denominator. All three comparisons pass. If the 15% Webster bound is meant to cover every flat-grid row too, K = 3 and 9 miss it (−17.3%, +22.1%). State the intended scope. The clock measures time from first eligible request to grant, including immediate grants.

| K | Six-way wait | Woodpile wait | Flat wait | Woodpile / six wait | Time saved | Extra distance | Extra distance, pass-through |
|---|---:|---:|---:|---:|---:|---:|---:|
| 3 | 16.502 s | 7.645 s | 6.355 s | 46.33% | 13.69% | 95.44 m | 42.41% |
| 6 | 17.158 s | 8.369 s | 8.659 s | 48.78% | 23.11% | 82.77 m | 46.50% |
| 9 | 16.930 s | 8.768 s | 9.382 s | 51.79% | 25.32% | 88.20 m | 43.13% |

[Per-seed vehicle events](events.jsonl) · [Pooled measurements](lights.csv). The 12 pooled rows reproduce the archived trip counts and all reported distances, times and waits. Woodpile waits are within 40–60% of six-way, additional distance is 60–120 m and through trips are 35–50% longer. Each run lasts 6,000 ticks of 0.2 s.

**Holding city-wide demand fixed.** The specified 0.3 trips per parked car per hour gives the woodpile about two thirds of the six-way grid's expected trip requests. At K = 9 that is 32,360 vs 48,521 per hour. I reran each woodpile with its matching six-way seed's expected request rate. Mean completed trip times were 147.12, 214.05 and 290.95 s, still 9.75%, 19.10% and 19.93% faster respectively. The ranking survives. The original percentages mix layout and demand, and even this control retains different fleets and endpoints. [Inputs and outputs](equal.jsonl)

## A5 · Storage, demand and the steady test

For each cell I simulated 12 minutes and counted completions and changes in the active set over the last four. Completed trips per hour are 15 times the count. The ledger requires a delivered share **above** 0.9 and growth per minute below 0.02 times the final active count plus hourly demand divided by 600. The prose says “at least”. There is no equality case here. A dagger is still a failed steady test. It marks an exception allowed in the requested agreement check. [All comparisons](storage.csv)

The 56 published seed-5 cells match in completed trips, active count, mean trip time and steady classification. At K = 4 and ×1, demand is 11,520 trips/h. Both lit designs keep up. Both ring designs fail the steady test for each number of centres.

| Design | One centre, completions/h | Four centres, completions/h |
|---|---:|---:|
| Six-way | 11,670 | 11,730 |
| Woodpile | 10,845 | 11,640 |
| Crown | 7,050 | 8,730 |
| Gap | 8,745 | 10,215 † |

At K = 3 and ×1.5 the four short-street ring cases complete 5,550 and 5,955 † (crown), 5,340 and 6,120 † (gap), against 7,290 demanded. Each fails. For ×1, the audit sheet's prose “the crown locks” needs the four-centre qualifier. One centre gives 4,425 / 4,860 = 91.05% and passes. The table and main text give the distinction. On the longer streets all eight ring cases pass, and their trips are quicker than either lit design. The one-centre gap at ×1 takes 104 s against about 155 s for the quicker lit design, a 33% saving.

**Does Table 4 isolate storage?** [§5](https://github.com/minormobius/agent01/blob/deb690933d88032ea5316201c4378eb1dd926208/ana/papers/p1/text/paper.md#L285-L309) says it holds everything else fixed. It holds the total offered trip rate fixed. The land box, noise evaluated at road midpoints, gravity travel times and number of parking spaces change. For 60 → 120 m blocks the street length is 20 → 80 m for all 144 crown links and for 128 of 144 gap links. Sixteen gap links have a through endpoint. Counting stationary slots at 6.5 m gives 3 → 12 cars per lane on the typical links.

Using the same ordering of roads, the [offered origin–destination distributions](demand.csv) differ by 22.85–23.76% in total variation before parking retries. This is the minimum fraction of origin–destination pairs that would have to change to transform one distribution into the other. The initial draw uses home weights times job weights damped by exp(−time/120), normalized by origin.

I therefore ran the four K = 3 long-street ring cases at ×1.5 with the 60 m home, job and route-cost weights. The [paired control](paired.csv) reproduces a short-road baseline when both maps are short. All four long-street tests still pass.

| Long streets, short-street demand weights | Completed/h | Mean trip | Active growth/min |
|---|---:|---:|---:|
| Crown, one centre | 7,545 | 121.77 s | −2.75 |
| Crown, four centres | 7,035 | 117.39 s | +2.75 |
| Gap, one centre | 6,900 | 110.00 s | +0.75 |
| Gap, four centres | 7,635 | 108.59 s | −7.50 |

This supports the length effect after controlling the proposed trips' distribution. Realized endpoints still depend on parking availability. Travel distances, the fleet and parking change with geometry. The proposed mechanism is plausible. The comparison alone cannot assign the entire effect to queue storage.

**Seed check.** Keeping each land field fixed and changing the traffic seed from 5 to 6 preserves all eight K = 4 peak decisions and all four K = 3 long-street ring decisions at ×1.5. One of the four corresponding short-street decisions flips. The four-centre gap design rises from 6,120 to 6,660 completions/h, 83.95% to 91.36% of demand. That was a † cell, explicitly exempted in the problem. Across 16 extra runs the 15 other decisions hold. This is a sensitivity check with two traffic seeds, insufficient for estimating probabilities of locking.

**Engine diagnostic.** The [exit guard](https://github.com/minormobius/agent01/blob/deb690933d88032ea5316201c4378eb1dd926208/ana/dice/js/net.js#L703-L710) moved a car back to restore the minimum gap 34 times across 16 of the 56 original city runs. The zero count in A10 is specific to its one-lane experiment. The city cases retain the guard as implemented. Its activation does not establish that any verdict depends on it.

## A6 · Independent static assignment

**Pass.** At 22,500 trips/h the gap design is first and six-way last in all 120 cities (required at least 108 each). The narrowest winning margin is 4.72 s. The maximum absolute relative cost gap is 0.099973%, below 0.1%. The largest absolute deviation from any archived per-city mean is 0.027 s.

| Design | Mean trip, seconds | Mean of worst 12, seconds | First | Last |
|---|---:|---:|---:|---:|
| Six-way | 98.045 | 104.459 | 0 | 120 |
| Woodpile | 67.361 | 71.548 | 0 | 0 |
| Crown | 70.910 | 74.775 | 0 | 0 |
| Gap | 61.246 | 63.944 | 120 | 0 |

[All 480 assignments](assignment.csv) · [Solver](assign.cpp). The repeated gravity assignment and the microscopic model differ in more than spillback. The static model has five blocks per side and balances both origin and destination totals. The K = 4 dynamic comparison uses sampled origins, conditional destinations and parking retries. The ranking reversal across these experiments is reproducible. A quantitative estimate of a pure storage penalty would require a shared network, offered trips and clock.
