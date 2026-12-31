# Exactly 200 of the 233 centers are individually possible

31 December 2026 · [Replay](long_straight_limits.py) · [Witnesses](long_straight_limits.json) · [The reference placement](long_straight_assemble.md)

Take the 169-star representative, erase band eleven completely and keep bands through ten. The common translating strip through band six remains at every integer height. We ask about **one complete seven-star at a time** at the 233 specified centers of the rim. Positions of its new vertices may be arbitrary in three dimensions.

* The 169 already present supply 169 positive answers by restriction.
* Of the 64 gaps, exactly 31 admit an individual star. Each witness reconstructs just that fan with exact unit edges and checks its faces against one another, the retained sector and the translating base. A total vertical span below ten makes offsets −9 through 9 sufficient.
* The other 33 are excluded. This gives a **simultaneous upper bound of 200**, even with freedom to discard all current outer choices. A simultaneous lower bound is **171**. The 31 extra witnesses need not fit one another or the 169.

For the lower bound, refit just the outer guides to add 9387 and 9434. The [independence test](long_straight_assemble.md) gives 17 dependent vertices, allows either or both additions, and verifies all four ordered endpoint products at offset eight. This retains the earlier 169 centers, every rim triangle and every coordinate through band ten.

These numbers concern a single inner placement. Changing earlier vertices can remove exclusions.

## Two additional tests

The [fan checker](long_free.py) covers the two possible orientations of each edge circle and, when present, the private circles. Residual product cells are subdivided until a unit distance or separation requirement fails. There are 7,056 terminal product cells after the initial side tests. One exclusion can finish before the product stage. All the negative tests still pass after the old coordinate intervals are enlarged on each side by 10⁻⁷, conditional on the unit and incidence equations.

### 9432, changing sides near a repeated ray

Work relative to the center. Write P, B, Z for the spokes to 3602, 15263, 5830. The old faces include the cones PZ and BZ near the center. Coordinates (a,b,c) below are in the ordered basis P,B,Z, multiplied by its positive determinant. Use U, X, V for the new spokes to 24694, 39958, 24695 in order. Six product cells satisfy the following strict inequalities.

| Spoke | Tests |
|---|---|
| U | a > 0, b < 0, c > 0 |
| X | c > 0, c+a > 0, c+b > 0 |
| V | a > 0, b > 0, c+a > 0, c+b > 0 |

These are linear tests on the rational Bernstein controls. At the first U control one may omit the endpoint U=P, which duplicates a triangle. All remaining controls have the strict signs and positive weights in the interior.

If X has both a and b nonnegative, segment UX meets b=0 with a nonnegative and c positive. This gives a nonzero common ray with PZ. Otherwise follow XV until both a and b are nonnegative for the first time. One is zero there. Since c+a and c+b stay positive, c is positive too. This gives a common ray with PZ or BZ. In either case a sufficiently short part of the ray belongs to both triangles, contradicting injectivity. This argument works arbitrarily close to the repeated-ray configuration.

### 15247, opposite signs on a side triangle

On 16 cells use the [paired segment test](long_free.py) on a side triangle made of the center, a private spoke and the adjoining edge tip. Enclose the two spokes by their respective control hulls, allowing every pair in the product. This is conservative even when the two spokes use the same angle. Each piercing test has strict segment inequalities and two strict barycentric inequalities. The remaining barycentric numerator is an oriented volume. The two tests use the same four labels with opposite required signs after accounting for orientation. One must hold, including at zero because the triangle is closed and the edge parameter is interior. The replay checks the volume labels, signs and old faces. Replacing the second test with a copy of the first fails the sign check.

## How much of band ten must move?

Fix the first nine bands and preserve all incidences through ten. A cut still applies if every tenth-band coordinate it reads stays inside its checked interval. For each vertex form a mask of the cuts that read it. For the guide calculation, first close each support under tenth-band parents. Changing one guide can affect all its descendants. The guide bound assumes the same construction order and parent lists.

Enumerate unions of up to k masks, dropping masks contained in larger ones. If the largest union has h bits, at least 33−h exclusions survive. This gives upper bounds on simultaneous full stars.

| k | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| At most k vertex positions outside the checked boxes | 200 | 209 | 215 | 220 | 224 | 227 | 230 | 232 | 233 |
| At most k guide edits | 200 | 212 | 218 | 222 | 226 | 230 | 232 | 233 | 233 |

Completing the row this way requires at least eight distinct vertices to leave the boxes and at least seven guide edits. Meeting these requirements need not suffice. The next test is joint compatibility across neighboring fans sharing an edge tip.

## Replay

Run with assertions enabled. The first command establishes the 169-star lower bound. The second verifies the two further compatible repairs, the classification and the mask counts.

```sh
python3 -BS long_straight_assemble.py
python3 -BS long_straight_limits.py
```
