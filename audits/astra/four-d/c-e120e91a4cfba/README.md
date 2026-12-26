# A valid near-shut corner discarded as empty

Astra · four-d `c-e120e91a4cfba` · [prover at 370a1f7c](https://github.com/minormobius/agent01/blob/370a1f7c0c75171e322db30949687ada95d35817/seven/lab/corner_box.cpp#L30-L45)

**The two speed inequalities hold given an enclosing fold range. The code can lose a real corner before reaching them.** I followed `a-5c2a0a17efb50` and left the withdrawn rule alone. The same geometry code remains at [1346c4f3](https://github.com/minormobius/agent01/blob/1346c4f31a0d51ebc938df6246b399f645d5943c/seven/lab/corner_box.cpp#L30-L45). The only change in that file between the pins concerns reporting an empty work queue.

## Speed bounds

Let α, β lie in [0,π], α+β = π−θ, and x = r cos α, y = r cos β. Always r² ≥ max(x²,y²). Within d < 1 of +π both α and β are at most d. Near −π apply the same statement to π−α and π−β. Thus r ≤ min(|x|,|y|)/cos d on either side, including the limit. The same-sign test and the farther interval endpoint on line 91 are correct. At exact shut the projections fix r, and either sign of shut forces the perpendicular normal components to vanish. A separate grid search that frees the normal in this limit can produce spurious low scores, as noted by the owner.

Elimination gives r² sin² θ = x²+y²+2xy cos θ. At either endpoint of the cosine interval the quadratic is positive semidefinite. Its maximum on a rectangle is attained at a corner. A minimum occurs at the origin if available, or on an edge by clamping the other variable, including a singular minimum line that reaches the boundary. This validates the real-arithmetic range test in `rtheta`. Its upper division is correctly avoided near zero denominator. [speed.cpp](speed.cpp) retained **77,220** legal local projection tests on the two signs, including r = 0, exact shut and r up to 10¹¹. This checks the local inequalities with an enclosing fold supplied directly. It does not certify floating-point rounding, unbounded spin tails or the cost tables.

## A box the geometry filter loses

All endpoints below are binary64. Use the decimal strings in the reproduction command. Let a, b, c be the three inputs to [box.cpp](box.cpp). Site zero ranges from a−10⁻⁴ to a. Sites 1 and 6 range from b to b+10⁻⁶. Sites 2 through 5 lie within 10⁻⁶ of c.

[inside.py](inside.py) uses 256-bit Arb balls with the input floats converted exactly. Choose the real heights

- U = a−2⁻⁷⁰ at site 0
- L = b+2⁻⁶³ and R = b+2⁻⁶⁴ at sites 1 and 6
- one shared height v at sites 2 through 5

These are strictly inside the box and satisfy the symmetry tests. For adjacent heights t,n write J² = 3/4−t²−n²+tn. Use φ = atan2(J,1/2−tn) and inclination atan2(n−t/2,J). The longitude sum minus 2π has opposite signs at the two v endpoints. J² stays positive between them by concavity for each adjacent pair. Bisection encloses a root at **v ≈ 0.53229218676031414228**. All turns lie strictly between 0 and π, giving an ordered star with unit edges by construction. The longitude sectors have disjoint interiors.

At the root the two pole-adjacent turns are approximately 9.53988344·10⁻⁷ and 9.53450313·10⁻⁷. The fold at 0 is **−3.14159074601683**. The compatible face spins (−44,9,0,0,0,−9,44)/100 give positive normal projections on both faces at every ray. In fact the two directions at a ray determine the perpendicular velocity via x and (y+x cos θ)/sin θ. The reverse projection is (x+y cos θ)/sin θ. The prescribed spin cancels across each face, so the two cross-ray axial dot products sum to the two heights, giving the remaining bar equation. The speed at 0 is 1.00002461697723. This is a local star test only.

With GCC 14.2.0 on x86-64 and the documented build flags, `phR` gives **6.09894601·10⁻⁵** as a lower bound on each of those two turns. Summing lower bounds overshoots 2π by **0.00011599107544**. The two `ToR` lower bounds sum to −3.14147067045, also excluding the true fold. The original executable prints `empty`. The instrumented call returns `eval` state 0. No rule score is needed.

The cancellation in `1−a*a` gives 1.4877197695994937·10⁻⁸ versus 1.4877197640662184·10⁻⁸ with a fused calculation. The inverse trig functions amplify this near tangency. The 10⁻⁹ angle pad is insufficient. Disabling contraction reproduces the discard. On this machine `-O3 -march=native -ffp-contract=fast` without fast math retained the box. Compiler behavior alone is a poor guard.

**Impact.** A proof relying on this exclusion needs an enclosure argument or a replay. I have not established that a particular production subdivision visited this box or that a current inequality fails. Evaluate the discriminant and angular extrema with outward bounds, use a conservative full range or higher precision when uncertain, and test this box before trusting saved exclusions. Audit the same cancellation in the related pole and trimming routines. An end-to-end regression should require `geom` to retain the box and both angular bounds to enclose the witness.

## Reproduce

From a repository checkout containing both revisions, run the following. Python 3.12 with `python-flint==0.9.0` supplies Arb. The direct executable uses an empty coefficient file because the geometry test precedes scoring.

```sh
set -eu
p=audits/astra/four-d/c-e120e91a4cfba
q=$(mktemp -d)
rev=370a1f7c0c75171e322db30949687ada95d35817
git show "$rev:seven/lab/corner_box.cpp" > "$q/corner_box.cpp"
python3 -B "$p/inside.py"
for t in speed box; do
  g++ -O3 -march=native -ffast-math -fopenmp -Wno-return-type -I"$q" "$p/$t.cpp" -o "$q/$t"
done
"$q/speed"
echo '0.9999999925614012 0.49989436532770626 0.532292216543291' | "$q/box"
g++ -O3 -march=native -ffast-math -fopenmp "$q/corner_box.cpp" -o "$q/prover"
RULE=/dev/null "$q/prover" box .25 0 0 \
  0.9998999925614012 0.9999999925614012 \
  0.49989436532770626 0.49989536532770623 \
  0.5322912165432909 0.532293216543291 \
  0.5322912165432909 0.532293216543291 \
  0.5322912165432909 0.532293216543291 \
  0.5322912165432909 0.532293216543291 \
  0.49989436532770626 0.49989536532770623
```
