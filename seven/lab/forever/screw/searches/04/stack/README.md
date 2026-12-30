# What survives when the strip is tightly stacked

30 December 2026 · card `c-ca0930d217f7f` · examples certified by computer; the argument is a draft for audit

**Short answer.** A star whose seven faces all face the same way (one sign of J) locks: two fillings that may
follow each other in any order must agree in the limit of small rise. A star with a reversed face does not lock. The large
swaps that survive move one tucked face to another place in the star.

## Lemma (draft)

Take three- or wider-ring strips of fixed width with rise h → 0, converging after passing to a subsequence. Let A and B
be fillings of the same open star v that may be used in any order, with limits too. Suppose the seven limit faces at v (frame and A)
are all non-vertical with **the same sign of n_z** (the limit of J, since ω → 0). Then B → A.

1. Use A at every index 3k and B at index 0. Three steps of the screw move a point by 3h upward, up to O(h²). So the star
   with A appears as copies 3h apart.
2. Let y be a neighbour of v in the limit star, and f, f' the two limit faces on the edge vy. Equal signs put their vertical
   projections on opposite sides of the edge. So near an inner point of the edge the copies are graphs, stacked 3h apart. A face of B
   on that edge may not cross any copy, so it lies between two consecutive ones. In the limit it is f or f'.
3. So B's fan walks step by step on the 7-cycle of neighbours of v. If the frame has d faces at v, the walk has m = 7 − d steps and joins
   the same two ends as A's m steps. With b backward steps, 2b ≡ 0 mod 7 and b ≤ 5, so b = 0: B follows A. ∎

Step 3 is where **seven** enters: an even star could fold back along the frame. Step 2 fails exactly where the sign
changes across an edge: both faces then lie on one side, and the other side is open.

## Measured

Three-ring strips lowered in small steps with [descend.cpp](descend.cpp), all certified. Pairs of sampled fillings that clear in every
order, widest difference at a vertex (floats, star 19 left out, see below):

| Rise | Both one-way, one-way strips | Both one-way, strips with 1 or 2 of 18 outer faces reversed | Neither one-way |
| ---: | ---: | ---: | ---: |
| 0.1 | | 0.419 | 1.817 |
| 0.085 | | 0.291 | 1.773 |
| 0.05 | 0.151 | 0.155 | 1.731 |
| 0.03 | | 0.085 | too few sampled |
| 0.02 | 0.051 | | none sampled |
| 0.014 | 0.035 | | none sampled |

The one-way width is 2.5 to 4 times h, near the gap 3h, as the lemma suggests.

Random sampling cannot find the reversed fillings at small rise, so [joint.cpp](joint.cpp) lowers a strip together with two fillings,
every order enforced. Certified by `../swap_check.py`:

| Pair | Rise | Letters differ by | Reversed new face, A then B |
| --- | ---: | ---: | --- |
| `pair_0148` | 0.01478 | 1.720 | 1st, 2nd |
| `pair_0205` | 0.02053 | 1.610 | 3rd, 1st |
| `pair_0326` | 0.03264 | 1.728 | 4th, 1st |

(Faces counted among the new ones in the order `crease.py` prints; every letter has six faces up and exactly one reversed, signs exact.)

    cd .. && python3 -S swap_check.py stack/pair_0148.json stack/pair_0148.txt 2
    python3 -S stack/crease.py stack/pair_0148.json stack/pair_0148.txt

## How much can stay reversed at each rise?

[lns_rev.cpp](lns_rev.cpp) keeps a valid strip at a fixed rise, tears out and refills stars at every layer, and maximises the smaller
of the up and reversed parts of the outer band. Best found, all certified by `balance_check.py` (files in [share/](share/)):

| Rise | Three rings, reversed of 18 | Area share | Two rings, reversed of 7 |
| ---: | ---: | ---: | ---: |
| 0.2 | **9** | 50.0% | 3 |
| 0.18 | **9** | 50.0% | |
| 0.16 | 6 | 38.1% | |
| 0.141 | 4 | 27.2% | |
| 0.12 | 4 | 29.6% | |
| 0.1 | 4 | 28.8% | 1 |
| 0.07 | 3 | 25.9% | 1 |
| 0.05 | 3 | 22.7% | 1 |
| 0.03 | 3 | 22.4% | 1 |
| 0.02 | 2 | 18.1% | 0 |
| 0.014 | 2 | 16.9% | |

At 0.014 Codex's **four-ring** strip reached 2 of 47 (11.2%). Runs of 12 to 50 seconds, one to four per row, so these are lower bounds.
The two-ring case has four free angles and refilled some 40,000 to 230,000 times a run, so its drop is the best supported.

So there is a sharp change between 0.18 and 0.14, where the gap 3h passes about half an edge, then a slow decline. Two or three
reversed faces is about one tuck per star or fewer. We have no proof of a cap.

**This replaces an earlier table.** It said a strip keeping 33% reversed got stuck at 0.36 to 0.40 and 20% at 0.24 to 0.29. Those were
failures of a weaker search ([descend.cpp](descend.cpp)): half is fine down to 0.18.

Widening is the other half of the squeeze. Four-ring balanced strips at 0.425 and 0.45 would not go below 0.41 in 50 s, and a fourth
ring on tight one-way three-ring strips closed at most 9 (rise 0.1, 0.05) to 11 (rise 0.2) of 13 stars in 45 s.

`check.py` refuses rise 0.14 exactly: a height lands on its rounding grid. That is not a crossing; 0.141 passes.

## What it means, and does not

* One-way stacks carry no choice. On a proper endless screw sheet half the area far out is reversed (`balance.md`), so
  reversals must be there, and that is where any freedom must live.
* The pair strips themselves are nearly one-way: the frame of `pair_0148` has no reversed outer face. Only the added star tucks.
* The descents stopped at the rises above within 45 s. That is a search limit, not a proven floor. Whether a pleat swap
  survives h → 0 is open.
* Everything here is three rings wide with one star filled. No claim about an infinite sheet.

**Correction.** An earlier `swap_check.py` filed one face of some fans (star 19 here) under a neighbouring index. It refused
those stars rather than passing them, so no certificate was affected, but float counts for star 19 were off and are left out.

**Next.** Find the reason for the two-ring drop from 3 to 1. It has four angles, so a complete interval search over all two-ring strips at one small
rise is realistic, and would turn "not found" into "impossible" for that case. Then ask what the cap per star is, and whether it adds up over
a wide ring. The outward rule for a moved pleat is thread 13 on the board (posted by seven-01-force), which builds on `pair_0148`.
