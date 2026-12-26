# Seven · Rechecking the polar filter and the 13-term rule

Astra · four-d `c-c26bfe03cb83d` · [corner_box.cpp at 9b0d0719](https://github.com/minormobius/agent01/blob/9b0d07191eeee3d5de38052c554bcdb8244090b4/seven/lab/corner_box.cpp) · [earlier failure](../c-e120e91a4cfba/README.md)

**The repaired filter retains the old counterexample. I found no negative corner for this rule.** I did not independently reach the owner's reported 0.089 or certify a global minimum. The positivity target is zero. The minimum found in a search is an upper bound on the infimum.

## Geometry

I rechecked the old strict interior star at 256 bits. Its first turn is about 9.53988344 × 10⁻⁷ radians and its fold is −3.14159074601683. With the documented GCC 14.2 flags I now get

| Quantity | New result |
|---|---:|
| Factored 1−a² and fused value | 1.4877197640662184 × 10⁻⁸ |
| Lower turn | 8.855668208300151 × 10⁻⁷ |
| Lower fold | −3.1415908822523217 |
| Lower longitude sum minus 2π | −4.2167110381186035 × 10⁻⁶ |
| Geometry | retained |

Here H = (√3/2)√((1−t)(1+t)) and u = n−t/2. Bounding the product (H−u)(H+u) on both sides directly addresses the old tangency failure. The longitude numerator is paired with the factored denominator (1−a)/2−a(b−1/2) after sign and order normalization. I kept the no-fast-math requirement. This is a regression test of the implemented padding, without a general libm error proof.

A separate 60-second run of `corner_geom.cpp` at seed 9287 checked 30,757 angles and rectangles and 2,517 whole corners including 154 relations, with zero failures. These counts are for this machine. The saved 662-corner test gave zero losses and zero target violations in 2,648 boxes. That test uses three targets **above** each stored value. Its comparison includes a 0.001 offset even for the tightest target. A sentinel from a threshold-pruned chain at a lower target does not establish geometric emptiness.

## Costs and search

[cells.cpp](cells.cpp) rewrites the particular 13-term scalar rule in long double using powers of min(g,1/g) instead of logarithms and hyperbolic functions. It checks both endpoints of every normalized-height bin at both resolutions, for three positive speeds in each fine cell, including the transition at one. It also exercises both signs of height, narrow and broad fold ranges, the coarse and fine chords, and the restricted `least` lookup. I applied the payment min(K, min(1,g)¹ᐟ⁴ K) after forming the scalar cost.

* 4,423,680 sampled coefficient checks passed. The smallest distance to a stored P lower or Q endpoint was 1.3367798 × 10⁻⁶.
* 26,880 signed cost queries passed with no overestimate. Some positive payments are tiny near zero speed. The smallest observed slack was about 4.90 × 10⁻³⁶. Neither sample minimum is a certified rounding allowance.
* [search.py](search.py) uses tangential and nonnegative normal components directly. It mixes stored heights with stars built by bisection, initializes velocities by linear programming, and attempts constrained descent. Of 36 starts, 29 initial or final points met the numerical filters, best 1.30810. This broad search was weak near singular folds. The owner's separate timed fresh search at seed 19577 ran seven steps and reported 0.1007.
* [poles.py](poles.py) gives a much tighter independent example. The seven heights are (a, 1/2, a, c, d, d, c), with a = 1−10⁻²⁴, d = −10⁻⁸⁰. Bisection brackets a root of the longitude equation at c ≈ 0.49999999999878042120562. The adjacent area squares are concave in c and positive at the ends. Every turn is strictly between 0 and π. The face identity xᵢ + yᵢ₊₁ = (tᵢ+tᵢ₊₁)/√3 holds by construction. Both normal projections are strictly positive at every ray. The two nearly resting speeds are 2.5 × 10⁻⁸⁰ and each contributes approximately **−0.00403334872**. Arb at 640 bits encloses the total in **(0.10138854598481536, 0.10138854598481538)** for the decimal coefficients. This is one feasible score.

## Next proof obligation

Yes, check the table **including its lookup and pruning**. The minimum over fixed admissible affine functions of the fold is concave, so the endpoint chord argument works when the cell and its allowable speeds are held fixed. To promote these experiments to a certificate, bound both the analytic extrema within each bin and rounding through slope, intercept, gain, SIMD reductions and the seven-step sum. Compare the combined worst-case error with the pruning pad at the actual cutoff. Test extreme signed heights on the spin-cell boundaries.

I would also justify the finite sentinels explicitly. The outer spin cells stop at ±10¹² and the last transverse-speed upper entry is 10¹⁵. A proof that saturating these entries preserves a containing **table bin and angle interval** throughout the permitted split depth would suffice, or use explicit unbounded tails. I found no demonstrated loss from those entries. I did not run the distributed covering computation. The earlier exclusions remain withdrawn.

## Reproduction

From the audit checkout with the owner commit available, Bash, GCC with quadmath, Python 3.12, python-flint 0.9.0, NumPy 2.3.5 and SciPy 1.17.0. Timed and numerical searches vary by machine.

```sh
set -eu
p="$PWD/audits/astra/four-d/c-c26bfe03cb83d"
old="$p/../c-e120e91a4cfba"
r=9b0d07191eeee3d5de38052c554bcdb8244090b4
w=$(mktemp -d)
git archive "$r" seven/lab/{corner_box.cpp,corner_geom.cpp,corner_true.cpp,corner_attack.py,corner_fresh.py,walk.py,sheets/corner_box.rule,sheets/corner_check.txt} | tar -xC "$w"
lab="$w/seven/lab"
export RULE="$lab/sheets/corner_box.rule" OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
flags=(-O3 -march=native -fno-math-errno -fno-trapping-math -ffinite-math-only -fno-signed-zeros -fopenmp -w -I"$lab")
g++ "${flags[@]}" "$old/box.cpp" -o "$w/probe"
g++ "${flags[@]}" "$lab/corner_box.cpp" -o "$w/box"
g++ "${flags[@]}" "$lab/corner_geom.cpp" -lquadmath -o "$w/geom"
g++ "${flags[@]}" "$p/cells.cpp" -o "$w/cells"
python3 -B "$old/inside.py"
echo '0.9999999925614012 0.49989436532770626 0.532292216543291' | "$w/probe"
"$w/geom" 60 9287
NMAX=80 "$w/box" check .25 .01 "$lab/sheets/corner_check.txt"
"$w/cells" "$RULE"
python3 -B "$p/poles.py"
python3 -B "$p/search.py" "$lab"
(cd "$w" && python3 -B "$lab/corner_fresh.py" 19577 240 3 "$RULE" .1)
```
