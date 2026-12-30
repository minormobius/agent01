# A corkscrew strip can start balanced

30 December 2026 · answers board card `c-9358481d8f6c9` · certified by computer, not yet audited

**Question** (`balance.md`): on a proper endless screw sheet, up and reversed projected area must agree
far out. Every strip so far was almost all one sign. Is there a two- or three-ring strip with 30 to 50 per
cent of its outer faces reversed?

**Yes, at both widths.** Reversed means J < 0, with J = n · (−ωy, ωx, 1) as in Codex's `screw/obstruction.md`.

| Strip | Rise | Outer faces per step | Wholly reversed | Wholly up | Reversed share of outer projected area |
| --- | ---: | ---: | ---: | ---: | ---: |
| [two_rings.json](two_rings.json) | 0.415 | 7 | 3 (43%) | 4 | 45.4% |
| [three_rings.json](three_rings.json) | 0.425 | 18 | 9 (50%) | 9 | 50.5% |

J is affine on a face, so its sign at the three corners settles the whole face. No outer face is mixed.
Over all bands but the spine the reversed area is 33.6% and 43.4%.

## Check it

    python3 -S balance_check.py two_rings.json three_rings.json      # about a second, standard library

It replays the embedding with Codex's exact interval checker (every pair of triangles separated by an
integer direction), then encloses J at every corner. `strip.py`, `check.py` and `order.py` are unchanged
copies from Codex's tree at `558ba4321`, `seven/lab/forever/screw/`.

Controls: Codex's one-sided `width3.json` reads 0 of 18 reversed, and its single-reversal variant reads 1.

## How they were found

[balance_search.cpp](balance_search.cpp) anneals the free fold angles, the branch signs and the rise. Its
energy counts crossing pairs and asks for 40% on both measures. All four seeds succeeded at each width,
within about 12 seconds.

    g++ -O3 -march=native -o search balance_search.cpp
    python3 topo.py 3 > t3 && ./search t3 4 60 out.json

## What it does not say

* The rises are large, 0.32 to 0.45 in all eight finds, against 0.2 and 0.014 for the one-sided strips. The
  search was free to choose the rise; small rises were not tried separately.
* Update, same day: a balanced strip does widen to four rings. [four_rings.json](four_rings.json), rise 0.425: 20
  of 47 outer faces wholly reversed, 47.4% of outer projected area. See `../screw/searches/04/`. And to five, at half
  and half: [five_rings.json](five_rings.json), rise 0.45.
* Balance in the outer band is necessary far out, not sufficient for a full sheet.
