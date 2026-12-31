# Exactly which one-vertex gaps can close with both bridge angles free?

31 December 2026 · Computer-assisted proof draft · [Verifier](long_straight_free6.py) · [Witnesses](long_straight_free6.json) · [Two-disk comparison](long_straight_compare6.py) · [Control data](long_straight_compare6.json)

Keep only the first 617 labeled positions of each placement. Remove all sixth-ring positions. For each of the 147 fifth-ring centers with three old faces, ask whether *that center alone* can be surrounded by seven unit triangles, keeping the fifth disk injective. There are two freely rotating bridge tips and a third new point between them. The test permits both full circles, all reals, and either solution for the third point.

| Fifth disk | Already closed in the exhibited patch | Additional individual witnesses | Impossible at all angles | Individually possible |
|---|---:|---:|---:|---:|
| [First 30 changes](long_straight_385.md) | 57 | 66 | 24 | 123 |
| [After 53 further changes](long_straight_unlock6.md) | 99 | 36 | 12 | 135 |

The count of obstructions **halved**. Thirteen centers became possible, including 333 in addition to the twelve deliberately repaired. One new obstruction appeared at **291**. The eleven that remain impossible on both disks are 234, 244, 251, 268, 278, 304, 312, 319, 344, 345 and 354. The [earlier seventeen](long_straight_locks6.md) were a certified subset on the first disk. All counts hold uniformly on the same positive interval of openings through 10⁻⁶.

On the second disk **at least 13 of the first 617 positions must change** to close the twelve blocked centers, including if changes are allowed inside ring five. Thus even a fresh search over all the sixth-ring angles alone cannot complete this disk. The [261 simultaneous fans](long_straight_261.md) include 162 two-vertex gaps outside this classification. Individual feasibility of different fans does not imply that their choices are compatible.

## Certificates

For the two exhibited patches the full pair checks already prove the first column. For each additional center start again on the naked fifth disk. Project the two stored guides in units of 10⁻¹⁰ onto the respective unit circles. Use the signed [three-sphere formula](long_straight_gaps6.py), verify both old boundary edges, and check the four new triangles against each other and the old disk. This gives 3,394 pairs per witness. The 66 control witnesses pass 224,004 tests and the 36 new ones pass 122,184.

For an exclusion use the [two-angle proof](long_straight_locks6.md). Narrow the individual angle domains using strict or paired crossings before subdividing their product. Discovery selected crossing witnesses by sampling both signs and preferring cases with large signed volumes that apply to many samples. The proof checks coverage independently, using exact interval bounds. At 333 on the control, even a tiny apparent second interval near 1/√2 on the first circle disappears under further one-variable subdivision. Only the chart with side −1 and parameter in [0, 0.001] needs the two-variable test.

Each exclusion requires at least one changed label among its inputs. We removed unused collision cases so a change to an irrelevant vertex cannot satisfy the requirement. The [counting checker](long_straight_cost6.py) uses 8,242 sets of four noncoplanar neighbors and 688 three-neighbor reflection witnesses on the second disk. If a position changes, at least one label of each corresponding set of pinning data must change. Branching on the first changed label in an unmet requirement rules out all sets of size at most twelve in 102,393 search nodes. This gives a lower bound. It does not exhibit a repair of size thirteen.

## The exceptional corner at 344

The [separate checker](long_straight_corner344.py) resolves two coincidences at once. Translate 344 to zero. Write u, a, b, v for rays to 568, 176, 177, 407. The trial rays to 617, 618, 619 are A, B, X respectively. On the two relevant positive charts write the parameters as x and y, with sides −1 and +1 respectively. The rays are

    A = u/2 + ((1−x²)(a−u/2) − 2x(u×a))/(1+x²),
    B = v/2 + ((1−y²)(b−v/2) + 2y(v×b))/(1+y²).

At x = 0 the first ray equals a, which injectivity forbids. At c = 1/√2 one has b·B(c) = 1/2 since b·v = 1/2. Consequently X = b is a solution at (0,c). Direct intervals around this point repeatedly contain zero volumes even on very small rectangles.

For 0 < x ≤ 0.032 and 0.685 ≤ y ≤ 0.745 use

    h = x + |y−c|,     r = x/h,     y = c + s h(1−r),     s ∈ {−1,1}.

The two closed boxes 0 ≤ h ≤ 0.070, 0 ≤ r ≤ 1 cover the needed region. For every admissible configuration h and x are strictly positive. Cancel factors symbolically to evaluate

    E = (A−a)/x = −2(x(a−u/2) + u×a)/(1+x²),
    F = (B−B(c))/h
      = 2s(1−r)((1−cy)(v×b) − (y+c)(b−v/2))/((1+y²)(1+c²)).

For either sphere solution, H = (X−b)/h satisfies

    A·H = −r E·b,     B·H = −F·b,     (X+b)·H = 0.

These identities follow from the unit edges, a·b = b·B(c) = 1/2 and |X| = |b|. Whenever the three rows are independent, solve this system by cross products and enclose X as b + hH. Otherwise retain the direct solution. In an oriented volume containing both a and A, subtract the a column from the A column, then divide by x. The new column is E. Similarly replace X by H in the presence of b when the solve succeeded. Both substitutions preserve sign, including when both apply in the same determinant. Endpoints of the closed parameter boxes are used only to enclose the admissible positive factors.

This check takes 31 and 77 terminal boxes on opposite sides of c. The ordinary test covers the rest with 67 collision boxes and five empty ones. These counts refer to the second disk.

## Replay

After the [fifth-disk proof](long_straight_disk5.md), run from this directory with assertions enabled.

```sh
python3 -BS long_straight_free6.py
python3 -BS long_straight_compare6.py
```

The first command checks the second disk alone. The second command includes both constructions and all individual decisions. The next search should protect already repaired stars while addressing the eleven persistent obstructions and the new obstruction at 291.
