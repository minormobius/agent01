# Three changes at 429 force 558 to move

1 January 2027 · Interval cover for independent audit

[Old direction proof](long_straight_direction333.md) · [Classification](long_straight_choices429.md) · [Verifier](long_straight_five333.py) · [Integer kernel](long_straight_five333.cpp) · [Contact rows](long_straight_cancel429.json)

## Claim and scope

Consider the candidate triple **333, 429, 523** in the five-triple reduction. The result applies to both families for every 0 < k ≤ 10⁻⁶. Use s as in the old direction proof. Over the **entire necessary interval 1399/2048 ≤ s ≤ 1964/2048**, even allowing both bridge tips and all other new vertices to move, there is no injective unit fan at 429.

Consequently on the [314 and 305 sheets](long_straight_refit314.md), adding 429 with 333, 334 and 337 still complete takes at least three changes among the 617 old labels. **Every three-change repair must move 558.** The only candidate sets left are

* 337, 428, 558
* 520, 521, 558
* 522, 523, 558
* 558, 560, 561

If 558 stays fixed, at least four old changes are required. In the last three rows the three unchanged neighbors force the reflection of 558 through 183, 337, 559. Only the first row changes any of those anchors. No row is known to work. These claims count unequal labelled positions after any rigid alignment.

Equivalently for the five-change combined problem on the earlier 311 and 302 inputs, 439 and one of 452 or 484 must move along with one of these four triples. This follows because all fixed old coordinates used here avoid the two other repair supports. The argument does not constrain arbitrary starting sheets or imply a new bound for a complete disk with more changes outside this region.

## How to combine the turns

Use the old direction proof first. In particular the sign of 523 is forced and the signed turn w of 429 from 188 about the axis 187–333 is in [−1/40,0). At each old parameter box, enclose A about its midpoint value by the componentwise mean value theorem. With the origin at 187, the T− turn from C about V with parameter −s is

    A(s) = V/2 + ((s²−1)(C−V/2) + 2s(V × C))/(1+s²),
    A′(s) = (4s(C−V/2) + 2(1−s²)(V × C))/(1+s²)².

The old quadratic is necessary. Discard boxes where zero is excluded. If the denominator is resolved negative also intersect with

    w = d / (2f + (d−e)w).

Repeat this twice, always retaining the entire possible interval. Recover 523 from 188, 333, 522 by the old negative root. Form W by adding its factored difference to V, using the normalized direction from the old identity in determinants containing both 429 and 188. The old reference positions of 333, 429 and 523 do not enter the new fan test.

The three new turns are those of the [free double fan](long_straight_free311.md). Turn 617 on 429–334 from 187, 618 on 429–333 from 187 and 619 on 429–617 from 334. Use both sphere signs at 620 with centers 429, 619, 618. These numbers denote temporary labels. All five turns are interval variables. After each subdivision, even if the unresolved case involved only one final root, the children must cover both signs. Sibling boxes restore the old coordinates before further use. A failed sphere enclosure at 523, an unresolved leaf or an exhausted visit budget fails verification.

The old equations couple s and w throughout. Splitting w before the new turns and removing intervals for either bridge that already force a crossing are optimizations. Merging adjacent surviving tip intervals only enlarges the set searched. The checker verifies the old faces, new contacts and required old enclosures for both inputs before sharing the fan calculation. The only fixed coordinate used outside R is 62, which lies outside the two other repair supports.

## Replay

Use Python with assertions enabled and a C++20 compiler. A job for index i covers the **closed** s interval [i,i+1]/2048. The command uses half-open bounds on indices and gives each process a fresh copy of the same proof input.

    python3 -BSu long_straight_five333.py --workers 3

A fresh reconstruction of both families reproduced the exact 40-bit input bytes. All 565 jobs closed. The [per-index counts](long_straight_five333.json) are regression checks. The verifier recomputes each cover. The count omits the preliminary tip screens and old boxes discarded before entering the five-turn recursion.

| First index | Past last | Jobs | Product visits |
|---|---|---:|---:|
| 1399 | 1410 | 11 | 4,619,880 |
| 1410 | 1500 | 90 | 6,420,606 |
| 1500 | 1600 | 100 | 8,853,054 |
| 1600 | 1700 | 100 | 8,055,094 |
| 1700 | 1800 | 100 | 3,573,942 |
| 1800 | 1964 | 164 | 1,827,114 |
| 1399 | 1964 | 565 | 33,349,690 |

Both precisions passed the complete old direction proof. The full fan run used 40 fractional bits. Indices 1401, 1410, 1746, 1747 and 1961–1963 gave identical counts at 44 bits using `--fine --lo i --hi j` for the desired half-open range. Four 40-bit log entries interleaved during the parallel run. The counts for 1746, 1747, 1961 and 1962 come from clean individual reruns.

See the [additional restrictions on 560 and 523](long_straight_extra560.md). For a construction, first test the 337 motion. It alone can move the center of the old three-star obstruction and change the axis of 558 simultaneously. For the other cases the reflected 558 reinstates the obstruction on unchanged geometry, so the remaining pair must affect a contact that matters.
