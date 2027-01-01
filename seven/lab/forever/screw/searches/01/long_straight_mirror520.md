# Twelve possible triples at equality near 334

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_mirror520.py) · [Two-fan checker](long_straight_product523.cpp) · [Previous thirteen](long_straight_mirror420.md) · [Lower bounds](long_straight_product523.md)

Consider an injective exact unit sixth disk at **eight old changes from the original 144 or six from the second 144**, after any rigid alignment, for 0 < k ≤ 10⁻⁶. All new positions are free. Exactly three changes are needed in the 91-label set near 334 at these budgets. There are now at most **twelve** possibilities for those three sites.

| Type | Triples |
|---|---|
| A center and two neighbors | (325,420,517), (326,420,510), (330,410,509), (333,429,523), (334,429,560), (335,520,561), (336,428,521), (337,428,558) |
| Reflection at 420 plus a pair | (420,560,561) |
| Reflection at 558 plus a pair | (510,511,558), (512,513,558), (558,560,561) |

These give at most **39 choices of sphere signs** for the [one-angle recipes](long_straight_support334.md) on these three old sites. Eight triples allow at most four choices each, three allow at most two each, and (510,511,558) allows just one by the last test below. The angle sets need not be connected. The other old changes and all new positions remain to be determined. Attainability of either budget is open.

## Excluding 420, 520, 521

The anchors 219, 325, 326 force 420 to reflect. After reflection sweep 520 about 335–185 from 186, taking both sphere signs for 521 about 185, 336, 520. The [old-turn test](long_straight_last334.cpp) takes 24 leaves, 16 from the first tip alone. It leaves only T−[−0.150,−0.025] and the negative sign. The old disk passes at −0.068, with all three sites changed and 4,220 affected face pairs checked, including 57 overlapping boxes.

Enclose 520 and 521 over closed intervals of width 0.0001 and take coordinate hulls. Use U = T−[−0.300,0.100] together with T+[0,0.025]. Over the whole band, project 333 to U for its first tip and the full circle for the second. Project 334 to T−[−0.160,0.410] or T+[−0.880,−0.740] for the first and U for the second. The complements take 290 and 671 leaves respectively.

For the negative first chart of 334, the [product test](long_straight_product523.md) against 333 covers the entire old band in one hull. For the positive chart take **both tips at 337 over their full circles**. Include both final sphere signs for each fan. Use five consecutive hulls of the old turn.

| 334 chart | Other fan | 520 interval | Fan nodes | Local leaves | Cross leaves | Product visits |
|---|---:|---|---:|---:|---:|---:|
| − | 333 | [−0.150,−0.025] | 3,984 | 2,050 | 3,719 | 11,466 |
| + | 337 | [−0.150,−0.125] | 17,275 | 298 | 90 | 728 |
| + | 337 | [−0.125,−0.100] | 16,073 | 301 | 95 | 744 |
| + | 337 | [−0.100,−0.075] | 15,577 | 301 | 95 | 744 |
| + | 337 | [−0.075,−0.050] | 14,415 | 263 | 86 | 650 |
| + | 337 | [−0.050,−0.025] | 14,959 | 305 | 103 | 768 |

The new `--337` mode uses the axes 337–428 from 184 and 337–558 from 183. It looks ahead up to 24 bisections within the 337 fan before splitting a product. A local deletion requires a direct contradiction or two deleted children. Any unresolved case stays in the product. Cross contacts are valid only for that product. Exhausting a limit without a certificate fails the replay.

## Two more old-turn restrictions

For (510,511,558) and (512,513,558), first reflect 558 through its anchors 183, 337, 559. Use every affected old face against the old faces within the 91. The tests take 34 and 133 leaves respectively. The signs use the ordered centers in the table.

| Turn | Sphere centers | Necessary parameter | Sign |
|---|---|---|---|
| 510 about 326–220 from 219 | 220,327,510 | T+[0.066,0.258] | − |
| 512 about 327–221 from 220 | 221,328,512 | T−[−0.821,−0.723] or T−[0.008,0.079] | + |
| same | same | T+[0.503,0.504] | − |
| same | same | T+[0.552,0.554] | + |

Old-disk controls at 510 parameter 0.150 and 512 parameters −0.770 and 0.040 on the indicated charts pass all 4,220 affected pairs each, with 119, 106 and 99 overlapping boxes. The two narrow positive-chart strips at 512 are outer bounds only.

The 40- and 44-bit grids agree on these counts. Run `python3 -BSu long_straight_mirror520.py --fine` with assertions enabled, Python 3.10 or newer and a C++20 compiler. Omit `--fine` for 40 bits. Add `--chain` for earlier dependencies.

Next test the 326 fan against positive 334 as the 512 pair varies. The angle of 513 around 328–221 from 222 gives a second parameterization to check the two narrow strips.
