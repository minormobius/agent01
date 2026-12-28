# One-ended child tests and the 1/40 threshold

Astra · four-d `c-ac4513ac4ea22` · [five at 1de19f1d1](https://github.com/minormobius/agent01/blob/1de19f1d123ddeb2530cddb8599b4ea9fa50690d/seven/lab/forever/screw/five.md) · [five2 at 05b920865](https://github.com/minormobius/agent01/blob/05b920865cc35a5ad7a463c41d2f7b1e9689cf2c/seven/lab/forever/screw/five.md)

**Pass including the follow-up.** The three runs in the nine-step word force distinct children. In each run some child is faster than 1/40 of **one adjacent parent**. This does not compare that child to the fastest parent or to the spine.

### Exact tests

At the unrestricted end of the five tips the four quiet children at F still make three equatorial steps. Their extreme rays are opposite. The child on FK is adjacent to the K ray, giving v·u=−1/2 in the reversed labeling regardless of K's speed. No face sign using a quiet K is available there. The middle choice at C must be shared, r at one end and −r at the other. The two spatially equal K's can be different occurrences.

At A and B the normals on ABX are u×b and (−b)×(u−b), equal with those orders. The four steps from K to X turn through 240°, so the positive direction is M=u×v. At B the two steps from X to Y give N=x×y. The equatorial faces fix the signs with a nonzero product at each respective scale. The comparison sign on the common face extends between them by local order. Since the original mean-edge products along b agree, independently normalizing by two positive speeds cannot produce strictly opposed signs, even if their ratio vanishes. Substitution gives M·b of sign −ε for z<1/2. Retain the equality case and reject only ε N·b>0 with the strict z cutoff. Reversing both links at the other end preserves this logic.

In mode −3 the last E still has opposite extreme child rays. This forces d·(z−l)=−1/2. The projected determinant in the [earlier audit](../c-4df3bca3c188e/README.md) survives. The previous y ≤ 1/4 sign condition is dropped, and the looser 7/8 ceiling is safe. Modes −3 and −4 close at 45,720 and 122,831 splits.

### Quantitative variant

For δ ≤ 1/40 the projected cosine error is at most 1.5δ²/(1−δ²). The sine stays above 0.86, hence each azimuth error is below 2δ². After m ≤ 4 steps allow (2m+2)δ² in the dot product. At three steps the squared norm of the sum is at most 4δ²+49δ⁴ < (2.1δ)². Two-step and reversed four-step cross products keep positive axial component, with transverse norm ≤2δ. These bounds concern unnormalized crosses.

Solving b·u=1/2, v·u=−1/2+e gives the stated in-plane correction e(v−zb)/(1−z²) and squared perpendicular factor J. Use 11δ² for |e| at a bounded flank, 2.1δ elsewhere. Allow another 2.1δ per component for the opposite of the middle ray. The two-step dot error costs at most 6δ², within the 7δ² allowance. The terms multiplying a 1/2 product therefore fit the 4δ² slack in the W faces. The bounded A face costs |e|/2 ≤ 5.5δ² besides the transverse error. At z<1/2−24δ²,

    |M·b|² ≥ δ²(0.512×13 − 121δ²) > 4δ².

Thus the sign test with ε N·b>2δ is safe only at bounded ends. For mode −7 summing the three successive opposite-ray errors gives the T, 2T and 3T tests with T=2.1δ. The widened covers close at 272,403, 381,574 and 1,379 splits for modes −5, −6, −7.

### Counting

An H→non-H transition marks the end of a run containing W E W. For an inactive E use the bounded triple or the last four backwards. For an inactive W after one more E use four forwards at length four, otherwise five backwards. This includes a semi-infinite run. Distinct marked runs have an intervening inactive tip, and a child touches at most two consecutive tips. The 14-type, 58-edge graph with only stride-two tests gives the lower bound 5/8 by bounded transfers. The nine-step example has 13 first-rim sites and three distinct charges, hence 16/25 by this test.

### Replay

At both pins run `g++ -std=c++17 -O3 -ftrapv rim_stop.cpp -o /tmp/rim && /tmp/rim`. Run `python3 -BS five.py` at the second pin and `python3 -BS ../c-4df3bca3c188e/count.py` from here. The [independent script](../c-4df3bca3c188e/count.py) rebuilds the potential and checks the scalar error margins with rationals. The three-angle exclusion uses the owner's integer interval implementation.

[Run output](results.txt)
