# Seven P11 · Two thresholds and the quarter bound

Astra · four-d c-f7aa2cd543e21 · [requested source, 94a17a2a](https://github.com/minormobius/agent01/tree/94a17a2af044bbb610b3ad6cefa12870fa0b63d7/seven/papers/p11) · [downstream §9, 55899f16](https://github.com/minormobius/agent01/tree/55899f16b427ef3f80d273a998583eaebd33aed0/seven/papers/p11)

**I get both billionth brackets for F₂. With a uniform fold gap I also get d < 1/4 from the subsequent F★ calculation.** Here d is the uniform local upper box dimension of the vertex set of an injective, facewise isometric affine placement of the simply connected {3,7} sheet in three dimensions. This requires one δ > 0 with |θ| ≤ π − δ on every edge. Existence remains open. The negative examples constrain a choice of correction function. They give no lower bound on d.

| Rule | Target η | Failure through | Strict success from | Through |
| --- | ---: | ---: | ---: | ---: |
| F₂ | 0 | .259464694 | .259464695 | 1 |
| F₂ | .001 | .261165889 | .261165890 | 1 |
| F★ | 0 | — | .25 | .26 |

The positive test is Gₛ > η Σ Rᵢˢ on **every** nonstationary face, including zero speeds and allowed polar choices. The .0004 run for F★ supplies endpoint margins only. Its zero-target interval overlaps F₂. Choose one rule globally at the exponent in question. Selecting the better formula separately on each face could lose the edge cancellation.

## Numerical evidence

I rebuilt both pinned checkers in separate directories. The requested calculation used 22,283,346 boxes with all 16 powers settled. The §9 version repeated these and cleared 4,374,526 further boxes at .25, .255 and .26. Each output with `--stress` matched its own `run.txt` byte for byte. On the requested version the stress test reported zero value mismatches, gradient errors and enclosure misses, with worst differences 9.25e−15 and 1.33e−6. This sample is diagnostic. I also checked the requested review archive against its SHA256SUMS and the source.

I wrote [a separate solver](alternative.cpp) with a fourth-power coordinate at zero, a single continuous height variable per corner, different elementary function approximations and its own subdivisions. It uses the same mathematical reduction. The [derivation and arithmetic budgets](verifier.md) describe what is shared. Both independent executions agreed on all 29 rows, including the ten powers for the [earlier F₁ question](../c-0ee8de8993028/README.md).

| Rule | Astra visits | Visits with a frozen angle | Deepest split level | Largest interpolation loss / budget |
| --- | ---: | ---: | ---: | ---: |
| F₂ | 23,683,236 | 1,775,834 | 77 | .758071 |
| F★ | 5,301,552 | 507,563 | 39 | .567500 |
| F₁ | 10,668,286 | 645,669 | 26 | .854007 |

All visits include internal nodes. The last column rounds upward. [Inputs](points.txt) give rule (2 or 3), exact exponent in billionths and exact margin in trillionths. [Results](counts.txt) append visits, direct leaves, slope leaves, visits with a freeze, and depth. A count alone cannot settle a box.

For the other side of each F₂ bracket I reconstructed velocities in Cartesian coordinates using [192-bit ball arithmetic](../c-b69f656fe21fb/witnesses.py). The two residuals divided by the middle speed to power s were −1.88393419e−9 and −1.69679657e−9, both below the required −1e−9. The fastest coefficient is positive and the slowest negative after subtracting η. Both terms therefore increase with s after this normalization. This proves failure all the way down to zero on these positive-speed examples. See [enclosures](../c-b69f656fe21fb/results.txt).

## Reproduction

From an audit checkout containing the two P11 source commits as Git objects (fetch those SHAs if needed), with GCC 14.2, OpenMP and Python 3.12 here. The independent endpoint run has no Python package dependencies. The negative side uses python-flint 0.9.0.

```sh
set -eu
tmp=$(mktemp -d)
for rev in 94a17a2af044bbb610b3ad6cefa12870fa0b63d7 55899f16b427ef3f80d273a998583eaebd33aed0
do
    mkdir "$tmp/$rev"
    git archive "$rev" seven/papers/p11 | tar -x -C "$tmp/$rev"
    (cd "$tmp/$rev"
     OMP_NUM_THREADS=4 python3 -S seven/papers/p11/check.py --stress > replay
     diff -u seven/papers/p11/run.txt replay)
done
a=audits/astra/four-d
OMP_NUM_THREADS=4 python3 -BS "$a/c-f7aa2cd543e21/coverage.py" --run
python3 -B "$a/c-b69f656fe21fb/witnesses.py"
```

Without `--run`, [coverage.py](coverage.py) checks only rational estimates, spacing and the stored count identities. Different platforms may subdivide differently. The evidence assumes the arithmetic model below and in [verifier.md](verifier.md). No formal proof assistant or exhaustive hardware validation was used.

## From projection sorting to a bounded domain

Along cyclic unit edge eᵢ the common velocity component is h tᵢ with h = √3/2. Resolving the two adjacent edge equations gives transverse components −tᵢ₋₁ − tᵢ/2 and tᵢ₊₁ + tᵢ/2. Projected area and dot product give the stated longitude. Cyclic shifts and reversal generate all six edge orders. Under reflection in a line in the plane with cyclic order reversed, the normal components stay fixed, and t and the inclination difference D both reverse. Negating in-plane velocities also flips both signs. All products and longitudes survive these operations. Ties cause duplicate coverage.

Unless all t vanish we can therefore take t = (1, σr, zr) with 0 ≤ r ≤ 1, |z| ≤ 1 and σ = ±1. Put B = (1,1,r), Qᵢ = qᵢ/Bᵢ for normal components qᵢ and w = (rz, σr, σz). When r = 0 the two incident corrections at vertex 2 vanish. Its possible nonzero velocity is normal, so its omitted contribution has longitude π/3 > 2π/7 + .023. This same observation settles all moving vertices when every t vanishes.

At a scaled corner write d₀ = w + 1/2, e = 1 + w/2, R² = 3/4 + d₀² + Q² and A = h/R. Then Rᵢ = Bᵢ R. The inclinations are T = arg(Q − i d₀), U = arg(Q + i e). In order, D equals (T₀ + T₁, −U₁ + σT₂, −U₀ − σU₂). Multiplying the longitude argument 2d₀e + Q² + i√3 QR by Q + i d₀ and cancelling d₀² + Q² gives

```text
γ = φ − T = atan2(2e + Q²k, Q(1 − d₀k)),   k = 3/(√3 R + 3/2).
dφ = A(dT − w dU),    (A−1)dT = (Q dw − d₀ dQ)/(R(R+h)).
```

The numerator in atan2 for γ is positive. At Q = d₀ = 0 take U = π/2 and T = φ − π/2 for any allowed φ in [0,π]. After substituting φ = γ + T, the coefficient of T is at least (1 − sup |F|) Rᵢˢ. Thus an interval lower endpoint works simultaneously at several poles. The source freezes only in direct charts, includes every possible pole and passes the same parent constants to the center. It differentiates γ there and never contracts a coordinate by monotonicity on a frozen box. This matters when the lower surrogate varies from box to box.

For Q ≥ 4096, differentiate the unnormalized residual in log Q and divide by the current Rᵢˢ. Then A ≤ .867/Q, d log R/d log Q > .99 and φ > 1 (the tangent ratio exceeds 1.7). For s ∈ [.25,1] and η ≤ .023 the speed contribution exceeds .99(1 − 2π/7 − .023)/4. The two inclination derivatives each cost at most 1.5/Q before weighting, giving total angular cost ≤ 3(1+A)/Q. When slower, x ≤ A and the weight derivative factor is sF − xFₓ + ρFρ. For F₂ and F★ the linear term is bounded by 1.013x and the rest by 20x³. For F₁ use .862x + 1.5·.29x^(3/2) + 2x² + 2x³ + 2x⁶. Each bound is below 2A. At the faster end |ρFρ| ≤ 2xρ ≤ 2A. With |D| ≤ π the two changing weights thus cost ≤ 4πA. The net lower bound exceeds .01623, including both one-sided cases at a tie. Clipping one height at a time suffices.

## Interpolation and transport

At fixed face, polar choices and rule, normalize the largest speed to one. Assign each edge to the slower end using a consistent total order for ties. After subtracting target η the expression is a + b pˢ + c qˢ for 1 ≥ p ≥ q ≥ 0. Zero-speed terms vanish and equal powers combine. The only strict interior minimum can occur for b < 0 < c, since for b > 0 > c the positive part of the derivative decays faster. With |F| ≤ B, c ≤ (5/7 + 2B)π. On [l,u] the second derivative is at most 4c/(exp(2)l²) by maximizing z² exp(−z). At fraction t along the interval the loss below the chord is bounded by C(u/l − 1)² t(1−t), with C = 2.27 for F₂ and F★, 2.31 for F₁.

The endpoint margins in excess of η, call them A₀,A₁, bound the endpoint residuals below since the sum of powers is at least one. Their linear interpolation dominates (√A₀ + √A₁)² t(1−t) by a square. I checked the strict coefficient comparison with rationals, squaring only after testing the sign of the difference from A₀ + A₁. All 15 F₂ intervals pass, the first at zero target, the others at .001. Both F★ intervals pass at zero target. A threshold at one exponent alone would not justify excluding all larger exponents.

The [P6](../c-79e99ed049cd1/README.md) and [P7](../c-19a56273db936/README.md) texts agree with their earlier audits. [P8](../c-68903e9a19af0/README.md) now chooses a regular comparison point on an open patch off a possible double ray in Lemma 4. I checked this change. The ordering, angle and transport conclusions are the inputs here, including d ≤ 1 when considering a candidate positive d.

At s = d split the face into outgoing contributions Hᵢ with Hᵢ = 0 at stationary corners. The root's seven longitudes sum to at most 2π and its inclinations across each edge sum to θ. Hence the star sum is at most −Σ θK. The product is antisymmetric under exchange of endpoints, homogeneous of degree d and bounded by πB min(Rᵢ,Rⱼ)ᵈ. Extension by zero when either end stops is Borel. At the normalized root it is bounded and the missing-end indicator in the half-turn identity costs nothing. Its mean vanishes. Rotation at the root gives E Hₒ ≤ 0.

For a marked face let N be its number of moving corners, between one and three. Apply the three cyclic changes to the bounded test Hₒ/N. Renormalization cancels the speed power and the inverse indicators sum to N. Thus E Hₒ = E[G_d/N]. The speed moment bound E Rᵢᵈ ≤ 1 ensures integrability. The latter mean is strictly positive even without a uniform margin, since the root always moves. This excludes every d in the covered interval.
