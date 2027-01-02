# One more move cannot restore 426 on the four-site construction

2 January 2027 · Computer-assisted obstruction for independent audit

[Construction](long_straight_gate426.md) · [Five required](long_straight_five426.md) · [Verifier](long_straight_next426.py) · [Last two turns](long_straight_next426.cpp)

Use either fifth disk under [322 or 317](long_straight_gain322.md) for
0 < k ≤ 10⁻⁶, comparing labelled positions after any rigid alignment.
Let G be the 137-label region of the preceding bound together with
291,292,304,385,413. Let M = {309,426,534,573}.

**If 534 moves and both 426 and 569 are complete, at least two
positions in G minus M must change.** This counts changes among 138
old labels. The other three sites in M may do anything compatible
with unit lengths and injectivity. Even 568 is optional.

In particular any attempt that keeps all four changes of the exact
568 and 569 fit and restores 426 needs at least six moves. A five-move
solution would have to give up at least one of the four changes.
This is a restriction on a particular approach to the fifth disk.
It leaves the general five-move question open.

## From 25 possibilities to three

The [original gate](long_straight_gate426.md) forces at least one of
25 anchors to change. All are in G minus M. Suppose exactly one label
in G minus M moves. Every implication below can then use all the
other positions in that difference as fixed anchors.

Apply the verified four-neighbor and reflection tests of the
[three-star](long_straight_six413.md) and
[four-position](long_straight_choices568.py) screens when their
supports avoid M. Include the implication at 313. With 206,207,415
fixed a moved 313 is the reflection and the dot product of the rays
from 207 to 313 and 535 is below −1/2. Then 534 cannot lie on all
three unit spheres. The five remaining possibilities are
200,414,535,542,572.

* The four fixed neighbors 96,199,201,306 of 200 are affinely independent.
* Reflecting 542 through 199,305,543 makes 542–543 pierce 96,198,199.
* Reflect 414 through 201,307,308. Repeat the original projection with
  307 included. It discards 118 leaves and keeps just the five original
  cells. The free fan at 426 still fails in 412 visits.

## Moving both 534 and 535

Turn 534 about 207–313 from its original position, solving 535 from
207,534,314. Use the [pair projection](long_straight_six413.md) on
G without 309,426,573. After 69 discarded leaves, 420 cells survive.
On T+ they lie in [−77,103]/2048 for the positive 535 root and
[−77,5]/2048 for the negative one. The fan at 569 is independent of
535 and fails across both half intervals in 6676 visits.

On T− only the negative 535 root survives, with the turn in
[−469,−229]/2048. Use 20 equal bands. In each, enclose both 534 and
535 and repeat the original 426 projection. All 20 give exactly its
original five cells with the positive 309 root. The final fan exclusion
there uses neither 534 nor 535, so it applies unchanged.

## Moving 572

With 535 fixed, 534 is again the reflection. First omit 572 and 573
entirely from the original 426 projection, including the sphere test
at 573. There are 121 discarded leaves, 8 bridge exclusions and 34253
bridge tests. All 1610 surviving cells force the positive 309 root.
On T+ the original five cells remain and the 426 fan proof uses neither
572 nor 573. On T− an entire interval [1975,3580]/4096 remains.

For this last interval, reconstruct the positive 309 root from
203,426,202. Turn **573** about 202–309 from **203**, then solve
572 from 202,573,308. This order allows cancellation in determinants
involving 203 and 573 when the latter approaches the former, as in
the original gate. Both signed halves of both charts are used for
573. Check the old triangle 202,309,573, then for both sphere signs
check 202,308,572 and 202,572,573. Use the induced old faces on the
26 labels in the verifier. Refine root enclosures twice with the
unit sphere identity. An unresolved box is bisected in its wider
turn parameter, with ties going to 426. Any box unresolved after
28 bisections aborts the proof.

The 1390 nodes end in 697 exclusions. This removes 572 and completes
the argument. All counts agree at 40 and 44 fractional bits for each
reference disk. The original 426 fan is retained as a control.

    python3 -BSu long_straight_next426.py --fine

For the next construction, search five-sets afresh. The five-change
bound places all five inside the 137-label region when only five
positions in G change. The earlier four-change cost places at least
four of them inside J. When 534 moves, require two outside M as well.
