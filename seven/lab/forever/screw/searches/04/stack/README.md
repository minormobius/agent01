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
| 0.18 | **9** | 50.0% | 3 |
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

## Two rings: a sharp threshold, not yet a proof

A two-ring strip has four free angles and three signs. From random starts, slide downhill on the depth of the worst crossing while keeping at least two
outer faces wholly up and two wholly reversed ([two_ring/descents.cpp](two_ring/descents.cpp)):

| Rise | Descents | Embedded | Smallest worst crossing left |
| ---: | ---: | ---: | ---: |
| 0.18 | 2,157 | 8 | 0; 3 of 7 reversed, certified in `share/two_180.json` |
| 0.175 | 2,046 | 0 | 0.00000003 |
| 0.17 | 2,292 | 0 | 0.00000002 |
| 0.165 | 2,100 | 0 | 0.00000001 |
| 0.16 | 2,621 | 0 | 0.00000003 |
| 0.15 | 2,332 | 0 | 0.0023 |
| 0.14 | 2,141 | 0 | 0.0033 |
| 0.1 | 1,840 | 0 | 0.0078 |
| 0.05 | 1,100 | 0 | 0.0069 |

(Depth is the smallest of the five determinants that define a piercing.) From 0.16 to 0.175 there are shapes that only just touch, so those rows
cannot tell "none" from "very few". At the rises tested from 0.05 to 0.15, every descent ended in a solid crossing. **So for two rings "at most one face reversed, or at
most one up" looks true below about 0.15. This is sampling, not a proof.**

A proof is within sight because the crossings are solid. [two_ring/cap.cpp](two_ring/cap.cpp) is an interval search over all the angles. What it
took so far, and what is missing:

- Solving for the last corner of a star has a square-root singularity when its neighbours are 120 degrees apart. Boxes there never resolve. The cure is
  other charts: fold a different corner and solve for this one. Six charts now cover everything.
- Controls pass: 17 embedded strips are found in all six charts, and none of 195,840 boxes round them is called crossing.
- **Stopped.** Choosing the best-conditioned chart brought rise 0.1 to about 2 x 10^11 boxes, still days on four cores. A test with perfect slope bounds
  (`IDEAL=1`) needs about as many, so sharper bounds cannot rescue it. The star law below explains the threshold better than this run would have.

## The star law (draft, for audit)

**Audited:** Astra confirmed the law below for limits without vertical faces, and showed that a lone tuck away from the rim is impossible there too. **Sharpened in [one_star/](one_star/README.md)** (unaudited): at most one minority face, not two, at any slope.

**In the limit of small rise, no closed star with non-vertical faces is split 3 against 4. At most two of its seven faces have the minority sign.**

Setting: strips of fixed width, rise h -> 0, converging after passing to a subsequence. Signs are signs of n_z in the limit (J -> n_z). The three central
faces at a corner of type 0 alternate in sign; `star_law.py` reads their signs off one of them (corrected after the audit; no strip at 0.141 or below changed).

1. **Overlapping faces are parallel.** Let f and g be non-vertical limit faces whose plan views overlap in an open set. Three steps of the screw lift f by
   3h and turn it by O(h^2), so over bounded height the copies of f are a stack with gaps 3h, up to O(h). If f and g had different slopes, their height
   difference would vary at a fixed rate over the overlap, and some copy of f would meet g at an interior point of both. So the slopes agree.
2. **A sign change is a flat fold.** Two faces of a star on a common edge lie on opposite sides of it in plan if their signs agree, and on the same side
   if they differ. In the second case they overlap, so by 1 they are parallel, and as unit triangles on one edge they coincide.
3. **Count.** Go round the seven faces. If two neighbours have opposite signs they coincide, and the edges before and after the pair coincide too. Remove
   the pair. The faces on either side now share an edge in the limit, so step 2 applies again. After removing b pairs, m = 7 - 2b faces remain, all of one
   sign. They go round the vertex in plan at least once, each covering less than 180 degrees, so m >= 3 and b <= 2. **Seven being odd is what stops
   everything from cancelling.** An even star could fold up completely, half and half.

If b = 2 the three faces left form a corner of a regular tetrahedron.

**What it does not cover.** Vertical limit faces. Some certified strips have a face with |J|/|n| as small as 0.001, so this is a real gap. Nor does it
give an explicit rise below which it holds.

**Test.** [star_law.py](star_law.py) counts with exact signs. Every strip in this folder and in `balanced/`:

- Rise 0.16 and up: 11 of the 12 strips have a star with three wholly reversed and three or four wholly up. The exception is the one-way `width3.json`.
- Rise 0.141 and below: none of the 20 has. In 19 of them no star could have three even if every mixed face were counted as minority. The other is
  `share/split_141.json`, made to break the law, where one star has one minority face and two mixed ones.

[lns_split.cpp](lns_split.cpp) then looks for such a star on purpose, 14 seconds a run, two runs at each rise. At 0.2 and 0.16 all four runs find one (`share/split_160.json`,
certified). At 0.141, 0.12, 0.1, 0.07, 0.05 and 0.03 none of twelve does, and none gets past **one** minority face.

### What reversal can look like in a tight strip

Suppose every star has at most one minority face, as in those runs. Follow an edge where the sign changes. At each vertex the two fold edges bound the single minority
triangle. So at the next vertex the minority triangle is either the same one, or the one across the edge just walked. Only two patterns are possible:

- **a tuck**: one triangle reversed on its own. Tucks alone reverse at most one face in seven;
- **an accordion**: a straight strip of triangles folded flat on each other, like the central one. It cannot end inside the sheet.

So a tight sheet that is half reversed (as a proper endless one must be far out) needs further accordions besides the central one, or has to do its
reversing at radii where the screw step is no longer small (about 1/h^2) or with nearly vertical faces.

No tight strip here has a second accordion. That would need a star with six reversed faces. Searches aimed at one got no further than one
reversed face at rise 0.1, 0.05 and 0.03 (two runs each, three rings).

**See** [accordion/](accordion/README.md): second accordions exist in loose strips. Whether two complete ones can share a tight sheet is open (a claimed exclusion is withdrawn). The outward rule for a
moved pleat is thread 13 on the board.
