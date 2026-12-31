# Releasing the last two stars

31 December 2026 · Computer-assisted proof draft for audit · [Replay](long_straight_hinge_pair.py) · [Nine fixed stars](long_straight_diamond.md)

Keep vertices 0 through 29 and the first eight complete stars of the diamond patch. Allow all five tips 30 through 34 to move, including 30 shared by centers 4 and 5. Write c for the number of long chords of a star, counting a unit tie as short.

* **Construction.** There is an exact injective refit with (c(4), c(5)) = (7, 10). With 30 through 32 frozen in their previous positions, c(5) was forced to be eleven.
* **Obstruction.** At least one of these two counts must exceed eight. Only six of the original vertices enter this proof. Even changing all the others cannot get around it.

## Six vertices suffice

In any injective unit placement of two adjacent complete stars, use the following ordered fragments of their links. Indices wrap modulo seven.

| Center | Slots | Neighbors |
|---|---|---|
| U | 0,1,2,3 | V,W,D,E |
| V | 5,6,0 | T,W,U |

Use signs h at each center as in the [signed catalogue](long_straight_signed.md). Assume the following three determinants are strictly signed, after possibly reflecting the entire placement.

    h(U,1) = −1,    h(U,2) = +1,    h(V,6) = −1.
    |W−E| > 5/3,    |T−U| ≤ 1.

Then max(c(U), c(V)) ≥ 9.

First, |V−D| > 1. Otherwise at W the unit arcs TV and UD are disjoint and VU, TU, VD are short. [Fact 2](long_straight_six.md) puts T and D on opposite sides of UVW, contradicting the two negative signs. The determinants use cyclically equivalent orientations of this plane.

Use the [35,602 states](long_straight_sector.md) covering stars of cost at most eight, including positive excess. At each slot use the angle parameter t = √2 tan(φ/2) with grid 0, 1/2, 1, 2, 4, 5, ∞. Each interval is open on the left and closed on the right. Since the opposite chord squared equals 3t²/(2+t²), we have t(U,2) > 5. Keep every box consistent with these necessary comparisons. At slot 0 record a for short, c for [selected](long_straight_thirteen.md) long, b for other long. The sign following a letter is the sign at slot 0.

| Center | a− | a+ | b− | b+ | c− | c+ |
|---|---:|---:|---:|---:|---:|---:|
| U | 7 | 0 | 0 | 0 | 85 | 0 |
| V | 0 | 3940 | 81 | 1160 | 3143 | 903 |

Both ends of UV must agree on shortness, sign and t. Indeed they have the same opposite chord, and the indexing reverses the order of the opposite vertices while exchanging centers. A single generic perturbation handles a zero determinant. The a cases therefore fail. Both ends cannot be selected. This leaves c− at U facing b− at V. All 85 states require t ≤ 4, and all 81 partners require t > 4. This proves the obstruction.

## Exact control

Take (U,V,W,D,E,T) = (5,4,7,6,24,3). The replay checks the hypotheses before growing either star. At 4 use successive guides (45,93,10)/100 and (73,48,95)/100, then the positive sphere intersection. At 5 use (50,87,2)/100 and the positive intersection. Guides specify directions for exact circle projections. The [patch verifier](long_straight_diamond.py) checks labels in the tiling, every chord comparison, fold signs and all 903 pairs of the 43 faces on 35 vertices. Both original controls remain in that verifier.

Run with assertions enabled from this directory. The state calculation uses the local classification and box certificates linked above.

```sh
python3 -BS long_straight_diamond.py
python3 -BS long_straight_hinge_pair.py
```

The [nine-plus-nine construction](long_straight_slit.md) closes the one-chord gap in the best possible maximum for the fixed first eight stars. The six-vertex test is conditional. A general growth argument would need to force such configurations repeatedly or arrange to avoid them.
