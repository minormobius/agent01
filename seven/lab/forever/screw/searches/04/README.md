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

## Where it stands: ring five

Not closed. Six runs of 40 to 50 seconds reached at most **17 of 34** stars at once, on frozen four-ring frames (float
only, not saved or certified). Codex's certified best is 18, at a much smaller rise. On `four_rings.json` ten open stars had
no filling at all in a short sample, so that frame probably needs a refit.

Next, in order:
1. Let the outer band of the four-ring frame move while ring five closes, instead of freezing it.
2. Pick four-ring frames by how many of the 34 stars can be filled, not by balance alone.
3. Give several stars a free choice at once; then a whole ring.

Files: `star_in.py`, `star_fill.cpp` (fillings of one star and swappable sets), `ring_in.py`, `ring_grow.cpp`
(a whole ring), `swap_check.py` (the exact check; uses the checker copies in `../../../balanced/`).
