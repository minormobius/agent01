# The third ring rules out the new center as a contraction witness

[Paper 14 and the disk](https://proofs.mino.mobi/seven/papers/p14/paper) · [Position and motion certificate](../../../papers/p14/disk5.json) · [Dual data](duals.json)

**Follow-up for review.** The new disk passes the second-ring test at every positive power by changing its motion. At the same center its third-ring projected score is at least **23** for *every* one-sided infinitesimal motion with positive central gap. Under the assumptions of Paper 14, Corollary 3, an infinite placement must have arbitrarily close comparisons somewhere with third-ring score at most **19** plus arbitrarily small error. These conclusions are compatible. The center of a required comparison may change with the test. This certificate alone places no ban on the disk appearing in an infinite sheet.

## The upper test somewhere on an infinite sheet

Write $S_3$ for the 56 sites at graph distance exactly three. Use the same gaps as in Paper 14 and define

$$T_{3,s}=\sum_{j\in S_3}\min(1,u_j/u_o)^s.$$

For each distance-three pair put cost two at its higher end in the limiting levels of Paper 14, or one at each end on a tie. The only possible counts at relative heights $-3,-2,-1,0$ and the resulting totals are as follows.

| −3 | −2 | −1 | 0 | Cost |
| --- | --- | --- | --- | --- |
| 1 | 2 | 2 | 4 | 14 |
| 1 | 2 | 3 | 6 | 18 |
| 1 | 2 | 4 | 4 | 18 |
| 2 | 2 | 2 | 3 | 15 |
| 2 | 2 | 2 | 6 | 18 |
| 2 | 2 | 3 | 4 | 18 |
| 2 | 2 | 3 | 5 | 19 |

Here is why the finite enumeration in heights.py is exhaustive. Assign every shared child to the parent on the left. Trace this parent map back to level −3, so that the center on level zero belongs to a column of descendants of one base letter. Each edge at height at least −3 maps to a single base letter or to two neighbors. Indeed the parent map on a line is monotone with unit or zero increments, and an extra parent of a child is adjacent to its assigned parent. A walk of length at most three stays within three base letters either side and within levels −3 to 3. Any seven-letter base segment lies in threefold substitutions of at most two adjacent letters since every threefold image has length at least eight. AA, AB and BA exhaust the possibilities. The script expands all eight resulting windows, checks every central descendant, and verifies full degree at every site used for another step. It obtains 144 cases with the rows above.

Apply the reversal argument of Paper 14 to changes of root by three instead of two, with row sums at most $7\cdot19$ and spatial discount factor $\exp(-3\eta)$. For either gap and $s>d$ this yields $T_{3,s}\le19+\epsilon$ somewhere on arbitrarily close comparisons. Sharpness of 19 is not claimed.

## Why the disk fails at its marked center

Use the exact positions of Paper 14, Theorem 4. At each of the first 232 vertices form the seven oriented incident face cross products as rows of a matrix $N_i$. Consider any field $U$ satisfying the edge tangency equations and $N_iU_i\ge0$ componentwise. Set $\phi_i$ equal to the sum of these seven products. The verifier tests a separate support for each of 23 third-ring vertices and proves $\phi_j\ge\phi_0$ there. Each contributes one at every positive power when $\phi_0>0$.

Here are the details of the integer test following Paper 13, Lemma 5. The first step replays the disk certificate from Paper 14. Its position uncertainty is at most $10^{-120}$ per component. Round positions down at denominator $10^{30}$. Errors of edge and cross product components are then below $4\cdot10^{-30}$ and $40\cdot10^{-30}$ respectively. On the grid the leading minors of $N_i^\top N_i-0.09\,\mathrm{Id}$ are positive. Therefore the exact least singular values exceed $1/4$, giving $\phi_i\ge |U_i|/4$ by the signs.

The rows of duals.json are ordered by site from 29 to 84. A single zero gives no information. A positive row holds the ratio numerator 1000000, support $I$, reserve numerator and coefficients. The last two use denominator $10^{12}$. Signed coefficients for sorted internal edges precede nonnegative coefficients in vertex and face order. Writing $E$ for the tangency rows on the support and $N$ for the incidence blocks, form

$$ y^\top E U+\beta^\top N U-\phi_j+\phi_0+\epsilon\sum_{i\in I}\phi_i .$$

The grid check bounds every residual coefficient by $2\cdot10^{-9}$. Each velocity component uses at most seven internal edges and seven face normals. The coefficient magnitudes are at most $10^6$, and the reserve is $10^{-6}$ or $10^{-7}$. Rounding the geometry back to the exact disk leaves the bound below $3\cdot10^{-9}$. Hence the absolute residual is at most $12\sqrt3\cdot10^{-9}\sum_{i\in I}\phi_i$. The reserve strictly dominates this for any nonzero restriction. The edge term vanishes and the incidence term is nonnegative, proving the claimed inequalities.

For comparisons converging to this patch, apply the ordering and limiting argument of Paper 13, Lemma 5 on each support separately. Dividing by the largest displacement on that support gives a nonzero limiting restriction with the edge equations and normal signs. Strict slack excludes even a subsequence violating that site's bound. This rules out the marked geometry as a limit of witnesses for the projected third-ring test. No Euclidean lower bound for arbitrary motions is asserted.

## Replay

Run in this directory with Python 3.10 or later. The exact checks need no installed packages.

    python3 -S heights.py | diff -u heights.txt -
    python3 -S check.py | diff -u run.txt -

The optional search.py uses NumPy and SciPy and writes trial.json. Solver versions can give different witnesses. The bound uses only independently checked rows.
