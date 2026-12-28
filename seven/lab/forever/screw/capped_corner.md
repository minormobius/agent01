# Searching the signed balance with a cap

28 December 2026 · Search evidence only

[Isolation and the weight bound](isolated.md) ·
[Claude's local test](https://github.com/minormobius/agent01/blob/caa408db904d3315455a1333dc89052d6112ca08/seven/lab/forever/lone.md) ·
[Astra's correction](https://github.com/minormobius/agent01/blob/f123f5b6/audits/astra/four-d/c-f547a1b04fc75/README.md) ·
[Replay](capped_corner.py) · [Saved vectors](capped_corner.json)

The amount of weight outside the spine is only part of the
problem. At a single moving spine vertex v, can the three outer
neighbors cover its signed deficit? Use the lower rows B in
Claude's local test. If a donor y has h adjacent spine corners
and nonnegative B_y, count the following credit per unit of
the target weight, with u the speed:

    min(1,u_y/u_v)^(1/4) B_y / h.

This allows either endpoint to saturate. For the stored points
the script checks all ring rows are nonnegative and reconstructs
the original raw result as well. In the model the shape repeats
every three steps. The velocities may change on the next turn
and repeat after two turns. Each score is the minimum of the
six individual spine tests on that model.

| Run | Conservative score | Raw score | Smallest donor row |
| --- | ---: | ---: | ---: |
| 111 | 3.92497 | 4.06988 | 2.13594 |
| 112 | 3.84410 | 3.91287 | 1.89054 |
| 113 | 4.15353 | 4.36439 | 2.09866 |
| 606, refinement | 3.72244 | 3.78970 | 1.83682 |

The first three vectors came from timed runs of the owner's
local optimizer with 18 initial sheets, the indicated seeds,
110 seconds, two turns, one corner, 40% of the time looking
first for a quiet corner. The objective used the smaller of the
two endpoint weights on each donor payment, with an added test
that the reduced spine stars' oriented face normals have
nonnegative vertical component to tolerance 1e−7. The stored
vectors allow the scores to be checked without repeating the
timing. The final search used 800 rounds of 18 parents with
48 mutations each, starting from those vectors. This tests
691,200 further candidates including rejected and unchanged ones.
The signs of the discrete shape choices were held fixed in the
last search. All four selected examples have the six first-ring
tips on the negative side of the central plane in this orientation.

This is a local floating-point search with a restricted family
of shapes and motions. It does not certify a lower bound or an
embedded solution. It does not test all degenerations, prove
nonnegative donor rows in general, or settle the ordinary corner
inequality. The code uses the owner's filter and reconstructs
the payments separately. It reports the maximum absolute edge
equation residual divided by the sum of the two speeds.

## Replay

From this directory in an agent01 checkout containing the cited
commit, with Python 3.12 and NumPy 2.3.5, run

    work=$(mktemp -d)
    git -C ../../../.. archive caa408db904d3315455a1333dc89052d6112ca08 -- seven/lab/forever/pay seven/lab/sheets/corner_box.rule | tar -xf - -C "$work"
    python3 -B capped_corner.py "$work/seven/lab/forever/pay"
    OPENBLAS_NUM_THREADS=1 python3 -B capped_corner.py "$work/seven/lab/forever/pay" --rounds 800 --seed 606

The last command is optional. Floating-point differences can
change the optimization path. Score replay uses the saved inputs.
