# Closing 81 and 130 together after an inner refit

30 December 2026 · [Exact replay and refit](long_exchange.py) · [54-fan record](long_exchange.json) · [Why the original inner strip had to change](long_disagree.md)

The old [swap](long_swap.json) geometry separates the two possible tip sets at 170 by more than .0277. **Moving the first five rings by less than .041 per vertex lets 81 and 130 close together at every screw index.** The spine stays fixed. Of the 54 completed swap centers, 53 remain complete. Only 70 drops out, and 130 takes its place. In particular the strip retains 129 and 131. The new record is a separate branch of the construction. The largest simultaneous list remains [64](long_rim.md).

Run the exact checks with the standard library and assertions enabled.

    python3 -BS long_exchange.py

The checker compares the completed sets, replays both strips, and bounds the Euclidean displacements of all 144 old vertex types at index zero. The same bounds hold at every index since both records use the same screw. Type 132 moves more than .040. These are endpoint comparisons, with no continuous motion claimed. The new strip has 294 vertex, 697 edge and 403 face orbits. All 1,542,684 pair representatives through relative index 9 pass, and the clearance check allows .0000004 perturbation per vertex for injectivity.

The control in the same script closes 70 by itself using exactly the new five-ring prefix. Its 391,384 pairs pass. Consequently the individual test at 70 cannot explain the trade. It remains open whether 70 can coexist with 81 and 130 on these inner coordinates.

## Refit

The search first found individual 130 placements on the old strip with the entire sixth band removed. Seed the four types 170, 219, 349, 350 from a fit close to the old shared tip. Starting from swap with 70 removed and 130 added, jointly refit all nonspine positions. The saved seed and damping parameters reproduced every integer guide and sign here. With NumPy, SciPy and a C++ compiler use

    g++ -std=c++17 -O3 -Wall -Wextra -fPIC -shared long_contact.cpp -o /tmp/exchange.so
    OPENBLAS_NUM_THREADS=1 python3 -B long_exchange.py --refit /tmp/exchange.so

The same seed with all 54 old centers retained stalled. Transferring the 81 and 130 fit to the 64-fan record also gave no accepted extension in eight trial refits. These negative samples have no force as proofs.

The next test is to check **70 against 130 directly**. They have no common tip. The [neighboring-circle test](long_shared.md) therefore needs an additional test between triangles from distinct centers. In the discovery run the largest aggregate collision penalty when superposing the small joint fit on the old strip involved 70. The outside contacts can involve different screw indices. Use the positive 70 control above to guard against over-pruning. Temporary discovery files were in `/workspace/pleat3/scratch/farshift`, especially `repairfull.py`, `remedy.py`, `fromswap.py` and `plus70.py`.

A further exact control in the same replay keeps 81 unchanged and fits 70 with it, checking 406,962 pairs. Of 5,094 sampled placements for 70 that passed the numerical screen on the inner strip, 4,426 passed with 81, and zero passed with the current 130. The same zero count held with 81 and 130 both present. This prioritizes 130 for the next exclusion test. It leaves other 70 placements and refits of 130 open.
