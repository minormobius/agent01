# Six moves for seven centers must include 551, 566 or 569

1 January 2027 · Computer-assisted proof draft for independent audit

[Two turns](long_straight_turn240.py) · [Angle witnesses](long_straight_turn240.json) · [Integer kernel](long_straight_turn569.cpp) · [Product check](long_straight_56.py)

Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Compare labeled positions after any rigid alignment. Suppose its abstract fifth disk and the full stars at **235, 236, 291, 292, 311, 344 and 345** have an injective unit placement changing only six of the 617 old positions. Every sixth-layer position is free. There must be exactly one of these pairs of changes

    (552,553)    (588,589)    (590,591)    (592,593)

and exactly one of these groups of four

    344 407 568 569       346 405 566 567       464 465 568 569
    530 531 550 551       530 531 566 567
    532 533 550 551       532 533 566 567       532 533 568 569
    534 535 550 551       534 535 566 567
    345 566 567 569       566 567 568 569       345 566 568 569
    550 551 568 569

Every quartet meets {551,566,569}. If all three sites are fixed, at least **seven old positions** must change. This uses the earlier [exclusion of five changes](long_straight_pairsix.md). The product describes the surviving sets of labels. No geometric independence or sufficiency is asserted. A full sixth disk would need to satisfy all seven centers.

## Two turns with a common neighbor

Start with the [projection at 291](long_straight_turn601.md). All uses of 240 in the projection occur in the test for 600 once 601 has turned. Replace that part as follows, keeping the original argument as a separate restriction. All parameters below use the existing charts in thousandths.

Allow 240 to turn about 125–126, using its reference as the angle origin. Filter its new triangle against old triangles that use none of 240, 593, 600, 601. There are nine leaves including one paired test. On (−,+,587–1000) and (+,−,671–1000) there is no solution at 593 given its three neighbors 125, 592 and the new 240. The adjacent test takes two leaves each. On (+,+,12–108) both possible positions of 593 are excluded in 36 leaves. This leaves only (+,−,0–22) and (+,+,0–12). Zero is included. The new argument requires 592 among its fixed labels.

The two short arcs of 601 were excluded directly against the bridge on 291–385 without 240. For the other three arcs, take the product of the two old turns and the (+,−,382–522) bridge interval. From 126 let a and b be the unit vectors to the new 240 and 601. Their dot product d must be at least −1/2 to admit 600. Whenever d < 1 the only candidates for the vector to 600 are

    (a + b ± sqrt((2 + 4d)/(1 − d)) (a × b)) / (2(1 + d)).

The interval enclosure allows the double root. If the denominator or any contact is undecided the checker subdivides. Both roots must be excluded on each nonempty leaf. Each table entry gives contact leaves followed by empty leaves.

| Turn at 240 | 601 (−,−,371–418) | 601 (−,+,195–1000) | 601 (+,−,330–1000) |
|---|---:|---:|---:|
| (+,−,0–22) | 175 / 0 | 0 / 5 | 19 / 5 |
| (+,+,0–12) | 408 / 0 | 0 / 5 | 14 / 5 |

This supplies a second proof of the same (−,−,322–372) projection on 291–385 under a different set of fixed labels. With the existing projection at 345, the new restriction uses 65 old labels and omits 240, 593, 600 and 601 simultaneously.

## Combining with the turn at 569

Feed the projection on 291–385 into the [continuous 569 checker](long_straight_turn569.py). Recheck the fixed left filter on 345–566 and remove the last-point test involving 434. The remaining tests suffice. The C++20 check covers 18 jobs in 120,778 visits, with 2 empty leaves, 674 bridge collisions and 59,722 leaves excluding both roots. The two choices at 291 give requirements on 73 and 81 labels respectively. Neither uses 434, 435, 568, 569, 600 or 601. The latter also omits 240 and 593. All these requirements can be intersected because each is necessary on its own.

| Applied tests | Six centers without 292 | Seven including 292 |
|---|---:|---:|
| Through the [601 test](long_straight_turn601.md) | 84 | 68 |
| Additional moving 240 | 81 | 65 |
| Both versions with moving 569 | 72 | 56 |

## Reproduction and direction

With the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler, run `python3 -BS long_straight_56.py`. The complete `long_straight_turn240.py` replay reached 72 and 56 from the original construction. The product check matched every printed seven-center set and rejected a missing set, a duplicate replacing one set and a substituted nonmember. Check 534/535 next. One proof valid for both accompanying pairs 550/551 and 566/567 and all four choices in the first group would remove eight sets.
