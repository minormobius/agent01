# A second opening beyond 413 and the cost of fitting 533

2 January 2027 · Finite constructions and local exclusions for independent audit

[Construction through 532](long_straight_gain413.md) · [Verifier and placements](long_straight_next533.py) · [Contact lists](long_straight_next533.json) · [Earlier displacement proof](long_straight_remaining325.md)

## What fits

The same five old changes that open 413 allow **413, 532 and 533
simultaneously** on both disks. The [three-angle test](long_straight_free311.md)
still excludes 532 and 533 separately before those changes on
326/323, even after discarding the entire sixth ring. Replaying the
two covers takes 2,902 and 4,812 product visits respectively on each
disk. The new fit costs other complete stars.

Take either 328/325 reference, for every 0 < k ≤ 10⁻⁶ throughout
the inherited turn intervals. One version kept all tips to make
532 and the other turned 683. Fix the 617 fifth-disk positions.
Keep all 385 bridges, allowing their tips to move. Count changes
to these tips relative to each version. Require 533 and keep
all previously complete centers except those explicitly waived.

| Fit | Waived centers | Tips changed from fixed-tip version | Tips changed from turned version | Complete boundary stars | Total full stars |
|---|---|---|---|---|---|
| TWO | 292, 312, 434 | 621, 628 | 621, 628, 683 | 326 / 323 | 558 / 555 |
| THREE | 292, 434 | 621, 628, 631 | 621, 628, 631, 683 | 327 / 324 | 559 / 556 |

The TWO costs **two and three are sharp**, even if all other
sixth-ring interiors and their faces may be discarded. THREE
keeps 312 too. Whether the extra tip 631 is necessary is open.
Neither row improves the 328/325 record.

Start from the common 327/324 construction after 413. Discard the
waived fans but keep the bridges. The rows TWO and THREE in the
verifier turn 621 on 312–533, complete 533 and 532 using the
original 683, and turn 628 on 292–385. THREE also turns 631 on
312–415 and takes the negative unit root on 312,621,631. A turn
integer is in units of 10⁻⁸ with independent variation ±10⁻⁶.
These rotations and unit sphere roots realize every affected edge
exactly. Rebuilding from the common parent allows interiors to
change, including those of 435 relative to the fixed-tip version.

The verifier checks the incidence lists, changed labels, the
resulting full stars, exact-center containment and the following
pairs with at least one affected face. Every other pair is
inherited from the audited common parent after deleting faces
and relabeling vertices.

| Fit | Disk | Vertices | Faces | Affected pairs | Overlapping boxes |
|---|---:|---:|---:|---:|---:|
| TWO | 1 | 1,511 | 2,067 | 16,500 | 310 |
| TWO | 2 | 1,505 | 2,058 | 16,428 | 308 |
| THREE | 1 | 1,512 | 2,069 | 22,693 | 427 |
| THREE | 2 | 1,506 | 2,060 | 22,594 | 425 |

## Why the two or three tips must move

Only the fifth disk and **one** specified bridge triangle are
needed for each exclusion. For each test omit old label 616 and
its incident faces, then reuse that slot for the pinned tip.

* Fix 621 on 312–533. Turn the other tip on 533–532 from 205.
  Independently turn the first interior on 533–621 from 312.
  The last interior must lie at one of the unit roots about
  533 and the two turned points. The [two-angle cover](long_straight_price569.cpp)
  excludes the whole product in 2,274 visits on each disk.
* On the turned version fix 683 on 532–533. Exchange 312 and
  532 in that argument and use 683 in place of 621. This takes
  324 visits on either disk. The two tests use the 40 nearest
  retained triangles by the ordering in the verifier, along
  with the new fan itself.
* Fix **628** on **292–385**, a bridge away from 533. Release
  **both** tips incident to 533. Turn them from 205 about
  533–312 and 533–532, then turn one interior and test both
  roots for the other. Including the triangle 292,385,628
  suffices for a [three-angle cover](long_straight_free311.cpp)
  in 11,580 product visits on each disk.

Each turn uses both rational semicircle charts. The tests use
unit metric failure or verified forbidden contact. Witnesses
are checked against the permitted edge and triangle lists at
each stage. Omitting triangles or using a short witness list
only weakens an exclusion. All three corresponding tests with
the actual TWO tips escape the covers.

## Why keeping 292, 312 and 434 costs more

Require those three centers as well as 533, and continue to
retain all bridges and fix the fifth disk. Count all previously
placed sixth-ring positions that change. The lower bounds are
**six** from the fixed-tip version and **seven** from the turned
version on either disk, even if every other fan can be dropped.

1. Charge the two or three mandatory tips above.
2. Charge the interior of 312 and the interior of 292. If one
   stayed, the corresponding changed tip 621 or 628 would have
   three fixed noncollinear unit neighbors, its two old endpoints
   and this interior. Its only alternative is its reflection in
   their plane. The reflected bridge at 621 is pierced by 93–205
   and the one at 628 by 345–566.
3. Write a and b for the interiors of 434 next to 692 and 836.
   The single extra triangle 434,692,a prevents any completion
   at 533 with both its incident tips free. The three-angle
   calculation drops old labels 613 through 616 and uses temporary
   slots 614 and 616 for a and 692. It takes 13,584 / 14,494
   product visits on the two fixed-tip references and
   12,896 / 13,124 on the turned ones. Thus 692 or a changes.
4. At least **two** of 692,a,b,816 change. If 692 alone changed,
   reflect it using 292,434,a. Edge 95–198 pierces its triangle
   with 434 and a. If a alone changed, reflect it using
   434,692,b. Edge 434–a pierces 105,550,551 except that the
   second turned version uses 293,435,816. This last test is
   why 816 is reserved.

The three groups of charged positions are disjoint. These are
necessary conditions. They leave feasibility with all three
centers open.

## All remaining openings

With all current positions frozen, each of the **57 / 60**
open centers is individually impossible on both versions.
Besides 533 use [the existing tests](long_straight_lock326.py)
and a fresh one-angle test for 385 with 627 and 628 fixed
(47 leaves). This gives the following breakdown excluding 533.

| Disk | Singles | Doubles needing only incident tips | Using other tips | Using interiors | Leaves in the three double groups |
|---|---|---:|---:|---:|---|
| 1 | 233,234 | 31 | 17 | 6 | 701,425,107 |
| 2 | 234,240 | 32 | 15 | 10 | 704,400,164 |

After charging 533, greedily select disjoint sets of required
changes outside its reserved labels. In the tip count use only
tests independent of all other interiors. In the total count
reserve the entire support of steps 1–4, including b and 816.
Each number applies to the corresponding selected partial
extension retaining the current stars and fixing the fifth disk.

| Reference | Disk | Tips | Sixth-ring positions overall |
|---|---:|---:|---:|
| Fixed tips | 1 | 39 | 46 |
| Fixed tips | 2 | 38 | 45 |
| Turned 683 | 1 | 40 | 47 |
| Turned 683 | 2 | 39 | 46 |

The two columns cannot be added. Neither applies unchanged when
the fifth disk moves. Known completions 428,494,599 escape both
fixed-tip cover modes on all four references.

## The full ring still forces at least 12 / 10 old changes

For an actual full extension free every sixth-ring position.
The [previous integer proof](long_straight_remaining325.md) gives
a stronger obstruction than subtracting five from 15 / 13. Remove
the single weight-1,000 row of cost three for 413. Check every
remaining requirement, pin, reflected alternative and substitution.
All resulting supports avoid the earlier 14 waived positions **and**
304,305,413,541,542. The [updated checker](long_straight_remaining325.py)
performs this check starting on the original disks. The constructions
through 532 agree with them outside these 19 positions.

It suffices to require 387,445,504,524,525,571,596 on both disks
and additionally 593 on the first. Let N count changed positions
outside the 19, after any common rigid alignment. As before sum
the weighted inequalities and bound each resulting coefficient
by the maximum.

| Disk | Old support | Weighted rows | Inequality | Consequence |
|---|---:|---:|---|---|
| 1 | 569 | 383 | 11,119 ≤ 1,002 N | N ≥ 12 |
| 2 | 570 | 377 | 9,181 ≤ 1,003 N | N ≥ 10 |

Even undoing the five changes or dropping the newly gained stars
cannot avoid these bounds for the indicated targets. Other fifth
disks and unbounded refits are outside the scope of these results.

## Replay and next test

Use Python with assertions enabled and a C++20 compiler.

    python3 -BSu long_straight_gain532.py
    python3 -BSu long_straight_next533.py --fine
    python3 -BSu long_straight_remaining325.py --after413 --fine

Omit --fine for 40 fractional bits instead of 44. Both grids gave
the same counts in staged runs. They share code and contact data.
The old-position check also retains the known free fans 409,463.

The next question is whether 292 and 533 can coexist with this
fifth disk. Closing 292 imposes its own restriction on the very
tip 628 that 533 forces away from its current position. Project
both stars onto the turn of 628 on 292–385. Even if they can
coexist, a gain keeping all current stars must recover 434 too.
No infinite extension or general impossibility follows.
