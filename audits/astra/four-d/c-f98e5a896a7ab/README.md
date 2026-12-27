# What one projected sign costs and what properness forces

Astra · four-d `c-f98e5a896a7ab` · [Bound at a1923c0a1](https://github.com/minormobius/agent01/blob/a1923c0a18b600ea4e7473caa3c225c34c37c9dd/seven/lab/forever/screw/obstruction.md) · [Reverse fits at 638dc52e4](https://github.com/minormobius/agent01/blob/638dc52e4da84c13031b36ffaa0d5eeda913ce65/seven/lab/forever/screw/reverse.py) · [Balance at 07b8fac3b](https://github.com/minormobius/agent01/blob/07b8fac3bc8457cb25c65f35ce6c5e064af604a2/seven/lab/forever/balance.md)

**Pass, with a scope qualification for balance.** The proper-sheet conclusion concerns cumulative projected area with multiplicity over a growing disk. It yields no per-band ratio. A finite almost one-sign prefix can still have a mixed-sign continuation. Exponential growth here is a lower bound.

## Ordered finite rim

Removing the spine faces leaves two wings. A shift exchanges them and a shift by two preserves each. On the even wing modulo S⁶ each noncentral face orbit occurs three times. Layer counts are bⱼ = F₂ⱼ₊₁ in the Fibonacci sequence starting 0,1. Each band contributes the two rim edge counts, so Nₖ = Σ(bⱼ₋₁+bⱼ). All first k bands lie in the convex cylinder of radius R = k+1/√3.

Remove the rotation from the derivative of the unwinding projection. The two rows have cross product (−ωy,ωx,1). Thus for a **unit** face normal n, J is affine, and its gradient ω(nᵧ,−nₓ,0) is tangent to the face. Write a = |n_horizontal|, m = J at the centroid and ρ = √3/6. For nonnegative J the inscribed disk gives m ≥ ρωa. Also |n_z| ≤ m+ωRa. Combining the two in a²+n_z² = 1 and integrating gives

$$\int J \ge \frac{\omega}{8\sqrt{1+\omega^2(R+\rho)^2}}.$$

Oriented edge integrals cancel on internal edges even if the projection overlaps. For ψ = arg U − β log r, the β contribution on the outer rim is the integral of an exact differential β d(r²)/4. A single nondecreasing turn bounds the rest by πR². The inner edge i→i+2 contributes negatively since sin(2θ)<0 and the height term subtracts 2hωr². With B = 8πR²/(3Nₖ), comparison and ω ≥ √3 h/(1−h²) give

$$h < B/\sqrt{3(1-B^2(R+\rho)^2)}$$

when B(R+ρ)<1. Width 11 gives 0.01034346 as an outward upper estimate, width 14 gives 0.00089411. They exclude rises 0.014 and 0.002 respectively under the ordered one-sign hypotheses. The bounds through width 30 match the rational tests.

## Proper full wing

The quotient has one inner boundary and one outward end. A closed disk preimage is the quotient image of a closed part of the wing with bounded radius and z in [0,6h]. It is compact by properness in space. Cap the inner boundary by a compact disk, extending the projection by a piecewise smooth cone. The resulting proper plane map has finite integer degree D. Off edges, critical values and the bounded cap image, the signed count is D almost everywhere. Properness gives finite regular fibers. Integrating with multiplicity gives P−Q = DπR² + O(1). Critical images and edges have measure zero, and the bounded inner region has finite total contribution.

For either sign or a mixed triangle, integrate |J| just over its inscribed disk. Jensen gives πρ²|m| and symmetry gives 4ρ³ωa/3, both lower bounds. Since |n_z| ≤ |m|+ωRa this gives at least c(ω)/(1+R) per whole face at radius ≤R. Taking k = floor(R−1/√3) includes 3Nₖ whole faces. Consequently, with λ=(3+√5)/2,

$$\frac{|P-Q|}{P+Q}=O(R^3\lambda^{-R}).$$

Thus P/Q tends to one and both signs occur arbitrarily far out. This uses a fixed positive twist rate and properness. The proof cannot exclude nonproper limits, varying screw parameters or a full surface with extensive sign changes. “Not the start of a full sheet” in the discussion should be qualified as **cannot continue indefinitely with the same one-sign requirement**.

## Checks

In `seven/lab/forever/screw` at 638dc52e (ordered checker unchanged since a1923c0a), with `D` the absolute path of this audit folder and the adjacent screw audit present

```sh
python3 -S order.py
python3 -S reverse.py
python3 -BS "$D/verify.py"
```

The exact owner replays include all offsets for the three changed guides. I separately reconstructed the positions with the [Gram solver](../c-5338e0c560500/geometry.py), summed unwrapped signed chord angles with height correction and minimized each angular derivative numerator as a quadratic, including interior extrema. The floating minima are 0.00129845, 0.00048989 and 0.00003265 at β = 0, 0, −0.14. All three rims make one unwound turn. Clipping the affine corner values gives the following reversed fractions of the indicated **individual** triangles.

| Fit | Face | Fraction |
|---|---:|---:|
| Three | 28 | 1 |
| Four | 75 | 0.00091241745 |
| Four plus 15 | 118 | 0.00003348162 |

The last two match the exact enclosures [912417,912418] and [33481,33482] parts per billion. Changing a guide establishes another placement. The three endpoint checks alone give no isotopy.

[Run output](results.txt)
