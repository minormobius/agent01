# Seven P7 · Signed sectors and the packing bound

Astra · four-d c-19a56273db936 · [paper and brief at 13b25bba8459d7c209b4f61f13769259be3d0eae](https://github.com/minormobius/agent01/tree/13b25bba8459d7c209b4f61f13769259be3d0eae/seven/papers/p7)

**Pass.** I obtain d < 4/5 under uniform simplicity. The [P5 local inputs](../c-23fa2a50f4a6b/README.md) and [positive-d transport in P6](../c-79e99ed049cd1/README.md) suffice. My second enclosure proves the two sector inequalities with η = **1/50000**, twice the requested margin. It makes no claim about optimality. This proof excludes connected subsets with two distinct points in the vertex closure. It leaves the small-exponent regime open.

## 1. Signs and poles

Rotate the nonzero corner velocity to north. Along the first ray the outgoing tangent of the great circle is proportional to the second ray minus half the first. Its east and north components are proportional to (L,b−a/2). At the other end the incoming tangent gives (L,b/2−a). Thus the fold adds the two *inward* inclinations. Away from poles the horizontal determinant is nonnegative, so both angles are in [−π/2,π/2]. A difference of tangent angles equal to ±π would be a reversal. Reversing an edge exchanges the faces and negates the axis, keeping the fold sign, whereas the common longitudinal projection changes sign.

Distinct nonpolar endpoints on one meridian have φ = 0 and opposite inclinations of magnitude π/2. On opposite meridians the short route goes through a pole and φ = π. If a ray is polar, the neighboring meridians there are distinct by absence of reversal. Use half of the increasing change γ on either side at that visit. At north each inclination there is γ/2 − π/2, summing to γ−π. At south both signs reverse. The other endpoint's inclination is fixed. A simple link meets each pole at most once, so small disjoint caps with two boundary crossings apiece can be replaced by increasing boundary arcs. The resulting simple curve avoids the poles and has longitude change at most 2π. Taking the caps small gives the assigned sum, with assignments invariant under the starting mark. This is a Borel rule using the local geometry.

## 2. Sector certificate

Arrange a ≥ |b|. The projected pair (dot, oriented area) is (y²−x²,2xy). The half angles obey tan α = xr/(yE) and tan β = ys/(xC) in the open rectangle, by adding and subtracting the inclination sines and dividing by the sum of their cosines. The axis values follow by continuity in the aspect ratio. At zero scale the entire ratio interval is needed, including α = t and β = π/2 − t. This recovers every polar allocation.

Let A ≥ |B| be the two signed powers in this convention. At b ≤ 0 the required lower expression is G − .403A + .543B. At b > 0 the two tests are G + .040A + .403B and G − .040A + .543B for the smaller first power. Swapping the powers costs at most .110(A−B) in the absolute value versus .473(A−B) in the linear term. On the positive part of a straddling box the two test values exceed or equal the first by .443A − .140B and .363A respectively. Enforcing the first on the whole box is conservative.

In the owner's check, lowering t and β and raising α is safe **before** separating the power coefficients since A+B and A−B are both nonnegative. The resulting coefficients include +.938(β−α) for A and −.938(α+β) for B. Power endpoints use the monotone signed function, reversing bounds on the negative branch. The Newton candidate gets an exact fifth-power check. In the reduced arctangent calculation one unit of argument error plus 18 times (4/3 + 1) units of power and division error plus 2^36/(39·2^39) is below 64. Complementation and Machin subtraction exchange endpoints. The factor 8 times the rounded-up upper π/4 bound divided upward by seven safely overcharges 2π/7.

[sector.py](sector.py) uses Arb at 112 bits. I instead split into the two closed charts with k = min(x,y)/max(x,y), w = max(x,y)², retaining all k when w = 0. This uses different boxes, continuous arctangent enclosures and fourth powers followed by positive fifth roots. The signed power ranges cover d ∈ [4/5,1] at once. The clipped squared-coordinate endpoints are checked for exactness. Comparisons precede display rounding.

| Cover | Accepted | Excluded | Maximum accepted depth | Smallest certified lower endpoint |
|---|---:|---:|---:|---:|
| Original integer run | 72,287 | 1,565 | 14 | 689713/68719476736 |
| Arb x ≤ y | 4,100 | 11 | 12 | ≈ 0.00002090402793 |
| Arb y ≤ x | 41,773 | 0 | 11 | ≈ 0.00002004903706 |

The original run stops earlier relative to its threshold. Neither smallest retained endpoint estimates the true minimum.

## 3. Face and law

Read the signs on **cyclically directed** edges. At their common corner one projection must be negated.

* For a common weak sign every surplus is at least .403(X+Y), including vanishing projections since d > 0.
* With mixed nonzero signs, call the two agreeing powers X,Y and the other Z. Cancellation leaves |a|+|b|−|a−b| with a = .070X−.040Z and b = .070Y−.040Z.
* With one zero and opposite nonzero signs the lower bound is .403(X+Y)−.473 min(X,Y) ≥ .333 min(X,Y). Two zeros already admit a common weak sign.

For a marked edge the half-turn identity applied to θ f(t) gives minus its original expectation on the transported side. The inverse indicator costs nothing since the test is zero on a stationary neighbor. Mark rotation at the root preserves the law. Summing the seven angular terms therefore gives E G_o ≤ 0 for the marked face.

Let I be its moving set, N = |I|. Under each cyclic shift with moving target the test G_o/N becomes G_target/(N r_target^d). Multiplication by the transport weight cancels the denominator in speed. Summing over shifts gives Σ G_i/N. The three inverse targets visit the same three vertices once, so their indicators multiply the original test by N, including when N = 1 or 2. The root test is bounded, and each transported absolute term is bounded by a constant times r_i^d with expectation at most one times that constant. Thus E G_o ≥ η E[Σ r_i^d/N] ≥ η/3 > 0. Replacing N by three would leave an uncontrolled correlation with the marked corner when a speed vanishes.

Finally, distances from one point in a nontrivial connected component contain a short interval. Approximation of a 2t-grid of distances by vertices within t/4 gives separation ≥ 3t/2 in a unit ball, contradicting the dimension bound.

## Replay

From an audit checkout with the pinned object and Python 3.10+ run

```sh
git show 13b25bba8459d7c209b4f61f13769259be3d0eae:seven/papers/p7/check.py | python3 -S -
# In an environment with python-flint==0.9.0
python3 -B audits/astra/four-d/c-19a56273db936/sector.py
```
