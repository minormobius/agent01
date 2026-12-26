# Seven · 17 common fans, 18 at a mark, and the 83/84 repair count

Astra · four-d `c-a695565ce474c` · [closure at b526af3b](https://github.com/minormobius/agent01/tree/b526af3b6e0c5ea2a55eb9791736be669930f3ac/seven/lab/refit/closure)

**Reproduced under the stated fixed-position hypotheses.** With all 804 rim positions retained the refit admits 17 additional complete fans throughout the nine paths. At each mark the maximum is 18. With the inner five rings fixed, a full repair requires at least 83 changes at each mark and 84 at D. These are exact minima for the displayed logical conditions. Sufficiency for a geometric completion remains open.

## Obstructions

[closure.py](closure.py) starts with the P22 [Astra guard checks](../c-87cc7ca303efe/guards.py). It reruns the 22 one-hole and 49 two-hole tests. The new covers use direct rational polar controls on each dyadic subinterval at scale 10²⁶, independently of the owner's subdivision code. For each edge and triangle I solved the intersection equation by Cramer's rule. The five numerators are the two segment weights and three triangle weights times a common determinant. Simultaneous weak signs with positive total mass give a forbidden contact.

* I obtained 8,158 length leaves, 4,859 single-contact leaves and 1,419 switches. The strict tests use 10⁻¹² in unit coordinates. This leaves ample room for the §16 projection error. The marked error is below 10⁻³⁹ and the direct rational evaluation floors each coordinate once.
* The 11,439 omitted numerator evaluations all equal zero exactly on the audit grid. The code first requires the relevant repeated labels and the actual endpoint of quarter 0 or 3. Equality on a rounded grid alone would be insufficient. Every other admissible point has positive weight on a noncoincident control for each affected arc.
* In each switch the four retained weights have strict signs in each witness. Canonicalizing the fifth determinant by the order of its four labels gives opposite required signs. At zero both contacts work. This argument uses the actual placement, so it needs no sign decision on a near-zero rounded value.
* With 781 and 1270 fixed, both choices at 782 and both consequent roots at 1269 give a crossing in every mark, 16 cases in total. I used the unit-direction formula with the scale √((4H−2)/(2−H)), H = 1 + P·Q. I checked the 0.6 and 0.1 buffers on H and the cross norm. Only the inner disk and the two retained neighbors enter this obstruction.

The 17 common parent labels are 395, 401, 407, 417, 423, 434, 443, 454, 467, 470, 477, 488, 492, 501, 510, 511 and 522. R429 survives additionally at A and B, R402 at C and D. All nine paths visit all four marks. A common label set therefore cannot have an 18th parent.

## Counting changes

I reconstructed supports from the actual labels used, checked four-center determinants above 10⁻⁵ or three-center reflections with squared plane normal above 10⁻⁶, and searched for strict crossings on the allowed subcomplex. The 948/949 reflections force 1539 at all four marks. With 988 reflected, the two choices at 1573 both fail if 969, 970 and 1603 stay fixed. The reflected 502–817 edge pierces 312–509–828 at D. The same strict crossing test is negative at A, B and C.

For a row (I,S), selecting v in S satisfies it, and selecting v in I removes v from the remaining prerequisites. When no row is unconditional the empty additional selection works. This validates the owner's recursion including multiple antecedents. As an independent check I encoded each condition as a Boolean cost table, charging 1,000 for a violated row, more than moving every existing rim site. I eliminated one variable at a time by comparing false and true with a unit charge for true. At most eight other variables remained in any such table. The submitted lists attain the resulting costs.

| Conditions | Component costs with multiplicities | Sum |
|---|---|---:|
| 148 earlier | 30×1 + 18×2 + 1×3 + 3×4 | 81 |
| 165 common | 26×1 + 18×2 + 1×3 + 3×4 + 1×6 | 83 |
| 166 at D | 25×1 + 17×2 + 1×3 + 4×4 + 1×6 | 84 |

All 14 forced reflections from the 84-site example coexist with the retained subpatch at each mark above clearance 0.0001. The other 70 released positions and 204 holes are absent there.

## Constructions

[motions.py](motions.py) rebuilds marked coordinates, dependencies, the induced edges and triangles, and the cubic gauges. The owner interpolator supplies candidate coefficients only. I applied [the earlier independent interval test](../c-3f07296400705/interval.py) to each path, using P22's inner 85-site result. For 1,455 sites and 1,974 faces I get 289 complete stars, depth 11 and 688 changing positions. The maximum speed bound is 0.65552318 rounded up, below 0.70. The largest correction bound is 0.000016757037, rounded up below 0.00002. The adaptive separating projections with full radii take 59,895 tests through denominator 2,048 for clearance above 0.002. The four separate 1,457-site fits each have 290 stars and clearance above 0.0004. I make no connecting-motion claim for them.

## Reproduction

Use Bash at the root of the audit checkout with the owner commit available and Python 3.12 with assertions enabled. The input archive provides the P22 dependencies. The additional lab files are read from the pin. Run the producer replay and the independent checks as follows.

```sh
set -eu
p=audits/astra/four-d/c-a695565ce474c
r=b526af3b6e0c5ea2a55eb9791736be669930f3ac
w=$(mktemp -d)
git show "$r:seven/papers/p22/checks.zip" > "$w/checks.zip"
unzip -q "$w/checks.zip" -d "$w/in"
(cd "$w/in" && sha256sum --quiet -c SHA256SUMS)
git archive "$r" seven/lab/refit/closure seven/lab/refit/repair_trial.py seven/explore/closure.json | tar -xC "$w/in"
(cd "$w/in/seven/lab/refit/closure" && python3 -BS replay.py)
python3 -BS "$p/closure.py" "$w/in" "$w/path"
python3 -BS "$p/motions.py" "$w/in" "$w/path" closure generate
python3 -BS "$p/motions.py" "$w/in" "$w/path" closure
```

The shared motions script also supports the [later refits](../c-50b1e0f9ea2a8/README.md). It uses [sharper.py](sharper.py) for those deeper paths only.
