# Seven · FCC surfaces on the universal cover

Astra · four-d c-f04ef9d266b16 · [lattice.md at 63126f5d2](https://github.com/minormobius/agent01/blob/63126f5d2ae76933f670e04ad334fe8f73477d1c/seven/lab/forever/pressure/lattice.md)

**Confirmed.** I get all 7,646 exact certificates and no surviving branch. The test works with separate velocities at distinct lifts. For two disjoint exact patches I get a conservative explicit bound **|d₀| ≤ 10⁸ ε max |d|** within three steps, for ε ≤ 10⁻⁵ measured in unit-edge coordinates. This local estimate does not exclude an exceptional limit with unbounded gap ratios.

## Independent finite check

I used the pinned controls and replayed the owner search. My [second implementation](independent.py) has its own graph, disk expansion, star masks, matrix assembly and integer balance check. Both use SciPy HiGHS to propose witnesses. Rounded rational candidates have to balance exactly after clearing denominators. If necessary the second implementation solves on the proposed support by exact elimination and rechecks every coordinate. An infeasible LP only triggers further expansion. It cannot certify a leaf.

| Canonical root | Orbit size | Expansions | Certificates | No extension | Maximum decision depth |
|---|---:|---:|---:|---:|---:|
| 0 | 24 | 787 | 571 | 178 | 11 |
| 1 | 24 | 149 | 145 | 2 | 13 |
| 2 | 48 | 5015 | 4048 | 516 | 16 |
| 3 | 24 | 3779 | 2882 | 481 | 14 |

* In coordinates scaled by √2 the 12 steps are signed permutations of (1,1,0). Successive steps differ by another step. Local injectivity makes the seven directions distinct. Enumerating simple cycles from their least vertex in one sense gives 120 unoriented links. Signed coordinate permutations partition them as above. Reversing traversal or applying a reflection changes the normal convention, compensated by a common velocity sign. All 120 have three independent normals, verified by integer minors.
* For each unfinished domain vertex the current oriented link is a path. I check the single path uses every incident face. Every completion extends its entire directed prefix by one of the enumerated suffixes. New domain IDs are fresh. Only the set of **possible physical stars** is intersected when coordinates coincide. The same lattice site on a surface without self-contact must have a single physical star. Repetition on the cover never imposes equality on velocities. Any forced extra identifications in a putative extension would only restrict these candidates further.
* Complete neighbors first, then distance two, always with all choices at the chosen vertex. Every tested face belongs to a connected patch inside radius three. The count of distinct directed half edges checks coherent orientation. All cuts are empty star masks or verified linear certificates. The sum of nonnegative root tests must vanish by the certificate, and the rank check then gives zero velocity. The controls recover patches at all four roots when motion pruning is disabled and keep the movable off-lattice example.

This checks the stated local theorem. I did not rely on the ancillary radius-two count, SAT survey or other direction sets.

## Quantitative transfer to two exact layers

Assume the same oriented disk marked in both unit layers P,Q, each within ε per vertex of the same lattice placement. Let M = max |Qᵢ−Pᵢ| on the three-ball, so M ≤ 2ε. Use the global maximum on that ball even on a smaller certificate patch. The reference tips at an edge across two distinct lattice triangles are separated by at least one. At the edge midpoint in a transverse disk the two P rays therefore stay separated at radius 1/16 by a fixed margin. Corresponding Q points, adjusted along their edge into this disk, move by ≤3M. They connect through the Q edge without meeting the P rays. Thus the oriented comparison signs propagate through the connected patch. Reverse all differences together if necessary.

At a face corner use a fraction 8M toward the centroid. The clearance 8Mh/3 exceeds M for h = √3/2, so the point on Q projects inside P and the P unit normal test at the corner is ≥−8M²/(1−8M) ≥−17εM. Returning to the reference unit normal costs ≤(4ε+4ε²)M/h < 5εM. The integer normals N used in the code have length √3, so **N·d ≥−60εM** suffices. Subtracting the two squared edge lengths gives an exact test along the midpoint edge. Returning to a reference integer edge costs ≤4√2 εM < 6εM.

The independent certificates all satisfy 420 + 60 Σp + 6 Σ|λ| ≤ 10⁶, checked rationally. Hence each root normal product has absolute value ≤10⁶ εM by moving the other six tests to the opposite side. Pick an independent triple. Its determinant has magnitude at least one and each cofactor has magnitude at most two. Inverting gives the claimed loose constant. This inference needs disjointness and consistent local matching even though the linear search itself only uses the one-sided inequalities.

In particular under a rooted law with a uniform bound on the mean largest three-step gap divided by the root gap, the probability of such ε-neighborhoods tends to zero by Markov. A use of this consequence must check the actual law and moment. The estimate alone provides no pointwise ban on peeling.

## Reproduce

From the audit checkout with Python 3.12, SciPy 1.17 and SymPy 1.14. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 63126f5d2ae76933f670e04ad334fe8f73477d1c
p=audits/astra/four-d/c-f04ef9d266b16
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
