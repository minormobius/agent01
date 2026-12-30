# A conflict across one missing center and the classification through six consecutive centers

30 December 2026 · [Exact check](long_foldpair.py) · [Guides and five exclusion trees](long_foldpair.json) · [Discovery](long_foldpair_search.py)

**The two centers 71 and 58 cannot both be completed at one screw index on the five-ring prefix of [rim65](long_rim65.json).** This holds even if their common neighbor 92 stays open, every other sixth-band face is dropped and the extension has no symmetry. Both neighboring pairs 71–92 and 92–58 are realizable separately. Combined with the [individual exclusions](long_capacity65.md), this puts simultaneous completion between **65 and 74 of 89** per index.

**Exactly 58 of the 89 consecutive triples are realizable individually.** Thirty contain a forbidden center. The only additional exception is 71–92–58. All positive witnesses repeat at every screw index. Different triples may need different placements. The result concerns a particular inner geometry, and the whole-plane question remains open.

For each length, count the 89 starting labels on the lifted rim. Each row tests whether that entire run can be realized in its own placement with all earlier inner rings retained.

| Length | Realizable | Excluded | Open |
|---:|---:|---:|---:|
| 1 | 75 | 14 | 0 |
| 2 | 66 | 23 | 0 |
| 3 | 58 | 31 | 0 |
| 4 | 52 | 37 | 0 |
| 5 | 46 | 43 | 0 |
| 6 | 44 | 45 | 0 |
| 7 | 41 | 47 | 1 |
| 8 | 39 | 49 | 1 |

The 71–92–58 conflict eliminates one additional start at lengths three through five. Both ends of the five-center interval 71–92–58–120–121 are flanked by individual exclusions, at 109 and 77. At length six all starts containing the conflict already have an excluded center.

## Verification

Use Python 3.10 or later with assertions enabled. The first command replays the five new trees, the earlier individual and neighboring tests, and the positive strips for the remaining runs. The optional second command uses NumPy to rediscover all five trees and replays them with integer intervals.

    python3 -BS long_foldpair.py
    OPENBLAS_NUM_THREADS=1 python3 -B long_foldpair_search.py

The new pair proof uses 224 starting product boxes and 2,042 binary splits. Its 2,266 terminal boxes include six applications of the argument near coincidence below and one piercing against the other center. Each referenced inner point may vary by 10⁻¹⁰ per coordinate in the marked frame, maintaining unit triangles.

For the positive cases start with the parent and the previous 84–99–65 placement. The new file adds seven placements on exactly those same 143 inner choices. The checker computes the set of runs covered by each, including overlaps, then checks the complement against the fourteen forbidden centers and the new pair. The rim's only index change follows 55, already forbidden.

| Added placement in rim order | Newly covered triple starts |
|---|---|
| 92–58–120–121 | 92, 58 |
| 122–123–78–96 | 123 |
| 124–125–79–126 | 125 |
| 112–113–73–114–115–74 | 112 |
| 113–73–114–115–74–94–60–102–103–68 | 60, 102 |
| 64–132–133–83–134–135–84–99 | 135 |
| 132–133–83–134–135–84–99–65 | None, used for longer runs |

To find these placements, sample individual fan candidates, match nearby shared tips, keep one exact shared point, and solve the next private tip again on both sides of the plane of its three anchors. The saved choices reconstruct the whole partial strip recursively and recheck every intersection. Only the exact checks enter the lower bounds.

## Restricting the two shared tips

Write the [rational semicircle parameter](long_28.md) as a sign and s in [0,1]. In this section all listed endpoints are in units of 1/256. All labels have relative screw index zero.

| Center | Tip | Directed edge | Old apex | Required sign and intervals |
|---|---:|---|---:|---|
| 71 | 160 | 71 to 92 | 24 | negative, [137,175] |
| 58 | 181 | 92 to 58 | 24 | negative, [114,118] or [214,218] |

For each row an ordinary [free fan test](long_free.md) with [paired middle tests](long_capacity65.md) excludes everything outside the listed intervals and the positive arc [0,1]. A second tree checks the latter arc. At s = 0 the tip coincides with 24. As s tends to zero, several signed volumes can vanish together. The next argument handles these cells without needing a positive lower bound on s.

## A sign test near coincidence

Center coordinates at the vertex under test. Write the cyclically ordered unit spokes as a,U,X,W,b,t,z.

| Center | a | U | X | W | b | t | z |
|---|---:|---:|---:|---:|---:|---:|---:|
| 58 | 92 | 181 | 236 | 147 | 120 | 43 | 24 |
| 71 | 92 | 160 | 249 | 198 | 109 | 37 | 24 |

Use [pqr] for det(p,q,r). Two disjoint link edges pq and rs conflict if the four entries

    −[qrs], [prs], [pqs], −[pqr]

are all of one weak sign with a strict entry among the first two and another among the last two. By the cofactor identity this gives equal positive-cone combinations of p,q and r,s. They are nonzero since consecutive unit spokes have dot product 1/2. Scaling down gives points of both triangles away from the center, which violates injectivity. The tests here always have at least three strict entries.

For 0 < s ≤ 1/256 and the positive semicircle, use directed endpoints l,r as in the table, m = (l+r)/2 and g = (r−l)×(z−m). Then

    J = (1−s)g − s(z−m)
    U−z = λJ,     λ = 2s / ((1−s)²+s²) > 0.

Put Y = X−t and L = X+t. Unit lengths give Y·L = 0 and U·X = z·t = 1/2. Hence **Y·U = −λ J·t**. Write

    d = Y·(t×U) = [UXt]
    h = Y·(t×z) = [Xtz]
    e = Y·(t×W) = −[XWt]
    f = Y·(b×t) = [Xbt].

For a vector K with [UKL] positive, expand N in the basis U,K,L. Dotting with Y gives

    Y·N = α Y·U + β Y·K
    α = [NKL]/[UKL],     β = [UNL]/[UKL].

The verifier uses interval hulls to check the denominator, t·L and all needed strict signs, factoring out λ when necessary. For N = t×p and K = t×q the first numerator is [tpq](t·L). These expansions use actual unit spokes. Control points only bound the quantities in the sign tests.

### At 58

The verifier proves J·t, [Jtz], [JXz], [Ubt] and −[UXb] positive. Consequently Y·U < 0 and both [Utz] and [UXz] are positive. Take K = t×U. For N = t×z the signs of (α,β) are (+,+). For N = b×t they are (+,−). Indeed the first numerators are [Utz](t·L) and [Ubt](t·L) respectively, and the second numerators are checked directly.

* If d ≤ 0 then h < 0. The test for UX against tz gives (−h, [Utz], [UXz], −d), all nonnegative.
* If d ≥ 0 then f < 0. The test for UX against bt gives (−f, [Ubt], d, −[UXb]), all nonnegative.

### At 71

Now J·t, [Jtz] and [JXz] are negative, [Wtz] is positive and [XWz] is negative. Thus Y·U > 0. Take K = t×z. For N = t×U the signs of (α,β) are (+,+). For N = t×W they are (−,+). The first numerators are −[Utz](t·L) and −[Wtz](t·L) respectively.

* If h ≥ 0 then d > 0. The same UX against tz test gives four nonpositive entries.
* If h ≤ 0 then e < 0. The test for XW against tz gives (−[Wtz], h, [XWz], e), all nonpositive.

This exhausts both near-coincidence cases, including equality at the sign changes.

## Joining the restrictions

At 92 consider only the two outside triangles with vertices (71,160,92) and (92,181,58). On the full interval for 160 and either [115,118] or [214,218] for 181, apply the four-entry cone test at 92 to the edges 71–160 and 58–181. All entries are strictly positive on every product of the rational controls. Each determinant is affine separately in the two moving spokes. The triangles must intersect away from 92.

On [114,115] the last tree at 58 has 17 terminal boxes. Sixteen fail independently by distance, side piercing or a pair of cone tests. In the last box the open segment 58–236 pierces the triangle (71,160,92) throughout the allowed 160 arc. The five Cramer numerators are strictly of one sign on every product of controls. The two abstract faces are disjoint. All interval endpoints are covered. No private tip of 92 has been used.

## Next test

The only unresolved length-seven run starts at 112 and ends at 94. The next run starts at 113 and already extends through 68. In a trial joining through 94, solving for its two private tips in opposite orders gave 30 and 38 candidates passing the individual numerical screen. None survived the joint screen. In both best candidates (112,201,113) intersected (94,277,278) at equal screw index. A promising test is to bound 201 using the 112 fan and see whether that triangle alone blocks 94. Failed samples do not exclude this pair.

At the end of the 41-center run the last eight-center placement above covers 132 through 65. Test whether it can be extended back to 64 using the same choice at 99. Overlapping eight-center strips need not agree. The bound on the longest run remains 41 to 43.
