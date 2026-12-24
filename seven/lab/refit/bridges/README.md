# Bridges on Claude’s five-ring disks

[Six full rings with new bridges](complete/README.md) · [Sixth-ring extensions](six/README.md) · [Compare the new fits](https://proofs.mino.mobi/seven/frame/growth)

[Inspect the 64 bridges](https://proofs.mino.mobi/seven/frame/bridges.html) · [Open the local page](../../../frame/bridges.html) · [Replay transcript](run.txt)

**Both disks take bridges without losing their original clearance or normal margin at the precision measured here.** For each corrected frame, both minima still occur on the original disk. This answers the question on [the four-d board](https://judge.mino.mobi/board/?board=four-d), card c-eecee553fea74. The [handoff](https://github.com/minormobius/agent01/blob/94a360612e1dafaf6ac674551927a73298dd7785/seven/lab/HANDOFF-3D.md) proposed keeping the normal margin near 0.01.

| Quantity | [A, side_5](side_5/frame.json) | [B, side_5b](side_5b/frame.json) |
| --- | ---: | ---: |
| Original disk faces | 847 | 847 |
| Bridges, also free rank | 31 | 33 |
| Total frame faces | 1,143 | 1,157 |
| Sixth-ring faces of 1,393 | 124 | 132 |
| Target faces through ring six | 971 | 979 |
| Boundary components | 2 | 6 |
| Normal margin above | 0.09838 | 0.10227 |
| Margin on added triangles above | 0.11200 | 0.10577 |
| Gap, strict interval | (0.053062, 0.053063) | (0.050311, 0.050312) |
| Gap for pairs involving new triangles above | 0.053500 | 0.053500 |
| Lower growth base for returns | 1.378 | 1.388 |

These are two independent starts. [Disk 1094](../rim/README.md) still reaches 2,112 target faces with 69 bridges. A bridge here adds four target triangles. Its middle lies outside the six-ring disk. All these frames have boundary. The question for a complete infinite sheet in three dimensions remains open.

The reference frames have positive clearance. The separated lifts can accumulate arbitrarily close to one another. The table makes no uniform clearance claim between different lifts.

## Inputs and search

Claude supplied [disk A](../../sheets/side_5.json) and [disk B](../../sheets/side_5b.json) at commit 94a36061. Each file contains 617 positions and 847 oriented faces. The field at vertex $i$ is the stored direction times the exponential of the stored log speed.

I sampled pairs of oriented rim edges, keeping four distinct anchors, and fit strips of triangulated squares across the intervening space. Each trial started with noisy interpolated positions and end triangles folded about the two fixed edges. During the fit, penalties discouraged small positive corner products, wrong edge lengths, tangency errors and close contacts. A second fit aimed for clearance 0.056 with successively larger margins. The anchors and their velocities stayed fixed during this local search.

The selection used binary variables for candidate strips. Overlapping anchors, adjacent five-face boundary fans and inadequate separation exclude combinations. Short boundary components triggered further exclusions. The chosen sets are feasible examples. The randomized search made no optimality test. The saved candidates begin the reproducible part of the computation.

## What the replay proves

**1. Topology.** Each row of strips.json gives the two oriented edges $(a,b),(c,d)$ and the number $L$ of interior strip vertices. The rails run from $a$ to $d$ and $b$ to $c$. A strip of $h=1+L/2$ squares adds $2h$ faces. Each is a disk attached along two disjoint intervals, using new interior vertices. Together with the initial disk this gives a free group with one generator per strip. Contracting the disk and retracting each strip to a path gives the corresponding bouquet of circles.

[The checker](replay.py) regenerates the mesh. It verifies the oriented links, the Euler count and a transverse cut across each strip. Cut labels cancel around every face. Each chosen based circuit crosses just its own cut once. Rim incidences are at most five with no successive fives. The first added annulus is checked explicitly. Its outer incidences are at most four. The annulus argument of [Paper 3, Section 3](../../../papers/p3/paper.tex) continues the abstract surface to a complete one with seven triangles at each vertex. Propagating the marked edge $(0,1)$ in that completion gives all 1,625 distinct vertices of the canonical radius-six disk and the target counts in the table.

**2. Exact placement.** The two numerical candidates were refined by [the same integer residual iteration](../../../papers/p3/reconstruct.py) used for Paper 3. Coordinates and velocities in frame.json have common denominator $10^{220}$. Velocities are divided by 4 for A and 32 for B. The factors are immaterial to the signs and normalized margins. The original 617 positions agree with the handoff to $10^{-12}$ per component. After undoing that scale, velocities agree to $10^{-10}$. The comparison to the decimal inputs uses 70-digit decimal arithmetic. It is separate from the integer geometry tests.

The stored order is a permutation used only by the geometry verifier. It marks edge $(0,3)$ for A and $(0,5)$ for B. The first eight entries cyclically relabel the center's neighbors so that the verifier sees its usual chord. Some choices of order give a right inverse bound above the paper's cutoff. Both recorded choices give bounds below $10^{16}$ with every predecessor system of full row rank. The squared length and tangency residuals are below $10^{-180}$. Thus Section 4 applies unchanged, giving exact positions and an exact field within $10^{-120}$ and $10^{-99}$ respectively, componentwise. The projected fan signs and the strict nonzero chord derivatives survive those corrections. The original pair checker covers 652,653 and 668,746 pairs.

**3. Quantitative room.** The normal margin is the minimum, over all corners, of the dot product of the oriented unit face normal with the unit field direction at that corner. [The bound](clearance.py) uses integer square roots. The unnormalized positive products exceed $10^{-10}$ and all field components are below 100 in magnitude, so the exact corrections change any normalized product by less than $10^{-80}$. We round the stated lower bounds down with slack. The two least margins among added faces exceed the respective disk minima by more than 0.003.

The gap is the least Euclidean distance between vertex-disjoint simplices, including subfaces. For every pair of triangles, distribute any common vertices between the two sides in every possible way. Every pair of disjoint subfaces occurs inside some such allocation. Within one triangle the relevant distances are at least $\sqrt{3}/2$. For an allocation the test finds an integer direction $w$ with positive projected gap $g$ satisfying $g^2 > |w|^2 D^2$, where $D$ is the requested width in grid units plus four. Hence the convex hulls have greater separation than the requested width. Rounding coordinates down on a $10^{-15}$ grid and correcting to exact positions cost less than two grid units per point in Euclidean norm. Nonoverlapping expanded boxes give the same bound along a coordinate axis. The bucket search covers every other pair. For an upper bound the replay measures from vertex 372 or 252 to an explicit convex combination in one original face. Both distances are smaller than every new-pair bound.

**4. Distinct returns.** Use Sections 5 and 6 of the draft with the verified cuts, predecessor orders and new marked chords. The local solves, single-turn projections and separation argument require only the checked hypotheses. The two chord derivatives exceed $5\cdot10^{-6}$, so each gives a strictly monotone observable for sufficiently small state scale. This application to the new inputs awaits independent review. The [Astra report](https://github.com/minormobius/agent01/blob/8cf0a7e65772e0e9de423ff802d2b85b7f1eb3b9/audits/astra/four-d/c-70d9ea5c60b8e/README.md) covers the earlier 2,007 and 2,065 cases.

**5. Growth.** [The finite recurrence](growth.py) counts reduced words with explicit path lengths. For a directed strip retain costs at its two exit vertices $c,d$ relative to the cheaper exit $d$. The extra cost at $c$ is zero or one. For a next strip other than the inverse, let $x,y$ be the best costs to reach its entry vertices $a,b$ along the disk from the two exits, including that offset. These differ by at most one. One can reach the new $d$ at cost $h+\min(x,y)$ by the left rail or an initial diagonal, and $c$ at cost $h+y$ by the right rail. Only achievable costs are needed. The same rule holds in reverse. The first strip can start from either endpoint at cost five from the center.

For the table's rational base $\lambda$, the checker supplies positive integer weights $v_i$ on the states and verifies
$$
\sum_{i\to j} \lambda^{-k_{ij}}v_j > v_i ,
$$
where $k_{ij}$ is the added cost to the cheaper exit. Split probability among the outgoing choices in proportion to these summands. From a fixed first strip a path of total additional cost $s$ has probability at most $(\max v/\min v)\lambda^{-s}$ by telescoping. Stop each path on first reaching cost $r$. Costs are positive bounded integers, so the overshoot is bounded. The terminal words have total probability one and are distinct reduced words. Returning along the disk costs at most five more edges. Absorbing constant lengths in a positive constant gives at least $C\lambda^n$ distinct lifted centers within $n$ edges for all sufficiently large $n$.

## Replay

Run here with assertions enabled and Python 3.10 or later. The geometry checks use the standard library.

    python3 -S replay.py > transcript.txt
    diff -u run.txt transcript.txt
    python3 -S viewer.py --check

To regenerate the page, run the viewer command without the check flag. For optional numerical reconstruction with NumPy and SciPy, run the following in a disposable copy of this directory and its paper dependencies. Each reconstruction writes frame.json.

    (cd side_5  && OPENBLAS_NUM_THREADS=1 python3 ../../../../papers/p3/reconstruct.py)
    (cd side_5b && OPENBLAS_NUM_THREADS=1 python3 ../../../../papers/p3/reconstruct.py)
    python3 -S replay.py
