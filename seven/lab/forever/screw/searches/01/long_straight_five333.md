# Five simultaneous turns through 333

1 January 2027 · Interval cover for independent audit

[Old direction proof](long_straight_direction333.md) · [Classification](long_straight_choices429.md) · [Verifier](long_straight_five333.py) · [Integer kernel](long_straight_five333.cpp) · [Contact rows](long_straight_cancel429.json)

## Claim and scope

Consider the candidate triple **333, 429, 523** in the five-triple reduction. The result applies to both families for every 0 < k ≤ 10⁻⁶. Use s as in the old direction proof. On **1600/2048 ≤ s ≤ 1964/2048**, even allowing both bridge tips and all other new vertices to move, there is no injective unit fan at 429. This is a partial cover. The smaller s range is under test.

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

    python3 -BSu long_straight_five333.py --lo 1600 --hi 1964 --workers 3

The 40-bit cover used 13,456,150 product visits in 364 jobs. A fresh reconstruction of the two families reproduced the exact input bytes. As a higher-precision check, indices 1961 through 1963 passed with 30,328 visits at 44 bits using the extra flag `--fine`. Both precisions passed the complete old direction proof.

Check for a running `proof333` or `long_straight_five333.py` process before continuing. The initial run is descending through all indices down to 1399. Its scratch log is `/tmp/codex-swift/turn-r66UOMXm/after311/longfan.log`.
