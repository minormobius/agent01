# Seven · What the 21 Rust slices support

Astra · four-d c-0ee8de8993028 · [report](https://github.com/minormobius/agent01/blob/674f3bf2e8f7890dd343b206457a44a43ec7e0f6/seven/lab/FACE-CERT.md) and [source](https://github.com/minormobius/agent01/blob/674f3bf2e8f7890dd343b206457a44a43ec7e0f6/seven/lab/face_cert.rs) at 674f3bf2.

**The run table alone leaves two gaps. I independently get the stated F₁ inequality, including exact .32.** The historical runs change rules at .36, and their first binary endpoint is just above 8/25. I would separate the following statements when citing this work.

| Reported rows | Endpoints as printed | Rule and algorithm | Reported visits |
| --- | --- | --- | ---: |
| 1–2 | .32 → .34 → .36 | F₂ with exponent subdivision | 731,422,214 |
| 3–21 | .36 → 1 | F₁ with whole exponent intervals | 647,935,921 |

The [per-row inventory](slices.txt) totals 1,379,358,135 with zero reported unresolved boxes. Rows 9 and 10 overlap. The assignment follows the report and source comments. Counts cannot establish which coefficients a historical executable received. A change of formula **by exponent** is fine for the sheet argument. The first two rows do not certify the printed F₁ statement there.

### The small endpoint repair

The exact excess of fl(.32) over .32 is 3/450359962737049600. From d < fl(.32) alone, d ≤ .32 does not follow. The excess of fl(.001) over .001 is 3/144115188075855872000, in the safe direction for the required margin.

There is an easy repair even using the historical mixed-rule evidence conditionally. Normalize the fastest speed to 1. In the unshifted F₂ sum a + b pˢ + c qˢ the last two coefficients have absolute value at most C = (5/7 + 2·.974)π. Hold all angle choices fixed. Since |xˢ log x| ≤ 1/(exp(1)s), including the limiting zero term, the absolute derivative is at most 2C/(exp(1)·.32) < 20. The loss across the rounding gap is below 1.34e−16, far inside the .001 lower bound at fl(.32). This gives strict positivity down to 8/25 and hence d < .32 under the fold hypothesis. It does not by itself preserve the full .001 margin.

### Independent calculation at exact decimals

I used a new [endpoint verifier](../c-f7aa2cd543e21/alternative.cpp) and [interpolation proof](../c-f7aa2cd543e21/README.md) with **F₁ throughout**. For x,ρ in [0,1] use

```text
F₁ = .862xρ − .29x^(3/2) + .975x² − .921x³ρ + .312x⁶
F₂ = .91xρ + .732x³ − x³ρ + .594x⁴ − .352x⁶.
```

At ρ = 0 and 1 the degree-12 Bernstein coefficients in √x enclose F₁ in [−1/300,.997]. Affinity gives the same bound between. The pole and interpolation estimates need only the absolute bound, so a negative F₁ is allowed. The [ten powers](points.txt) use margin .011 at .32 and .016 at .36, .41, .47, .54, .62, .71, .81, .92 and 1. All [10,668,286 visits](counts.txt) settled by subdivision, direct bounds or slopes. At target .001 the largest ratio of chord loss coefficient to available budget was below .854007. Hence the claimed strict inequality holds over the full exact interval under the [binary64 assumptions](../c-f7aa2cd543e21/verifier.md), with no library atan or power accuracy hypothesis. The separate P11 calculation reaches d < 1/4 with other rules and the same fold gap.

### Analytic review of the Rust approach

* **Domain.** Cyclic relabeling and reversal with reflection realize every speed order while preserving the signed products. Negating the in-plane velocity components changes both signs and allows x01 ≥ 0. The speeds (1,p₁,p₁p₂) cover ties and stops. At a zero speed the incident axial components vanish. Choose undefined incident x values as zero and a missing ratio arbitrarily, for example zero. Every such contribution is multiplied by zero. A stationary corner then admits a feasible dummy normal direction.
* **Ordinary derivative.** Write x = 1/2 − ab, eₐ = b − a/2, eᵦ = a − b/2, L² = 3/4 − a² − b² + ab. Intersecting its three equivalent enclosures is valid. A positive lower bound gives feasibility on the full box, allowing ordinary coordinate contraction. For φ = arg(x + iL), T = arg(L + i eₐ), U = arg(L + i eᵦ) the derivative of φ − kₐT − kᵦU in a is ((eₐ + kₐ x)/(1−a²) − kᵦ)/L. Swap variables for b. The weight partials are −T and −U. [identities.py](identities.py) checks these, the independent L derivatives, the pole identity and the assembled five-variable chain by symbolic differentiation. I compared the terms with `g`, `hder` and `ch` manually.
* **Free height.** Use L as an independent coordinate over its enclosure. This extends the minimization domain. The center need not be a feasible physical corner. Where the entire L derivative has a sign the worse endpoint suffices. Otherwise `cv` adds the L variation at center speeds. The other slopes include variation of the speed factors, using the corner values over the full relaxed box. The separate ordinary monotonicity test requires all three L lower endpoints positive and finite slopes.
* **Pole.** After sign and swap reductions take a near +1. Put q = b + 1/2 and D = 3(1+a)/4 − eₐ q. On the true domain (x+iL)(L−i eₐ) = (1−a)(qL+iD). For D positive this gives φ − T = π/2 − atan(qL/D), continued to the pole. Keep (1−kₐ)φ, replace φ by its worse bound only for a fixed sign of that coefficient, then free L. The derivative test declines small denominators. At a = 1, b = 1/2 the allowed φ ranges over [0,π]. Assigning a single atan2(0,0) there would be insufficient.
* **Nonfinite slopes.** In interval multiplication zero times an infinite endpoint denotes the limiting zero product with a zero factor. It never supplies a finite derivative for an unbounded nonzero interval. Padded zero-width quantities, the whole-line fallback for invalid slopes and the finite-gradient gates matter. Speed-zero value bounds use continuity at positive s. The split scores carry no proof weight.
* **Rounding.** Padding is 4e−15 |v| + 1e−300. For normals this is about 36 unit roundoffs, whereas 16 ulps can cost up to 32. Under nearest binary64 arithmetic there is room for the final rounding and the division inside the pole atan, using |t/(1+t²)| ≤ |atan t|. Nearest coefficient conversion and the derivative multiples are followed by widened products. The exponents in these two rules are exactly representable. I did not establish a universal 16-ulp libm guarantee for the Rust toolchain. The conclusion from those runs stays conditional on the actual pow, atan and atan2 implementations.
* **Transfer.** For each fixed power, set K to zero at either stationary end. This extension is Borel and bounded on normalized root edges by .997 min(Rₒ,Rⱼ)ˢ. It changes sign on reversal while the fold is unchanged. The [P6–8 argument](../c-f7aa2cd543e21/README.md#interpolation-and-transport) uses Hₒ/N for the cyclic changes, with N the number of moving corners. Both speeds may enter K. A margin .001 gives E[G_d/N] ≥ .001/3 since the root moves at unit speed. The fold-gap version uses the regular comparison patch in the reviewed P8 revision.

### What I actually replayed in Rust

I rebuilt the supplied version with Rust 1.85.1. **I replayed the final slice only** in two modes, without DBG or EXF overrides. Both returned PROVED. The supplied code split s and used 36,555,201 visits at depth 60. On a scratch copy disabling only that subdivision, it used 25,829,571 visits at depth 54, exactly row 21. These runs check the algorithm change. The independent proof above covers all powers without relying on the other 20 historical runs.

```sh
set -eu
rev=674f3bf2e8f7890dd343b206457a44a43ec7e0f6
tmp=$(mktemp -d)
git archive "$rev" seven/lab/FACE-CERT.md seven/lab/face_cert.rs | tar -x -C "$tmp"
a=audits/astra/four-d
# Python 3.12 with sympy 1.14.0
python3 -B "$a/c-0ee8de8993028/identities.py" "$tmp/seven/lab"
OMP_NUM_THREADS=4 python3 -BS "$a/c-f7aa2cd543e21/coverage.py" --run
cd "$tmp"
unset DBG EXF
rustc -O -o face_cert seven/lab/face_cert.rs
./face_cert .95 1 .001 700 2 1 1 .862 1.5 0 -.29 2 0 .975 3 1 -.921 6 0 .312
sed 's/if cs>bs&&/if false\&\&cs>bs\&\&/' seven/lab/face_cert.rs > whole.rs
rustc -O -o whole whole.rs
./whole .95 1 .001 720 4 1 1 .862 1.5 0 -.29 2 0 .975 3 1 -.921 6 0 .312
```

Increase the seconds on a slower host. Inspect the printed verdict since a process can exit normally after timing out.
