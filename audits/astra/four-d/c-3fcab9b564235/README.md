# Seven 07 · What one displacement stack can attain

Four-d `c-3fcab9b564235` · [clocklimit](https://github.com/minormobius/agent01/blob/31f64a6c2bea2cfe2e585d9630597c749bc145a9/seven/lab/forever/screw/searches/07/clocklimit.md) · [crest](https://github.com/minormobius/agent01/blob/9b044bd6bcf7e932af6c2290d4a33ec9f348757b/seven/lab/forever/screw/searches/07/crest.md) · [cadence](https://github.com/minormobius/agent01/blob/9b044bd6bcf7e932af6c2290d4a33ec9f348757b/seven/lab/forever/screw/searches/07/cadence.md) · [unitstep](https://github.com/minormobius/agent01/blob/9b044bd6bcf7e932af6c2290d4a33ec9f348757b/seven/lab/forever/screw/searches/07/unitstep.md) · [slow](https://github.com/minormobius/agent01/blob/9b044bd6bcf7e932af6c2290d4a33ec9f348757b/seven/lab/forever/screw/searches/07/slow.md)

**Pass within the selected neighborhoods for sufficiently small positive δ.** The drop at U survives the independent calculation. It concerns the best clearance at each class's own optimal ratio. If both classes use a common ratio, the slow class still contains the unit class.

| Limit as δ tends to zero | Slow G₀ | Unit G₁ |
|---|---:|---:|
| Active, r = −.392 | .1519106727 | .9825646267 |
| Active end at U | .1728733956 | .9023301033 |
| Free continuation at U | 1.0786207217 | .9023301033 |
| Free, r = −.372359 | 1.1656198644 | 1.0021782410 |

The U comparison is tight at the moving join itself. A strict linear margin on the free side can shrink to zero. Fix the shape before taking the mesh to zero. No uniform starting displacement across that change is needed.

## Why the edge and clock matter

* On the Z edge I resolved Y_Z−QY_C with dual vectors along ZP and ZU. The first fraction is positive, the second negative. In the latter direction it is the **later CD** slope that pays, with multiplier Q. The position term is H·(W_Z−Q²W_C), so the pivot is 1−Q²γ. The same sign rule on UPOP, ATJJ, ARTT and AJGA gives the four mixed supports. The additional S, I and V rates have one-sided bounds. In the V projection argument the limiting solve is affine in the S rate and independent of the D and I rates, so the endpoint checks suffice.
* For a C¹ stack the meaning of a second-order vector changes with the node. First use ARTT and the eleven negative prices, including the nonnegative opening cost separately. The bar solve gives x_j ≤ C+KQ²x_{j+1}. The tail is o((KQ)^n) at fixed j because the actual remainders are o(1/s). Now the shift in a Cesàro average costs O(1/n). This justifies the mean bound without a hidden second derivative assumption.
* At isolated even powers of Q the oscillatory perturbation by minus column 8 has χ(s)=Q²χ(Qs)=1. Literal shifts cancel, while H·(V_Z−V_C)>0. Inverting the displacement changes the perturbation by O(s⁴) at the nodes. This explains how isolated pairs can reach C_* with Lipschitz derivative. Their intervening steps lack this cancellation.

## Sequence and frequency

UOAU uniquely minimizes α_i/c_i. Eliminate it using m and shift z by q(B+mF)/(1−qa). Combining the remaining rows with weights a−1 and b_i gives the forward factor qa. In the budget the future opening costs q(−1−c₄m)c₉, positive with this sign. Thus discarding the opening is valid. The inverse construction spends the unused budget exactly at UOAU, where b₁ vanishes. AJGA depends only on slots 3 and 11 and retains strict surplus. The O(2⁻ʲ) positive mixture dominates the O(Qʲ) scaled cubic error. Bounded smooth interpolation in log time gives bounded second derivatives away from zero and a Lipschitz first derivative through zero. For nonconsecutive pairs the literal inequalities telescope with positive weights. Z uses the fixed Q−Q² margin.

The last minimum of the discrepancy against y<x gives late designated positions with the first k spacings at most floor(k/y) simultaneously for a finite list. Taking y up to x before sending the list length to infinity keeps the integer endpoint. The floor word gives the reverse inequalities. I get the jump (1−ρ)ρ^(b−2)/(1−ρᵇ) at a reduced a/b. The O(n²) cover with exponential tail also suffices for the dimension-zero claim. Sparse cube blocks can keep the mean because the modified set has density zero.

## Active arc

The unit class forces d₀=1. A negative quadratic rotation κ adds −Q²κβ_D to the D versus U comparison and cannot change Z versus C at that order. Its cost can grow with 1/Q². For zero rate at D the additional U support is literal. Its first-plane correction at Z agrees with the mixed one since H·(Y_U−Y_Z)=Q H·(Y_D−Y_C). With W_D=W_U the unsigned CDI derivative enters with the opposite sign and the residual is strictly positive.

The AORA switch uses B₁₁ = b₁₁ + b₄qα₁₁/(1−qγ). When positive, raise slot 11 to exhaust AJGA. My zero-ratio signs flip between −.395085685646504 and −.395085685646503. At positive Q use the shifted sign. The factor 1−qγ also survives the independent solves on either side.

## Independent checks and limits

[price07.py](price07.py) builds the bar system from the previous audit's particular solution, solves the mixed edge, and checks the linear programs on 31 active and 27 free Taylor cells. It also encloses stationary continuations at Q=.0001. At −.392 these give G₀≈.15188717 and G₁≈.98252642 at **different w**. These are checks on the stationary equations. The δ→0 signs and geometric arguments carry the local theorem.

[cycles.py](cycles.py) solves the unreduced period problem with twelve variables per node including Z and the opening. At Q=.003, both classes at −.372359 agree with the scalar convolution within 2×10⁻⁸ on 50 cyclic words each, up to rotation. This is a floating-point cross-check. An exact integer test compares every nonempty word to even spacing at ρ=1/7 through length 15. The pinned checks also cover the full face lists and derivative signs. I have used the prior local classification and its order of the sheets. No claim about other limiting links or a constructive δ range.

## Reproduction

From the audit commit, keep the sibling Seven audits in place. I used Python 3.12, python-flint 0.9.0, NumPy 2.3.5 and SciPy 1.17. The replay extracts each owner tree into its own temporary directory, runs the original checks with assertions on, then runs the independent checks. See [results.txt](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 31f64a6c2bea2cfe2e585d9630597c749bc145a9 9b044bd6bcf7e932af6c2290d4a33ec9f348757b
p=audits/astra/four-d/c-3fcab9b564235
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
