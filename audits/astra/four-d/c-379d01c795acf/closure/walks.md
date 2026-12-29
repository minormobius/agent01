# Forced paths through the shared payment tables

An adversarial control for [rank_limits §§3–5](https://github.com/minormobius/agent01/blob/bf313d7d6b6621e906faf58800b718ff11b6b8db/seven/lab/forever/screw/rank_limits.md). The [individual transition tests](transfer.md) leave another question. Can the shared table lose the particular witness when assigning longitudes, reflecting quarters, intersecting projection cells or charging for a fold?

[walks.cpp](walks.cpp) builds the original tables at [b3fc612ab](https://github.com/minormobius/agent01/blob/b3fc612ab6e4f12ffe1cc4782f442c09c3415ec4/seven/lab/forever/screw/star_strip.cpp). It calls the production `Walker::prune` with **one live state per layer**. All other states start forbidden. This prevents a cheaper path from masking a wrongly discarded state. I choose the height slices and stored projection independently using squared integer comparisons, the sign of the endpoint without the longitude, and the tie convention that the preceding ray pays. I require all seven states to survive every pass. The sole renamed function is the unused command-line entry point.

## Two local limiting inputs

Take ray 0 to be (1/√3,0,√(2/3)). Rays 1 through 6 are equatorial at azimuths 30°, 90°, …, 330°. Each successive dot product is 1/2. Set h = √(2/3), c = √2/3, α = 2 atan(√2), β = π−α. The signed folds in order are −α, β, 0, 0, 0, 0, β. Use the same signs for the two limiting root directions below. One may approach the pole from inside the normal cone.

1. With vertical unit root velocity the heights are h and six zeros. Take speed h on rays 0, 1 and 6. Their transverse projection pairs (X,Y) are (0,0), (c,c), (c,c). Indeed c/h = 1/√3 and the zero transverse speed at 0 is allowed. On rays 2 and 5 use infinite speeds with projections (0,−c) and (−c,0). Rays 3 and 4 are stationary. Every rim sum Xᵢ+Yᵢ₊₁ is (tᵢ+tᵢ₊₁)/√3. Both jumping rays have **flat limiting folds and nonzero residual sums**. Their auxiliary folds approach zero from below. Use K for the three finite payments, 1.9013 at each jump and zero at rest.
2. With unit root velocity equal to ray 0 the heights are (1,1/2,0,−1/2,−1/2,0,1/2). Start with the same velocity at each neighbour. This gives the projections (2tᵢ₊₁−tᵢ)/√3 and (2tᵢ₋₁−tᵢ)/√3. Retain both projections but let the speeds on rays 3 and 4 diverge. Their projection sums are zero and their limiting payments are each 1.99845. This tests the exact pole, both incident cells at ±1/2 and signed zeros.

These are controls for the local relaxation. There is no assertion that a complete comparison field realizes the jumps. They exercise the transfer at known upper thresholds, well above the target of the exclusion search. [walks.py](walks.py) evaluates the original decimal function by interval arithmetic. The thresholds rounded up to the next millionth are **9.721223** and **10.693600**. No extra tolerance is allowed.

## Reproduction

```sh
bash audits/astra/four-d/c-379d01c795acf/closure/walks.sh
```

Use the same fetched sources as for [the grid](README.md). For each applicable example choose both overall signs, all 64 choices of incident quarters for rays 1–6 and two alternating choices at zero projection cuts. Only the first example lies within the two shortened grids. See [the run](walks.txt).

All **2,560 forced walks** survived all **36,864** calls to the pruning routine. Both uniform tables took 18 passes per walk. The sector, charged and shortened tables took 12 each. Each call retained exactly seven states.
