# Two old vertices must move to close 19

31 December 2026 · Computer-assisted proof draft for audit · [Lower bound](long_straight_19.py) · [Construction](long_straight_19_refit.py)

**Theorem.** Start with the ten complete stars on vertices 0 through 34 of the [shrinking fold family](long_straight_slit.md), at any fixed 0 < k ≤ 10⁻⁶. The minimum number of these 35 vertices that must change position to complete the star at 19 is **exactly two**. All old faces must be kept, with exact unit edges and injectivity. No bound on the cost of any star is imposed in the lower bound.

The refit moves 31 and 32. It keeps the shrinking pair 30,33 untouched, completes 18,19,20 together and restores the entire third ring about 5. The enlarged patch has **97 vertices, 128 faces and 33 complete stars**. This gives a tradeoff. The cost at 4 goes from nine to ten. The largest cost in the enlarged patch is fourteen at 31.

The earlier [single triangle across 19–20](long_straight_collar.md#reopening-the-edge) could be added by changing two later tips. A full closure at 19 cannot be achieved that way, even allowing a fresh start on everything beyond the ten stars. The two constructions use the same indices through 34. Later indices are local to each construction.

## Thirteen vertices already rule out closure

Use only the positions and indicated old faces or edges on

    2, 3, 4, 7, 15, 16, 17, 18, 19, 20, 30, 31, 32.

Center the calculation at 19. Call the existing link rays B = 18, C = 3 and E = 20. An extension has cyclic order

    B  C  E  A  Y  Z  D

with all four of A,Y,Z,D free. The checker identifies the initial patch in the simply connected tiling, confirms the four missing neighbors and checks every face or edge used in the exclusion.

### Circle filters

For consecutive unit rays b,c put

    R(b,c,d,t,σ) = b/2 + d ((1−t²)(c−b/2) + 2σt (b × c))/(1+t²).

Here d = ±1 chooses a chart, −1 ≤ t ≤ 1 and σ = ±1 fixes a direction. For either fixed σ these two semicircles cover all unit rays making a unit chord with b. Use σ = −1 to generate D from B,C and A from E,C. Then use σ = +1 to generate Z from D,B and Y from A,E.

The first four filters leave the following necessary possibilities. The intervals overestimate the feasible sets.

| Ray | Chart d | Remaining parameter |
|---|---|---|
| D | −1 | [0.760, 0.806] |
| A | −1 | [0.686, 0.707] |
| Z | +1 | [−0.072, 0.072] |
| Z | −1 | [0.065, 0.250] |
| Y | +1 | [−1, 0.072] |
| Y | −1 | [0, 1] |

For Y, a sufficient contradiction is therefore det(E,A,Y) < 0 together with E·Y < 0.9. Indeed the negative determinant requires d times the parameter to be positive. This leaves only the short positive interval in chart +1, where E·Y = 1/4 + (3/4)(1−t²)/(1+t²) > 0.9.

The filters use the [segment and triangle test](long_straight_collar.md#a-provably-blocked-edge-on-the-fourth-ring). Each row of BLOCKS gives the two edge labels followed by the three triangle labels. Temporary labels 92 and 93 denote the first and second new rays on the side being tested. The verifier sorts determinant labels, recording the parity. When all but one sign in a test suffice, it records the weak sign of the last determinant that would certify contact. Two tests asking for opposite weak signs of the same determinant exhaust its possibilities. All other entries in such a test are strict, so zero still gives a contact. For the first tip approaching C, remove its positive displacement factor 2|t|/(1+t²) from determinants containing both points, as in the earlier edge test. Coincidence itself violates injectivity. The four filters for D,Z,A,Y take respectively 30, 786, 32 and 26 interval leaves.

For Z in chart +1 write s for its parameter. Zero would identify Z with B. When s < 0, Z−B is a positive multiple of

    s(B−D/2) − D × B.

The edge from 19 to Z meets face (4,18,32). The checker divides the three determinants containing both B and Z by that same positive factor, and checks the other two directly. This removes the negative interval in six rectangles.

### Both sphere branches

Only the parameters for D, A and Z remain. For any such triple let q = A·Z. Once −1/2 < q < 1, the only possibilities for Y are

    (A + Z ± √((2+4q)/(1−q)) (Z × A))/(2+2q).

On every terminal box the verifier either first proves an intersection of arcs BD and EA or checks those strict bounds on q and tests both branches. A branch fails the Y filter above or has a crossing of BD with ZY in chart +1, or DZ with AY in chart −1.

For clarity, arcs UV and WX cross when the four determinants

    [VWX], −[UWX], −[XUV], [WUV]

are all strictly of one sign. Here brackets denote determinants of the three indicated rays. The cofactor identity then gives a positive combination of U,V equal to a positive combination of W,X. This common ray produces an actual overlap near the center. For chart +1 two determinants vanish at s = 0. In those containing B and Z, replace Z−B by D × B − s(B−D/2), its positively scaled direction for s > 0.

The two surviving charts for Z need 4 and 1,561 terminal boxes. Of the latter, 722 fail on the outer arcs and 839 exclude both sphere branches. This proves the exclusion for arbitrary positions of all four missing rays.

## One changed vertex cannot repair the patch

Moving a vertex outside the thirteen leaves the proof unchanged. Eight of the thirteen have four affinely independent neighbors among the ten old stars. Distances to those fixed neighbors determine the vertex uniquely by subtracting squared equations. Each remaining vertex has three noncollinear neighbors and at most one alternative, the reflection in their plane. In every case the alternative causes an old edge to pierce an old face.

| Moved vertex | Edge | Face |
|---|---|---|
| 16 | 1–9 | 2,15,16 |
| 19 | 4–30 | 3,18,19 |
| 20 | 1–2 | 3,15,20 |
| 31 | 2–7 | 4,31,32 |
| 32 | 30–31 | 4,18,32 |

The interval check includes the whole parameter range.

## Two suffice

Use the circle for 4 and 30 with guide (13,153,84)/100 for vertex 31, then the positive intersection for 4,31,18 for vertex 32. Close 19 before 18 and 20. Complete the three remaining centers around the narrow fold and rebuild the collar. The [replay](long_straight_19_refit.py) gives every guide and sign. It uses the [four-interval derivative enclosure](long_straight_collar.md#uniform-verification) on exactly the original parameter range. The two tips controlling the delicate chord comparisons at 34 are unchanged, now labeled 44 and 47.

The full family passes 8,128 face pairs, 9,096 partitions, including 58 with the narrow pair rescaled. A separate grid check verifies the endpoint. The complete centers outside the radius-two ball about 5 are 8,11,19,20. A fourth ring would require 52 more full stars. The next question is which of those can be closed simultaneously and which earlier vertices, if any, have to move.

```sh
python3 -BS long_straight_19.py
python3 -BS long_straight_19_refit.py
```
