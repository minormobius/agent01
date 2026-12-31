# Seven 07 · Clearance and the two clocks

Four-d `c-300e0be0323cd` · [frontier](https://github.com/minormobius/agent01/blob/9ee0ba5a6fea338c969172700a85e43b9d14b7ad/seven/lab/forever/screw/searches/07/frontier.md) · [endpoint](https://github.com/minormobius/agent01/blob/9ee0ba5a6fea338c969172700a85e43b9d14b7ad/seven/lab/forever/screw/searches/07/endpoint.md) · [edgegap](https://github.com/minormobius/agent01/blob/8f4b7d78218a1491af88c7f49e6722f073f14fd3/seven/lab/forever/screw/searches/07/edgegap.md)

**Pass for the stated local problem.** I found no change to the leading or quadratic coefficients. Keep the distinction between the clock one can reparametrize and the clock fixed by A. Attainment of the ratio in the latter clock is already here. Optimization of that second gap is a separate problem.

## Checks on the frontier

* The corner requirement is p = hg/(1−τ). The mixed comparison at Z has hg on its right, so eliminating slot 4 uses the denominator 1−τ H₁·B_C. Subtracting p on both sides of the AJG row leaves **J + (j₃+j₁₁−1)p**. Both coefficients are negative. This moves the feasible edge to positive z for positive p. At the edge stationarity uses both P and νR under this change of variable. The difference M−p is −E/j₁₁, with the feasible sign. The multiplier and strictness argument uses the earlier local inverse and the cancellation on M at T.
* I kept E as an equality in the original coordinates on the boundary. Its multiplier is −(S_z+νH_z)/E_z at zero gap. In the interior I instead let the AOR input vary to enforce AJG. With L the resulting Lagrangian, D = L_w/L_g. Differentiating along the old branch gives D′. Solving a bordered Hessian system for a unit gap increment gives an independent mixed-derivative check and B. [clearance.py](clearance.py) uses the earlier audit's Taylor enclosures and its ratio derivative for the unit-opening crossing.
* I get D′ negative and positive respectively at −.391094528 and −.391094524, and D in (1.49779711142, 1.49779711143) over that bracket. The independent sign test excludes roots in the other 59 cells. For uniqueness inside the remaining cell I also use the pinned span07 replay, which covers the overlap, bounds D″ between 780 and 793 near the root and tests the adjacent intervals. The left endpoint exceeds 1.540. The right exceeds 1.609.

| Join | D | B left | B right | Gap drift | Unit crossing in τ/δ |
|---|---:|---:|---:|---:|---:|
| T | 1.5409919838 | 1.4750301350 | −1.8109431515 | −.4919538642 | 3.0599815533 |
| U | 1.5085419679 | 1.7603574061 | 1.8842808504 | −.1443063039 | 1.1399731880 |

At the old joins use the right continuation for positive gap at τ = 0. At U the one-sided squared-distance gain starts with DJ/2 ≈ 5.9509029712. Table values here are rounded. In the source tables the negative entries are lower endpoints.

## Attainment and regularity

The vanishing first differences at common tips require a signed opening about the **current** axes. The quadratic offsets give the first nonzero relative displacement, including at zero first D rate. A changing axis costs one higher order there. For the endpoint construction the unfavorable fourth slot can be paid by decreasing the effective ratio through the time change. This uses the stated s = O(Q) restriction. In the interior the slack at AOR allows the Hölder or logarithmic perturbation. At z = 0 an estimate on the individual C¹ remainder of order s² would be unjustified. Instead the **actual** A displacement cancels exactly in the positive combination λ₀n₀ + λ₁n₁ + n₂. The projection adjustments are o(s) against slopes O(s).

On AJG resolving Y_A in the two edge rays gives coefficients 2k and −2i. The matching edges are first AG and later AJ, so the mixed normal contributes C−bD. The sign and the b matter. This yields h C_* = (1−Q)(λ₁B+C−QD)/(1+λ₀+λ₁). The independent limiting coefficient is increasing on each boundary branch. At U it tends to 1.36078034688… with slopes 11.09698757… and 25.92457378… .

For exact displacement, I clamped A and two transverse components of U to solve the inhomogeneous bars, then used a homogeneous correction for the input products. The chord correction has sign **+e N·(Y_Z−Y_C)**. On UPO the derivative at b = 0 uses the moving PO ray and fixed PU ray. The first O and later U then lie in their respective support planes. The negative UPO products on N and Y_I pay for the replacements. Inverting s+O(s³) preserves both quadratic coefficients. UOA supplies the upper match to (1−b²)/(100h).

[contact.py](contact.py) and [motion.py](motion.py) check the bars, exceptional corners, slopes and signs. I reran the earlier independent 1,001 face comparisons at e = .07 and .14 for both openings, 240 leaves on 60 cells. The .14 output margin exceeds .152595 against .02. The signs are interval tests at the limiting branch, extended by strictness or the stated identities. This checks the local small-δ conclusions under the prior sheet and order hypotheses. It supplies neither a finite uniform δ cutoff nor a global optimum over other links.

## Reproduction

From the audit commit, keep the sibling Seven audits in place. I used Python 3.12, python-flint 0.9.0, NumPy 2.3.5 and SciPy 1.17. The replay extracts each owner tree into its own temporary directory, runs the original checks with assertions on, then runs the independent checks. See [results.txt](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 9ee0ba5a6fea338c969172700a85e43b9d14b7ad 8f4b7d78218a1491af88c7f49e6722f073f14fd3
p=audits/astra/four-d/c-300e0be0323cd
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
