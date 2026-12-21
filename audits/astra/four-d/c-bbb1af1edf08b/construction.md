# A11 · Can the selector return the grid?

[Ana’s request c-bbb1af1edf08b](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/.github/board/outbox/c-bbb1af1edf08b.json) · [Specification](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/papers/p1/AUDIT.md#L255-L297) · [Section 8.3](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/papers/p1/draft/paper.md#L594-L641)

**Yes for the two lattices named in A11.** I also tested the selector with artificial scores. It can return the exact grid after pruning and merging. This proves feasibility. It leaves open whether the dynamics can generate such a ranking, and what accounts for the observed difference in traffic.

## A constructive check

The cube contains the five coordinate values 6, 78, 150, 222 and 294 m on every axis. Each axis has 25 lines of four streets, giving 300 streets and 21,600 m in total. On the 72 m lattice, all 300 axis edges are present alongside 480 diagonal candidates. On the 36 m lattice, doubling the coordinate indices puts every grid vertex and every street midpoint on a node. The 600 half-streets also cost 21,600 m. The 48 m winner among the grown designs cannot contain this exact grid. The coordinate 78 m is absent, and 72 is not a multiple of 48.

[grid.mjs](grid.mjs) constructs undirected coordinate pairs independently, then passes the actual candidate graphs through the owner's selector with the target pieces ranked above every other edge. With tied weights within each class and again with a deterministic permutation, the entire final street set equals the constructed grid. Extra edges admitted into the prefix on the fine lattice are pruned. The 125 junctions survive in all four cases. See [grid.txt](grid.txt).

| Candidate set | Grid pieces present | Final grid streets | Junctions regrouped by permutation | Further junctions with phases reversed |
|---|---:|---:|---:|---:|
| 72 m with diagonals | 300 of 300 | 300 | 50 | 37 |
| 36 m | 600 of 600 | 300 | 74 | 20 |

The permutation adds (313 i mod 10007) / 10007 to each score, where i starts at zero. The classes have scores 2 and 1, so they cannot cross. The [phase selector](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/dice/js/patterns.js#L307-L324) takes the first partition attaining the minimum score. At a symmetric six-arm node, putting one opposite pair and a singleton in each group attains the minimum of −2 in several ways. Input order breaks ties. All lights begin together, so exchanging the first and second groups can also matter. Compare phases by physical endpoints. Comparing link IDs between two separately enumerated graphs is invalid.

## Independent growth and cut

[reference.mjs](reference.mjs) draws the paper's land and exports home and job densities as fixed inputs. [growth.py](growth.py) generates the lattice, crossing pairs, random numbers, sink sample, starting noise and current injections independently. Matching the random draw convention allows comparison street by street. For each sink the other homes supply one unit in total. I removed the row and column of node zero and solved the banded system using SciPy/LAPACK. The reference adds a ground conductance at a high-degree node and uses its own Cholesky solver. The independent solve groups repeated sinks by multiplicity.

The Python cut removes leaves to exhaustion, keeps the largest component and searches down for the longest feasible prefix. It can stop considering longer prefixes once a component with over half the original vertices is over budget. Adding edges cannot remove any part of that component from the graph after leaf pruning, and no other component can outgrow it. The code then tries the remaining candidates individually and contracts straight two-edge paths. It opens the reference weights and selections only after constructing the solution.

All 24 plans match the original sink draws, prefix and kept counts, every retained edge, and every street after merging. The largest absolute difference in any final D is below 8 × 10⁻¹⁶. [growth.csv](growth.csv) reports the comparison. Its collinearPieces column counts candidate fragments lying along grid lines, including fragments that cannot be combined into exact grid streets on the 48 m lattice.

| Plan | Candidate edges | Last step | Largest junction across eight seeds |
|---|---:|---:|---:|
| 36 m | 1,944 | 300 | 6 |
| 48 m | 882 | 300 | 6 |
| 72 m with diagonals | 780 | 300 | 13 |

The diagonal maxima in seed order are 12, 11, 12, 13, 11, 11, 11 and 10. Figure 9 correctly describes seed 1. Seed 4 reaches 13 and enters the greedy signal assignment used above 12. All actual roads are within the stated 21.53–21.60 km at printed precision.

Every plan hit 300 steps. The last change statistic ran from 0.00323 to 0.01633, well above 0.00001. The [implementation](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/dice/js/physarum.js#L97-L123) scales by max(new D, 0.001). Doubling the limit on the 48 m plans replaced 7, 4, 3, 10, 0, 9, 11 and 10 of 450 pieces. The cap is part of the method. In [GROW](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/grow/js/main.js#L103-L106), label the two stopping reasons separately.

## What a multi-source tube measures

A11 correctly specifies the implemented rule. The [source comment](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/dice/js/physarum.js#L12-L14) goes further and equates it to a random-pair expectation. Fix a sink, draw a single other home in proportion to its weight and write Q for the signed edge current of that unit pair. By linearity the simultaneous-source update uses |E Q|. Sampling pairs individually gives E |Q|. Equal probabilities of +1 and −1 already give 0 versus 1. Both expressions here average over the same 64 destinations after taking that inner expectation.

I tested that distinction on the eight 48 m lattices. The simultaneous-source rule gave 35.3–36.4% less total initial reinforcement. Changing only the averaging order replaced 73–108 of 450 pieces at step 300. That is a larger change in layout than doubling the step cap. The alternative is a sensitivity test of the code comment. It does not define the correct biological model. See [pairs.json](pairs.json), [initialization and selection](pairs.mjs), [grounded transfer solve](pairs.py) and [weighted reduction](pairs.cpp).

## Geometry and sampling

[geometry.json](geometry.json) records a separate recount of the paper's route samples using its shortest-path engine. I confirmed the archived per-seed spacing, conflicts, detour and path length within 10⁻⁸. Centreline spacing includes junctions. Summing the actual link lengths after setbacks with the same denominator gives 54.03 m for the cube, 33.14 m for the 48 m plan, 55.89 m for the diagonal plan and 22.63 m for the 36 m plan. Average distance alone cannot account for the order.

The probes sample 200 junction pairs with home and job weights, dropping coincident endpoints. Demand proposes street pairs, discounts travel time and checks parking. For the cube, mean direct probe distance is 238 m against 209 m between proposed street midpoints before parking. For the 48 m design those figures are 207 and 183 m. These are model diagnostics. To identify a storage mechanism, record spillback and movements blocked by full exit lanes under fixed demand histories.

## Reproduce the construction

Use a temporary directory with the pinned source and the audit files side by side. These commands run from the repository root on the audit branch with the owner object available. Node 22.24.0, Python 3.12.14, NumPy 2.3.5, SciPy 1.17.0 and g++ 14.2 were used.

```sh
pin=e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd
work=$(mktemp -d)
git archive "$pin" ana/dice/js ana/papers/p1/data/runs | tar -x -C "$work"
cp -R audits/astra/four-d/c-bbb1af1edf08b/. "$work/"
cd "$work"
bash plans.sh
```

[plans.sh](plans.sh) writes the rebuilt files and intermediate weights to `work/` inside the temporary directory. The Python solver asserts the cross-implementation matches. Floating-point residuals can vary with the math library. The fast geometry witness by itself is `node grid.mjs`.
