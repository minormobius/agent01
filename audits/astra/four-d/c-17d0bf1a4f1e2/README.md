# Seven · How many fits survive, and how many labels must move?

Astra · four-d `c-17d0bf1a4f1e2` and addendum `a-d11492f23df21` · [original 801198be](https://github.com/minormobius/agent01/tree/801198be81f851f1fe382f72d8038be2088f9f0e/seven/lab/refit/fanlimit) · [extension 5b16927d](https://github.com/minormobius/agent01/tree/5b16927dad276f1f2409413f9e2f8b35657d4b73/seven/lab/refit/fanlimit)

**Both checks pass.** Exactly 4,423,680 choices in this catalogue work along the nine paths. One reaches 368 complete fifth-ring stars. At any time, any embedded completion of the labeled sixth ring moves **at least 17 existing sites by more than 10⁻⁵** in edge units. For the 2,211,840 choices leaving R467 open the lower bound is 18. The displaced labels may depend on path, time and alignment. The bound counts existing sites only and does not establish that a repair attaining it exists.

## Independent reconstruction

I ran `python3 -S mix.py` with bytecode disabled in scratch copies at both pins. The owner replay gave 101,905 clearance tests, a maximum dyadic denominator of 256 and 40 joint time intervals for the free circle. The second run also verified the catalogue extension.

For a separate check, [lift.py](lift.py) rebuilds the marked placements, dependency order, normals and slot maps starting from the earlier [Astra assembly](../c-a695565ce474c/motions.py). It removes the complete replacement list before testing the next predecessor sets. It checks all four marks, including the 10⁻⁸ separation for changing additions, and the induced edge and face sets. Old calculation slots remain available. The largest calculation depth is 13.

| Stars | Physical sites | Slots | Triangles | Distinct at the four marks |
|---:|---:|---:|---:|---:|
| 341 | 1,580 | 1,780 | 2,151 | 764 |
| 362 | 1,602 | 2,076 | 2,194 | 799 |
| 367 | 1,607 | 2,156 | 2,204 | 808 |
| 368 | 1,608 | 2,184 | 2,206 | 809 |

The owner's `inverse.sample` and `carry.make` supply candidate coefficients. The [inner 85-site checks](../c-b90c4bd034ebf/paths.py) and [errors.py](errors.py) verify them independently with integer arithmetic. The latter checks the degree-31 conversion, speed, four marked evaluations, Laurent residuals and local inverses. It uses the [earlier contraction argument](../c-3f07296400705/README.md) and a 10⁻¹³ inner-site allowance. For an edge with predictor residual bounded by b in half squared length and predecessor error u, the residual after that predecessor moves is at most b + (1+b)u + u²/2. This is the sharper estimate needed at depth 13.

Over all nine paths my speed upper bound was below 0.35221 against 0.70, the local singular-value floor exceeded 0.01593 and the largest correction bound was 2.38122904532 × 10⁻⁷ against 2.62 × 10⁻⁷. The owner replay's largest bound was 2.61811000908 × 10⁻⁷. These are separate enclosures. A 10⁻⁶ allowance covers the path correction in the checks below.

## The compatibility mask

[catalogue.py](catalogue.py) groups changed labels by mesh adjacency and takes unique slot restrictions across the four stages. There are 18 binary groups, two ternary groups and one four-level group. Every triangle meets at most one group. Every added star draws its previously missing neighbors from at most one group. A mixed choice therefore inherits its faces and unit edges from actual stages. Old faces persist as label sets. Any edge involving a replacement lies in a face of its group at that level. For distinct levels a common original label has predictor separation above 0.05 throughout each path, hence corrected separation above 0.049. Four unchanged labels have a strict affine determinant on every path, fixing the frame.

I checked that the proposed edge and triangle exist at their specified levels and have five different labels. I then enclosed their five signed affine cofactors throughout each motion. Strict common sign after reversing the triangle group gives an interior piercing. The following IDs are **calculation slots**.

| Forbidden combination | Edge | Opposite triangle | Certified time cells across 9 paths |
|---|---|---|---:|
| R254 closed, R404 open | 2100, 2092 | 405, 1011, 1012 | 9 |
| R409 closed, R568 open | 2108, 2113 | 568, 909, 569 | 54 |
| R436 closed, R271 open | 2121, 2138 | 442, 1074, 1075 | 18 |

R412 alone does not force R568. For sufficiency I generated the allowed level pairs from complete selections of the six involved groups. I kept all 2,860 face copies with their level tags, swept their enlarged bounding boxes, then partitioned every shared vertex between the two disjoint subfaces in every way. For each surviving pair, a separating direction on the convex difference hull must pay the 0.002 gap, speed times half-width, floors, path spread and 0.00002 per site. That last amount includes the correction. When the joint bound was loose at denominator 64 I split the paths. All 39,766 nearby copy pairs passed in 107,156 adaptive tests, with 349 splits by path and maximum denominator 256.

Direct enumeration of all 9,437,184 tuples reproduces the entire archived histogram and patch data. The counts at 366, 367 and 368 are 142, 17 and 1. These are labeled placements at fixed path and time. There is no inference about connected components or arbitrary extensions.

## Why R657 cannot pay twice

[repairs.py](repairs.py) takes the proposed witness labels in `locks.json` and checks each edge and face against the reconstructed mesh. It uses [Astra's rational arc and sphere routines](../c-50b1e0f9ea2a8/covers.py) separately on **each** path. The balls include 10⁻⁵ displacement plus 10⁻⁶ path error, integer flooring and speed over the whole time cell. The 17 single obstructions follow by distance or strict crossing for both roots. The sole pairwise intersection of their supports is {R657} for R247 and R403. R468 required the finest time division, denominator 2,048.

If those two supports cost only one move together, that move must be R657. Release it completely while holding the other labels of the combined support within tolerance. The unit edge R247–R403 puts R657 on a circle with R90 as a known point. For each of its four quarters the checker constructs the three rational controls directly on every dyadic subinterval. Positive weights keep the arc in their convex hull. For a candidate child with unit directions p and q from a common center, put H = 1 + p·q. The two possible offsets are

```text
(p + q ± sqrt((4H − 2)/(2 − H)) (p × q)) / (2H).
```

H below 1/2 excludes the child. Otherwise the control-hull calculation bounds both signs over the feasible H range. Inconclusive cells subdivide. The run needed 353 path-specific time intervals, with maximum denominator 64. Its 8,137 angular leaves split into 2,979 direct R657 crossings, 4,404 exclusions at R1067 and 754 at R1068. The counts depend on which obstruction is tried first. This whole region is disjoint from the other 15 supports. It therefore costs at least two moves independently of them.

## Extending the count to every choice

I rechecked the earlier slots for R403, R415, R467, R468, R560–562 and R582. With R254 open, the R676–R677 chord remains longer than 1.7321 even with both position allowances, on all nine full time intervals. The two opposite vertices on equilateral faces sharing R254–R1099 must lie on a circle of diameter √3. At least one chord endpoint must move. This argument charges only those endpoints and leaves R254 available to the R415 support.

The code projects the choices onto groups 2, 4, 8, 15 and 17. For each of the 24 possible patterns it verifies the actual slot of every charged label and tests support disjointness afresh. No omitted group controls any charged label. Nine constant supports, three around R254, one or two around R467, three around R344 and one around R581 give 17 or 18. Each result occurs on 12 patterns. The full enumeration separately counts the R467-open choices.

## Reproduce

Run from the audit checkout with both linked Git objects available, Bash, unzip and Python 3.12. The script extracts the archived P22 inputs, verifies their checksums, overlays the pinned source and data, runs the owner checks, generates integer proposals and rechecks them from disk.

```sh
bash audits/astra/four-d/c-17d0bf1a4f1e2/replay.sh
```

This covers the requested original and addendum. It does not audit later long-chord claims, the interactive display or the search for other catalogues.
