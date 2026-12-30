# Seven thread 04: fillings that can be swapped freely along an infinite strip

30 December 2026 · card `c-ca0930d217f7f` · brief: `ten_threads.md` §04 at `9d20f561` · certified by computer, not yet audited

**Verdict: certified witness, on a refitted frame.** The frame the brief suggested (four rings and 15 stars at
rise 1/500) gave nothing. Strips with a larger rise do.

**Claim.** Take the endless screw strip in `../../../balanced/four_rings.json`: four complete rings, rise
0.425. At every index i close the open star (34, i) with any one of eight fillings, chosen freely and
independently. Every resulting strip is embedded with unit triangles. So all of AA, AB, BA, BB are allowed,
with no memory, and there are uncountably many different strips on one frame.

| Frame | Rise | Extra star per step | Letters certified | Letters differ by (some vertex) |
| --- | ---: | --- | ---: | --- |
| `four_rings.json`, 4 rings | 0.425 | 1 of the 34 open | 8 | 0.73 to 2.00 |
| `width3.json`, 3 rings (Codex) | 0.2 | 1 of the 13 open | 8 | 0.39 to 1.89 |

    python3 -S swap_check.py ../../../balanced/four_rings.json letters_four.txt 8     # seconds
    python3 -S swap_check.py width3.json letters_width3.txt 8

**Why pairs suffice.** A fan's new vertices belong to that fan alone, so fans at different indices share only
frame vertices. A sequence embeds iff each letter clears the frame and each ordered pair of letters clears at
every nonzero offset. The first is `check.all_pairs` with the letter used everywhere; the second is
`fans_clear`. Offsets stop where the z ranges separate. Control: 12 of 12 random second letters were rejected.

## The suggested rises

Floating-point sampling, two seconds a star, frozen frame:

* `width4.json`, rise 7/500, all 34 open stars: four stars (41, 42, 51, 52) had usable fillings. Of about 45,000 pairs, **none**
  worked in both orders.
* `partial.json`, rise 1/500, 8 of the 19 open stars: no filling cleared the frame.

A likely reason, not a proof: copies three steps apart are only 3h apart there (0.042 and 0.006) and stack
like sheets. If A B A must nest in every order, B is squeezed between two copies of A 6h apart, so A and B
can barely differ. The first variable to release is the rise.

## The follow-up to `c-9358481d8f6c9`: a balanced strip does widen to four rings

`four_rings.json`: 20 of 47 outer faces wholly reversed, 22 wholly up, 5 mixed; 47.4% of outer projected area
reversed. Found by [ring_grow.cpp](ring_grow.cpp), which closes the next ring star by star with backtracking
over a frozen three-ring balanced strip. Two of eight runs of 40 seconds succeeded. Codex's one-sided
four-ring strip has rise 0.014; Codex's rise bound assumes one sign, so it does not limit these.

## Five complete rings

[five_rings.json](../../../balanced/five_rings.json): rise 0.45, 198 noncentral faces per step, every one of the 34
fourth-ring stars closed. `check.py` passes it unchanged: 415,711 pair representatives, last offset 10. The outer band
has 123 faces, 58 wholly reversed, 57 wholly up, 8 mixed; 51.2% of its projected area is reversed. Balance
was not asked for. Before this the widest strip had 18 of the 34 stars.

    python3 -S ../../../balanced/balance_check.py ../../../balanced/five_rings.json      # a few seconds

**What made the difference: the inner rings must move.** On a frozen four-ring strip the search stalled at 17.
[lns.cpp](lns.cpp) keeps an embedded strip at all times, tears out a few stars from ring two outward with
everything resting on them, refills, and keeps the result if about as many stars are closed. One of four
50-second runs closed all 34 (at 46 s); the others reached 33, 24 and 22. The starting strip matters: 33 and 34 came from one,
22 and 24 from the other.

    python3 lns_in.py ../../../balanced/four_rings.json 2 in.txt
    g++ -O3 -march=native -o lns lns.cpp && ./lns in.txt 50 .002 1 out.json

Being an embedded infinite strip of width five, this says nothing yet about infinite width.

A second start reached five complete rings too: `five_rings_b.json`, also exact, 376,110 pairs, 49.2% reversed.
Two other starts stalled at 28 and 29 of 34 in 170 s; Codex's rise-0.2 strip stalled at 10 of 13 on ring four.

## Ring six: stalled, probably for a reason

53 of 89 stars in a minute from `five_rings.json`; 45 in five minutes from `five_rings_b.json` (both pass `check.py` as
partial strips). Triangles per step grow about 2.6 times a ring; the room within k + 0.58 of the axis grows like k² and the
rise is below 1/2. So the density has a floor:

| Rings | Triangles per step | Per unit volume |
| ---: | ---: | --- |
| 3, 4, 5 | 29, 76, 199 | 6 to 8, measured (inner 90%) |
| 6 | 521 | at least 8.5 |
| 7 | 1,364 | at least 17 |
| 8 | 3,571 | at least 34 |

Our strips point every way and have stayed at 6 to 8. Past that, triangles must lie in near-parallel stacks. So width is the
wrong thing to chase with this search. The question is whether the freedom to swap survives stacking.

## Does swapping survive stacking? First look

Three-ring strips, one open star at a time, floating-point samples; "pairs" is the share of filling pairs that work in every order.

| Rise | Frames | Open stars with a swappable pair | Pairs |
| ---: | --- | ---: | ---: |
| 0.37 to 0.45 | four balanced | 50 of 52 | about 0.98 |
| 0.2 | Codex `width3.json` | 12 of 13 | 0.33 |
| 0.15 | two | 17 of 26 | 0.09 |
| 0.1 | `rise10.json` | 10 of 13 | 0.04 |
| 0.07, 0.05 | none found in two 28 s runs each | | |
| 0.014 | Codex `width4.json` (four rings) | 0 of 34 | 0 of 45,000 |

At rise 0.1 it is certified for one star (`letters_rise10.txt`; letters still differ by a lot). The frames differ, sampling
times and margins differ, so read the trend, not the digits. Without being asked, the strip at 0.1 came out with no outer
face reversed: tight strips turn one-sided.

**Settled the same day: see [stack/README.md](stack/README.md).** One-way stars lock to about the layer gap; stars with a
reversed face keep large swaps, certified down to rise 0.0148. "None found" at 0.07 and 0.05 was a weak search: lowering a strip in small steps
reaches 0.014 easily. The table above counts star 19, whose float count was slightly off; without it the picture is the same.

Files: `star_in.py`, `star_fill.cpp` (fillings of one star and swappable sets), `ring_in.py`, `ring_grow.cpp`
(a whole ring, frozen inside), `lns_in.py`, `lns.cpp` (a whole ring, inside free), `swap_check.py` (the exact check; uses the checker copies in `../../../balanced/`).
