# Six possible pairs of changes for a net gain

2 January 2027 · Necessary conditions for independent audit

[Pair screen](long_straight_twoextra569.py) · [Modified projections](long_straight_twoextra569.cpp) · [Last deletion](long_straight_omit532.py)

Fix either [reference fifth disk](long_straight_gain322.md) at
0 < k ≤ 10⁻⁶, with any common rigid alignment. Use its original
complete centers C among 232 through 616. Require an injective
facewise affine unit placement with 568 and 569 complete and
**strictly more than |C| complete in C ∪ {568,569}**.

Let M = {309,426,534,573} and let X be the old labels whose
positions change. Suppose at most two positions change in
[R minus M](long_straight_local426.md), a set of 161 labels.
Allow the positions in M and outside R to vary freely. Then
534 must change, 426 cannot be complete, every other original
center must be complete, and **X ∩ (R minus M)** must be one of

    310 530
    313 415
    530 531
    535 572
    566 567
    568 569

None of the six pairs is known to work. This covers the six-change
case containing M. A six-change set missing a member of M may have
more than two changes outside M. That case has a [separate screen](long_straight_sixturns569.md).

## Screen

The [outside bound](long_straight_outside426.md) forces the motion
of 534 and the loss of 426. With two additions a gain requires all
other original centers, including 310,313,344,345. The [one-change
bound](long_straight_close535.md) therefore requires two changes in
G minus M. Both are in these 138 sites. In particular R outside G
is fixed.

Use **both** conditional supports of the [quartet](long_straight_far569.md),
of sizes 46 and 47. If the pair misses either support then 207,313,535
force 534 to reflect, and the quartet contradicts the required stars.
Of 9,453 pairs, 4,994 meet both. Apply the old disk filters, treating
309,426,573 as free and using 534 and the pair as changed. Four
independent anchors leave 774 cases on G and forced reflections leave
59. Repeating on R gives 51 and then 23.

* For 313 paired with 405,414,537,544,572 or 603, the [dot product](long_straight_fifth535.md)
  at 207 rules out 534.
* For 342,408 reflect 342 through 178,179,464. The three spheres
  about 179,341,342 have no common point for 408.
* For 313,535 reflect 313 through 206,207,415. Turn 534 about
  207–313 **from 206** and solve 535 from 207,534,314. The old
  projection is empty in 19 leaves.
* For 306 paired with 543 or 544 use the 345 semicircle exclusion
  and the reflected quartet proof. The only dependence on 306 is in
  the projection at 313. Drop its rows there. The same bound for the
  tip on 313–415 follows in 4,274 visits.

## Six cases with 535

Pair 535 with one of 405,537,544,603,414,314. Apply the
[old turn calculation](long_straight_supplement426.py) in function
`turn535`. This uses the bridge on 310–426, supplied by the required
star at **310**. No complete 426 is needed. Omit the first four
extra sites together. For 414 reflect through 201,307,308. For 314
reflect through 207,208,536. The 569 fan excludes the T+ part of
the 534 turn in 7,746 visits. The T− part has the negative root at
535 with t in [−469,−229]/2048, shortened to [−469,−397]/2048 for
reflected 314. On 20, 20 and 6 bands respectively the old calculation
forces T+ for 426 in [−5,0]/4096 with the positive root at 309.

Apply the [moving proof](long_straight_close535.md), using the
345 semicircle exclusion. For the first five extra sites the
projection rows, joint tests and final contacts at 309 use none of
them. The new 426 band lies inside the old [−147,0]/4096 bound.
Reflected 314 affects the reconstruction of 535. Repeat the moving
projections on its shorter interval with the relaxed bounds
(a,b,c,g) = (100,0,35,−5). Twelve intervals close in 24,668 and
8,064 visits with 276 sector exclusions. Since b = 0 the short
return is absent. The joint tests already cover everything else.

## From seven pairs to six

The first driver now prints seven pairs. Remove **532,533** by
using 568 for the near semicircle and repeating the far quartet
proof. Neither 532 nor 533 is used in that near proof. Delete the
four rows mentioning them in the 569 projection and joint cover.
The tip projections still take 3,924 and 682 visits. The 569
projection retains 170 boxes in 138,198 visits. The three joint
covers add 13,164 visits at 569, 66,193 at 313 and 3,626,366 at
344. The same contradiction follows.

    python3 -BSu long_straight_twoextra569.py
    python3 -BSu long_straight_omit532.py

Repeat with `--fine` for the second grid. Both precisions agree on
both references. The last driver compares all used inputs across
references and runs one copy of the common cover. Linked prior
proofs are separate inputs. The next issue is whether the paired
turn of 535 and 572 allows the short return at 313 while preserving
the neighboring stars.
