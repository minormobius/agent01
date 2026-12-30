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

## Stacking drives the reversal out

Lowering the balanced strips did **not** keep them balanced. The search, free to choose, unfolded almost every reversal by rise 0.1:

| Start | Reversed outer faces at the start | At rise 0.1 | Lower |
| --- | ---: | ---: | --- |
| `b3_1`, rise 0.45 | 8 of 18 | 2 of 18 | 2 of 18 at 0.03 (`few_0300.json`) |
| `b3_4`, rise 0.425 | 9 of 18 | 1 of 18 | 1 of 18 at 0.085 |
| `lo_.15_2`, rise 0.15 | 2 of 18 | | 0 of 18 at 0.014 |

Told to keep a reversed share (by count and by area), it got stuck far higher. One 50-second run each:

| Share kept | From `b3_1` | From `b3_4` |
| ---: | ---: | ---: |
| 33% | 0.398 | 0.365 |
| 20% | 0.245 | 0.295 |

Short runs, so a tension and not a bound. But it is the tension that matters: a wide sheet must be dense, a dense one wants to face one way, and a
proper endless screw sheet may not.

## What it means, and does not

* One-way stacks carry no choice. On a proper endless screw sheet half the area far out is reversed (`balance.md`), so
  reversals must be there, and that is where any freedom must live.
* The pair strips themselves are nearly one-way: the frame of `pair_0148` has no reversed outer face. Only the added star tucks.
* The descents stopped at the rises above within 45 s. That is a search limit, not a proven floor. Whether a pleat swap
  survives h → 0 is open.
* Everything here is three rings wide with one star filled. No claim about an infinite sheet.

**Correction.** An earlier `swap_check.py` filed one face of some fans (star 19 here) under a neighbouring index. It refused
those stars rather than passing them, so no certificate was affected, but float counts for star 19 were off and are left out.

**Next.** First, how low can a strip with a third of its outer faces reversed go, with longer runs and pleats placed on purpose? A floor there would point
to an obstruction. Second, can a moved pleat be continued outward? A reversed face at v ends on two rim stars. Ask which positions of the pleat in the next
ring each choice allows. That is a finite rule table, and a rule table is what an infinite construction needs.
