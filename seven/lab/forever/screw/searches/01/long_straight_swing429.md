# Turning 429 after reversing 558 cannot repair the three stars

1 January 2027 · Computer-assisted exclusion for independent audit

[Thirty candidate sets](long_straight_sets429.md) · [Verifier](long_straight_swing429.py) · [Joint cover](long_straight_triad334.cpp) · [Any two controls](long_straight_anytwo429.md)

Fix either of the 314 and 305 fifth disks, in any rigid alignment, for any 0 < k ≤ 10⁻⁶. Suppose 558 changes and the only other changes allowed among the [77 positions R](long_straight_pins429.json) are 334, 429 and 560. Then **333, 334 and 337 cannot all be complete**, even before requiring completion of 429. This excludes one of the 30 four-change sets. It is a restriction on these reference disks. The [controls](long_straight_anytwo429.md) give exact placements of 429 with any two of the three stars with just 558 changed.

## The old turn

The three fixed neighbors 183, 337 and 559 force 558 to its original, pre-reflection root. Use its original enclosure. Both families have the same interval data on R. Repeat the [old mesh](long_straight_turns429.py) on this input. Turn 429 from 188 about 187–333, place 334 by the three spheres about 187, 429 and 186, then 560 by those about 186, 334 and 561. All surviving cells are on T+ with signed half-angle parameter in [−92,0]/4096. The root signs are − and + respectively. The inverse check at the reference turn recovers these signs and an interior parameter.

Write u, v, w and b for the rays from 187 to 429, 333, 334 and 186. Enclose the displacement from 188 directly using the [factored difference](long_straight_choices429.md). Its positive scale can be removed from determinants containing both labels when the parameter is negative. At zero the two labels coincide, violating injectivity.

After enclosing w by the sphere equations, use

    n = u × (v+w)
    w = v + n (1/2 − b·v)/(b·n).

In fact w−v is perpendicular to u because each dot product is 1/2, and perpendicular to v+w because both rays are unit. The dot product with b determines the coefficient. The denominator is interval-separated from zero on every call. Repeat three times and intersect with the initial enclosure before placing 560. This keeps the small difference between w and v under control without assuming the two rays equal.

## Coupled test

Subdivide [−22500,0] in millionths using steps 1500 to −4500, 500 to −1500, 200 to −300 and 100 to zero. On each closed interval use the [three-star cover](long_straight_three429.md) with all sixth-ring positions free. Use signed half angles in thousandths below.

* Both tips over edges to 429, at 333 and at 334, must be on T− in [−200,0]. The other 333 tip is unrestricted.
* The first 334 tip over the edge to 560 must be on T− in [−20,393] or T+ in [−875,−750]. On T− the nested test rules out every remaining 333 pose.
* On T+ the 334 test excludes both the entire negative first chart at 337 and the second tip on T− in [−800,−200]. The remaining 337 cover rules out every other combination.

| Check | Outer leaves | Successful factorizations | Inner visits |
|---|---:|---:|---:|
| 333 projection | 9,873 | 0 | |
| 334 projection | 34,517 | 27 | |
| 337 remaining angles | 7,614 | 702 | |
| Positive 334 against bridges | 523 | 0 | |
| Negative 334 against 333 | 3,296 | 0 | 584,193 |

The middle count refers to the final-ray factorization. The old 429 difference is supplied throughout. Run both commands from this directory with assertions enabled. The 40- and 44-bit replays agreed on the ranges and all counts.

    python3 -BSu long_straight_swing429.py
    python3 -BSu long_straight_swing429.py --fine

This does not address the nearby set 334, 429, 560, 561. In that set 558 stays in place and the position of 560 is no longer determined by the turn alone.
